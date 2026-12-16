# Progress

Each step is built, tested and committed before the next one starts.

| Step | What it adds | Status |
|---|---|---|
| 1 | Layout, navbar, dark mode, font size | Done |
| 2 | English and Hindi | Done |
| 3 | Scoring rules | Done |
| 4 | Check page | Done |
| 5 | Domain age (RDAP) | Done |
| 6 | Database and security rules | Done |
| 7 | Login and signup | Done |
| 8 | Saved checks | Done |
| 9 | Scam reports | Done |
| 10 | About and Contact | Done |
| 11 | Final checks | Done |
| 12 | Redesign: shared look and Home page | Done |
| 13 | Redesign: Check page | Done |
| 14 | Redesign: other pages | Done |
| 15 | Banknote theme and animations, live website | Done |
| 16 | Documentation and automatic tests | Done |

## Step 1: Layout

**Added**
- `index.html`: the Home page
- Simple versions of the other six pages, so every navbar link works
- `css/style.css`: colours, layout, dark mode, phone and tablet styles
- `js/settings.js`: dark mode, font size and the mobile menu
- `images/`: two small SVG images

**How it works**
- Every colour is a CSS variable. Dark mode sets `data-theme="dark"` on `<html>`, which swaps the list of colours.
- Sizes use `rem`, so changing the font size of `<html>` scales the whole page.
- Both choices are kept in `localStorage`, so they last between pages and visits.

**How to test**
1. Run `python3 -m http.server 8000` and open <http://localhost:8000>.
2. Click every navbar link.
3. Try A+, A− and Dark mode, then open another page. Your choices should stay.
4. Make the window narrow. A Menu button should replace the links.

## Step 2: English and Hindi

**Added**
- `js/translations.js`: every piece of text on the site, in both languages
- `js/language.js`: the language button in the navbar

**How it works**
- An element names its text with `data-i18n="key"`. Switching language looks up each key and sets the element's `textContent`.
- Image descriptions use `data-i18n-alt` and button labels use `data-i18n-label`.
- Switching also changes `<html lang>`, so screen readers use the right voice, and the title in the browser tab.
- The choice is kept in `localStorage`.

**How to test**
1. Click हिन्दी in the navbar. Headings, buttons and descriptions should change.
2. Open another page. It should stay in Hindi.
3. Click English to switch back.

**Still to do:** a Hindi speaker should review the translations.

## Step 3: Scoring rules

**Added**
- `js/scam-data.js`: word lists, brands with their official domains, link shorteners
- `js/links.js`: finds links in a message and works out the registered domain
- `js/score.js`: the five rules, the points and the result
- `tests.html` and `js/tests.js`: 28 tests that run in the browser

**How it works**
- Each rule adds its points once. The points add up to exactly 100.
- A sentence must contain both a secret word ("OTP") and an asking word ("share"). Advice such as "never share your OTP" is skipped.
- Web addresses are compared with brand names after undoing number tricks (`amaz0n` becomes `amazon`).

**How to test:** open <http://localhost:8000/tests.html>. It should say "28 of 28 tests passed".

**Limits:** wording that is not in the lists is missed. Official domains not in the list can be flagged by mistake; add them to `js/scam-data.js`.

## Step 5: Domain age

**Added:** `js/rdap.js`, a live lookup in the public domain records (RDAP).

**How it works**
- `.com`, `.net` and `.in` go straight to their registries. Other endings go through rdap.org.
- Only the domain name is sent. The link itself is never opened.
- If the lookup fails or takes over 5 seconds, the age is "unknown", adds 0 points, and the score still appears.
- At most 3 domains are looked up for one message. Shortened links are skipped.

## Step 4: Check page

**Added:** `check.html` and `js/check.js`. The page joins steps 3 and 5: paste a message, see the score, the reasons and the age of each website.

**How it works:** results are built with `textContent`, so pasted HTML is shown as plain text and never runs.

**How to test**
1. Paste `Your SBI account will be blocked today. Enter your OTP at https://sbi-kyc.xyz/login`. It should say "High risk".
2. Paste `https://irctc.co.in`. It should show the age of the website.
3. Press the button with an empty box. It should ask for a message.
4. Switch language with a result on screen. The result should change too.

## Step 6: Database and security rules

**Added:** `supabase/schema.sql`, the four tables, their security rules and two functions. It is already applied to the live project.

**How it works**
- Row Level Security is on for every table, so a user only ever gets their own rows.
- Users have no permission to send a report `status`, so every report starts as pending.
- `get_public_reports()` is the only public way to see reports. It returns the domain, scam type and date of approved reports.

**Tested with two accounts:** B could not read or delete the checks of A. A visitor could not read any table. Nobody could approve a report, use another user id or save a score over 100.

**Security advisor:** it warns that the public can run `get_public_reports()`. That is intentional.

## Step 7: Login and signup

