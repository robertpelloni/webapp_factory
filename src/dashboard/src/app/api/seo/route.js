import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Resolve sitemap.xml flexibly whether cwd is repo root or src/dashboard
    const sitemapCandidates = [
      path.resolve(process.cwd(), 'src/seo/sitemap.xml'),
      path.resolve(process.cwd(), '../../src/seo/sitemap.xml'),
    ];
    const sitemapPath = sitemapCandidates.find((p) => fs.existsSync(p)) || sitemapCandidates[0];
    let urls = [];
    let sitemapExists = false;

    if (fs.existsSync(sitemapPath)) {
      sitemapExists = true;
      const content = fs.readFileSync(sitemapPath, 'utf8');
      const matches = content.match(/<loc>(.*?)<\/loc>/g);
      if (matches) {
        urls = matches.map(loc => loc.replace('<loc>', '').replace('</loc>', '').trim());
      }
    }

    // Resolve GCP credentials flexibly whether cwd is repo root or src/dashboard
    const gcpCandidates = [
      path.resolve(process.cwd(), 'gcp-service-account.json'),
      path.resolve(process.cwd(), '../../gcp-service-account.json'),
    ];
    const gcpCredentialsPath = gcpCandidates.find((p) => fs.existsSync(p)) || gcpCandidates[0];
    const hasGcpCredentials = fs.existsSync(gcpCredentialsPath);

    return NextResponse.json({
      success: true,
      seo: {
        sitemapExists,
        urlCount: urls.length,
        urls,
        indexingMode: hasGcpCredentials ? 'Google Search Console API' : 'Mock Ping Fallback',
        googleVerificationConfigured: Boolean(process.env.GOOGLE_SITE_VERIFICATION),
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
