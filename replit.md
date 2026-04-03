# Lovely Journal

A personal productivity and journaling web application — a "sanctuary for thoughts, dreams, and memories." Features a full points economy, minigames arcade, and item shop.

## Features

- **Authentication:** Local signup/login using `localStorage`; 50pt welcome bonus on signup; animated loading screen; toast notifications
- **Home Dashboard:** 6-stat grid (points, journal streak, entries, wishes, quotes, songs), daily login +15pts, active buffs display, quick-access cards for Arcade and Shop
- **Daily Journal:** Write entries with mood picker (8 moods), search/filter, word count display, view/edit modals; +10 pts per entry
- **Wishlist:** Priority badges (High/Medium/Low), category filter, drag-and-drop style completion; +20 pts on complete
- **Quotes:** 6 categories (Motivation, Love, Life, Wisdom, Humor, Success), auto-generate on load, save to favorites; +5 pts to save
- **Music:** Premium music player with shuffle/repeat, drag-and-drop upload, waveform visualizer, playlist
- **Arcade:** 3 minigames — Memory Match (3 difficulties, flip cards), Word Scramble (60s timer, streaks, hints), Bubble Pop (combo multiplier, floating score)
- **Shop:** 8 purchasable items — 3 themes (Night Owl, Cherry Blossom, Golden Hour), 3 buffs (Score Booster, XP Rush, Streak Shield), Prestige Badge, Lucky Charm
- **Points Economy:** Earned from all activities; spent in Shop; multiplied by XP Rush buff; Arcade points multiplied by Score Booster

## Tech Stack

- **Frontend:** Vanilla HTML5, CSS3, JavaScript (no framework)
- **Backend:** Node.js HTTP static file server (`server.js`)
- **Storage:** Browser `localStorage` for all user data
- **Fonts:** Google Fonts (DM Sans, DM Serif Display)

## Project Structure

Flat structure — each feature has its own HTML/CSS/JS file:

- `index.html` + `auth.js` + `auth.css` — Entry point, loading screen, login/signup
- `home.html` + `home.js` + `home.css` — Dashboard with stats and activity feed
- `journal.html` + `journal.js` + `journal.css` — Journal with search, mood filter, modals
- `wishlist.html` + `wishlist.js` + `wishlist.css` — Wishlist with priorities and categories
- `quotes.html` + `quotes.js` + `quotes.css` — Quotes with 6 categories, favorites
- `music.html` + `music.js` + `music.css` — Premium music player
- `arcade.html` + `arcade.js` + `arcade.css` — 3 minigames with high score tracking
- `shop.html` + `shop.js` + `shop.css` — Points shop with themes and buffs
- `points.js` — Shared points economy utility (must load before page JS on every page)
- `main.css` — Global styles, CSS variables, sidebar, toast, layout
- `server.js` — Node.js static file server on port 5000

## Key Architecture Notes

- `points.js` must be loaded BEFORE page-specific JS on every page
- Themes applied via `localStorage.setItem('activeTheme_${userId}', themeKey)` and `document.body.dataset.theme`; `applyActiveTheme()` in `points.js` restores on every page load
- Sidebar template is consistent across all pages: sidebar-brand, sb-link nav items, sidebar-points widget (`id="sidebar-points"`), logout button
- All pages redirect unauthenticated users to `index.html`
- CSS variables defined in `main.css`: `--g-brand`, `--font-serif`, `--font`, `--r-*`, `--n-*`, `--shadow-*`, `--ease-spring`, `--t-normal`, `--sb-w: 270px`
- Score Booster buff doubles arcade points via `getScoreMultiplier()` in `arcade.js`
- XP Rush buff multiplies all `addPoints()` calls via `getActiveBuffs()` in `points.js`

## Points Economy

| Activity | Points |
|---|---|
| Daily login | +15 |
| Journal entry | +10 |
| Complete wish | +20 |
| Save a quote | +5 |
| Memory Match win (Easy/Med/Hard) | 30/50/80+ base |
| Word Scramble | +15/word + streak bonus |
| Bubble Pop | score × 0.1 |

## Running the App

```bash
node server.js
```

Serves on `0.0.0.0:5000`.

## Deployment

Configured as `autoscale` deployment running `node server.js`.
