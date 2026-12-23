# CHANGELOG

## [Unreleased]
- Loop 2026-12-23 `/loop 29m` full gates + hydrated crawl GREEN (commit/push): `npm test` 42/42 + `build:dashboard` GREEN (9 routes) + `tray --status` GREEN; `:3101` 7/7 GET 200s + edge inputs + `webhook-test` mock/skipped; submodules in sync; AI branches merged; CDP `:9222` refused (Edge down); Muse.ai sweep NOT dispatched (account action); `VERSION.md` stays `4.3.0`.
- Loop 2026-12-23 `/loop 29m` P1 joint fix verified GREEN (commit/push): `npm test` 42/42 (18 files) incl. `generator-offline` (+2), `dynamic-data` passes natively; `build:dashboard` GREEN (9 routes); `tray --status` GREEN (STOPPED, both DBs); CDP `:9222` refused (Edge down); `:3101` crawl headless-denied; Muse.ai sweep NOT dispatched (account action); `VERSION.md` stays `4.3.0`.
- Loop 2026-12-22 `/loop 29m` shell-down + CDP-refused (NO commit/push): Edge `:9222` refused (10061, down); `AIza` 0 in `src`/`tests`; Tier-1/Tier-2 + P1 mock/healing intact by source; runner gates + Muse.ai sweep blocked; `VERSION.md` stays `4.3.0`.
- Loop 2026-12-22 `/loop 29m` shell-down file-tools-only (NO commit/push): CDP `:9222` fresh 200 Edg/159.0.4402.72 + `/json/list` 200, nothing closed; `:3000` refused, `:3101` policy-blocked; 8 APIs + Tier-1/Tier-2 intact by source; P1 mock + offline suite present, runner proof pending (`dynamic-data` prior RED); git/test/build/tray/crawl + Muse.ai sweep blocked; `VERSION.md` stays `4.3.0`.
- Loop 2026-12-22 `/loop 29m` P1 joint fix file-tools-only (NO commit/push): `src/generator/index.js` mock fully offline (0 external hosts, `tailwind`/`ad-banner` kept, Gemini path untouched) + healing `markerRepaired` honesty flag (e2e marker contract preserved); `tests/generator-offline.test.js` registered (18 suites / 42 static / 44 runtime); `DEPLOY.md` reconciled; runner proof + CDP + Muse.ai sweep blocked; `VERSION.md` stays `4.3.0`.
- Loop 2026-12-22 `/loop 29m` shell-down + CDP-refused gap re-audit (NO commit/push): 30-file module map + 8 API routes + 17 suites verified by source; Tier-1/Tier-2 intact; P1 mock CDN (`generator/index.js:107`) + healing marker present, fix stays proposed; CDP `:9222` + `:3000` + `:3101` verified refused (prior reachable claims do not carry); runner gates + Muse.ai sweep blocked; `VERSION.md` stays `4.3.0`.
- Loop 2026-12-22 Muse.ai locate (NO dispatch, docs push): CDP 135 tabs, one generic Muse tab, nothing closed; post/poll blocked (account action + consensus); gates + commit preserved.
- Loop 2026-12-22 `/loop 29m` full close-out (gates GREEN, commit/push): `npm test` 40/40 + `build:dashboard` (9 routes) + `tray --status` GREEN; hydrated `:3101` 7/7 GET 200s + edge inputs + POST `webhook-test` mock/skipped verified; CDP `:9222` Edg/159 re-verified; server stopped by PID, `:3101` free; `pipeline/run` POST + Muse.ai sweep blocked (consensus/account action); `VERSION.md` stays `4.3.0`.
- Loop 2026-12-22 `/loop 29m` runner re-probe REVERTS P1 (gates GREEN, commit/push): offline mock ran RED 41/42 (`dynamic-data` try/catch — mock dropped injection hook + `fetch`); reverted `src/generator/index.js` + `vitest.config.js` to HEAD; re-run GREEN `npm test` 40/40 (17 files) + `build:dashboard` (9 routes) + CDP `:9222` Edg/159 verified (no factory tab, nothing closed); `AIza` 0 matches; Muse.ai sweep blocked; offline mock stays proposed as test+code change; `VERSION.md` stays `4.3.0`.
- Loop 2026-12-22 exhaustive QA crawl (gates GREEN, commit/push): manifest 1 page + 8 APIs + sitemap 3 URLs; hydrated `:3101` 7/7 GET 200s (status/apps/routes/seo/logs/deployer + `/`) + edge inputs `lines=abc`/`999999` 200, no 4xx/5xx; 2 POSTs source-only (approval denied, needs 2-model consensus); console-JS unknown (no browser automation); Muse.ai sweep blocked; server stopped by PID; CDP re-verified; `VERSION.md` stays `4.3.0`.
- Loop 2026-12-22 dual-agent close-out (gates GREEN, commit/push): CDP console/network audit CLEAN (own tab, 7/7 routes hydrated, 0 errors all kinds); POST `webhook-test` mock/skipped verified; POST `pipeline/run` dry-run verified end-to-end (PID 2500 clean exit, ambient 401s fail open); server + probes cleaned; Muse.ai sweep documented as paste-ready brief (account action); `VERSION.md` stays `4.3.0`.
- Loop 2026-12-22 Muse.ai locate (NO dispatch, docs push): CDP re-check finds no project side-chat tab, nothing closed; post/poll remains Robert's account action; `VERSION.md` stays `4.3.0`.
- Loop 2026-12-22 `/loop 29m` shell-down fresh-CDP (NO commit/push): shell fails closed, no retry; Tier-1/Tier-2 + P1 offline mock re-verified by source; 1 page + 8 APIs; `AIza` 0 matches; CDP `:9222` fresh 200 Edg/159.0.4402.70 (cache miss, no factory tab, nothing closed); `:3000` refused (stale Omnifeed tab); runner gates + Muse.ai sweep blocked; `VERSION.md` stays `4.3.0`.
- Loop 2026-12-22 `/loop 29m` close-out (NO commit/push): gap extraction closed file-tools-only (Tier-1/Tier-2 + offline mock re-verified); CDP `:9222` verified (no factory tab, nothing closed); `:3000` 404 non-factory; runner gates + Muse.ai sweep blocked; `VERSION.md` stays `4.3.0`.
### Fixed
- Dashboard truthfulness: Daemon Health and SEO badges bound to live API state with `Unknown` fallback; unified 5s polling on full `fetchData`; async clipboard fallback with `Copy failed` state; trigger controls moved above logs card (`src/dashboard/src/app/page.js`).
- Added `tests/dashboard-truthfulness.test.js` regression coverage (6 cases), registered in `vitest.config.js`.
- Tray Windows compat: `--status` uses `tasklist` on win32 (Unix `pgrep` preserved); Unix-only `lsof`/`pkill` quits guarded by platform. Added `tests/tray-status.test.js` (3 cases).
- Verification ledger 2026-12-21: Tier-1 + tray edits **reported** (source inspection only); `npm test`, dashboard build, Edge CDP `:9222`, Muse.ai sweep **unknown** (shell `windows_elevated setup_required`); no version bump; no commit/push until checks pass.
- Runner gates 2026-12-21 (escalated shell): fixed stray `</div>` in `src/dashboard/src/app/page.js` (outer container closed early, broke `next build` parse at `</TooltipProvider>`); `npm test` RED (4 failed / 36 passed: dashboard clipboard, e2e discovery, embed-integration, injection-sandbox timeouts); `build:dashboard` RED (JSX parse fixed, now missing `class-variance-authority` for `button.jsx` — pre-existing dep drift); `tray --status` GREEN (dashboard STOPPED, both DBs exist); CDP `:9222` probe failed; no commit/push.
- Build rescue 2026-12-21: `build:dashboard` GREEN after Tailwind v4 dep completion + `sqlite3` rebuild + dep-free `button.jsx` + self-contained `webhook-test` route; `npm test` 39/40 with only `e2e` red (live-discovery environmental); guard suites 9/9 green; CDP/Muse.ai blocked by headless-run policy; still no commit/push per autonomy ladder.
- Phase 11 hardening 2026-12-21: unified `checkFeasibilityWithGemini` to single keyword fail-open policy with `feasibilityFallbackCount` metric (`src/discovery/index.js`); `AGENTS.md` synced to single-file HTML healing reality; Host Memory card un-nested (apps table removed, uptime/hostname shown in `src/dashboard/src/app/page.js`). Shell `windows_elevated setup_required` — runner, CDP, commit/push all blocked-unknown.
- Consolidation 2026-12-21 (file-tools only): removed duplicate light routes table in `src/dashboard/src/app/page.js`; single embed table remains. Route manifest by source: 1 page + 8 APIs. CDP `:9222` **verified** reachable with `Muse` tab; `:3000`/`:3001` refused via `web_fetch` (**unknown**). No commit/push.
- Loop 2026-12-21 `/loop 29m` (escalated shell, RED, NO commit/push): `build:dashboard` GREEN (exit 0, 9 routes); `tray --status` GREEN (STOPPED, both DBs exist, 101.12 KB log); `npm test` run A 34/40 + run B 37/40 (rotating Playwright/network flakes: `embed`, `injection-sandbox`, `e2e`, `embed-integration`, `staging-deployment`); CDP `:9222` **verified** (generic `Muse` tab, no factory tab); `:3000`/`:3001` refused; Muse.ai sweep blocked (account action).
- Hermetic-gate fix 2026-12-21 (ALL GREEN): `tests/setup.js` clears ambient LLM/Vercel/DB/webhook keys for deterministic mock-mode runs (`setupFiles` in `vitest.config.js`); 60s timeouts for slow-env browser (`injection-sandbox`, `embed-integration`, `dashboard`) and 1000-write load suites. `npm test` 40/40 (28.6s); `build:dashboard` GREEN; `:3001` crawl all 200s.
- Loop 2026-12-21 `/loop 29m` file-tools pass (NO commit/push): Tier-1 set re-read intact; route manifest 1 page + 8 APIs by source; CDP `:9222` verified reachable (generic `Muse` tab, no factory tab, nothing closed); shell gates unknown (`windows_elevated setup_required`); Muse.ai sweep blocked (account action).
- Loop 2026-12-21 `/loop 29m` shell-blocked + CDP verified (NO commit/push): CDP `:9222` verified (`Muse` tab `https://muse.ai/`, no factory tab, nothing closed); `:3001` refused, `:3000/api/pipeline/status` 404; Tier-1 source intact, live `AIza` 0 matches; `npm test`/build/tray/git/submodules + hydrated crawl unknown (shell fails closed); Muse.ai sweep blocked; GSC + WS/SSE proposed; version stays `4.3.0`.
- Loop 2026-12-21 `/loop 29m` re-probe (NO commit/push) + route-manifest + CDP full-list (NO commit/push): 1 page + 8 APIs by source; CDP `:9222` verified (`Muse` tab, no factory tab); `:3001` refused; Tier-1 intact; runner gates unknown (shell elevation needed); Muse.ai sweep blocked: CDP cache-hit, same `Muse` tab, no factory tab; `:3001` refused, `:3000` is bobmani (non-factory); Tier-1 embed/sandbox/logs + `seo`/`deployer` mock-fallback intact; runner gates unknown; no version bump.
- Loop 2026-12-21 `/loop 29m` parity audit (NO commit/push): 6 GET + 2 POST APIs confirmed by source (`apps`, `routes`, `seo`, `logs`, `pipeline/status`, `deployer/status` + `pipeline/run`, `webhook-test`); CDP `:9222` cache-hit verified (nothing closed); `:3001` Omnifeed non-factory; dashboard/generator/discovery parity gaps none new — no source edits (empty-patch fatal-throw still proposed, needs test change + runner).
- Loop 2026-12-21 `/loop 29m` gates GREEN (commit/push): `tray --status` GREEN (STOPPED, both DBs exist); `npm test` 40/40 GREEN (65.3s); `build:dashboard` GREEN (9 routes: `/` + 8 APIs); CDP `:9222` verified reachable (nothing closed); `:3001` Omnifeed non-factory, `:3000` refused; Muse.ai sweep blocked (account action).
- Loop 2026-12-21 `/loop 29m` gates split (NO commit/push): `tray --status` GREEN (STOPPED, both DBs, 142.68 KB log); `build:dashboard` GREEN (9 routes, Turbopack warnings only); `npm test` 39/40 RED (only `injection-sandbox` 60s timeout, untouched); CDP `:9222` verified (`Muse` tab, no factory tab); `:3001` Omnifeed non-factory; `:3000` refused; Muse.ai sweep blocked (account action, latest pass: CDP multi-tab verified, no factory tab; Tier-1 reported intact; runner gates unknown, no commit/push).
- Loop 2026-12-21 `/loop 29m` file-tools + CDP verified (NO commit/push): CDP `:9222` reachable (multi-tab, no factory tab, nothing closed); 1 page + 8 APIs by source; Tier-1 reported intact; live `AIza` 0 matches; shell gates unknown; Muse.ai sweep blocked; no version bump.
- Loop 2026-12-21 `/loop 29m` gap + parity audit (NO commit/push): Tier-2 gaps reported (Gemini shape, Vercel packager, `googleapis` dep, Slack sanitize, scheduler dead branches); one-UI parity reported intact; fixes proposed, runner verify blocked.
- Loop 2026-12-21 `/loop 29m` Tier-2 fixes applied (NO commit/push): Gemini shape guard; Vercel packager bounds + NOT-live fallback warnings; SEO `live` flags + optional `googleapis` declaration; Slack sanitize unification. Tier-1 + 1 page/8 APIs re-verified by source; runner gates blocked.
- Loop 2026-12-21 `/loop 29m` remaining-legs probe (NO commit/push): CDP verified reachable (no factory tab, nothing closed); Tier-1 + Tier-2 preserved by source; shell gates unattempted (fails closed) + `:3001` probe headless-refused + Muse.ai sweep blocked.
- Loop 2026-12-21 `/loop 29m` discovery shape-guard (NO commit/push): hardened `src/discovery/index.js` `checkFeasibilityWithGemini` to match `src/generator/index.js` — `response.ok` guard + optional-chain `candidates[0]` shape guard, both fail-open to `keywordFeasible` with `feasibilityFallbackCount`; Tier-1 (5s poll, clipboard fallback, PID signal-0 probe, tasklist) + Tier-2 (Vercel bounds/NOT-live, SEO live flags, Slack sanitize) re-verified intact by source; CDP `:9222` verified reachable via `web_fetch` (Lattice/Borg/AngelAgent/libjruntime/RealEstateCRM/Emperor/TurntUpToddler + about:blank, no factory tab, nothing closed); secrets: key-name refs only, no values; runner gates + hydrated crawl unknown (shell `windows_elevated setup_required`); Muse.ai sweep blocked (account action); `VERSION.md` stays `4.3.0`.
- Loop 2026-12-21 `/loop 29m` gates GREEN after revert (commit/push): `npm test` 40/40 GREEN (33.1s); `build:dashboard` GREEN (9 routes); `tray --status` GREEN (both DBs, 152.05 KB log); CDP `:9222` verified (no factory tab, nothing closed); offline-mock + honest-healing P1 reverted (broke `e2e` + `staging` contracts) → re-proposed as test+code change; Muse.ai sweep blocked (account action); `VERSION.md` stays `4.3.0`.
- Loop 2026-12-22 `/loop 29m` file-tools + CDP verified (NO commit/push): CDP `:9222` reachable (no factory tab, nothing closed); 1 page + 8 APIs by source; Tier-1 intact; live `AIza` 0 matches; runner gates + Muse.ai sweep unknown/blocked; `VERSION.md` stays `4.3.0`.
- Loop 2026-12-22 `/loop 29m` gap + docs governance (NO commit/push): dashboard Unknown fallbacks + discovery/vercel/seo/scheduler guards reported intact; mock CDN drift reported present (proposed test+code change); CDP verified; runner gates unknown/blocked; GSC + WS/SSE proposed.
- Loop 2026-12-22 `/loop 29m` exhaustive QA manifest (NO commit/push): 1 page + 8 APIs + sitemap 3 URLs reported; CDP cache-hit verified; P0 none / P1 mock-CDN/healing/GSC / P2 WS-SSE; Muse.ai sweep blocked; no commit.
- Loop 2026-12-22 `/loop 29m` module sweep (NO commit/push): healing marker + mock CDN reported present; vercel/seo/scheduler/notifications intact; CDP cache-hit verified; no new gaps.
- Loop 2026-12-22 `/loop 29m` route-manifest + Tier-1 + port probes (NO commit/push): 1 page + 8 APIs (6 GET + 2 POST) + sitemap 3 URLs reported; Tier-1/Tier-2 intact; CDP `:9222` verified, `:3000` 404 non-factory; runner gates + Muse.ai sweep unknown/blocked; no version bump.
- Loop 2026-12-22 `/loop 29m` clock + remaining legs (NO commit/push): session UTC Dec 22 2026; submodules present, sync unknown; `npm test`/`build`/`tray`/hydrated crawl unknown (shell/approval blocked); CDP version cache-hit verified; no version bump.
- Loop 2026-12-22 `/loop 29m` P1 joint fix file-tools-only (NO commit/push): offline mock + honest healing with `/* fixed */` contract kept; new `generator-offline` suite registered; 8 APIs + Tier-1/Tier-2 intact; runner gates + Muse.ai sweep blocked; no version bump.
- Loop 2026-12-22 `/loop 29m` file-tools + CDP verified (NO commit/push): Tier-1/Tier-2 + P1 offline mock + `generator-offline` registration re-read intact; 1 page + 8 APIs by source; `AIza` 0 matches; CDP `:9222` Edg/159 + multi-tab verified (no factory tab, nothing closed); `:3000` 404 non-factory; runner gates + Muse.ai sweep unknown/blocked; no version bump.

