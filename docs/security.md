# Security and privacy

## What is protected

| Risk | Protection |
|---|---|
| A user reads another user's checks | Row Level Security returns only rows the user owns |
| A user approves their own report | Users have no permission to send a `status` |
| Public reports reveal who sent them | `get_public_reports()` returns only domain, scam type and date |
| Code hidden in a pasted message | Shown with `textContent`, never `innerHTML` |
| Code from another website | A Content Security Policy allows only our own scripts |
| Opening a dangerous link by accident | Links are read as text. They are never opened or made clickable |
| Wrong data sent straight to the database | Database rules check length, score range and allowed values |
| A leaked secret key | Only the publishable key is in the code |

## Who can do what

| Table | Visitor | Logged-in user |
|---|---|---|
| `profiles` | Nothing | Read and rename their own |
| `checks` | Nothing | Read, add and delete their own |
| `reports` | Nothing | Read their own, add new ones as pending |
| `contact_messages` | Add only | Add only |

The rules are in [`supabase/schema.sql`](../supabase/schema.sql).

## The key in the code is meant to be there

`js/supabase-client.js` contains a Supabase **publishable** key, which is made for browsers. It gives a visitor no more access than the table above.

## Attacks we tried

With two test accounts, these were all refused:

- Reading each table without logging in
- Reading or deleting another user's checks
- Adding a report that was already approved, or approving one's own
- Saving a check under another user's ID
- Reading contact messages while logged in
- Saving a score of 900

## Privacy

- Checking a message sends nothing but domain names, and only to look up their age.
- The message is stored only when a logged-in user presses Save. They can delete it.
- Only the domain of a reported link is stored, never the full link.

## Known gaps

- The project owner can see saved messages in the Supabase dashboard.
- The contact form has no CAPTCHA, so spam is possible.
- Email confirmation is off, so someone can sign up with an email address they do not own.
