import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const pagePath = path.resolve(process.cwd(), 'src/dashboard/src/app/page.js');

function readPage() {
  return fs.readFileSync(pagePath, 'utf8');
}

describe('Dashboard truthfulness (Tier-1)', () => {
  it('binds SEO badge to live status with Unknown fallback', () => {
    const src = readPage();
    expect(src).toContain('Sitemap OK');
    expect(src).toContain('Unknown');
    expect(src).toContain('seoStatus ?');
  });

  it('binds Daemon Health to live status with Unknown fallback', () => {
    const src = readPage();
    expect(src).toContain('daemonOnline');
    expect(src).toContain('Status unavailable');
  });

  it('polls all live endpoints, not logs only', () => {
    const src = readPage();
    expect(src).toContain('setInterval(fetchData, 5000)');
    expect(src).not.toContain('setInterval(fetchLogs');
  });

  it('has clipboard fallback and failure state', () => {
    const src = readPage();
    expect(src).toContain('copyError');
    expect(src).toContain('execCommand');
    expect(src).toContain('Copy failed');
  });

  it('exposes why-disabled affordances on trigger buttons', () => {
    const src = readPage();
    expect(src).toContain('Factory cycle running');
    expect(src).toContain('aria-label="Run factory cycle');
    expect(src).toContain('aria-label="Dry run factory cycle');
    expect(src).toContain('aria-label="Send test webhook alert"');
  });

  it('places primary trigger controls before the logs card', () => {
    const src = readPage();
    const controls = src.indexOf('Quick Trigger Controls');
    const logs = src.indexOf('Autonomous Daemon Console Logs');
    expect(controls).toBeGreaterThan(-1);
    expect(logs).toBeGreaterThan(-1);
    expect(controls).toBeLessThan(logs);
  });
});
