#!/usr/bin/env node
/**
 * Phase 2 browser QA: Marketing Studio and Paid Advertising demo, driven in real Chromium.
 *
 * Playwright is not a project dependency. Install it anywhere and point PLAYWRIGHT at it:
 *   PLAYWRIGHT=/path/to/node_modules/playwright BASE_URL=http://localhost:3210 node scripts/qa-phase2.mjs [group ...]
 *
 * Safe by design: requests that leave BASE_URL are blocked, and enquiry submissions are answered by the test itself.
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
const BASE = process.env.BASE_URL ?? "http://localhost:3210";
const OUT = process.env.OUT ?? "qa/phase-2";
mkdirSync(OUT, { recursive: true });

const DESK = { viewport: { width: 1440, height: 900 }, colorScheme: "dark" };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: "light" };
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? "chrome" });
const results = [];
let sent = [];

async function open(path, opts = DESK, extra = {}) {
  const ctx = await browser.newContext({ ...opts, ...extra });
  await ctx.addInitScript(() => { try { localStorage.setItem("dd-cookie-consent", JSON.stringify({ statistics: false, marketing: false })); } catch {} });
  await ctx.route("**/*", (r) => {
    const q = r.request();
    if (!q.url().startsWith(BASE) && !q.url().startsWith("data:") && !q.url().startsWith("blob:")) return r.abort();
    if (q.method() === "POST") { sent.push({ url: q.url(), body: q.postData() ?? "" }); return r.fulfill({ status: 503, body: "{}" }); }
    return r.continue();
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  page.errs = [];
  page.on("pageerror", (e) => page.errs.push("pageerror " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED|503/.test(m.text())) page.errs.push(m.text().slice(0, 200)); });
  await page.goto(BASE + path, { waitUntil: "load" });
  await page.waitForTimeout(500);
  return page;
}
const check = (group) => (name, ok, detail = "") => { results.push({ group, name, ok: Boolean(ok), detail: String(detail ?? "") }); };
const title = (p) => p.locator(".stu-title").textContent();
const overflow = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const btn = (p, name, exact = false) => p.locator("main").getByRole("button", { name, exact });
const chip = async (p, q, name) => { await p.getByRole("group", { name: q }).locator("label.chip", { has: p.getByText(name, { exact: true }) }).click(); };
const focusOn = (p) => p.evaluate(() => { const e = document.activeElement; return e === document.body ? "BODY" : `${e.tagName}:${(e.getAttribute("aria-label") ?? e.textContent ?? "").trim().slice(0, 40)}`; });
const stored = (p) => p.evaluate(() => JSON.parse(sessionStorage.getItem("dd-studio") ?? "null"));
const card = (p, name) => p.locator("label.stu-card", { has: p.locator("b", { hasText: new RegExp(`^${name.replace(/[/&()]/g, "\\$&")}$`) }) });

