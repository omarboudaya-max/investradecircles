#!/usr/bin/env node
// Runs after `vite build`. Makes the public pages of www.investraders.net readable
// by search engines and AI assistants that do not run JavaScript:
//
//   dist/app.html            the untouched app shell, served for every other address
//   dist/index.html          the home page, pre-filled
//   dist/<page>.html         one pre-filled file per public page (served at /<page>
//                            thanks to "cleanUrls" in vercel.json)
//   dist/sitemap.xml         every page written here
//
// Each pre-filled page has its own title, description, social tags, canonical link,
// structured data (schema.org JSON-LD) and its main content as plain HTML inside
// #root. React replaces that content as soon as the app starts, so visitors see the
// normal site. Texts come from the app's own French translations and from the
// public database tables, so they match what the site shows.
//
// Never fails the build: if something goes wrong, the app shell is still in place.

import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://www.investraders.net';
const SITE_NAME = 'Investraders';
const LOGO = `${SITE}/logo.png`;
// Dates of the Investrade 1 forum (the event page shows them as text).
const EVENT = { start: '2027-04-20', end: '2027-04-21', venue: 'Palais des Congrès', city: 'Tunis', country: 'TN' };

// ── Small helpers ───────────────────────────────────────────────────────────

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clip = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).replace(/\s+\S*$/, '')}…` : t; };
const humanize = (code) => String(code || '').toLowerCase().replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const label = (map, code) => map[code] || humanize(code);
const list = (arr) => (Array.isArray(arr) ? arr.filter(Boolean) : []);
const day = (v) => { const t = Date.parse(v || ''); return Number.isFinite(t) ? new Date(t).toISOString().slice(0, 10) : null; };
const safeSegment = (s) => /^[A-Za-z0-9._~-]+$/.test(String(s || '')) && !String(s).includes('..');
const fr = (n) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: 2 });
const mtnd = (n) => (n === null || n === undefined || Number.isNaN(Number(n)) ? '' : Number(n) >= 1 ? `${fr(n)} M TND` : `${fr(Math.round(Number(n) * 1000))} K TND`);

const ORG_TYPE = {
  VENTURE_CAPITAL: 'Capital-risque', PRIVATE_EQUITY: 'Capital-investissement', DEVELOPMENT_FINANCE_INSTITUTION: 'Institution de financement du développement',
  CORPORATE_VENTURE_CAPITAL: 'Capital-risque d’entreprise', FAMILY_OFFICE: 'Family office', SOVEREIGN_WEALTH_FUND: 'Fonds souverain',
  ASSET_MANAGER: 'Société de gestion', FUND_OF_FUNDS: 'Fonds de fonds', ANGEL_NETWORK: 'Réseau de business angels', BANK: 'Banque',
  INSTITUTIONAL_INVESTOR: 'Investisseur institutionnel', IMPACT_INVESTOR: 'Investisseur à impact', GOVERNMENT_FUND: 'Fonds public',
};
const STAGE = {
  IDEA: 'Idée', PRE_SEED: 'Pré-amorçage', SEED: 'Amorçage', EARLY_STAGE: 'Early stage / Série A', STARTUP: 'Démarrage', GROWTH: 'Croissance',
  EXPANSION: 'Expansion', SCALE_UP: 'Scale-up', MATURE: 'Maturité', PRIVATE_EQUITY: 'Capital-transmission', INFRASTRUCTURE: 'Infrastructure',
};
const SEEKING = { EQUITY: 'Fonds propres', DEBT: 'Dette', PARTNERSHIP: 'Partenariat', EXPORT: 'Export', JOINT_VENTURE: 'Coentreprise', GRANT: 'Subvention', LAND: 'Foncier', TECHNOLOGY: 'Technologie' };
const PROJECT_TYPE = { AGRI_FOOD: 'Agroalimentaire', TECH: 'Technologie', HEALTHCARE: 'Santé', ENERGY: 'Énergie', RENEWABLE_ENERGY: 'Énergies renouvelables', INDUSTRY: 'Industrie', TOURISM: 'Tourisme', REAL_ESTATE: 'Immobilier', LOGISTICS: 'Logistique', MANUFACTURING: 'Industrie manufacturière' };
const FUND_STATUS = { ACTIVE_INVESTING: 'En phase d’investissement', FUNDRAISING: 'En levée de fonds', CLOSED: 'Clôturé', FULLY_INVESTED: 'Entièrement investi' };

function loadEnv() {
  const file = path.join(ROOT, '.env.local');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const i = line.indexOf('=');
    if (i <= 0) continue;
    const key = line.slice(0, i).trim();
    if (key.startsWith('VITE_SUPABASE_') && !process.env[key]) process.env[key] = line.slice(i + 1).trim();
  }
}

async function rows(table, query = 'select=*&limit=1000') {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY not set');
  const res = await fetch(`${url}/rest/v1/${table}?${query}`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`${table}: HTTP ${res.status}`);
  return res.json();
}

// ── Page shell ──────────────────────────────────────────────────────────────

const NAV = [
  ['/', 'Accueil'], ['/investment-network', 'Investisseurs & fonds'], ['/investment-map', 'Projets d’investissement'],
  ['/matchmaker', 'Matchmaker'], ['/intelligence', 'Radar économique'], ['/event', 'Investrade 1 — 2027'], ['/contact', 'Contact'],
];

const STYLE = `<style id="seo-page-style">
.seo-page{font-family:Inter,"Segoe UI",Arial,sans-serif;color:#0f172a;background:#f8fafc;min-height:100vh;line-height:1.6}
.seo-page header,.seo-page main,.seo-page footer{max-width:960px;margin:0 auto;padding:16px 20px}
.seo-page header{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;border-bottom:1px solid #e2e8f0}
.seo-page header a{color:#1d4ed8;text-decoration:none;font-size:14px}.seo-page header .brand{font-weight:800;font-size:18px;color:#0f172a;margin-right:auto}
.seo-page h1{font-size:30px;line-height:1.25;margin:24px 0 12px}.seo-page h2{font-size:20px;margin:28px 0 8px}
.seo-page .lead{font-size:17px;color:#334155}.seo-page dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 16px}
.seo-page dt{font-weight:600;color:#475569}.seo-page dd{margin:0}.seo-page li{margin:6px 0}.seo-page a{color:#1d4ed8}
.seo-page .cta{display:inline-block;margin-top:16px;padding:10px 18px;border-radius:999px;background:#2563eb;color:#fff;text-decoration:none;font-weight:600}
.seo-page footer{color:#64748b;font-size:13px;border-top:1px solid #e2e8f0;margin-top:32px}
</style>`;

function body(content) {
  return `<div class="seo-page">
<header><a class="brand" href="/">${SITE_NAME}</a>${NAV.map(([href, text]) => `<a href="${href}">${esc(text)}</a>`).join('')}</header>
<main>${content}</main>
<footer><p>${SITE_NAME} — cercles d’affaires, mise en relation entre innovateurs, entreprises et investisseurs, et intelligence économique, depuis Tunis. <a href="/register">Créer un compte</a> · <a href="/contact">Nous contacter</a></p></footer>
</div>`;
}

const breadcrumb = (trail) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + p })),
});

function setMeta(html, attr, key, value) {
  const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`;
  const re = new RegExp(`<meta\\s+${attr}="${key.replace(/[.:]/g, '\\$&')}"[^>]*>`, 'i');
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `    ${tag}\n  </head>`);
}

function renderPage(template, page) {
  const url = SITE + (page.path === '/' ? '/' : page.path);
  const image = page.image || LOGO;
  let html = template.replace(/<html lang="[^"]*">/i, '<html lang="fr">');
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(page.title)}</title>`);
  html = setMeta(html, 'name', 'description', page.description);
  html = setMeta(html, 'property', 'og:title', page.title);
  html = setMeta(html, 'property', 'og:description', page.description);
  html = setMeta(html, 'property', 'og:image', image);
  html = setMeta(html, 'property', 'og:type', page.ogType || 'website');
  html = setMeta(html, 'property', 'og:url', url);
  html = setMeta(html, 'property', 'og:locale', 'fr_FR');
  html = setMeta(html, 'name', 'twitter:title', page.title);
  html = setMeta(html, 'name', 'twitter:description', page.description);
  html = setMeta(html, 'name', 'twitter:image', image);
  const ld = list(page.jsonld).map((obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`).join('\n    ');
  html = html.replace('</head>', `    <link rel="canonical" href="${url}" />\n    ${STYLE}\n    ${ld}\n  </head>`);
  return html.replace('<div id="root"></div>', `<div id="root">${body(page.html)}</div>`);
}

// ── Pages ───────────────────────────────────────────────────────────────────

function staticPages(t, ev) {
  const L = t.landing;
  const pairs = (block, keys) => keys.map((k) => [block[`${k}Title`], block[`${k}Desc`]]).filter(([a, b]) => a && b);
  const section = (block, keys) => `<ul>${pairs(block, keys).map(([a, b]) => `<li><strong>${esc(a)}</strong> — ${esc(b)}</li>`).join('')}</ul>`;
  const org = {
    '@context': 'https://schema.org', '@type': 'Organization', name: SITE_NAME, alternateName: 'Investrade', url: `${SITE}/`, logo: LOGO,
    address: { '@type': 'PostalAddress', addressLocality: 'Tunis', addressCountry: 'TN' },
    description: L.heroSubtitle,
  };
  const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, alternateName: 'Investrade', url: `${SITE}/`, inLanguage: ['fr', 'en', 'ar'] };
  const sectors = [1, 2, 3, 4].map((n) => [L[`sector${n}Title`], L[`sector${n}Desc`]]).filter(([a, b]) => a && b);
  const stats = ev.hero.stats;

  return [
    {
      path: '/', changefreq: 'daily', priority: '1.0',
      title: `${SITE_NAME} — ${L.heroLine1} ${L.heroLine2} ${L.heroLine3}`.replace(/\s+/g, ' '),
      description: clip(`${L.heroSubtitle}. Réseau d’investisseurs, projets d’investissement en Tunisie, matchmaking et cercles d’affaires pour institutions, entreprises et porteurs de projets.`, 300),
      jsonld: [org, website],
      html: `<h1>${esc(`${L.heroLine1} ${L.heroLine2} ${L.heroLine3}`)}</h1>
<p class="lead">${esc(L.heroSubtitle)}</p><p>${esc(L.heroDescription)}</p>
<h2>${esc(L.empowerTitle)}</h2><p>${esc(L.manageCommunityDesc)}</p>
<ul>${[1, 2, 3, 4, 5, 6].map((n) => L[`manageCommunity${n}`]).filter(Boolean).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<h2>${esc(L.builtForEverySector)}</h2><p>${esc(L.builtForSubtitle)}</p>
<ul>${sectors.map(([a, b]) => `<li><strong>${esc(a)}</strong> — ${esc(b)}</li>`).join('')}</ul>
<h2>Investir en Tunisie</h2>
<p>Consultez le <a href="/investment-network">réseau d’investisseurs et de fonds</a>, les <a href="/investment-map">projets d’investissement</a> présentés par gouvernorat, et le <a href="/matchmaker">Matchmaker</a> qui vous indique avec qui échanger.</p>
<h2>${esc(ev.meta.title)}</h2><p>${esc(ev.meta.dates)} — ${esc(ev.meta.venue)}. <a href="/event">Découvrir le forum</a></p>
<a class="cta" href="/register">${esc(L.getStarted)}</a>`,
    },
    {
      path: '/institutions', changefreq: 'monthly', priority: '0.7',
      title: `${t.institutions.title} — ${SITE_NAME}`, description: clip(t.institutions.subtitle, 300),
      jsonld: [breadcrumb([['Accueil', '/'], [t.institutions.title, '/institutions']])],
      html: `<h1>${esc(t.institutions.title)}</h1><p class="lead">${esc(t.institutions.subtitle)}</p>${section(t.institutions, ['chambers', 'stock', 'universities', 'government', 'associations', 'companies'])}
<h2>Types d’institutions</h2><ul>${list(L.tags).map((x) => `<li>${esc(x)}</li>`).join('')}</ul><a class="cta" href="/contact">Demander une démonstration</a>`,
    },
    {
      path: '/individuals', changefreq: 'monthly', priority: '0.7',
      title: `${t.individuals.title} — ${SITE_NAME}`, description: clip(t.individuals.subtitle, 300),
      jsonld: [breadcrumb([['Accueil', '/'], [t.individuals.title, '/individuals']])],
      html: `<h1>${esc(t.individuals.title)}</h1><p class="lead">${esc(t.individuals.subtitle)}</p>${section(t.individuals, ['profiles', 'networking', 'learning', 'opportunities', 'investing'])}<a class="cta" href="/register">${esc(L.getStarted)}</a>`,
    },
    {
      path: '/3m', changefreq: 'monthly', priority: '0.6',
      title: `${t.threeM.title} — ${SITE_NAME}`, description: clip(t.threeM.subtitle, 300),
      jsonld: [breadcrumb([['Accueil', '/'], [t.threeM.title, '/3m']])],
      html: `<h1>${esc(t.threeM.title)}</h1><p class="lead">${esc(t.threeM.subtitle)}</p>${section(t.threeM, ['subscriptions', 'events', 'consulting', 'marketplace', 'sponsorship'])}`,
    },
    {
      path: '/contact', changefreq: 'yearly', priority: '0.5',
      title: `${t.contact.title} — ${SITE_NAME}`, description: clip(t.contact.subtitle, 300),
      jsonld: [breadcrumb([['Accueil', '/'], [t.contact.title, '/contact']]), { '@context': 'https://schema.org', '@type': 'ContactPage', name: t.contact.title, url: `${SITE}/contact` }],
      html: `<h1>${esc(t.contact.title)}</h1><p class="lead">${esc(t.contact.subtitle)}</p><p>Écrivez-nous à <a href="mailto:contact@investraders.net">contact@investraders.net</a>.</p>`,
    },
    {
      path: '/event', changefreq: 'weekly', priority: '0.8', ogType: 'website',
      title: `${ev.meta.title} | ${ev.meta.datesShort}`,
      description: clip(`${ev.hero.headingSub}. ${ev.meta.dates}, ${ev.meta.venue}. ${ev.hero.description}`, 300),
      jsonld: [breadcrumb([['Accueil', '/'], ['Investrade 1', '/event']]), {
        '@context': 'https://schema.org', '@type': 'Event', name: ev.meta.title, description: ev.hero.description,
        startDate: EVENT.start, endDate: EVENT.end, eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', url: `${SITE}/event`, image: [LOGO],
        location: { '@type': 'Place', name: EVENT.venue, address: { '@type': 'PostalAddress', addressLocality: EVENT.city, addressCountry: EVENT.country } },
        organizer: { '@type': 'Organization', name: SITE_NAME, url: `${SITE}/` },
      }],
      html: `<h1>${esc(ev.meta.title)}</h1><p class="lead">${esc(ev.hero.headingSub)}</p>
<p><strong>${esc(ev.meta.dates)}</strong> — ${esc(ev.meta.venue)}</p><p>${esc(ev.hero.description)}</p>
<ul>${['delegates', 'countries', 'pipeline', 'dealRooms'].map((k) => (stats[k] ? `<li><strong>${esc(stats[k])}</strong> — ${esc(stats[`${k}Desc`])}</li>` : '')).join('')}</ul>
<a class="cta" href="/event">${esc(ev.hero.registerBtn)}</a>`,
    },
    {
      path: '/matchmaker', changefreq: 'weekly', priority: '0.8',
      title: `Matchmaker : trouvez les bons investisseurs, fonds et partenaires — ${SITE_NAME}`,
      description: 'Dites ce que vous cherchez — lever des fonds, investir, trouver un partenaire ou un distributeur — et le Matchmaker classe les investisseurs, fonds, projets et membres d’Investraders qui correspondent, en expliquant chaque score.',
      jsonld: [breadcrumb([['Accueil', '/'], ['Matchmaker', '/matchmaker']])],
      html: `<h1>Matchmaker : trouvez avec qui échanger</h1>
<p class="lead">Indiquez qui vous êtes et ce que vous cherchez : lever des fonds, investir, trouver un partenaire stratégique ou un distributeur à l’export.</p>
<p>Le Matchmaker compare votre besoin aux investisseurs, fonds, projets et membres réellement présents sur Investraders — secteur, région, montant du ticket et stade — et explique pourquoi chaque résultat obtient son score. Vous pouvez ensuite demander une mise en relation.</p>
<a class="cta" href="/matchmaker">Lancer le Matchmaker</a>`,
    },
    {
      path: '/intelligence', changefreq: 'daily', priority: '0.8',
      title: `Radar économique : ce que cherchent innovateurs et investisseurs — ${SITE_NAME}`,
      description: 'Le radar d’intelligence économique d’Investraders, recalculé à partir de l’activité réelle de la plateforme : opportunités publiées, capitaux recherchés, investisseurs, secteurs et régions, sentiment des membres.',
      jsonld: [breadcrumb([['Accueil', '/'], ['Radar économique', '/intelligence']])],
      html: `<h1>Radar d’intelligence économique</h1>
<p class="lead">Ce que les innovateurs demandent, ce que couvrent les investisseurs, et où les deux peuvent se rencontrer.</p>
<p>Le radar est recalculé à partir de l’activité réelle de la plateforme : projets d’investissement publiés et capitaux recherchés, investisseurs et fonds référencés, signaux d’affaires dans les publications, analyse par secteur et par région, et indice de sentiment des membres.</p>
<a class="cta" href="/intelligence">Ouvrir le radar</a>`,
    },
    {
      path: '/utica-command', changefreq: 'weekly', priority: '0.6',
      title: `UTICA Command Center — Intelligence économique | ${SITE_NAME}`,
      description: 'Le centre de pilotage économique conçu pour l’UTICA sur Investraders : activité des membres, opportunités, secteurs et régions, calculés à partir des données de la plateforme.',
      jsonld: [breadcrumb([['Accueil', '/'], ['UTICA Command Center', '/utica-command']])],
      html: `<h1>UTICA Command Center</h1><p class="lead">Centre de pilotage de l’intelligence économique pour l’Union tunisienne de l’industrie, du commerce et de l’artisanat (UTICA).</p>
<p>Activité des membres, opportunités d’investissement, secteurs et régions, calculés à partir des données de la plateforme Investraders.</p>`,
    },
    {
      path: '/register', changefreq: 'yearly', priority: '0.5',
      title: `Créer un compte — ${SITE_NAME}`,
      description: 'Rejoignez Investraders : profil vérifié, cercles d’affaires, mise en relation avec des investisseurs, des entreprises et des porteurs de projets.',
      jsonld: [],
      html: `<h1>Créer un compte Investraders</h1><p class="lead">${esc(t.individuals.subtitle)}</p><a class="cta" href="/register">${esc(L.getStarted)}</a>`,
    },
  ];
}

async function investmentPages() {
  const [orgsAll, vehiclesAll, projectsAll, govs, sectors] = await Promise.all([
    rows('InvestmentOrganization'), rows('InvestmentVehicle'), rows('InvestmentProject'), rows('Governorate'), rows('Sector'),
  ]);
  const sectorName = Object.fromEntries(sectors.map((s) => [s.id, s.name_fr || s.name]));
  const govName = Object.fromEntries(govs.map((g) => [g.id, g.name_fr || g.name]));
  // Only reviewed listings: illustrative (demo) and pending profiles stay out of search results.
  const orgs = orgsAll.filter((o) => safeSegment(o.slug) && ['VERIFIED', 'OFFICIAL'].includes(String(o.verification_status || '').toUpperCase()));
  const orgById = Object.fromEntries(orgs.map((o) => [o.id, o]));
  const vehicles = vehiclesAll.filter((v) => safeSegment(v.id) && orgById[v.organization_id]);
  const projects = projectsAll.filter((p) => safeSegment(p.id) && String(p.project_status || '').toUpperCase() === 'PUBLISHED');
  const ticket = (min, max) => (min || max ? `${mtnd(min)} – ${mtnd(max)}` : '');
  const dl = (pairs) => `<dl>${pairs.filter(([, v]) => v).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`;
  const pages = [];

  // Network overview
  pages.push({
    path: '/investment-network', changefreq: 'daily', priority: '0.9',
    title: `Réseau d’investisseurs et de fonds en Tunisie — ${SITE_NAME}`,
    description: clip(`Fonds de capital-risque, capital-investissement et institutions de financement actifs en Tunisie et en Afrique du Nord : ${orgs.map((o) => o.display_name).join(', ')}. Tickets, secteurs et stades d’investissement.`, 300),
    jsonld: [breadcrumb([['Accueil', '/'], ['Investisseurs & fonds', '/investment-network']]), {
      '@context': 'https://schema.org', '@type': 'ItemList', name: 'Investisseurs et fonds',
      itemListElement: orgs.map((o, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/investment-network/${o.slug}`, name: o.display_name })),
    }],
    html: `<h1>Réseau d’investisseurs et de fonds</h1>
<p class="lead">Les investisseurs et fonds actifs en Tunisie, en Afrique du Nord et en Méditerranée référencés sur Investraders, avec leurs secteurs, stades et tickets d’investissement.</p>
<h2>Investisseurs</h2><ul>${orgs.map((o) => `<li><a href="/investment-network/${esc(o.slug)}">${esc(o.display_name)}</a> — ${esc(label(ORG_TYPE, o.organization_type))}${o.city ? `, ${esc(o.city)}` : ''}. ${esc(clip(o.description, 220))}</li>`).join('')}</ul>
<h2>Fonds d’investissement</h2><ul>${vehicles.map((v) => `<li><a href="/investment-network/fund/${esc(v.id)}">${esc(v.name)}</a> — ${esc(orgById[v.organization_id].display_name)}. ${esc(clip(v.description, 200))}</li>`).join('')}</ul>
<p><a href="/investment-map">Voir les projets d’investissement</a> · <a href="/matchmaker">Trouver le bon investisseur avec le Matchmaker</a></p>`,
  });

  for (const o of orgs) {
    const funds = vehicles.filter((v) => v.organization_id === o.id);
    const title = `${o.display_name} — ${label(ORG_TYPE, o.organization_type)}${o.city ? ` à ${o.city}` : ''} | ${SITE_NAME}`;
    pages.push({
      path: `/investment-network/${o.slug}`, changefreq: 'weekly', priority: '0.7', lastmod: day(o.updated_at || o.created_at), image: o.logo_url || undefined,
      title, description: clip(`${o.display_name} : ${o.description || label(ORG_TYPE, o.organization_type)}${ticket(o.minimum_ticket, o.maximum_ticket) ? ` Ticket : ${ticket(o.minimum_ticket, o.maximum_ticket)}.` : ''}`, 300),
      jsonld: [breadcrumb([['Accueil', '/'], ['Investisseurs & fonds', '/investment-network'], [o.display_name, `/investment-network/${o.slug}`]]), {
        '@context': 'https://schema.org', '@type': 'FinancialService', name: o.display_name, legalName: o.legal_name || undefined,
        description: o.description || undefined, url: o.website || `${SITE}/investment-network/${o.slug}`, foundingDate: o.year_founded ? String(o.year_founded) : undefined,
        address: { '@type': 'PostalAddress', addressLocality: o.city || undefined, addressCountry: o.country_code || o.country || undefined },
        areaServed: list(o.geographic_focus),
      }],
      html: `<p><a href="/investment-network">← Investisseurs & fonds</a></p><h1>${esc(o.display_name)}</h1>
<p class="lead">${esc(o.description)}</p>
${dl([
  ['Type', esc(label(ORG_TYPE, o.organization_type))], ['Raison sociale', esc(o.legal_name)], ['Localisation', esc([o.city, o.country].filter(Boolean).join(', '))],
  ['Création', esc(o.year_founded)], ['Secteurs', esc(list(o.investment_focus).map((s) => sectorName[s] || humanize(s)).join(', '))],
  ['Zones', esc(list(o.geographic_focus).join(', '))], ['Stades', esc(list(o.investment_stages).map((s) => label(STAGE, s)).join(', '))],
  ['Ticket', esc(ticket(o.minimum_ticket, o.maximum_ticket))], ['Statut', esc(o.verification_status === 'OFFICIAL' ? 'Institution officielle' : 'Profil vérifié')],
  ['Site web', o.website && /^https?:\/\//.test(o.website) ? `<a href="${esc(o.website)}" rel="nofollow noopener">${esc(o.website)}</a>` : ''],
])}
${funds.length ? `<h2>Fonds</h2><ul>${funds.map((v) => `<li><a href="/investment-network/fund/${esc(v.id)}">${esc(v.name)}</a> — ${esc(clip(v.description, 200))}</li>`).join('')}</ul>` : ''}`,
    });
  }

  for (const v of vehicles) {
    const o = orgById[v.organization_id];
    const size = v.target_size ? `${fr(v.target_size)} M ${v.currency || ''}`.trim() : '';
    pages.push({
      path: `/investment-network/fund/${v.id}`, changefreq: 'weekly', priority: '0.6', lastmod: day(v.updated_at || v.created_at),
      title: `${v.name} — fonds géré par ${o.display_name} | ${SITE_NAME}`,
      description: clip(`${v.name} (${o.display_name}) : ${v.description || ''}${size ? ` Taille cible : ${size}.` : ''}`, 300),
      jsonld: [breadcrumb([['Accueil', '/'], ['Investisseurs & fonds', '/investment-network'], [o.display_name, `/investment-network/${o.slug}`], [v.name, `/investment-network/fund/${v.id}`]])],
      html: `<p><a href="/investment-network/${esc(o.slug)}">← ${esc(o.display_name)}</a></p><h1>${esc(v.name)}</h1><p class="lead">${esc(v.description)}</p>
${dl([
  ['Société de gestion', `<a href="/investment-network/${esc(o.slug)}">${esc(o.display_name)}</a>`], ['Véhicule', esc(v.vehicle_type)],
  ['Catégorie', esc(label(STAGE, v.fund_category))], ['Statut', esc(label(FUND_STATUS, v.fund_status))], ['Pays', esc(v.country)],
  ['Taille cible', esc(size)], ['Ticket', esc(ticket(v.minimum_ticket, v.maximum_ticket))],
  ['Stades', esc(list(v.investment_stages).map((s) => label(STAGE, s)).join(', '))],
  ['Secteurs', esc(list(v.sector_focus).map((s) => sectorName[s] || humanize(s)).join(', '))], ['Zones', esc(list(v.geographic_focus).join(', '))],
])}`,
    });
  }

  // Projects map + one page per project (no promoter e-mail or phone in the static HTML)
  const byGov = {};
  for (const p of projects) (byGov[govName[p.governorate_id] || p.city || 'Tunisie'] ||= []).push(p);
  const total = projects.reduce((sum, p) => sum + (Number(p.investment_required) || 0), 0);
  pages.push({
    path: '/investment-map', changefreq: 'weekly', priority: '0.9',
    title: `Carte des projets d’investissement en Tunisie — ${SITE_NAME}`,
    description: clip(`${projects.length} projets d’investissement publiés en Tunisie, pour ${mtnd(total)} recherchés : ${projects.slice(0, 6).map((p) => p.title).join(', ')}…`, 300),
    jsonld: [breadcrumb([['Accueil', '/'], ['Projets d’investissement', '/investment-map']]), {
      '@context': 'https://schema.org', '@type': 'ItemList', name: 'Projets d’investissement en Tunisie',
      itemListElement: projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/investment-project/${p.id}`, name: p.title })),
    }],
    html: `<h1>Projets d’investissement en Tunisie</h1>
<p class="lead">${projects.length} projets publiés, pour un total de ${esc(mtnd(total))} recherchés, présentés par gouvernorat.</p>
${Object.entries(byGov).sort(([a], [b]) => a.localeCompare(b, 'fr')).map(([gov, ps]) => `<h2>${esc(gov)}</h2><ul>${ps.map((p) => `<li><a href="/investment-project/${esc(p.id)}">${esc(p.title)}</a> — ${esc(sectorName[p.sector_id] || label(PROJECT_TYPE, p.project_type))}${p.investment_required ? `, ${esc(mtnd(p.investment_required))}` : ''}</li>`).join('')}</ul>`).join('')}
<p><a href="/investment-network">Voir les investisseurs et fonds</a></p>`,
  });

  for (const p of projects) {
    const where = [p.city, govName[p.governorate_id]].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(', ');
    const sector = sectorName[p.sector_id] || label(PROJECT_TYPE, p.project_type);
    pages.push({
      path: `/investment-project/${p.id}`, changefreq: 'weekly', priority: '0.7', lastmod: day(p.updated_date || p.created_date), image: p.image_url || undefined,
      title: `${p.title} — projet d’investissement${where ? ` à ${where}` : ''} | ${SITE_NAME}`,
      description: clip(`${p.short_description || p.description || p.title} ${p.investment_required ? `Investissement recherché : ${mtnd(p.investment_required)}.` : ''} ${sector ? `Secteur : ${sector}.` : ''}`, 300),
      jsonld: [breadcrumb([['Accueil', '/'], ['Projets d’investissement', '/investment-map'], [p.title, `/investment-project/${p.id}`]])],
      html: `<p><a href="/investment-map">← Projets d’investissement</a></p><h1>${esc(p.title)}</h1>
<p class="lead">${esc(p.description || p.short_description)}</p>
${dl([
  ['Porteur', esc(p.company_name)], ['Localisation', esc(where)], ['Secteur', esc(sector)], ['Stade', esc(label(STAGE, p.investment_stage))],
  ['Investissement recherché', esc(mtnd(p.investment_required))], ['Fonds propres', esc(p.equity_required ? mtnd(p.equity_required) : '')],
  ['Dette', esc(p.debt_required ? mtnd(p.debt_required) : '')], ['Ticket', esc(ticket(p.minimum_ticket, p.maximum_ticket))],
  ['Emplois prévus', esc(p.jobs_created ? fr(p.jobs_created) : '')], ['Recherche', esc(list(p.seeking).map((s) => label(SEEKING, s)).join(', '))],
  ['Marchés visés', esc(list(p.target_markets).join(', '))], ['Projet vérifié', p.is_verified ? 'Oui' : ''],
])}
${p.strategic_value ? `<h2>Atout stratégique</h2><p>${esc(p.strategic_value)}</p>` : ''}
<a class="cta" href="/investment-project/${esc(p.id)}">Voir le projet et contacter le porteur</a>`,
    });
  }
  return pages;
}

// Privacy policy, terms and account deletion, from the same texts the app shows
// (src/content/legal.js). Google Play reads the privacy policy URL directly.
function legalPages(LEGAL) {
  const doc = (key, path, priority) => {
    const d = LEGAL.fr[key];
    const body = d.sections.map((s) => [
      `<h2>${esc(s.h)}</h2>`,
      s.list ? `<ul>${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '',
      ...(s.p || []).map((x) => `<p>${esc(x)}</p>`),
    ].join('')).join('\n');
    const english = LEGAL.en[key];
    return {
      path, changefreq: 'yearly', priority,
      title: `${d.title} — ${SITE_NAME}`,
      description: clip(d.intro, 300),
      jsonld: [breadcrumb([['Accueil', '/'], [d.title, path]])],
      html: `<h1>${esc(d.title)}</h1><p><em>${esc(d.updated)}</em></p><p class="lead">${esc(d.intro)}</p>${body}
<p>Contact : <a href="mailto:contact@investraders.net">contact@investraders.net</a></p>
<hr><h2 lang="en">${esc(english.title)} (English)</h2><p lang="en">${esc(english.intro)}</p>
${english.sections.map((s) => [`<h3 lang="en">${esc(s.h)}</h3>`, s.list ? `<ul lang="en">${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '', ...(s.p || []).map((x) => `<p lang="en">${esc(x)}</p>`)].join('')).join('\n')}`,
    };
  };
  return [doc('privacy', '/privacy', '0.3'), doc('terms', '/terms', '0.3'), doc('deletion', '/account-deletion', '0.2')];
}

function sitemap(pages) {
  const urls = pages.map((p) => [
    '  <url>', `    <loc>${esc(SITE + p.path)}</loc>`, p.lastmod ? `    <lastmod>${p.lastmod}</lastmod>` : '',
    `    <changefreq>${p.changefreq || 'weekly'}</changefreq>`, `    <priority>${p.priority || '0.5'}</priority>`, '  </url>',
  ].filter(Boolean).join('\n'));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

// ── Main ────────────────────────────────────────────────────────────────────

async function main() {
  const templatePath = path.join(DIST, 'index.html');
  if (!fs.existsSync(templatePath)) throw new Error('dist/index.html not found: run vite build first');
  const template = fs.readFileSync(templatePath, 'utf8');
  if (!template.includes('<div id="root"></div>')) throw new Error('app shell has no empty <div id="root"></div>');
  // The untouched shell serves every address that has no pre-filled page.
  fs.writeFileSync(path.join(DIST, 'app.html'), template);

  loadEnv();
  const t = (await import(pathToFileURL(path.join(ROOT, 'src/lib/i18n/translations/fr.js')).href)).default;
  const ev = (await import(pathToFileURL(path.join(ROOT, 'src/lib/i18n/investradeEventTranslations.js')).href)).EVENT_I18N.fr;
  const { LEGAL } = await import(pathToFileURL(path.join(ROOT, 'src/content/legal.js')).href);
  let pages = staticPages(t, ev).concat(legalPages(LEGAL));
  try {
    pages = pages.concat(await investmentPages());
  } catch (error) {
    console.warn(`seo: database not reachable (${error.message}); only the static pages are pre-filled`);
  }

  for (const page of pages) {
    const file = page.path === '/' ? path.join(DIST, 'index.html') : path.join(DIST, `${page.path.slice(1)}.html`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, renderPage(template, page));
  }
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap(pages));
  console.log(`seo: ${pages.length} pre-filled pages and sitemap.xml written`);
}

main().catch((error) => {
  console.warn(`seo: skipped (${error.message}) — the site still works as a normal app`);
  // Make sure the fallback shell exists even if the script stopped early.
  const shell = path.join(DIST, 'app.html');
  const index = path.join(DIST, 'index.html');
  if (!fs.existsSync(shell) && fs.existsSync(index)) fs.copyFileSync(index, shell);
});
