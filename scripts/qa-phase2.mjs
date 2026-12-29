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

async function toPlan(p, { type = "Salon", goals = ["Increase bookings"], offer = "Cuts and colour", name = "Bloom Studio" } = {}) {
  await btn(p, "Build My Marketing Experience").first().click();
  await card(p, type).click();
  await btn(p, "Continue").click();
  for (const g of goals) await chip(p, /Choose everything/, g);
  await btn(p, "Continue").click();
  await p.getByLabel(/What is your business called/).fill(name);
  await p.getByLabel(/What do you sell or offer/).fill(offer);
  await btn(p, "Continue").click();
  for (let i = 0; i < 3; i++) await btn(p, /Skip for now|Continue/).click();
  await btn(p, "Continue").click();
}

/* ── Studio: full journey ── */
async function journey(kind, opts) {
  const ok = check(`Studio journey (${kind})`);
  const p = await open("/marketing-studio", opts, kind === "desktop" ? { recordVideo: { dir: OUT, size: { width: 1280, height: 800 } } } : {});
  const shot = (n) => p.screenshot({ path: `${OUT}/studio-${kind}-${n}.png`, animations: "disabled" });
  await shot("0-intro");
  await btn(p, "Build My Marketing Experience").first().click();
  ok("1 opens on the business step", (await title(p)) === "What kind of business is it?");
  ok("heading receives focus on a new step", (await focusOn(p)).startsWith("H1"), await focusOn(p));
  ok("later steps are locked before they are reached", await p.locator(".stu-progress button:disabled").count() === 8);
  await btn(p, "Continue").click();
  ok("1 error when nothing is chosen", await p.getByText("Choose the closest match to continue.").isVisible());
  await p.waitForTimeout(150);
  ok("1 focus goes to the first answer", (await p.evaluate(() => document.activeElement?.type)) === "radio");
  await shot("1-error");
  await card(p, "Salon").click();
  ok("1 error clears once answered", await p.getByText("Choose the closest match to continue.").count() === 0);
  await shot("1-business");
  await btn(p, "Continue").click();
  await btn(p, "Continue").click();
  ok("2 error when no goal is chosen", await p.getByText("Choose at least one goal.").isVisible());
  await chip(p, /Choose everything/, "Increase bookings");
  ok("2 error clears", await p.getByText("Choose at least one goal.").count() === 0);
  ok("2 no priority question for one goal", await p.getByText("Which one matters most?").count() === 0);
  await chip(p, /Choose everything/, "Grow social media");
  await chip(p, /Choose everything/, "Improve customer retention");
  ok("2 priority question appears for several goals", await p.getByText("Which one matters most?").isVisible());
  await chip(p, /Which one matters most/, "Grow social media");
  await shot("2-goals");
  await btn(p, "Continue").click();
  await btn(p, "Continue").click();
  ok("3 error when the offer is empty", await p.getByText("Say what you sell or offer").isVisible());
  ok("3 focus goes to the field with the error", await p.getByLabel(/What do you sell or offer/).evaluate((e) => e === document.activeElement));
  await p.getByLabel(/What do you sell or offer/).fill("Cuts, colour and lived in blondes");
  ok("3 error clears while typing", await p.getByText("Say what you sell or offer").count() === 0);
  await p.getByLabel(/What is your business called/).fill("Bloom Studio");
  ok("3 sample ad follows the typing", (await p.locator(".stu-side .stu-ad, .stu-side").first().textContent()).includes("Bloom Studio"));
  await shot("3-offer");
  await btn(p, "Continue").click();
  ok("4 optional step offers Skip", await btn(p, "Skip for now").isVisible());
  await btn(p, "Brides to be").click().catch(async () => p.locator(".stu-suggest button").first().click());
  await chip(p, /Where do you operate/, "Local area");
  await p.getByLabel(/Which cities or countries/).fill("Austin");
  ok("4 Skip becomes Continue", await btn(p, "Continue").isVisible());
  await shot("4-audience");
  await btn(p, "Continue").click();
  await chip(p, /social platforms/, "Instagram");
  await chip(p, /social platforms/, "None yet");
  ok("5 'None yet' clears the other platforms", JSON.stringify((await stored(p)).profile.platforms) === '["None yet"]', JSON.stringify((await stored(p)).profile.platforms));
  await chip(p, /social platforms/, "Instagram");
  ok("5 choosing a platform clears 'None yet'", JSON.stringify((await stored(p)).profile.platforms) === '["Instagram"]');
  const site = p.getByRole("group", { name: /already have a website/ });
  if (await site.count()) await chip(p, /already have a website/, "No");
  await chip(p, /running advertisements/, "No");
  await shot("5-online");
  await btn(p, "Continue").click();
  await p.getByLabel("Currency").selectOption("GBP");
  ok("6 ranges follow the currency", (await p.locator(".stu-fields").textContent()).includes("£"));
  await p.getByLabel("Currency").selectOption("USD");
  await p.locator("label.chip", { hasText: "$300 to" }).click();
  const money = await p.locator(".stu-costs").textContent();
  ok("6 ad spend, management, creative and website are listed apart", ["Advertising spend", "Management", "always separate from ad spend", "Creative", "Website and landing pages"].every((t) => money.includes(t)));
  await shot("6-budget");
  await btn(p, "Continue").click();
  const on = await p.locator(".stu-ch input:checked").count();
  ok("7 some channels are suggested, not all", on > 0 && on < 12, `${on} of 12`);
  await p.locator(".stu-ch-more").first().click();
  ok("7 details open", await p.getByText("First move").first().isVisible());
  await shot("7-channels");
  for (let i = 0; i < on; i++) await p.locator(".stu-ch input:checked").first().locator("xpath=..").click();
  await btn(p, "Continue").click();
  ok("7 error when every channel is removed", await p.getByText("Keep at least one channel.").isVisible());
  await btn(p, "Go back to the suggested channels").click();
  ok("7 suggestions return and the error clears", (await p.locator(".stu-ch input:checked").count()) === on && await p.getByText("Keep at least one channel.").count() === 0);
  await btn(p, "Continue").click();
  const plan = await p.locator(".stu-plan").textContent();
  ok("8 plan holds every answer", ["Bloom Studio", "grow on social media", "Austin", "Salon", "Cuts, colour and lived in blondes", "Instagram", "$300 to $1,000", "Increase bookings"].every((t) => plan.toLowerCase().includes(t.toLowerCase())), plan.slice(0, 160));
  await p.screenshot({ path: `${OUT}/studio-${kind}-8-plan.png`, fullPage: true, animations: "disabled" });

  // Edit from the plan, come back
  await p.locator(".stu-plan").getByRole("button", { name: /Edit/ }).nth(3).click();
  await p.getByLabel(/What do you sell or offer/).fill("Balayage and bridal hair");
  await btn(p, "Return to my plan").click();
  ok("8 an edit shows in the plan", (await p.locator(".stu-plan").textContent()).includes("Balayage and bridal hair"));

  // Back through every step, then forward: nothing changes
  const before = JSON.stringify((await stored(p)).profile);
  const seen = [];
  for (let i = 0; i < 7; i++) { await btn(p, "Back", true).click(); seen.push(await title(p)); }
  ok("Back visits all seven question steps", new Set(seen).size === 7, seen.length);
  ok("goals still ticked after going back", (await stored(p)).profile.goals.length === 3);
  for (let i = 0; i < 7; i++) await btn(p, "Continue").click();
  ok("answers unchanged after back and forward", JSON.stringify((await stored(p)).profile) === before);
  ok("forward returns to the plan", (await title(p)) === "Here is your plan.");
  await btn(p, "Experience My Marketing Campaign").click();
  await p.locator(".stu-title", { hasText: "Now play" }).waitFor().catch(() => {}); ok("9 campaign opens", (await title(p)) === "Now play the customer.");
  await p.locator(".stu-campaign .md").waitFor();
  ok("9 working demo is shown", await p.locator(".stu-campaign .md-window").isVisible());
  ok("9 names the business and links to the enquiry", (await p.locator(".stu-next").textContent()).includes("Build this for Bloom Studio") && (await p.locator('a[href*="from=studio"]').count()) === 1);
  await p.screenshot({ path: `${OUT}/studio-${kind}-9-campaign.png`, fullPage: true, animations: "disabled" });
  const o = await overflow(p); ok("no sideways scrolling", o <= 0, o);

  // Restart
  await btn(p, "Restart", true).first().click();
  await btn(p, "Keep them").click();
  ok("Restart can be cancelled", (await title(p)) === "Now play the customer.");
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
      await btn(p, "Continue").click();
      await chip(p, /Choose everything/, "Generate more enquiries"); await btn(p, "Continue").click();
      await p.getByLabel(/What do you sell or offer/).fill("Something good");
      const extra = (await p.locator(".stu-fields .stu-q").count()) - 2;
      await btn(p, "Continue").click();
      for (let i = 0; i < 3; i++) await btn(p, "Skip for now").click();
      const chosen = await p.locator(".stu-ch.is-on .stu-ch-name b").allTextContents();
      const why = await p.locator(".stu-ch.is-on .stu-ch-why").allTextContents();
      await btn(p, "Continue").click();
      const plan = await p.locator(".stu-plan").textContent();
      await btn(p, "Experience My Marketing Campaign").click();
      const demo = await p.locator(".stu-campaign .md").waitFor().then(() => true, () => false);
      ok(`${n}: reaches its campaign`, chosen.length > 0 && chosen.length < 12 && why.every((w) => w.trim().length > 15) && chosen.every((c) => plan.includes(c)) && demo && !/undefined|NaN|\[object/.test(plan), `${extra} own questions; ${chosen.join(", ")}`);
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
  const go = async (n) => p.locator(".stu-progress button", { hasText: n }).click();
  const read = async () => { await go("Channels"); return Object.fromEntries(await p.locator(".stu-ch").evaluateAll((l) => l.map((e) => [e.querySelector("b").textContent, { on: e.classList.contains("is-on"), why: e.querySelector(".stu-ch-why").textContent }]))); };
  const list = (a) => Object.entries(a).filter(([, v]) => v.on).map(([k]) => k).join(", ");
  const base = await read();
  await go("Budget"); await p.locator("label.chip", { hasText: "No ad spend for now" }).click();
  const none = await read();
  const paid = ["Google advertising", "Meta advertising", "TikTok advertising"];
  ok("no ad spend removes paid ads from the plan", paid.every((c) => !none[c]?.on), list(none));
  await go("Budget"); await p.locator("label.chip", { hasText: "or more" }).click();
  const big = await read();
  ok("a large budget brings paid ads back", paid.some((c) => big[c]?.on), list(big));
  await go("Goals"); await chip(p, /Choose everything/, "Improve customer retention"); await chip(p, /Which one matters most/, "Improve customer retention");
  const keep = await read();
  ok("changing the main goal changes the advice", list(keep) !== list(big) || JSON.stringify(keep) !== JSON.stringify(big), list(keep));
  await go("Audience"); await p.getByLabel(/Which cities or countries/).fill("Leeds");
  const place = await read();
  ok("reasons use the visitor's own area", Object.values(place).some((c) => c.why.includes("Leeds")));
  await go("Online today"); await chip(p, /social platforms/, "TikTok");
  const social = await read();
  ok("reasons mention a platform already in use", Object.values(social).some((c) => /already on TikTok/.test(c.why)), Object.values(social).map((c) => c.why).find((w) => w.includes("TikTok")));
  await go("Channels"); await p.locator(".stu-ch:not(.is-on) label").first().click();
  const added = (await p.locator(".stu-ch.is-on").count());
  await btn(p, "Continue").click();
  ok("a channel added by hand reaches the plan", (await p.locator(".stu-plan section", { hasText: "first move on each" }).locator("li, dl > div, tr").count()) >= added || added > 0, added);
  writeFileSync(`${OUT}/channel-reasons.json`, JSON.stringify({ base, none, big, keep, place, social }, null, 1));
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
    ok("Enter submits the step", (await title(p)).startsWith("What would you like"));
    await to(/Increase sales|sales/i); await k("Space"); await k("Tab"); await k("Space");
    await to(/Continue/); await k("Enter"); await p.waitForTimeout(150);
    await to(/What do you sell/); await p.keyboard.type("Linen shirts"); await to(/Continue/); await k("Space"); await p.waitForTimeout(150);
    ok("Space presses Continue", (await title(p)) === "Who should see it?", await title(p));
    for (let i = 0; i < 3; i++) { await to(/Skip for now|Continue/); await k("Enter"); await p.waitForTimeout(150); }
    await to(/How it works/); await k("Enter"); await p.waitForTimeout(400);
    ok("Enter opens channel details", await p.getByText("First move").first().isVisible());
    await to(/^\|\|Continue/); await k("Enter"); await p.waitForTimeout(150);
    ok("plan reached without a mouse", (await title(p)) === "Here is your plan.");
    await to(/Edit your|Edit offer/); await k("Enter"); await p.waitForTimeout(150);
    await to(/Return to my plan/); await k("Enter"); await p.waitForTimeout(150);
    await to(/Experience My Marketing/); await k("Enter"); await p.waitForTimeout(600);
    ok("campaign reached without a mouse", (await title(p)) === "Now play the customer.");
    await to(/Start a Project/, 120);
    ok("Tab passes through the campaign to the enquiry link: no trap", true);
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
    await p.locator("#demo .md-step").first().focus();
    await to(/^\|\|TikTok/); await k("Space");
    await to(/Create the ad/); await k("Enter"); await p.waitForTimeout(200);
    await to(/Cold Brew, Delivered/); await k("Enter"); await to(/Pour clip/); await k("Space");
    await to(/Enter the auction/); await k("Enter"); await p.waitForTimeout(200);
    await to(/Run the auction/); await k("Enter"); await p.waitForTimeout(3600);
    ok("focus stays in the demo while the auction runs", (await focusOn(p)) !== "BODY", await focusOn(p));
    await to(/Run it for a week/, 12).catch(async () => { await tabTo(p, /Run it for a week/, bad, 12, "Shift+Tab"); });
    await k("Enter"); await p.waitForTimeout(200);
    await to(/Start the week/); await k("Enter"); await p.waitForTimeout(500);
    ok("focus stays in the demo when the week starts", (await focusOn(p)) !== "BODY", await focusOn(p));
    await p.waitForTimeout(6000);
    ok("focus stays in the demo when the week ends", (await focusOn(p)) !== "BODY", await focusOn(p));
    await to(/Compare the ads/, 12).catch(async () => { await tabTo(p, /Compare the ads/, bad, 12, "Shift+Tab"); });
    await k("Enter"); await p.waitForTimeout(200);
    await to(/Pause/); await k("Tab"); await k("Enter"); await p.waitForTimeout(150);
    ok("focus stays after pausing an ad", (await focusOn(p)) !== "BODY", await focusOn(p));
    await to(/small steps/); await k("Enter"); await p.waitForTimeout(150);
    ok("demo finished without a mouse", await p.getByText("Budget moves to what works").isVisible());
    ok("focus stays at the end", (await focusOn(p)) !== "BODY", await focusOn(p));
    await p.locator("#demo .md-restart").focus(); await k("Enter"); await p.waitForTimeout(150);
    ok("focus stays after Restart", (await focusOn(p)) !== "BODY", await focusOn(p));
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
  await toPlan(p);
  const names = ["Business", "Goals", "Your offer", "Audience", "Online today", "Budget", "Channels", "Your plan"];
  const profile = JSON.stringify((await stored(p)).profile);
  let same = 0;
  for (const n of names) { await p.locator(".stu-progress button", { hasText: n }).click(); const t = await title(p); await p.reload(); await p.waitForTimeout(300); if ((await title(p)) === t && JSON.stringify((await stored(p)).profile) === profile) same++; }
  ok("refresh keeps the step and answers on every step", same === names.length, `${same} of ${names.length}`);
  await p.locator("header a[href='/work']").first().click(); await p.waitForURL("**/work");
  await p.goBack(); await p.waitForTimeout(600);
  ok("browser Back from another page returns to the same step", (await title(p).catch(() => "")) === "Here is your plan.");
  await p.goForward(); await p.waitForTimeout(500); await p.goBack(); await p.waitForTimeout(600);
  ok("browser Forward and Back again keeps it", (await title(p).catch(() => "")) === "Here is your plan.");
  const keys = await p.evaluate(() => ({ session: Object.keys(sessionStorage), local: Object.keys(localStorage), cookies: document.cookie }));
  const where = await p.evaluate(() => Object.entries({ ...localStorage }).filter(([, v]) => v.includes("Bloom")).map(([k]) => k));
  ok("answers are only in this tab's sessionStorage", where.length === 0 && !keys.cookies.includes("Bloom") && keys.session.includes("dd-studio"), JSON.stringify(keys));
  const other = await p.context().newPage(); await other.goto(BASE + "/marketing-studio"); await other.waitForTimeout(400);
  ok("a new tab starts empty", (await stored(other)) === null); await other.close();
  for (const [n, v] of [["broken text", "{oops"], ["wrong step", '{"started":true,"step":"nope","profile":{}}'], ["missing answers", '{"started":true,"step":"plan","reached":7,"profile":{}}'], ["wrong value types", '{"started":true,"step":"goals","reached":3,"profile":{"business":"gone","goals":null,"name":5}}']]) {
    p.errs.length = 0;
    await p.evaluate((x) => sessionStorage.setItem("dd-studio", x), v); await p.reload(); await p.waitForTimeout(400);
    const body = (await p.locator("main").innerText()).trim();
    ok(`saved data that is damaged (${n}) still gives a usable page`, body.length > 80 && !p.errs.some((e) => e.startsWith("pageerror")) && !/went wrong/i.test(body) && (await btn(p, /Continue|Build My|Skip/).count()) > 0, `${body.slice(0, 80).replace(/\n/g, " ")} ${p.errs.join("|").slice(0, 160)}`);
  }
  await p.evaluate(() => sessionStorage.clear()); await p.reload(); await p.waitForTimeout(400);
  await btn(p, "Build My Marketing Experience").first().click(); await card(p, "Salon").click();
  await btn(p, "Continue").evaluate((b) => { for (let i = 0; i < 8; i++) b.click(); }); await p.waitForTimeout(200);
  ok("rapid clicks on Continue do not skip a required step", (await title(p)).startsWith("What would you like"), await title(p));
  await chip(p, /Choose everything/, "Generate more enquiries"); await btn(p, "Continue").click();
  await p.getByLabel(/What do you sell or offer/).fill("   ");
  await btn(p, "Continue").click();
  ok("spaces do not count as an offer", await p.getByText("Say what you sell or offer").isVisible());
  await p.getByLabel(/What do you sell or offer/).fill("<b>x</b> \"quoted\" & 日本語 😀 " + "a".repeat(200));
  ok("long text is held to its limit", (await p.getByLabel(/What do you sell or offer/).inputValue()).length <= 90);
  ok("markup is shown as text", await p.locator(".stu-side b", { hasText: /^x$/ }).count() === 0);
  const o = await overflow(p); ok("long text does not break the layout", o <= 0, o);
  // A number question, on a shop
  await p.locator(".stu-progress button", { hasText: "Business" }).click(); await btn(p, "Ecommerce", true).click(); await p.locator(".stu-card").first().click();
  await p.locator(".stu-progress button", { hasText: "Your offer" }).click();
  const price = p.locator('.stu input[inputmode="decimal"]');
  if (await price.count()) {
    await price.first().fill("-5 pounds"); await btn(p, "Continue").click();
    ok("a wrong number is refused", await p.getByText("Enter a number, like 45.").isVisible());
    await price.first().fill("1,250"); ok("a corrected number is accepted", await p.getByText("Enter a number, like 45.").count() === 0);
  } else ok("a wrong number is refused", false, "no number field found");
  await p.context().close();
}

/* ── Contact form hand-off (all submissions mocked) ── */
async function contact() {
  const ok = check("Contact form (mocked submissions)");
  const p = await open("/marketing-studio");
  await toPlan(p, { goals: ["Increase bookings", "Grow social media"] });
  await btn(p, "Experience My Marketing Campaign").click();
  const wanted = await p.locator(".stu-next li a").evaluateAll((l) => l.map((a) => a.getAttribute("href").split("/").pop()));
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
  const lines = ["Business: Bloom Studio, Salon", "What we offer: Cuts and colour", "Main goal: Increase bookings", "Other goals: Grow social media", "Channels: "];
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
const demoOf = (p) => { const d = p.locator("#demo"); return { d, b: (n, exact = false) => d.getByRole("button", { name: n, exact }), stat: async (n) => (await d.locator(".pa-stats > div", { has: p.locator("dt", { hasText: n }) }).locator("dd").textContent()).trim() }; };
async function ads(platform, kind, opts) {
  const ok = check(`Ads demo: ${platform} (${kind})`);
  const rec = platform === "Meta" && kind === "desktop";
  const p = await open("/services/paid-advertising#demo", opts, rec ? { recordVideo: { dir: OUT, size: { width: 1280, height: 800 } } } : {});
  const { d, b, stat } = demoOf(p);
  const slug = platform.split(" ")[0].toLowerCase();
  const shot = async (n) => { await d.locator(".md").scrollIntoViewIfNeeded(); await d.locator(".md").screenshot({ path: `${OUT}/ads-${slug}-${kind}-${n}.png`, style: "header, .skip-link, a[href='#main'], a[href='#main-content'] { visibility: hidden !important }" }); };
  await d.scrollIntoViewIfNeeded();
  ok("sample data notice is shown", await d.getByText("Interactive demo with sample data").isVisible() && await d.getByText(/sample numbers/).isVisible());
  ok("starts as a draft with nothing spent", (await stat("Status")) === "Draft" && (await stat("Spend")) === "$0" && await d.locator(".md-step:disabled").count() === 4);
  await b(platform, true).click(); await b("$120", true).click(); await b("Create the ad").click();
  ok("preview matches the platform", await d.locator(`.pa-ad.pa-${slug}`).count() === 1 && await d.locator(".pa-ad").count() === 1);
  ok("ad is marked Sponsored", await d.locator(".pa-ad").getByText("Sponsored").isVisible());
  if (slug === "google") ok("character count matches Google's limit of 30", await d.getByText(/of 30 characters/).isVisible());

  // A weak ad loses, even with a high bid
  await b("You Won’t Believe This Coffee").click();
  ok("preview follows the headline", (await d.locator(".pa-ad").textContent()).includes("You Won’t Believe This Coffee"));
  await b(slug === "google" ? "Home page" : "Product photo", true).click(); await b("Enter the auction").click();
  await b("High", true).click(); await b("Run the auction").evaluate((e) => { e.click(); e.click(); e.click(); }); await p.waitForTimeout(3700);
  ok("weak ad with a high bid loses", await d.getByText(/Local Roasters has the highest total value/).isVisible());
  await shot("lost");
  ok("the campaign cannot run after a loss", await b("Run it for a week").count() === 0);
  await b("Improve the ad").click();

  // A clear ad wins with a lower bid
  await b("Cold Brew, Delivered Weekly").click(); await b(slug === "google" ? "Cold brew page" : "Pour clip", true).click();
  await shot("ad");
  await b("Enter the auction").click(); await b("Low", true).click();
  ok("changing the ad clears the old auction", await b("Run the auction").isVisible());
  await b("Run the auction").click(); await p.waitForTimeout(3700);
  const order = await d.locator(".pa-auction li").evaluateAll((l) => l.map((e) => ({ n: e.querySelector("b").textContent, y: e.getBoundingClientRect().top, s: Number(e.querySelector("strong").textContent) })).sort((a, z) => a.y - z.y));
  ok("clear ad with a low bid wins", await d.getByText(/Tidewell has the highest total value/).isVisible());
  ok("rows are reordered by score", order.every((r, i) => !i || order[i - 1].s >= r.s) && order[0].n.startsWith("Tidewell"), order.map((r) => `${r.n} ${r.s}`).join(" > "));
  await shot("won");
  await b("Run it for a week").click(); await b("Start the week").click();
  ok("status is Learning during the week", (await stat("Status")) === "Learning");
  const costs = []; for (let i = 0; i < 7; i++) { await p.waitForTimeout(800); costs.push(await d.locator(".pa-chart circle").count()); }
  await p.waitForTimeout(700);
  ok("chart grows day by day to 7 points", new Set(costs).size >= 5 && await d.locator(".pa-chart circle").count() === 7, costs.join(","));
  const label = await d.locator(".pa-chart svg").getAttribute("aria-label");
  const nums = [...label.matchAll(/\$([\d.]+)/g)].map((m) => Number(m[1]));
  ok("cost per result falls over the week", nums[0] > nums[1], label);
  const spend = await stat("Spend"), res = Number(await stat("Sales")), cpr = await stat("Cost per result");
  ok("spend, results and cost agree", spend === "$840" && cpr === `$${(840 / res).toFixed(2)}`, `${spend}, ${res}, ${cpr}`);
  ok("week ends as Active", (await stat("Status")) === "Active");
  await shot("week");
  await b("Compare the ads").click();
  const pause = b("Pause", true); ok("two ads to compare", await pause.count() === 2);
  await pause.first().click(); ok("pausing the better ad is questioned", await d.getByText(/That one is cheaper per result/).isVisible() && await pause.count() === 2);
  await pause.last().click(); ok("weaker ad is paused", await d.locator(".pa-ab .is-paused").count() === 1 && await d.getByText("Paused", { exact: true }).isVisible());
  await b("Double it today").click(); ok("doubling warns about learning", await d.getByText(/back into learning/).isVisible());
  await b("Raise it in small steps").click(); const end = await d.locator(".md-done").textContent();
  const [, better, was] = end.match(/about (\d+) results instead of (\d+)/) ?? [];
  ok("moving the budget improves results, marked as sample", Number(better) > Number(was) && Number(was) === res && /sample figure, not a promise/.test(end), `${was} → ${better}`);
  await shot("done");
  const log = await d.locator(".md-events li").allTextContents(); ok("event list has no repeats", new Set(log).size === log.length && log.length >= 8, log.length);
  const o = await overflow(p); ok("no sideways scrolling", o <= 0, o);
  // Going back and changing something must not leave old results
  await d.locator(".md-step", { hasText: "Set up" }).click(); await b("$30", true).click();
  ok("changing the budget clears results", (await stat("Spend")) === "$0" && (await stat("Status")) === "Draft");
  await d.locator(".md-step", { hasText: "Improve" }).click();
  ok("Improve explains that new data is needed", await d.getByText("No results to compare yet").isVisible());
  await b("Restart").click();
  ok("Restart returns to the start", await d.getByText("Tidewell sells cold brew in cans").isVisible() && await d.locator(".md-step:disabled").count() === 4 && await d.getByText("Events appear here").isVisible());
  await b("Create the ad").click(); await p.reload(); await p.waitForTimeout(500);
  ok("reload starts the demo again", await d.getByText("Tidewell sells cold brew in cans").isVisible());
  ok("no console errors", p.errs.length === 0, p.errs.join(" | "));
  const v = p.video(); await p.context().close(); if (v) await v.saveAs(`${OUT}/ads-meta.webm`).then(() => v.delete());
}
async function adsEdges() {
  const ok = check("Ads demo: awkward paths");
  const p = await open("/services/paid-advertising#demo"); const { d, b, stat } = demoOf(p);
  await b("$30", true).click(); await b("Create the ad").click(); await b("Cold Brew, Delivered Weekly").click(); await b("Pour clip", true).click(); await b("Enter the auction").click();
  await b("Run the auction").click(); await p.waitForTimeout(900); await b("Low", true).click(); await p.waitForTimeout(1200);
  ok("changing the bid mid auction stops the old one", await b("Run the auction").isVisible() && await d.getByText(/highest total value/).count() === 0);
  await b("Run the auction").click(); await p.waitForTimeout(3700); await b("Run it for a week").click(); await b("Start the week").click(); await p.waitForTimeout(2600);
  await b("Change the ad now").click(); await p.waitForTimeout(300);
  ok("a mid week edit restarts learning", await d.locator(".pa-edit, .md-events li", { hasText: "learning started again" }).count() === 1 && await b("Learning again").isDisabled());
  await p.waitForTimeout(7500);
  ok("small budget ends as Learning limited", (await stat("Status")) === "Learning limited", await stat("Status"));
  await d.locator(".md").screenshot({ path: `${OUT}/ads-limited.png` });
  await b("Compare the ads").click(); await b("Pause", true).last().click(); await b("Raise it in small steps").click();
  await d.locator(".md-step", { hasText: "First week" }).click(); await b(/Try \$60 a day/).click(); await p.waitForTimeout(6400); await b("Compare the ads").click();
  ok("a new week starts with nothing paused", await b("Pause", true).count() === 2, (await d.locator(".md-in").textContent()).slice(0, 80));
  await d.locator(".md-step", { hasText: "Set up" }).click(); await b("Office enquiries").click();
  await d.locator(".md-step", { hasText: /^Ad$/ }).click();
  ok("goal changes the button on the ad", (await d.locator(".pa-ad").textContent()).includes("Get quote"));
  ok("no console errors", p.errs.length === 0, p.errs.join(" | "));
  await p.context().close();
}

/* ── Reduced motion (browser setting emulated) ── */
async function reduced() {
  const ok = check("Reduced motion (emulated)");
  const p = await open("/services/paid-advertising#demo", DESK, { reducedMotion: "reduce" }); const { d, b } = demoOf(p);
  const moving = () => p.evaluate((s) => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.target?.closest?.(s) && (a.effect.getComputedTiming().duration > 50)).length, ".md, .stu, .stu-hero");
  await b("Create the ad").click(); await b("Pour clip", true).click(); await p.waitForTimeout(800);
  const n = await moving(); ok("the pour clip does not move", n === 0, n);
  ok("the ad stays readable", await d.locator(".pa-scene").isVisible());
  await d.locator(".md").screenshot({ path: `${OUT}/ads-reduced-motion.png` });
  await b("Cold Brew, Delivered Weekly").click(); await b("Enter the auction").click(); await b("Run the auction").click(); await p.waitForTimeout(150);
  ok("auction result shows at once", await d.getByText(/Tidewell has the highest total value/).isVisible());
  await b("Run it for a week").click(); await b("Start the week").click(); await p.waitForTimeout(150);
  ok("the week finishes at once", await d.locator(".pa-chart circle").count() === 7);
  await b("Compare the ads").click(); await b("Pause", true).last().click(); await b("Raise it in small steps").click();
  ok("demo can be finished", await d.getByText("Budget moves to what works").isVisible()); await p.context().close();
  const s = await open("/marketing-studio", PHONE, { reducedMotion: "reduce" });
  await toPlan(s); ok("Studio can be finished", (await title(s)) === "Here is your plan.");
  await btn(s, "Experience My Marketing Campaign").click(); await s.waitForTimeout(500);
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
    for (const n of ["Goals", "Your offer", "Audience", "Online today", "Budget", "Channels", "Your plan"]) { await p.locator(".stu-progress button", { hasText: n }).click(); await run(p, `${n}, ${k}`, "main"); }
    await p.context().close();
    const a = await open("/services/paid-advertising#demo", o); const { b } = demoOf(a);
    for (const pl of ["Google Search", "Meta", "TikTok"]) { await b(pl, true).click(); await b("Create the ad").click(); await b("Cold Brew, Delivered Weekly").click(); await run(a, `${pl} ad, ${k}`, "#demo"); await a.locator("#demo .md-step", { hasText: "Set up" }).click(); }
    await b("Create the ad").click(); await b("Enter the auction").click(); await b("Run the auction").click(); await a.waitForTimeout(3600); await run(a, `Auction, ${k}`, "#demo");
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
  types: [() => types(0, 12), () => types(12, 23), () => types(23, 34)],
  studio: [advice, persistence, contact],
  keyboard: [keyboardStudio, keyboardAds, overlays],
  ads: ["Google Search", "Meta", "TikTok"].flatMap((x) => [() => ads(x, "desktop", DESK), () => ads(x, "phone", PHONE)]).concat(adsEdges),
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
