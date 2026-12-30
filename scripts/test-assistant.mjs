/** Checks the site assistant: right topic per question, polite refusal of unrelated ones, no dead chips or links. */
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// Resolve the project's "@/..." alias and extensionless TypeScript imports.
registerHooks({
  resolve(spec, ctx, next) {
    if (!spec.startsWith("@/") && !spec.startsWith(".")) return next(spec, ctx);
    const base = spec.startsWith("@/") ? resolve(root, "src", spec.slice(2)) : resolve(dirname(fileURLToPath(ctx.parentURL)), spec);
    const file = [base, `${base}.ts`, resolve(base, "index.ts")].find((f) => /\.\w+$/.test(f) && existsSync(f));
    return file ? next(pathToFileURL(file).href, ctx) : next(spec, ctx);
  },
});

const { createAssistant } = await import("../src/lib/assistant/engine.ts");
const { knowledge, startersFor } = await import("../src/data/assistant.ts");
const { activeCategories } = await import("../src/data/portfolio.ts");
const reply = createAssistant(knowledge);

const cases = [
  ["hi", "greeting"], ["Hello there", "greeting"], ["good morning", "greeting"], ["thank you so much", "thanks"], ["who are you?", "about-assistant"],
  ["what services do you offer", "services"], ["how much does a website cost?", "pricing", "web-design-development"], ["pricing for logo", "pricing", "branding-creative-design"],
  ["how much is it", "pricing"], ["webiste prcie", "pricing", "web-design-development"], ["i need an online store", "service:ecommerce-solutions"],
  ["do you do shopify?", "service:ecommerce-solutions"], ["can you run google ads for me", "service:paid-advertising"], ["i want a chatbot for my business", "service:ai-business-solutions"],
  ["where can I find your portfolio", "work"], ["show me your previous work", "work"], ["take me to the contact page", "contact"], ["how can i contact you", "contact"],
  ["I want to talk to a human", "contact"], ["where is the menu", "navigate"], ["help me find a page", "navigate"], ["go to home page", "home"], ["open blog", "insights"],
  ["are you hiring", "careers"], ["where are you located", "location"], ["book a call", "call"], ["Book a free call", "call"], ["how do i start a project", "start"],
  ["what is your refund policy", "refund"], ["can i cancel my monthly package", "cancel"], ["how do payments work", "payment"], ["how long does it take", "timeline"], ["my project is urgent", "timeline"],
  ["the form is not working", "form-help"], ["i can't submit the form", "form-help"], ["my enquiry won't send", "form-help"], ["did you receive my enquiry", "confirmation-help"],
  ["booking page is not opening", "booking-help"], ["the page is not loading", "loading-help"], ["website is very slow", "loading-help"], ["the video is not playing", "loading-help"],
  ["switch to dark mode", "theme-help"], ["how do i stop the snow", "motion-help"], ["text is too small", "readability-help"], ["change cookie settings", "cookie-help"],
  ["when will i hear back", "response-time"], ["can you guarantee results", "guarantee"], ["is my data safe", "privacy"], ["i am lost", "capabilities"], ["can i read client reviews", "reviews"],
  ["who is the founder", "about"], ["you are useless", "unkind"],
  // Unrelated: must be declined.
  ...[
    "what is the weather today", "who won the world cup", "write me a python script", "what is the price of bitcoin", "tell me a joke", "who is the president of america", "how do i cook pasta",
    "what is 25 times 4", "how tall is mount everest", "best phone to buy under 500", "asdkjh qwoeiu", "???", "is the earth flat",
    "what time does the train to boston leave", "who are you going to vote for", "recommend a good book about history",
  ].map((q) => [q, "fallback"]),
];

const problems = [];
for (const [q, topic, service] of cases) {
  const r = reply(q);
  if (r.topic !== topic) problems.push(`"${q}": expected ${topic}, got ${r.topic}`);
  else if (service && r.service !== service) problems.push(`"${q}": expected service ${service}, got ${r.service}`);
}

const follow = reply("how much is it?", { service: "ecommerce-solutions" });
if (!follow.text[0].includes("$249")) problems.push("follow up price should use the service being discussed");

for (const s of knowledge.services) {
  const chip = s.answer.suggestions[0];
  const r = reply(chip);
  if (r.topic !== "pricing" || r.service !== s.slug) problems.push(`"${chip}" should quote ${s.slug}, got ${r.topic} ${r.service}`);
}

const answers = [...knowledge.topics.map((t) => t.answer), ...knowledge.services.map((s) => s.answer), knowledge.fallback];
for (const s of knowledge.services) {
  for (const t of knowledge.topics) {
    const a = t.forService?.(s.slug);
    if (a) answers.push(a);
  }
}
const chips = new Set(answers.flatMap((a) => a.suggestions ?? []));
for (const p of ["/", "/contact", "/work", ...knowledge.services.map((s) => `/services/${s.slug}`)]) startersFor(p).forEach((c) => chips.add(c));
for (const c of chips) if (reply(c).topic === "fallback") problems.push(`chip leads nowhere: "${c}"`);

const pages = new Set(["/", "/services", "/work", "/insights", "/guides", "/resources", "/pricing", "/team", "/reviews", "/faq", "/careers", "/contact", "/privacy", "/terms", ...knowledge.services.map((s) => `/services/${s.slug}`)]);
for (const { href } of answers.flatMap((a) => a.links ?? [])) {
  if (!href.startsWith("/")) continue;
  const url = new URL(href, "http://x");
  if (!pages.has(url.pathname)) problems.push(`unknown page ${href}`);
  const cat = url.searchParams.get("category");
  if (cat && !activeCategories.some((c) => c.id === cat)) problems.push(`unknown work category ${href}`);
}

if (process.argv.includes("--chips")) for (const c of chips) console.log(`${c}  ->  ${reply(c).topic}`);
if (problems.length) {
  console.error(`${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`Assistant OK: ${cases.length} questions, ${chips.size} suggestions and ${answers.length} answers checked.`);