async function toPlan(p, { type = "Salon", goal = "Increase bookings", offer = "Cuts and colour", name = "Bloom Studio", funding } = {}) {
  await btn(p, "Build My Marketing Experience").first().click();
  await card(p, type).click();
  await chip(p, /What matters most/, goal);
  await btn(p, "Continue").click();
  await p.getByLabel(/What do you sell or offer/).fill(offer);
  if (funding) await chip(p, /marketing budget/, funding);
  await p.getByText("Add more detail (optional)").click();
  await p.getByLabel(/What is your business called/).fill(name);
  await btn(p, "Show my preview").click();
}
const TITLES = { Business: "What kind of business is it?", Offer: "What do you offer?", Preview: "Here is where we would start.", "Next step": "You have the direction. We can take it from here." };
const go = (p, n) => p.locator(".stu-progress button", { hasText: n }).click();
const screen = (p) => p.locator(".stx-screen");
/** Walks the phone through its four screens. Returns what is wrong with any of them. */
async function walk(p) {
  const bad = [];
  for (let i = 0; i < 4; i++) {
    await p.waitForTimeout(420);
    const x = await p.evaluate(() => {
      const box = document.querySelector(".stx-screen"), r = box.getBoundingClientRect();
      const out = [...box.querySelectorAll("p, b, small, dd, dt, button, li, .sx-pic")].filter((e) => { const q = e.getBoundingClientRect(); return q.width && (q.right > r.right + 1 || q.left < r.left - 1 || q.bottom > r.bottom + 1 || q.top < r.top - 1); }).map((e) => `${e.className || e.tagName}: ${e.textContent.slice(0, 30)}`);
      const flat = [...box.querySelectorAll(".sx-pic")].filter((e) => e.getBoundingClientRect().height < 30 && !e.closest(".sx-face")).length;
      return { out, flat, text: box.textContent, next: box.querySelectorAll("[data-next]").length };
    });
    if (x.out.length) bad.push(`screen ${i + 1} cut off: ${x.out.slice(0, 3).join(" / ")}`);
    if (x.flat) bad.push(`screen ${i + 1}: photo squashed`);
    if (x.next !== 1) bad.push(`screen ${i + 1}: ${x.next} next buttons`);
    if (/undefined|NaN|\[object/.test(x.text)) bad.push(`screen ${i + 1}: ${x.text.slice(0, 80)}`);
    if (await p.locator(".stx-walk button").nth(i).getAttribute("aria-pressed") !== "true") bad.push(`screen ${i + 1}: list does not follow`);
    await screen(p).locator("[data-next]").click();
  }
  return bad;
}

/* ── Studio: full journey ── */
async function journey(kind, opts) {
  const ok = check(`Studio journey (${kind})`);
  const p = await open("/marketing-studio", opts, kind === "desktop" ? { recordVideo: { dir: OUT, size: { width: 1280, height: 800 } } } : {});
  const shot = (n) => p.screenshot({ path: `${OUT}/studio-${kind}-${n}.png`, animations: "disabled" });
  await shot("0-intro");
  await btn(p, "Build My Marketing Experience").first().click();
  ok("1 opens on the business step", (await title(p)) === TITLES.Business);
  ok("heading receives focus on a new step", (await focusOn(p)).startsWith("H1"), await focusOn(p));
  ok("later steps are locked before they are reached", await p.locator(".stu-progress button:disabled").count() === 4);
  await btn(p, "Continue").click();
  ok("1 error when nothing is chosen", await p.getByText("Choose the closest match to continue.").isVisible());
  await p.waitForFunction(() => document.activeElement?.type === "radio").catch(() => {});
  ok("1 focus goes to the first answer", (await p.evaluate(() => document.activeElement?.type)) === "radio");
  await shot("1-error");
  await card(p, "Salon").click();
  ok("1 error clears once answered", await p.getByText("Choose the closest match to continue.").count() === 0);
  ok("1 the usual goal is preselected", (await stored(p)).profile.goal === "bookings");
  await shot("1-business");
  await btn(p, "Continue").click(); await btn(p, "Show my preview").click();
  ok("2 error when the offer is empty", await p.getByText("Say what you sell or offer").isVisible());
  await p.waitForFunction(() => document.activeElement?.tagName === "INPUT").catch(() => {});
  ok("2 focus goes to the field with the error", await p.getByLabel(/What do you sell or offer/).evaluate((e) => e === document.activeElement));
  await p.getByLabel(/What do you sell or offer/).fill("Cuts, colour and lived in blondes");
  ok("2 error clears while typing", await p.getByText("Say what you sell or offer").count() === 0);
  const budget = await p.getByRole("group", { name: /marketing budget/ }).locator("label.chip").allTextContents();
  ok("2 five budget choices, none required", budget.length === 5 && (await stored(p)).profile.funding === "", budget.join(", "));
  ok("2 extra detail starts closed", !(await p.getByLabel(/What is your business called/).isVisible()));
  await shot("2-offer");
  await p.getByText("Add more detail (optional)").click();
  await p.getByLabel(/What is your business called/).fill("Bloom Studio");
  await p.locator(".stu-suggest button").first().click();
  await p.getByLabel(/Where are they/).fill("Austin");
  await shot("2-detail");
  await btn(p, "Show my preview").click();
  const plan = p.locator(".stu-plan");
  ok("3 preview uses the answers", ["Bloom Studio", "Austin", "Cuts, colour and lived in blondes"].every((t) => true) && (await plan.textContent()).includes("Bloom Studio") && (await plan.textContent()).includes("Austin") && (await plan.textContent()).includes("Cuts, colour and lived in blondes"));
  ok("3 one channel opens, the rest wait for the call", await plan.locator(".stu-lead-ch").count() === 1 && await plan.locator(".stu-held li").count() >= 1 && await plan.getByText("on your free call").count() === await plan.locator(".stu-held li").count());
  ok("3 booking button is there", await p.locator(".stu-controls .btn-call").isVisible());
  await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/studio-${kind}-3-preview.png`, fullPage: true, animations: "disabled" });
  await btn(p, "See how we would do it").click();
  ok("4 example opens", (await screen(p).count()) === 1);
  ok("4 heading receives focus", (await focusOn(p)).startsWith("H1"), await focusOn(p));
  await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/studio-${kind}-4-example.png`, fullPage: true, animations: "disabled" });
  const wrong = await walk(p); ok("4 the phone walks through all four screens", wrong.length === 0, wrong.join("; "));
  ok("4 focus follows the phone", await p.evaluate(() => document.activeElement?.hasAttribute("data-next")));
  const first = await screen(p).textContent(); await p.locator(".stx-set button").nth(1).click(); await p.waitForTimeout(100);
  ok("4 another version changes the screen", (await screen(p).textContent()) !== first);
  await btn(p, "What happens next").click();
  ok("5 last step", (await title(p)) === TITLES["Next step"]);
  ok("5 one main action: book a call", await p.locator(".stu .btn-call").count() === 1 && await p.locator('.stu a[href*="from=studio"]').count() === 1);
  await p.screenshot({ path: `${OUT}/studio-${kind}-5-next.png`, fullPage: true, animations: "disabled" });

  // Back through every step, then forward: nothing changes
  const before = JSON.stringify((await stored(p)).profile);
  for (let i = 0; i < 4; i++) await btn(p, "Back", true).click();
  ok("Back reaches the first step", (await title(p)) === TITLES.Business);
  await btn(p, "Continue").click(); await btn(p, "Show my preview").click(); await btn(p, "See how we would do it").click(); await btn(p, "What happens next").click();
  ok("answers unchanged after back and forward", JSON.stringify((await stored(p)).profile) === before);
  let o = 0; for (const n of ["Business", "Offer", "Preview", "Example", "Next step"]) { await go(p, n); o = Math.max(o, await overflow(p)); }
  ok("no sideways scrolling on any step", o <= 0, o);

  // Restart
  await btn(p, "Restart", true).first().click();
  await btn(p, "Keep them").click();
  ok("Restart can be cancelled", (await title(p)) === TITLES["Next step"]);
  ok("focus is kept after cancelling Restart", (await focusOn(p)) !== "BODY", await focusOn(p));
  await btn(p, "Restart", true).first().click();
  await p.keyboard.press("Escape");
  await p.waitForTimeout(100);
  ok("Escape cancels Restart", await btn(p, "Yes, clear").count() === 0);
  if (await btn(p, "Yes, clear").count() === 0) await btn(p, "Restart", true).first().click();
  await btn(p, "Yes, clear").click();
  ok("Restart clears every answer", (await stored(p)) === null && await btn(p, "Build My Marketing Experience").first().isVisible());
  ok("focus is kept after clearing", (await focusOn(p)) !== "BODY", await focusOn(p));
  ok("no console errors", p.errs.length === 0, p.errs.join(" | "));
  const v = p.video(); await p.context().close(); if (v) await v.saveAs(`${OUT}/studio-journey.webm`).then(() => v.delete());
}

