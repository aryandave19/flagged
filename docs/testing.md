# Testing

## Automatic tests

[`tests.html`](../tests.html) runs 32 tests in the browser. They cover the scoring rules, link reading and marked words, in English, Hindi and Hinglish.

- **On your computer:** open <http://localhost:8000/tests.html>
- **Live:** open <https://aryandave19.github.io/flagged/tests.html>
- **On GitHub:** they run in Chrome after every push. See [`tests.yml`](../.github/workflows/tests.yml).

To add a test, add a line to `TESTS` in [`js/tests.js`](../js/tests.js): the message, then the rules it should trigger.

```js
["Never share your OTP with anyone.", ""],
["Win a prize: bit.ly/abc123", "short"],
```

## Checks done in Chromium

| Area | What was checked |
|---|---|
| Layout | All seven pages at 360, 768 and 1280 pixels wide, with no sideways scrolling |
| Text size | Largest size at 360 and 768 pixels |
| Contrast | Text at least 4.5 to 1 against its background, in both themes |
| Structure | One H1 per page, no skipped heading levels, labels on every field |
| Languages | Both languages on every page |
| Accounts | Signup, wrong password, login, logout |
| Data | Save, delete, report, duplicate report, approval, search and filters |
| Failure | Website age lookup blocked: the score still appears |
| Security | The attacks listed in [security.md](security.md) |

## Not tested

- Real phones
- Safari and Firefox
- A screen reader
- Hindi wording, which should be reviewed by a fluent speaker
