/**
 * Marketing Studio: the sample campaign for every business type.
 * Photos are CC0 stock from StockSnap (public/studio) standing in for the visitor's own. Prices, names and messages are samples.
 * Google allows 30 characters in a headline and 90 in a description; scripts/test-studio.mjs checks both.
 */
import type { Model } from "./businesses";

export interface Shot { img: string; /** Horizontal focus for the tall crop, 0 to 100. */ x: number; alt: string; tab: string; head: string; cap: string }
export interface Find { tab: string; q: string; head: string; text: string }
export interface Creative {
  idea: string;
  why: string;
  /** What the customer ends up with, as written on the page or booking. */
  item: string;
  shots: Shot[];
  finds: Find[];
  /** The message that brings them back. */
  back: [title: string, text: string];
  price?: string;
  options?: string[];
  /** Photo for the product page, when it differs from the second shot. */
  product?: string;
  digital?: boolean;
  /** First screen after signing up. */
  steps?: [string, string, string];
  event?: [title: string, text: string];
  /** Three short messages: host, newcomer, member. For creators: follower, creator, follower. */
  chat?: [string, string, string];
  /** The next post in a creator's series. */
  next?: string;
}

const s = (img: string, x: number, tab: string, head: string, cap: string, alt: string): Shot => ({ img, x, tab, head, cap, alt });
const f = (tab: string, q: string, head: string, text: string): Find => ({ tab, q, head, text });