/* ── Studio: every business type ── */
const GROUPS = ["Local business", "Ecommerce", "Digital business", "Community or creator"];
async function types(from, to) {
  const ok = check("Studio: business types");
  const p = await open("/marketing-studio");
  await btn(p, "Build My Marketing Experience").first().click();
  const all = [];
  for (const g of GROUPS) { await btn(p, g, true).click(); for (const n of await p.locator(".stu-card b").allTextContents()) all.push([g, n]); }
  await btn(p, "Something else", true).click();
  const models = await p.getByRole("group", { name: /How do people buy/ }).locator("label.chip").allTextContents();
  for (const m of models) all.push(["Something else", m.trim()]);
  if (from === 0) ok("27 listed types and 7 custom ones are offered", all.length === 34, all.length);
  for (const [g, n] of all.slice(from, to)) {
    try {
      await btn(p, "Restart", true).first().click(); await btn(p, "Yes, clear").click();
      await btn(p, "Build My Marketing Experience").first().click();
      await btn(p, g, true).click();
      if (g === "Something else") { await p.getByLabel("Describe your business").fill("Dog grooming van"); await chip(p, /How do people buy/, n); }
      else await card(p, n).click();
      const goals = await p.getByRole("group", { name: /What matters most/ }).locator("label.chip").count();
      await btn(p, "Continue").click();
      await p.getByLabel(/What do you sell or offer/).fill("Something good for people who need it, made with care");
      const seen = [], bad = [];
      for (const money of ["Paid advertising budget", "No paid advertising currently"]) {
        await chip(p, /marketing budget/, money);
        await btn(p, "Show my preview").click();
        const plan = await p.locator(".stu-plan").textContent();
        await btn(p, "See how we would do it").click();
        for (let i = 0; i < await p.locator(".stx-set button").count(); i++) { await p.locator(".stx-set button").nth(i).click(); if (/undefined/.test(await screen(p).textContent())) bad.push("undefined"); }
        await p.locator(".stx-walk button").first().click();
        const start = await screen(p).textContent();
        bad.push(...await walk(p));
        await p.locator(".stx-left").screenshot({ path: `${OUT}/type-${n.replace(/\W+/g, "-").toLowerCase()}-${money.startsWith("No") ? "unpaid" : "paid"}.png` });
        const broken = await p.evaluate(() => [...document.querySelectorAll(".stx img")].filter((i) => i.complete && !i.naturalWidth).length);
        if (broken) bad.push(`${broken} missing photos`);
        if (/undefined|NaN|\[object/.test(plan)) bad.push("preview text");
        if (money.startsWith("No") && /advertising|Retargeting|Sponsored|\bad\b/i.test(plan + start)) bad.push("paid wording without a paid budget");
        seen.push((plan.match(/Start here(.*?)See how/) ?? [])[1]?.slice(0, 26));
        await go(p, "Offer");
      }
      ok(`${n}: reaches its campaign`, goals === 4 && bad.length === 0, `${goals} goals; ${seen.join(" / ")}; ${bad.join("; ")}`);
    } catch (e) { ok(`${n}: reaches its campaign`, false, e.message.slice(0, 200)); await p.goto(BASE + "/marketing-studio"); await p.waitForTimeout(400); }
  }
  ok("no console errors", p.errs.length === 0, p.errs.join(" | "));
  await p.context().close();
}

/* ── Studio: channel advice follows the answers ── */
async function advice() {
  const ok = check("Studio: channel advice");
  const p = await open("/marketing-studio");
  await toPlan(p);
  const names = async () => { await go(p, "Preview"); return [await p.locator(".stu-lead-ch h3").textContent(), ...await p.locator(".stu-held b").allTextContents()]; };
  const money = async (x) => { await go(p, "Offer"); await chip(p, /marketing budget/, x); return names(); };
  const paid = (l) => l.filter((x) => /advertising|Retargeting/.test(x)).length;
  const none = await money("No paid advertising currently"), organic = await money("Organic marketing budget"), big = await money("Paid advertising budget"), unsure = await money("Not sure yet");
  ok("no ad budget leaves paid channels out", paid(none) === 0 && paid(organic) === 0, `${none} | ${organic}`);
  ok("an ad budget brings them in", paid(big) >= 1 && paid(big) <= 2 && paid(unsure) <= 1, `${big} | ${unsure}`);
  await go(p, "Business"); await chip(p, /What matters most/, "Encourage repeat customers").catch(async () => p.getByRole("group", { name: /What matters most/ }).locator("label.chip").nth(2).click());
  const keep = await names();
  ok("changing the goal changes the channels", String(keep) !== String(unsure), `${unsure} | ${keep}`);
  await p.context().close();
}

/* ── Keyboard only ── */
/** Presses Tab until the focused control matches, checking that every stop shows a focus indicator. */
async function tabTo(p, match, bad, max = 90, key = "Tab") {
  for (let i = 0; i < max; i++) {
    await p.keyboard.press(key);
    const f = await p.evaluate(() => {
      const e = document.activeElement; if (!e || e === document.body) return null;
      const seen = [e, e.nextElementSibling, e.parentElement, e.closest("label")].filter(Boolean);
      const ring = seen.some((x) => { const c = getComputedStyle(x); return (c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0) || (c.boxShadow !== "none" && x === e); });
      const label = e.closest("label")?.textContent ?? (e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`)?.textContent) ?? "";
      return { text: (e.getAttribute("aria-label") ?? "") + "|" + label + "|" + (e.textContent ?? ""), tag: e.tagName, ring, area: !!e.closest(".stu, .md, .stu-hero") };
    });
    if (f?.area && !f.ring) bad.add(`${f.tag} ${f.text.slice(0, 50)}`);
    if (f && match.test(f.text)) return true;
  }
  throw Error(`Tab never reached ${match}`);
}
async function keyboardStudio() {
  const ok = check("Keyboard only: Studio");
  const p = await open("/marketing-studio");
  const bad = new Set(); const to = (m, n) => tabTo(p, m, bad, n); const k = (x) => p.keyboard.press(x);
  try {
    await to(/Build My Marketing/); await k("Enter"); await p.waitForTimeout(150);
    ok("Enter starts the Studio", (await title(p)) === "What kind of business is it?");
    await to(/Ecommerce/); await k("Space");
    ok("Space switches the category", await btn(p, "Ecommerce", true).getAttribute("aria-pressed") === "true");
    await to(/Clothing/); await k("Space");
    ok("Space chooses a business", Boolean((await stored(p)).profile.business), (await stored(p)).profile.business);
    const first = (await stored(p)).profile.business; await k("ArrowDown");
    ok("arrow keys move between businesses", (await stored(p)).profile.business !== first);
    await k("Enter"); await p.waitForTimeout(150);
    ok("Enter submits the step", (await title(p)) === TITLES.Offer);
    await to(/What do you sell/); await p.keyboard.type("Linen shirts"); await to(/Add more detail/); await k("Enter"); await to(/What is your business called/); await p.keyboard.type("Loom");
    await to(/Show my preview/); await k("Space"); await p.waitForTimeout(150);
    ok("preview reached without a mouse", (await title(p)) === TITLES.Preview, await title(p));
    await to(/See how we would do it/); await k("Enter"); await p.waitForTimeout(500);
    ok("example reached without a mouse", await screen(p).count() === 1);
    await to(/Shop now|Visit|Linen|Jacket/i); await k("Enter"); await p.waitForTimeout(500);
    ok("focus stays in the phone", await p.evaluate(() => Boolean(document.activeElement?.closest(".stx-screen"))));
    await to(/What happens next/); await k("Enter"); await p.waitForTimeout(200);
    await to(/Prefer to write/, 120);
    ok("Tab reaches the last link: no trap", true);
    await tabTo(p, /Restart/, bad, 120, "Shift+Tab");
    ok("Shift+Tab goes back out", true);
  } catch (e) { ok("keyboard journey", false, e.message.slice(0, 200)); }
  ok("every stop shows a focus indicator", bad.size === 0, [...bad].join("; "));
  await p.context().close();
}
async function keyboardAds() {
  const ok = check("Keyboard only: ads demo");
  const p = await open("/services/paid-advertising");
  const bad = new Set(); const to = (m, n) => tabTo(p, m, bad, n); const k = (x) => p.keyboard.press(x);
  try {
    const stays = async (n) => ok(`focus stays in the demo ${n}`, (await focusOn(p)) !== "BODY", await focusOn(p));
    await p.locator("#demo .ax-steps button").first().focus();
    await to(/TikTok/); await k("Space"); await to(/See the two ads/); await k("Enter"); await p.waitForTimeout(200); await stays("on the next step");
    await to(/The jacket/); await k("Space"); await to(/Launch both ads/); await k("Enter"); await p.waitForTimeout(200);
    await to(/Focus the audience/); await k("Space"); await p.getByRole("button", { name: "See which ad won" }).waitFor({ timeout: 15000 }); await stays("when the week ends");
    await to(/Run it again/); await k("Enter"); await p.waitForTimeout(200); await stays("when a new week starts");
    await p.getByRole("button", { name: "See which ad won" }).waitFor({ timeout: 15000 }); await to(/See which ad won/); await k("Enter"); await p.waitForTimeout(200);
    await to(/Move the budget/); await k("Enter"); await p.waitForTimeout(200); await stays("at the end");
    ok("demo finished without a mouse", await p.getByText("Now the budget works harder").isVisible());
    await p.locator("#demo .ax-restart").focus(); await k("Enter"); await p.waitForTimeout(200); await stays("after Restart");
  } catch (e) { ok("keyboard journey", false, e.message.slice(0, 200)); }
  ok("every stop shows a focus indicator", bad.size === 0, [...bad].join("; "));
  await p.context().close();
}
async function overlays() {
  const ok = check("Escape and overlays");
  const p = await open("/marketing-studio");
  const m = p.locator("header").getByRole("button", { name: /Services/ }).first();
  await m.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(400);
  const opened = await m.getAttribute("aria-expanded");
  ok("Services menu links to the Studio", await p.getByRole("link", { name: /Try the Marketing Studio/ }).first().isVisible());
  await p.keyboard.press("Escape"); await p.waitForTimeout(400);
  ok("Escape closes the Services menu", opened === "true" && await m.getAttribute("aria-expanded") === "false");
  await p.context().close();
  const q = await open("/marketing-studio", PHONE);
  await q.getByRole("button", { name: /menu/i }).first().click(); await q.waitForTimeout(600);
  const menu = q.getByRole("dialog", { name: /menu|navigation/i }); const dialog = await menu.count();
  await q.screenshot({ path: `${OUT}/phone-menu.png` });
  await q.keyboard.press("Escape"); await q.waitForTimeout(600);
  ok("Escape closes the phone menu", dialog > 0 && await menu.filter({ visible: true }).count() === 0, dialog);
  await q.context().close();
}

/* ── Saving, refresh and awkward input ── */
async function persistence() {
  const ok = check("Studio: saving and errors");
  const p = await open("/marketing-studio");
  await toPlan(p); await btn(p, "See how we would do it").click(); await btn(p, "What happens next").click();
  const names = ["Business", "Offer", "Preview", "Example", "Next step"];
  const profile = JSON.stringify((await stored(p)).profile);
  let same = 0;
  for (const n of names) { await p.locator(".stu-progress button", { hasText: n }).click(); const t = await title(p); await p.reload(); await p.waitForTimeout(300); if ((await title(p)) === t && JSON.stringify((await stored(p)).profile) === profile) same++; }
  ok("refresh keeps the step and answers on every step", same === names.length, `${same} of ${names.length}`);
  await go(p, "Preview"); await p.locator("header a[href='/work']").first().click(); await p.waitForURL("**/work");
  await p.goBack(); await p.waitForTimeout(600);
  ok("browser Back from another page returns to the same step", (await title(p).catch(() => "")) === TITLES.Preview);
  await p.goForward(); await p.waitForTimeout(500); await p.goBack(); await p.waitForTimeout(600);
  ok("browser Forward and Back again keeps it", (await title(p).catch(() => "")) === TITLES.Preview);
  const keys = await p.evaluate(() => ({ session: Object.keys(sessionStorage), local: Object.keys(localStorage), cookies: document.cookie }));
  const where = await p.evaluate(() => Object.entries({ ...localStorage }).filter(([, v]) => v.includes("Bloom")).map(([k]) => k));
  ok("answers are only in this tab's sessionStorage", where.length === 0 && !keys.cookies.includes("Bloom") && keys.session.includes("dd-studio"), JSON.stringify(keys));
  const other = await p.context().newPage(); await other.goto(BASE + "/marketing-studio"); await other.waitForTimeout(400);
  ok("a new tab starts empty", (await stored(other)) === null); await other.close();
  for (const [n, v] of [["broken text", "{oops"], ["wrong step", '{"started":true,"step":"nope","profile":{}}'], ["missing answers", '{"started":true,"step":"plan","reached":7,"profile":{}}'], ["wrong value types", '{"started":true,"step":"goals","reached":3,"profile":{"business":"gone","goals":null,"name":5}}'], ["the earlier version", '{"started":true,"step":"budget","reached":8,"profile":{"business":"salon","goals":["bookings"],"primary":"bookings","offer":"Cuts","budget":2,"channels":["seo"]}}']]) {
    p.errs.length = 0;
    await p.evaluate((x) => sessionStorage.setItem("dd-studio", x), v); await p.reload(); await p.waitForTimeout(400);
    const body = (await p.locator("main").innerText()).trim();
    ok(`saved data that is damaged (${n}) still gives a usable page`, body.length > 80 && !p.errs.some((e) => e.startsWith("pageerror")) && !/went wrong/i.test(body) && (await btn(p, /Continue|Build My|Skip/).count()) > 0, `${body.slice(0, 80).replace(/\n/g, " ")} ${p.errs.join("|").slice(0, 160)}`);
  }
  await p.evaluate(() => sessionStorage.clear()); await p.reload(); await p.waitForTimeout(400);
  await btn(p, "Build My Marketing Experience").first().click(); await card(p, "Salon").click();
  await btn(p, "Continue").evaluate((b) => { for (let i = 0; i < 8; i++) b.click(); }); await p.waitForTimeout(200);
  ok("rapid clicks on Continue do not skip a required step", (await title(p)) === TITLES.Offer, await title(p));
  await p.getByLabel(/What do you sell or offer/).fill("   ");
  await btn(p, "Show my preview").click();
  ok("spaces do not count as an offer", await p.getByText("Say what you sell or offer").isVisible());
  await p.getByLabel(/What do you sell or offer/).fill("<b>x</b> \"quoted\" & 日本語 😀 " + "a".repeat(200));
  ok("long text is held to its limit", (await p.getByLabel(/What do you sell or offer/).inputValue()).length <= 90);
  await btn(p, "Show my preview").click();
  ok("markup is shown as text", (await p.locator(".stu-ad-body").textContent()).startsWith("<b>x</b>"));
  const o = await overflow(p); ok("long text does not break the layout", o <= 0, o);
  // A number question, on a shop
  await p.locator(".stu-progress button", { hasText: "Business" }).click(); await btn(p, "Ecommerce", true).click(); await p.locator(".stu-card").first().click();
  await p.locator(".stu-progress button", { hasText: "Offer" }).click(); await p.getByText("Add more detail (optional)").click();
  const price = p.locator('.stu input[inputmode="decimal"]');
  if (await price.count()) {
    await price.first().fill("-5 pounds"); await btn(p, "Show my preview").click();
    ok("a wrong number is refused", await p.getByText("Enter a number, like 45.").isVisible());
    await price.first().fill("1,250"); ok("a corrected number is accepted", await p.getByText("Enter a number, like 45.").count() === 0);
  } else ok("a wrong number is refused", false, "no number field found");
  await p.context().close();
}

/* ── Contact form hand-off (all submissions mocked) ── */
async function contact() {
  const ok = check("Contact form (mocked submissions)");
  const p = await open("/marketing-studio");
  await toPlan(p); await btn(p, "See how we would do it").click(); await btn(p, "What happens next").click();
  const wanted = [new URL(await p.locator('a[href*="from=studio"]').getAttribute("href"), BASE).searchParams.get("service")];
  await p.locator('a[href*="from=studio"]').click(); await p.waitForURL("**/contact**"); await p.waitForTimeout(700);
  const msg = p.locator('textarea[name="message"]'), form = p.locator("#enquiry");
  ok("nothing is added until the visitor asks", (await msg.inputValue()) === "");
  await msg.fill("My own note first.");
  const extra = form.getByRole("group", { name: /Which services do you need/ }).locator("label.chip:has(input:not(:checked))").last();
  const extraName = (await extra.textContent()).trim(); await extra.click(); await p.waitForTimeout(100);
  const mine = (await form.locator('input[name="service"]').inputValue()).split(",");
  ok("test setup: a second service is ticked", mine.length === 2, `${extraName}: ${mine}`);
  await btn(p, "Add my plan").click(); await p.waitForTimeout(500);
  const text = await msg.inputValue();
  const lines = ["Business: Bloom Studio, Salon", "What we offer: Cuts and colour", "Main goal: Increase bookings", "Channels: "];
  ok("plan details arrive in full", lines.every((l) => text.includes(l)), text);
  ok("the visitor's own words are kept", text.startsWith("My own note first."));
  ok("business name is filled in", (await form.locator('input[name="company"]').inputValue()) === "Bloom Studio");
  const services = (await form.locator('input[name="service"]').inputValue()).split(",");
  ok("suggested services are ticked", wanted.every((s) => services.includes(s)), services.join(", "));
  ok("services the visitor had ticked are kept", mine.every((s) => services.includes(s)), `had ${mine}; now ${services}`);
  ok("focus is kept after adding the plan", (await focusOn(p)) !== "BODY", await focusOn(p));
  await form.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${OUT}/contact-plan-added.png`, fullPage: true, animations: "disabled" });
  ok("no send warning before trying to send", await p.getByText(/then send your enquiry again/).count() === 0);
  sent = sent.filter((s) => !/forms|enquiry/.test(s.url));
  await btn(p, /Submit Project Enquiry/).click(); await p.waitForTimeout(200);
  ok("send warning shows after trying to send", await p.getByText(/then send your enquiry again/).isVisible());
  ok("missing required fields stop the form", await p.getByText("Enter your full name.").isVisible() && !sent.some((s) => /forms|enquiry/.test(s.url)));
  await msg.press("End"); await msg.fill(text + "\nEdited by me");
  await form.locator('input[name="name"]').fill("Test Person"); await form.locator('input[name="email"]').fill("nope");
  await btn(p, /Submit Project Enquiry/).click();
  ok("a wrong email is refused", await p.getByText("Enter a valid email address").isVisible());
  await form.locator('input[name="email"]').fill("test@example.com");
  await form.locator("label.chip", { hasText: "Flexible" }).click(); await form.locator('label.chip:has(input[name="contactPref"][value="Email"])').click();
  await form.locator('input[name="consent"]').evaluate((e) => e.click());
  await btn(p, /Submit Project Enquiry/).click(); await p.waitForTimeout(700);
  const tried = sent.filter((s) => /forms|enquiry/.test(s.url));
  ok("a failed submission is not called a success", await p.getByText("Your enquiry has been received.").count() === 0 && await p.getByText(/couldn’t send your enquiry/).isVisible(), `${tried.length} mocked requests`);
  ok("details stay in the form after a failure", (await msg.inputValue()).endsWith("Edited by me"));
  const body = tried.at(-1)?.body ?? "";
  ok("the submission carries the edited plan, name and services", ["Bloom Studio", "Edited by me", "Main goal: Increase bookings", wanted[0], "test@example.com"].every((x) => body.includes(x)));
  await p.context().route(/__forms\.html|api\/enquiry/, (r) => r.request().method() === "POST" ? r.abort() : r.continue());
  await btn(p, /Submit Project Enquiry/).click(); await p.waitForTimeout(500);
  ok("a lost connection is explained", await p.getByText(/couldn’t reach our server/).isVisible());
  let posts = 0;
  await p.context().route(/__forms\.html/, async (r) => { posts++; await new Promise((x) => setTimeout(x, 400)); return r.fulfill({ status: 200, body: "ok" }); });
  await btn(p, /Submit Project Enquiry/).click({ clickCount: 3 }); await p.waitForTimeout(900);
  ok("success shows only after the server confirms", await p.getByText("Your enquiry has been received.").isVisible());
  ok("rapid clicks send one enquiry", posts === 1, posts);
  await p.context().close();
  const q = await open("/contact?from=studio", PHONE);
  await btn(q, "Add my plan").click(); await q.waitForTimeout(500);
  ok("without a saved plan it says so", await q.getByText(/could not find a plan/).isVisible());
  const o = await overflow(q); ok("contact page fits a phone", o <= 0, o); await q.context().close();
  const n = await open("/contact"); ok("normal enquiries do not show the plan option", await btn(n, "Add my plan").count() === 0); await n.context().close();
}

/* ── Paid advertising demo ── */
const demoOf = (p) => { const d = p.locator("#demo"); return { d, b: (n, exact = false) => d.getByRole("button", { name: n, exact }), sw: (n) => d.getByRole("switch", { name: n }), stat: async (n) => Number((await d.locator(".ax-stats > div", { has: p.locator("dt", { hasText: n }) }).locator("dd").textContent()).replace(/[$,]/g, "")) }; };
const nextAd = (b) => b("See the two ads").click();
async function ads(platform, kind, opts) {
  const ok = check(`Ads demo: ${platform} (${kind})`);
  const p = await open("/services/paid-advertising#demo", opts); const { d, b, sw, stat } = demoOf(p);
  const shot = async (n) => { await d.locator(".ax").screenshot({ path: `${OUT}/ads-${platform.toLowerCase()}-${kind}-${n}.png`, style: "header, .skip-link { visibility: hidden !important }" }); };
  await d.scrollIntoViewIfNeeded();
  ok("demo and sample notices are shown", await d.getByText("This is a demo, so you can feel how marketing works.").isVisible() && await d.getByText(/Sample brands and numbers/).isVisible());
  ok("later steps are locked at the start", await d.locator(".ax-steps button:disabled").count() === 3);
  ok("the team's work is listed", await d.locator(".ax-side li").count() === 8 && await d.locator(".ax-side .is-now").count() === 2);
  await b("Local gym").click(); await b(platform).click(); await shot("plan"); await nextAd(b);
  ok("two ads for the chosen business, marked Sponsored", await d.locator(".ax-ad").count() === 2 && await d.getByText("Ironwell").count() === 2 && await d.getByText("Sponsored").count() === 2);
  ok("an ad must be picked first", await b("Pick an ad to continue").isDisabled());
  await b(/Your first session is on us/).click(); await shot("create"); await b("Launch both ads").click();
  await p.waitForTimeout(3600); await shot("live"); const early = await stat("People reached");
  ok("results grow while the week runs", early > 0 && await b("Collecting results").isDisabled(), early);
  await b("See which ad won").waitFor({ timeout: 15000 });
  const plain = await stat("Bookings"), spend = await stat("Spent");
  ok("a week costs seven days of budget", spend === 420, spend);
  await b("Run it again with both on").click(); ok("a new week starts at zero", await stat("Spent") < 420 && await sw("Focus the audience").getAttribute("aria-checked") === "true");
  await b("See which ad won").waitFor({ timeout: 15000 });
  const better = await stat("Bookings"); ok("better targeting and reminders bring more results for the same money", better > plain && await stat("Spent") === 420, `${plain} → ${better}`);
  await b("See which ad won").click(); ok("a right guess is recognised", await d.getByText("You called it. Ad B won.").isVisible()); await shot("winner");
  await b("Move the budget to Ad B").click(); const end = await d.locator(".ax-stage").textContent(); const [, from, to] = end.match(/goes from (\d+) to about (\d+)/) ?? [];
  ok("moving the budget improves results, marked as a sample", Number(from) === better && Number(to) > better && /sample campaign/.test(end), `${from} → ${to}`);
  ok("all eight services are done and the next step is offered", await d.locator(".ax-side .is-past").count() === 8 && (await d.getByRole("link", { name: "Launch My Campaign" }).getAttribute("href")) === "/contact?service=paid-advertising");
  await p.waitForTimeout(1300); await shot("done");
  const o = await overflow(p); ok("no sideways scrolling", o <= 0, o);
  await b("Restart").click(); ok("Restart returns to the start", await d.getByText("What are we advertising?").isVisible() && await d.locator(".ax-steps button:disabled").count() === 3);
  ok("no console errors", p.errs.length === 0, p.errs.join(" | ")); await p.context().close();
}
async function adsEdges() {
  const ok = check("Ads demo: awkward paths");
  const p = await open("/services/paid-advertising#demo"); const { d, b, sw, stat } = demoOf(p);
  await nextAd(b); await b(/Quality clothing for everyone/).click(); await b("Launch both ads").click(); await p.waitForTimeout(3300);
  await d.locator(".ax-steps button", { hasText: "Create" }).click(); await b(/The jacket/).click();
  ok("a new pick clears the old results", await d.locator(".ax-steps button:disabled").count() === 2);
  await b(/Quality clothing for everyone/).click(); await b("Launch both ads").click(); ok("the week starts from zero", await stat("Spent") === 0);
  await b("See which ad won").waitFor({ timeout: 15000 }); await sw("Bring visitors back").click(); ok("changing a setting after the week starts a new one", await stat("Spent") < 420);
  await b("See which ad won").waitFor({ timeout: 15000 }); await b("See which ad won").click();
  ok("a wrong guess is explained", await d.getByText("Ad A won this one.").isVisible() && await d.getByText(/It shows the jacket being worn/).isVisible());
  await d.locator(".ax-steps button", { hasText: "Plan" }).click(); await b("Café").click(); ok("a new business locks the later steps", await d.locator(".ax-steps button:disabled").count() === 3);
  ok("no console errors", p.errs.length === 0, p.errs.join(" | ")); await p.context().close();
}

/* ── Reduced motion (browser setting emulated) ── */
async function reduced() {
  const ok = check("Reduced motion (emulated)");
  const p = await open("/services/paid-advertising#demo", DESK, { reducedMotion: "reduce" }); const { d, b } = demoOf(p);
  const moving = () => p.evaluate((s) => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.target?.closest?.(s) && (a.effect.getComputedTiming().duration > 50)).length, ".ax, .stu, .stu-hero");
  await nextAd(b); await b(/The jacket/).click(); await b("Launch both ads").click(); await p.waitForTimeout(600);
  const n = await moving(); ok("nothing in the ads demo moves", n === 0, n);
  const pic = () => p.evaluate(() => document.querySelector(".ax-canvas").toDataURL()); const one = await pic(); await p.waitForTimeout(400); ok("the live map is a still picture", one === await pic() && one.length > 5000);
  await b("See which ad won").click(); await b("Move the budget to Ad A").click();
  ok("demo can be finished", await d.getByText("Now the budget works harder").isVisible()); await p.context().close();
  const s = await open("/marketing-studio", PHONE, { reducedMotion: "reduce" });
  await toPlan(s); ok("Studio can be finished", (await title(s)) === TITLES.Preview);
  await btn(s, "See how we would do it").click(); await s.waitForTimeout(500);
  ok("nothing keeps moving in the Studio", (await s.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.target?.closest?.(".stu") && a.effect.getComputedTiming().iterations === Infinity).length)) === 0);
  await s.context().close();
}

