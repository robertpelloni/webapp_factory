const logger = require('../logger');
const fs = require('fs');
const path = require('path');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateMetadata(appName, category) {
  const safeName = (typeof appName === 'string' && appName.trim()) ? appName.trim().replace(/[\r\n]+/g, ' ') : 'Untitled Widget';
  const safeCategory = (typeof category === 'string' && category.trim()) ? category.trim().replace(/[\r\n]+/g, ' ') : 'Utility';
  const safeNameHtml = escapeHtml(safeName);
  const safeCategoryHtml = escapeHtml(safeCategory);
  const title = `${safeNameHtml} - Free Online ${safeCategoryHtml} Tool`;
  const description = `Use our free online ${safeNameHtml}. No download required, fast, and secure client-side execution.`;

  return `
    <title>${title}</title>
    <meta name="description" content="${description}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
  `;
}

function generateGoogleVerificationMeta(token = process.env.GOOGLE_SITE_VERIFICATION) {
  const cleanToken = (typeof token === 'string') ? token.trim().replace(/[\r\n]+/g, ' ') : '';
  if (!cleanToken) return '';
  return `<meta name="google-site-verification" content="${escapeHtml(cleanToken)}">`;
}

function isValidHostname(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 253 || /[\r\n\s\/<>\"'&]/.test(trimmed) || trimmed.includes('://')) return false;
  return /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/.test(trimmed);
}

function generateRobotsTxt(subdomain) {
  const trimmed = (typeof subdomain === 'string') ? subdomain.trim().replace(/[\r\n]+/g, ' ') : '';
  const safeSubdomain = isValidHostname(trimmed) ? trimmed : 'example.utilityhub.com';
  return `User-agent: *
Allow: /

Sitemap: https://${safeSubdomain}/sitemap.xml
`;
}

function getSitemapUrls() {
  const sitemapPath = path.resolve(__dirname, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) return [];
  const content = fs.readFileSync(sitemapPath, 'utf8');
  const matches = content.match(/<loc>(.*?)<\/loc>/g);
  if (!matches) return [];
  return matches.map(loc => loc.replace('<loc>', '').replace('</loc>', '').trim());
}

function updateSitemap(subdomain) {
  const sitemapPath = path.resolve(__dirname, 'sitemap.xml');
  if (typeof subdomain !== 'string' || !subdomain.trim() || !isValidHostname(subdomain.trim())) {
    logger.warn('[SEO] updateSitemap called with invalid subdomain, skipping sitemap write.');
    if (fs.existsSync(sitemapPath)) {
      return fs.readFileSync(sitemapPath, 'utf8');
    }
    return '';
  }
  const cleanSubdomain = subdomain.trim().replace(/[\r\n]+/g, ' ');
  const urlEntry = `
  <url>
    <loc>https://${cleanSubdomain}</loc>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`;

  let sitemapContent = '';
  if (fs.existsSync(sitemapPath)) {
    sitemapContent = fs.readFileSync(sitemapPath, 'utf8');
    // Ensure we don't add duplicate entries
    if (!sitemapContent.includes(`https://${cleanSubdomain}`)) {
      sitemapContent = sitemapContent.replace('</urlset>', `${urlEntry}\n</urlset>`);
      fs.writeFileSync(sitemapPath, sitemapContent);
      logger.info(`[SEO] Appended ${cleanSubdomain} to sitemap.`);
    } else {
      logger.info(`[SEO] ${cleanSubdomain} already exists in sitemap, skipping append.`);
    }
  } else {
    sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urlEntry}
</urlset>`;
    fs.writeFileSync(sitemapPath, sitemapContent);
    logger.info(`[SEO] Created sitemap with ${cleanSubdomain}.`);
  }

  return sitemapContent; // Return for testing
}

async function triggerIndexing(subdomain) {
  if (typeof subdomain !== 'string' || !subdomain.trim() || !isValidHostname(subdomain.trim())) {
    logger.warn('[SEO] triggerIndexing called with invalid subdomain, skipping indexing request.');
    return { success: false, error: 'invalid subdomain' };
  }
  const cleanSubdomain = subdomain.trim().replace(/[\r\n]+/g, ' ');
  logger.info(`[SEO] Preparing indexing request for https://${cleanSubdomain}`);

  // Scaffolding for Google Search Console API Indexing
  // Resolve GCP credentials flexibly whether cwd is repo root or src/dashboard
  const credentialsCandidates = [
    path.resolve(process.cwd(), 'gcp-service-account.json'),
    path.resolve(process.cwd(), '../../gcp-service-account.json'),
    path.resolve(__dirname, '../../gcp-service-account.json'),
  ];
  const credentialsPath = credentialsCandidates.find((p) => fs.existsSync(p))
    || credentialsCandidates[0];

  // Live path is opt-in: it needs the optional `googleapis` dependency
  // (not in root package.json by design) plus a `gcp-service-account.json`
  // key file. Without both, callers must treat the mock result as NOT live.
  if (fs.existsSync(credentialsPath)) {
    try {
      let google;
      try {
        google = require('googleapis');
      } catch (requireErr) {
        logger.error('[SEO] Live indexing unavailable: optional `googleapis` module is not installed (run `npm install googleapis` to enable) — NOT live, no URL was submitted.');
        return { success: false, live: false, error: 'googleapis module is not installed (optional live-path dependency)' };
      }
      const auth = new google.auth.GoogleAuth({
        keyFile: credentialsPath,
        scopes: ['https://www.googleapis.com/auth/indexing']
      });

      const indexing = google.indexing({ version: 'v3', auth });

      const res = await indexing.urlNotifications.publish({
        requestBody: {
          url: `https://${cleanSubdomain}`,
          type: 'URL_UPDATED'
        }
      });

      logger.info(`[SEO] Validated GCP credentials. Successfully pinged Google Indexing API for https://${cleanSubdomain}. Status: ${res.status}`);
      return { success: true, method: 'API', live: true, data: res.data };
    } catch (error) {
      logger.error(`[SEO] Failed to ping Google Indexing API: ${error.message}`);
      return { success: false, error: error.message };
    }
  } else {
    logger.warn(`[SEO] gcp-service-account.json not found. Falling back to simple ping/mock indexing for https://${cleanSubdomain} — NOT live, no URL was submitted.`);
    return { success: true, method: 'mock', live: false };
  }
}

async function batchTriggerIndexing(subdomains = []) {
  if (!Array.isArray(subdomains) || subdomains.length === 0) {
    return [];
  }
  const results = [];
  for (const subdomain of subdomains) {
    const res = await triggerIndexing(subdomain);
    results.push({ subdomain, ...res });
  }
  return results;
}

module.exports = {
  generateMetadata,
  generateGoogleVerificationMeta,
  generateRobotsTxt,
  getSitemapUrls,
  updateSitemap,
  triggerIndexing,
  batchTriggerIndexing
};
