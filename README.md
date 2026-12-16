# Flagged

A website that helps people in India spot a scam before they lose money.

Paste a message or link and Flagged gives it a score from 0 to 100, with a
reason for every point. It never calls anything "safe": no tool can promise that.

**Live website:** <https://aryandave19.github.io/flagged/>

## Built with

Plain HTML, CSS and JavaScript, with Supabase for login and the database.
There is no framework and no build step.

## Features

- Score from 0 to 100 with a reason for every point
- Live website age from public domain records (RDAP)
- English and Hindi
- Dark mode and adjustable text size
- Login, saved checks and a personal dashboard
- Scam reports that appear publicly only after review, with search and filters

## Run it on your computer

```
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Documents

- [docs/plan.md](docs/plan.md): pages, scoring rules, database tables and build steps
- [docs/demo.md](docs/demo.md): demo steps and likely questions
- [docs/progress.md](docs/progress.md): what each step added and how to test it

## Folders

| Path | What is in it |
|---|---|
| `*.html` | One file for each page |
| `css/style.css` | All the styles |
| `js/score.js` | The five scoring rules |
| `js/scam-data.js` | Word lists, brands and official websites |
| `js/report.js`, `js/evidence.js` | The assessment report and its marked words |
| `js/links.js`, `js/rdap.js` | Finding links, looking up website age |
| `js/translations.js` | All the text in both languages |
| `js/vendor/` | The Supabase library, version 2.120.1 |
| `fonts/` | IBM Plex Sans Devanagari (Open Font License) |
| `supabase/schema.sql` | Database tables and security rules |

## Use your own Supabase project

1. Create a project and run `supabase/schema.sql` in the SQL Editor.
2. Put your project URL and **publishable** key in `js/supabase-client.js`. Never use the secret key.
3. Replace the project URL in the `Content-Security-Policy` line of `login.html`, `dashboard.html`, `reported.html` and `contact.html`.
4. For testing, turn off "Confirm email" in the Authentication settings.

## Manage reports and messages

In the Supabase Table Editor:

- **Reports:** open `reports` and change `status` to `approved` or `rejected`.
- **Messages:** open `contact_messages`.

## Security

- Row Level Security is on for every table. Users can only reach their own rows.
- User text is shown with `textContent`, so pasted code never runs.
- Pasted links are never opened. Only the domain name is sent, to look up its age.

## Limits

- The rules miss wording and brands that are not in the lists, and can flag a genuine message.
- Some website ages cannot be found. Flagged then says "age unknown" and still gives a score.
- The contact form has no CAPTCHA, so spam is possible.

Run the scoring tests by opening <http://localhost:8000/tests.html>.
