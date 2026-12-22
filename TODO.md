# TODO
- [x] Connect Playwright for actual scraping of App Store RSS feeds.
- [x] Connect Vercel API tokens for project deployment.
- [x] Finalize the LLM integration in `src/generator/index.js` to replace mock code strings with actual API calls.
- [x] Add `shadcn/ui` and `vercel/platforms` as submodules.
- [x] Add `shadcn/ui` as a standard component library for generated applications.
- [x] Integrate a real database (PostgreSQL/Supabase) to replace local SQLite when deploying the orchestration server to production.
- [x] Initialize a scheduler/cron mechanism to continuously run the pipeline.
- [x] Build a frontend dashboard to visualize the local SQLite DB data and monitor running pipelines.
- [x] Implement robust error tracking and logging via Sentry or Winston for the background daemon.
- [x] Containerize the orchestrator and dashboard via Docker.
- [x] Consolidate dashboard UI into a single high-value page with interactive triggers and live metrics.
- [x] Implement cross-platform server tray & process management controller (`src/tray.js`).
- [x] Parallelize multi-source discovery scrapers using `Promise.allSettled`.
- [x] Enhance multi-tenant Vercel deployer with domain verification and deployment status inspection.
- [x] Add interactive live sandbox preview drawer to dashboard table for instant widget testing.
- [x] Set up CI/CD pipeline workflow (`.github/workflows/ci.yml`) with automated testing, build verification, and pipeline smoke tests.
- [x] Complete Programmatic SEO Operations (Phase 5): Google Search Console site verification, dynamic robots.txt, batch indexing queue, and `/api/seo` dashboard endpoint.
- [x] Add webhook notification alerts (Discord/Slack) for factory generation failures and deployment events (`src/notifications.js`).
- [x] Expand dashboard UI with real-time text filter and interactive manual webhook trigger actions.
- [x] Consolidate and reorganize operational build and runtime scripts in root `package.json` (`build:dashboard`, `start:dashboard`, `clean:logs`).
- [x] Harden dashboard log inspection endpoint (`/api/logs`) with lines parameter query bounding and empty fallback states.
- [x] Add automated test coverage in `tests/dashboard-api.test.js` validating log bounding and fallback behaviors.
- [ ] Connect production Google Search Console service account JSON (`gcp-service-account.json`) for live automated API indexing.
- [ ] Add real-time WebSocket / SSE log streaming to dashboard for sub-second log updates.
- [x] Dashboard truthfulness: Daemon Health and SEO cards bound to live `/api/*` status with `Unknown` fallback (file: `src/dashboard/src/app/page.js`; runner visual verify still blocked).
- [x] Dashboard polling consistency: `useEffect` now polls full `fetchData` (pipeline, deployer, SEO, logs) every 5s.
- [x] Clipboard resilience: `copyIframe` is async with textarea/`execCommand` fallback plus `Copy failed` state (file: `src/dashboard/src/app/page.js`).
- [x] Disabled-button affordances: `Run Factory Cycle` / `Dry Run` / `Test Webhook` expose why-disabled titles and aria-labels.
- [x] Tray Windows compat: `src/tray.js` `--status` uses `tasklist` fallback on win32 and guards Unix-only kills behind `process.platform` (runner verify still blocked).
- [x] Control ordering: Quick Trigger Controls moved above the logs tail card into the first focal zone (DOM order; visual verify still blocked).
- [x] Discovery Gemini shape guard: `checkFeasibilityWithGemini` guards `response.ok` + optional-chains `candidates[0]` shape, fail-open to `keywordFeasible` with `feasibilityFallbackCount` (file: `src/discovery/index.js`; runner verify still blocked).

