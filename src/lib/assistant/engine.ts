/**
 * Question matching for the site assistant. Pure functions, no network and no AI model: a typed question
 * is scored against approved topics (data/assistant.ts) and anything that does not clearly match is declined.
 */

export interface AssistantLink {
  label: string;
  href: string;
}

/** Small things the assistant can do on the page itself. */
export type AssistantAction = "toggle-theme" | "cookie-settings";

export interface Answer {
  text: string[];
  links?: AssistantLink[];
  action?: { label: string; run: AssistantAction };
  /** Questions offered as tappable chips under the answer. */
  suggestions?: string[];
}

export interface Reply extends Answer {
  /** Topic id, or "fallback" when the question is outside what we can answer. */
  topic: string;
  /** Service the reply was about, kept so "how much is it?" works as a follow up. */
  service?: string;
}

export interface Topic {
  id: string;
  /** Each entry is a word, or a set of words that must all appear. Longer sets count for more. */
  terms: string[];
  answer: Answer;
  /** Answer for one service, used when the visitor names one (or is already discussing one). */
  forService?: (slug: string) => Answer | null;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  service?: string;
}

export interface ServiceEntry {
  slug: string;
  aliases: string[];
  answer: Answer;
}

export interface Knowledge {
  topics: Topic[];
  services: ServiceEntry[];
  faqs: FaqEntry[];
  /** Words that mark a question as unrelated, whatever else it contains. */
  offTopic: string[];
  fallback: Answer;
}

export interface Context {
  /** Service from the previous reply, or the service page being viewed. */
  service?: string;
}

const STOP = new Set(
  (
    "a an the and or but if of to in on at for with from by as is are was were be been am do does did can could would should will shall may might " +
    "i me my we us our you your it its this that these those there here please kindly just so some any have has had get got want need like " +
    "know tell let lets hey hi hello ok okay im id ive youre whats hows about what how which when who whom whose sir madam also very really where why find show see go open take give"
  ).split(" "),
);

const REWRITE: [RegExp, string][] = [
  [/\be[\s-]commerce\b/g, "ecommerce"],
  [/\bweb[\s-](site|page)(s?)\b/g, "web$1$2"],
  [/\bwhat'?s\s?app\b/g, "whatsapp"],
  [/\bhow much\b/g, "howmuch"],
  [/\bhow long\b/g, "howlong"],
  [/\b(can't|cant|cannot|won't|wont|doesn't|doesnt|isn't|isnt|unable|didn't|didnt|don't|dont|couldn't|couldnt)\b/g, "not"],
];

function stem(word: string): string {
  let w = word;
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ies")) w = `${w.slice(0, -3)}y`;
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  return w.length > 4 && w.endsWith("e") ? w.slice(0, -1) : w;
}

function words(text: string): string[] {
  let t = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’‘]/g, "'");
  for (const [from, to] of REWRITE) t = t.replace(from, to);
  return t.replace(/'/g, "").split(/[^a-z0-9]+/).filter(Boolean);
}

/** True when two words differ by at most `max` edits (a swapped pair of letters counts as one). */
function within(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let before: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min(prev[j]! + 1, row[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, before[j - 2]! + 1);
      row.push(d);
    }
    before = prev;
    prev = row;
  }
  return prev[b.length]! <= max;
}

/** Exact match, or a small typo in a longer word. The first letter must agree, which avoids most false hits. */
function same(a: string, b: string): boolean {
  if (a === b) return true;
  if (a[0] !== b[0]) return false;
  const shortest = Math.min(a.length, b.length);
  // Four letter words only forgive swapped letters ("prcie"), since one changed letter is often a different word.
  if (shortest === 4) return a.length === b.length && [...a].sort().join("") === [...b].sort().join("");
  return shortest >= 5 && within(a, b, shortest >= 8 ? 2 : 1);
}

/** Total score of the terms found in the question, and which words of the question they explain. */
function scoreTerms(tokens: string[], terms: string[][]) {
  const used = new Set<number>();
  let score = 0;
  for (const term of terms) {
    const at = term.map((w) => tokens.findIndex((t) => same(t, w)));
    if (!term.length || at.includes(-1)) continue;
    // One word 2, two words 5, three words 8: a specific phrase beats several loose words.
    score += term.length * 3 - 1;
    at.forEach((i) => used.add(i));
  }
  return { score, used };
}

/** Share of the meaningful words that must be understood before we answer at all. */
const MIN_COVERAGE = 0.34;
const FAQ_MATCH = 0.6;

export function createAssistant(k: Knowledge) {
  const parse = (t: string) => words(t).map(stem);
  const contentOf = (t: string) => [...new Set(words(t).filter((w) => !STOP.has(w)).map(stem))];
  const topics = k.topics.map((item) => ({ item, parsed: item.terms.map(parse) }));
  const services = k.services.map((item) => ({ item, parsed: item.aliases.map(parse) }));
  const faqs = k.faqs.map((item) => ({ item, key: words(item.question).join(" "), tokens: contentOf(item.question) }));
  const offTopic = k.offTopic.map(parse);
  const fallback = (): Reply => ({ ...k.fallback, topic: "fallback" });

  return function reply(question: string, ctx: Context = {}): Reply {
    const raw = words(question);
    const tokens = raw.map(stem);
    if (!tokens.length) return fallback();

    // A published question, word for word (this is what the suggestion chips send).
    const key = raw.join(" ");
    const exact = faqs.filter((f) => f.key === key);
    const published = exact.find((f) => f.item.service === ctx.service) ?? exact[0];
    if (published) return { topic: `faq:${published.item.id}`, text: [published.item.answer], service: published.item.service };

    if (offTopic.some((term) => term.every((w) => tokens.includes(w)))) return fallback();

    const best = <T,>(list: { item: T; parsed: string[][] }[]) =>
      list
        .map(({ item, parsed }) => ({ item, ...scoreTerms(tokens, parsed) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)[0];
    const service = best(services);
    const topic = best(topics);
    const slug = service?.item.slug ?? ctx.service;

    // Mostly unknown words means the question is about something else, even if one word matched.
    const meaningful = raw.flatMap((w, i) => (STOP.has(w) ? [] : [i]));
    const understood = meaningful.filter((i) => service?.used.has(i) || topic?.used.has(i)).length;
    const clear = !meaningful.length || understood / meaningful.length >= MIN_COVERAGE;

    // "How much does Branding cost?" names both a service and a topic we can answer for it.
    const named = service && clear ? topic?.item.forService?.(service.item.slug) : null;
    if (named && topic) return { ...named, topic: topic.item.id, service: slug };

    const asked = contentOf(question);
    const faq = faqs
      .map((f) => {
        const shared = f.tokens.filter((w) => asked.some((a) => same(a, w))).length;
        const bonus = f.item.service && f.item.service === slug ? 0.1 : 0;
        return { item: f.item, score: shared < 2 ? 0 : shared / (f.tokens.length + asked.length - shared) + bonus };
      })
      .sort((a, b) => b.score - a.score)[0];
    if (faq && faq.score >= FAQ_MATCH) return { topic: `faq:${faq.item.id}`, text: [faq.item.answer], service: faq.item.service };

    if (!clear) return fallback();
    if (topic) {
      const specific = !service && slug ? topic.item.forService?.(slug) : null;
      if (!service || topic.score >= service.score) {
        return { ...(specific ?? topic.item.answer), topic: topic.item.id, service: slug };
      }
    }
    if (service) return { ...service.item.answer, topic: `service:${service.item.slug}`, service: service.item.slug };
    return fallback();
  };
}
