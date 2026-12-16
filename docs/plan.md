# Flagged: build plan

> This is the original plan, written before the code. The design and some files changed later. See the [architecture guide](architecture.md) for how the site works now.

## Context

Flagged helps Indian users spot a scam before they lose money. A user pastes a message or link and gets a score from 0 to 100, with a reason for every point.

It uses plain HTML, CSS, JavaScript and Supabase, and the code must be simple enough for a 2nd-year student to explain. The repo holds only `README.md` and `.mcp.json`, and the Supabase project has no tables of its own, so everything is new.

**Your decisions**
- Reports become public only after you approve them.
- Saved checks include the pasted message.
- Email confirmation is off for now.

**What I tested**
- Browsers can call RDAP directly (CORS is allowed) for `.com`, `.in`, `.xyz`, `.top` and `.online`. No backend function is needed.
- `.com` and `.in` lookups return a registration date.
- The shared `rdap.org` service blocked me after a few quick requests. We will call the `.com`/`.net` and `.in` registries directly and use `rdap.org` only for other endings.

## Pages

| Page | What it does | Login needed |
|---|---|---|
| Home `index.html` | Explains the site, links to Check | No |
| Check `check.html` | Paste box, score, reasons, Save button | Only to save |
| Reported Scams `reported.html` | Public list, plus the report form | Only to report |
| Dashboard `dashboard.html` | My saved checks (with delete), my reports and their status, logout | Yes |
| About `about.html` | How scoring works, its limits, helpline 1930 and cybercrime.gov.in | No |
| Contact `contact.html` | Contact form | No |
| Login/Signup `login.html` | Both forms; goes to Dashboard if already logged in | No |

## Scoring

The points add up to exactly 100, so the score never needs a cap and every point has a reason. Each rule counts once, even if a message has several links.

| Rule | Points |
|---|---|
| Domain imitates a known bank or brand | 35 |
| Asks for OTP, PIN or password | 30 |
| Domain is under 30 days old | 15 |
| Urgent or threatening words | 10 |
| Shortened link | 10 |

| Score | Result |
|---|---|
| 35 to 100 | High risk |
| 1 to 34 | Be careful |
| 0 | No warning signs found |

An imitation domain alone is "High risk", and so is an OTP request plus any other sign. The word "safe" never appears as a result.

**How the rules work**
- **OTP:** needs an asking word ("share", "send", "enter", "batao") and a secret word in the same sentence. Sentences such as "Never share your OTP" are skipped, because real banks send those.
- **Word lists:** cover English, Hindi and Hinglish.
- **Imitation:** looks for a brand name, or a near-spelling such as `amaz0n`, in a domain that is not on that brand's official list. Names ending in `.bank.in` and `.gov.in` count as official because registration there is restricted.
- **Main domain:** a short list of endings (`co.in`, `bank.in`, `gov.in` and so on) finds the registered part of a link. `sbi.co.in.evil.xyz` becomes `evil.xyz`.
- **Age:** if RDAP fails, finds nothing or takes over 5 seconds, we show "Age unknown", add 0 points and still give the score. Shortened links skip this lookup because the shortener's own age tells us nothing.

## Database tables

| Table | Columns |
|---|---|
| `profiles` | `id` (same as the auth user), `full_name`, `created_at` |
| `checks` | `id`, `user_id`, `message` (max 5000 characters), `domain` (may be empty), `score` (0 to 100), `result` (`high`, `careful`, `none`), `reasons` (JSON list of rule name and points), `created_at` |
| `reports` | `id`, `user_id`, `domain`, `scam_type`, `status` (`pending`, `approved`, `rejected`), `created_at` |
| `contact_messages` | `id`, `name`, `email`, `message`, `created_at` |

`reasons` stores rule names rather than sentences, so old checks can be shown in either language. `reports` has no message column, so there is no message text that could leak.

**Row Level Security is on for every table**

| Table | Visitor | Logged-in user |
|---|---|---|
| `profiles` | Nothing | Read and update own row |
| `checks` | Nothing | Read, add and delete own rows |
| `reports` | Nothing | Read own rows; add own rows as `pending` only |
| `contact_messages` | Add only | Add only |

**Two small database functions**
- `handle_new_user()` is a trigger that creates the profile at signup.
- `get_public_reports()` returns only `domain`, `scam_type` and the date of approved reports. RLS hides rows, not columns, so this function is the only public way to see reports. Supabase's security advisor will probably warn that the public can run it; that is intentional.

You approve reports and read contact messages in the Supabase Table Editor, so there is no admin page.

## File list

