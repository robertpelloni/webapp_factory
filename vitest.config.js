import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    setupFiles: ['tests/setup.js'],
    // NOTE: tests/deployer, discovery, generator, scraper, and vercel are intentionally
    // excluded here. They are legacy plain-node scripts (top-level test() + process.exit,
    // CommonJS require, live Playwright/network or real DB-file side effects) — running them
    // under vitest would kill the worker or need secrets. Run them individually with node if needed.
    include: ['tests/e2e.test.js', 'tests/embed.test.js', 'tests/embed-integration.test.js', 'tests/seo.test.js', 'tests/docs.test.js', 'tests/dynamic-data.test.js', 'tests/prompts.test.js', 'tests/scheduler.test.js', 'tests/injection-sandbox.test.js', 'tests/load.test.js', 'tests/dashboard.test.js', 'tests/staging-deployment.test.js', 'tests/producthunt.test.js', 'tests/notifications.test.js', 'tests/dashboard-api.test.js', 'tests/dashboard-truthfulness.test.js', 'tests/tray-status.test.js', 'tests/generator-offline.test.js'],
  },
});
