/**
 * Team page. WAITING ON THE CLIENT for names, roles and photographs.
 *
 * A group with no people shows two neutral "Profile coming soon" tiles, so nobody is invented.
 * To add someone: put the photo in /public/team and add { name, role, photo } to their group.
 * When every group is filled, remove `noindex` in app/team/page.tsx and add /team to sitemap.ts.
 */
export interface TeamMember { name: string; role: string; photo?: string }

export const team: { title: string; people: TeamMember[] }[] = [
  { title: "Leadership", people: [{ name: "Lorenzo Devereux", role: "Founder & CEO" }] },
  { title: "Engineering", people: [] },
  { title: "Design, content and marketing", people: [] },
  { title: "AI and automation", people: [] },
];
