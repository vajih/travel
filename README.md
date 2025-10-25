# Travel — Rank Your World (MVP)

A no-backend demo of your social travel app concept where people rank **hotels, tours, and cities** *relative to one another*, not just with star ratings. Built with plain **HTML/CSS/JS** and **localStorage** so you can open it instantly in a browser.

## Run locally
- Open `index.html` directly in your browser, or
- Use VS Code’s *Live Server* extension for automatic reloads.

No build step, no dependencies.

## What works (MVP)
- Create or pick a **list** (e.g., *Romantic Destinations*, *Boutique Hotels I Love*).
- Add items to a list (hotel / tour / city).
- **Pairwise ranking** UI (“Which do you prefer?”) using an Elo system to keep an ordered list.
- See your **ordered list** update in real time.
- **Feed** shows comparisons from people you follow (pre-seeded with demo users).
- **Profile** lets you follow/unfollow, and shows a naive **taste match** score.
- All data is saved in your browser (localStorage).

## Files
- `index.html` – App shell and views (Feed, Rank, Lists, Profile)
- `assets/css/styles.css` – Minimal, clean styling
- `assets/js/sampleData.js` – Pre-seeded users, items, lists
- `assets/js/app.js` – App logic (storage, UI, Elo, feed, profile)

## Next steps (when you’re ready)
- Replace localStorage with a backend (Supabase: auth, tables for users/items/lists/follows/likes/comparisons).
- Add images and discovery (search hotels/tours/cities via a travel API).
- Expand social (comments, share lists, collaborative lists).
- Improve ranking model (per-user list tags, matchup selection, cold-start recommendations).
- “Taste twin” discovery and list import.
