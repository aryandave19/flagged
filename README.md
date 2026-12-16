<div align="center">

<img src="images/flag.svg" alt="" width="64">

# Flagged

**Spot a scam before you lose money.**

Paste a suspicious message or link. Flagged scores it from 0 to 100 and shows the evidence for every point.

[![Tests](https://github.com/aryandave19/flagged/actions/workflows/tests.yml/badge.svg)](https://github.com/aryandave19/flagged/actions/workflows/tests.yml)
![HTML, CSS and JavaScript](https://img.shields.io/badge/built_with-HTML_·_CSS_·_JavaScript-0f4438)
![Supabase](https://img.shields.io/badge/database-Supabase-0f4438)
![Languages](https://img.shields.io/badge/languages-English_·_हिन्दी-a67c37)

### [Open the live website](https://aryandave19.github.io/flagged/)

[How it works](docs/scoring.md) · [Architecture](docs/architecture.md) · [Security](docs/security.md) · [Testing](docs/testing.md) · [Demo guide](docs/demo.md)

</div>

![The Flagged home page](docs/images/home.webp)

## The problem

Scam messages copy banks, delivery companies and employers, and rush people into paying. Most people have a few seconds to decide and no easy way to check.

Flagged gives them a second opinion they can understand. Every point has a reason, in English or Hindi. It never calls a message "safe", because no tool can promise that.

## See it work

![The report checks five rules one by one and marks the suspicious words](docs/images/report.webp)

Try this message on the [Check page](https://aryandave19.github.io/flagged/check.html):

```
Your SBI account will be blocked today. Enter your OTP at https://sbi-kyc.example/login
```

| Warning sign | Points | Found here? |
|---|:---:|---|
| Web address copies a bank or brand | 35 | Yes, `sbi-kyc.example` |
| Asks for an OTP, PIN or password | 30 | Yes, "Enter your OTP" |
| Website is under 30 days old | 15 | Unknown |
| Urgent or threatening words | 10 | Yes, "blocked" |
| Shortened link | 10 | No |
| **Score** | **100** | **75: High risk** |

**35 or more** is High risk, **1 to 34** is Be careful, and **0** is No warning signs found. [Read how each rule works](docs/scoring.md).

## Features

| | |
|---|---|
| **Explained scores** | Five fixed rules that add up to exactly 100. No hidden model. |
| **Marked evidence** | The exact words and links are underlined. Choose one to see why it matters. |
| **Live website age** | Looked up in the public domain records (RDAP) while you wait. |
| **Two languages** | The whole site, and the rules, work in English and Hindi. The rules also know Hinglish. |
| **Personal dashboard** | Log in to save checks and see a summary. |
| **Reviewed reports** | Users report scam websites. A person approves each one before it is public. |
| **Accessible** | Dark mode, four text sizes, keyboard support, and reduced motion. |
| **Light** | No framework and no build step. |

## Screenshots

![The Check page after testing a fake bank message](docs/images/check.webp)

| Dashboard | Reported scams |
|---|---|
| ![Dashboard with a summary of saved checks](docs/images/dashboard.webp) | ![Public list of reported websites with search and filters](docs/images/reported.webp) |

| Hindi and dark mode | Report on a phone | Search on a phone |
|---|---|---|
| ![Home page in Hindi and dark mode](docs/images/phone-home.webp) | ![Report in Hindi on a phone](docs/images/phone-check.webp) | ![Reported scams on a phone](docs/images/phone-reported.webp) |

The people, messages and reports shown are sample data. Websites ending in `.example` do not exist.

## How it fits together

```mermaid
flowchart LR
    User([User]) --> Page[Website<br>HTML, CSS, JavaScript]
    Page --> Rules[Five scoring rules<br>run in the browser]
    Page -- domain name only --> RDAP[(Public domain<br>records)]
    Page -- login, saved checks, reports --> DB[(Supabase<br>with Row Level Security)]
    Rules --> Report[Score, reasons<br>and marked words]
    RDAP --> Report
```

The message stays in the browser unless the user logs in and presses Save. [Read the full architecture](docs/architecture.md).

## Run it yourself

You need Python 3 and a browser. There is nothing to install.

```bash
git clone https://github.com/aryandave19/flagged.git
cd flagged
python3 -m http.server 8000
```

Open <http://localhost:8000>, or <http://localhost:8000/tests.html> for the tests.

<details>
<summary><b>Use your own Supabase project</b></summary>

1. Create a project and run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor.
2. Put your project URL and **publishable** key in `js/supabase-client.js`. Never use the secret key.
3. Replace the project URL in the `Content-Security-Policy` line of `login.html`, `dashboard.html`, `reported.html` and `contact.html`.
4. For testing, turn off "Confirm email" in the Authentication settings.

</details>

<details>
<summary><b>Approve reports and read messages</b></summary>

In the Supabase Table Editor:

- **Reports:** open `reports` and change `status` to `approved` or `rejected`.
- **Contact messages:** open `contact_messages`.

</details>

## Project structure

```
flagged/
├── index.html  check.html  reported.html  dashboard.html
├── about.html  contact.html  login.html
├── tests.html            Scoring tests that run in the browser
├── css/style.css         All styles, themes and animations
├── js/
│   ├── score.js          The five rules
│   ├── scam-data.js      Word lists, brands, official websites
│   ├── links.js          Finds links and their real domain
│   ├── rdap.js           Live website age
│   ├── evidence.js       Finds the words to underline
│   ├── report.js         Draws the report
│   ├── translations.js   All text in English and Hindi
│   └── ...               One small file for each page
├── supabase/schema.sql   Tables, permissions and security rules
├── fonts/  images/       Stored here, nothing loaded from other sites
└── docs/                 Guides and screenshots
```

## Documentation

| Guide | What it covers |
|---|---|
| [Scoring](docs/scoring.md) | Each rule, with examples and reasons |
| [Architecture](docs/architecture.md) | How the files, database and outside services connect |
| [Security](docs/security.md) | What is protected, how, and what is not |
| [Testing](docs/testing.md) | How it was tested, results and gaps |
| [Demo guide](docs/demo.md) | What to show, and likely questions |
| [Progress log](docs/progress.md) | What each step added |
| [Original plan](docs/plan.md) | The plan written before any code |

## Known limits

- The rules miss wording and brands that are not in the lists.
- A genuine message can sometimes be flagged.
- Some website ages cannot be found. The score still works without them.
- The contact form has no CAPTCHA.

## Credits

- [Supabase](https://supabase.com) for login and the database (`supabase-js`, MIT licence)
- [IBM Plex Sans Devanagari](https://github.com/IBM/plex) (Open Font License, included in `fonts/`)
- Public domain records from domain registries and [rdap.org](https://rdap.org)

**Lost money to a scam in India?** Call **1930** or report it at [cybercrime.gov.in](https://cybercrime.gov.in).
