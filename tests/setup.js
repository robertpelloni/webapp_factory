// Hermetic test env: unit/integration suites encode the mock-mode contract
// (no live Gemini/Vercel/Postgres). Ambient dev keys must not change behavior.
process.env.NODE_ENV = 'test';
delete process.env.GEMINI_API_KEY;
delete process.env.VERCEL_API_TOKEN;
delete process.env.DATABASE_URL;
delete process.env.FACTORY_WEBHOOK_URL;
