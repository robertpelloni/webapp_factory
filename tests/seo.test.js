import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as seoPkg from '../src/seo/index.js';
import fs from 'fs';
import path from 'path';

const sitemapPath = path.resolve(process.cwd(), 'src/seo/sitemap.xml');
const mockCredsPath = path.resolve(process.cwd(), 'gcp-service-account.json');
const testSubdomain = 'vitest-seo.utilityhub.com';
const batchSubdomain = 'vitest-seo-batch.utilityhub.com';

let sitemapSnapshot = null;

// updateSitemap writes to the committed sitemap file, so snapshot it and
// restore afterwards to avoid polluting the repo with test entries.
beforeAll(() => {
  if (fs.existsSync(sitemapPath)) {
    sitemapSnapshot = fs.readFileSync(sitemapPath, 'utf8');
  }
  if (fs.existsSync(mockCredsPath)) {
    fs.unlinkSync(mockCredsPath);
  }
});

afterAll(() => {
  if (sitemapSnapshot !== null) {
    fs.writeFileSync(sitemapPath, sitemapSnapshot);
  }
  if (fs.existsSync(mockCredsPath)) {
    fs.unlinkSync(mockCredsPath);
  }
});

describe('SEO Engine', () => {

  it('should generate metadata containing the app name and category', () => {
    const meta = seoPkg.generateMetadata('Percentage Calculator', 'Math');
    expect(meta).toContain('<title>Percentage Calculator');
    expect(meta).toContain('Math');
  });

  it('should generate google verification meta tag when token is present', () => {
    const meta = seoPkg.generateGoogleVerificationMeta('mock-verification-token-123');
    expect(meta).toContain('<meta name="google-site-verification" content="mock-verification-token-123">');

    const emptyMeta = seoPkg.generateGoogleVerificationMeta('');
    expect(emptyMeta).toBe('');
  });

  it('should generate valid robots.txt with sitemap reference', () => {
    const robots = seoPkg.generateRobotsTxt(testSubdomain);
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain(`Sitemap: https://${testSubdomain}/sitemap.xml`);
  });

  it('should extract sitemap URLs correctly', () => {
    seoPkg.updateSitemap(testSubdomain);
    const urls = seoPkg.getSitemapUrls();
    expect(Array.isArray(urls)).toBe(true);
    expect(urls).toContain(`https://${testSubdomain}`);
  });

  it('should update sitemap without duplicates', () => {
    // Initial update
    const content = seoPkg.updateSitemap(testSubdomain);
    expect(content).toContain(`https://${testSubdomain}`);

    // Attempt duplicate update
    const newContent = seoPkg.updateSitemap(testSubdomain);

    // Check that there is only one occurrence
    const matches = newContent.match(new RegExp(`https://${testSubdomain}`, 'g'));
    expect(matches).toHaveLength(1);
  });

  it('should fallback to mock indexing when GCP credentials are missing', async () => {
    // Ensure we don't accidentally have a creds file during this test
    if (fs.existsSync(mockCredsPath)) fs.unlinkSync(mockCredsPath);
    const result = await seoPkg.triggerIndexing(testSubdomain);
    expect(result.success).toBe(true);
    expect(result.method).toBe('mock');
  });

  it('should support batch indexing triggers', async () => {
    if (fs.existsSync(mockCredsPath)) fs.unlinkSync(mockCredsPath);
    const results = await seoPkg.batchTriggerIndexing([testSubdomain, batchSubdomain]);
    expect(results).toHaveLength(2);
    expect(results[0].subdomain).toBe(testSubdomain);
    expect(results[0].success).toBe(true);
  });

  it('should safely catch and return failure if invalid GCP credentials are provided to Google API', async () => {
    // Create a temporary, invalid credentials file to force the API path to fail
    fs.writeFileSync(mockCredsPath, JSON.stringify({ type: 'service_account', invalid: 'mock_data' }));

    try {
      const result = await seoPkg.triggerIndexing(testSubdomain);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    } finally {
      if (fs.existsSync(mockCredsPath)) fs.unlinkSync(mockCredsPath);
    }
  });
});
