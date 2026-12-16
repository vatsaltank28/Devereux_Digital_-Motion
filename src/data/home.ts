import type { TitledText } from "./types";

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

/** Homepage "Why Devereux Digitals?" section (client master brief). */
export const whyDevereux = {
  headline: "Why Devereux Digitals?",
  subhead: "One agency. Multiple capabilities. A more connected approach to digital growth.",
  description:
    "We bring together creativity, technology and strategy to help businesses build stronger digital experiences, solve practical challenges and move forward with confidence.",
  points: [
    { title: "Integrated expertise", description: "Design, development, marketing and business technology under one agency, so you get connected capabilities without coordinating several unrelated providers." },
    { title: "Strategy before execution", description: "Every engagement starts with your goals, requirements and desired outcomes. We understand the objective before deciding on the solution." },
    { title: "Technology with purpose", description: "Modern technology and practical automation that solve real business problems. Technology should create value, not unnecessary complexity." },
    { title: "Built around your business", description: "Each project is shaped by its requirements, audience, objectives and scope. No one-size-fits-all solutions." },
    { title: "Clear communication", description: "Defined milestones, transparent updates, structured feedback and clear expectations throughout the engagement." },
    { title: "Beyond delivery", description: "The relationship doesn’t have to end at launch. We can provide agreed support, maintenance, optimization and ongoing growth services." },
  ] satisfies TitledText[],
} as const;

export const howWeWork = {
  title: "How we work",
  intro:
    "Every service follows the same backbone, adapted to the job. Details change; the discipline doesn’t.",
  steps: [
    { title: "Discover", description: "We understand your goals, challenges and requirements." },
    { title: "Strategize", description: "We develop the direction and your project roadmap." },
    { title: "Create", description: "We design and develop the solution to the agreed scope." },
    { title: "Refine", description: "We review, test and improve the deliverables with you." },
    { title: "Launch & Grow", description: "We launch the solution and provide any agreed ongoing support." },
  ] satisfies TitledText[],
} as const;

export const finalCta = {
  headline: "Let’s turn your next idea into something valuable.",
  description:
    "Whether you’re building something new, improving an existing system or looking to grow your business, let’s discuss what you need.",
} as const;

