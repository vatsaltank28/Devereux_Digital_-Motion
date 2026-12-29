#!/usr/bin/env node
/**
 * Phase 3 browser QA. PLAYWRIGHT=/path/to/node_modules/playwright BASE_URL=http://localhost:3210 node scripts/qa-phase3.mjs [group ...]
 * Groups: services, tab, contact, demos. Outside requests are blocked and submissions are answered by the test.
 */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
const BASE = process.env.BASE_URL ?? "http://localhost:3210";
const OUT = process.env.OUT ?? "qa/phase-3"; mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? "chrome" });
const SIZES = { desktop: [1440, 900], laptop: [1280, 720], tablet: [820, 1180], iphone: [390, 844], android: [360, 800] };
const SLUGS = ["web-design-development", "digital-marketing", "paid-advertising", "ecommerce-solutions", "video-content", "branding-creative-design", "ai-business-solutions"];
const rows = []; const check = (name, ok, detail = "") => rows.push({ name, ok: Boolean(ok), detail });
async function open(path, size = "desktop", opts = {}) {
  const [width, height] = SIZES[size]; const phone = width < 500;
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, colorScheme: "dark", reducedMotion: "reduce", ...opts });
  await ctx.addInitScript(() => localStorage.setItem("dd-cookie-consent", '{"statistics":false,"marketing":false}'));
  const p = await ctx.newPage(); p.errs = []; p.posts = []; p.setDefaultTimeout(6000);
  await ctx.route("**/*", (r) => { const q = r.request(); if (!q.url().startsWith(BASE) && !/^(data|blob):/.test(q.url())) return r.abort(); if (q.method() === "POST") { p.posts.push(q.postData() ?? ""); return r.fulfill(p.reply ?? { status: 503, body: "{}" }); } return r.continue(); });
  p.on("pageerror", (e) => p.errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED|503/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(BASE + path, { waitUntil: "load" }); await p.waitForTimeout(500); return p;
}
const done = async (p, name) => { check(`${name}: no console errors`, !p.errs.length, p.errs[0]); await p.context().close(); };