## [4.3.0] - 2026-11-08
### Added
- Consolidated and reorganized development and operational scripts in root `package.json` with `build:dashboard`, `start:dashboard`, `lint:dashboard`, and `clean:logs`.
- Updated `start-container.sh` to use the unified `npm run start:dashboard` centralized script.
- Hardened dashboard logs API (`/api/logs`) with line bounding, query parameter support (`?lines=N` up to 2000 lines), and empty file fallback handling.
- Added test coverage in `tests/dashboard-api.test.js` and registered in `vitest.config.js`.
- Bumping version to 4.3.0 across all documentation files and manifests.

## [4.2.0] - 2026-11-08
### Added
- Phase 5 Programmatic SEO Operations: Full automated sitemap XML updating with duplicate entry deduplication, dynamic robots.txt generation, Google Search Console site verification meta generator, and batch URL indexing API trigger (`src/seo/index.js`).
- Next.js SEO Monitoring Endpoint (`/api/seo`): Exposes indexed URL statistics, credentials verification, and sitemap counts to the dashboard.
- Real-Time Webhook Alerting Pipeline (`src/notifications.js`): Discord and Slack alert integrations with automatic mock fallback; integrated directly into daemon scheduler events (`src/scheduler.js`).
- Interactive Webhook Test Endpoint (`/api/pipeline/webhook-test`): Supports manual trigger of test alert dispatches from the dashboard UI.
- Unified Single-Page Dashboard Refinements: Added dedicated SEO & Sitemap metrics card, real-time live search filter bar across deployed subdomains and discovered backlog, and live test alert controls.
- Comprehensive Test Coverage Expansion: Added `tests/seo.test.js` and `tests/notifications.test.js` bringing test suite to 14 Vitest suites and 29 unit/integration tests with 100% pass rate.