export const creatives: Record<string, Creative> = {
  salon: {
    idea: "The hour that is yours", why: "People do not book a haircut, they book how they want to feel on the way out. Each photo shows a skilled hand at work, with one clear way to book.", item: "Cut and finish",
    shots: [s("salon-1", 50, "Hair", "Fresh by Friday.", "A cut that still works on day twenty.", "Stylist cutting a client’s hair with scissors"), s("salon-2", 45, "Nails", "Hands first.", "A quiet hour, and nails that last.", "Nail artist in pink gloves painting a client’s nails")],
    finds: [f("Nearby", "hair salon near me", "Book Your Cut in Two Taps", "See real times, pick your stylist and book online. No phone call needed."), f("Occasion", "wedding hair and makeup", "Wedding Hair, With a Trial", "Meet your stylist before the day and agree every detail together.")],
    back: ["Time for a tidy up?", "It has been six weeks. Your usual stylist has space on Thursday."],
  },
  restaurant: {
    idea: "Decide with your eyes", why: "Nobody reads a menu to get hungry. One close photo of one dish does more than a list, and it answers the question people really have: where tonight?", item: "Table for two",
    shots: [s("restaurant-1", 40, "Pizza", "Straight from the fire.", "Two pizzas, one table, no washing up.", "Two wood fired pizzas on a wooden board"), s("restaurant-2", 40, "Dinner", "Tonight, sorted.", "Come as you are. We saved you a seat.", "Grilled steak with asparagus on a white plate")],
    finds: [f("Tonight", "dinner near me tonight", "A Table for Tonight", "See the menu, the prices and the free tables before you leave home."), f("Family", "family friendly restaurant", "Dinner the Kids Will Eat", "Small plates, high chairs and food that arrives quickly.")],
    back: ["Your table misses you", "A new autumn menu starts on Friday. Shall we keep your usual spot?"],
  },
  cafe: {
    idea: "The best ten minutes of the day", why: "A cafe is a small daily ritual. The photos show the pause itself, so regulars recognise it and new people want it.", item: "Flat white and something sweet",
    shots: [s("cafe-1", 50, "Coffee", "Ten good minutes.", "Poured slowly. Drunk even slower.", "Hand holding a latte with leaf patterned foam"), s("cafe-2", 50, "Brunch", "Stay for brunch.", "Eggs, good bread and nowhere to be.", "Brunch plates with eggs, bacon and salad")],
    finds: [f("Nearby", "coffee shop near me", "Your New Corner Table", "Speciality coffee, fresh bakes and seats by the window. Open from seven."), f("Work", "cafe to work from", "Good Coffee, Good Wifi", "Sockets at most tables and nobody rushing you. Come and settle in.")],
    back: ["Your tenth coffee is on us", "Just show this at the counter next time you are passing."],
  },
  gym: {
    idea: "Start before you feel ready", why: "The people you want are nervous about walking in. So the campaign shows the space and a real effort, not a perfect body, and offers one easy first visit.", item: "First session with a trainer",
    shots: [s("gym-2", 75, "Effort", "Start this week.", "Nobody is watching. Everybody started once.", "Man training with a pull down bar"), s("gym-1", 60, "Space", "Room to begin.", "Come and look around before you decide.", "Bright gym with bikes and a weights rack")],
    finds: [f("Nearby", "gym near me", "Try the Gym Before You Join", "Book a first visit with a trainer. See the space and ask anything."), f("Beginner", "personal trainer for beginners", "A Trainer Who Starts Slow", "A first session built around what you can do today.")],
    back: ["Nice work this week", "Same time on Thursday? Your trainer has kept the slot."],
  },
  "fitness-studio": {
    idea: "Room for real life", why: "The best photo is not a perfect pose. It is a parent stretching beside a laptop and a baby, because that is who needs a class that fits around the day.", item: "Beginner class",
    shots: [s("fitness-1", 75, "Real life", "It fits around you.", "Classes before work, after school and in between.", "Smiling woman in a yoga pose beside a baby and a laptop"), s("fitness-2", 40, "First class", "Lace up. That is it.", "We have mats. You bring yourself.", "Person tying their trainers on a blue exercise mat")],
    finds: [f("Beginner", "beginner pilates class", "Pilates for First Timers", "Small groups and a teacher who learns your name. Book one class first."), f("Schedule", "evening yoga near me", "Yoga After Work", "Evening classes on weekdays. Reserve your mat online in a minute.")],
    back: ["Your mat is free on Tuesday", "Same teacher, same time. Shall we keep it for you?"],
  },
  "real-estate": {
    idea: "Sell the morning, not the metres", why: "Buyers picture a life in a home. The photos hold on the light and the view, and the page answers the question sellers ask first: what is mine worth?", item: "Home valuation",
    shots: [s("estate-1", 50, "Kitchen", "Mornings start here.", "South light, a deep sink and a view of the street.", "White kitchen with a large bay window above the sink"), s("estate-2", 50, "Living room", "Come and sit down.", "The kind of room people stop talking in.", "Living room with a dark sofa and a tall window")],
    finds: [f("Selling", "how much is my house worth", "Find Out What It Is Worth", "A local agent visits, explains the price and leaves you to think."), f("Agent", "estate agent near me", "An Agent Who Calls Back", "One person looks after your sale from the first photo to the keys.")],
    back: ["A home like yours just sold", "It was two streets away. Would you like to see what it means for you?"],
  },
  retail: {
    idea: "Things worth the walk", why: "Online shops cannot let you pick something up. The campaign shows full shelves and someone browsing, so the visit itself becomes the reason to come.", item: "Handmade, on the shelf today",
    shots: [s("retail-1", 40, "Shelves", "Come and pick one up.", "New pieces on the shelf every Thursday.", "Wooden shelves stacked with handmade white ceramics"), s("retail-2", 42, "Browse", "Take your time.", "The good stuff is never at the front.", "Woman looking through a rail of clothes in a shop")],
    finds: [f("Gifts", "gift shop near me", "Gifts You Will Not See Twice", "Small makers, wrapped while you wait. Open until six today."), f("Local", "independent shop in town", "The Shop Worth the Walk", "See what is new this week, then come and hold it for yourself.")],
    back: ["New on the shelf this week", "The maker you liked has sent six new pieces. First come, first served."],
  },
  wellness: {
    idea: "An hour with nothing to do", why: "People put off care because life is busy. A calm photo makes the pause feel possible, and the page removes the small worries: time, place and what happens.", item: "First appointment",
    shots: [s("wellness-1", 45, "Rest", "Put it all down.", "One hour. Phone off. Shoulders down.", "Woman resting during a massage with candles behind"), s("wellness-2", 70, "Care", "Care, unhurried.", "Time to listen before we start.", "Hand holding a white orchid beside smooth stones")],
    finds: [f("Nearby", "clinic near me", "See Someone This Week", "Real appointment times online. Choose a day and we do the rest."), f("First visit", "what happens at first appointment", "Your First Visit, Explained", "Who you will meet, how long it takes and what to bring.")],
    back: ["How have you been feeling?", "It has been a month. There is space on Thursday if you would like it."],
  },
  professional: {
    idea: "A clear answer from a real person", why: "People looking for advice are worried about cost and jargon. So the campaign shows a conversation, not a skyline, and promises one plain next step.", item: "First conversation",
    shots: [s("pro-1", 50, "Together", "Let’s look at it together.", "Bring the question. Leave with a next step.", "Two colleagues looking at a laptop together"), s("pro-2", 55, "Detail", "The details, handled.", "So you can get back to your own work.", "Hands resting on a tablet on a marble desk")],
    finds: [f("Need", "accountant for small company", "Plain Advice, Clear Prices", "Tell us what you need. You get a clear answer and a fixed quote."), f("Question", "do i need an accountant", "Not Sure You Need Us? Ask", "A short first conversation, and an honest answer either way.")],
    back: ["One date for your diary", "Your next deadline is in six weeks. We have started on it."],
  },
  clothing: {
    idea: "One jacket, everywhere", why: "Shoppers want to know if they will really wear it. So the campaign shows a denim jacket in three believable settings, and each photo speaks to a different buyer.", item: "The everyday denim jacket", price: "$89", options: ["S", "M", "L", "XL"], product: "clothing-4",
    shots: [s("clothing-1", 35, "Weekend", "Off duty.", "One jacket. Everywhere you go this week.", "Man in a denim jacket leaning on a beach lifeguard hut"), s("clothing-2", 50, "City", "After work.", "Smart enough for dinner. Soft enough for the train.", "Man in a blue overshirt in front of tower blocks"), s("clothing-3", 42, "Street", "Every day.", "The layer you stop taking off.", "Woman in a light denim jacket against a blue and pink wall")],
    finds: [f("Product", "everyday denim jacket", "The Everyday Denim Jacket", "Soft from the first wear. Free delivery and free size swaps."), f("Occasion", "jacket for spring weekends", "One Jacket, All Spring", "Light enough for the train, warm enough for the walk home.")],
    back: ["Three things that go with your jacket", "Picked to match what you already own."],
  },
  beauty: {
    idea: "Less on the shelf", why: "People are tired of ten step routines. The campaign shows one real face and one product, and says what it leaves out as clearly as what it does.", item: "Everyday cleansing bar", price: "$14", options: ["One bar", "Set of three"],
    shots: [s("beauty-1", 40, "Routine", "Two minutes. Done.", "A routine short enough to keep.", "Smiling woman applying cream to her cheek"), s("beauty-2", 65, "Product", "Nothing to hide.", "A short list of ingredients, printed on the front.", "Natural soap bars on white fabric")],
    finds: [f("Skin", "skincare for sensitive skin", "Skincare With a Short List", "Made without fragrance. Read every ingredient before you buy."), f("Routine", "simple skincare routine", "A Routine You Will Keep", "Two products, two minutes, morning and night.")],
    back: ["Running low?", "Most bars last about eight weeks. Yours is nearly there."],
  },
  electronics: {
    idea: "Hear it before you own it", why: "Specs blur together. The campaign puts the product in a quiet, familiar moment and leaves the numbers to the product page, where people compare.", item: "Wireless headphones", price: "$129", options: ["Black", "Sand"], product: "electronics-1",
    shots: [s("electronics-1", 40, "Evening", "Quiet, at last.", "For the hour that belongs to you.", "Black over ear headphones on a white table"), s("electronics-2", 50, "Desk", "Clear the desk.", "Fewer cables. Same good day.", "Phone and wireless earphones on a white desk")],
    finds: [f("Compare", "comfortable wireless headphones", "Headphones You Forget Are On", "Light, soft and easy to pair. Try them at home for 30 days."), f("Use", "headphones for working from home", "Made for Long Calls", "A clear microphone and a battery that lasts the working day.")],
    back: ["Get more from your headphones", "Two settings most people never find. It takes a minute."],
  },
  home: {
    idea: "The corner you walk past", why: "People do not redecorate, they fix one corner. Each photo shows a single shelf changing a room, so the purchase feels small and easy.", item: "Hand painted teapot", price: "$46", options: ["Small", "Large"],
    shots: [s("home-1", 45, "Shelf", "Fix one corner.", "One pot, one plant, a different room.", "Patterned plant pot and white vase on a shelf"), s("home-2", 55, "Table", "Use the good one.", "Too nice for the cupboard.", "Hand painted ceramic teapot with blue flowers")],
    finds: [f("Room", "small living room ideas", "One Corner at a Time", "Pieces that change a shelf, not the whole house. Made by hand."), f("Gift", "handmade housewarming gift", "A Gift They Will Use", "Handmade, carefully packed and sent with your own note.")],
    back: ["Your teapot has cousins", "Four cups from the same maker have just arrived."],
  },
  food: {
    idea: "Tuesday, but better", why: "Nobody needs another sauce. They need an answer to dinner on a normal Tuesday, so each photo shows a quick meal and the jar that made it.", item: "Weeknight spice set", price: "$24", options: ["Mild", "Medium", "Hot"], product: "food-1",
    shots: [s("food-2", 35, "Dinner", "Tuesday, but better.", "One pan, twenty minutes, one good jar.", "Pan of eggs in tomato sauce beside fresh tomatoes"), s("food-1", 45, "Flavour", "Start with a pinch.", "Small batches, ground this month.", "Colourful spices in square white bowls")],
    finds: [f("Dinner", "easy weeknight dinner ideas", "Dinner in One Pan", "Twenty minute recipes, with the spices measured out for you."), f("Gift", "gift for someone who cooks", "For the Friend Who Cooks", "Six small batch blends in a box, ready to give.")],
    back: ["What are you cooking this week?", "Three new recipes for the jar you already have."],
  },
  "digital-products": {
    idea: "Ready before your coffee is", why: "The buyer wants the finished thing, not another tool. The campaign shows the page being used, and promises it works the same day.", item: "The weekly planner", price: "$19", digital: true, options: ["Print", "Tablet"],
    shots: [s("planner-1", 55, "In use", "Plan it once.", "Download it now, use it today.", "Hand writing in an open weekly planner"), s("planner-2", 40, "Product", "One page a week.", "Everything you need. Nothing you do not.", "Floral notebook with three pens on a white desk")],
    finds: [f("Template", "weekly planner template", "A Planner You Will Use", "One page a week. Print it or fill it in on your tablet today."), f("Problem", "how to plan my week", "Plan Your Week in Ten Minutes", "A simple page and a short guide. Download both right away.")],
    back: ["New month, new page", "The next set is ready in your account. No need to buy it again."],
  },
  saas: {
    idea: "The meeting you did not need", why: "Teams do not dream of software, they want fewer meetings about who is doing what. The photo shows the relief, and the page repeats the same promise.", item: "Your first shared board",
    shots: [s("saas-1", 50, "Team", "Running by lunch.", "Add your team, add your work, get going.", "Three colleagues laughing around a laptop"), s("saas-2", 50, "Focus", "Everyone knows.", "One board. Fewer meetings about meetings.", "Two colleagues talking behind a laptop")],
    finds: [f("Simple", "simple project tool for small team", "Projects Without the Setup", "Add your team, add your work, done by lunch. Try it today."), f("Switching", "move projects out of spreadsheets", "From Spreadsheet to Plan Today", "Paste your sheet and get a board your whole team can follow.")],
    back: ["Your team finished its first tasks", "Nice start. The next thing to set up is a Monday plan. It takes a minute."], steps: ["Add your first project", "Invite one colleague", "Move one task to done"],
  },
  software: {
    idea: "Give them their afternoon back", why: "Buyers have a manual job they are tired of. The campaign names that job, shows someone calmly getting on with better work, and offers a look before a call.", item: "Your first report",
    shots: [s("software-1", 65, "Work", "Skip the manual part.", "Hours of copying, done while you do something better.", "Developer in headphones working across several screens"), s("software-2", 50, "Desk", "A quieter screen.", "Everything in one place, and it is up to date.", "Tidy wooden desk with a large monitor")],
    finds: [f("Problem", "stop manual stock counting", "Count Stock Without the Sheet", "See what you have in every location, updated as it moves."), f("Compare", "inventory software for small business", "Inventory That Is Easy to Run", "See it working with sample data before you talk to anyone.")],
    back: ["Your first week in numbers", "Your report is ready. Here is one thing worth fixing first."], steps: ["Import your current list", "Check three items", "Send your first report"],
  },
  "mobile-app": {
    idea: "One small thing a day", why: "An app wins by being opened tomorrow. The campaign shows a normal moment when it helps, not a list of features.", item: "Your first habit",
    shots: [s("app-1", 50, "Outside", "Day one counts.", "One small thing. Every day. That is all.", "Runner checking his watch in a park"), s("app-2", 40, "Anywhere", "Two taps, then live.", "Done before the coffee arrives.", "Man using his phone in a cafe")],
    finds: [f("Habit", "app to build a daily habit", "Build One Habit at a Time", "Pick one thing, tick it off and watch the days add up."), f("Compare", "simple habit tracker", "A Tracker With No Clutter", "One screen, two taps and a gentle reminder. That is the app.")],
    back: ["Three days in a row", "Same time tomorrow? Your reminder is set."], steps: ["Choose one habit", "Pick a time", "Tick off today"],
  },
  website: {
    idea: "Found it, first try", why: "People arrive with a task and leave when it is hard. The campaign shows someone who found what they came for, and the page lets a visitor start at once.", item: "Your first shortlist",
    shots: [s("website-1", 50, "Search", "There it is.", "Search once. Compare properly. Decide.", "Woman choosing products on a laptop in a library"), s("website-2", 75, "At home", "Done by teatime.", "The job you kept putting off.", "Woman working on a laptop at a busy desk")],
    finds: [f("Find", "find a local tutor", "Find the Right One, Faster", "Compare people near you by subject, price and free times."), f("Compare", "compare tutors near me", "Compare Before You Contact", "Read about each person, save a shortlist, then write to one.")],
    back: ["Two new matches for you", "They fit what you searched for last week."], steps: ["Say what you are looking for", "Save three you like", "Contact your favourite"],
  },
  courses: {
    idea: "Use it on Saturday", why: "People do not buy lessons, they buy being able to do it. The campaign shows the skill in use, and gives one real lesson before asking for money.", item: "Lesson one: light",
    shots: [s("course-2", 35, "Doing it", "Use it on Saturday.", "Learn it this week. Shoot it this weekend.", "Photographer taking a picture by a window"), s("course-1", 45, "Kit", "The camera you own.", "No new kit. Just a better eye.", "Vintage camera with a brown leather body")],
    finds: [f("Learn", "learn photography for beginners", "Take Better Photos in a Week", "Short lessons and one small task a day. Start with lesson one."), f("Problem", "why are my photos blurry", "Fix Blurry Photos Today", "Three settings to change, shown step by step in one lesson.")],
    back: ["Your next lesson is ready", "Seven minutes on faces. Bring someone patient."], steps: ["Watch lesson one", "Take three photos", "Share your favourite"],
  },
  membership: {
    idea: "Something ready every Monday", why: "Members stay when there is always a next thing. The campaign shows this week’s session in a normal home, so joining feels like today, not someday.", item: "This week’s session",
    shots: [s("membership-1", 55, "At home", "Monday is planned.", "New session every week. Your kitchen is fine.", "Woman stretching on a mat in her kitchen"), s("membership-2", 50, "Kit", "Shoes on. Press play.", "Twenty minutes, whenever it suits you.", "Trainers, earphones and a dumbbell on a white floor")],
    finds: [f("Home", "home workout plan for beginners", "A New Session Every Monday", "Twenty minutes, no equipment. See this week’s before you join."), f("Meals", "workout and meal plan monthly", "Workouts and Meals, Planned", "One simple plan for the week ahead, ready every Monday.")],
    back: ["Monday’s session is up", "Twenty minutes, legs and back. Your last one was a good start."], steps: ["Pick your level", "Save a time for Monday", "Try the first ten minutes"],
  },
  discord: {
    idea: "Thursday is game night", why: "People do not join a server, they join a plan for the evening. One fixed night each week gives newcomers a reason to arrive and members a reason to return.", item: "Game night",
    shots: [s("discord-1", 55, "Game night", "Your move.", "Every Thursday. New faces go first.", "Hands moving pieces across a board game"), s("discord-2", 50, "Hang out", "Pull up a chair.", "Tech chat, bad jokes and good company.", "Friends with laptops around an outdoor table")],
    finds: [f("Find", "friendly discord servers", "A Server Where People Talk", "Weekly game nights, clear rules and a host who says hello."), f("Guide", "how to find an online community", "Find Your People Online", "Five things to look for before you join any server.")],
    back: ["Thursday, same time?", "Jo and Sam are in. There is a seat for you."], event: ["Thursday game night", "Tomorrow, 8 pm. Newcomers get a host and an easy first game."], chat: ["Welcome! Game night starts at eight. Want to join a table?", "Yes please, first time here", "Come to ours, we need a fourth"],
  },
  gaming: {
    idea: "Friday has a home", why: "People do not join a server, they join a plan for the evening. One fixed event each week gives newcomers a reason to arrive and members a reason to return.", item: "Friday tournament",
    shots: [s("gaming-1", 50, "Team up", "No squad? You have one now.", "The beginner lobby opens first.", "Two people playing a football game with controllers"), s("gaming-2", 45, "Win", "Your best Friday is this one.", "New teams are drawn every week.", "Player on a sofa raising two controllers")],
    finds: [f("Find", "beginner gaming tournament", "Friendly Friday Tournaments", "New teams every week and a lobby just for beginners."), f("Guide", "how to find people to game with", "Find a Team for Friday", "Where to look, what to ask and how to join in alone.")],
    back: ["Same team tomorrow?", "Sam and Jo are playing at eight. Your spot is open."], event: ["Friday tournament", "Tomorrow, 8 pm. Beginners start in their own lobby, with a host."], chat: ["Welcome! The beginner lobby is open. Want a teammate?", "Yes please, first time here", "Join us, we need one more"],
  },
  "online-community": {
    idea: "Ask the question", why: "People join when they are stuck and stay when someone answers. The campaign shows a real conversation, and the welcome puts one in front of them.", item: "Open question hour",
    shots: [s("founders-2", 50, "One to one", "Someone here knows.", "Bring one question to Tuesday’s hour.", "Two people talking across a table in a booth"), s("founders-1", 40, "Together", "You are not the only one.", "Good company for the hard parts.", "Group in conversation around a meeting table")],
    finds: [f("Find", "network for first time founders", "Ask People Who Have Done It", "A weekly question hour with people a few steps ahead of you."), f("Problem", "advice for new founders", "Stuck? Ask It on Tuesday", "Bring one question. Leave with three honest answers.")],
    back: ["Someone answered your question", "Two members replied. One has been through the same thing."], event: ["Open question hour", "Tuesday, 6 pm. Bring one question. Listening is fine too."], chat: ["Welcome! What are you working on right now?", "My first hire, and I am a bit lost", "I did that last year. Happy to share my notes"],
  },
  creator: {
    idea: "The cheap way up the hill", why: "People follow a person they can picture joining. A weekly series with the same opening line makes every clip easy to recognise, and each one gives something useful.", item: "Budget trip guide",
    shots: [s("creator-1", 50, "Arrive", "This view cost me nothing.", "Trip 1. One bus, one bag, one flask.", "Hiker with raised arms in a yellow jacket"), s("creator-2", 50, "Film it", "Shot on my phone.", "Trip 2. How I film a day in four clips.", "Person filming autumn trees with a phone")],
    finds: [f("Guide", "cheap weekend trips", "A Weekend Away for Less", "Real costs, a simple route and what I would skip next time."), f("Tips", "budget travel tips", "Pack Once, Spend Less", "The short list I use for every trip, with the full costs.")],
    back: ["New trip, new route", "The guide you saved now has a rainy day plan."], next: "Two days by the sea on a tiny budget", chat: ["Your packing list saved our weekend. Do you make full guides?", "I do. Tell me where you are going and for how long", "Four days, by train. Perfect timing"],
  },
  influencer: {
    idea: "The honest version", why: "Followers can spot a script. A weekly review that includes what did not work earns more trust than another perfect shelf, and brands want that trust too.", item: "This week’s review",
    shots: [s("influencer-1", 50, "To camera", "I kept two of ten.", "Week 1. What stayed and what I gave away.", "Smiling woman with open hands on a tan background"), s("influencer-2", 30, "Routine", "My real morning.", "Week 2. Four minutes, no filter, one mirror.", "Woman in a robe at a bathroom mirror")],
    finds: [f("Review", "honest skincare reviews", "What I Kept and What I Did Not", "Ten products, one month and the two I would buy again."), f("Routine", "simple morning routine", "My Real Four Minute Morning", "What I use, in order, with the prices next to each one.")],
    back: ["The follow up you asked for", "One month later: does it still work?"], next: "The product I was wrong about", chat: ["Your review stopped me wasting money. Do you work with small brands?", "Yes, if I can say what I really think. What do you make?", "Then you are who we are looking for"],
  },
  "personal-brand": {
    idea: "Lessons nobody put in the brief", why: "People follow a person for a point of view. A weekly series of short, direct lessons shows expertise without bragging, and every clip opens the same way so it is recognised.", item: "One to one session",
    shots: [s("brand-1", 40, "Lesson 1", "Say the hard part first.", "Lesson 1. Why good news can wait a minute.", "Portrait of a woman with long dark hair in a red sweater"), s("brand-1", 40, "Lesson 2", "Stop fixing everything.", "Lesson 2. Ask one more question before you help.", "Portrait of a woman with long dark hair in a red sweater"), s("brand-1", 40, "Lesson 3", "Know when to say no.", "Lesson 3. Three signs in the first meeting.", "Portrait of a woman with long dark hair in a red sweater")],
    finds: [f("Problem", "how to give difficult feedback", "Say the Hard Part First", "A short method for honest feedback, with words you can use."), f("Coach", "leadership coach for new managers", "Coaching for New Managers", "Practical sessions on the conversations you are putting off.")],
    back: ["Five places are open", "I am taking on a few one to one clients this month."], next: "How to end a meeting early", chat: ["Your feedback lesson changed my week. Do you work one to one?", "I do. We would start with one conversation you are avoiding", "I know exactly which one. When are you free?"],
  },
};

