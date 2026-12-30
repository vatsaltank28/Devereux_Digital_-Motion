#!/usr/bin/env node
/**
 * Phase 4 browser QA. PLAYWRIGHT=/path/to/node_modules/playwright BASE_URL=http://localhost:3210 node scripts/qa-phase4.mjs [group ...]
 * Groups: planner, funnel, demos, events, film. Outside requests and all submissions are blocked.
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, renameSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
const BASE = process.env.BASE_URL ?? "http://localhost:3210"; const OUT = process.env.OUT ?? "qa/phase-4"; mkdirSync(OUT, { recursive: true });
const axeSrc = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? "chrome" });
const SIZES = { desktop: [1440, 900], tablet: [820, 1180], iphone: [390, 844], android: [360, 800] };
const rows = []; const check = (name, ok, detail = "") => rows.push({ name, ok: Boolean(ok), detail });
async function open(path, size = "desktop", opts = {}) {
  const [width, height] = SIZES[size]; const phone = width < 500;
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, colorScheme: "dark", reducedMotion: "reduce", ...opts });
  await ctx.addInitScript(() => { localStorage.setItem("dd-cookie-consent", '{"statistics":false,"marketing":false}'); window.__ev = []; addEventListener("devereux:track", (e) => __ev.push(e.detail)); });
  await ctx.route("**/*", (r) => (r.request().url().startsWith(BASE) || /^(data|blob):/.test(r.request().url())) && r.request().method() === "GET" ? r.continue() : r.abort());
  const p = await ctx.newPage(); p.errs = []; p.setDefaultTimeout(6000);
  p.on("pageerror", (e) => p.errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(BASE + path, { waitUntil: "load" }); await p.waitForTimeout(500); return p;
}
const axe = async (p, sel) => { await p.evaluate(axeSrc); return p.evaluate((s) => window.axe.run(s, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] }).then((r) => r.violations.map((v) => `${v.id} ${v.nodes[0].html.slice(0, 90)}`)), sel); };
const done = async (p, name) => { check(`${name}: no console errors`, !p.errs.length, p.errs[0]); await p.context().close(); };
const slide = (l, v) => l.evaluate((e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e, v); e.dispatchEvent(new Event("input", { bubbles: true })); }, String(v));
const CASES = { nexora: 6, aurelle: 4, "vortex-hub": 6, "stratford-consulting": 7 };
const groups = {
  async planner() {
    const p = await open("/services/paid-advertising"); const out = p.locator(".bp output"); const line = (t) => p.locator(".bp-lines div", { hasText: t }).locator("dd").textContent();
    await p.locator("#budget").scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
    check("planner: starting example adds up", /34 customers/.test(await out.textContent()) && (await line("One customer")) === "$30" && (await line("Most to spend")) === "$29.41", await out.textContent());
    await p.getByLabel("Management, paid separately").selectOption({ index: 2 }); check("planner: the fee is a separate line", (await line("Management")) === "$249" && (await line("Ad budget")) === "$1,000" && /42 customers/.test(await out.textContent()));
    await p.getByRole("button", { name: "Win enquiries" }).click(); check("planner: enquiries use the win rate", /2 customers[\s\S]*8 enquiries/.test(await out.textContent()), await out.textContent());
    const s = p.getByLabel("Average sale"); await s.focus(); await p.keyboard.press("ArrowRight"); check("planner: sliders work from the keyboard", (await s.getAttribute("aria-valuetext")) === "$1,600");
    await slide(p.getByLabel("Left after costs"), 5); await slide(s, 100); await slide(p.getByLabel("Monthly ad budget"), 10000); check("planner: extreme values stay readable", /2,050 customers[\s\S]*8,200 enquiries/.test(await out.textContent()), await out.textContent());
    check("planner: no numbers in the contact link", (await p.getByRole("link", { name: "Talk through my numbers" }).getAttribute("href")) === "/contact?service=paid-advertising");
    check("planner: nothing saved", await p.evaluate(() => !JSON.stringify({ ...localStorage, ...sessionStorage }).includes("10000"))); check("planner: one event, without values", await p.evaluate(() => { const e = __ev.filter((x) => x.event === "planner_use"); return e.length === 1 && Object.keys(e[0]).join() === "event,location"; }));
    await p.locator("#budget").screenshot({ path: `${OUT}/planner.png` }); await done(p, "planner");
    for (const scheme of ["dark", "light"]) { const q = await open("/services/paid-advertising", "desktop", { colorScheme: scheme }); const v = await axe(q, "#budget"); check(`planner, ${scheme}: axe`, !v.length, v[0]); await q.context().close(); }
  },
  async funnel() {
    await Promise.all(Object.entries(CASES).map(async ([slug, n]) => { const p = await open(`/work/${slug}`); const st = p.locator(".cf-stage"); check(`${slug}: ${n} stages`, (await st.count()) === n); let good = true, seen = new Set();
      for (let i = 0; i < n; i++) { await st.nth(i).focus(); await p.keyboard.press("Enter"); const t = await p.locator(".cf-detail").innerText(); seen.add(t); good &&= (await st.nth(i).getAttribute("aria-pressed")) === "true" && t.length > 60; }
      check(`${slug}: every stage opens its own explanation from the keyboard`, good && seen.size === n); for (const scheme of ["dark", "light"]) { await p.emulateMedia({ colorScheme: scheme }); const v = await axe(p, ".cf"); check(`${slug}, ${scheme}: axe`, !v.length, v[0]); }
      if (slug === "nexora") { await p.emulateMedia({ colorScheme: "dark" }); await p.locator(".cf").screenshot({ path: `${OUT}/funnel.png` }); } await done(p, slug); }));
    await Promise.all(Object.keys(SIZES).map(async (z) => { let w = 0; for (const path of ["/work/stratford-consulting", "/services/paid-advertising", "/services/ecommerce-solutions", "/work"]) { const p = await open(path, z); w = Math.max(w, await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); if (z === "iphone" && path !== "/work") { const l = p.locator(path.includes("paid") ? "#budget" : path.includes("work") ? ".cf" : "#shop-demo-title"); await l.scrollIntoViewIfNeeded(); await l.screenshot({ path: `${OUT}/phone${path.replace(/\W/g, "-")}.png` }); } await p.context().close(); } check(`${z}: new sections cause no sideways scrolling`, w <= 0, w); }));
  },
  async demos() {
    const p = await open("/work"); const l = p.locator(".di-row"); check("work: five demos listed", (await l.count()) === 5); const hrefs = await l.evaluateAll((a) => a.map((x) => x.getAttribute("href"))); await p.locator(".di").scrollIntoViewIfNeeded(); await p.locator(".di").screenshot({ path: `${OUT}/demos.png` }); const v = await axe(p, "section[aria-labelledby=demos-title]"); check("work: demo list axe", !v.length, v[0]); await done(p, "work");
    await Promise.all(hrefs.map(async (h) => { const q = await open("/work"); await q.locator(`.di-row[href="${h}"]`).click(); await q.waitForURL("**" + h); await q.waitForTimeout(1500); const y = await q.locator("#demo").evaluate((e) => e.getBoundingClientRect().top); check(`${h}: opens at the demo`, y > -20 && y < 260 && (await q.locator(".md-window, .ax-stage").count()) === 1, `${Math.round(y)}px`); await done(q, h); }));
    const e = await open("/services/ecommerce-solutions"); await e.getByRole("link", { name: "Try the shopping demo" }).click(); await e.waitForURL("**/work/aurelle#demo"); check("ecommerce: link opens the shopping demo", true); await done(e, "ecommerce");
  },
  async events() {
    const p = await open("/work/aurelle"); const b = (n) => p.locator(".md").getByRole("button", { name: n }).click(); await b(/^Shop/); await b("Add to bag"); await b(/^Pay/); await p.waitForTimeout(200);
    const ev = await p.evaluate(() => __ev); check("events: one start and one finish, name only", ev.filter((e) => e.event === "demo_start").length === 1 && ev.filter((e) => e.event === "demo_complete").length === 1 && ev.every((e) => Object.keys(e).join() === "event,demo"), JSON.stringify(ev)); await done(p, "events");
  },
  async film() {
    const make = async (name, path, act) => { const p = await open(path, "desktop", { reducedMotion: "no-preference", recordVideo: { dir: OUT, size: { width: 1440, height: 900 } } }); await act(p); await p.waitForTimeout(900); const v = p.video(); await p.context().close(); renameSync(await v.path(), `${OUT}/${name}.webm`); };
    await Promise.all([make("funnel", "/work/nexora", async (p) => { await p.locator(".cf").scrollIntoViewIfNeeded(); await p.waitForTimeout(900); for (let i = 0; i < 6; i++) { await p.locator(".cf-stage").nth(i).click(); await p.waitForTimeout(700); } }),
      make("planner", "/services/paid-advertising", async (p) => { await p.locator('.sn-link[href="#budget"]').click(); await p.waitForTimeout(1500); await p.getByRole("button", { name: "Win enquiries" }).click(); await p.waitForTimeout(700); for (let v = 1000; v <= 4000; v += 300) { await slide(p.getByLabel("Monthly ad budget"), v); await p.waitForTimeout(110); } })]);
    check("recordings saved", true);
  },
};
const pick = process.argv.slice(2); await Promise.all(Object.keys(groups).filter((g) => !pick.length || pick.includes(g)).map((g) => groups[g]().catch((e) => check(`${g} stopped`, false, e.message.slice(0, 300)))));
await browser.close(); const bad = rows.filter((r) => !r.ok); bad.forEach((r) => console.log(`FAIL ${r.name} ${r.detail}`)); console.log(`${rows.length - bad.length}/${rows.length} passed`); process.exit(bad.length ? 1 : 0);