**Added:** `login.html`, `js/login.js`, `js/supabase-client.js`, `js/helpers.js`, and a fixed copy of supabase-js 2.120.1 in `js/vendor/`.

**How it works**
- The browser checks the name, email and password before anything is sent. Supabase stores only a scrambled (hashed) password.
- Signup saves the name, and a database trigger copies it into `profiles`.
- Only the publishable key is in the code.

**Setting:** "Confirm email" is off in Supabase.

## Step 8: Saved checks

**Added:** a Save button on the Check page, and `dashboard.html` with `js/dashboard.js`.

**How it works**
- Nothing is saved until the user presses Save.
- The Dashboard greets the user by name and lists their checks, with a Delete button.
- Visitors who open the Dashboard are sent to the Login page.
- A visitor who logs in to save a check gets their message back on the Check page.

## Step 9: Scam reports

**Added:** `reported.html` and `js/reported.js`.

**How it works**
- Logged-in users send a link and a scam type. Only the domain is saved.
- Websites on our official list cannot be reported, and one user cannot report the same website twice.
- The Dashboard shows the status of each report.

**How to approve a report:** in Supabase, open Table Editor, then `reports`, and change `status` from `pending` to `approved` or `rejected`.

## Step 10: About and Contact

**Added**
- `about.html`: how the score works, its limits and privacy
- `contact.html` and `js/contact.js`: a form that saves messages in Supabase

**How to read messages:** in Supabase, open Table Editor, then `contact_messages`. They cannot be read through the website.

## Step 11: Final checks

Tested in Chromium. All seven pages were checked in English and Hindi, light and dark, at 360, 768 and 1280 pixels wide, and at the largest text size on phone and tablet widths.

| Check | Result |
|---|---|
| Text contrast at least 4.5 to 1 | Pass |
| One H1 per page, no skipped heading levels | Pass |
| Every field has a label, every image has an alt attribute | Pass |
| No sideways scrolling | Pass |
| Scoring tests | 28 of 28 pass |
| `innerHTML` or secret keys in our code | None |

**Page size before compression:** Home and About 42 KB, other pages 261 to 277 KB. Most of that is the Supabase library, which loads only on pages that need it.

**Not tested:** real phones, Safari, and a screen reader.

## Step 12: Redesign, shared look and Home page

The new design looks like an official assessment report: navy and grey, red only for risk, thin lines, no decoration.

**Added**
- `js/report.js`: draws the report. Home uses it now, and the Check page will use it next.
- `js/evidence.js`: finds the exact words and links behind each warning sign
- `js/home.js`: the sample report on the Home page
- `fonts/`: IBM Plex Sans Devanagari, with its licence. It covers English and Hindi.

**How it works**
- The score bar has one section for each rule, as wide as the points of that rule. Only the signs that were found are filled.
- The sample goes through the real scoring rules. They were not changed.
- Choosing a marked word or a finding highlights the matching word, finding and bar section. It works with a mouse, touch and keyboard.
- "Show the check step by step" takes about 1.3 seconds. It is instant if the device asks for less motion.
- Only `transform` and `opacity` are animated.

**Tested in Chromium:** 32 of 32 scoring and marking tests pass. Home is about 102 KB before compression, including 38 KB of fonts. Text contrast, headings and page width pass in both languages and both themes.

## Step 13: Redesign, Check page

- The Check page shows the same report as Home, for any pasted message.
- The five rules appear one by one in about 1.3 seconds, after the website age lookup.
- Changing language redraws the report without repeating the animation.

## Step 14: Redesign, other pages

- **Reported Scams:** search by website name, filter by scam type, and a count of matching reports.
- **Dashboard:** a summary of results. Long lists show 10 items at a time.
- **Forms:** the same sheet style as the report.

**Tested in Chromium:** all 32 scoring and marking tests pass. Signup, saving, searching, filtering and logout work. Text contrast, labels, headings and page width pass on the main pages in both languages and themes, at three widths. Login was audited in this round only in English and light mode, at desktop width.

See [demo.md](demo.md) for the demo guide.

## Step 15: Banknote theme, animations and live website

**Live website:** <https://aryandave19.github.io/flagged/>. It updates when `main` is pushed.

**Theme:** bottle green and brass, with the engraved line pattern that banknotes use against forgery (`images/rosette.svg`). This replaces the navy theme. Red is still used for risk and errors.

**Animations**
- The pattern turns into place once, and the Home title arrives in three short steps.
- The sample report plays once when it scrolls into view. Numbers count up and the bar fills smoothly.
- Explanations keep their space while hidden, so the page does not jump.
- Pages fade into each other in browsers that support it. Others simply load the next page.
- All of it is off for people whose device asks for less motion.

## Step 16: Documentation and automatic tests

- New README with screenshots, an animation and diagrams
- Guides for [scoring](scoring.md), [architecture](architecture.md), [security](security.md) and [testing](testing.md)
- GitHub runs the 32 browser tests after every push
- The Dashboard passed the layout and contrast checks in the new theme