/** "Something else": neutral photos, and searches written from the visitor's own words. */
export function customCreative(offer: string): Creative {
  const q = offer.trim().replace(/[.!?]+$/, "").toLowerCase().slice(0, 44) || "someone who can help";
  return {
    idea: "Show the moment you help", why: "Your customers want to picture the result. The campaign shows people being helped, says what you do in plain words and gives one easy next step.", item: "Your first visit",
    shots: [s("founders-2", 50, "People", "We are here to help.", "Tell us what you need. We take it from there.", "Two people talking across a table in a booth"), s("pro-2", 55, "Detail", "Done with care.", "The small details are the job.", "Hands resting on a tablet on a marble desk")],
    finds: [f("Need", q, "A Clear Answer, Quickly", "See what we do, what it costs and how to start. No jargon."), f("Compare", `best ${q}`, "Compare Us Before You Choose", "Plain prices, real photos and answers to the usual questions.")],
    back: ["Good to see you last time", "Here is one thing we think you would like next."], price: "$40",
    steps: ["Tell us your goal", "Choose a starting point", "Finish the first step"], event: ["First meet up", "Tuesday, 6 pm. New members are welcomed by a host."],
    chat: ["Welcome! What brought you here?", "A friend told me about it", "Glad you came. Come and join us"], next: "The question I get asked most",
  };
}

