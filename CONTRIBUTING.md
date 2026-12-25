# Contributing

1. Fork the repo and branch from `main`.
2. `npm ci`, then `npm start`, and open [localhost:3000/?tv](http://localhost:3000/?tv).
3. Make one change. Run `npm run verify`.
4. Open a pull request saying what changed and how you tested it.

Easy places to start: quiz questions in [g-quiz.js](public/g-quiz.js) and doodles in [g-draw.js](public/g-draw.js).

## Where things are

| Part | File |
| --- | --- |
| Game list and rules cards | [catalog.js](public/catalog.js) |
| Rounds, scores, hub | [party.js](public/party.js) |
| 3D stage and sound | [stage.js](public/stage.js) |
| Characters and outfits | [critter.js](public/critter.js), [wardrobe.js](public/wardrobe.js) |
| Phone controllers | [pad.js](public/pad.js) |
| Each party game | `public/g-*.js` |
| Kart | [game.js](public/game.js), [race.js](public/race.js), [worlds.js](public/worlds.js) |
| Rooms and pairing | [room.cjs](room.cjs), [server.cjs](server.cjs), [lib/pair.cjs](lib/pair.cjs) |

## Add a game

1. Add it to [catalog.js](public/catalog.js) with three short rules.
2. Create `public/g-yourgame.js`. Copy [g-hot.js](public/g-hot.js), the shortest one.
3. Add it to [assets.cjs](tools/assets.cjs) and [index.html](public/index.html), with a 720 × 450 `cover-yourgame.webp`.
4. Play it alone, with eight players, and with a phone that leaves halfway.

## Rules

- The TV decides everything. Never trust data from a phone or a link.
- Show player names with `textContent`, never as HTML.
- Only use assets you made or have a licence for.
- After changing kart physics, run `npm run pace`.

Report security problems privately to [the maintainer](https://github.com/aaqib-ahmed-nazir), not in an issue.
