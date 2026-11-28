/**
 * Reusable browser smoke suite for the current Până vineri experience.
 * npm test from tests/ installs no production dependencies.
 * Optional: APP_URL=http://localhost:8000 to reuse an existing server.
 * Optional: CHROMIUM_EXECUTABLE_PATH=/path/to/chromium.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { createRequire } = require('node:module');
const { once } = require('node:events');
const runtimeRequire = process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES
  ? createRequire(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, 'package.json'))
  : require;
let playwright;
try { playwright = require('playwright'); }
catch { playwright = runtimeRequire('playwright'); }
const root = path.resolve(__dirname, '..');
const KEY = 'pana-vineri-experience-v1';
const errors = [];

async function serve() {
  const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.woff2':'font/woff2', '.ttf':'font/ttf', '.mp4':'video/mp4' };
  const server = http.createServer(async (request, response) => {
    let target;
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      target = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    } catch { response.writeHead(400).end('Invalid path'); return; }
    if (!target.startsWith(root + path.sep)) { response.writeHead(403).end(); return; }
    try {
      const data = await fs.readFile(target);
      response.writeHead(200, { 'Content-Type': types[path.extname(target)] || 'application/octet-stream' }).end(data);
    } catch { response.writeHead(404).end('Not found'); }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}
async function visible(page, selector) {
  await page.locator(selector).waitFor({ state: 'visible' });
}
async function textIs(page, selector, expected) {
  await page.waitForFunction(({selector, expected}) => document.querySelector(selector)?.textContent.trim() === expected, {selector, expected});
}
async function noOverflow(page, label) {
  await page.evaluate(() => document.fonts.ready);
  const bounds = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: innerWidth }));
  assert.ok(bounds.content <= bounds.viewport + 1, `${label}: horizontal overflow (${bounds.content} > ${bounds.viewport})`);
}
async function stored(page) {
  return page.evaluate(key => JSON.parse(localStorage.getItem(key)), KEY);
}
async function choose(page, event, choice) {
  await page.locator(`[data-event="${event}"][data-choice="${choice}"]`).click();
  await page.locator('#confirm-choice').click();
  await visible(page, '[data-action="advance"]');
  await page.locator('[data-action="advance"]').click();
}
function observe(page) { page.on('pageerror', error => errors.push(error.message)); }

async function main() {
  let local = null;
  let browser = null;
  // Launch is inside try/finally: a missing Chromium binary must not leave the
  // HTTP server alive and prevent the failed test command from terminating.
  try {
    if (!process.env.APP_URL) local = await serve();
    const url = (process.env.APP_URL || local.url).replace(/#.*$/, '').replace(/\/$/, '');
    browser = await playwright.chromium.launch({
      headless: true,
      ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] } : {}),
    });
    const context = await browser.newContext({ viewport: {width:1440,height:1000}, reducedMotion:'reduce', acceptDownloads:true });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    observe(page);
    await page.goto(url);
    await visible(page, '#hero-title');
    await noOverflow(page, 'desktop home');
    await page.locator('.hero-actions a[href="#plan"]').click();
    await visible(page, '#plan-reserve');
    assert.equal(await page.locator('#plan-reserve').inputValue(), '50');
    assert.match(await page.locator('#plan-preview').textContent(), /70 lei/);
    await page.locator('[data-action="start"]').click();
    await visible(page, '#confirm-choice');
    assert.equal(await page.locator('#confirm-choice').isDisabled(), true);
    await textIs(page, '.money-pill.active strong', '200 lei');

    // A selection previews a cost without committing it, including after reload.
    await page.locator('[data-event="concert"][data-choice="buy"]').focus();
    await page.keyboard.press('Enter');
    await textIs(page, '.money-pill.active strong', '200 lei');
    assert.match(await page.locator('#choice-impact').textContent(), /110 lei/);
    assert.deepEqual((await stored(page)).core.choices, {});
    await page.reload();
    await visible(page, '#confirm-choice');
    assert.equal(await page.locator('[data-choice="buy"]').getAttribute('aria-pressed'), 'true');
    await textIs(page, '.money-pill.active strong', '200 lei');
    await page.locator('#confirm-choice').click();
    await visible(page, '[data-action="advance"]');
    await textIs(page, '.money-pill.active strong', '110 lei');
    await page.reload();
    await visible(page, '[data-action="advance"]');
    await textIs(page, '.money-pill.active strong', '110 lei');
    assert.equal((await stored(page)).core.feedback.choiceId, 'buy');

    // Keyboard skip navigation must focus the content without replacing #joc.
    const beforeSkip = new URL(page.url()).hash;
    await page.locator('.skip').focus();
    await page.keyboard.press('Enter');
    assert.equal(new URL(page.url()).hash, beforeSkip);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
    await visible(page, '[data-action="advance"]');

    const gameBeforeLab = await page.evaluate(key => localStorage.getItem(key), KEY);
    await page.locator('[data-nav="laborator"]').click();
    await visible(page, '#lab-total');
    assert.equal(await page.locator('#lab-total').inputValue(), '270');
    assert.match(await page.locator('.daily-value').textContent(), /12,5/);
    await page.locator('#lab-total').focus();
    await page.keyboard.press('Home');
    assert.equal(await page.locator('#lab-total').inputValue(), '50');
    const lab = await page.evaluate(() => Object.fromEntries(['total','needs','reserve'].map(key => [key, Number(document.getElementById('lab-' + key).value)])));
    assert.deepEqual(lab, { total:50, needs:50, reserve:0 });
    assert.ok(lab.needs + lab.reserve <= lab.total);
    assert.equal(await page.locator('#lab-needs').getAttribute('max'), '50');
    assert.equal(await page.locator('#lab-reserve').getAttribute('max'), '0');
    assert.match(await page.locator('.daily-value').textContent(), /^0\s/);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), KEY), gameBeforeLab);
    await page.locator('[data-action="lab-reset"]').click();
    assert.equal(await page.locator('#lab-total').inputValue(), '270');
    assert.equal(await page.locator('#lab-reserve').inputValue(), '50');
    await page.locator('.section-head a[href="#joc"]').click();
    await visible(page, '[data-action="advance"]');
    await textIs(page, '.money-pill.active strong', '110 lei');
    await page.locator('[data-action="advance"]').click();
    await choose(page, 'subscription', 'keep');
    await choose(page, 'surprise', 'replace');
    await visible(page, '.result-number strong');
    await textIs(page, '.result-number strong', '6');
    assert.match(await page.locator('.result-number').textContent(), /70 lei pentru necesități/);
    assert.equal(await page.locator('.journal-card').count(), 3);
    const originals = {concert:'buy', subscription:'keep', surprise:'replace'};
    assert.deepEqual((await stored(page)).core.choices, originals);
    console.log('PASS: plan, deferred debit, feedback persistence, skip route, isolated constrained lab, 6 + 70 final balance');

    await page.locator('[data-compare="concert"]').click();
    await textIs(page, '.balance-box.alt strong', '96 lei');
    await textIs(page, '.balance-box:not(.alt) strong', '6 lei');
    await page.locator('[data-compare="subscription"]').click();
    await textIs(page, '.balance-box.alt strong', '45 lei');
    await textIs(page, '.balance-box:not(.alt) strong', '6 lei');
    assert.deepEqual((await stored(page)).core.choices, originals);
    assert.deepEqual((await stored(page)).core.comparison, {...originals, subscription:'cancel'});
    await page.reload();
    await textIs(page, '.balance-box.alt strong', '45 lei');
    assert.equal(await page.locator('[data-compare="subscription"]').getAttribute('aria-pressed'), 'true');

    const reflection = '</textarea><img src=x onerror="window.__reflectionXss=1">PRIVATE-RULE';
    await page.locator('#reflection').fill(reflection);
    await page.reload();
    await visible(page, '#reflection');
    assert.equal(await page.locator('#reflection').inputValue(), reflection);
    assert.equal(await page.evaluate(() => window.__reflectionXss), undefined);
    assert.equal(await page.locator('#main img[src="x"]').count(), 0);
    const downloading = page.waitForEvent('download');
    await page.locator('[data-action="export"]').click();
    const download = await downloading;
    const content = await fs.readFile(await download.path(), 'utf8');
    assert.match(content, /Flexibili rămași: 6 lei/);
    assert.match(content, /Flexibili rămași în alternativă: 45 lei/);
    assert.match(content, /Rezervă dorită: 50 lei/);
    assert.doesNotMatch(content, /PRIVATE-RULE|onerror|reflectionXss/);
    console.log('PASS: exactly one alternative, original route preserved, safe local reflection and anonymous export');

    await page.locator('a[href="#transfer"]').click();
    await visible(page, '#transfer-form');
    for (const value of ['needs','bill']) await page.locator(`input[name="obligations"][value="${value}"]`).check();
    await page.locator('input[name="flexible"]').fill('130');
    await page.locator('input[name="afterWish"]').fill('40');
    await page.locator('input[name="adaptation"][value="reduce"]').check();
    await page.locator('input[name="opportunity"][value="experience"]').check();
    await page.locator('#transfer-form button[type="submit"]').click();
    await visible(page, '.transfer-result');
    assert.match(await page.locator('.transfer-result h3').textContent(), /5 din 5/);
    await page.reload();
    await visible(page, '.transfer-result');
    assert.match(await page.locator('.transfer-result h3').textContent(), /5 din 5/);
    assert.deepEqual((await stored(page)).core.choices, originals);
    console.log('PASS: transfer practice gives five explained answers and preserves simulator state');

    await page.locator('[data-nav="misiuni"]').click();
    await visible(page, '.journey-map');
    await page.locator('[data-mission-nav="#misiuni/nevoi-si-dorinte"]').click();
    await visible(page, '.mission-form');
    await page.locator('input[name="mission-answer"][value="transport"]').check();
    await page.locator('input[name="mission-answer"][value="mese"]').check();
    await page.locator('.mission-form button[type="submit"]').click();
    await visible(page, '.mission-feedback-correct');
    await page.locator('[data-mission-next]').click();
    await page.locator('#mission-answer').fill('80');
    await page.locator('.mission-form button[type="submit"]').click();
    await visible(page, '.mission-feedback-correct');
    await page.locator('[data-mission-next]').click();
    await page.locator('input[name="mission-answer"][value="alternative"]').check();
    await page.locator('.mission-form button[type="submit"]').click();
    await visible(page, '.mission-feedback-correct');
    assert.equal((await stored(page)).missions['nevoi-si-dorinte'].completed, false);
    await page.locator('[data-mission-next]').click();
    await visible(page, '.mission-completion-title');
    assert.equal((await stored(page)).missions['nevoi-si-dorinte'].completed, true);
    await page.reload();
    await visible(page, '.mission-completion-title');
    assert.match(await page.locator('.journey-passport-total').textContent(), /1\s*\/\s*6/);
    console.log('PASS: a full three-question mission is confirmed explicitly, then restored after reload');

    // The completed result route needs its existing progress; the other mobile
    // routes use a fresh session so the active decision view is also exercised.
    await page.setViewportSize({width:320,height:800});
    await page.goto(url + '#bilant');
    await visible(page, '.result-number');
    await noOverflow(page, '320px result and comparison');
    const mobileContext = await browser.newContext({viewport:{width:320,height:800}, reducedMotion:'reduce'});
    const mobile = await mobileContext.newPage(); observe(mobile); mobile.setDefaultTimeout(15000);
    await mobile.goto(url);
    await visible(mobile, '#hero-title'); await noOverflow(mobile, '320px home');
    await mobile.locator('.hero-actions a[href="#plan"]').click();
    await visible(mobile, '#plan-reserve'); await noOverflow(mobile, '320px plan');
    await mobile.locator('[data-action="start"]').click();
    await visible(mobile, '#confirm-choice'); await noOverflow(mobile, '320px decision');
    await mobile.locator('[data-choice="buy"]').click();
    await mobile.locator('#confirm-choice').click();
    await visible(mobile, '[data-action="advance"]'); await noOverflow(mobile, '320px feedback');
    for (const [hash, selector] of [['#misiuni','.journey-map'],['#misiuni/nevoi-si-dorinte','.mission-form'],['#laborator','#lab-total'],['#transfer','#transfer-form'],['#profesor','.teacher-grid']]) {
      await mobile.goto(url + hash);
      await visible(mobile, selector);
      await noOverflow(mobile, '320px ' + hash);
    }
    assert.deepEqual(errors, [], 'No uncaught browser JavaScript errors');
    console.log('PASS: 320px home, plan, decision, feedback, result, mission map/lesson, lab, transfer and teacher routes');
    console.log('All browser smoke checks passed.');
  } finally {
    try { if (browser) await browser.close(); }
    finally { if (local) await new Promise(resolve => local.server.close(resolve)); }
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
