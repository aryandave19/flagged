# Progress

Each step is built, tested and committed before the next one starts.

| Step | What it adds | Status |
|---|---|---|
| 1 | Layout, navbar, dark mode, font size | Done |
| 2 | English and Hindi | Not started |
| 3 | Scoring rules | Not started |
| 4 | Check page | Not started |
| 5 | Domain age (RDAP) | Not started |
| 6 | Database and security rules | Not started |
| 7 | Login and signup | Not started |
| 8 | Saved checks | Not started |
| 9 | Scam reports | Not started |
| 10 | About and Contact | Not started |
| 11 | Final checks | Not started |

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