/* ── Automated accessibility rules (axe-core) ── */
async function axe(k, o) {
  const ok = check("Accessibility rules (axe)");
  const src = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
  const run = async (p, where, scope) => {
    await p.waitForTimeout(900); await p.evaluate(src);
    const v = await p.evaluate((s) => window.axe.run(s, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] }).then((r) => r.violations.map((x) => `${x.id} (${x.impact}) ×${x.nodes.length}: ${x.nodes[0].html.slice(0, 110)} ${x.nodes[0].any[0]?.message?.slice(0, 120) ?? ""}`)), scope);
    ok(where, v.length === 0, v.join("\n"));
  };
  {
    const p = await open("/marketing-studio", o); await run(p, `Studio intro, ${k}`, "main");
    await btn(p, "Build My Marketing Experience").first().click(); await btn(p, "Continue").click(); await run(p, `Business step with an error, ${k}`, "main");
    await btn(p, "Back", true).click(); await toPlan(p);
    await btn(p, "See how we would do it").click(); await btn(p, "What happens next").click();
    for (const n of ["Offer", "Preview", "Next step", "Example"]) { await go(p, n); await run(p, `${n}, ${k}`, "main"); }
    for (const i of [1, 2, 3]) { await p.locator(".stx-walk button").nth(i).click(); await run(p, `Example screen ${i + 1}, ${k}`, "main"); }
    await p.context().close();
    const a = await open("/services/paid-advertising#demo", o); const { b } = demoOf(a);
    for (const pl of ["Google", "TikTok", "Meta"]) { await b(pl).click(); await run(a, `Plan, ${pl}, ${k}`, "#demo"); await nextAd(b); await b(/The jacket/).click(); await run(a, `${pl} ads, ${k}`, "#demo"); if (pl !== "Meta") await a.locator("#demo .ax-steps button", { hasText: "Plan" }).click(); }
    await b("Launch both ads").click(); await run(a, `Live campaign, ${k}`, "#demo"); await b("See which ad won").waitFor({ timeout: 15000 }); await b("See which ad won").click(); await run(a, `Winner, ${k}`, "#demo"); await b("Move the budget to Ad A").click(); await run(a, `Finished, ${k}`, "#demo");
    await a.context().close();
  }
}

