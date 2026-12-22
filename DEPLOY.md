# DEPLOYMENT INSTRUCTIONS (v4.3.0)

## Quick Start
1. Clone the repository and initialize submodules:
   ```bash
   git submodule update --init --recursive
   npm install
   npm run build:dashboard
   ```

2. Configure environment variables in `.env`:
   - `GEMINI_API_KEY`: Google Gemini API key for spec and widget code generation.
   - `VERCEL_API_TOKEN`: Vercel API token for wildcard multi-tenant project deployments.
   - `DATABASE_URL`: Optional PostgreSQL connection string (falls back to local SQLite databases if unset).
   - `FACTORY_WEBHOOK_URL`: Optional Discord or Slack incoming webhook URL for pipeline error and deployment notifications.

3. Starting the Factory & Dashboard:
   - **Interactive Process Manager / Tray**:
     ```bash
     npm run tray -- --status
     npm run start:all
     npm run stop
     ```
   - **Direct Docker Deployment**:
     ```bash
     docker-compose up --build -d
     ```
   - Access the Consolidated Monitoring Dashboard at `http://localhost:3000`.

## Automated CI/CD Pipeline
Continuous integration and quality gates are defined in `.github/workflows/ci.yml`. On push and pull requests, GitHub Actions executes:
1. Recursive submodule checkout and dependency caching.
2. Playwright Chromium browser provisioning.
3. Complete Vitest test matrix (all 17 unit and integration suites — 40 static `it` call sites, 42 runtime executions because `tests/embed-integration.test.js` registers ×3 browsers from one looped `it` — see `vitest.config.js` include list; 5 legacy plain-node scripts in `tests/` are excluded by design; untracked `tests/generator-offline.test.js` stays excluded until its joint test+code change lands). Older ledgers reporting 15 suites / 31 runtime describe the matrix before `dashboard-truthfulness` (+6) and `tray-status` (+3); 18-suite claims included the reverted offline-mock suite (+2).
4. Next.js dashboard production compilation.
5. Autonomous factory dry-run pipeline smoke test.
6. Tray and background daemon process health check.
