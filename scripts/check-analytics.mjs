#!/usr/bin/env node
/**
 * Shows which events the installed Google tag would send. Loads Google's public script, then stops every hit before it leaves
 * the browser, so nothing is recorded. Uses only a local build.   PLAYWRIGHT=... node scripts/check-analytics.mjs
 */
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
const BASE = process.env.BASE_URL ?? "http://localhost:3210";
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? "chrome" });
const run = async (statistics) => {
  const ctx = await browser.newContext(); const hits = []; let script = false;
  await ctx.addInitScript((s) => localStorage.setItem("dd-cookie-consent", JSON.stringify({ necessary: true, statistics: s, marketing: false })), statistics);
  await ctx.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (u.origin === BASE && r.request().method() === "GET") return r.continue();
    if (u.hostname === "www.googletagmanager.com" && u.pathname === "/gtag/js") { script = true; return r.continue(); }
    if (/collect/.test(u.pathname)) for (const line of (r.request().postData() ?? "").split("\n").concat(u.search)) { const q = new URLSearchParams(line); if (q.get("en")) hits.push(`${q.get("en")} ${[...q].filter(([k]) => /^epn?\./.test(k)).map(([k, v]) => `${k}=${v}`).join(" ")}`.trim()); }
    return r.abort();
  });
  const p = await ctx.newPage(); await p.goto(BASE + "/services/paid-advertising"); await p.mouse.wheel(0, 300); await p.waitForTimeout(3500);
  await p.locator("#budget input").first().scrollIntoViewIfNeeded(); await p.locator('#budget input[type="range"]').first().press("ArrowRight");
  await p.locator(".wa-fab").evaluate((e) => { e.addEventListener("click", (x) => x.preventDefault()); e.click(); });
  await p.waitForTimeout(6500);
  const pushed = await p.evaluate(() => window.dataLayer.filter((x) => typeof x.event === "string" && !x.event.startsWith("gtm.")).map((x) => JSON.stringify(x)));
  // The same event through the tag's own function, still blocked, to show the difference.
  const before = hits.length; await p.evaluate(() => window.gtag("event", "local_probe", { location: "test" })); await p.waitForTimeout(6500);
  await ctx.close(); return { statistics, googleScriptLoaded: script, pushedBySite: pushed, googleWouldSend: hits.slice(0, before), afterDirectCall: hits.slice(before) };
};
console.log(JSON.stringify(await Promise.all([run(true), run(false)]), null, 1)); await browser.close();
