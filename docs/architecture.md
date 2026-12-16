# Architecture

Flagged is a static website. The browser does the scoring. Supabase handles login and storage.

## What happens during a check

```mermaid
sequenceDiagram
    actor User
    participant Page as Check page
    participant RDAP as Domain records
    participant DB as Supabase
    User->>Page: Pastes a message
    Page->>Page: Finds links, without opening them
    Page->>RDAP: Sends only the domain name
    RDAP-->>Page: Registration date, or nothing
    Page->>Page: Applies the five rules
    Page-->>User: Shows the report
    opt The user logs in and presses Save
        Page->>DB: Saves the message and result
    end
```

## Database

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : has
    AUTH_USERS ||--o{ CHECKS : saves
    AUTH_USERS ||--o{ REPORTS : sends
    PROFILES {
        uuid id PK
        text full_name
        timestamptz created_at
    }
    CHECKS {
        bigint id PK
        uuid user_id FK
        text message
        text domain
        int score
        text result
        jsonb reasons
        timestamptz created_at
    }
    REPORTS {
        bigint id PK
        uuid user_id FK
        text domain
        text scam_type
        text status
        timestamptz created_at
    }
    CONTACT_MESSAGES {
        bigint id PK
        text name
        text email
        text message
        timestamptz created_at
    }
```

`reasons` stores rule names, not sentences. That is why an old check can be shown in either language.

### Life of a report

```mermaid
stateDiagram-v2
    [*] --> pending: User sends a report
    pending --> approved: Reviewer accepts
    pending --> rejected: Reviewer declines
    approved --> [*]: Shown publicly
    rejected --> [*]: Never shown publicly
```

## JavaScript files

| File | Job |
|---|---|
| `settings.js` | Dark mode, text size and mobile menu. Loads first, to avoid a white flash |
| `translations.js`, `language.js` | All text, and the language switcher |
| `helpers.js` | Small functions that several pages share |
| `scam-data.js`, `links.js`, `score.js` | The scoring rules |
| `rdap.js` | Website age |
| `evidence.js`, `report.js` | Marked words, the report and its animation |
| `supabase-client.js` | Connects to Supabase |
| `home.js`, `check.js`, `reported.js`, `dashboard.js`, `contact.js`, `login.js` | One for each page that needs its own code |

## Design decisions

| Decision | Reason |
|---|---|
| No framework | The whole project can be read and explained |
| Rules instead of AI | Every point has a reason, and the same message gets the same points for its words |
| Scoring in the browser | The message stays private unless the user saves it |
| Navbar repeated in each page | Simple, and it works before JavaScript loads |
| Library and fonts stored here | No other website's code runs on our pages |
| Reports need approval | A genuine business could be reported by mistake |