/** What the customer thinks at the second, third and fourth stop. The first depends on where they find you. */
export const thoughts: Record<Model, [string, string, string]> = {
  booking: ["Sees real times straight away, so there is no need to call.", "Gets the details and a reminder, so fewer people forget.", "Hears from you when it is nearly time again."],
  visit: ["Sees photos, opening hours and how far it is.", "Arrives knowing what to expect.", "Gets a small reason to come back soon."],
  lead: ["Reads one clear promise and fills in a short form.", "Gets a personal reply while it still matters.", "Hears from you before the next question comes up."],
  store: ["Lands on that exact product, with the price and returns in view.", "Sees what happens next, so there are fewer doubts.", "Gets a useful suggestion, not another discount."],
  signup: ["Reads the same promise on the page, so it feels right.", "Finds a clear first step, not an empty screen.", "Gets help at the point where many people go quiet."],
  join: ["Knows what will happen, so turning up alone feels easy.", "Is greeted by a person and invited in.", "Comes back for the people met last time."],
  audience: ["Understands in seconds who this is for.", "Follows for the series, not one lucky clip.", "Gets in touch, because the trust came first."],
};

/** The idea behind any search campaign, used when the example is a search result. */
export const searchIdea = { idea: "Answer the search, not the category", why: "Someone who types a full question is close to a decision. So each result answers one exact search, and the page behind it repeats the same promise." };
