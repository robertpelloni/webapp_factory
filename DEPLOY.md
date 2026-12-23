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
3. Complete Vitest test matrix (all 18 unit and integration suites — 42 static `it` call sites, 44 runtime executions because `tests/embed-integration.test.js` registers ×3 browsers from one looped `it` — see `vitest.config.js` include list; 5 legacy plain-node scripts in `tests/` are excluded by design; `tests/generator-offline.test.js` (+2) covers the offline mock + honest-healing contract jointly with `src/generator/index.js`). Older ledgers reporting 15 suites / 31 runtime describe the matrix before `dashboard-truthfulness` (+6) and `tray-status` (+3); 17-suite / 40-of-40 claims predate the offline-mock suite landing.
4. Next.js dashboard production compilation.
5. Autonomous factory dry-run pipeline smoke test.
6. Tray and background daemon process health check.
