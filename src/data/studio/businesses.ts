/**
 * Marketing Studio: business types and their questions.
 * A new industry is one entry in `businesses`. Its `model` decides the journey, the ad and the channel advice.
 */

/** How a customer buys. Everything that is not specific to one industry is keyed by this. */
export type Model = "booking" | "visit" | "lead" | "store" | "signup" | "join" | "audience";
export type GroupId = "local" | "ecommerce" | "digital" | "community" | "other";

export interface Question {
  id: string;
  label: string;
  type: "text" | "number" | "one" | "many";
  options?: readonly string[];
  placeholder?: string;
}

export interface Business {
  id: string;
  group: GroupId;
  model: Model;
  label: string;
  desc: string;
  /** Headline of the sample ad. */
  hook: string;
  /** Example answer for "What do you sell or offer?" */
  offer: string;
  audiences: readonly string[];
  questions: readonly Question[];
}

export const groups: { id: GroupId; label: string }[] = [
  { id: "local", label: "Local business" },
  { id: "ecommerce", label: "Ecommerce" },
  { id: "digital", label: "Digital business" },
  { id: "community", label: "Community or creator" },
  { id: "other", label: "Something else" },
];

const YES_NO = ["Yes", "No"] as const;
const one = (id: string, label: string, options: readonly string[]): Question => ({ id, label, type: "one", options });
const many = (id: string, label: string, options: readonly string[]): Question => ({ id, label, type: "many", options });
const text = (id: string, label: string, placeholder: string): Question => ({ id, label, type: "text", placeholder });

const onlineBooking = one("onlineBooking", "Do customers book appointments online?", YES_NO);
const freeTrial = one("freeTrial", "Do you offer a free trial?", ["Yes", "No", "Free plan"]);
const billing = one("billing", "What is your subscription model?", ["Monthly", "Yearly", "Monthly and yearly", "One payment", "Pay for what you use"]);
const storeQuestions: Question[] = [
  { id: "avgPrice", label: "What is your average product price?", type: "number", placeholder: "For example 45" },
  one("hasStore", "Do you have an online store?", ["Yes", "Being built", "No"]),
  text("promoting", "Which products are you promoting?", "For example our new spring range"),
];
const hostQuestions: Question[] = [
  one("host", "Which platform hosts your community?", ["Discord", "Facebook Groups", "Slack", "Telegram", "Reddit", "Our own site", "Somewhere else"]),
  one("focus", "What matters more right now?", ["New members", "More active members"]),
];
const creatorQuestions: Question[] = [
  one("mainPlatform", "Where is your main audience?", ["Instagram", "TikTok", "YouTube", "LinkedIn", "X", "Twitch", "Podcast"]),
  many("income", "How do you earn from it?", ["Brand deals", "Own products", "Services", "Memberships", "Not yet"]),
];

const b = (group: GroupId, model: Model, id: string, label: string, desc: string, hook: string, offer: string, audiences: string[], questions: Question[]): Business => ({ id, group, model, label, desc, hook, offer, audiences, questions });