const groups = {
  async services() {
    await Promise.all(SLUGS.map(async (slug) => {
      const p = await open(`/services/${slug}`); const n = `services/${slug}`;
      const rel = p.getByRole("navigation", { name: "Works well with" });
      check(`${n}: two related services plus all services`, (await rel.getByRole("link").count()) === 3);
      if (slug !== "ai-business-solutions") {
        const links = p.locator(".sn-link"); const ids = await links.evaluateAll((l) => l.map((a) => a.getAttribute("href").slice(1)));
        check(`${n}: section links are in page order`, await p.evaluate((ids) => { const y = ids.map((i) => document.getElementById(i)?.getBoundingClientRect().top ?? NaN); return y.every((v, i) => !i || v > y[i - 1]); }, ids), ids.join());
        for (const id of [ids[Math.floor(ids.length / 2)], ids.at(-1)]) {
          await p.locator(`.sn-link[href="#${id}"]`).click(); await p.waitForTimeout(900);
          const at = await p.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id);
          check(`${n}: "${id}" lands under the bar`, Math.abs(at - 121) <= 8, `${at}px`);
          check(`${n}: "${id}" is marked as current`, (await p.locator('.sn-link[aria-current="location"]').getAttribute("href").catch(() => "none")) === `#${id}`);
        }
        const hero = p.locator('main header a[href="#pricing"]'); check(`${n}: starting price shown in the introduction`, /from \$\d+/.test(await hero.textContent()));
      }
      await done(p, n);
    }));
    const p = await open("/services"); check("services: every card shows a starting price", (await p.locator("main").getByText(/ from \$\d+/).count()) === 7); await p.screenshot({ path: `${OUT}/services.png` }); await done(p, "services");
    const q = await open("/services/paid-advertising", "iphone"); await q.screenshot({ path: `${OUT}/service-phone.png` });
    check("phone: section links do not stay on screen", (await q.locator(".sn").evaluate((e) => getComputedStyle(e).position)) !== "sticky"); await done(q, "phone service");
  },
  async tab() {
    const covers = (p) => p.evaluate(() => { const t = document.querySelector(".pr-tab").getBoundingClientRect(); if (innerWidth < 1024) return []; /* shares a solid bar there: see qa-phase5 */ return [...document.querySelectorAll("main .btn, main button, main .field-input, main select, main input[type=range]")].filter((b) => { const r = b.getBoundingClientRect(); return b.checkVisibility() && r.width && r.bottom < innerHeight + 40 && r.top < t.bottom && r.bottom > t.top && r.left < t.right - 1 && r.right > t.left; }).map((b) => (b.textContent.trim() || b.name).slice(0, 30)); });
    await Promise.all(Object.keys(SIZES).map(async (size) => { let hit = [], n = 0, w = 0;
      for (const path of ["/", "/services/digital-marketing", "/services/web-design-development", "/contact", "/marketing-studio", "/work/nexora"]) {
        const p = await open(path, size); const h = await p.evaluate(() => document.body.scrollHeight);
        for (let y = 0, i = 0; y < h && i < 14; y += Math.max(320, Math.round(h / 14)), i++) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(160); n++; let c = await covers(p); if (c.length) { await p.waitForTimeout(500); c = await covers(p); } if (c.length) hit.push(`${path}@${y}: ${c[0]}`); }
        w = Math.max(w, await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await p.context().close(); }
      check(`tab, ${size}: never covers a main button (${n} positions, 6 pages)`, !hit.length, hit.slice(0, 4).join(" | ")); check(`tab, ${size}: no sideways scrolling`, w <= 0); }));
    const p = await open("/services/web-design-development"); const tab = p.locator(".pr-tab"); await p.screenshot({ path: `${OUT}/tab-tucked.png` });
    check("tab: tucked while over the button", await p.locator(".pr-tab[data-tuck]").count()); const b = await tab.boundingBox(); check("tab: a clickable part stays visible", b.x + b.width >= 30, `${b.x + b.width}`);
    check("back to top: hidden at the top of the page", (await p.locator(".to-top").evaluate((e) => getComputedStyle(e).opacity)) === "0");
    await tab.focus(); await p.waitForTimeout(400); await p.keyboard.press("Enter"); await p.waitForTimeout(500);
    check("tab: opens from the keyboard while tucked", await p.getByRole("dialog", { name: "Request a proposal" }).isVisible()); await p.keyboard.press("Escape"); await p.waitForTimeout(400);
    check("tab: Escape returns focus", await tab.evaluate((e) => e === document.activeElement)); await done(p, "tab");
  },
  async contact() {
    await Promise.all(["iphone", "android", "tablet", "desktop"].map(async (size) => { const p = await open("/contact", size); const y = await p.evaluate(() => ({ form: document.getElementById("enquiry-form").getBoundingClientRect().top, next: [...document.querySelectorAll("h2")].find((h) => h.textContent.includes("happens next")).getBoundingClientRect().top }));
      if (size === "desktop") check("contact, desktop: steps stay beside the form", y.next < 900, y.next); else check(`contact, ${size}: form comes before the steps`, y.form < y.next && y.form < 900, `form at ${Math.round(y.form)}px`);
      await p.screenshot({ path: `${OUT}/contact-${size}.png` }); await done(p, `contact ${size}`); }));
    const p = await open("/contact?service=branding-creative-design"); const send = p.getByRole("button", { name: /Submit Project Enquiry/ });
    await send.click(); check("contact: empty form announces errors", await p.getByRole("alert").first().isVisible()); check("contact: focus goes to the first problem", (await p.evaluate(() => document.activeElement.name)) === "name"); check("contact: nothing sent", !p.posts.length);
    const fill = async () => { await p.getByLabel(/Full name/).fill("Test Person"); await p.getByLabel(/Work email/).fill("test@example.com"); await p.locator('input[name="timeline"]').first().check({ force: true }); await p.locator('textarea[name="message"]').fill("A test project description, long enough."); await p.locator('input[name="contactPref"]').first().check({ force: true }); await p.locator('input[name="consent"]').check({ force: true }); };
    await fill(); await send.click(); await p.waitForTimeout(700); check("contact: a failed send shows an error and keeps the details", (await p.getByRole("alert").count()) > 0 && (await p.getByLabel(/Full name/).inputValue()) === "Test Person");
    p.reply = { status: 200, contentType: "application/json", body: '{"delivered":true}' }; await send.click(); await p.waitForTimeout(700); check("contact: success message shown and focused", await p.evaluate(() => document.activeElement.textContent.includes("has been received"))); check("contact: service from the link was sent", p.posts.at(-1).includes("branding-creative-design")); await done(p, "contact form");
    const q = await open("/work/reloop"); check("case study: similar project carries its service", (await q.getByRole("link", { name: "Start a similar project" }).getAttribute("href")) === "/contact?service=web-design-development"); await done(q, "case study");
  },
  async demos() {
    const btn = (p, name) => p.locator(".md").getByRole("button", { name }); const tab = (p, name) => p.locator(".md-step", { hasText: name }); const screen = (p) => p.locator(".md-screen").innerText();
    const jobs = [async () => { const p = await open("/work/aurelle"); await btn(p, /^Shop Glow/).click(); await btn(p, "Add to bag").click(); await btn(p, "Close the shop").click(); check("aurelle: reminder shows the item left behind", /Still in your bag/.test(await screen(p))); await btn(p, "Back to my bag").click(); await btn(p, /^Pay/).click(); await tab(p, "Reminder ad").click(); check("aurelle: reminder stops after the order", /has stopped/.test(await screen(p)));
        await tab(p, /^Ad$/).click(); await btn(p, "Dry skin").click(); await tab(p, "Bag").click(); check("aurelle: a new product is not in the bag by itself", /bag is empty/.test(await screen(p))); await tab(p, "Order").click(); check("aurelle: no order for the new product", /No order yet/.test(await screen(p))); await btn(p, "Go to the bag").click(); await btn(p, /See Moisture/).click(); await btn(p, "Add to bag").click(); await btn(p, /^Pay/).click(); check("aurelle: second purchase completes", /Moisture cream/.test(await screen(p)) && /Order confirmed/.test(await screen(p))); await btn(p, "See the reminder ad").click(); await tab(p, "Order").click(); check("aurelle: abandoned bag has no order", /No order yet/.test(await screen(p))); await done(p, "aurelle"); },
      async () => { const p = await open("/work/stratford-consulting"); await btn(p, /business growth advisor/).click(); await p.locator(".md-ad").click(); await tab(p, "Search").click(); await btn(p, /what does a consultant/).click(); await tab(p, "Service page").click(); check("stratford: page keeps the heading of the search that worked", (await p.locator(".md-hero h3").innerText()) === "A clear plan for your next stage of growth."); await done(p, "stratford"); },
      async () => { const p = await open("/work/nexora"); await p.locator(".md-ad").click(); check("nexora: a new visitor can leave", await btn(p, "Leave the page").isVisible()); await btn(p, "Start free trial").click(); await btn(p, "Continue").click(); await btn(p, "Freelancer").click(); await btn(p, "Create workspace").click(); await tab(p, "Landing page").click(); check("nexora: a registered user cannot leave without signing up", (await btn(p, "Leave the page").count()) === 0); await done(p, "nexora"); },
      async () => { const p = await open("/work/vortex-hub"); await btn(p, "Launch campaign").click(); const n = await p.locator(".md-stats dd").first().innerText(); await tab(p, "Campaign").click(); await btn(p, "Giveaway").click(); await tab(p, "Launch").click(); check("vortex: results belong to the launched clip", (await p.locator(".md-stats dd").first().innerText()) === n && /event highlights/.test(await screen(p))); await tab(p, "Campaign").click(); await btn(p, "Launch campaign").click(); check("vortex: launching the new clip changes the result", (await p.locator(".md-stats dd").first().innerText()) !== n && /giveaway/.test(await screen(p))); await done(p, "vortex"); }];
    await Promise.all(jobs.map((j) => j()));
  },
};
const pick = process.argv.slice(2); await Promise.all(Object.keys(groups).filter((g) => !pick.length || pick.includes(g)).map((g) => groups[g]().catch((e) => check(`${g} stopped`, false, e.message.slice(0, 300)))));
await browser.close(); const bad = rows.filter((r) => !r.ok); bad.forEach((r) => console.log(`FAIL ${r.name} ${r.detail}`)); console.log(`${rows.length - bad.length}/${rows.length} passed`); process.exit(bad.length ? 1 : 0);
