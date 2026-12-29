/** Checks the Marketing Studio rules: every business, goal, budget and website answer must give a usable preview and a complete example. */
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
const { businesses, customModels, goalsFor, fundings } = await import("../src/data/studio/businesses.ts");
const { creatives, customCreative, thoughts } = await import("../src/data/studio/creative.ts");
const { getService } = await import("../src/data/services.ts");
const glyphs = readFileSync(resolve(root, "src/components/studio/StudioGlyph.tsx"), "utf8");

let checks = 0;
const fails = new Set();
const ok = (cond, msg) => { checks++; if (!cond) fails.add(msg); };

const types = [...businesses.map((b) => ({ business: b.id })), ...customModels.map((m) => ({ business: "custom", customText: "Dog grooming van", customModel: m.model }))];
for (const t of types) {
  if (t.business !== "custom") ok(new RegExp(`\\n  "?${t.business}"?: "M`).test(glyphs), `no icon for ${t.business}`);
  const model = S.businessOf({ ...S.emptyProfile, ...t }).model;
  ok(goalsFor[model].length === 4 && new Set(goalsFor[model]).size === 4, `${model}: four different goals`);
  for (const goal of goalsFor[model]) for (const funding of ["", ...fundings.map((x) => x.id)]) for (const website of ["", "Yes", "Being built", "No"]) {
    const p = { ...S.emptyProfile, ...t, goal, offer: "Something good", funding, website };
    const where = `${t.business}/${t.customModel ?? ""}/${goal}/budget ${funding || "blank"}/site ${website || "blank"}`;
    const rec = S.chosenChannels(p);
    const paid = rec.filter((id) => S.channels[id].paid);
    ok(rec.length >= 2 && rec.length <= 4 && new Set(rec).size === rec.length, `${where}: ${rec.length} channels`);
    ok(S.channels[rec[0]].format, `${where}: ${rec[0]} has no example`);
    if (funding === "none" || funding === "organic") ok(paid.length === 0, `${where}: paid channel without an ad budget`);
    else ok(paid.length <= (funding === "paid" || funding === "both" ? 2 : 1), `${where}: ${paid.length} paid channels`);
    if (website === "No") ok(!rec.includes("retargeting") && !rec.includes("cro"), `${where}: needs a website`);
    ok(["post", "search", "clip", "story"].includes(S.formatOf(rec[0], model)), `${where}: unknown format`);
    ok(S.servicesFor(p).length && S.servicesFor(p).every((x) => getService(x)?.status === "published"), `${where}: unknown service`);
    ok(S.approach(p, S.businessOf(p)).length > 40 && S.brief(p).length > 60 && S.brief(p).length < 4000, `${where}: preview text`);
    ok(S.firstGap(p, "next") === "next", `${where}: cannot reach the last step`);
  }
}

// Every type has a complete sample campaign.
const samples = [...businesses.map((b) => [b.id, b.model, creatives[b.id]]), ...customModels.map((m) => [`custom ${m.model}`, m.model, customCreative("Dog grooming that comes to your door, anywhere in the county")])];
for (const [id, model, c] of samples) {
  ok(c, `${id}: no sample campaign`);
  if (!c) continue;
  ok(c.shots.length >= 2 && c.finds.length >= 2, `${id}: needs two photos and two searches`);
  for (const x of c.shots) ok(existsSync(resolve(root, `public/studio/${x.img}.jpg`)) && x.alt.length > 15 && x.head.length <= 34, `${id}: photo ${x.img}`);
  if (c.product) ok(existsSync(resolve(root, `public/studio/${c.product}.jpg`)), `${id}: product photo`);
  for (const x of c.finds) ok(x.head.length <= 30 && x.text.length <= 90, `${id}: search "${x.head}" is ${x.head.length}/30 and ${x.text.length}/90`);
  ok(c.back[0].length <= 40 && c.back[1].length <= 90, `${id}: return message is too long`);
  if (model === "store") ok(c.price, `${id}: price`);
  if (model === "signup") ok(c.steps?.length === 3, `${id}: first screen`);
  if (model === "join") ok(c.event?.length === 2 && c.chat?.length === 3, `${id}: event and chat`);
  if (model === "audience") ok(c.next && c.chat?.length === 3, `${id}: next post and chat`);
  ok(thoughts[model].length === 3, `${model}: stops`);
  ok(!/—/.test(JSON.stringify(c)), `${id}: long dash`);
}

// Goals and budget steer the preview.
const rec = (x) => S.chosenChannels({ ...S.emptyProfile, offer: "x", ...x });
ok(rec({ business: "clothing", goal: "repeat" }).includes("email"), "repeat customers needs email");
ok(rec({ business: "discord", goal: "community" })[0] === "community", "Discord should lead with community");
ok(rec({ business: "salon", goal: "bookings" })[0] === "google", "salon bookings should lead with Google");
ok(rec({ business: "clothing", goal: "sales", funding: "paid" })[0] === "meta", "clothing sales should lead with Meta");

// Switching business drops only the old type's answers, and a goal that no longer applies.
const store = { ...S.emptyProfile, business: "clothing", goal: "repeat", name: "Loom", answers: { avgPrice: "40", hasStore: "Yes" } };
const same = S.switchBusiness(store, "beauty");
ok(same.answers.avgPrice === "40" && same.name === "Loom" && same.goal === "repeat", "shop to shop keeps shared answers");
ok(Object.keys(S.switchBusiness(store, "salon").answers).length === 0, "shop to salon drops shop answers");
ok(S.switchBusiness({ ...store, goal: "sales" }, "salon").goal === "bookings", "a goal that no longer applies is replaced");
ok(S.switchBusiness(store, "custom", "").goal === "", "no goal before the way of buying is known");

// Validation.
const bad = (step, x) => Object.keys(S.problems(step, { ...S.emptyProfile, ...x }));
ok(bad("business", {}).includes("business"), "business is required");
ok(bad("business", { business: "custom" }).length === 2, "custom business needs a description and a way of buying");
ok(bad("business", { business: "salon" }).includes("goal"), "a goal is required");
ok(bad("details", { offer: "a" }).includes("offer"), "offer is required");
ok(bad("details", { offer: "shirts" }).length === 0, "budget and details can be skipped");
ok(bad("details", { offer: "shirts", answers: { avgPrice: "cheap" } }).includes("avgPrice"), "price must be a number");
ok(bad("details", { offer: "shirts", answers: { avgPrice: "1,200.50" } }).length === 0, "1,200.50 is a price");
ok(S.firstGap(S.emptyProfile, "preview") === "business", "preview cannot open before the business is known");

if (fails.size) {
  console.error(`${fails.size} problem(s):`);
  [...fails].slice(0, 30).forEach((f) => console.error(" x " + f));
  process.exit(1);
}
console.log(`Marketing Studio: ${types.length} business types, ${checks} checks passed.`);