export const businesses: Business[] = [
  // Local
  b("local", "booking", "salon", "Salon", "Hair, nails and beauty", "Your next appointment is two taps away.", "Haircuts, colour and bridal styling", ["Busy professionals", "Brides to be", "Students", "Parents nearby"], [many("services", "What services do you offer?", ["Hair", "Nails", "Skin", "Makeup", "Massage", "Barbering"]), onlineBooking]),
  b("local", "visit", "restaurant", "Restaurant", "Dining, takeaway and delivery", "Tonight’s dinner is sorted.", "Wood fired pizza and Italian small plates", ["Couples", "Families", "Office lunches", "Food lovers"], [many("serve", "How do you serve people?", ["Dine in", "Takeaway", "Delivery", "Catering"]), one("reservations", "Can people reserve a table online?", YES_NO)]),
  b("local", "visit", "cafe", "Cafe", "Coffee, brunch and bakes", "Your new favourite corner table.", "Speciality coffee and all day brunch", ["Remote workers", "Students", "Commuters", "Weekend brunchers"], [many("serve", "How do you serve people?", ["Dine in", "Takeaway", "Delivery", "Catering"]), one("loyalty", "Do you have a loyalty card or app?", YES_NO)]),
  b("local", "booking", "gym", "Gym", "Memberships and training", "Start this week, not next month.", "Gym memberships and personal training", ["Beginners", "Busy professionals", "People returning to fitness", "Athletes"], [many("training", "What do you offer?", ["Memberships", "Classes", "Personal training", "Online coaching"]), one("trialVisit", "Do you offer a trial visit?", YES_NO)]),
  b("local", "booking", "fitness-studio", "Fitness studio", "Yoga, pilates and classes", "Find the class you will keep coming back to.", "Small group pilates and yoga classes", ["Beginners", "New parents", "Office workers", "Regular class goers"], [many("classes", "Which classes do you run?", ["Yoga", "Pilates", "Dance", "Strength", "Cycling", "Martial arts"]), onlineBooking]),
  b("local", "lead", "real-estate", "Real estate agency", "Sales, lettings and management", "Know what your home is worth.", "Home sales and property management", ["First time buyers", "Home sellers", "Landlords", "Investors"], [many("property", "What do you handle?", ["Sales", "Lettings", "Property management", "New developments"]), one("leadType", "Who do you need more of?", ["Sellers and landlords", "Buyers and tenants", "Both"])]),
  b("local", "visit", "retail", "Retail shop", "A shop people walk into", "Worth the trip into town.", "Homeware, gifts and stationery", ["Local shoppers", "Gift buyers", "Tourists", "Regulars"], [one("sellsOnline", "Do you also sell online?", YES_NO), text("promoting", "Which products are you promoting?", "For example handmade gifts")]),
  b("local", "booking", "wellness", "Medical or wellness", "Clinics, therapy and care", "Care that fits around your week.", "Physiotherapy and sports massage", ["Local families", "Older adults", "Active adults", "Office workers"], [many("care", "What kind of care do you offer?", ["Dental", "Physiotherapy", "Therapy", "Skin clinic", "General practice", "Alternative care"]), onlineBooking]),
  b("local", "lead", "professional", "Professional services", "Legal, finance, trades and advice", "Get a clear answer from someone who does this daily.", "Accounting and tax for small companies", ["Small business owners", "Homeowners", "Start ups", "Families"], [text("specialism", "What do people usually hire you for?", "For example yearly accounts"), one("consult", "Do you offer a free first call?", YES_NO)]),
  // Ecommerce
  b("ecommerce", "store", "clothing", "Clothing", "Fashion, shoes and accessories", "The piece you will wear on repeat.", "Relaxed everyday clothing in organic cotton", ["Young adults", "Working women", "Streetwear fans", "Parents"], storeQuestions),
  b("ecommerce", "store", "beauty", "Beauty and skincare", "Skincare, makeup and haircare", "A simpler routine, starting tonight.", "Fragrance free skincare for sensitive skin", ["People with sensitive skin", "Skincare beginners", "Makeup lovers", "Gift buyers"], storeQuestions),
  b("ecommerce", "store", "electronics", "Electronics", "Gadgets, audio and accessories", "Small upgrade. Better every day.", "Wireless chargers and desk accessories", ["Tech enthusiasts", "Remote workers", "Gamers", "Students"], storeQuestions),
  b("ecommerce", "store", "home", "Home products", "Furniture, decor and kitchen", "Make the room feel finished.", "Handmade ceramics and table linen", ["New homeowners", "Renters", "Interior design fans", "Gift buyers"], storeQuestions),
  b("ecommerce", "store", "food", "Food products", "Snacks, drinks and pantry", "Taste it once. Keep it in the cupboard.", "Small batch hot sauces and spice mixes", ["Home cooks", "Healthy eaters", "Gift buyers", "Busy families"], storeQuestions),
  b("ecommerce", "store", "digital-products", "Digital products", "Templates, presets and downloads", "Download it now, use it today.", "Budget planners and business templates", ["Freelancers", "Small business owners", "Students", "Creators"], storeQuestions),
  // Digital
  b("digital", "signup", "saas", "SaaS", "Subscription software", "One place for the work you keep chasing.", "Project management for small teams", ["Small teams", "Agencies", "Freelancers", "Operations managers"], [freeTrial, billing]),
  b("digital", "signup", "software", "Software", "Licensed or custom software", "Hours of manual work, done for you.", "Inventory software for warehouses", ["Small businesses", "IT managers", "Developers", "Enterprise teams"], [freeTrial, billing]),
  b("digital", "signup", "mobile-app", "Mobile application", "iOS and Android apps", "The app you will open every morning.", "A habit tracking app", ["iPhone users", "Android users", "Students", "Busy professionals"], [many("appStore", "Where is it available?", ["App Store", "Google Play", "Not launched yet"]), one("appPrice", "How is it priced?", ["Free", "Free with upgrades", "Paid", "Subscription"])]),
  b("digital", "signup", "website", "Website or platform", "Marketplaces, media and tools", "Find it, compare it, done.", "A marketplace for local tutors", ["First time visitors", "Researchers", "Buyers", "Subscribers"], [one("siteGoal", "What should visitors do?", ["Create an account", "Subscribe", "Contact us", "Read and return"]), one("siteIncome", "How does it earn?", ["Subscriptions", "Advertising", "Commission", "Not yet"])]),
  b("digital", "signup", "courses", "Online course", "Lessons, cohorts and coaching", "Learn the skill, then use it this week.", "A six week photography course", ["Beginners", "Career changers", "Working professionals", "Hobbyists"], [one("freeLesson", "Is there a free lesson or preview?", YES_NO), one("courseModel", "How do people pay?", ["One payment", "Instalments", "Subscription"])]),
  b("digital", "signup", "membership", "Membership platform", "Paid access to content or people", "Everything members get, in one place.", "Monthly workouts and meal plans", ["Hobbyists", "Professionals", "Local supporters", "Fans"], [freeTrial, billing]),
  // Communities and creators
  b("community", "join", "discord", "Discord community", "A server people come back to", "Your people are already in here.", "Weekly game nights and tech chat", ["Gamers", "Developers", "Students", "Anime fans"], hostQuestions.slice(1).concat(one("serverSize", "How many members do you have?", ["Under 100", "100 to 1,000", "1,000 to 10,000", "More than 10,000"]))),
  b("community", "join", "gaming", "Gaming community", "Teams, servers and events", "Your squad is one invite away.", "Friendly tournaments every Friday", ["Casual players", "Competitive players", "Streamers", "Console players"], hostQuestions),
  b("community", "audience", "creator", "Content creator", "Video, writing and streaming", "Follow along. It gets good.", "Short videos about budget travel", ["Young adults", "Hobbyists", "Students", "Professionals"], creatorQuestions),
  b("community", "audience", "influencer", "Influencer", "A personal following and brand work", "The honest version, every week.", "Skincare reviews and daily routines", ["Young women", "Young men", "Parents", "Shoppers"], creatorQuestions),
  b("community", "join", "online-community", "Online community", "Groups, forums and networks", "Ask the question. Someone here knows.", "A network for first time founders", ["Founders", "Local residents", "Parents", "Professionals"], hostQuestions),
  b("community", "audience", "personal-brand", "Personal brand", "Experts, speakers and coaches", "Ideas you can use on Monday.", "Leadership coaching and keynote talks", ["Founders", "Managers", "Job seekers", "Coaching clients"], creatorQuestions),
];

