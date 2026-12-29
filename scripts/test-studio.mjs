/** Checks the Marketing Studio rules: every business, goal, budget and website answer must give a usable plan. */
import { registerHooks } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
registerHooks({
  resolve(spec, ctx, next) {
    if (!spec.startsWith("@/") && !spec.startsWith(".")) return next(spec, ctx);
    const base = spec.startsWith("@/") ? resolve(root, "src", spec.slice(2)) : resolve(dirname(fileURLToPath(ctx.parentURL)), spec);
    const file = [base, `${base}.ts`, resolve(base, "index.ts")].find((f) => /\.\w+$/.test(f) && existsSync(f));
    return file ? next(pathToFileURL(file).href, ctx) : next(spec, ctx);
  },
});

const S = await import("../src/data/studio/strategy.ts");
const { businesses, customModels, objectives, budgetLabel, currencies } = await import("../src/data/studio/businesses.ts");
const { getService } = await import("../src/data/services.ts");
const glyphs = readFileSync(resolve(root, "src/components/studio/StudioGlyph.tsx"), "utf8");

let checks = 0;
const fails = new Set();
const ok = (cond, msg) => { checks++; if (!cond) fails.add(msg); };

const types = [...businesses.map((b) => ({ business: b.id })), ...customModels.map((m) => ({ business: "custom", customText: "Dog grooming van", customModel: m.model }))];
for (const t of types) {
  if (t.business !== "custom") ok(new RegExp(`\\n  "?${t.business}"?: "M`).test(glyphs), `no icon for ${t.business}`);
  for (const goal of objectives) for (const budget of [null, -1, 0, 1, 2, 3, 4, 5]) for (const website of ["", "Yes", "Being built", "No"]) {
    const p = { ...S.emptyProfile, ...t, goals: [goal.id], primary: goal.id, offer: "Something good", budget, website };
    const where = `${t.business}/${t.customModel ?? ""}/${goal.id}/budget ${budget}/site ${website || "blank"}`;
    const advice = S.advise(p);
    const rec = advice.filter((a) => a.recommended).map((a) => a.id);
    ok(advice.length === 12 && new Set(advice.map((a) => a.id)).size === 12, `${where}: every channel listed once`);
    ok(rec.length >= 2 && rec.length <= 5, `${where}: ${rec.length} channels recommended`);
    ok(advice.every((a) => a.why?.length > 20), `${where}: missing reason`);
    if (budget === 0) ok(!rec.some((id) => S.channels[id].paid), `${where}: paid channel without ad spend`);
    if (website === "No") ok(!rec.includes("retargeting") && !rec.includes("cro"), `${where}: needs a website`);
    ok(S.servicesFor(p).length && S.servicesFor(p).every((s) => getService(s.slug)?.status === "published"), `${where}: unknown service`);
    ok(S.approach(p, S.businessOf(p)).length > 40 && S.brief(p).length > 60 && S.brief(p).length < 4000, `${where}: plan text`);
    ok(S.firstGap(p, "campaign") === "campaign", `${where}: cannot reach the campaign`);
  }
}

// Goals steer the plan.
const rec = (x) => S.chosenChannels({ ...S.emptyProfile, offer: "x", ...x });
ok(rec({ business: "clothing", goals: ["repeat"], primary: "repeat" }).includes("email"), "repeat customers needs email");
ok(rec({ business: "discord", goals: ["community"], primary: "community" })[0] === "community", "Discord should lead with community");
ok(rec({ business: "salon", goals: ["bookings"], primary: "bookings" }).includes("google"), "salon bookings needs Google");

// Switching business drops only the old type's answers.
const store = { ...S.emptyProfile, business: "clothing", name: "Loom", answers: { avgPrice: "40", hasStore: "Yes" }, channels: ["seo"] };
const same = S.switchBusiness(store, "beauty");
ok(same.answers.avgPrice === "40" && same.name === "Loom" && same.channels === null, "shop to shop keeps shared answers");
ok(Object.keys(S.switchBusiness(store, "salon").answers).length === 0, "shop to salon drops shop answers");

// Validation.
const bad = (step, x) => Object.keys(S.problems(step, { ...S.emptyProfile, ...x }));
ok(bad("business", {}).includes("business"), "business is required");
ok(bad("business", { business: "custom" }).length === 2, "custom business needs a description and a way of buying");
ok(bad("goals", {}).includes("goals"), "a goal is required");
ok(bad("offer", { offer: "a" }).includes("offer"), "offer is required");
ok(bad("offer", { offer: "shirts", answers: { avgPrice: "cheap" } }).includes("avgPrice"), "price must be a number");
ok(bad("offer", { offer: "shirts", answers: { avgPrice: "1,200.50" } }).length === 0, "1,200.50 is a price");
for (const s of ["audience", "presence", "budget"]) ok(bad(s, {}).length === 0, `${s} can be skipped`);
ok(S.firstGap(S.emptyProfile, "plan") === "business", "plan cannot open before the business is known");
for (const c of Object.keys(currencies)) for (const t of [-1, 0, 1, 2, 3, 4, 5]) ok(!/undefined|NaN/.test(budgetLabel(t, c)), `budget label ${c} ${t}`);

if (fails.size) {
  console.error(`${fails.size} problem(s):`);
  [...fails].slice(0, 30).forEach((f) => console.error(" x " + f));
  process.exit(1);
}
console.log(`Marketing Studio: ${types.length} business types, ${checks} checks passed.`);