## [4.1.0] - 2026-11-05
### Added
- Factory Webhook Notifications (`src/notifications.js`): Discord and Slack alert dispatches for spec generation warnings, self-healing loop failures, deployment successes, and fatal pipeline exceptions.
- Programmatic SEO Operations (Phase 5): Added Google Search Console site verification meta generator, dynamic robots.txt generator, sitemap URL extraction, batch indexing triggers, and dashboard SEO status endpoint (`/api/seo`).
- Automated CI/CD GitHub Actions Workflow: Added `.github/workflows/ci.yml` orchestrating automated dependencies installation, Vitest unit/integration testing (13 suites, 24 tests), Next.js dashboard build, factory dry-run smoke testing, and server tray health verification.
- Interactive Widget Sandbox Preview: Added instant sandboxed iframe preview directly inside the dashboard Active Subdomain Deployments table with DOM/CSS isolation.
- Performance Optimization: Parallelized discovery scraper execution in `src/discovery/index.js` using `Promise.allSettled`, reducing multi-source scraping cycle latency by ~43%.
- Multi-Tenant Vercel Deployment Inspection: added `verifyProjectDomain` and `getDeploymentStatus` to `src/deployer/vercel.js`.
- Dashboard Multi-Tenant Status API: added `/api/deployer/status` returning provider configuration, wildcard status, verification strategy, and active tenant routes.
- Dashboard Multi-Tenant UI Badge: added Vercel mode badge (Live/Mock) and tooltip to Live Subdomains card.
- Resilient scraper navigation: configured `--no-sandbox` and `--disable-setuid-sandbox` across Product Hunt and ChatGPT prompts scrapers with `domcontentloaded` wait strategy and timeout safeguards.
- Ingested prompt micro-utility into `discovery.db` and deployed `ready-to-get-started.utilityhub.com` into `routes.db` with docs at `docs/widgets/ready-to-get-started.md`.
- Automated factory cycle execution via CLI / Tray Controller (`node src/tray.js --run`, `node src/tray.js --dry-run`).
- Ingested 6 real-world utilities from App Store RSS into `discovery.db` (Google, Chrome, Phone Storage Cleaner, Edge, Apple Support, Verizon).
- Generated and deployed new client-side widget `unit-converter-pro.utilityhub.com` into `routes.db` and sitemap.
- Consolidated single-page monitoring dashboard UI in Next.js with high-value metric cards, real-time trigger controls, and informative tooltips.
- New dashboard backend endpoints: `/api/pipeline/run` (instant factory cycle execution & dry run) and `/api/pipeline/status` (system uptime, process memory, and database entity counts).
- Server tray & process management controller (`src/tray.js`) with support for `--status`, `--run`, `--dry-run`, `--start-all`, and `--quit`.
- New package scripts: `npm run tray`, `npm run start:all`, and `npm run stop`.

