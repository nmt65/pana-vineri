/**
 * Browser verification: node tests/e2e.cjs
 * Requires Playwright and a Chromium installation for tests only.
 * Optional: CHROMIUM_EXECUTABLE_PATH=/path/to/chromium node tests/e2e.cjs
 * Optional: APP_URL=http://localhost:8000 to use an existing local server.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const http = require("node:http");
const path = require("node:path");
const { createRequire } = require("node:module");
const { once } = require("node:events");
const runtimeRequire = process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES
  ? createRequire(
      path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, "package.json"),
    )
  : require;
let playwright;
try {
  playwright = require("playwright");
} catch {
  playwright = runtimeRequire("playwright");
}
const root = path.resolve(__dirname, "..");
const errors = [];

async function serve() {
  const types = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".webp": "image/webp",
    ".woff2": "font/woff2",
    ".mp4": "video/mp4",
  };
  const server = http.createServer(async (request, response) => {
    const pathname = decodeURIComponent(
      new URL(request.url, "http://localhost").pathname,
    );
    const target = path.resolve(
      root,
      "." + (pathname === "/" ? "/index.html" : pathname),
    );
    if (!target.startsWith(root + path.sep)) {
      response.writeHead(403).end();
      return;
    }
    try {
      const data = await fs.readFile(target);
      response
        .writeHead(200, {
          "Content-Type":
            types[path.extname(target)] || "application/octet-stream",
        })
        .end(data);
    } catch {
      response.writeHead(404).end("Not found");
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}
async function choose(page, event, choice) {
  await page
    .locator(`[data-event="${event}"][data-choice="${choice}"]`)
    .click();
  await page.locator("#confirm-choice").click();
  await page.locator("#continue-choice").click();
}
async function visible(page, selector) {
  await page.locator(selector).waitFor({ state: "visible" });
  assert.equal(
    await page.locator(selector).isVisible(),
    true,
    `${selector} should be visible`,
  );
}
async function noOverflow(page, label) {
  const bounds = await page.evaluate(() => ({
    content: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }));
  assert.ok(
    bounds.content <= bounds.viewport + 1,
    `${label}: horizontal overflow (${bounds.content} > ${bounds.viewport})`,
  );
}
async function main() {
  const local = process.env.APP_URL ? null : await serve();
  const url = process.env.APP_URL || local.url;
  const browser = await playwright.chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_EXECUTABLE_PATH
      ? {
          executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
          args: [
            "--no-sandbox",
            "--disable-dev-shm-usage",
            "--no-zygote",
            "--single-process",
          ],
        }
      : {}),
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      reducedMotion: "reduce",
      acceptDownloads: true,
    });
    const page = await context.newPage();
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(url);
    await visible(page, "#intro-title");
    await noOverflow(page, "desktop home");
    await page.locator("#start").click();
    assert.match(
      await page.locator("#scene-title").textContent(),
      /Mai vii la concert/,
    );
    assert.equal(await page.locator("#confirm-choice").isDisabled(), true);
    await page.locator('[data-choice="buy"]').focus();
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("#flex").textContent(), "200 lei");
    assert.match(
      await page.locator("#choice-preview").textContent(),
      /110 lei/,
    );
    await page.reload();
    assert.equal(
      await page.locator('[data-choice="buy"]').getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(await page.locator("#flex").textContent(), "200 lei");
    await page.locator("#confirm-choice").click();
    assert.equal(await page.locator("#flex").textContent(), "110 lei");
    await page.reload();
    await visible(page, "#continue-choice");
    assert.equal(await page.locator("#flex").textContent(), "110 lei");
    await page.locator("#lab-nav").click();
    await visible(page, "#lab-title");
    assert.match(page.url(), /#laborator$/);
    assert.equal(
      await page.evaluate(() => document.activeElement.id),
      "lab-title",
    );
    const gameBeforeLab = await page.evaluate(() =>
      localStorage.getItem("pana-vineri-state-v3"),
    );
    assert.equal(await page.locator("#lab-daily").textContent(), "12,50");
    assert.equal(
      await page.locator("#lab-formula").textContent(),
      "(270 − 70 − 50) ÷ 12 zile",
    );
    await page.locator('[data-preset="week"]').click();
    assert.equal(await page.locator("#lab-daily").textContent(), "15,00");
    assert.equal(
      await page.locator('[data-preset="week"]').getAttribute("aria-pressed"),
      "true",
    );
    await page.locator('[data-preset="weekend"]').click();
    assert.equal(await page.locator("#lab-daily").textContent(), "30,00");
    await page.locator('[data-preset="game"]').click();
    await page.locator("#lab-budget").focus();
    await page.keyboard.press("Home");
    assert.equal(await page.locator("#lab-budget").inputValue(), "100");
    const bounded = await page.evaluate(() =>
      Object.fromEntries(
        ["budget", "needs", "reserve"].map((name) => [
          name,
          Number(document.getElementById("lab-" + name).value),
        ]),
      ),
    );
    assert.ok(bounded.needs + bounded.reserve <= bounded.budget);
    assert.equal(bounded.reserve, 30);
    assert.equal(await page.locator("#lab-daily").textContent(), "0,00");
    await page.locator("#lab-needs").focus();
    await page.keyboard.press("End");
    assert.equal(await page.locator("#lab-needs").inputValue(), "100");
    assert.equal(await page.locator("#lab-reserve").getAttribute("max"), "0");
    assert.equal(await page.locator("#lab-reserve").inputValue(), "0");
    assert.equal(await page.locator("#lab-daily").textContent(), "0,00");
    assert.match(
      await page.locator("#lab-feedback").textContent(),
      /Toți banii sunt alocați/,
    );
    await page.locator('[data-preset="game"]').click();
    assert.equal(await page.locator("#lab-budget").inputValue(), "270");
    assert.equal(await page.locator("#lab-needs").inputValue(), "70");
    assert.equal(await page.locator("#lab-reserve").inputValue(), "50");
    assert.equal(await page.locator("#lab-reserve").getAttribute("max"), "200");
    assert.equal(await page.locator("#lab-days").inputValue(), "12");
    assert.equal(await page.locator("#lab-daily").textContent(), "12,50");
    assert.equal(
      await page.locator('[data-preset="game"]').getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(
      await page.evaluate(() => localStorage.getItem("pana-vineri-state-v3")),
      gameBeforeLab,
    );
    for (const [scenario, fact] of [
      ["concert", "90 lei"],
      ["subscription", "468 lei"],
      ["surprise", "65 lei"],
    ]) {
      const trigger = page.locator(`[data-preview="${scenario}"]`);
      await trigger.hover();
      assert.equal(
        await page.locator("#preview-dialog").evaluate((dialog) => dialog.open),
        false,
      );
      await trigger.click();
      await visible(page, "#preview-dialog");
      assert.match(
        await page.locator("#preview-fact").textContent(),
        new RegExp(fact),
      );
      await page.keyboard.press("Escape");
      await page.locator("#preview-dialog").waitFor({ state: "hidden" });
      assert.equal(
        await page.evaluate(() => localStorage.getItem("pana-vineri-state-v3")),
        gameBeforeLab,
      );
    }
    console.log(
      "PASS: lab arithmetic, presets, keyboard sliders, zero bounds/recovery, scenario previews, isolated game state",
    );
    await page.locator("#simulator-nav").click();
    assert.match(await page.locator("#start").textContent(), /Continuă/);
    await page.locator("#start").click();
    await visible(page, "#continue-choice");
    await page.locator("#continue-choice").click();
    await choose(page, "subscription", "keep");
    await choose(page, "surprise", "replace");
    assert.match(
      await page.locator(".final-balance strong").textContent(),
      /^6/,
    );
    assert.equal(
      await page.locator("#journey-count").textContent(),
      "3 / 3 alegeri",
    );
    console.log(
      "PASS: keyboard selection, deferred debit, pending/feedback reload, home/lab navigation, costly route",
    );

    const reflection =
      '</textarea><img src=x onerror="window.__reflectionXss=1">PRIVATE-RULE';
    await page.locator("#reflection").fill(reflection);
    await page.reload();
    assert.equal(await page.locator("#reflection").inputValue(), reflection);
    assert.equal(await page.evaluate(() => window.__reflectionXss), undefined);
    assert.equal(await page.locator('#scene img[src="x"]').count(), 0);
    for (const [event, option] of [
      ["concert", "nobuy"],
      ["subscription", "cancel"],
      ["surprise", "borrow"],
    ]) {
      const button = page.locator(
        `[data-comparison="${event}"][data-option="${option}"]`,
      );
      await button.focus();
      await page.keyboard.press("Enter");
      assert.equal(
        await button.evaluate((element) => document.activeElement === element),
        true,
      );
      assert.equal(await button.getAttribute("aria-pressed"), "true");
    }
    assert.equal(
      await page.locator(".route.alt strong").textContent(),
      "200 lei",
    );
    assert.equal(
      await page.locator(".route:not(.alt) strong").textContent(),
      "6 lei",
    );
    assert.equal(await page.locator(".chart-alternative").count(), 1);
    await page.reload();
    assert.equal(
      await page.locator(".route.alt strong").textContent(),
      "200 lei",
    );
    const downloadPromise = page.waitForEvent("download");
    await page.locator("#download-summary").click();
    const download = await downloadPromise;
    const content = await fs.readFile(await download.path(), "utf8");
    assert.match(content, /Traseul alternativ:/);
    assert.match(content, /Flexibili rămași în alternativă: 200 lei/);
    assert.doesNotMatch(content, /PRIVATE-RULE|onerror|reflectionXss/);
    await page.locator("#reset-comparison").click();
    assert.equal(
      await page.locator(".route.alt strong").textContent(),
      "6 lei",
    );
    assert.equal(await page.locator(".chart-alternative").count(), 0);
    assert.equal(await page.locator("#reflection").inputValue(), reflection);
    console.log(
      "PASS: independent comparisons, preserved focus, restored alternatives, anonymous download, escaped reflection",
    );

    await page.setViewportSize({ width: 390, height: 844 });
    await noOverflow(page, "mobile results");
    await page.locator("#finish-reset").click();
    await visible(page, "#finish-dialog");
    await page.locator('#finish-dialog button[value="cancel"]').click();
    await visible(page, ".final-balance");
    await page.locator("#finish-reset").click();
    await page.locator('#finish-dialog button[value="confirm"]').click();
    await visible(page, "#intro-title");
    assert.equal(
      await page.evaluate(() => localStorage.getItem("pana-vineri-state-v3")),
      null,
    );
    await noOverflow(page, "mobile home");
    await page.locator("#start").click();
    await noOverflow(page, "mobile decision");
    await choose(page, "concert", "nobuy");
    await choose(page, "subscription", "cancel");
    await choose(page, "surprise", "borrow");
    assert.match(
      await page.locator(".final-balance strong").textContent(),
      /^200/,
    );
    await noOverflow(page, "mobile unspent route");
    console.log(
      "PASS: mobile layout, canceled/confirmed session deletion, unspent route",
    );

    const blocked = await browser.newContext({ reducedMotion: "reduce" });
    await blocked.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        configurable: true,
        get() {
          throw new DOMException("Blocked for test", "SecurityError");
        },
      });
    });
    const blockedPage = await blocked.newPage();
    blockedPage.on("pageerror", (error) => errors.push(error.message));
    await blockedPage.goto(url);
    await visible(blockedPage, "#storage-status");
    await blockedPage.locator("#start").click();
    await blockedPage.locator('[data-choice="buy"]').click();
    await blockedPage.locator("#confirm-choice").click();
    assert.equal(await blockedPage.locator("#flex").textContent(), "110 lei");
    assert.match(
      await blockedPage.locator("#storage-status").textContent(),
      /blocat salvarea/,
    );

    const legacyContext = await browser.newContext({ reducedMotion: "reduce" });
    await legacyContext.addInitScript(() => {
      localStorage.removeItem("pana-vineri-state-v3");
      localStorage.setItem(
        "pana-vineri-state-v2",
        JSON.stringify({
          version: 2,
          started: true,
          stage: 3,
          choices: {
            concert: "buy",
            subscription: "keep",
            surprise: "replace",
          },
          alternate: { eventId: "concert", from: "buy", to: "nobuy" },
          reflection: "Regula mea veche",
        }),
      );
    });
    const legacyPage = await legacyContext.newPage();
    legacyPage.on("pageerror", (error) => errors.push(error.message));
    await legacyPage.goto(url);
    assert.match(
      await legacyPage.locator(".final-balance strong").textContent(),
      /^6/,
    );
    assert.equal(
      await legacyPage.locator(".route.alt strong").textContent(),
      "96 lei",
    );
    assert.equal(
      await legacyPage.locator("#reflection").inputValue(),
      "Regula mea veche",
    );
    await legacyPage.locator("#save-reflection").click();
    assert.equal(
      await legacyPage.evaluate(() =>
        localStorage.getItem("pana-vineri-state-v2"),
      ),
      null,
    );
    assert.equal(
      await legacyPage.evaluate(
        () => JSON.parse(localStorage.getItem("pana-vineri-state-v3")).version,
      ),
      3,
    );
    assert.deepEqual(errors, [], "No uncaught browser JavaScript errors");
    console.log("PASS: denied storage fallback and v2 migration");
    console.log("All browser checks passed.");
  } finally {
    await browser.close();
    if (local) await new Promise((resolve) => local.server.close(resolve));
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
