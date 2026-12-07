#!/usr/bin/env node
// Writes public/sitemap.xml before every build (npm "prebuild").
//
// Lists the public pages of www.investraders.net: the landing pages and the
// investment network, plus one entry per investor, fund and published project,
// read from Supabase with the public key. Pages behind the login are not listed.
// If the database cannot be reached, the static pages are still written and the
// build continues.

import fs from 'fs';
import path from 'path';

const SITE = 'https://www.investraders.net';
const OUT = path.resolve(process.cwd(), 'public', 'sitemap.xml');

// Public pages, highest value first.
const STATIC_PAGES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/investment-network', changefreq: 'daily', priority: '0.9' },
  { path: '/investment-map', changefreq: 'weekly', priority: '0.9' },
  { path: '/matchmaker', changefreq: 'weekly', priority: '0.8' },
  { path: '/intelligence', changefreq: 'daily', priority: '0.8' },
  { path: '/event', changefreq: 'weekly', priority: '0.8' },
  { path: '/institutions', changefreq: 'monthly', priority: '0.7' },
  { path: '/individuals', changefreq: 'monthly', priority: '0.7' },
  { path: '/3m', changefreq: 'monthly', priority: '0.6' },
  { path: '/utica-command', changefreq: 'weekly', priority: '0.6' },
  { path: '/contact', changefreq: 'yearly', priority: '0.5' },
  { path: '/register', changefreq: 'yearly', priority: '0.5' },
];

function loadEnv() {
  const file = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const i = line.indexOf('=');
    if (i <= 0) continue;
    const key = line.slice(0, i).trim();
    if (key.startsWith('VITE_SUPABASE_') && !process.env[key]) process.env[key] = line.slice(i + 1).trim();
  }
}

async function rows(table, query) {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY not set');
  const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`${table}: HTTP ${res.status}`);
  return res.json();
}

const day = (value) => {
  const t = Date.parse(value || '');
  return Number.isFinite(t) ? new Date(t).toISOString().slice(0, 10) : null;
};
const escapeXml = (s) => String(s).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]);

async function dynamicPages() {
  const [orgs, vehicles, projects] = await Promise.all([
    rows('InvestmentOrganization', 'select=*&limit=1000'),
    rows('InvestmentVehicle', 'select=*&limit=1000'),
    rows('InvestmentProject', 'select=*&limit=1000'),
  ]);
  // Only reviewed listings: illustrative (demo) and pending profiles stay out of search results.
  const realOrgs = orgs.filter((o) => (o.slug || o.id) && ['VERIFIED', 'OFFICIAL'].includes(String(o.verification_status || '').toUpperCase()));
  const realOrgIds = new Set(realOrgs.map((o) => o.id));
  return [
    ...realOrgs.map((o) => ({ path: `/investment-network/${encodeURIComponent(o.slug || o.id)}`, lastmod: day(o.updated_at || o.updated_date || o.created_at || o.created_date), changefreq: 'weekly', priority: '0.7' })),
    ...vehicles.filter((v) => v.id && realOrgIds.has(v.organization_id))
      .map((v) => ({ path: `/investment-network/fund/${encodeURIComponent(v.id)}`, lastmod: day(v.updated_at || v.updated_date || v.created_at || v.created_date), changefreq: 'weekly', priority: '0.6' })),
    ...projects.filter((p) => p.id && String(p.project_status || '').toUpperCase() === 'PUBLISHED')
      .map((p) => ({ path: `/investment-project/${encodeURIComponent(p.id)}`, lastmod: day(p.updated_at || p.updated_date || p.created_at || p.created_date), changefreq: 'weekly', priority: '0.7' })),
  ];
}

async function main() {
  loadEnv();
  let pages = [...STATIC_PAGES];
  try {
    const extra = await dynamicPages();
    pages = pages.concat(extra);
    console.log(`sitemap: ${STATIC_PAGES.length} pages + ${extra.length} investor, fund and project pages`);
  } catch (error) {
    console.warn(`sitemap: database not reachable (${error.message}); writing the ${STATIC_PAGES.length} static pages only`);
  }
  const seen = new Set();
  const body = pages
    .filter((p) => !seen.has(p.path) && seen.add(p.path))
    .map((p) => [
      '  <url>',
      `    <loc>${escapeXml(SITE + p.path)}</loc>`,
      p.lastmod ? `    <lastmod>${p.lastmod}</lastmod>` : '',
      `    <changefreq>${p.changefreq}</changefreq>`,
      `    <priority>${p.priority}</priority>`,
      '  </url>',
    ].filter(Boolean).join('\n'))
    .join('\n');
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`);
}

main().catch((error) => {
  // Never block a deploy because of the sitemap.
  console.warn(`sitemap: not generated (${error.message})`);
});