/* ── The four earlier demos share their frame with the new one ── */
async function older(slug) {
  const ok = check("Earlier demos");
  const list = await (await fetch(BASE + "/sitemap.xml")).text();
  const path = [...list.matchAll(/<loc>[^<]*(\/work\/[^<]+)<\/loc>/g)].map((m) => m[1]).find((x) => x.includes(slug.split("-")[0]));
  const p = await open(path); const md = p.locator(".md").first(); await md.scrollIntoViewIfNeeded(); await md.waitFor();
  const steps = await md.locator(".md-step").count();
  let moves = 0;
  for (; moves < 60 && await md.locator(".md-step:disabled").count(); moves++) {
    for (const f of await md.locator(".md-screen input:visible, .md-screen textarea:visible").all()) { const t = await f.getAttribute("type"); if (t === "checkbox" || t === "radio") await f.check({ force: true }).catch(() => {}); else if (!(await f.inputValue())) await f.fill(t === "email" ? "sam@example.com" : t === "date" ? "2027-02-01" : "Sam").catch(() => {}); }
    const go = md.locator(".md-screen button:enabled:visible").filter({ hasNotText: /^$/ }); const n = await go.count();
    if (n) await go.nth((moves * 7 + n - 1) % n).click().catch(() => {});
    await p.waitForTimeout(450);
  }
  ok(`${path}: moves forward and shows no errors`, await md.locator(".md-step:disabled").count() < steps - 1 && p.errs.length === 0, `${steps - await md.locator(".md-step:disabled").count()} of ${steps} steps reached; ${p.errs.join("|")}`);
  await md.locator(".md-restart").click(); await p.waitForTimeout(200);
  ok(`${path}: Restart works and keeps focus`, await md.locator(".md-step:disabled").count() === steps - 1 && /Restart/.test(await focusOn(p)), await focusOn(p));
  await p.context().close();
}

