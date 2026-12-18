import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stylesheetVersion = createHash('sha256').update(await readFile(path.join(root, 'assets/css/redesign.css'))).digest('hex').slice(0, 12);
const apps = JSON.parse(await readFile(path.join(root, 'data/apps.json'), 'utf8'));
// Richer page content (facts, features, FAQ, prices) for apps that have it; see data/app-details.json.
const details = JSON.parse(await readFile(path.join(root, 'data/app-details.json'), 'utf8'));
const e = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const short = {
  'you-become': 'Daily motivation, focused on you.',
  'water-fasting-beyond': 'Prepare, track, and reflect on your fasting routine.',
  'doseplan': 'Keep doses, reminders, and progress in one place.',
  'matchflare': 'Live scores and goal alerts from 60+ leagues.',
  'alma-daily-balance-score': 'A little check-in. A clearer picture of your day.',
  'wealthboost': 'Build better money habits, one day at a time.',
  'viento': 'A clearer forecast. A calmer start to your day.',
  'my-work-shift-planner': 'Your shifts, your schedule, your time.',
  'my-nurse-shift-planner': 'A little more order between the shifts.',
  'proscan-pdf': 'From paper to PDF, beautifully simple.',
  'eye-color-cam': 'Try a new eye color, live on camera.',
  'dash-pal': 'Your journey, at a glance.',
  'neurarush': 'Quick challenges for memory, focus, and reflexes.',
  'cyphre': 'Think. Align. Unlock the next puzzle.',
  'pop-pop-aliens': 'Fast taps. Clever decoys. One more round.',
  'pop-pop-piggies': 'Quick reflexes meet a little piggie mayhem.',
  'bouncy-fruits': 'Bouncing fruit. Satisfying combos.',
  'pop-pop-fruits': 'A colorful little test of speed and precision.'
};
const display = app => app.shortName || app.name;
// The line under an app's name: its App Store subtitle when the data has one, otherwise the site's own line.
const tagline = app => app.subtitle || short[app.slug];
const developerUrl = 'https://apps.apple.com/developer/id1818750485';
// App Store links carry a campaign token (ct) so App Store Connect shows which page of this site an install came from.
const storeLink = (app, ct) => app.appStoreUrl + (app.appStoreUrl.includes('?') ? '&' : '?') + 'pt=127823620&ct=' + encodeURIComponent(ct) + '&mt=8';
const gameCount = apps.filter(a => a.category === 'GameApplication').length, appCount = apps.length - gameCount;
const features = [
  { slug: 'you-become', theme: 'motivation', title: 'Daily motivation, focused on you.', image: '/images/showcase/youbecome.jpg', width: 598, height: 1300, alt: 'You Become showing a daily thought with save and share controls', type: 'poster' },
  { slug: 'viento', theme: 'weather', title: 'Weather, beautifully clear.', image: '/images/viento/current-800.webp', width: 800, height: 1739, alt: 'Viento showing a clear weather forecast for New York', type: 'screen' },
  { slug: 'my-work-shift-planner', theme: 'planner', title: 'Make room for your life.', image: '/images/showcase/shift-planner.jpg', width: 598, height: 1300, alt: 'My Work Shift Planner showing a monthly shift calendar', type: 'poster' },
  { slug: 'proscan-pdf', theme: 'scanner', title: 'Less paper. More done.', image: '/images/showcase/proscan.jpg', width: 600, height: 1300, alt: 'ProScan PDF scanning a document with its camera', type: 'poster' },
  { slug: 'alma-daily-balance-score', theme: 'balance', title: 'A little more balance.', image: '/images/showcase/alma.jpg', width: 600, height: 1299, alt: 'Alma showing mood, sleep, and daily balance tracking', type: 'poster' }
].map(feature => ({ ...feature, app: apps.find(app => app.slug === feature.slug) }));
const apple = '<svg class="apple-mark" xmlns="http://www.w3.org/2000/svg" viewBox="10 8 18 23" fill="currentColor" aria-hidden="true"><path d="M24.76888,20.30068a4.94881,4.94881,0,0,1,2.35656-4.15206,5.06566,5.06566,0,0,0-3.99116-2.15768c-1.67924-.17626-3.30719,1.00483-4.1629,1.00483-.87227,0-2.18977-.98733-3.6085-.95814a5.31529,5.31529,0,0,0-4.47292,2.72787c-1.934,3.34842-.49141,8.26947,1.3612,10.97608.9269,1.32535,2.01018,2.8058,3.42763,2.7533,1.38706-.05753,1.9051-.88448,3.5794-.88448,1.65876,0,2.14479.88448,3.591.8511,1.48838-.02416,2.42613-1.33124,3.32051-2.66914a10.962,10.962,0,0,0,1.51842-3.09251A4.78205,4.78205,0,0,1,24.76888,20.30068Z"/><path d="M22.03725,12.21089a4.87248,4.87248,0,0,0,1.11452-3.49062,4.95746,4.95746,0,0,0-3.20758,1.65961,4.63634,4.63634,0,0,0-1.14371,3.36139A4.09905,4.09905,0,0,0,22.03725,12.21089Z"/></svg>';
const arrow = '<svg class="arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const logo = '<span class="brand-mark" aria-hidden="true"><span>PAUL</span><span class="brand-rule"></span><span class="brand-bottom">CRP</span></span>';
function iconPath(app, size, format = 'webp') {
  return '/images/optimized/' + app.image + '-' + size + '.' + format + (app.imageVersion ? '?v=' + encodeURIComponent(app.imageVersion) : '');
}
function icon(app, size = 64, extra = '') {
  const resolution = size > 64 ? 256 : 128;
  const loading = extra === 'showcase-icon' ? 'eager' : 'lazy';
  return '<img class="app-icon ' + extra + '" src="' + iconPath(app, resolution) + '" width="' + size + '" height="' + size + '" alt="" loading="' + loading + '" decoding="async">';
}
function header(home) {
  const prefix = home ? '' : '/';
  return '<a class="skip-link" href="#main-content">Skip to content</a><header class="site-header"><a class="brand" href="' + (home ? '#top' : '/') + '" aria-label="PAUL CRP home">' + logo + '</a><nav class="desktop-nav" aria-label="Main navigation"><a href="' + prefix + '#apps">Apps</a><a href="' + prefix + '#games">Games</a><a href="/about/">About</a></nav><a class="button button-small header-download" href="' + developerUrl + '" target="_blank" rel="noopener noreferrer" aria-label="Download apps from PAUL CRP on the App Store">' + apple + ' Download</a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Open navigation"><span></span><span></span></button><nav class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation" hidden><a href="' + prefix + '#apps">Apps</a><a href="' + prefix + '#games">Games</a><a href="/about/">About</a><a href="' + developerUrl + '" target="_blank" rel="noopener noreferrer">View on the App Store</a></nav></header>';
}
function footer() {
  const emailIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>';
  const xIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.835L0 1.154h7.594l5.243 6.932 6.064-6.933Zm-1.29 19.49h2.039L6.487 3.24H4.3l13.311 17.403Z"/></svg>';
  const instagramIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';
  return '<footer class="site-footer container"><div class="footer-brand"><a class="brand" href="/" aria-label="PAUL CRP home">' + logo + '</a><p>Thoughtfully made.<br>For your everyday.</p></div><div class="footer-links"><a href="mailto:devpaulcrp@gmail.com" aria-label="Email PAUL CRP" title="Email">' + emailIcon + '</a><a href="https://x.com/DevPaulCrp" target="_blank" rel="noopener noreferrer" aria-label="PAUL CRP on X" title="X">' + xIcon + '</a><a href="https://www.instagram.com/devpaulcrp/" target="_blank" rel="noopener noreferrer" aria-label="PAUL CRP on Instagram" title="Instagram">' + instagramIcon + '</a></div><p class="copyright">© 2026 PAUL CRP</p></footer>';
}
function head(title, description, canonical, graph, social = '/images/social-card.jpg') {
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + e(title) + '</title><meta name="description" content="' + e(description) + '"><meta name="author" content="PAUL CRP"><meta name="robots" content="index,follow,max-image-preview:large"><meta name="theme-color" content="#f5f6f8"><link rel="canonical" href="' + canonical + '"><link rel="icon" href="/favicon.ico?v=20260924-2" type="image/x-icon" sizes="16x16 32x32 48x48 64x64"><link rel="icon" href="/images/favicon.svg?v=20260924-2" type="image/svg+xml" sizes="any"><link rel="apple-touch-icon" href="/images/apple-touch-icon.png?v=20260924-2" sizes="180x180"><link rel="manifest" href="/site.webmanifest?v=20260924-2"><meta property="og:type" content="website"><meta property="og:site_name" content="PAUL CRP"><meta property="og:title" content="' + e(title) + '"><meta property="og:description" content="' + e(description) + '"><meta property="og:url" content="' + canonical + '"><meta property="og:image" content="https://paulcrp.com' + social + '"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + e(title) + '"><meta name="twitter:description" content="' + e(description) + '"><meta name="twitter:image" content="https://paulcrp.com' + social + '"><link rel="stylesheet" href="/assets/css/redesign.css?v=' + stylesheetVersion + '"><script type="application/ld+json">' + JSON.stringify(graph).replaceAll('<', '\\u003c') + '</script><noscript><link rel="stylesheet" href="/assets/css/redesign-noscript.css"></noscript><script src="/assets/js/redesign.js" defer></script><script src="/assets/js/analytics.js" defer></script></head>';
}
function card(app, ct = 'paulcrp_home') {
  return '<article class="app-row" id="' + app.anchor + '"><a class="row-icon" href="/apps/' + app.slug + '/" aria-label="Explore ' + e(app.name) + '">' + icon(app, 64) + '</a><div class="row-copy"><p class="category">' + e(app.genre) + '</p><h3><a href="/apps/' + app.slug + '/">' + e(app.name) + arrow + '</a></h3><p class="row-description">' + e(tagline(app)) + '</p></div><a class="store-link" href="' + e(storeLink(app, ct)) + '" target="_blank" rel="noopener noreferrer" aria-label="Get ' + e(app.name) + ' on the App Store">' + apple + '<span>Get</span></a></article>';
}
const galleryLabels = { 'water-fasting-beyond': 'Water Fasting', 'matchflare': 'MatchFlare', 'my-work-shift-planner': 'My Work Shift', 'my-nurse-shift-planner': 'My Nurse Shift' };
const galleryApps = apps.filter(app => app.slug !== 'matchflare');
const footballApp = apps.find(app => app.slug === 'matchflare');
if (footballApp) galleryApps.splice(galleryApps.findIndex(app => app.slug === 'dash-pal') + 1, 0, footballApp);
const gallery = '<section class="icon-showcase container" aria-label="Explore the app and game collection"><div class="icon-gallery"><div class="gallery-top"><p class="eyebrow">THE COLLECTION</p><span>' + apple + '<span class="gallery-platform-text">iPhone &amp; iPad</span></span></div><div class="collection-carousel" role="region" aria-roledescription="carousel" aria-label="App and game collection"><button class="carousel-arrow carousel-prev" type="button" aria-label="Show previous apps" aria-controls="collection-track">' + arrow + '</button><div class="shelf-scroll" id="collection-track" role="group" tabindex="0" aria-label="All ' + apps.length + ' apps and games. Swipe or use the arrow keys to explore."><div class="icon-shelf">' + galleryApps.map(app => '<a class="gallery-link" href="/apps/' + app.slug + '/" aria-label="Explore ' + e(display(app)) + '">' + icon(app, 96, 'showcase-icon') + '<span>' + e(galleryLabels[app.slug] || display(app)) + '</span></a>').join('') + '</div></div><button class="carousel-arrow carousel-next" type="button" aria-label="Show next apps" aria-controls="collection-track">' + arrow + '</button></div><div class="gallery-bottom"><p>Made for your day.<span class="shelf-hint">Swipe or use the arrows to explore.</span><span class="hover-hint">Hover at either edge to explore.</span></p><a class="text-link" href="#apps">Explore the collection ' + arrow + '</a></div></div></section>';
const catalog = apps.filter(app => app.category !== 'GameApplication' && app.slug !== 'matchflare');
if (footballApp) catalog.push(footballApp);
const games = apps.filter(app => app.category === 'GameApplication');
const organization = { '@type': 'Organization', '@id': 'https://paulcrp.com/#organization', name: 'PAUL CRP', alternateName: 'Paul CRP', url: 'https://paulcrp.com/', logo: 'https://paulcrp.com/images/favicon-512.png', email: 'devpaulcrp@gmail.com', description: 'Independent app studio of Paul Crapatureanu, an independent iOS developer, making apps and games for iPhone and iPad.', founder: { '@type': 'Person', '@id': 'https://paulcrp.com/#founder', name: 'Paul Crapatureanu', jobTitle: 'iOS developer', url: 'https://paulcrp.com/about/' }, foundingDate: '2025', sameAs: [developerUrl, 'https://x.com/DevPaulCrp', 'https://www.instagram.com/devpaulcrp/'] };
const graph = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'WebSite', '@id': 'https://paulcrp.com/#website', name: 'PAUL CRP', url: 'https://paulcrp.com/', publisher: { '@id': 'https://paulcrp.com/#organization' } },
  organization,
  { '@type': 'ItemList', name: 'PAUL CRP apps and games', numberOfItems: apps.length, itemListElement: apps.map((app, i) => ({ '@type': 'ListItem', position: i + 1, name: app.name, url: 'https://paulcrp.com/apps/' + app.slug + '/' })) }
] };
// Homepage deal banner, reusable for any sale (Black Week, Christmas, ...).
// To run one: set `enabled: true`, update the texts, `ends`, `campaign` (the App Store ct tag) and `dealOffers` below, then rebuild.
// While enabled it shows only until `ends`; assets/js/redesign.js also hides it after that time, even before a rebuild.
// Last used: Black Week 2026 (22 Nov to 1 Dec 2026).
const deal = {
  enabled: false,
  pill: 'BLACK WEEK',
  dates: 'Until November 30',
  title: 'Half price on these apps.',
  subtitle: 'Limited-time offers on the App Store.',
  ends: '2026-12-01T11:00:00Z',
  campaign: 'paulcrp_blackweek'
};
const dealOffers = [
  { slug: 'my-nurse-shift-planner', name: 'My Nurse Shift Planner', offer: '50% off Premium', detail: 'Yearly and monthly plans', featured: true },
  { slug: 'my-work-shift-planner', name: 'My Work Shift Planner', offer: '50% off Premium', detail: 'Yearly and monthly plans', featured: true },
  { slug: 'viento', name: 'Viento', offer: '50% off Viento+', detail: 'Your first year', featured: true },
  { slug: 'matchflare', name: 'MatchFlare', offer: '50% off Premium', detail: 'One-time purchase', featured: true },
  { slug: 'proscan-pdf', name: 'ProScan PDF', offer: '50% off all plans', detail: 'Monthly, 3-month and yearly', featured: true },
  { slug: 'eye-color-cam', name: 'Eye Color Cam', offer: '50% off all plans', detail: 'Monthly and yearly', featured: true },
  { slug: 'neurarush', name: 'Neura Rush', offer: '50% off Unlock All', detail: 'And the monthly plan' },
  { slug: 'dash-pal', name: 'Dash Pal', offer: '50% off all plans', detail: 'Lifetime and subscriptions' },
  { slug: 'doseplan', name: 'DosePlan', offer: '50% off Pro Monthly', detail: 'Your first 3 months' },
  { slug: 'water-fasting-beyond', name: 'Water Fasting: Beyond', offer: '50% off monthly', detail: 'Your first 3 months' },
  { slug: 'you-become', name: 'You Become', offer: '50% off Premium', detail: 'Your first year' },
  { slug: 'cyphre', name: 'Cyphre', offer: '50% off Premium', detail: 'And hint packs' },
  { slug: 'pop-pop-aliens', name: 'Pop Pop Aliens', offer: '50% off Premium', detail: 'One-time purchase' },
  { slug: 'pop-pop-piggies', name: 'Pop Pop Piggies', offer: '50% off Premium', detail: 'One-time purchase' },
  { slug: 'pop-pop-fruits', name: 'Pop Pop Fruits', offer: '50% off Premium', detail: 'One-time purchase' },
  { slug: 'bouncy-fruits', name: 'Bouncy Fruits', offer: '50% off Remove Ads', detail: 'One-time purchase' }
];
const dealLink = app => app.appStoreUrl + (app.appStoreUrl.includes('?') ? '&' : '?') + 'pt=127823620&ct=' + encodeURIComponent(deal.campaign) + '&mt=8';
const dealTile = offer => {
  const app = apps.find(a => a.slug === offer.slug);
  if (!app) throw new Error('Deal banner: unknown app ' + offer.slug);
  return '<a class="deal-tile" href="' + e(dealLink(app)) + '" target="_blank" rel="noopener noreferrer" aria-label="' + e(offer.name + ': ' + offer.offer + ', ' + offer.detail.toLowerCase() + ', on the App Store') + '">' + icon(app, 64, 'deal-icon') + '<span class="deal-text"><span class="deal-name">' + e(offer.name) + '</span><span class="deal-offer">' + e(offer.offer) + '</span><span class="deal-detail">' + e(offer.detail) + '</span></span><span class="deal-cta"><span class="deal-cta-text">Get the deal</span> ' + arrow + '</span></a>';
};
const dealFeatured = dealOffers.filter(o => o.featured), dealMore = dealOffers.filter(o => !o.featured);
const chevron = '<svg class="deal-chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const dealBanner = deal.enabled && Date.now() < Date.parse(deal.ends) ? '<section class="deal-banner container" id="deal" aria-labelledby="deal-title" data-deal-ends="' + e(deal.ends) + '"><div class="deal-card"><div class="deal-top"><span class="deal-pill">' + e(deal.pill) + '</span><span class="deal-dates">' + e(deal.dates) + '</span></div><div class="deal-intro"><h2 id="deal-title">' + e(deal.title) + '</h2><p>' + e(deal.subtitle) + '</p></div><div class="deal-grid">' + dealFeatured.map(dealTile).join('') + '</div>' + (dealMore.length ? '<div class="deal-grid deal-grid-more" id="deal-more" hidden>' + dealMore.map(dealTile).join('') + '</div><button class="deal-more-toggle" type="button" aria-expanded="false" aria-controls="deal-more" data-open-label="Show all ' + dealOffers.length + ' offers" data-close-label="Show fewer offers"><span>Show all ' + dealOffers.length + ' offers</span>' + chevron + '</button>' : '') + '</div></section>' : '';
const home = head('PAUL CRP — Thoughtful apps for iPhone & iPad', 'Discover independent iPhone and iPad apps for wellness, productivity, everyday tools, and a little fun. Thoughtfully made by PAUL CRP.', 'https://paulcrp.com/', graph) + '<body id="top">' + header(true) + '<main id="main-content">' +
'<section class="hero container"><p class="platform-label">' + apple + '<span>Made for iPhone &amp; iPad</span></p><h1>Thoughtful apps.<br><span>For everyday life.</span></h1><p class="hero-description"><span class="hero-description-line">Useful tools for your day.</span> <span class="hero-description-line">A little fun for your downtime.</span><br class="desktop-break"> <span class="hero-description-line">Designed with purpose, developed with care.</span></p><div class="hero-actions"><a class="text-link" href="#apps">Explore the apps ' + arrow + '</a><a class="text-link" href="#games">Discover the games ' + arrow + '</a></div></section>' +
dealBanner + gallery +
'<section class="catalog-section container" id="apps"><div class="section-heading"><div><p class="eyebrow">THE APP COLLECTION</p><h2>Find your everyday favourite.</h2></div></div><div class="filter-row" role="group" aria-label="Filter apps"><button type="button" class="filter-button" data-filter="all" aria-pressed="true">All apps</button><button type="button" class="filter-button" data-filter="wellness" aria-pressed="false">Wellness</button><button type="button" class="filter-button" data-filter="productivity" aria-pressed="false">Productivity</button><button type="button" class="filter-button" data-filter="utilities" aria-pressed="false">Everyday tools</button></div><p class="sr-only" id="filter-status" role="status"></p><div class="app-list">' + catalog.map(app => card(app).replace('class="app-row"', 'class="app-row" data-category="' + (app.category === 'HealthApplication' ? 'wellness' : ['BusinessApplication', 'ProductivityApplication', 'FinanceApplication'].includes(app.category) ? 'productivity' : 'utilities') + '"')).join('') + '</div></section>' +
'<section class="games-section" id="games"><div class="container"><div class="section-heading"><div><p class="eyebrow">A LITTLE PLAY TIME</p><h2>Make room for fun.</h2></div></div><div class="app-list games-list">' + games.map(a => card(a)).join('') + '</div></div></section>' +
'<section class="about-section container" id="about"><div class="about-copy"><p class="eyebrow">INDEPENDENTLY MADE</p><h2>Good ideas.<br>Thoughtfully built.</h2><p>PAUL CRP is the independent app studio of iOS developer Paul Crapatureanu. It makes ' + appCount + ' apps and ' + gameCount + ' games for iPhone and iPad, from shift planners and a minimal weather app to a GLP-1 dose tracker and calm puzzle games. Each app starts with a simple idea: make a small part of everyday life a little better.</p><a class="text-link about-more" href="/about/">More about the studio ' + arrow + '</a><div class="studio-websites-group"><p class="studio-websites-intro">Discover more on our dedicated app websites.</p><nav class="studio-websites" aria-label="App websites"><a class="website-viento" href="https://vientoweather.com/" target="_blank" rel="noopener noreferrer"><span>vientoweather.com</span>' + arrow + '</a><a class="website-shift" href="https://myshiftplanner.app/" target="_blank" rel="noopener noreferrer"><span>myshiftplanner.app</span>' + arrow + '</a><a class="website-wealthboost" href="https://wealthboost.app/" target="_blank" rel="noopener noreferrer"><span>wealthboost.app</span>' + arrow + '</a><a class="website-proscan" href="https://proscanpdf.com/" target="_blank" rel="noopener noreferrer"><span>proscanpdf.com</span>' + arrow + '</a></nav></div></div></section>' +
'<section class="contact-section container" id="contact"><div><h2>A question, an idea, a hello?</h2><p>Feedback and fresh ideas are always welcome.</p></div><a class="button" href="mailto:devpaulcrp@gmail.com">Get in touch ' + arrow + '</a></section></main>' + footer() + '</body></html>\n';
await writeFile(path.join(root, 'index.html'), home);
const privacy = { 'you-become': 'youbecome', 'water-fasting-beyond': 'waterfastingbeyond', 'doseplan': 'doseplan', 'matchflare': 'matchflare', 'alma-daily-balance-score': 'alma', 'viento': 'viento', 'my-work-shift-planner': 'myworkshiftplanner', 'my-nurse-shift-planner': 'mynurseshiftplanner', 'proscan-pdf': 'proscanpdf', 'eye-color-cam': 'eyecolorcam', 'dash-pal': 'dashpal', 'neurarush': 'neurarush', 'cyphre': 'cyphre', 'pop-pop-aliens': 'poppopaliens', 'pop-pop-fruits': 'poppopfruits', 'pop-pop-piggies': 'poppoppiggies', 'bouncy-fruits': 'bouncyfruits' };
for (const app of apps) {
  const canonical = 'https://paulcrp.com/apps/' + app.slug + '/';
  const more = details[app.slug];
  const feature = features.find(f => f.slug === app.slug) || (more && more.preview ? { ...more.preview, type: 'poster' } : null);
  const related = apps.filter(a => a.slug !== app.slug && (a.category === 'GameApplication') === (app.category === 'GameApplication')).slice(0, 3);
  const appSchema = { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: app.name, description: more ? more.lead : app.description, url: canonical, image: 'https://paulcrp.com' + iconPath(app, 256, 'png'), operatingSystem: 'iOS, iPadOS', applicationCategory: app.category, author: { '@type': 'Organization', '@id': 'https://paulcrp.com/#organization', name: 'PAUL CRP', url: 'https://paulcrp.com/' }, installUrl: app.appStoreUrl, sameAs: [app.appStoreUrl].concat(app.websiteUrl ? [app.websiteUrl] : []) };
  if (more) {
    appSchema.offers = [{ '@type': 'Offer', name: 'Free download', price: '0', priceCurrency: 'USD' }].concat(more.offers.map(o => ({ '@type': 'Offer', name: o.name, price: o.price, priceCurrency: o.currency })));
    appSchema.dateModified = more.updated;
  }
  const schema = more ? { '@context': 'https://schema.org', '@graph': [Object.fromEntries(Object.entries(appSchema).filter(([k]) => k !== '@context')), { '@type': 'FAQPage', mainEntity: more.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }] } : appSchema;
  const longDate = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const moreHtml = more ? '<section class="event-section" aria-labelledby="glance-title"><p class="eyebrow">AT A GLANCE</p><h2 id="glance-title">' + e(display(app)) + ' in brief</h2><dl class="facts-list">' + more.facts.map(([k, v]) => '<div><dt>' + e(k) + '</dt><dd>' + e(v) + '</dd></div>').join('') + '</dl></section>'
    + '<section class="event-section" aria-labelledby="features-title"><p class="eyebrow">WHAT IT DOES</p><h2 id="features-title">Features</h2><dl class="facts-list feature-list">' + more.sections.map(sec => '<div><dt>' + e(sec.title) + '</dt><dd><ul>' + sec.items.map(i => '<li>' + e(i) + '</li>').join('') + '</ul></dd></div>').join('') + '</dl></section>'
    + '<section class="event-section" aria-labelledby="faq-title"><p class="eyebrow">FAQ</p><h2 id="faq-title">Questions and answers</h2><dl class="facts-list faq-list">' + more.faq.map(f => '<div><dt>' + e(f.q) + '</dt><dd>' + e(f.a) + '</dd></div>').join('') + '</dl><p class="page-updated">Last updated ' + longDate(more.updated) + '</p></section>' : '';
  let html = head(more && more.title ? more.title : app.name + ' — PAUL CRP', more && more.metaDescription ? more.metaDescription : app.description, canonical, schema, iconPath(app, 256, 'png')) + '<body class="detail-page">' + header(false) + '<main id="main-content" class="container"><a class="back-link" href="/#' + (app.category === 'GameApplication' ? 'games' : 'apps') + '">← Back to the collection</a><article class="detail-hero' + (feature ? ' has-preview' : '') + '"><div class="detail-copy">' + icon(app, 96) + '<p class="eyebrow">' + e(app.genre) + '</p><h1>' + e(display(app)) + '</h1><p class="detail-tagline">' + e(tagline(app)) + '</p><p class="detail-description">' + e(more ? more.lead : app.description) + '</p><div class="detail-actions"><a href="' + e(storeLink(app, 'paulcrp_' + app.slug)) + '" target="_blank" rel="noopener noreferrer"><img class="app-store-badge" src="/images/viento/app-store.svg" width="150" height="50" alt="Download ' + e(display(app)) + ' on the App Store"></a>' + (app.websiteUrl ? '<a class="text-link" href="' + e(app.websiteUrl) + '" target="_blank" rel="noopener noreferrer">Visit website ' + arrow + '</a>' : '') + '</div><p class="detail-platform">' + apple + ' For iPhone &amp; iPad</p>' + (privacy[app.slug] ? '<a class="privacy-link" href="/' + privacy[app.slug] + '_privacypolicy.html">Privacy policy</a>' : '') + '</div>' + (feature ? '<div class="detail-preview" data-theme="' + feature.theme + '"><img class="' + (feature.type === 'screen' ? 'screen-preview' : 'poster-preview') + '" src="' + feature.image + '" alt="' + feature.alt + '" width="' + feature.width + '" height="' + feature.height + '" fetchpriority="high"></div>' : '') + '</article>' + (app.events || []).map(function (ev) { return '<section class="event-section" aria-labelledby="event-title-' + e(ev.title.toLowerCase().replace(/ /g, '-')) + '"><p class="eyebrow">' + e(ev.eyebrow) + '</p><h2 id="event-title-' + e(ev.title.toLowerCase().replace(/ /g, '-')) + '">' + e(ev.title) + '</h2><p class="event-text">' + e(ev.text) + '</p><img class="event-card" src="' + ev.image + '" alt="' + e(ev.alt) + '" width="' + ev.width + '" height="' + ev.height + '" loading="lazy" decoding="async"></section>'; }).join('') + '' + moreHtml + '<section class="related-section"><div class="section-heading"><h2>A little more to explore.</h2></div><div class="app-list">' + related.map(a => card(a, 'paulcrp_related')).join('') + '</div></section></main>' + footer() + '</body></html>\n';
  const dir = path.join(root, 'apps', app.slug);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'index.html'), html);
}