## [0.0.2] - LLM and Vercel Integrations
### Added
- Integrated actual `fetch` routines targeting the Gemini API in `src/generator/index.js` for spec creation and code generation.
- Integrated actual `fetch` routines targeting Vercel v9 and v13 REST endpoints for dynamic project generation and code deployment in `src/deployer/vercel.js`.
### Fixed
- Stabilized testing environments to use graceful mock fallback logic when API tokens (`GEMINI_API_KEY`, `VERCEL_API_TOKEN`) are not present in the environment variables.
### Added Submodules
- Initialized required submodules: `scrapingant`, `vercel/platforms`, and `shadcn-ui` into the `submodules/` directory to serve as reference architectures for future iterations.

## [0.0.3] - Template and Database Upgrades
### Added
- Created a base Next.js template in `src/generator/template` to serve as the boilerplate for all LLM-generated code.
- Initialized `shadcn/ui` primitives within the Next.js template to provide a robust starting library.
- Updated `src/generator/index.js` to dynamically copy the Next.js template to a temp folder and inject the generated React code directly into `page.tsx` during the Healing Loop.
- Migrated core database logic in `src/discovery/db.js` and `src/deployer/index.js` to support PostgreSQL via the `pg` package. The system now dynamically routes database connections to a remote PostgreSQL instance if `DATABASE_URL` is detected, while retaining the safe local SQLite fallback for testing.

