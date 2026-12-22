#!/usr/bin/env node
// Browser-only visual/interaction smoke test for the static family site.
// Usage: SITE_URL=http://127.0.0.1:8765 node tools/visual_smoke.mjs
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const base = process.env.SITE_URL || 'http://127.0.0.1:8765';
const out = process.env.SCREENSHOT_DIR || 'artifacts/site-screenshots';
const widths = [360, 390, 768, 1360];
const routes = ['start', 'people', 'branches', 'our-story', 'records', 'films', 'pictures', 'timeline'];
const failures = [];
const browser = await chromium.launch({ headless: true });
await mkdir(out, { recursive: true });

async function loadVisibleImages(page, label) {
  // Full-page screenshots do not necessarily trigger native lazy loading.
  // Force images in the active view to load before capture, and report truly broken assets.
  const missing = await page.evaluate(async () => {
    const visible = [...document.images].filter(img => img.getClientRects().length && img.getAttribute('src'));
    visible.forEach(img => { img.loading = 'eager'; });
    await Promise.all(visible.map(img => img.decode().catch(() => null)));
    return visible.filter(img => !img.complete || img.naturalWidth === 0)
      .map(img => img.getAttribute('src'));
  });
  for (const src of missing) failures.push(`${label}: image failed to load: ${src}`);
}


try {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
    const problems = [];
    page.on('pageerror', err => problems.push(`page error: ${err.message}`));
    page.on('console', msg => { if (msg.type() === 'error') problems.push(`console: ${msg.text()}`); });
    await page.goto(base + '/#start', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    for (const route of routes) {
      await page.goto(`${base}/#${route}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(160);
      const metrics = await page.evaluate(() => {
        const main = document.querySelector('main');
        const active = [...document.querySelectorAll('section.page')].filter(x => getComputedStyle(x).display !== 'none');
        return {
          scroll: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth,
          mainVisible: !!main && getComputedStyle(main).display !== 'none',
          visiblePages: active.map(x => x.id),
        };
      });
      if (!metrics.mainVisible || metrics.visiblePages.length !== 1)
        failures.push(`${width}px #${route}: ${metrics.visiblePages.length} visible sections (${metrics.visiblePages.join(',')})`);
      if (metrics.scroll > metrics.viewport + 3)
        failures.push(`${width}px #${route}: horizontal overflow ${metrics.scroll} > ${metrics.viewport}`);
    }
    await page.goto(base + '/#start', { waitUntil: 'domcontentloaded' });
    await loadVisibleImages(page, `${width}px home`);
    await page.screenshot({ path: join(out, `home-${width}.png`), fullPage: true });
    await page.goto(base + '/#people', { waitUntil: 'domcontentloaded' });
    await loadVisibleImages(page, `${width}px people`);
    await page.screenshot({ path: join(out, `people-${width}.png`), fullPage: true });
    if (width === 390 || width === 1360) {
      await page.evaluate(() => {
        localStorage.setItem('ft-textsize', '3');
        localStorage.setItem('ft-contrast', '1');
      });
      await page.reload({ waitUntil: 'domcontentloaded' });
      await loadVisibleImages(page, `${width}px people large/light`);
      await page.screenshot({ path: join(out, `people-${width}-largest-light.png`), fullPage: true });
      const large = await page.evaluate(() => ({
        size: document.documentElement.dataset.textsize,
        light: document.documentElement.classList.contains('light'),
        scroll: document.documentElement.scrollWidth,
        viewport: document.documentElement.clientWidth,
      }));
      if (large.size !== '3' || !large.light) failures.push(`${width}px: persisted reading settings did not load`);
      if (large.scroll > large.viewport + 3) failures.push(`${width}px largest/light: horizontal overflow ${large.scroll} > ${large.viewport}`);
      await page.evaluate(() => {
        localStorage.removeItem('ft-textsize');
        localStorage.removeItem('ft-contrast');
      });
    }
    failures.push(...problems.map(problem => `${width}px: ${problem}`));
    await page.close();
  }
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  await page.goto(base + '/#people', { waitUntil: 'domcontentloaded' });
  const profile = await page.locator('a[href^="#person-"]').first().getAttribute('href');
  if (!profile) failures.push('Cannot find a person profile link');
  else {
    await page.goto(base + '/' + profile, { waitUntil: 'domcontentloaded' });
    await loadVisibleImages(page, 'ancestor profile');
    await page.screenshot({ path: join(out, 'ancestor-profile.png'), fullPage: true });
    const visible = await page.locator('.person-head h1').isVisible();
    if (!visible) failures.push(`Profile ${profile}: person header not visible`);
  }
  // Regression: quoted place qualifiers must not create a punctuation index bucket.
  await page.goto(base + '/#people', { waitUntil: 'domcontentloaded' });
  const franckCard = page.getByText('Johannes Franck of “Illem”', { exact: true });
  const letterBucket = await franckCard.locator('xpath=ancestor::section[contains(@class,"letter")]').getAttribute('id');
  if (letterBucket !== 'letter-F')
    failures.push(`A–Z grouping: Johannes Franck of Illem is in ${letterBucket}, expected letter-F`);

  // Search/filter must preserve maiden-name discovery and announce zero results.
  const finder = page.locator('#find');
  await finder.fill('Franck');
  if (await page.locator('#letters').isVisible()) failures.push('Search: A–Z shortcuts still visible while filtered');
  if (await page.locator('#peopleList a').count() < 1) failures.push('Search: expected matching Franck entries');
  await finder.fill('notarealfamilynamezzzz');
  if (!((await page.locator('#findMsg').innerText()).includes('No one by that name')))
    failures.push('Search: missing clear no-results message');
  await finder.fill('');
  if (!(await page.locator('#letters').isVisible())) failures.push('Search: A–Z shortcuts did not return after clearing');

  // Navigation and the picture lightbox are core family-site interactions.
  await page.locator('[data-nav="pictures"]').click();
  // Hash routing is asynchronous; wait until the router has committed its page.
  await page.waitForFunction(() => document.querySelector('#pictures')?.classList.contains('open'));
  if (!(await page.locator('#pictures').isVisible())) failures.push('Navigation: Pictures page did not open');
  if (await page.locator('[data-nav="pictures"]').getAttribute('aria-current') !== 'page')
    failures.push('Navigation: Pictures active state not announced');
  const picture = page.locator('#gallery .pic').first();
  if (await picture.count()) {
    await picture.click();
    if (!(await page.locator('#viewer').evaluate(el => el.open))) failures.push('Gallery: viewer failed to open');
    await page.keyboard.press('Escape');
    if (await page.locator('#viewer').evaluate(el => el.open)) failures.push('Gallery: Escape failed to close viewer');
  } else failures.push('Gallery: missing picture cards');

  await page.goto(base + '/#people', { waitUntil: 'domcontentloaded' });
  await page.locator('#readingBtn').click();
  if (await page.locator('#readingBtn').getAttribute('aria-expanded') !== 'true')
    failures.push('Reading preferences: trigger did not open');
  await page.keyboard.press('Escape');
  if (await page.locator('#readingBtn').getAttribute('aria-expanded') !== 'false')
    failures.push('Reading preferences: Escape did not close');

  await page.close();
} finally {
  await browser.close();
}
console.log(`Visual smoke: ${widths.length} viewport widths, ${routes.length} hash routes, reading modes, profile; screenshots in ${out}`);
if (failures.length) {
  console.error(`FAIL (${failures.length})\n` + failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log('PASS: no page errors or unintentional horizontal overflow detected');
}
