#!/usr/bin/env node
// Exhaustive client-side router audit. No source data is modified.
// Usage: SITE_URL=http://127.0.0.1:8765 node tools/crawl_routes.mjs
import { chromium } from 'playwright';

const base = process.env.SITE_URL || 'http://127.0.0.1:8765';
const widths = [390, 1360];
const failures = [];
const browser = await chromium.launch({ headless: true });

async function visitHash(page, hash) {
  await page.evaluate(async value => {
    if (location.hash === value) return;
    await new Promise(resolve => {
      const done = () => setTimeout(resolve, 0);
      addEventListener('hashchange', done, { once: true });
      location.hash = value;
    });
  }, hash);
}

try {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on('pageerror', e => failures.push(`${width}px JS exception: ${e.message}`));
    await page.goto(base + '/#people', { waitUntil: 'domcontentloaded' });
    const people = await page.locator('#peopleList a[href^="#person-"]').evaluateAll(anchors =>
      anchors.map(a => ({ hash: a.getAttribute('href'), name: a.querySelector('.pname')?.textContent || '' }))
    );
    const count = Number(await page.locator('#peopleCount').textContent());
    if (people.length !== count) failures.push(`${width}px: person directory lists ${people.length}, count label says ${count}`);
    if (people.length < 300) failures.push(`${width}px: unexpected low person count ${people.length}`);

    let visitedPeople = 0;
    for (const person of people) {
      await visitHash(page, person.hash);
      const result = await page.evaluate(() => ({
        route: document.querySelector('.page.open')?.id,
        title: document.querySelector('#person .person-head h1')?.textContent,
        card: !!document.querySelector('#person .pcard.me'),
        scroll: document.documentElement.scrollWidth,
        viewport: document.documentElement.clientWidth,
      }));
      if (result.route !== 'person' || result.title !== person.name || !result.card)
        failures.push(`${width}px ${person.hash}: missing/incorrect person view`);
      if (result.scroll > result.viewport + 3)
        failures.push(`${width}px ${person.hash}: horizontal overflow ${result.scroll} > ${result.viewport}`);
      visitedPeople++;
    }

    await visitHash(page, '#branches');
    const families = await page.locator('#familyIndex a[href^="#family-"]').evaluateAll(anchors =>
      anchors.map(a => a.getAttribute('href'))
    );
    let visitedFamilies = 0;
    for (const hash of families) {
      await visitHash(page, hash);
      const result = await page.evaluate(() => ({
        route: document.querySelector('.page.open')?.id,
        title: document.querySelector('#family .family-head h1')?.textContent,
        scroll: document.documentElement.scrollWidth,
        viewport: document.documentElement.clientWidth,
      }));
      if (result.route !== 'family' || !result.title) failures.push(`${width}px ${hash}: family page missing`);
      if (result.scroll > result.viewport + 3) failures.push(`${width}px ${hash}: family overflow`);
      visitedFamilies++;
    }

    await visitHash(page, '#records');
    const records = await page.locator('#recordList article[id^="record-"]').evaluateAll(els => els.map(el => '#' + el.id));
    for (const hash of records) {
      await visitHash(page, hash);
      if (!(await page.locator('#records').isVisible())) failures.push(`${width}px ${hash}: record page missing`);
    }
    console.log(`${width}px route sweep: ${visitedPeople} people, ${visitedFamilies} families, ${records.length} records`);
    await page.close();
  }
} finally {
  await browser.close();
}
if (failures.length) {
  console.error(`Route sweep failed (${failures.length}):\n` + failures.slice(0, 100).join('\n'));
  process.exitCode = 1;
} else {
  console.log('PASS: all person, family and record routes render without JS errors or sideways overflow');
}