## [0.0.4] - Repository Synchronization & Architecture Refinement
### Changed
- Executed Dual-Direction Intelligent Merge Engine to sync active feature branches into `main`.
- Cleaned up `.gitignore` to explicitly track `.db` files as mandated by Executive Protocol directives.

## [0.0.5] - Orchestration Scheduler & CLI
### Added
- Created `src/scheduler.js` to string together the entire pipeline sequentially (Discovery -> LLM Code Gen -> Heal Loop -> Vercel Deploy -> SEO Patch).
- Implemented `node-cron` to execute the overarching loop on a 6-hour interval.
- Created `index.js` as the main project CLI entry point, allowing users to start the orchestration cycle immediately or boot it as a background cron daemon. Added a `--dry-run` flag for safe debugging.

## [0.0.6] - Frontend Dashboard UI
### Added
- Created `src/dashboard` containing a fresh Next.js application to serve as the orchestrator's monitoring GUI.
- Added API endpoints in the dashboard (`/api/apps` and `/api/routes`) that dynamically hook into the root PostgreSQL or local SQLite state databases.
- Built a responsive UI using `shadcn/ui` Card and Table components to visualize the pipeline's progress, displaying discovered apps and actively deployed project URLs.

## [0.0.7] - Robust Logging Architecture
### Added
- Integrated the `winston` package as the global application logger (`src/logger.js`).
- Replaced all legacy `console.log` instances with standardized `logger.info` outputs.
- Established persistent rotating file logs (`factory.log`, `error.log`).
- Upgraded the Next.js `src/dashboard` to parse and tail the live `factory.log` file directly on the dashboard GUI.

## [0.0.8] - Dockerization and Deployment Configuration
### Added
- Added a root `Dockerfile` using `node:20-bullseye-slim`, installing necessary Playwright OS dependencies, and building the dashboard UI.
- Added a `docker-compose.yml` file configuring environment variable injection, port exposure (3000), and persistent local database mapping.
- Added `start-container.sh` to simultaneously launch the dashboard and the `npm start -- --cron` orchestrator daemon inside the container.

## [0.0.9] - Live RSS Discovery
### Added
- Upgraded `src/discovery/scraper.js` to target and parse Apple's live iTunes Top Free Utilities RSS feed using Playwright.
- Validated DOM extraction logic to natively parse `title`, `summary`, and `category` from the returned XML payload.
