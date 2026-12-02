// Smoke-test the built app in headless Chromium: every view at desktop and phone width.
// Usage: node tools/check_app.js [screenshot-dir]
const { chromium } = require('playwright');
const path = require('path');
const out = process.argv[2];
const url = 'file://' + path.resolve(__dirname, '..', 'index.html');
(async () => {
  const b = await chromium.launch();
  let failed = false;
  for (const [w, h, tag] of [[1280, 900, 'desk'], [390, 844, 'phone']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(url);
    const routes = ['home', 'map', 'newcreation', 'workbooks', 's1', 's21', 's36', 's59', 'cases', 'toolkit', 'glossary', 'quiz'];
    for (const r of routes) {
      await p.evaluate((r) => { location.hash = r; }, r);
      await p.waitForTimeout(250);
      const ov = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (ov > 0) errs.push(`${tag} ${r}: horizontal overflow ${ov}px`);
      if (out && ['home', 'workbooks', 'newcreation'].includes(r)) await p.screenshot({ path: `${out}/${tag}-${r}.png`, fullPage: true });
    }
    for (let n = 1; n <= 59; n++) { await p.evaluate((n) => { location.hash = 's' + n; }, n); await p.waitForTimeout(30); }
    await p.evaluate(() => { location.hash = 'toolkit'; }); await p.waitForTimeout(150);
    for (const s of await p.$$eval('[data-sit]', (els) => els.map((e) => e.dataset.sit))) { await p.click(`[data-sit="${s}"]`); await p.waitForTimeout(40); }
    await p.click('#settingsBtn'); await p.click('[data-pal="vine"]'); await p.click('[data-theme-set="dark"]');
    console.log(tag, errs.length ? errs.slice(0, 15).join('\n') : 'no errors');
    if (errs.length) failed = true;
    await p.close();
  }
  await b.close();
  process.exit(failed ? 1 : 0);
})();
