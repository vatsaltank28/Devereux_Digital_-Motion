/** Checks the ad budget arithmetic and the campaign paths shown on the case studies. */
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
registerHooks({
  resolve(spec, ctx, next) {
    if (!spec.startsWith(".")) return next(spec, ctx);
    const base = resolve(dirname(fileURLToPath(ctx.parentURL)), spec);
    const file = [base, `${base}.ts`].find((f) => /\.\w+$/.test(f) && existsSync(f));
    return file ? next(pathToFileURL(file).href, ctx) : next(spec, ctx);
  },
});
const { breakEven } = await import("../src/data/adBudget.ts");
const { campaignFunnel, amount } = await import("../src/data/campaignFunnels.ts");
const { marketingCaseStudies } = await import("../src/data/marketingCaseStudies.ts");

// Worked by hand.
assert.deepEqual(breakEven({ type: "direct", sale: 60, margin: 50, repeat: 1, win: 25, spend: 1000, fee: 0 }), { worth: 30, total: 1000, customers: 34, enquiries: null, target: 1000 / 34 });
assert.deepEqual(breakEven({ type: "enquiry", sale: 1500, margin: 50, repeat: 1, win: 25, spend: 1000, fee: 249 }), { worth: 750, total: 1249, customers: 2, enquiries: 8, target: 125 });
assert.equal(breakEven({ type: "direct", sale: 100, margin: 10, repeat: 1, win: 25, spend: 100, fee: 0 }).customers, 10);

let n = 0;
for (const type of ["direct", "enquiry"]) for (let sale = 10; sale <= 10000; sale += 370) for (let margin = 5; margin <= 100; margin += 5) for (const repeat of [1, 3, 12]) for (const win of [5, 35, 100]) for (const spend of [100, 2300, 10000]) for (const fee of [0, 149, 399]) {
  const r = breakEven({ type, sale, margin, repeat, win, spend, fee }); n++;
  assert.ok(Number.isInteger(r.customers) && r.customers * r.worth >= r.total - 1e-6, "covers the cost");
  assert.ok(r.customers === 1 || (r.customers - 1) * r.worth < r.total + 1e-6, "no more customers than needed");
  if (type === "enquiry") assert.ok((r.enquiries * win) / 100 >= r.customers - 1e-6 && ((r.enquiries - 1) * win) / 100 < r.customers, "enquiries match the win rate");
}

for (const slug of Object.keys(marketingCaseStudies)) {
  const f = campaignFunnel(slug); let before = Infinity;
  assert.ok(f.length >= 4, slug);
  for (const s of f) { const v = amount(s.value); assert.ok(v > 0 && v < before, `${slug}: ${s.label} is smaller than the stage before`); before = v; n++; }
  // Rates published on the same page must agree with the path.
  const all = [...marketingCaseStudies[slug].tiles, ...marketingCaseStudies[slug].moreMetrics];
  for (const [stage, metric] of [["New registrations", "Registration conversion rate"], ["Orders generated", "Purchase conversion rate"], ["New members acquired", "Visit to join conversion"], ["Business enquiries", "Enquiry conversion rate"], ["Qualified leads", "Lead qualification rate"], ["Activated members", "Member activation rate"], ["Members retained at day 30", "30 day cohort retention"], ["Activated users", "Activation rate"]]) {
    const s = f.find((x) => x.label === stage), m = all.find((x) => x.label === metric); if (!s || !m) continue;
    const rate = metric.startsWith("30 day") ? (amount(s.value) / amount(f.find((x) => x.label === "New members acquired").value)) * 100 : s.rate;
    assert.ok(Math.abs(rate - parseFloat(m.value)) < 0.1 || Math.round(rate) === parseFloat(m.value), `${slug}: ${metric} ${m.value} but path gives ${rate.toFixed(2)}`); n++;
  }
}
assert.deepEqual(campaignFunnel("unknown"), []);
console.log(`Campaigns: ${n} checks passed.`);
