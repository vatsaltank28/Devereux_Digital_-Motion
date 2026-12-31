/**
 * The team, in the order the client gave (31 December 2026). The first three appear on the homepage; the team page shows all.
 * Photos are square head crops in /public/team. Someone without a photo shows their initials.
 */
export interface TeamMember { name: string; role?: string; location?: string; photo?: string }

export const team: TeamMember[] = [
  { name: "Lorenzo Devereux", role: "Founder & CEO" },
  { name: "Vatsal Tank", role: "Head Web Developer & Designer", photo: "/team/vatsal-tank.jpg" },
  { name: "Christopher Saburo", role: "Web Developer", location: "United Kingdom", photo: "/team/christopher-saburo.jpg" },
  { name: "Ubaid Hussain", role: "Branding & Graphics Specialist", photo: "/team/ubaid-hussain.jpg" },
  { name: "Aarush Sareen", role: "AI & Automation Specialist", photo: "/team/aarush-sareen.jpg" },
  { name: "Usama Aftab", role: "Video Editing Specialist", location: "Lahore, Pakistan", photo: "/team/usama-aftab.jpg" },
  { name: "Daniel Brooks", role: "AI & Automation Specialist", location: "United States", photo: "/team/daniel-brooks.jpg" },
  { name: "Johnrie Ellaga", role: "Web Developer & Software Engineer", location: "Philippines" },
  { name: "Ekram Shemsu", role: "Web Developer", location: "Ethiopia" },
  { name: "Pranjal Sharma", role: "Sales & Digital Marketing Specialist", location: "India", photo: "/team/pranjal-sharma.jpg" },
  { name: "Jeel Patel", role: "Senior Sales & Marketing Specialist", photo: "/team/jeel-patel.jpg" },
  { name: "Arthveer Singh Chauhan", role: "Sales & Digital Marketing Specialist", photo: "/team/arthveer-singh-chauhan.jpg" },
];

export const homeTeam = team.slice(0, 3);
export const initials = (name: string) => name.split(" ").map((w) => w[0]).join("");
