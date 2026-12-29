# Phase 2 browser QA: Marketing Studio and Paid Advertising demo

29 December 2026. **Result: 406 of 406 browser checks pass on the final build. No P0, P1 or P2 issues are open.** Phase 3 was not started.

## Test environment

- Local production build (`next build`, `next start -p 3210`) on Windows 11
- Google Chrome 159.0.8154.113, headless, driven by Playwright 1.66.1
- Desktop 1440 × 900, dark theme. Phone 390 × 844 with touch, light theme
- Playwright is installed outside the project, so `package.json` has no new packages
- Requests to other sites were blocked and every enquiry was answered by the test. No enquiry was sent

Run it again with `PLAYWRIGHT=<path to playwright> node scripts/qa-phase2.mjs`.

## Tests performed (final run)

| Area | Passed | Failed |
| --- | --- | --- |
| Studio, all nine steps, desktop and phone | 80 | 0 |
| All 34 business types, each taken to its campaign | 38 | 0 |
| Channel advice follows budget, goal, area and platforms | 6 | 0 |
| Refresh, browser Back and Forward, damaged data, odd input, rapid clicks | 16 | 0 |
| Contact form hand-off (mocked) | 21 | 0 |
| Ads demo: Google Search, Meta, TikTok, desktop and phone | 164 | 0 |
| Ads demo: changes mid auction and mid week, small budget | 6 | 0 |
| Keyboard only: Studio, and the ads demo on TikTok | 20 | 0 |
| Escape on Services menu and phone menu | 3 | 0 |
| Request Proposal button on phones, privacy text | 8 | 0 |
| Reduced motion | 7 | 0 |
| Accessibility rules (axe, WCAG 2.2 A and AA) | 26 | 0 |
| The four earlier demos, which share a frame with the new one | 8 | 0 |
| 79 sitemap pages on a phone (3 grouped checks) | 3 | 0 |

Also passing: production build, types, lint, Studio rules (76,387 checks), assistant tests, and links (79 pages, 5,189 links, none broken).

## Bugs found and fixed

**P0:** none. **P1:** none.

**P2**

1. **Contact form: a click could miss.** Leaving a field with an error showed a banner that pushed the form down 86px, so the next click landed elsewhere. This was already on the live site. The banner now waits until the visitor tries to send.
2. **Contact form: "Add my plan" could replace services already ticked.** Found by reading the code. The two lists are now combined.
3. **Ads demo: keyboard focus was lost** when a button was switched off or removed (auction, week, pause, end). Focus now moves to the demo screen. The fix is in the shared frame, so the four earlier demos get it too.
4. **Restart lost keyboard focus** in the Studio and in the demos, and so did "Add my plan". Focus is now placed.
5. **Ads demo: a new week could start with the old ad still paused** and jump to the final screen. Those choices are now cleared.
6. **Studio: damaged saved data could leave an empty or broken page.** Answers that still fit are kept, the rest are dropped.

**P3**

7. Escape did not cancel the Restart question. It does now.
8. The plan's answers and the demos' event list had list markup that screen readers could misread. Corrected.
9. The floating "Request Proposal" button covered text on phones. It now slides away while scrolling down and returns when scrolling up or on keyboard focus. Desktop is unchanged.
10. The Privacy Policy did not mention Studio answers. A short paragraph was added to section 5 and the policy date is now December 29, 2026.
11. "52 of about 25" in the ads demo now reads "52 (about 25 needed)".

Early runs also had failures caused by the tests themselves (wrong labels, checks made too soon). Those tests were corrected.

## What is stored

| Data | Where | Until |
| --- | --- | --- |
| Studio answers and current step | This tab only (`sessionStorage`, key `dd-studio`) | Restart, or the tab is closed |
| Ads demo choices | Not stored | Reload, Restart or leaving the page |
| Contact form entries | Not stored | Reload or leaving the page |

A new tab starts empty. Answers are not in cookies or `localStorage`, and they leave the browser only if the visitor adds them to an enquiry and sends it.

## Outstanding

**P3, not changed**

- The browser's Back button leaves the Studio instead of going back one step. The Studio's own Back button does that, and returning restores the step. Left as it is by decision.
- The Phase 1 audit listed logic slips in the four earlier demos, such as Aurelle saying "Still in your bag" after an order. They were outside this task.

**Needs manual testing**

- A real screen reader (NVDA or VoiceOver). Labels and rules were checked by tool only.
- The Windows reduced motion setting itself. The browser's version of the setting was emulated.
- Safari on iPhone, Firefox, and real phones. Only Chrome was tested.
- One real enquiry on the deployed site, to confirm it arrives.

## Screenshots and recordings

In `qa/phase-2/` (ignored by git):

- `studio-journey.webm`: the full Studio journey
- `ads-meta.webm`: the ads demo on Meta
- `studio-desktop-*.png`, `studio-phone-*.png`: every step
- `ads-google-*.png`, `ads-meta-*.png`, `ads-tiktok-*.png`: ad, lost auction, won auction, week, result
- `contact-plan-added.png`: the plan in the enquiry form