```
index.html  check.html  reported.html  dashboard.html
about.html  contact.html  login.html
tests.html              scoring tests, opened in the browser
css/style.css           all styles, including dark mode and mobile
js/settings.js          dark mode and font size (loaded first, avoids a flash)
js/translations.js      English and Hindi text
js/language.js          language switcher
js/supabase-client.js   project URL and publishable key
js/scam-data.js         word lists, brands, official domains, shorteners
js/links.js             finds links and their main domain
js/rdap.js              domain age lookup
js/score.js             the five rules and the result
js/check.js  js/reported.js  js/dashboard.js  js/contact.js  js/login.js
js/vendor/supabase.js   fixed version of the Supabase library
images/                 small SVG illustrations, favicon
supabase/schema.sql     tables, policies and functions
README.md               setup, how it works, limits
```

Scripts are ordinary `<script defer>` files with no build step. The navbar is repeated in each HTML page, which is easy to explain and works before JavaScript loads. The Supabase library loads only on pages that use it.

## Security and quality rules

- User text is shown with `textContent` only, never `innerHTML`.
- Pasted links are never opened, fetched or made clickable. Only the main domain name goes to the RDAP service, and the Check page says so.
- Only the publishable key is in the frontend.
- Each page has a Content Security Policy that blocks outside scripts.
- Because messages are saved, saving is a button press and never automatic. A note beside it says the message will be stored and asks users to remove personal details first.
- Forms are validated in the browser, and database constraints check again.
- Pages use semantic headings, labels, alt text, visible focus and an `aria-live` result area.
- System fonts and SVG images keep pages light. Any photo you add later should be compressed WebP.

## Steps

I stop after each one so you can test and commit.

1. **Layout:** Home page, styles, navbar, mobile menu, dark mode, font size.
2. **Language:** English/Hindi switcher. Later steps add their text in both languages.
3. **Scoring without age:** links, word lists, four rules, `tests.html`.
4. **Check page:** paste box, score, reasons, result.
5. **Domain age:** RDAP lookup and "Age unknown".
6. **Database:** write `schema.sql`, apply it to your Supabase project, test RLS.
7. **Login/Signup:** validation, login, logout, protected Dashboard. Before testing, you turn off "Confirm email" in Supabase under Authentication.
8. **Saved checks:** Save button, Dashboard list, delete.
9. **Reports:** report form, public list, my reports on the Dashboard.
10. **About and Contact:** both pages, contact form saving to the database.
11. **Final pass:** accessibility, mobile, speed, security advisor, README.

## Verification

Run `python3 -m http.server 8000` in the project folder and open `http://localhost:8000`. Node is not installed and not needed.

- **Scoring (`tests.html`):**
  - A fake SBI KYC message with an OTP request gives High risk.
  - "Never share your OTP" adds no points.
  - `bit.ly` gives Be careful.
  - `sbi.co.in@evil.xyz` is read as `evil.xyz`.
  - `onlinesbi.sbi` and `sbi.bank.in` are not called imitations.
  - Plain text gives No warning signs found.
- **RDAP:** test an old `.com`, an old `.in` and an unregistered name, then block the request in browser dev tools. A score must appear every time. The under-30-days rule is tested with made-up dates.
- **RLS:** with two test accounts, A cannot read B's checks or reports. A visitor cannot read any table, and nobody can add an already approved report. `get_public_reports()` returns only its three fields.
- **Unsafe text:** paste `<img src=x onerror=alert(1)>`, save it and view it on the Dashboard. It must appear as plain text.
- **Display:** every page at 360px wide, in both languages, in dark mode and at the largest font size.

## Known limits

- Word lists miss new wording, and the brand list covers only common Indian banks and brands.
- Some domain endings have no RDAP, so their age stays unknown.
- The contact form has length limits but no CAPTCHA, so spam is possible.
- A Hindi speaker should review the translations before you submit.

## Check against the 10 website requirements

| Requirement | Where it is met |
|---|---|
| Multi-language | Step 2: headings, buttons and descriptions switch between English and Hindi |
| Accessibility | Steps 1 and 11: font size, dark mode, alt text, H1/H2/H3, SVG images |
| Login | Step 7: password rules, and **"Welcome, <name>" on the Dashboard** (added after this check) |
| Database | Steps 8 to 10: checks and reports are saved and shown back |
| Multiple pages | 7 pages. **Step 1 creates all of them as simple shells so every link works** (added after this check) |
| Responsive | Step 1, checked at phone, tablet and desktop widths |
| Real-world problem | Check page |
| Performance | No framework; small fonts stored in the project (added in the redesign); Supabase library only where needed |
| External API | Step 5: live RDAP lookup of the domain the user pastes |
| GitHub | One meaningful commit per step, **pushed to GitHub** (added after this check) |
