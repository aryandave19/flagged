# How the scoring works

The code is in [`js/score.js`](../js/score.js) and the lists are in [`js/scam-data.js`](../js/scam-data.js).

```mermaid
flowchart TD
    A[Pasted message] --> B[Find the links]
    A --> C[Clean the words]
    B --> D[Copies a brand? +35]
    B --> E[Under 30 days old? +15]
    B --> F[Shortened? +10]
    C --> G[Asks for a secret? +30]
    C --> H[Urgent words? +10]
    D & E & F & G & H --> I[Add the points]
    I --> J{Score}
    J -->|35 to 100| K[High risk]
    J -->|1 to 34| L[Be careful]
    J -->|0| M[No warning signs found]
```

Each rule counts once, however many times it matches. The points add up to 100, so the score never needs to be cut off.

## Copies a bank or brand: 35 points

Alone, this is enough for "High risk".

| Step | Example |
|---|---|
| Find the registered domain | `sbi.co.in.evil.xyz` is really `evil.xyz` |
| Skip official websites | `onlinesbi.sbi`, and anything ending in `.bank.in` or `.gov.in` |
| Undo number tricks | `amaz0n` becomes `amazon` |
| Look for brand names | `flipkart-offer.xyz` |
| Allow one wrong letter in long names | `flipkartt.com` |
| Short names need a second clue | `sbikyc.in` matches, `busbiz.com` does not |

## Asks for an OTP, PIN or password: 30 points

One sentence must contain both a secret word ("OTP") and an asking word ("share", "enter", "batao").

| Message | Points | Why |
|---|:---:|---|
| Share your OTP now | 30 | Asks for a secret |
| Never share your OTP | 0 | This is advice |
| OTP kisi ko mat batao | 0 | The same advice in Hinglish |
| Enter your PIN code for delivery | 0 | A postal code, not a secret |

## Website under 30 days old: 15 points

[`js/rdap.js`](../js/rdap.js) asks the public domain records when the domain was registered.

- `.com`, `.net` and `.in` go straight to their registries. Others go through rdap.org.
- If there is no answer in 5 seconds, the age is "unknown" and adds 0 points.
- Shortened links are skipped, because the age of the shortener says nothing.

## Urgent or threatening words: 10 points

Examples are "blocked", "legal action", "turant" and "तुरंत". This is worth little alone, because genuine messages can be urgent too.

## Shortened link: 10 points

Services such as `bit.ly` hide the real website. They are common in genuine messages, so this also scores low.

## Why not say "safe"?

A score of 0 only means that our five rules found nothing. A new kind of scam could still score 0.
