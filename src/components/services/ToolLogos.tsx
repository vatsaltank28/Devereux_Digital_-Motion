import { toolsForService, type Tool } from "@/data/tools";
import { ServiceSection } from "./ServiceSection";

/** Official full-colour mark. Its parent supplies the white tile. */
export function ToolMark({ tool, size = 28 }: { tool: Tool; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- tiny static brand marks, no optimisation needed
  return <img src={tool.logo} alt="" width={size} height={size} loading="lazy" decoding="async" className="tool-img" />;
}

/** Software and platforms used for a service: official brand marks in a compact grid. */
export function ToolLogos({ slug }: { slug: string }) {
  const tools = toolsForService(slug);
  if (tools.length === 0) return null;
  return (
    <ServiceSection id="tools" label="Toolkit" title="Platforms we work with">
      <ul className="tool-grid">
        {tools.map((t) => (
          <li key={t.name} className="tool-item">
            <span className="tool-tile"><ToolMark tool={t} /></span>
            <span className="tool-name">{t.name}</span>
          </li>
        ))}
      </ul>
    </ServiceSection>
  );
}
