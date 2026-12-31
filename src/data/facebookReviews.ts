/**
 * Public recommendations from the agency's Facebook page, copied word for word (all nine, checked 31 December 2026).
 * Never edit the wording. Each links to its own post. Facebook shows no job title or location, so none is given here.
 */
export interface FacebookReview {
  text: string;
  name: string;
  /** Date published on Facebook (ISO). */
  date: string;
  /** Their public Facebook profile picture, if they have one. */
  photo?: string;
  url: string;
}

const post = (story: string, id: string) => `https://www.facebook.com/permalink.php?story_fbid=pfbid${story}&id=${id}`;

export const facebookReviews: FacebookReview[] = [
  { name: "Sophie Reynolds", photo: "/reviews/people/sophie-reynolds.jpg", url: post("02gwb3gFxW7GhDqqe5GxeMFE7VpuUNPo9abRAm1c8rN2ouLG7eRD3RsPqKsfLvAD6Ml", "61598470282103"), date: "2026-12-31", text: "Absolutely loved how the website turned out! I had a pretty clear idea of what I wanted, and the team managed to bring it together beautifully. Communication was great throughout the project" },
  { name: "Jack Thompson", photo: "/reviews/people/jack-thompson.jpg", url: post("0S9R2CSsSjXRZmbdnZHfWjzkLqYy4zDdqJG6s4ek2QyFxKPkX5yCF9u3gzACQiABkl", "61598104388201"), date: "2026-12-30", text: "Really impressed with the overall service. The website management and automated workflows have made things much easier on my end. Would happily recommend their work." },
  { name: "Cavance AI", photo: "/reviews/people/cavance-ai.jpg", url: post("0V3VMmb3hLDZEnYPyCwvwDmHCa3HnQvLwKdhKmCscMLNohnQWF2QnbM8y7vrZB4XYl", "61597613634672"), date: "2026-12-26", text: "Really good experience with them, absolutely loved the communication with the founder and the website with the ai automations was mind blowing totally worth it to start your business and take it to heights" },
  { name: "Brandon Hayes", photo: "/reviews/people/brandon-hayes.jpg", url: post("02ca7MKPwPgX3sPmLtveUGV1gmjqp7zYRKbzJ6vZjUdHwJmVWqukkwUqGo1UEZhjMHl", "61598199572119"), date: "2026-12-29", text: "Not going to write a whole essay, but these guys delivered. Good website, smooth process and they actually listened to the changes I requested. Solid experience overall" },
  { name: "Felix Weber", photo: "/reviews/people/felix-weber.jpg", url: post("02j5ky4Dp3z3EYsctEEyrHEVThSSfaLHWHQNXkdXNpXr4ESsokTCA9CmQrxzjdTqRrl", "61598280117986"), date: "2026-12-29", text: "I appreciated the clarity throughout the project. No confusion about deliverables, good attention to detail and a very responsive team. The final website was exactly what we discussed." },
  { name: "Łukasz Nowakowski", photo: "/reviews/people/lukasz-nowakowski.jpg", url: post("0F4c2Sn96BvHBney8tCkR1pZW4BUPjVSNwCCuZFkLdNigsj2j1UFnqozaAAUxDSC9l", "61598197976475"), date: "2026-12-26", text: "Working with Devereux Digitals has been a great experience so far. Lorenzo and the team are professional, responsive, and very clear about their process. Their focus on practical AI automation for businesses is impressive, and the collaboration structure is transparent and well-organized. Excited to build more great projects together." },
  { name: "Brian Fischer", url: post("0YVfu1qqVCGPiyCNbaLyntPh2DCUfapKhYuZuwXgddD19n21Tj4KatdyVBMbSoNwUl", "61597835987046"), date: "2026-12-29", text: "Great experience working with Devereux Digitals! They manage websites and marketing automation really well, always deliver work on time, and maintain excellent communication. Definitely recommend their services!" },
  { name: "Hans Keymer", photo: "/reviews/people/hans-keymer.jpg", url: post("02HWgiZzWcj5PfiZvJVtm3mfkPrTrDhEA5AJYcGSxj3B5QpuDm9AhaCZci1WTq9kU9l", "61597787834512"), date: "2026-12-26", text: "really good experince with the marketing found a lot of leads and customers all thanks to the founder so polite and understands everything excellently" },
  { name: "Anne Collins", photo: "/reviews/people/anne-collins.jpg", url: post("02WLJDXC99qK4Nn8cR3Lm3tUPcaA7S8Nqf5KQeYQg6hUR9R94zV2QPES5FJnDHWKjkl", "61598179592003"), date: "2026-12-29", text: "Thanks for making my Ebook website!! totally recommended🌺" },
];