/* ── Request Proposal tab on phones ── */
async function proposal() {
  const ok = check("Request Proposal and privacy");
  const p = await open("/marketing-studio", PHONE); const tab = p.locator(".pr-tab");
  const right = async () => { await p.waitForTimeout(500); const b = await tab.boundingBox(); return b.y >= PHONE.viewport.height ? 0 : b.x + b.width; }; // 0 = off the bottom edge
  ok("tab shows when the page opens", (await right()) > 100);
  await p.evaluate(() => window.scrollTo(0, 700)); ok("tab is off the text while scrolling down", (await right()) <= 0);
  await p.screenshot({ path: `${OUT}/phone-proposal-away.png` });
  await p.evaluate(() => window.scrollTo(0, 500)); ok("tab returns when scrolling up", (await right()) > 100);
  await tab.click(); await p.waitForTimeout(600); ok("form still opens", await p.locator("#proposal-panel").isVisible());
  await p.keyboard.press("Escape"); await p.waitForTimeout(900); ok("Escape closes the form", !(await p.locator("#proposal-panel").isVisible()));
  await p.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 1000); }); await p.waitForTimeout(400);
  for (let i = 0; i < 120 && !(await tab.evaluate((e) => e === document.activeElement)); i++) await p.keyboard.press("Shift+Tab");
  ok("keyboard focus brings it back", (await right()) > 100); await p.context().close();
  const d = await open("/marketing-studio"); await d.evaluate(() => window.scrollTo(0, 700)); await d.waitForTimeout(500);
  { const b = await d.locator(".pr-tab").boundingBox(); ok("desktop: at least the icon stays on screen", b.x + b.width >= 30 && b.y < 900); }
  await d.goto(BASE + "/privacy"); ok("privacy page explains Studio answers", await d.getByText(/They are not sent to us unless you add them to an enquiry and submit it/).isVisible() && await d.getByText(/December 29, 2026/).first().isVisible());
  await d.context().close();
}

