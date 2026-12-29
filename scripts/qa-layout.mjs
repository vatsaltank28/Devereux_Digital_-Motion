#!/usr/bin/env node
/**
 * Every sitemap page at five screen sizes: sideways scrolling, cut off text, controls on top of each other, tap areas under 24px.
 *   PLAYWRIGHT=... BASE_URL=http://localhost:3210 node scripts/qa-layout.mjs
 */
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
const BASE = process.env.BASE_URL ?? "http://localhost:3210";
const paths = [...(await (await fetch(BASE + "/sitemap.xml")).text()).matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/").concat("/team", "/careers", "/partners");
const ONLY = process.env.SIZES?.split(",");
const SIZES = { desktop: [1920, 1080], laptop: [1366, 768], tablet: [820, 1180], "large phone": [430, 932], "small phone": [360, 640] };
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? "chrome" }); const found = {}; let n = 0;
const note = (k, v) => (found[k] ??= new Set()).add(v);
await Promise.all(Object.entries(SIZES).filter(([s]) => !ONLY || ONLY.includes(s)).map(async ([size, [width, height]]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: width < 900, hasTouch: width < 900, reducedMotion: "reduce" });
  await ctx.addInitScript(() => localStorage.setItem("dd-cookie-consent", '{"statistics":false,"marketing":false}'));
  await ctx.route("**/*", (r) => r.request().url().startsWith(BASE) && r.request().method() === "GET" && !/^(image|media)$/.test(r.request().resourceType()) ? r.continue() : r.abort());
  const p = await ctx.newPage();
  for (const path of paths) {
    const res = await p.goto(BASE + path, { waitUntil: "domcontentloaded" }); n++;
    if (!res.ok()) { note(`${size}: not loaded`, path); continue; }
    await p.addStyleTag({ content: "main > section { content-visibility: visible !important }" }); await p.waitForTimeout(120);
    const r = await p.evaluate(() => {
      const out = []; const vis = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) out.push(["sideways scrolling", ""]);
      const name = (e) => (e.innerText || e.getAttribute("aria-label") || e.name || e.className || e.tagName).toString().trim().slice(0, 40);
      const area = document.querySelector("#site-content");
      for (const e of area.querySelectorAll("h1,h2,h3,h4,p,li,dt,dd,a,button,span,td,th,label,summary,b")) {
        if (!vis(e) || ![...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) continue;
        const s = getComputedStyle(e); if (e.scrollWidth > e.clientWidth + 2 && /hidden|clip/.test(s.overflowX) && s.textOverflow !== "ellipsis" && e.clientWidth > 2) out.push(["cut off text", name(e)]);
      }
      const c = [...area.querySelectorAll("a,button,input,select,textarea,summary")].filter((e) => vis(e) && !e.closest("[aria-hidden=true],[inert]"));
      for (const e of c) { const b = e.getBoundingClientRect(); const inline = getComputedStyle(e).display === "inline"; if (!inline && b.width > 1 && b.height > 1 && (b.width < 24 || b.height < 24) && !e.closest("label") && !/checkbox|radio|range/.test(e.type ?? "")) out.push(["tap area under 24px", `${name(e)} ${Math.round(b.width)}x${Math.round(b.height)}`]); }
      const big = c.filter((e) => /^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(e.tagName) || e.classList.contains("btn")).map((e) => [e, e.getBoundingClientRect()]).filter(([e, b]) => b.width > 4 && getComputedStyle(e).position === "static" && !e.closest(".md-steps") /* scrolls inside its own box */);
      for (let i = 0; i < big.length; i++) for (let j = i + 1; j < Math.min(big.length, i + 12); j++) { const [x, a] = big[i], [y, b] = big[j]; if (x.contains(y) || y.contains(x)) continue; if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 6 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 6) out.push(["controls overlap", `${name(x)} / ${name(y)}`]); }
      return out;
    });
    for (const [k, v] of r) note(`${size}: ${k}`, `${path} ${v}`);
  }
  await ctx.close();
}));
await browser.close(); console.log(`${n} page views`); for (const k of Object.keys(found).sort()) { const vals = [...found[k]].filter((v) => !process.env.SKIP || !new RegExp(process.env.SKIP).test(v)); console.log(`${k}: ${vals.length}\n   ${vals.slice(0, Number(process.env.SHOW ?? 5)).join("\n   ")}`); }