/** "Something else": the visitor describes the business and says how customers buy. */
export const customModels: { model: Model; label: string }[] = [
  { model: "booking", label: "They book a time" },
  { model: "visit", label: "They visit us" },
  { model: "lead", label: "They ask for a quote" },
  { model: "store", label: "They buy online" },
  { model: "signup", label: "They sign up" },
  { model: "join", label: "They join a community" },
  { model: "audience", label: "They follow my content" },
];

export const customBusiness = (model: Model, description: string): Business =>
  b("other", model, "custom", description, "Your own category", "Made for people who need exactly this.", "What you sell, in one line", ["Local customers", "Online shoppers", "Business owners", "Young adults"], []);

export const objectives = [
  { id: "customers", label: "Get more customers", want: "get more customers" },
  { id: "enquiries", label: "Generate more enquiries", want: "generate more enquiries" },
  { id: "sales", label: "Increase sales", want: "increase sales" },
  { id: "bookings", label: "Increase bookings", want: "increase bookings" },
  { id: "social", label: "Grow social media", want: "grow on social media" },
  { id: "awareness", label: "Improve brand awareness", want: "become better known" },
  { id: "traffic", label: "Increase website traffic", want: "bring more people to the website" },
  { id: "subscriptions", label: "Grow subscriptions", want: "grow subscriptions" },
  { id: "repeat", label: "Increase repeat customers", want: "bring customers back more often" },
  { id: "community", label: "Build an online community", want: "build an online community" },
  { id: "retention", label: "Improve customer retention", want: "keep customers for longer" },
] as const;
export type ObjectiveId = (typeof objectives)[number]["id"];

export const platforms = ["Instagram", "Facebook", "TikTok", "YouTube", "LinkedIn", "X", "Pinterest", "Discord", "WhatsApp"] as const;
export const NO_PLATFORM = "None yet";

export const assetOptions = [
  { id: "brand", label: "Brand identity", hint: "Logo, colours and fonts" },
  { id: "photos", label: "Product photography", hint: "Good photos of what you sell" },
  { id: "videos", label: "Videos", hint: "Clips you could use in ads or posts" },
  { id: "database", label: "Customer database", hint: "Emails or numbers of people who agreed to hear from you" },
] as const;
export type AssetId = (typeof assetOptions)[number]["id"];

/** Monthly advertising budget tiers. The tier is stored, so changing currency keeps the choice. */
export const currencies = {
  USD: [300, 1000, 3000, 10000],
  GBP: [250, 800, 2500, 8000],
  EUR: [300, 1000, 3000, 10000],
  CAD: [400, 1400, 4000, 14000],
  AUD: [450, 1500, 4500, 15000],
  AED: [1000, 4000, 11000, 37000],
  INR: [10000, 30000, 100000, 300000],
} as const;
export type Currency = keyof typeof currencies;
/** -1 = not sure, 0 = no ad spend, 1 to 5 = the ranges between the numbers above. */
export type BudgetTier = -1 | 0 | 1 | 2 | 3 | 4 | 5;

export function budgetLabel(tier: BudgetTier, currency: Currency): string {
  const f = (n: number) => new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }).format(n).replace(/\u00a0/g, " ");
  const c = currencies[currency];
  if (tier === -1) return "Not sure yet";
  if (tier === 0) return "No ad spend for now";
  if (tier === 1) return `Under ${f(c[0])}`;
  if (tier === 5) return `${f(c[3])} or more`;
  return `${f(c[tier - 2]!)} to ${f(c[tier - 1]!)}`;
}
