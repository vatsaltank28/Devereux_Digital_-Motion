#!/usr/bin/env node
/**
 * Measures every sitemap page in real Chrome: layout at four sizes, axe rules, headings, metadata, weight and paint times.
 *   PLAYWRIGHT=/path/to/node_modules/playwright BASE_URL=http://localhost:3210 node scripts/audit-pages.mjs [out.json]
 * SCHEME=dark checks the dark theme. SHARD=1/2 and SHARD=2/2 split the pages between two runs.
 * Read only: requests to other sites and all submissions are blocked.
 */
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
const BASE = process.env.BASE_URL ?? "http://localhost:3210";
const axeSrc = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const xml = await (await fetch(BASE + "/sitemap.xml")).text();
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const extra = (process.env.EXTRA ?? "").split(",").filter(Boolean);
const SIZES = { desktop: [1440, 900], tablet: [820, 1180], iphone: [390, 844], android: [360, 800] };
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? "chrome" });
const rows = [];
const [part, parts] = (process.env.SHARD ?? "1/1").split("/").map(Number);
const queue = [...new Set([...paths, ...extra])].filter((_, i) => i % parts === part - 1);
async function worker() {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: process.env.SCHEME ?? "light" });
  await ctx.addInitScript(() => {
    localStorage.setItem("dd-cookie-consent", '{"statistics":false,"marketing":false}');
    window.__v = { lcp: 0, cls: 0, el: "" };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__v.lcp = Math.round(e.startTime); window.__v.el = e.element?.outerHTML.slice(0, 90) ?? ""; } }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__v.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
  });
  await ctx.route("**/*", (r) => (r.request().url().startsWith(BASE) || /^(data|blob):/.test(r.request().url())) && r.request().method() === "GET" ? r.continue() : r.abort());
  for (let path; (path = queue.shift()); ) {
    const p = await ctx.newPage(); const errors = [], failed = [];
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 150)));
    p.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED/.test(m.text())) errors.push(m.text().slice(0, 150)); });
    p.on("response", (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${new URL(r.url()).pathname}`); });
    try {
      const res = await p.goto(BASE + path, { waitUntil: "load" }); await p.waitForTimeout(700);
      const info = await p.evaluate(() => {
        const q = (s, a = "content") => document.querySelector(s)?.getAttribute(a) ?? "";
        const by = {}; for (const e of performance.getEntriesByType("resource")) { const k = /\.js(\?|$)/.test(e.name) ? "js" : /\.css/.test(e.name) ? "css" : /woff/.test(e.name) ? "font" : /\.(mp4|webm)/.test(e.name) ? "video" : /_next\/image|\.(png|jpe?g|webp|avif|svg)/.test(e.name) ? "img" : "other"; by[k] = Math.round((by[k] ?? 0) + e.encodedBodySize / 1024); }
        const hs = [...document.querySelectorAll("h1,h2,h3,h4")].filter((h) => h.checkVisibility()).map((h) => +h.tagName[1]);
        return { title: document.title, desc: q('meta[name="description"]'), canonical: q('link[rel="canonical"]', "href"), og: q('meta[property="og:image"]'), robots: q('meta[name="robots"]'), h1: hs.filter((x) => x === 1).length, skips: hs.filter((x, i) => i && x > hs[i - 1] + 1).length, words: document.querySelector("main")?.innerText.split(/\s+/).length ?? 0, height: document.documentElement.scrollHeight, kb: by, noalt: [...document.images].filter((i) => !i.hasAttribute("alt")).length, ...window.__v };
      });
      await p.evaluate(axeSrc);
      const axe = await p.evaluate(() => window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] }).then((r) => r.violations.map((v) => ({ id: v.id, n: v.nodes.length, html: v.nodes[0].html.slice(0, 130), why: (v.nodes[0].any[0]?.message ?? "").slice(0, 130) }))));
      const over = {};
      for (const [k, [w, h]] of Object.entries(SIZES)) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(120); const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (o > 0) over[k] = o; }
      const small = await p.evaluate(() => [...document.querySelectorAll("main a, main button, main input")].filter((e) => { const b = e.getBoundingClientRect(); return e.checkVisibility() && b.width > 1 && (b.height < 24 || b.width < 24) && getComputedStyle(e).display !== "inline" && !e.closest("p"); }).length);
      rows.push({ path, status: res.status(), ...info, axe, over, errors, failed, small });
    } catch (e) { rows.push({ path, error: e.message.slice(0, 200) }); }
    await p.close();
  }
}
await Promise.all([worker(), worker(), worker()]);
await browser.close();
writeFileSync(process.argv[2] ?? "qa/audit.json", JSON.stringify(rows, null, 1));
const say = (t, l) => console.log(`${t}: ${l.length}${l.length ? "\n  " + l.slice(0, 25).join("\n  ") : ""}`);
console.log(`${rows.length} pages`);
say("not loaded", rows.filter((r) => r.error || r.status !== 200).map((r) => `${r.path} ${r.error ?? r.status}`));
const good = rows.filter((r) => !r.error);
say("console errors", good.filter((r) => r.errors.length).map((r) => `${r.path} ${r.errors[0]}`));
say("failed requests", good.filter((r) => r.failed.length).map((r) => `${r.path} ${r.failed.join(", ")}`));
say("sideways scrolling", good.filter((r) => Object.keys(r.over).length).map((r) => `${r.path} ${JSON.stringify(r.over)}`));
const ax = {}; for (const r of good) for (const a of r.axe) (ax[`${a.id} | ${a.html} | ${a.why}`] ??= []).push(r.path);
say("axe", Object.entries(ax).map(([k, v]) => `${v.length} pages (${v[0]}) ${k}`));
say("heading count or order", good.filter((r) => r.h1 !== 1 || r.skips).map((r) => `${r.path} h1 ${r.h1} skips ${r.skips}`));
say("title over 65", good.filter((r) => r.title.length > 65).map((r) => `${r.title.length} ${r.path} ${r.title}`));
say("description not 70 to 165", good.filter((r) => r.desc.length < 70 || r.desc.length > 165).map((r) => `${r.desc.length} ${r.path}`));
const dup = (k) => Object.entries(Object.groupBy(good, (r) => r[k])).filter(([, l]) => l.length > 1).map(([v, l]) => `${v} ← ${l.map((r) => r.path).join(", ")}`);
say("duplicate titles", dup("title")); say("duplicate descriptions", dup("desc"));
say("canonical mismatch", good.filter((r) => !r.canonical || new URL(r.canonical).pathname !== r.path).map((r) => `${r.path} ${r.canonical}`));
say("layout shift over 0.1", good.filter((r) => r.cls > 0.1).map((r) => `${r.path} ${r.cls.toFixed(2)}`));
say("tiny targets", good.filter((r) => r.small).map((r) => `${r.path} ${r.small}`));
say("heaviest", [...good].sort((a, b) => Object.values(b.kb).reduce((x, y) => x + y, 0) - Object.values(a.kb).reduce((x, y) => x + y, 0)).slice(0, 10).map((r) => `${r.path} ${JSON.stringify(r.kb)} LCP ${r.lcp}`));
say("most script", [...good].sort((a, b) => b.kb.js - a.kb.js).filter((_, i) => i < 6 || i > good.length - 3).map((r) => `${r.path} ${r.kb.js}kB`));
