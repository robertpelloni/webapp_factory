const { initDb, isAppProcessed, markAppProcessed } = require('./db.js');
const { scrapeTrendingApps } = require('./scraper.js');
const { scrapeProductHunt } = require('./producthunt.js');
const { scrapeTrendingPrompts } = require('./prompts.js');
const logger = require('../logger');

// Feasibility policy (single documented rule): keyword-heuristic fallback, fail-open.
// Rationale: discovery must keep flowing when Gemini is unavailable (no key or API
// error). Both paths use the same keyword filter so behavior is consistent.
// Metric: `feasibilityFallbackCount` increments on every fallback path for dashboarding.
let feasibilityFallbackCount = 0;
function keywordFeasible(app) {
  const rejectedKeywords = ['complex', 'cloud', 'massive', 'database', 'network', 'vpn'];
  const safeDescription = (app && typeof app.description === 'string') ? app.description : '';
  const descriptionLower = safeDescription.toLowerCase();
  for (const keyword of rejectedKeywords) {
    if (descriptionLower.includes(keyword)) return false;
  }
  return true;
}
// We reuse the callGemini pattern from generator, but implement it locally to avoid circular dependencies
async function checkFeasibilityWithGemini(app) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
      feasibilityFallbackCount++;
      logger.warn(`[Feasibility] No GEMINI_API_KEY — keyword fallback #${feasibilityFallbackCount} (fail-open).`);
      return keywordFeasible(app);
  }

  try {
    const prompt = `
      Analyze the following application description and determine if it can be built entirely as a client-side (browser-based) web utility without a dedicated backend database or server infrastructure.
      Respond ONLY with the word "TRUE" if it is feasible, or "FALSE" if it requires complex backends.
      App: ${(app && typeof app.name === 'string' && app.name.trim()) ? app.name.trim().replace(/[\r\n]+/g, ' ') : 'Untitled App'}
      Description: ${(app && typeof app.description === 'string' && app.description.trim()) ? app.description.trim().replace(/[\r\n]+/g, ' ') : 'No description provided'}
    `;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    if (!response.ok) {
      feasibilityFallbackCount++;
      logger.error(`[Feasibility] Gemini status ${response.status}, keyword fallback #${feasibilityFallbackCount} (fail-open).`);
      return keywordFeasible(app);
    }
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof text !== 'string' || !text.trim()) {
      feasibilityFallbackCount++;
      logger.error(`[Feasibility] Unexpected Gemini shape, keyword fallback #${feasibilityFallbackCount} (fail-open).`);
      return keywordFeasible(app);
    }
    const result = text.trim().toUpperCase();
    return result === 'TRUE';
  } catch (err) {
      feasibilityFallbackCount++;
      logger.error(`[Feasibility] Error calling Gemini: ${err.message} — keyword fallback #${feasibilityFallbackCount} (fail-open, same policy as no-key path).`);
      return keywordFeasible(app);
  }
}

async function scrapeAppStore() {
  return await scrapeTrendingApps();
}

async function runDiscovery() {
  await initDb();

  // Execute scrapers concurrently to optimize discovery throughput and reduce latency
  const results = await Promise.allSettled([
    scrapeTrendingApps(),
    scrapeProductHunt(),
    scrapeTrendingPrompts()
  ]);

  const apps = [];
  for (const res of results) {
    if (res.status === 'fulfilled' && Array.isArray(res.value)) {
      apps.push(...res.value);
    } else if (res.status === 'rejected') {
      logger.error(`[Discovery] Scraper task failed: ${String(res.reason?.message || res.reason).replace(/[\r\n]+/g, ' ')}`);
    }
  }

  const feasibleApps = [];

  for (const app of apps) {
    const isFeasible = await checkFeasibilityWithGemini(app);
    if (isFeasible) {
      if (!app || typeof app.name !== 'string' || !app.name.trim()) {
        logger.warn('[Discovery] Skipping feasible app with invalid name (DB NOT NULL constraint).');
        continue;
      }
      const processed = await isAppProcessed(app.name);
      if (!processed) {
        feasibleApps.push(app);
        await markAppProcessed(app.name);
      }
    }
  }

  return feasibleApps;
}

module.exports = {
  scrapeAppStore,
  scrapeProductHunt,
  checkFeasibilityWithGemini,
  keywordFeasible,
  getFeasibilityFallbackCount: () => feasibilityFallbackCount,
  runDiscovery
};
