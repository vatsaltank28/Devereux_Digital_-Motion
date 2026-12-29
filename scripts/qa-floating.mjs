#!/usr/bin/env node
/**
 * Scrolls pages in small steps at five sizes and reports what the floating buttons sit on.
 *   PLAYWRIGHT=/path/to/node_modules/playwright BASE_URL=http://localhost:3210 node scripts/qa-floating.mjs [path,path]
 * Below 1024px the buttons share a solid bar, so there the check is that the bar is opaque, full width, and never hides a focused control.
 * "control" = a link, button or field is under a floating button once scrolling stops. "text" = visible words are.
 */
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
const BASE = process.env.BASE_URL ?? "http://localhost:3210";
const PATHS = (process.argv[2] ?? "/,/services/paid-advertising,/contact,/marketing-studio,/work/nexora,/work,/services/web-design-development,/faq,/privacy,/work/reloop").split(",");
const ONLY = process.env.SIZES?.split(",");
const SIZES = { desktop: [1920, 1080], laptop: [1366, 768], tablet: [820, 1180], "large phone": [430, 932], "small phone": [360, 640] };
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? "chrome" });
const seen = {}; let stops = 0;
await Promise.all(Object.entries(SIZES).filter(([s]) => !ONLY || ONLY.includes(s)).map(async ([size, [width, height]]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: "reduce" });
  await ctx.addInitScript(() => localStorage.setItem("dd-cookie-consent", '{"statistics":false,"marketing":false}'));
  await ctx.route("**/*", (r) => r.request().url().startsWith(BASE) && r.request().method() === "GET" ? r.continue() : r.abort());
  for (const path of PATHS) {
    const p = await ctx.newPage(); await p.goto(BASE + path, { waitUntil: "load" }); await p.waitForSelector(".as-root", { state: "attached", timeout: 5000 }).catch(() => {}); await p.waitForTimeout(300);
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      await p.evaluate(([i, n]) => scrollTo({ top: ((document.documentElement.scrollHeight - innerHeight) * i) / n, behavior: "instant" }), [i, steps]); await p.waitForTimeout(620); stops++;
      if (width < 1024) {
        const bar = await p.evaluate(() => { const s = getComputedStyle(document.querySelector(".pr-root"), "::before"); return { solid: !/rgba\(.*, 0?\.?\d*\)|transparent/.test(s.backgroundColor), full: parseFloat(s.width) >= document.querySelector("body > header").getBoundingClientRect().width - 1, h: parseFloat(s.height), away: s.translate !== "none" && !/^0px( 0px)?$/.test(s.translate), inside: [".pr-tab", ".wa-fab", ".as-fab"].every((q) => { const e = document.querySelector(q); if (!e) return true; const b = e.getBoundingClientRect(); return e.offsetTop >= innerHeight - parseFloat(s.height) - 1 && b.left >= 0 && b.right <= innerWidth; }) }; });
        if (!bar.solid || !bar.full || !bar.inside) (seen[`${size} | bar | control`] ??= []).push(`${path} ${JSON.stringify(bar)}`);
        if (i > 1 && i < steps && !bar.away) (seen[`${size} | bar shown while reading down | control`] ??= []).push(path);
        if (i === steps && bar.away) (seen[`${size} | bar missing at the end | control`] ??= []).push(path);
        continue;
      }
      const hits = await p.evaluate(() => {
        const out = []; const area = document.querySelector("#site-content");
        for (const [name, sel] of [["proposal", ".pr-tab"], ["whatsapp", ".wa-fab"], ["assistant", ".as-fab"], ["greeting", ".as-bubble"], ["top", ".to-top"]]) {
          const f = document.querySelector(sel); if (!f || !f.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
          const b = f.getBoundingClientRect(); if (b.right < 4 || b.left > innerWidth - 4 || b.top > innerHeight - 4) continue;
          const over = (r) => r.width > 0 && r.left < b.right - 3 && r.right > b.left + 3 && r.top < b.bottom - 3 && r.bottom > b.top + 3;
          const c = [...area.querySelectorAll("a,button,input,select,textarea,summary")].find((e) => e.checkVisibility({ visibilityProperty: true }) && over(e.getBoundingClientRect()) && getComputedStyle(e).position !== "absolute");
          if (c) { out.push([name, "control", (c.innerText || c.name || c.tagName).trim().slice(0, 28)]); continue; }
          const w = document.createTreeWalker(area, NodeFilter.SHOW_TEXT); let t = "";
          for (let n; (n = w.nextNode()); ) { if (!n.textContent.trim() || !n.parentElement.checkVisibility({ visibilityProperty: true })) continue; const g = document.createRange(); g.selectNodeContents(n); if ([...g.getClientRects()].some(over)) { t = n.textContent.trim().slice(0, 28); break; } }
          if (t) out.push([name, "text", t]);
        }
        return out;
      });
      for (const [n, kind, what] of hits) (seen[`${size} | ${n} | ${kind}`] ??= []).push(`${path} “${what}”`);
    }
    await p.close();
  }
}));
await browser.close(); console.log(`${stops} stops`); for (const k of Object.keys(seen).sort()) console.log(`${k}: ${seen[k].length}  e.g. ${seen[k].slice(0, 2).join(" ; ")}`);
process.exit(Object.keys(seen).some((k) => k.endsWith("control")) ? 1 : 0);
