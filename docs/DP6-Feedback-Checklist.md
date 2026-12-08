# DP6 — Feedback Checklist (Team 5: Handled)

Every issue from the 20 peer heuristic evaluations (DP5) is listed below, grouped where several
reviewers reported the same thing, with how it was fixed in DP6. Use this for the
"Heuristic Violations" and "Other Usability Issues" slides.

Legend: ✅ fixed · ⚠️ partly fixed (reason given)

---

## 1. Visibility of System Status (H1)

| # | Issue (reported by) | Fix in DP6 |
|---|---|---|
| 1 | Bottom nav doesn't show which tab you're on (Bande, Calvillo, Dong, Kurtz, Gudur) | ✅ Active tab gets a teal pill background and bolder icon; sub-pages keep their parent tab lit. |
| 2 | No confirmation after submitting a work order / report (Calvillo, Gudur, Le, Rayapati, Sherfuddin, Varatkar, Velhal, Zeng, Zheng) | ✅ New confirmation screen: "Work order submitted", reference number (e.g. #DV136J), what happens next, and **View Work Order** / **Back to Home** buttons. |
| 3 | Recurring issues and reports never show up anywhere (Bande, Dong, Le, Rayapati, Sherfuddin, Zeng, Zheng, Remack) | ✅ Repeat problems and complaints are now saved as work orders with a type, so they appear on Home (Pending), in Work Orders and in Chat, with a status. |
| 4 | Forms have no page titles (Calvillo, Gudur, Jawed) | ✅ Every screen has a title ("New Work Order", "Report a Repeat Problem", "File a Complaint", …) and forms show "Step 1 of 2 · Details / Step 2 of 2 · Review". |
| 5 | Sent chat message doesn't appear (Bande, Zeng) | ✅ Messages appear instantly with "Sending…", then "Sent ✓"; failed messages say "Not sent — Tap to Retry". |
| 6 | No sent/delivered indicator in chat (Sheth) | ✅ "Sending…" / "Sent ✓" under each message. ⚠️ "Seen" receipts need the maintenance-side app, which is out of scope. |
| 7 | Pages lag with a plain "Loading..." text; sometimes stuck forever (Chemuturi, Sheth, Zeng) | ✅ Branded spinner + skeleton cards with header and tabs still visible; after 12 s a "Couldn't load … / Try Again" message replaces it. My Orders now loads with one request instead of three. |
| 8 | No way to track progress of a work order (Sheth, Velhal) | ✅ Details page shows a status tracker (Submitted → Scheduled → Completed), coloured status pills everywhere, and "Cancelled" status. |
| 9 | No notifications when status changes (Dabi) | ✅ Home shows a banner when a work order changes status ("Heating / AC is now scheduled for Fri, Dec 11, 10:00 AM"), plus a browser notification if allowed in Settings. ⚠️ Push notifications while the app is closed need a server (Firebase Cloud Messaging) and were not added. |
| 10 | Empty Pending says "nothing to see here…" — unclear if loading or empty (Tran) | ✅ Separate states: loading skeleton, "Couldn't load" with retry, and "No pending work orders" with explanation. |

## 2. Match Between System and the Real World (H2)

| # | Issue | Fix |
|---|---|---|
| 11 | Same thing called request / order / issue / visit (Calvillo, Gudur, Jawed, Jay, Kurtz, Velhal, Zheng) | ✅ One term everywhere: **work order**. Nav tab "Work Orders", buttons "New Work Order", "Submit Work Order", etc. |
| 12 | "Entry type" is unclear (Le, Rayapati, Tran, Varatkar) | ✅ Renamed **Permission to enter**, with hint "Can maintenance come into your room if you're not there?" Options: "Anytime, even if I'm out", "Only when I'm home", "Call me before entering". |
| 13 | Review/details show "Entry: Home" (Varatkar) | ✅ Shows the full meaning: "Only when I'm home". |
| 14 | "Select a reason" for a category; "HVAC" jargon (Le, Varatkar) | ✅ "What needs fixing?" with picture tiles; HVAC is shown as "Heating / AC". |
| 15 | Raw database ID shown ("OrderId dv136Jqv…") (Gudur, Kurtz, Le, Varatkar) | ✅ Short reference number "#DV136J", shown secondary. |
| 16 | No maintenance imagery or icons (Dabi, Jawed) | ✅ Wrench logo, category icons (drop, bolt, bulb…) on tiles and order cards, type icons for repeat problems/complaints. |
| 17 | "Report issue" vs "New request" confusing (Le, Jawed, Gudur) | ✅ Home tiles renamed with a one-line description each: **New Work Order** (something broken), **Repeat Problem** (came back after a fix), **File a Complaint** (missed visit, staff, damage, theft). "Broken appliance" removed from complaints; the complaint form links to "Create a work order instead". |
| 18 | Recurring count unclear — past occurrences or schedule? (Tran, Varatkar) | ✅ "How many times has it happened in total?" with hint "Count the first time too." |

## 3. User Control and Freedom (H3)

| # | Issue | Fix |
|---|---|---|
| 19 | Back arrow on Home / My Orders / Chat does nothing (Bande, Calvillo, Dabi, Dong, Jawed, Remack, Zeng) | ✅ Top-level screens show the Handled logo instead; sub-screens show a labelled "‹ Back" button. |
| 20 | Can't edit or cancel a pending order (Dong, Gudur, Kurtz, Le, Sherfuddin, Zheng) | ✅ **Edit** and **Cancel** on pending work orders (cancel asks for confirmation). Locked once scheduled, with a note explaining why. |
| 21 | Leaving a form wipes what you typed, no warning (Calvillo, Daggumalli, Tran) | ✅ Forms auto-save a draft while you move around the app; coming back shows "We kept the answers you started earlier · Start Over". Discarding asks for confirmation. |
| 22 | Only preset issue types/areas — no "Other" (Chemuturi, Sheth) | ✅ "Other" tile with a "What kind of problem is it?" text field. |
| 23 | No way to talk to a person for urgent issues (Dabi) | ✅ "Request a Call" button in every work order chat, plus a "Need help right now?" card (911, UTD Police, talk to a person). |
| 24 | No undo / confirmation on recurring submission (Remack, Velhal) | ✅ Same Review step as work orders, then a confirmation; it can be edited or cancelled afterwards. |
| 25 | Profile is just an email (Dong) | ✅ New **Profile & Settings** page: edit name, see account type, change password, notifications, appearance, help, log out. |

## 4. Consistency and Standards (H4)

| # | Issue | Fix |
|---|---|---|
| 26 | Inconsistent capitalization ("upload image", "review", "Submit") (Calvillo, Chemuturi, Dong, Kurtz, Zeng, Zheng, Le) | ✅ All buttons in Title Case: "Review", "Submit Work Order", "Edit Answers", "Add Photos", "Message Maintenance", "Log Out". |
| 27 | Primary/secondary buttons styled inconsistently (Bande) | ✅ One rule: main action = filled teal; everything else = outlined. Destructive = red. |
| 28 | Two "New request" buttons on Home (Bande, Calvillo, Dong, Gudur, Jay, Rayapati) | ✅ Removed the button inside the visit card; one entry point per task. |
| 29 | Recurring/report forms have no review step (Jay, Le, Varatkar, Velhal) | ✅ All three forms use the same Details → Review → Submit flow. |
| 30 | Field names differ between screens ("Reason" / "Issue" / "issue:") (Le, Kurtz) | ✅ One label set shared by form, review, card and details. |
| 31 | Upload button uses a download arrow (Gudur, Le, Varatkar) | ✅ Camera icon with "Add Photos". |
| 32 | Cards and nav can't be reached by keyboard (Daggumalli) | ✅ Cards, tabs, tiles and choices are real buttons/links/inputs with visible focus rings. |
| 33 | Typo "occured" (Gudur, Jay, Zeng) | ✅ Question rewritten; spelling fixed everywhere ("An error occured" also removed). |

## 5. Error Prevention (H5)

| # | Issue | Fix |
|---|---|---|
| 34 | Recurring form defaults to 0 and submits empty (Calvillo, Le, Rayapati, Remack, Sherfuddin, Tran, Zeng, Gudur) | ✅ Count starts as "Select a number…" with options 2, 3, 4, 5+; count and description are required. |
| 35 | Complaint form submits empty (Zeng, Remack) | ✅ At least one reason and a description required. |
| 36 | Date picker allows past dates (Gudur, Le, Sherfuddin, Zheng) | ✅ Past dates blocked in the picker and re-checked on Review; times limited to visit hours 8 AM – 6 PM. |
| 37 | Duplicate recurring reports; can't link to existing order (Calvillo, Daggumalli, Gudur, Velhal) | ✅ Repeat Problem starts with "Which problem keeps happening?" — pick an earlier work order (pre-fills the category) or "It's not listed". Complaints can link a related work order too. |
| 38 | No guidance for real emergencies (Jawed) | ✅ Emergency banner on the work order form and help card: call 911 for fire, flooding, gas smell. |

## 6. Recognition Rather Than Recall (H6)

| # | Issue | Fix |
|---|---|---|
| 39 | Dropdown labels disappear once a value is picked (Daggumalli, Gudur, Jawed, Jay, Le, Rayapati, Zheng) | ✅ Every field has a permanent label above it, a hint where useful, and a red * when required. |
| 40 | Order cards only show category + date (Daggumalli, Remack, Velhal) | ✅ Cards show title, first line of the description, status, priority/type, and visit or sent date. |
| 41 | Pending mixed with other orders (Chemuturi) | ✅ Work Orders sorts pending first and has filter chips with counts: All · Pending · Scheduled · Completed · Cancelled. |
| 42 | Review page hides the year (Le, Sherfuddin) | ✅ Dates say "Today", "Tomorrow", or include the year when it isn't this year. |

## 7. Flexibility and Efficiency of Use (H7)

| # | Issue | Fix |
|---|---|---|
| 43 | Chat banner can't be tapped for details (Dong) | ✅ Tapping the work order banner in chat opens its details. |
| 44 | Can't attach photos in chat (Kurtz) | ✅ Camera button in the chat composer. |
| 45 | No dark mode (Chemuturi) | ✅ Light / Dark / Match my phone in Settings; follows the phone by default. |
| 46 | Main actions not prominent on Home (Dabi) | ✅ "What do you need?" section with the three tasks as large cards right under the visit card. |
| 47 | Recurring form lacks detail fields (Sheth) | ✅ Added "When did it first start?" and "Did it come back after a repair?" |
| 48 | "Add to calendar" for visits (Dabi) | ✅ Scheduled visits have an **Add to Calendar** button (downloads an .ics file). |

## 8. Aesthetic and Minimalist Design (H8)

| # | Issue | Fix |
|---|---|---|
| 49 | Home tiles cut off on small phones, icons clipped (Jay) | ✅ Replaced slanted tiles with full-width cards that always fit. |
| 50 | Layout stretches full-width on desktop (Calvillo) | ✅ App is a centred phone-width column (max 480 px) on laptops. |
| 51 | Report / recurring screens flat, uniform text, centred question (Chemuturi, Remack) | ✅ Same card-based form layout as work orders: bold labels, lighter hints, left-aligned. |
| 52 | My Orders: three big empty boxes (Jawed, Jay) | ✅ One empty state with an explanation and "New Work Order" button. |
| 53 | Logout menu has poor contrast (Kurtz) | ✅ Menu redesigned (light card, dark text, red "Log Out") and logging out asks for confirmation. |
| 54 | Order details is an unformatted text block (Varatkar, Chemuturi) | ✅ Status card at the top, details in labelled rows, reference number last. |
| 55 | "Upcoming visit" card takes prime space when empty (Dabi) | ✅ When nothing is scheduled it shrinks to a one-line notice. |

## 9. Help Users Recognize, Diagnose, Recover from Errors (H9)

| # | Issue | Fix |
|---|---|---|
| 56 | "Missing required fields!" doesn't say which (Calvillo, Daggumalli, Gudur, Le, Rayapati, Remack, Sherfuddin, Tran, Velhal) | ✅ Message under each missing field ("Choose how urgent this is."), the field turns red, the page scrolls to the first problem, and errors clear as soon as they're fixed. |
| 57 | Login just says "Login failed" (Kurtz, Le, Zheng) | ✅ Specific messages: invalid email, wrong email/password, password too short, account already exists, no internet, too many tries. Errors clear when switching Log In / Sign Up. |
| 58 | No "Forgot password?" (Jawed) | ✅ Added, sends a reset email. Settings also has "Change Password". |
| 59 | Date picker wouldn't open (Rayapati) | ✅ Replaced the hidden-input trick with a visible native date/time field. |

## 10. Help and Documentation (H10)

| # | Issue | Fix |
|---|---|---|
| 60 | Priority levels have no explanation (Daggumalli, Rayapati, Sherfuddin, Tran, Jawed) | ✅ Each option explains itself: Low "Can wait a few days — e.g. dripping faucet", Medium "Affects daily life", High "Needs a fix within 24 hours — e.g. no hot water, broken lock". |
| 61 | "Pick a date and time" never explained (Jawed, Tran) | ✅ Labelled "Preferred visit time" with "Visits happen 8 AM – 6 PM. Maintenance will confirm the actual time." |
| 62 | No other ways to get help besides chat (Dabi) | ✅ "Need help right now?" card on Chat and Settings: 911, UTD Police (972-883-2222), and Request a Call. |
| 63 | Empty states are dead ends (Gudur, Jay, Zheng) | ✅ Every empty state explains what goes there and offers the next action. |

## Not fully addressed (for the report)

- **Push notifications when the app is closed** — needs Firebase Cloud Messaging and a server function; in-app alerts and browser notifications (while open) are implemented instead.
- **"Seen" read receipts in chat** — needs the maintenance-staff side of the app.
- **Edit / Cancel / Request a Call** update the work order in Firestore — after deploying, try them once on the live site; if Firestore rules block it, Wesley needs to allow residents to update their own work orders.
- Team should double-check the UTD Police number shown in the help card before the demo.

---

## DP6 deliverables checklist

- [x] Fix all peer heuristic violations (above)
- [x] Polish layout, colour and consistency (shared design system, dark mode, desktop frame)
- [ ] **Deploy** the new version: `npm run build` then `firebase deploy` (Wesley's Firebase project) so https://handled-78334.web.app shows it
- [ ] Rehearse the 8-minute demo on the target device (phone)
- [ ] Source document (PDF): dependencies + download URLs + GitHub link — React, React Router, Firebase (Auth + Firestore), Vite, vite-plugin-svgr, ESLint
- [ ] ReadMe document (PDF): what changed, how to run (`npm install`, `.env`, `npm run dev`), live URL, test account, supported browsers, known limitations
- [ ] Team document (PDF): each member's UI contributions
- [ ] PowerPoint (.pptx): title, POV & target users, 3 tasks, heuristic fixes (this file), other issues, libraries, quality argument (≤500 words), device/OS, URL, screenshots
- [ ] Zip Source + ReadMe + Team PDFs + .pptx and submit by **Sun Dec 13, 11:59 PM**
- [ ] Each member: peer evaluation form by Dec 13