// About page: plain facts about the studio that people and AI assistants can quote.
{
  const canonical = 'https://paulcrp.com/about/';
  const lead = 'PAUL CRP is the independent app studio of iOS developer Paul Crapatureanu. Since June 2025 it has released ' + appCount + ' apps and ' + gameCount + ' games for iPhone and iPad, from shift planners for nurses and shift workers and a minimal weather app to a GLP-1 dose tracker, a live football app and calm puzzle games.';
  const facts = [
    ['Studio', 'PAUL CRP (also written Paul CRP)'],
    ['Developer', 'Paul Crapatureanu, independent iOS developer. This is the developer name shown on the App Store.'],
    ['First release', 'June 2025'],
    ['Catalog', appCount + ' apps and ' + gameCount + ' games for iPhone and iPad'],
    ['Prices', 'Every app is free to download. Some features need a subscription or a one-time purchase, shown in the app before you pay.'],
    ['Privacy', 'Each app has its own privacy policy, linked from its page on this site.'],
    ['App Store', '<a href="' + developerUrl + '" target="_blank" rel="noopener noreferrer">All PAUL CRP apps on the App Store</a>'],
    ['Contact', '<a href="mailto:devpaulcrp@gmail.com">devpaulcrp@gmail.com</a>']
  ];
  const schema = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'AboutPage', '@id': canonical, url: canonical, name: 'About PAUL CRP', description: lead, mainEntity: { '@id': 'https://paulcrp.com/#organization' }, isPartOf: { '@id': 'https://paulcrp.com/#website' } },
    organization,
    { '@type': 'Person', '@id': 'https://paulcrp.com/#founder', name: 'Paul Crapatureanu', jobTitle: 'iOS developer', worksFor: { '@id': 'https://paulcrp.com/#organization' }, sameAs: [developerUrl] },
    { '@type': 'ItemList', name: 'PAUL CRP apps and games', numberOfItems: apps.length, itemListElement: apps.map((app, i) => ({ '@type': 'ListItem', position: i + 1, name: app.name, url: 'https://paulcrp.com/apps/' + app.slug + '/' })) }
  ] };
  const html = head('About PAUL CRP: independent iPhone and iPad app studio', 'PAUL CRP is the independent app studio of iOS developer Paul Crapatureanu: ' + appCount + ' apps and ' + gameCount + ' games for iPhone and iPad.', canonical, schema)
    + '<body class="detail-page about-page">' + header(false) + '<main id="main-content" class="container">'
    + '<article class="detail-hero"><div class="detail-copy"><p class="eyebrow">ABOUT THE STUDIO</p><h1>About PAUL CRP</h1><p class="detail-tagline">Thoughtful apps for iPhone and iPad, made independently.</p><p class="detail-description">' + e(lead) + '</p></div></article>'
    + '<section class="event-section" aria-labelledby="brief-title"><p class="eyebrow">IN BRIEF</p><h2 id="brief-title">PAUL CRP at a glance</h2><dl class="facts-list">' + facts.map(([k, v]) => '<div><dt>' + e(k) + '</dt><dd>' + (v.startsWith('<a ') ? v : e(v)) + '</dd></div>').join('') + '</dl></section>'
    + '<section class="related-section" aria-labelledby="apps-title"><div class="section-heading"><h2 id="apps-title">The apps</h2></div><div class="app-list">' + catalog.map(a => card(a, 'paulcrp_about')).join('') + '</div></section>'
    + '<section class="related-section" aria-labelledby="games-title"><div class="section-heading"><h2 id="games-title">The games</h2></div><div class="app-list">' + games.map(a => card(a, 'paulcrp_about')).join('') + '</div></section>'
    + '<section class="related-section about-websites" aria-labelledby="websites-title"><div class="section-heading"><h2 id="websites-title">Dedicated app websites</h2></div><p class="studio-websites-intro">Some apps have their own website with guides and support.</p><nav class="studio-websites" aria-label="App websites"><a class="website-viento" href="https://vientoweather.com/" target="_blank" rel="noopener noreferrer"><span>vientoweather.com · Viento</span>' + arrow + '</a><a class="website-shift" href="https://myshiftplanner.app/" target="_blank" rel="noopener noreferrer"><span>myshiftplanner.app · shift planners</span>' + arrow + '</a><a class="website-wealthboost" href="https://wealthboost.app/" target="_blank" rel="noopener noreferrer"><span>wealthboost.app · WealthBoost</span>' + arrow + '</a><a class="website-proscan" href="https://proscanpdf.com/" target="_blank" rel="noopener noreferrer"><span>proscanpdf.com · ProScan PDF</span>' + arrow + '</a></nav></section>'
    + '</main>' + footer() + '</body></html>\n';
  await mkdir(path.join(root, 'about'), { recursive: true });
  await writeFile(path.join(root, 'about', 'index.html'), html);
}

