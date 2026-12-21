const logger = require('./logger');
const cron = require('node-cron');
const { runDiscovery } = require('./discovery');
const { generateSpec, generateCode, runHealingLoop } = require('./generator');
const { deployApp } = require('./deployer');
const { generateMetadata, updateSitemap } = require('./seo');
const { generateWidgetDocs, saveDocs } = require('./docs');
const { sendWebhookAlert } = require('./notifications');

async function runFactoryCycle(isDryRun = false) {
  logger.info(`\n=== Starting Factory Cycle [Dry Run: ${isDryRun}] ===\n`);
  try {
    const apps = await runDiscovery();
    if (apps.length === 0) {
      logger.info("[Factory] No new feasible apps discovered. Ending cycle.");
      return;
    }

    logger.info(`[Factory] Discovered ${apps.length} new apps to process.`);

    for (const app of apps) {
      const safeAppName = (app && typeof app.name === 'string' && app.name.trim()) ? app.name.trim().replace(/[\r\n]+/g, ' ') : 'Untitled App';
      const safeCategory = (app && typeof app.category === 'string' && app.category.trim()) ? app.category.trim().replace(/[\r\n]+/g, ' ') : 'Utilities';
      logger.info(`\n--- Processing: ${safeAppName} ---`);

      const spec = await generateSpec(app);
      if (!spec) {
        logger.error(`[Factory] Failed to generate spec for ${safeAppName}. Skipping.`);
        await sendWebhookAlert({
          type: 'warn',
          title: 'Spec Generation Failed',
          message: `Unable to generate architectural spec for app: ${safeAppName}`,
          details: { app: safeAppName, category: safeCategory }
        });
        continue;
      }

      const code = await generateCode(spec);
      if (!code) {
        const safeSpecName = (spec && typeof spec.app_name === 'string' && spec.app_name.trim()) ? spec.app_name.trim().replace(/[\r\n]+/g, ' ') : 'Untitled Widget';
        logger.error(`[Factory] Failed to generate code for ${safeAppName}. Skipping.`);
        await sendWebhookAlert({
          type: 'warn',
          title: 'Code Generation Failed',
          message: `Unable to synthesize widget code for spec: ${safeSpecName}`,
          details: { app: safeAppName }
        });
        continue;
      }

      if (isDryRun) {
        logger.info(`[Factory Dry Run] Spec & Code generated successfully. Skipping deploy/SEO.`);
        continue;
      }

      const healingResult = await runHealingLoop(code);
      if (!healingResult.success) {
        logger.error(`[Factory] Code failed healing loop for ${safeAppName}. Skipping deploy.`);
        await sendWebhookAlert({
          type: 'error',
          title: 'Self-Healing Loop Failure',
          message: `Widget code failed healing attempts for app: ${safeAppName}`,
          details: { app: safeAppName, attempts: healingResult.attempts, error: healingResult.error || 'Syntax validation failed' }
        });
        continue;
      }

      const deployResult = await deployApp(safeAppName, healingResult.code, healingResult.tempDir);

      const meta = generateMetadata(safeAppName, safeCategory);
      logger.info(`[Factory] Generated Meta Tags:\n${meta}`);

      updateSitemap(deployResult.subdomain);

      try {
        const widgetDocs = await generateWidgetDocs(spec, healingResult.code, null);
        const docsPath = saveDocs(safeAppName, widgetDocs);
        logger.info(`[Factory] Saved widget docs to ${docsPath} for: ${safeAppName}`);
      } catch (docsErr) {
        logger.warn(`[Factory] Docs generation failed for ${safeAppName}: ${docsErr.message}`);
      }

      logger.info(`[Factory] Successfully completed pipeline for: ${safeAppName}`);
      await sendWebhookAlert({
        type: 'info',
        title: 'New Utility Deployed',
        message: `Successfully generated and deployed ${safeAppName} to https://${deployResult.subdomain}`,
        details: { app: safeAppName, subdomain: deployResult.subdomain }
      });
    }

  } catch (err) {
    logger.error("[Factory] Fatal Error during cycle:", err);
    await sendWebhookAlert({
      type: 'error',
      title: 'Factory Fatal Pipeline Error',
      message: err.message || 'Unknown runtime error occurred in factory cycle',
      details: { stack: err.stack ? err.stack.substring(0, 300) : '' }
    });
  }
  logger.info(`\n=== Finished Factory Cycle ===\n`);
}

function startScheduler() {
  logger.info("[Scheduler] Initializing cron job: Running every 6 hours (0 */6 * * *)");
  // Run every 6 hours
  cron.schedule('0 */6 * * *', () => {
    runFactoryCycle();
  });
}

module.exports = {
  runFactoryCycle,
  startScheduler
};
