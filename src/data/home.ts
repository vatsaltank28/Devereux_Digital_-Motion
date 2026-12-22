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
    { title: "Discover", description: "We understand your goals, challenges and requirements.", receive: "Requirements and project brief" },
    { title: "Strategize", description: "We develop the direction and your project roadmap.", receive: "Recommended solution and roadmap" },
    { title: "Create", description: "We design and develop the solution to the agreed scope.", receive: "Design, development or implementation" },
    { title: "Refine", description: "We review, test and improve the deliverables with you.", receive: "Testing, revisions and approval" },
    { title: "Launch & Grow", description: "We launch the solution and provide any agreed ongoing support.", receive: "Final delivery, handover and optional support" },
  ] satisfies ProcessStep[],
} as const;

export const finalCta = {
  headline: "Your Next Big Idea Starts Here.",
  description:
    "From building digital platforms and powerful brands to implementing intelligent automation and driving growth, we’re ready to help bring your next project to life.",
} as const;

