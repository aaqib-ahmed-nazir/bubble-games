# Contributing to Bubble Kart

Good first contributions include a clearer controller prompt, a reproducible pairing bug, a better racing line, or a shortcut that rewards a well-timed drift. Describe what a player would notice. A small change that makes the second race more fun is welcome.

## Get a race running

Use Node.js 22 or later. Clone a repository you have access to and create a branch from `main`.

```sh
git clone https://github.com/aaqib-ahmed-nazir/bubble-kart.git
cd bubble-kart
git switch -c improve-the-pier
npm ci
npm start
```

Open [the local TV](http://localhost:3000/?tv). Join with a phone on the same Wi-Fi, or use [touch play](http://localhost:3000/?play) and a keyboard in separate games. Two tabs in the same browser profile can reclaim the same controller seat. Use separate browser profiles or devices to test multiple players.

`npm start` serves `public/` directly for LAN play. To test pairing as deployed, stop that process, run `npm run build` and then `WEB_BUILD=1 npm start`. Rebuild after changes in this mode. Local development needs no cloud account, Vercel token or environment file.

## Find the right file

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
| `npm run balance` | Seeded races comparing gas, item use and steering |
| `npm run balance -- 3 2 dash` | Three seeds per track and strategy in Dinner Dash with Turbo CPUs |
| `npm run balance:crown` | Timed crown matches across both directions and five grid configurations |

Use [the playtest checklist](QA.md) for the parts you touched. Record the device and browser when reporting input or rendering issues. Separate physical-device observations from simulated tests. Never include a live invite, personal data or a real child's name in screenshots.

## Send a change

- Work on a branch in a fork or in this repository if you have write access. Keep each pull request focused and include a short player-facing description, verification steps and any device coverage gaps.
- Keep simulation decisions on the TV. Treat all controller payloads, links and stored profiles as untrusted data. Route security reports through [SECURITY.md](SECURITY.md).
- Use original or appropriately licensed assets. Keep Bubble illustrated. Leave personal photos, account details, generated certificates, raw captures, deployment credentials and build output out of Git.
- Keep the browser asset list explicit. Include the lockfile with dependency changes. Changes to generated files should come with a repeatable generation step.
- Run `npm run verify` before opening the pull request. A maintainer handles live deployment separately.
