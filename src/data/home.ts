import type { ProcessStep, TitledText } from "./types";

/**
 * Homepage copy. Everything here is editable placeholder-grade copy based on the PRD/brief.
 * no invented years, client counts, awards or results (PRD §8 H03).
 */
export const hero = {
  headlineLines: ["Digital experiences", "that move ideas", "forward."],
  description:
    "Devereux Digitals is a full service digital agency. We design, build and promote websites, stores, campaigns, content and smart business tools for companies that want to be taken seriously online.",
} as const;

export const whyUs = {
  statement: "We put the work first, then make it hard to ignore.",
  intro:
    "Good digital work is rarely about one clever idea. It is a series of clear decisions, made in the right order, by people who care how the result performs.",
  differentiators: [
    {
      title: "Strategy before surface",
      description:
        "We start with what the work needs to do for your business, then design and build towards it.",
    },
    {
      title: "Craft in the details",
      description:
        "Typography, spacing, motion and copy are treated as part of the product, not a finishing coat.",
    },
    {
      title: "Performance is part of the brief",
      description:
        "Speed, accessibility and responsive behavior are checked throughout, not added at the end.",
    },
    {
      title: "Clear collaboration",
      description:
        "Defined stages, shared checkpoints and plain language updates keep everyone aligned.",
    },
  ] satisfies TitledText[],
} as const;

export const howWeWork = {
  title: "How we work",
  intro:
    "Every service follows the same backbone, adapted to the job. Details change; the discipline doesn’t.",
  steps: [
    { title: "Discover", description: "We start by listening: what you want, what is in the way and what the project needs.", receive: "You get a written brief with the requirements." },
    { title: "Strategize", description: "We work out the right direction before anyone starts building.", receive: "You get our recommended solution and a roadmap." },
    { title: "Create", description: "We design, develop or implement what we agreed.", receive: "The scope stays in front of us the whole way." },
    { title: "Refine", description: "We test the work and go through it with you.", receive: "You ask for revisions, and nothing is final until you approve it." },
    { title: "Launch & Grow", description: "We put it live and hand everything over.", receive: "If you want us to stay on, we can agree ongoing support." },
  ] satisfies ProcessStep[],
} as const;

export const finalCta = {
  headline: "Your Next Big Idea Starts Here.",
  description:
    "From building digital platforms and powerful brands to implementing intelligent automation and driving growth, we’re ready to help bring your next project to life.",
} as const;

