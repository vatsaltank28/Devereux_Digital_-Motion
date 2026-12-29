#!/usr/bin/env node
/**
 * Phase 5 browser checks. PLAYWRIGHT=/path/to/node_modules/playwright BASE_URL=http://localhost:3210 node scripts/qa-phase5.mjs [group ...]
 * Groups: claims, bar, focus, forms, media. Outside requests are blocked and no form reaches a real service.
 */
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
const BASE = process.env.BASE_URL ?? "http://localhost:3210", OUT = process.env.OUT ?? "qa/phase-5";
const SIZES = { desktop: [1440, 900], laptop: [1366, 768], tablet: [820, 1180], phone: [390, 844], small: [360, 640] };
let pass = 0, fail = 0; const check = (name, ok, detail = "") => { if (ok) pass++; else { fail++; console.log(`FAIL ${name}  ${detail}`); } };
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? "chrome" });
const open = async (path, size = "desktop", o = {}) => {
  const [width, height] = SIZES[size]; const ctx = await browser.newContext({ viewport: { width, height }, isMobile: width < 900, hasTouch: width < 900, reducedMotion: o.motion ? "no-preference" : "reduce" });
  await ctx.addInitScript((s) => { if (!s) localStorage.setItem("dd-cookie-consent", '{"statistics":false,"marketing":false}'); sessionStorage.setItem("dd-assistant-greeted", "1"); }, o.consent);
  if (o.save) await ctx.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true, effectiveType: "4g" } }));
  const sent = []; await ctx.route("**/*", (r) => { const q = r.request(); if (!q.url().startsWith(BASE)) return r.abort(); if (q.method() !== "GET") { sent.push(q.url()); return r.fulfill({ status: 500, body: "{}" }); } return r.continue(); });
  const p = await ctx.newPage(); p.sent = sent; p.setDefaultTimeout(8000); p.errors = []; p.on("pageerror", (e) => p.errors.push(e.message)); await p.goto(BASE + path, { waitUntil: "load" }); await p.waitForTimeout(500); return p; };
