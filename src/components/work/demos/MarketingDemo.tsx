"use client";

import dynamic from "next/dynamic";
import { useState, type ComponentType } from "react";
import type { DemoProps } from "./kit";
import "@/styles/solutions.css";
import "@/styles/marketing-demos.css";

// Each case study only loads its own demo.
const DEMOS: Record<string, ComponentType<DemoProps>> = {
  nexora: dynamic(() => import("./NexoraDemo").then((m) => m.NexoraDemo)),
  aurelle: dynamic(() => import("./AurelleDemo").then((m) => m.AurelleDemo)),
  "vortex-hub": dynamic(() => import("./VortexDemo").then((m) => m.VortexDemo)),
  "stratford-consulting": dynamic(() => import("./StratfordDemo").then((m) => m.StratfordDemo)),
};

export function MarketingDemo({ slug }: { slug: string }) {
  const [run, setRun] = useState(0);
  const Demo = DEMOS[slug];
  return Demo ? <Demo key={run} onRestart={() => setRun((n) => n + 1)} /> : null;
}