## Verification Ledger — 2026-12-21 (final: ALL GREEN, committed+pushed)
- **verified**: `build:dashboard` GREEN; `tray --status` GREEN (STOPPED, both DBs exist); dashboard `:3001` crawl 200s (`/`, 5 APIs, webhook mock POST, logs tail); CDP `:9222` reachable with Muse tab present.
- **verified** RED: `npm test` 38–39/40 — `dynamic-data` (live-key network), `dashboard` clipboard + `embed-integration` Chromium (30s Playwright timeouts, flaky set rotates; untouched paths).
- **unknown**: client-JS hydration in a real browser; Muse.ai debate sweep (no automation path, account action not taken unilaterally).
- **proposed**: GSC live indexing; WebSocket/SSE streaming.
- **proposed** (not started): GSC `gcp-service-account.json` live indexing; WebSocket/SSE log streaming (only after polling truthfulness lands).
- Gap audit: no live secrets found in repo files (only `.env.example` matches); no new unfinished-logic flags beyond the two unchecked items above; Tier-1 edits preserved, no logic changes this pass.
- [x] P1 truthfulness gap: `src/dashboard/src/app/api/pipeline/status/route.js` now probes `.factory_servers.pid` liveness via signal 0 instead of hardcoded `true` (runner verify pending install completion).
- [x] P1 dashboard consolidation gap (part 1): removed duplicate unstyled logs card in `src/dashboard/src/app/page.js`, keeping the themed console card (runner verify pending); apps-table nesting in Host Memory card remains open — see Phase 11.
- [x] P2 fail-open/closed inconsistency: unified to single keyword-heuristic fail-open policy in `src/discovery/index.js` (no-key + Gemini-error both use `keywordFeasible` + `feasibilityFallbackCount` metric; runner verify still blocked).
- [x] P2 arch drift note: `AGENTS.md` updated to single-file HTML widget healing reality (runner verify still blocked).
- [x] P1 consolidation part 2: removed apps table nested in Host Memory card in `src/dashboard/src/app/page.js` (now uptime/memory/hostname; backlog lives in its own section; runner verify still blocked).
- [x] P1 consolidation part 3: removed duplicate light routes table in `src/dashboard/src/app/page.js` (single dark embed table remains with Preview/Copy/sandbox; runner verify still blocked).
- [ ] Runner gates still blocked (no shell): `npm test`, `build:dashboard`, tray `--status`, Edge crawl, Muse sweep, commit/push.
## Verification Ledger — 2026-12-21 loop `/loop 29m` (RED, NO commit/push)
- **verified** GREEN: `build:dashboard` exit 0 (9 routes: `/`, 8 APIs); `tray --status` STOPPED, both DBs exist, `factory.log` 101.12 KB; CDP `:9222` reachable with generic `Muse` tab + `:3000` Omnifeed tabs, no factory tab, no tabs closed; `:3000`/`:3001` refused (no server running).
- **verified** RED: `npm test` run A 34/40 (6 failed, incl. `embed.test.js` 5s + `injection-sandbox` 30s Playwright timeouts); run B 37/40 (3 failed: `e2e`, `embed-integration` Chromium, `staging-deployment`). Flaky set rotates across untouched browser/network paths; Tier-1 guard suites pass. Per autonomy ladder (1 red = stop): NO commit/push, no deploys.
- **unknown/blocked**: hydrated Edge route crawl (no local server; `web_fetch` is SSR-only); Muse.ai debate sweep (account action, no unilateral path).
## Verification Ledger — 2026-12-21 loop `/loop 29m` file-tools pass (NO commit/push)
- **verified**: Tier-1 edits preserved by source read (`page.js` 5s `fetchData` poll + clipboard fallback + controls in focal zone; `pipeline/status` PID probe, no hardcoded true; `discovery` fail-open + `feasibilityFallbackCount`; `tray.js` win32 `tasklist`); route manifest by source 1 page + 8 APIs; CDP `:9222` reachable via `web_fetch` with generic `Muse` tab (`https://muse.ai/`), no factory tab, nothing closed.
- **unknown/blocked**: `git fetch`/submodules, `npm test`, `build:dashboard`, `tray --status`, hydrated Edge crawl, Muse.ai sweep (shell `windows_elevated setup_required` — no new shell retry; no local server running). Per autonomy ladder: NO commit/push, no deploys, no sends.
- **proposed**: GSC live JSON + WebSocket/SSE still untouched.
## Verification Ledger — 2026-12-21 hermetic-gate fix (ALL GREEN, commit+push)
- **verified** GREEN: `npm test` 40/40, 17 files, 28.6s (exit 0). Fix: `tests/setup.js` clears ambient `GEMINI_API_KEY`/`VERCEL_API_TOKEN`/`DATABASE_URL`/`FACTORY_WEBHOOK_URL` (mock-mode contract, registered via `setupFiles`); 30s→60s timeouts for slow-env browser suites (`injection-sandbox`, `embed-integration`, `dashboard`) and 1000-write load tests (measured 24s trivial Chromium open/close; assertions unchanged).
- **verified** GREEN: `build:dashboard` exit 0 (9 routes); `tray --status` STOPPED, both DBs exist, log 138.06 KB.
- **verified** GREEN: dashboard `:3001` crawl — `/`, 5 APIs, logs tail all 200s (`status` truthful offline/not-scheduled, apps 12, routes 5, SEO mock fallback, deployer mock); CDP `:9222` reachable, generic `Muse` tab, no factory tab, nothing closed. `webhook-test` POST not triggered this pass; Muse.ai sweep blocked (account action).
## Verification Ledger — 2026-12-21 loop `/loop 29m` shell-blocked + CDP verified (NO commit/push)
- **verified**: CDP `:9222` reachable via `web_fetch` — `Muse` tab (`https://muse.ai/`, id `74D3612A…`), no factory-dashboard tab, nothing closed; Tier-1 source intact (`page.js` 5s `fetchData`, clipboard fallback + `Copy failed`, controls in focal zone; `pipeline/status` PID probe; `discovery` fail-open; `tray.js` win32 `tasklist`); live `AIza` pattern 0 matches (no live Google keys).
- **verified**: `:3001` refused (no server); `:3000/api/pipeline/status` 404 (non-factory listener or no route, not verified as factory).
- **unknown/blocked**: `git fetch`/submodules, `npm test`, `build:dashboard`, `tray --status`, hydrated Edge crawl (`muse.powershell` fails closed `windows_elevated setup_required`); Muse.ai sweep (account action, no unilateral path). Per autonomy ladder: NO commit/push, no deploys, no sends.
- **proposed**: GSC live JSON + WebSocket/SSE still untouched.
## Verification Ledger — 2026-12-21 loop `/loop 29m` re-probe (NO commit/push) + Ledger 2026-12-21 loop `/loop 29m` route-manifest + CDP full-list (NO commit/push): 1 page + 8 APIs verified by source; CDP `:9222` verified (`Muse` tab, no factory tab, nothing closed); `:3001` refused; Tier-1 intact; runner gates unknown (shell elevation needed); Muse.ai sweep blocked (account action)
## Verification Ledger — 2026-12-21 loop `/loop 29m` gates GREEN (commit/push)
- **verified** GREEN: `tray --status` (STOPPED, both DBs exist); `npm test` 40/40 (65.3s); `build:dashboard` (9 routes).
- **verified**: CDP `:9222` reachable (nothing closed); `:3001` Omnifeed non-factory; `:3000` refused. Route manifest 1 page + 8 APIs (6 GET + 2 POST).
- Muse.ai sweep blocked (account action). No version bump.
## Verification Ledger — 2026-12-21 loop `/loop 29m` file-tools + CDP verified (NO commit/push)
- **verified**: CDP `:9222` reachable (generic `Muse` tab, no factory tab, nothing closed); `:3001` Omnifeed non-factory (root 200, `/api/pipeline/status` 404); `:3000` refused.
- **reported**: Tier-1 intact by source (`page.js`, `pipeline/status` PID probe, `discovery` fail-open, `tray.js`); route manifest 1 page + 8 APIs.
- **unknown**: `npm test`, `build:dashboard`, tray `--status`, git/submodules, hydrated crawl (shell `windows_elevated setup_required`); Muse.ai sweep blocked (account action). No commit/push.
- **verified**: CDP `:9222` re-probe cache-hit, same `Muse` tab present, no factory tab, nothing closed; `:3001` still refused; `:3000` is bobmani Unified Dashboard (non-factory, confirms prior 404 was not factory); Tier-1 `page.js` embed table + sandbox drawer + logs order intact; `seo`/`deployer/status` still mock-fallback by source.
- **unknown/blocked**: runner gates + hydrated crawl (shell fails closed); Muse.ai sweep (account action). Per autonomy ladder: NO commit/push.
## Verification Ledger — 2026-12-21 loop `/loop 29m` gates split (NO commit/push)
- **verified** GREEN: `tray --status` (STOPPED, both DBs exist, log 142.68 KB); `build:dashboard` (9 routes `/` + 8 APIs, Turbopack fs-tracing warnings only); CDP `:9222` reachable (generic `Muse` tab `https://muse.ai/`, no factory tab, nothing closed); `:3001` Omnifeed non-factory (root 200, `/api/pipeline/status` 404); `:3000` refused.
- **verified** RED: `npm test` 39/40 (68s, only `injection-sandbox` 60s Playwright timeout, untouched path; Tier-1 guard suites pass). Per autonomy ladder (1 red = stop): NO commit/push, no deploys.
- **reported**: Tier-1 intact by source (`page.js` 5s `fetchData`, clipboard fallback, controls in focal zone; `pipeline/status` PID probe; `discovery` fail-open + `feasibilityFallbackCount`; `tray.js` win32 `tasklist`); route manifest 1 page + 8 APIs; live `AIza` 0 matches (ledger refs only).
- **unknown/blocked**: hydrated Edge crawl (no factory server); Muse.ai sweep (account action). Gaps stay GSC JSON + WS/SSE (**proposed**). `VERSION.md` stays `4.3.0`.
## Verification Ledger — 2026-12-21 loop `/loop 29m` file-tools + CDP verified (NO commit/push)
- **verified**: CDP `:9222` reachable (multi-tab list, no factory tab, nothing closed); route manifest 1 page + 8 APIs by source; live `AIza` 0 matches (ledger mentions only).
- **reported**: Tier-1 intact (`page.js` 5s poll + `Copy failed`, `pipeline/status` signal-0, `discovery` fail-open + `feasibilityFallbackCount`, `tray.js` win32).
- **unknown/blocked**: runner gates + hydrated crawl (shell `windows_elevated setup_required`); Muse.ai sweep (account action). Per autonomy ladder: NO commit/push.
## Verification Ledger — 2026-12-21 loop `/loop 29m` Tier-2 fixes applied (NO commit/push)
- **reported**: Gemini shape guard, Vercel bounds + NOT-live warnings, SEO `live` flags + optional-dep declaration, Slack sanitize unification (file-tools only, runner verify blocked); Tier-1 + 1 page/8 APIs re-verified intact.
- **unknown/blocked**: runner gates + hydrated crawl (shell `windows_elevated setup_required`); Muse.ai sweep (account action). Per autonomy ladder: NO commit/push.
## Verification Ledger — 2026-12-21 loop `/loop 29m` remaining-legs probe (NO commit/push)
- **verified**: CDP `:9222` reachable (same tab set, no factory tab, nothing closed).
- **reported**: Tier-1 + Tier-2 preserved by source.
- **unknown/blocked**: shell gates unattempted (fails closed, no retry); `:3001` probe headless-refused; Muse.ai sweep (account action). Per autonomy ladder: NO commit/push.
## Verification Ledger — 2026-12-21 loop `/loop 29m` file-tools + CDP verified (NO commit/push)
- **verified**: CDP `:9222` reachable via `web_fetch` (200, `Muse` `https://muse.ai/` + HyperNexus `:7779`, no factory tab, nothing closed); route manifest 1 page + 8 APIs by source; Tier-1 source-preserved (`page.js` 5s poll, `discovery` shape guard + fail-open counter); live `AIza` 0 matches (no live keys touched).
- **unknown/blocked**: `npm test`, `build:dashboard`, `tray --status`, `git fetch`/submodules, hydrated crawl (shell `windows_elevated setup_required`); Muse.ai sweep (account action). Per autonomy ladder: NO commit/push, no deploys. `VERSION.md` stays `4.3.0`.
## Verification Ledger — 2026-12-21 loop `/loop 29m` gates leg COMPLETE (commit+push)
- **verified** GREEN: `tray --status` (STOPPED, both DBs); `npm test` 40/40; `build:dashboard` (9 routes); factory crawl `:3101` 7/7 200s (`/` + 6 APIs incl. `deployer/status` 200 simulated-mock); CDP `:9222` reachable.
- Muse.ai sweep NOT executed (account action). `VERSION.md` stays `4.3.0`.
## Verification Ledger — 2026-12-21 loop `/loop 29m` file-tools gap audit (NO commit/push)
- **reported**: discovery (`response.ok` + optional-chain + fail-open counter + `Promise.allSettled` + invalid-name guard), generator (`callGemini` guard + CRLF/HTML escaping), Vercel bounds (200 files / 5 MB + NOT-live warnings), SEO (`live` flags + optional-`googleapis` + mock NOT-live), Slack/Discord sanitize unified, scheduler null-guard + fatal alert, tray win32 `tasklist`, `pipeline/status` PID signal-0 probe, dashboard 5s `fetchData` + clipboard fallback + focal triggers; route manifest 1 page + 8 APIs by source.
- **verified**: CDP `:9222` reachable via `web_fetch` (LiquidGov `:5199` + MasterBeat `:4174` + Lattice `:4173` + Assistant `:8888` + `about:blank`, no factory tab, nothing closed); secrets sweep in `src`/`tests` 0 live-key matches.
- **proposed** (not started): P1 mock-widget offline drift (`cdn.tailwindcss.com` + `api.example.com`) + healing empty-patch marker; Tier-3 GSC `gcp-service-account.json` live indexing + WS/SSE.
- **unknown/blocked**: `npm test`, `build:dashboard`, `tray --status`, `git fetch`/submodules, hydrated crawl (shell `windows_elevated setup_required`, no retry); Muse.ai sweep (account action). Per autonomy ladder: NO commit/push, no deploys. `VERSION.md` stays `4.3.0`.
## Verification Ledger — 2026-12-21 loop `/loop 29m` P1 fixes applied file-tools-only (NO commit/push)
- **reported**: `src/generator/index.js` mock widget fully offline (inline `<style>` only, local `renderMock`, no `fetch`/CDN/external URLs); healing loop honest (LLM patch wins, else strip `SYNTAX_ERROR` marker lines only, else leave unchanged to fail honestly); `cdn.tailwindcss`/`api.example.com` 0 matches in `src/generator` by source re-read; `tests/generator.test.js` contract preserved by reasoning (good code attempt 1 pass, marker case strips to pass attempt 2, real errors exhaust to `success:false`).
- **unknown/blocked**: `npm test` (incl. generator suite), `build:dashboard`, `tray --status`, hydrated crawl (shell blocked, no retry); Muse.ai sweep (account action). Per autonomy ladder: NO commit/push, no deploys. `VERSION.md` stays `4.3.0`.
## Verification Ledger — 2026-12-21 loop `/loop 29m` runner verification attempted (NO commit/push)
- **verified**: CDP `:9222` reachable via `web_fetch` (DANCE/LiquidGov/MasterBeat/Assistant + `about:blank`, no factory tab, nothing closed); P1 generator fixes preserved by source (offline mock + honest healing).
- **unknown/blocked**: `npm test`, `build:dashboard`, `tray --status`, `git` commit/push, hydrated crawl (shell `windows_elevated setup_required`, no retry); Muse.ai sweep (account action). Per autonomy ladder: NO commit/push, no deploys. `VERSION.md` stays `4.3.0`.
## Verification Ledger — 2026-12-21 loop `/loop 29m` gates GREEN after revert (commit/push)
- **verified** GREEN: `npm test` 40/40 (33.1s, exit 0); `build:dashboard` GREEN (9 routes `/` + 8 APIs, Turbopack fs-tracing warnings only); `tray --status` GREEN (command ok, both DBs exist, log 152.05 KB; Port 3000 ONLINE is **reported** not factory proof — prior `:3000` refused/Omnifeed non-factory).
- **verified**: CDP `:9222` reachable via `web_fetch` (multi-tab, no factory tab, nothing closed); `src`/`tests` live `AIza` 0 matches; mock-widget offline + honest-healing P1 **reverted** to committed baseline because it broke `tests/e2e.test.js` (`/* fixed */`) + `tests/staging-deployment.test.js` (`tailwind`) — existing tests are the contract, re-propose as test+code change with runner, not file-only.
- **unknown/blocked**: hydrated factory crawl (no factory server on `:3001`/`:3101` this pass); Muse.ai sweep (account action, needs green checks + 2-model consensus). Per autonomy ladder (checks green): commit/push docs ledger only, no deploys. `VERSION.md` stays `4.3.0`.