const DEMOS = ["nexora", "aurelle", "vortex-hub", "stratford-consulting"];
const groups = {
  async claims() {
    const paths = [...(await (await fetch(BASE + "/sitemap.xml")).text()).matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
    check("sitemap lists the pages", paths.length > 70, paths.length); const bad = [];
    // Everything the server sends, embedded data included, so a held figure cannot hide in the page source.
    await Promise.all(paths.map(async (x) => { const t = await (await fetch(BASE + x)).text(); if (/71\.3x|256x|86x|\$71 in sales|Return on ad spend|hire two new consultants/.test(t)) bad.push(x); }));
    check(`held return figures appear on none of ${paths.length} pages`, !bad.length, bad.join(" "));
    await Promise.all(DEMOS.map(async (s) => { const p = await open("/work/" + s, "small"); const n = p.getByText("Illustrative Demonstration Project", { exact: true });
      check(`${s}: label visible above the figures`, await n.isVisible() && (await n.boundingBox()).y < (await p.locator("#performance-title").boundingBox()).y); check(`${s}: says the brand is fictional`, await p.getByText(/is a fictional brand/).isVisible());
      check(`${s}: figures marked as samples`, (await p.locator("main").innerHTML()).match(/ample figures/g)?.length >= 4); check(`${s}: six headline tiles`, (await p.locator(".mk-tile").count()) === 6);
      const rows = await p.locator(".mk-ba tbody th").allTextContents(); check(`${s}: no mislabelled monthly rows`, !rows.some((r) => /^Monthly (orders|revenue|enquiries)$|New clients per month/.test(r)) && rows.length >= 2, rows.join()); check(`${s}: title says demo`, /Demo Project/.test(await p.title())); await p.context().close(); }));
    const h = await open("/"); check("home: no demonstration brand among client logos", !(await h.locator(".client-marquee").innerHTML()).match(/nexora|aurelle|vortex|stratford/i)); check("home: client logos still shown", (await h.locator(".client-track").first().locator("li").count()) === 6); await h.context().close();
    const w = await open("/work?category=marketing"); check("work: demonstration projects marked", (await w.locator(".project-card-badge", { hasText: "Demonstration project" }).count()) === 4, await w.locator(".project-card-badge").allTextContents()); await w.context().close();
    const d = await open("/services/digital-marketing"); check("marketing service: not called live results", !(await d.locator("#case-studies").innerText()).includes("live results")); await d.context().close();
    const e = await open("/services/web-design-development"); check("web design: heading unchanged", (await e.locator("#case-studies").innerText()).includes("Real projects, live results.")); await e.context().close();
  },
  async bar() {
    await Promise.all(["tablet", "phone", "small"].map(async (size) => { const p = await open("/services/web-design-development", size); const vis = () => p.evaluate(() => [".pr-tab", ".wa-fab", ".as-fab"].every((q) => { const b = document.querySelector(q).getBoundingClientRect(); return b.top < innerHeight - 40 && b.bottom <= innerHeight; }));
      await p.waitForSelector(".as-fab"); check(`${size}: bar at the start`, await vis());
      const sizes = await p.evaluate(() => [".pr-tab", ".wa-fab", ".as-fab"].map((q) => { const b = document.querySelector(q).getBoundingClientRect(); return [b.left, b.right, b.width, b.height]; })); check(`${size}: every button at least 44px and apart`, sizes.every((s) => s[2] >= 44 && s[3] >= 44) && sizes[0][1] < sizes[2][0] && sizes[2][1] < sizes[1][0], JSON.stringify(sizes));
      await p.waitForTimeout(600); for (let i = 0; i < 6; i++) { await p.evaluate(() => scrollBy({ top: 250, behavior: "instant" })); await p.waitForTimeout(60); } await p.waitForTimeout(500); check(`${size}: leaves while reading down`, !(await vis()));
      for (let i = 0; i < 4; i++) { await p.evaluate(() => scrollBy({ top: -40, behavior: "instant" })); await p.waitForTimeout(60); } await p.waitForTimeout(500); check(`${size}: returns on the way up`, await vis()); if (size !== "tablet") await p.screenshot({ path: `${OUT}/bar-${size}.png` });
      await p.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" })); await p.waitForTimeout(500); check(`${size}: there at the end`, await vis());
      check(`${size}: the last footer line stays clear of it`, await p.evaluate(() => [...document.querySelectorAll(".sf-legal a, .sf-legal button")].every((e) => e.getBoundingClientRect().bottom <= document.querySelector(".pr-tab").getBoundingClientRect().top)));
      await p.locator(".as-fab").click(); await p.waitForTimeout(900); check(`${size}: assistant opens`, await p.locator(".as-panel[data-open=true]").isVisible()); await p.keyboard.press("Escape"); await p.waitForTimeout(400);
      await p.locator(".pr-tab").click(); await p.waitForTimeout(700); check(`${size}: proposal opens`, await p.locator("#proposal-panel").isVisible()); await p.keyboard.press("Escape"); check(`${size}: WhatsApp keeps its link`, /wa\.me|whatsapp/.test(await p.locator(".wa-fab").getAttribute("href"))); check(`${size}: no errors`, !p.errors.length, p.errors[0]); await p.context().close(); }));
    const c = await open("/contact", "phone"); await c.locator('input[name="email"]').focus(); await c.waitForTimeout(500); check("phone: bar leaves while typing", (await c.locator(".wa-fab").boundingBox()).y > 844); await c.evaluate(() => document.activeElement.blur()); await c.context().close();
    const k = await open("/", "phone", { consent: true }); await k.waitForTimeout(1500); check("phone: cookie notice has the screen to itself", (await k.locator(".wa-fab").boundingBox()).y > 844 && await k.getByRole("button", { name: /Necessary only/ }).isVisible()); await k.context().close();
    const d = await open("/services/digital-marketing", "laptop"); await d.waitForSelector(".as-fab"); await d.evaluate(() => scrollTo({ top: 900, behavior: "instant" })); await d.waitForTimeout(700); const f = d.locator(".wa-fab"); check("laptop: WhatsApp shrinks into the margin", (await f.boundingBox()).width < 50 && (await f.boundingBox()).width >= 30, JSON.stringify(await f.boundingBox())); await d.screenshot({ path: `${OUT}/margin-laptop.png` }); await f.hover(); await d.waitForTimeout(400); check("laptop: pointing at it brings it back", (await f.boundingBox()).width >= 58); await d.mouse.move(5, 300); await d.context().close();
  },
  async focus() {
    // Tab through whole pages: each stop must be on screen, not under the header, bar or a floating button, and show a focus style.
    await Promise.all([["/", "desktop"], ["/services/paid-advertising", "laptop"], ["/contact", "phone"], ["/work/stratford-consulting", "phone"], ["/marketing-studio", "tablet"], ["/work", "laptop"]].filter((_, i) => !process.env.HALF || i % 2 === Number(process.env.HALF) - 1).map(async ([path, size]) => { const p = await open(path, size); const bad = []; let n = 0;
      for (; n < 90; n++) { await p.keyboard.press("Tab"); await p.waitForTimeout(45); const look = () => p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return { end: true }; const v = e.matches('input[type=checkbox],input[type=radio]') ? e.closest("label") ?? e : e; const b = v.getBoundingClientRect(); const s = getComputedStyle(v), t = getComputedStyle(e);
          const floating = Boolean(e.closest(".pr-root,.as-root,.wa-fab,.to-top,header,.skip-link")); const x = Math.min(innerWidth - 2, Math.max(1, b.left + b.width / 2)), y = b.top + Math.min(b.height / 2, 30); const at = document.elementFromPoint(x, y);
          const hidden = !floating && (b.bottom < 1 || b.top > innerHeight - 1 || Boolean(at?.closest(".pr-root,.wa-fab,.as-fab,.to-top,body > header,.sn")) && !v.contains(at) && !at.contains(v));
          return { name: (e.innerText || e.getAttribute("aria-label") || e.name || e.tagName).trim().slice(0, 30), hidden, plain: s.outlineStyle === "none" && t.outlineStyle === "none" && s.boxShadow === "none" && t.boxShadow === "none" && getComputedStyle(e, "::after").outlineStyle === "none" && (!e.closest(".project-card,.insight-card,.insight-featured") || getComputedStyle(e.closest(".project-card,.insight-card,.insight-featured")).outlineStyle === "none") }; });
        let r = await look(); if (r.hidden || r.plain) { await p.waitForTimeout(350); r = await look(); } if (r.end) break; if (r.hidden) bad.push(`hidden: ${r.name}`); if (r.plain) bad.push(`no style: ${r.name}`); }
      check(`${path} (${size}): ${n} tab stops visible`, !bad.length && n > 15, [...new Set(bad)].slice(0, 6).join(" | ")); await p.context().close(); }));
    const m = await open("/", "phone"); const b = m.getByRole("button", { name: /menu/i }).first(); await b.click(); await m.waitForTimeout(600); check("phone menu: opens", (await b.getAttribute("aria-expanded")) === "true" || await m.getByRole("dialog").first().isVisible()); await m.screenshot({ path: `${OUT}/phone-menu.png` }); await m.keyboard.press("Escape"); await m.waitForTimeout(500); check("phone menu: Escape closes it", !(await m.locator('[role="dialog"]:visible').count())); await m.context().close();
  },
  async forms() {
    await Promise.all(["phone", "laptop"].map(async (size) => { const p = await open("/contact", size); await p.getByRole("button", { name: /Submit Project Enquiry/ }).click(); await p.waitForTimeout(600);
      const s = await p.evaluate(() => { const bad = [...document.querySelectorAll('#enquiry-form [aria-invalid="true"], [aria-invalid="true"]')]; return { n: bad.length, described: bad.every((e) => (e.getAttribute("aria-describedby") ?? "").split(" ").some((id) => document.getElementById(id)?.textContent.trim())), alert: document.querySelectorAll('[role="alert"],[role="status"],[aria-live]').length, focus: document.activeElement?.getAttribute("aria-invalid") ?? document.activeElement?.getAttribute("role") ?? document.activeElement?.tagName }; });
      check(`${size}: errors tied to their fields`, s.n > 0 && s.described, JSON.stringify(s)); check(`${size}: errors announced or focused`, s.alert > 0 || s.focus === "true", JSON.stringify(s)); check(`${size}: nothing was sent`, !p.sent.length);
      const labels = await p.evaluate(() => [...document.querySelectorAll("#main input, #main select, #main textarea")].filter((e) => e.type !== "hidden" && e.checkVisibility() && !e.closest("[aria-hidden=true]") && !e.labels?.length && !e.getAttribute("aria-label") && !e.getAttribute("aria-labelledby")).map((e) => e.name)); check(`${size}: every field has a label`, !labels.length, labels.join()); await p.context().close(); }));
  },
  async media() {
    const v = async (o) => { const p = await open("/work/reloop", "phone", { motion: true, ...o }); await p.waitForTimeout(4500); const r = { video: await p.locator("video").count(), button: await p.getByRole("button", { name: /^Play:/ }).isVisible().catch(() => false) }; if (r.button) { await p.getByRole("button", { name: /^Play:/ }).click(); r.after = await p.locator("video[controls]").count(); } await p.context().close(); return r; };
    const [a, b, c] = await Promise.all([v({}), v({ save: true }), v({ motion: false })]); check("video plays by itself normally", a.video === 1 && !a.button, JSON.stringify(a)); check("saving data: waits for a tap", b.video === 0 && b.after === 1, JSON.stringify(b)); check("reduced motion: waits for a tap", c.video === 0 && c.after === 1, JSON.stringify(c));
  },
};
const want = process.argv.slice(2).filter((g) => groups[g]); await Promise.all((want.length ? want : Object.keys(groups)).map((g) => groups[g]().then(() => console.log(`${g} finished, ${pass} passed so far`)).catch((e) => check(`${g} ran to the end`, false, e.message.split("\n").slice(0, 3).join(" ")))));
await browser.close(); console.log(`${pass}/${pass + fail} passed`); process.exit(fail ? 1 : 0);