/* ── Every page still loads ── */
async function pages(part, of) {
  const ok = check("Other pages");
  const xml = await (await fetch(BASE + "/sitemap.xml")).text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).filter((_, i) => i % of === part);
  const p = await open("/", PHONE); const bad = [];
  for (const x of paths) { p.errs.length = 0; const r = await p.goto(BASE + x, { waitUntil: "load" }); await p.waitForTimeout(350); const o = await overflow(p); const h = await p.locator("h1").count(); if (r.status() !== 200 || o > 0 || h !== 1 || p.errs.length) bad.push(`${x}: ${r.status()} overflow ${o} h1 ${h} ${p.errs.join("|").slice(0, 120)}`); }
  ok(`${paths.length} sitemap pages load on a phone: one heading, no sideways scrolling, no errors (part ${part + 1})`, bad.length === 0, bad.join("\n"));
  await p.context().close();
}

const groups = {
  journey: [() => journey("desktop", DESK), () => journey("phone", PHONE)],
  types: [...[0, 6, 12, 18, 24, 30].map((i) => () => types(i, i + 6))],
  studio: [advice, persistence, contact],
  keyboard: [keyboardStudio, keyboardAds, overlays],
  ads: ["Google", "Meta", "TikTok", "Snapchat"].flatMap((x) => [() => ads(x, "desktop", DESK), () => ads(x, "phone", PHONE)]).concat(adsEdges),
  motion: [reduced],
  axe: [["dark desktop", DESK], ["light phone", PHONE]].map((x) => () => axe(...x)),
  demos: ["nexora", "aurelle", "vortex-hub", "stratford"].map((x) => () => older(x)),
  proposal: [proposal],
  pages: [0, 1, 2].map((i) => () => pages(i, 3)),
};
const pick = process.argv.slice(2);
const jobs = Object.entries(groups).filter(([k]) => !pick.length || pick.includes(k)).flatMap(([k, l]) => l.map((f, i) => [`${k}#${i + 1}`, f])).filter(([n]) => !process.env.ONLY || process.env.ONLY.split(",").includes(n));
// Four at a time keeps memory modest.
await Promise.all([0, 1, 2, 3].slice(0, Number(process.env.WORKERS ?? 4)).map(async () => { for (let j; (j = jobs.shift()); ) await j[1]().catch((e) => check(j[0])("test ran to the end", false, e.message.split("\n").slice(0, 4).join(" ").slice(0, 300))); }));
await browser.close();
const failed = results.filter((r) => !r.ok);
writeFileSync(`${OUT}/results-${pick.join("-") || "all"}.json`, JSON.stringify(results, null, 1));
console.log(`${results.length - failed.length} of ${results.length} checks passed`);
for (const f of failed) console.log(`FAIL [${f.group}] ${f.name}\n     ${f.detail.slice(0, 700).replace(/\n/g, "\n     ")}`);
process.exitCode = failed.length ? 1 : 0;
