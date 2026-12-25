# Contributing to Bubble Games

Thank you for helping Bubble. Please read the short [code of conduct](CODE_OF_CONDUCT.md) first.

Good first contributions include quiz questions, doodles for Paw-casso, a clearer controller prompt, a reproducible pairing bug or a whole new game. Describe what a player would notice. A small change that makes the second round more fun is welcome.

## Ways to help

| You have | You could |
| --- | --- |
| Five minutes | Report a bug, or a rules card that confused somebody at your party. The [issue forms](https://github.com/aaqib-ahmed-nazir/bubble-games/issues/new/choose) ask the right questions. |
| Half an hour | Add quiz questions to [g-quiz.js](public/g-quiz.js) or a doodle for the computer players to [g-draw.js](public/g-draw.js). |
| An evening | Test on a phone, TV or browser that [QA.md](QA.md) lists as not covered, and add what you found. |
| A weekend | Build a new game. [The steps are below](#add-a-party-game). |

Not sure an idea fits? Open an issue before you build it.

## Get it running

Use Node.js 22 or later. Fork the repository, clone your fork and create a branch from `main`.

```sh
git clone https://github.com/YOUR-NAME/bubble-games.git
cd bubble-games
git switch -c my-new-game
npm ci
npm start
```

Open [the local TV](http://localhost:3000/?tv). Join with a phone on the same Wi-Fi, or use [touch play](http://localhost:3000/?play) and a keyboard in separate games. Two tabs in the same browser profile can reclaim the same controller seat. Use separate browser profiles or devices to test multiple players.

`npm start` serves `public/` directly for LAN play. To test pairing as deployed, stop that process, run `npm run build` and then `WEB_BUILD=1 npm start`. Rebuild after changes in this mode. Local development needs no cloud account, Vercel token or environment file.

## Find the right file

**Party games**

| Change | Start here |
| --- | --- |
| The list of games, their rules cards and the Game Night themes | [catalog.js](public/catalog.js) |
| Rounds, scores, Game Night, the hub and what each phone shows | [party.js](public/party.js) |
| The 3D stage, cameras, particles, lettering and sound effects | [stage.js](public/stage.js) |
| Characters, outfits and poses | [critter.js](public/critter.js), [wardrobe.js](public/wardrobe.js) |
| Modelling tools, furniture and scenery | [clay.js](public/clay.js), [props.js](public/props.js) |
| The living room between games | [den.js](public/den.js) |
| Phone controllers | [pad.js](public/pad.js), [party.css](public/party.css) |
| One game each | `public/g-*.js` |
| Party music | [tools/party_music.py](tools/party_music.py) |
| Spoken lines | [tools/voice.py](tools/voice.py), played with `Stage.sfx.say("go")` |
| Phone screen turning, install prompt, offline copy | [turn.js](public/turn.js), [sw.js](public/sw.js) |

**Bubble Kart and the shared parts**

| Change | Start here |
| --- | --- |
| Driving, bots, game modes, items and track data | [public/game.js](public/game.js) |
| Road, world geometry and landmarks | [road.js](public/road.js), [worlds.js](public/worlds.js), [landmarks.js](public/landmarks.js) |
| Chase cameras, kart details and results | [race.js](public/race.js), [rivalry.js](public/rivalry.js), [podium.js](public/podium.js) |
| Lobby, controller, tilt and handheld play | [app.js](public/app.js), [menu.js](public/menu.js), [tilt.js](public/tilt.js), [touch.js](public/touch.js) |
| Profiles, purchases and share cards | [garage.js](public/garage.js), [driver.js](public/driver.js) |
| Audio and original scores | [audio.js](public/audio.js), [tools/music.py](tools/music.py) |
| Room permissions and the two transports | [room.cjs](room.cjs), [server.cjs](server.cjs), [hosted.js](hosted.js), [lib/pair.cjs](lib/pair.cjs) |
| Browser file list and hosted build | [tools/assets.cjs](tools/assets.cjs), [tools/build.cjs](tools/build.cjs) |

### Add a party game

1. Add an entry to [catalog.js](public/catalog.js) with a name, a colour, one line and three short rules.
2. Create `public/g-yourgame.js` and call `Party.add("yourgame", (G) => ({ … }))`. Open a scene with `Stage.open`, place characters with `S.critter(p)` and return `seconds`, `pads`, `play(dt, t)` and `bot(p, dt)`. [g-snow.js](public/g-snow.js) is a good one to copy. [g-hot.js](public/g-hot.js) is the shortest action game.
3. Read controls from `p.pad` (`x`, `y`, `a`, `b`) or `p.tap("a")`. Choose the phone layout with `G.view(p, { l: "stick", a: "THROW" })`. The layouts are `stick`, `aim`, `button`, `launch`, `draw`, `choice` and `show`. Score with `G.score(p, 1)`.
4. Computer players press the same `p.pad`. Give them mistakes. They should lose sometimes.
5. Add the game to the list in [tools/assets.cjs](tools/assets.cjs), a script tag in [index.html](public/index.html) and a `cover-yourgame.webp` at 720 × 450. Restart the server after changing the list.
6. Set `zoom` and `lean` so the camera follows the player when the game runs on one phone.
7. Play it with one player, eight players, on a phone alone and with a phone that leaves halfway.

A grandparent and a five-year-old should both understand it from the rules card. If it needs a fourth rule, it is probably two games.

### Add a track

1. Append a course to the existing track data. Preserve existing indexes because challenge links, profile records and replays use them. Give the route a reason to choose one line over another.
2. Build its road, fork, scenery and unique interaction. Check both normal and mirror mode, especially merge points, ramps, landings and the minimap.
3. Include a matching selector image and soundtrack. Update the asset list, track counts, course-specific tests, progression and share-link validation. Include licenses for any new third-party material.
4. Run `npm run pace` to regenerate [the ghost table](public/pace-data.js) from the production simulation. Review changes to every affected time. If a published challenge changes, flag it in the pull request.

### Add an item

Define its display name, hint, selection pools, effect, duration and counterplay. Check solo play, Pranks off, Crown Chase and the deterministic Beat Bubble sequence. Make useful targets explicit. Add a simulation test for activation, expiry and what happens when two effects overlap.

## Test your change

| Command | What it covers |
| --- | --- |
| `npm test` | Room protocol, inputs, game rules, physics, profiles, QR decoding and hosted pairing |
| `npm run verify` | All tests, both ghosts for each track, web build, asset list and page references |
| `npm run test:browser` | Every game in a real browser, as a TV, a laptop, a sideways phone and phone controllers. Uses your installed Chrome, or the one at `CHROME_PATH` |
| `npm run balance` | Seeded races comparing gas, item use and steering |
| `npm run balance -- 3 2 dash` | Three seeds per track and strategy in Dinner Dash with Turbo CPUs |
| `npm run balance:crown` | Timed crown matches across both directions and five grid configurations |

Use [the playtest checklist](QA.md) for the parts you touched. Record the device and browser when reporting input or rendering issues. Separate physical-device observations from simulated tests. Never include a live invite, personal data or a real child's name in screenshots.

## Send a change

1. Commit to your branch with a message that says what a player will notice, such as `Make the cleaning robot slower on easy`.
2. Run `npm run verify`.
3. Open a pull request against `main`. The template asks what changed, how you checked it and what you could not check. Add a screenshot or a short clip for anything visible.
4. The same checks run on GitHub. A maintainer reviews, plays it, and merges.


- Work on a branch in a fork or in this repository if you have write access. Keep each pull request focused and include a short player-facing description, verification steps and any device coverage gaps.
- Keep simulation decisions on the TV. Treat all controller payloads, links and stored profiles as untrusted data. Route security reports through [SECURITY.md](SECURITY.md).
- Show player names with `textContent` or on the canvas, never as HTML.
- Use original or appropriately licensed assets. Keep Bubble illustrated. Leave personal photos, account details, generated certificates, raw captures, deployment credentials and build output out of Git.
- Keep the browser asset list explicit. Include the lockfile with dependency changes. Changes to generated files should come with a repeatable generation step.
- Run `npm run verify` before opening the pull request. A maintainer handles live deployment separately.