// Pages that moved. GitHub Pages cannot answer with a redirect, so the old address keeps a page
// that sends visitors on at once and tells search engines where the page lives now.
const moved = { 'world-football-cup-2026': 'matchflare' };
for (const [from, to] of Object.entries(moved)) {
  const target = apps.find(app => app.slug === to);
  const url = '/apps/' + to + '/';
  const page = '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<title>' + e(target ? target.name : to) + ' — PAUL CRP</title><meta name="robots" content="noindex">'
    + '<link rel="canonical" href="https://paulcrp.com' + url + '"><meta http-equiv="refresh" content="0; url=' + url + '">'
    + '<script>location.replace(' + JSON.stringify(url) + ' + location.search + location.hash);</script></head>'
    + '<body><p>This page has moved to <a href="' + url + '">' + e(target ? target.name : to) + '</a>.</p></body></html>\n';
  const dir = path.join(root, 'apps', from);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'index.html'), page);
}

await writeFile(path.join(root, '404.html'), head('Page not found — PAUL CRP', 'Find your way back to the PAUL CRP app collection.', 'https://paulcrp.com/404.html', { '@context':'https://schema.org', '@type':'WebPage', name:'Page not found' }).replace('index,follow,max-image-preview:large', 'noindex,follow') + '<body>' + header(false) + '<main id="main-content" class="hero container"><p class="eyebrow">404 · PAGE NOT FOUND</p><h1>A little off track.</h1><p class="hero-description">Let’s get you back to the apps.</p><div class="hero-actions"><a class="button" href="/">Back to home ' + arrow + '</a></div></main>' + footer() + '</body></html>');
console.log('Generated redesigned homepage and ' + apps.length + ' app pages.');
