import { getService } from "./services";
import { aiMenuGroups, navDesc, resourceLinks, serviceGroups } from "./nav";

export interface DesktopNavData {
  groups: { title: string; items: { slug: string; title: string; desc: string }[] }[];
  resources: { title: string; desc: string; href: string }[];
  aiGroups: { title: string; items: { slug: string; title: string; desc: string; href: string }[] }[];
}

/** Built on the server so the header does not ship the full service and portfolio data to the browser. */
export const desktopNavData: DesktopNavData = {
  groups: serviceGroups.map((g) => ({
    title: g.title,
    items: g.slugs.flatMap((slug) => {
      const s = getService(slug);
      return s ? [{ slug, title: s.title, desc: navDesc[slug] ?? s.bestFor ?? s.shortDescription }] : [];
    }),
  })),
  resources: resourceLinks,
  aiGroups: aiMenuGroups.map((g) => ({ title: g.title, items: g.items.map(({ slug, title, desc, href }) => ({ slug, title, desc, href })) })),
};
