# Demo guide

## Before you start

1. Open <https://aryandave19.github.io/flagged/>. As a backup, run `python3 -m http.server 8000` in the project folder and open <http://localhost:8000>.
2. Check the internet. Login, saved checks, reports and website age need it. The score does not.
3. Open the Supabase project a little early, to make sure it is running.
4. Log in once to test your password, then log out.
5. Set the site to English, light mode and normal text size.
6. Keep this page open in another tab, so you can copy the messages.

## The demo

### 1. The problem (Home)
Say: "Scam messages rush people into paying. Flagged helps them stop and look at the evidence first."

- Point at the underlined words in the sample, then at a finding.
- Press **Show the check step by step**.

### 2. The main feature (Check)
Paste this message:

```
Your SBI account will be blocked today. Enter your OTP at https://sbi-kyc.example/login
```

Expected: **High risk, 75**. Show that each section of the bar is one rule.

Then paste this one:

```
Never share your OTP with anyone.
```

Expected: **No warning signs found, 0**. Say: "It contains the word OTP, but it is advice, so it adds no points. We also never call a message safe."

### 3. Live data (Check)
Paste `https://irctc.co.in`. The website age comes live from public domain records (RDAP).

### 4. Language and accessibility
- Switch to हिन्दी while the report is on screen. The report changes too.
- Press **A+** and **Dark mode**.
- Make the window narrow to show the phone layout.

### 5. Login and database
1. Log in. The Dashboard shows your name and a summary.
2. Go to Check, run a message and press **Save this check**.
3. Go back to the Dashboard. The new check is at the top.

### 6. Reported scams
- Search for `sbi`, then filter by scam type.
- Report `my-demo-scam.example`. The Dashboard shows "Waiting for review".
- In Supabase, open Table Editor, then `reports`, and change its `status` to `approved`. Refresh the public list.

Say clearly: "The existing reports are sample data. The `.example` sites are not real."

## If something goes wrong

| Problem | What to do |
|---|---|
| Website age says "unknown" | Say this is planned: the score still works without it |
| No internet | Show Home and Check. Both give a score offline on your own computer |
| Login fails | Show the Check page first, then try again |
| Old design appears | Press Ctrl+Shift+R |

## Questions you may be asked

**Why this design?**
The fine line pattern is the kind printed on banknotes to make forgery harder. Our site is about spotting fakes. Red is kept for risk and errors.

**How is the score calculated?**
Five fixed rules: brand imitation 35, OTP request 30, new website 15, urgent words 10, short link 10. They add up to 100. The code is in `js/score.js`.

**Is this AI?**
The checker does not use AI. It uses fixed rules, so every point can be explained.

**Why never say "safe"?**
A new scam may not match any rule. Saying "safe" could cost someone money.

**What is RDAP?**
The public record of domain names. We ask when a domain was registered. We send only the domain name and never open the link.

**What is Row Level Security?**
The database checks who is asking for each row. Even if someone changes our JavaScript, they can only reach their own data.

**Is it a problem that the Supabase key is visible?**
No. It is the publishable key, made for browsers. Row Level Security and table permissions protect the data.

**How do you stop harmful code in a pasted message?**
We show text with `textContent`, never `innerHTML`, so the browser does not run it. A Content Security Policy adds a second layer.

**Why can reports not appear immediately?**
Someone could report a genuine business. A person approves each report first.

**What are the limits?**
It misses wording and brands that are not in our lists, and it can flag a genuine message. Some website ages cannot be found.

**What would you add next?**
More Indian languages, more brands, and checking screenshots of messages.

## Where to find things in the code

| Topic | File |
|---|---|
| Scoring rules | `js/score.js` |
| Word and brand lists | `js/scam-data.js` |
| Live website age | `js/rdap.js` |
| Report and animation | `js/report.js` |
| Database and security | `supabase/schema.sql` |
| Scoring tests | <http://localhost:8000/tests.html> |
