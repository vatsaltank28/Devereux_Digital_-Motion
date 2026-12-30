/**
 * Public recommendations from the agency's Facebook page, copied word for word (checked 30 December 2026).
 * Never edit the wording. Facebook shows no job title or location for reviewers, so none is given here.
 * Add `photo`, `role` or `location` to a review only when that person has supplied or approved it.
 */
export interface FacebookReview {
  text: string;
  name: string;
  /** Date published on Facebook (ISO). */
  date: string;
  photo?: string;
  role?: string;
  location?: string;
}

export const facebookReviewsUrl = "https://www.facebook.com/profile.php?id=61590538473761&sk=reviews";

export const facebookReviews: FacebookReview[] = [
  { name: "Cavance AI", date: "2026-12-26", photo: "/clients/cavance.png", text: "Really good experience with them, absolutely loved the communication with the founder and the website with the ai automations was mind blowing totally worth it to start your business and take it to heights" },
  { name: "Brandon Hayes", date: "2026-12-29", text: "Not going to write a whole essay, but these guys delivered. Good website, smooth process and they actually listened to the changes I requested. Solid experience overall" },
  { name: "Felix Weber", date: "2026-12-29", text: "I appreciated the clarity throughout the project. No confusion about deliverables, good attention to detail and a very responsive team. The final website was exactly what we discussed." },
  { name: "Łukasz Nowakowski", date: "2026-12-26", text: "Working with Devereux Digitals has been a great experience so far. Lorenzo and the team are professional, responsive, and very clear about their process. Their focus on practical AI automation for businesses is impressive, and the collaboration structure is transparent and well-organized. Excited to build more great projects together." },
  { name: "Brian Fischer", date: "2026-12-29", text: "Great experience working with Devereux Digitals! They manage websites and marketing automation really well, always deliver work on time, and maintain excellent communication. Definitely recommend their services!" },
  { name: "Hans Keymer", date: "2026-12-26", text: "really good experince with the marketing found a lot of leads and customers all thanks to the founder so polite and understands everything excellently" },
  { name: "Anne Collins", date: "2026-12-29", text: "Thanks for making my Ebook website!! totally recommended🌺" },
];
