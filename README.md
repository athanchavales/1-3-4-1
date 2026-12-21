# Barnet Nightingales FC — 1-3-4-1 Coaching System

Role cards, movement diagrams, transitions, a 6-session training plan, and rules & principles for our 9v9 **1-3-4-1** (GK · 3 defenders · 4 midfielders · 1 striker).

## Files

| File | What it is | Edit it to… |
|---|---|---|
| `index.html` | The page layout: header, tabs and empty sections | change the header text or the tab names |
| `css/style.css` | All the styling: Nightingales black & yellow, layout, phone sizes | change colours, fonts or spacing |
| `js/data.js` | **All the team content**: positions, phases, sessions & drills, rules, principles, pitch shapes, movement arrows and transitions | change what the cards and sessions say |
| `js/app.js` | The code that draws the pitches and fills the tabs | (only if you want to change how the app works) |
| `assets/badge.png` | Club badge (header and browser tab icon) | swap the badge |

`js/data.js` must load before `js/app.js`. `index.html` already does this, so keep that order.

### Quick edits in `js/data.js`

- **Card wording:** find the position in `POSITIONS` (for example `id:"lcm"`), then edit `desc`, `moves` or `cue` for the phase (`defend`, `attack`, `build`, `press`).
- **Sessions and drills:** edit `SESSIONS`. Each drill's `phase` chooses which shape its mini-pitch shows.
- **Where players stand on the diagrams:** edit `SHAPES`. Each player is `[x, y]` on a 200 × 280 pitch, and the team attacks upwards.
- **Movement arrows:** edit `ARROWS`, given as `[startX, startY, endX, endY]`.
- **Position colours:** edit `POS_COLOR`.

## Put it on GitHub Pages

1. Upload **all** the files and folders (`index.html`, `css/`, `js/`, `assets/`, `README.md`, `.nojekyll`) to your repository, keeping the folders as they are.
2. Delete any old single-file version of `index.html` first, so the new one replaces it.
3. **Settings → Pages**: Source *Deploy from a branch*, Branch `main`, folder `/ (root)`, then **Save**.
4. Your site appears at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/` after a minute or two.

> To upload folders on github.com, drag the whole set of files and folders into the **Add file → Upload files** page. GitHub keeps the folder structure.
