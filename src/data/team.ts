/**
 * The team, in the order the client gave (31 December 2026). The first three appear on the homepage; the team page shows all.
 * Photos are square head crops in /public/team. Someone without a photo shows their initials.
 */
export interface TeamMember { name: string; role?: string; photo?: string }

export const team: TeamMember[] = [
  { name: "Lorenzo Devereux", role: "Founder & CEO" },
  { name: "Vatsal Tank", role: "Head Web Developer & Designer", photo: "/team/vatsal-tank.jpg" },
  { name: "Christopher Saburo", role: "Web Developer", photo: "/team/christopher-saburo.jpg" },
  { name: "Ubaid Hussain", role: "Branding & Graphics Specialist", photo: "/team/ubaid-hussain.jpg" },
  { name: "Aarush Sareen", role: "AI & Automation Specialist", photo: "/team/aarush-sareen.jpg" },
  { name: "Usama Aftab", role: "Video Editing Specialist", photo: "/team/usama-aftab.jpg" },
  { name: "Daniel Brooks", role: "AI & Automation Specialist", photo: "/team/daniel-brooks.jpg" },
  { name: "Johnrie Ellaga", role: "Web Developer & Software Engineer" },
  { name: "Ekram Shemsu", role: "Web Developer" },
  { name: "Pranjal Sharma", role: "Sales & Digital Marketing Specialist", photo: "/team/pranjal-sharma.jpg" },
  { name: "Jeel Patel", role: "Senior Sales & Marketing Specialist", photo: "/team/jeel-patel.jpg" },
  { name: "Arthveer Singh Chauhan", role: "Sales & Digital Marketing Specialist", photo: "/team/arthveer-singh-chauhan.jpg" },
  { name: "Mustafa Ellahi", role: "Head Video Specialist", photo: "/team/mustafa-ellahi.jpg" },
];

export const homeTeam = team.slice(0, 3);
export const initials = (name: string) => name.split(" ").map((w) => w[0]).join("");
