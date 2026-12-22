# Barnet Nightingales FC — 1-3-4-1 Coaching System

Role cards, movement diagrams, transitions, a 6-session training plan, rules & principles, and a 20-question player quiz for our 9v9 **1-3-4-1** (GK · 3 defenders · 4 midfielders · 1 striker).

## Player Quiz tab

- Players type their name, pick their position and answer **20 questions** from the role cards, 5 each on Defending, Attacking, Build-up and Pressing.
- After each answer they see straight away whether it was right, and why.
- At the end they get a score out of 20, a level (Match ready → Keep learning), a score for each phase and the questions to look at again.
- **Read my role card** opens their position's card in the Role Cards tab.
- **Read questions aloud** is there for players who find reading hard.
- **See all results** lists every result taken on that device. **Everyone can view it**, download it as a CSV or print it.
- **Only the coach can delete results.** Tap **🔒 Coach: unlock to delete** and enter the coach PIN. Then you can delete one result or all of them, change the PIN, and **🔒 Lock** again. Coach mode also locks by itself when you leave the Quiz tab.
- **Starting coach PIN: `1341`.** Change it on each device the first time you unlock (**Change coach PIN**), because this README is public on GitHub. The PIN is saved on that device as a scrambled fingerprint, never as the PIN itself.
- Results stay in that browser only and are never sent anywhere.

> **About the PIN:** it stops players deleting results by accident or for fun. It isn't bank-level security: someone who knows how could still clear the browser's data. That removes all the saved results too, so it can't be done quietly.

## Works on phones, tablets and computers

- **Phones:** the four tabs sit in a bar at the bottom of the screen, like an app. The position and phase buttons stay pinned at the top while you scroll. You can swipe the row of positions sideways. The pitch diagrams fill the width of the screen.
- **Tablets:** the pitch sits beside the card text in a wider column.
- **Everything:** no text is smaller than 12px and every button is at least 44px tall. Tapping a card in "Quick Reference" jumps up to that card. It works with the notch and home bar on iPhones.

Tip: on a phone, use *Add to Home Screen* (Safari share menu, or Chrome ⋮ menu) to open it like an app, with the club badge as the icon.

## Files

| File | What it is | Edit it to… |
|---|---|---|
| `index.html` | The page layout: header, tabs and empty sections | change the header text or the tab names |
| `css/style.css` | All the styling: Nightingales black & yellow, layout, phone sizes | change colours, fonts or spacing |
| `js/data.js` | **All the team content**: the nine role cards (synced with the printed cards), sessions & drills, rules, principles, pitch shapes, movement arrows and transitions | change what the cards and sessions say |
| `js/app.js` | The code that draws the pitches and fills the tabs | (only if you want to change how the app works) |
| `js/questions.js` | **The 20 quiz questions**: question, four options, the right answer and the "why" shown afterwards | change or add quiz questions |
| `js/quiz.js` | The code for the Quiz tab: scoring, results, saved results and CSV | (only if you want to change how the quiz works) |
| `assets/badge.png` | Club badge (header and browser tab icon) | swap the badge |

The scripts must load in this order: `data.js`, `app.js`, `questions.js`, `quiz.js`. `index.html` already does this.

### Quick edits in `js/data.js`

- **Role cards:** `POSITIONS` holds the nine role cards **word for word as printed**: GK, LCB, CB, RCB, LM, LCM, RCM, RM, ST. Each has its `job`, three points for each phase (`defend`, `attack`, `build`, `press`), its `talk` (Shout it) words and its `remember` line. **If you change a printed card, change the same words here** so the app and the cards stay in sync.
- **Sessions and drills:** edit `SESSIONS`. In `positions`, you can use one player (`"lcb"`) or a pair (`"ocb"` = LCB and RCB, `"wm"` = LM and RM). Each drill's `phase` chooses which shape its mini-pitch shows.
- **Where players stand on the diagrams:** edit `SHAPES`. Each player is `[x, y]` on a 200 × 280 pitch, and the team attacks upwards.
- **Movement arrows:** edit `ARROWS` (one set per player), given as `[startX, startY, endX, endY]`.
- **Position colours:** edit `POS_COLOR`.

## After an update: make sure phones get the new files

Browsers keep copies of `style.css` and the `.js` files. `index.html` links them with a version number, for example `css/style.css?v=20261222-2`. **When you change any CSS or JS file, change that number in `index.html` too** (all five links): every browser will then fetch the new files instead of an old copy.

## Put it on GitHub Pages

1. Upload **all** the files and folders (`index.html`, `css/`, `js/` with all four scripts, `assets/`, `README.md`, `.nojekyll`) to your repository, keeping the folders as they are.
2. Delete any old single-file version of `index.html` first, so the new one replaces it.
3. **Settings → Pages**: Source *Deploy from a branch*, Branch `main`, folder `/ (root)`, then **Save**.
4. Your site appears at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/` after a minute or two.

> To upload folders on github.com, drag the whole set of files and folders into the **Add file → Upload files** page. GitHub keeps the folder structure.
