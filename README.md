# Bubble Games

**[Play now](https://bubble-game-night.vercel.app/) · [Host on a TV](https://bubble-game-night.vercel.app/?tv) · [Join with a phone](https://bubble-game-night.vercel.app/join)**

My cat Bubble has a kart, a soap blaster and a grudge against the vacuum cleaner.

Bubble Games is a game night in a browser tab. Put it on the TV, let everyone scan the code with their own phone, and play sixteen party games together. Up to eight people can join. There is no app store, no sign-up and nothing to buy.

[![Watch the trailer: Bubble and seven friends in the living room under the Bubble Games logo](docs/media/bubble-games.jpg)](public/trailer.mp4)

**[Watch the trailer](public/trailer.mp4)** (90 seconds, sound on), or press **Trailer** in the game. In this town, every cat's out partying. Except one.

## The games

![Covers of the sixteen games](docs/media/games.webp)

| Game | Kind | What happens |
| --- | --- | --- |
| 🏎️ **Bubble Kart** | Racing | Nine tracks, five modes, twelve silly items and one very fast cat. |
| 🧼 **Bubble Ops** | Shooting | Two squads of tiny pets fight over a giant living room. First person, split screen, no blood, a lot of soap. |
| 🏁 **Tumble Cats** | Racing | A wobbly obstacle course in the clouds. Run, jump, dive, fall off, laugh, repeat. |
| 🚦 **Nine Lives** | Party | Four playground games, nine lives each. When the paw turns red, do not move a whisker. |
| 🐾 **Messy Paws** | Party | Paint the living room rug in your colour before the cleaning robot gets there. |
| 🔥 **Hot Yarn** | Party | Somebody is holding a smoking ball of yarn. Make sure it isn't you. |
| ❄️ **Snowball Showdown** | Shooting | Turn your family into snowmen. Santa drops the power-ups. |
| 🛁 **Bubble Bumpers** | Party | Roll around in a bubble and knock everyone into the bath. |
| 🧶 **Vacuum Panic** | Shooting | The vacuums are loose. Throw yarn at everything except the vase. |
| 🍪 **Shh! Santa's Asleep** | Sneaky | One button. Tiptoe to the cookies and freeze when he looks. |
| 🌙 **Rooftop Dash** | Racing | One button. Leap, flip and fill up on fish. |
| 🎁 **Present Stackers** | Puzzle | One button. Drop presents at the right moment and build to the moon. |
| 🔴 **Bubble Pop** | Puzzle | Match three, then bury everyone else in bubbles. |
| 🔎 **Where's Bubble?** | Puzzle | One cat in a very crowded party. |
| 🧠 **Brainy Whiskers** | Quiz | Quick questions and moving picture puzzles. |
| 🎨 **Paw-casso** | Drawing | Doodle on your phone while everyone else guesses. |

### Game Night

![Bubble's living room at Christmas. Two players stand by the fire, with a join code and a row of games on screen.](docs/media/hub.webp)

Pick a theme and play three, five or seven games in a row. Points add up, and somebody takes home the golden fish.

- 🎄 **Christmas Night**: snow, cookies and presents
- 🏆 **The Classic**: a bit of everything
- 🧸 **Little Paws**: simple games for small hands
- 💥 **Total Chaos**: loud, fast and unfair
- 🧠 **Brain Cats**: puzzles, pictures and questions
- 🎲 **Lucky Dip**: Bubble shuffles the whole shelf

The house decorates itself for Christmas, Halloween and New Year. You can also pick the decorations in **Party options**.

## Start playing

**On a TV**

1. Open the [TV page](https://bubble-game-night.vercel.app/?tv) on a computer and connect or mirror it to the TV. Go fullscreen and keep the tab in front.
2. Everyone scans the QR code with their phone camera, or types the room code on the [join page](https://bubble-game-night.vercel.app/join).
3. The first phone is the captain. It picks the games, so nobody has to get up.

**On one phone**: open the [game](https://bubble-game-night.vercel.app/) and tap a cover. It plays like any mobile game: sideways, full screen, a stick under your left thumb and buttons under your right. Computer players fill the empty seats.

**As an app**: tap **Get the app** on a phone, or use your browser's *Add to Home Screen*. It opens full screen and solo games keep working without a connection.

**With a keyboard**: choose **Add keyboard player** on the TV. Arrow keys move, Space is the main button and Shift is the second one.

![Four games on a sideways phone, each with a thumb stick on the left and buttons on the right](docs/media/phones.webp)

### Dress up

Finish games to earn treats, then spend them in the **dressing room**: hats, glasses, outfits and coats for all eight characters. Your outfit follows you into every game, including the kart. Nothing you buy changes how you play. Save a racer to keep your wardrobe on that phone.

### Share the W

Every result has a **Share the W** button, or **Share the L** if it went badly. It makes a picture for the group chat and a "beat my score" link that drops a friend straight into the same game. The picture holds your nickname and score. The link holds only the game and the score.

The announcer speaks fluent internet: aura, absolute cinema, six seven, huss huss. Gran is covered too. Brainy Whiskers has a round that translates the slang for her, and hers for the kids.

## Bubble Ops in a minute

![Four players in split screen, each with their own first-person view of the living room](docs/media/ops.webp)

- Push the stick up to run and sideways to turn.
- **Hold FIRE** near someone and you lock on. The stick then circles around them.
- **YARN** throws a bomb. You carry two and they grow back.
- Presents hide the Super Soaker, the Foam Machine and the Duck Launcher.
- Three pops in a row show your team where everyone is. Five call in a rubber duck strike.
- The coffee table is the high ground. Climb the books, or bounce off a cushion.

## Bubble Kart

The game that started it all is in here in full: nine courses with mirrored versions, Quick Race, Bubble Cup, Dinner Dash, Crown Chase and a ghost lap against Bubble. Hold **2** for gas, slide down to drift and tap **ITEM** to be unpleasant to your relatives. [Watch the original kart trailer](https://youtu.be/YrCRVZIV4Ew).

## If something goes wrong

- **A phone drops out**: leave the TV tab open and reopen the same page on the phone. It gets its seat back.
- **A phone cannot join**: put it on the same Wi-Fi as the TV. Guest networks, VPNs and strict firewalls can block the connection.
- **Someone arrives late**: they can scan the code at any time. They play from the next round.
- **It feels slow**: the picture lowers its detail by itself. A computer with a graphics chip works best.

## How it works

The TV tab runs every game. Phones only send button presses, and the TV sends back which buttons to show. That keeps the phones light and the rules in one place.

- **At home**: `npm start` serves the game on your network and phones connect with a WebSocket.
- **Hosted**: a small function introduces the phone to the TV, then they talk directly over WebRTC. If a network blocks that, messages can travel through a WebSocket instead.
- **Look and sound**: characters, props, courses and music are all made in code. The spoken lines come from an open voice model. There are no photos of the real Bubble.
- **Offline**: a small service worker keeps the last release on the phone. Code always comes from the network first, so a TV and its phones stay on the same version.
- **Privacy**: no accounts, no tracking, no database. Saved racers stay in your browser. More in [SECURITY.md](SECURITY.md).

## Run it yourself

You need Node.js 22 or newer.

```sh
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000) and join with phones on the same Wi-Fi. On a Mac you can double-click **Play Bubble Games.command** instead.

The home server uses plain HTTP on your local network. Do not expose it to the internet; use the hosted build for that.

| Command | What it does |
| --- | --- |
| `npm test` | Room rules, inputs, game rules, physics and pairing |
| `npm run verify` | Tests, ghost laps, web build and release checks |
| `npm run test:browser` | Plays every game in a real browser, on screens and phones |
| `npm run build` | The hosted version, in `dist/` |
| `WEB_BUILD=1 npm start` | The hosted version, on your own computer |

## Take part

Bubble welcomes help from everyone: a quiz question, a doodle, a bug report or a whole new game. Start with [CONTRIBUTING.md](CONTRIBUTING.md). You do not need to be a programmer for all of it.

- [CONTRIBUTING.md](CONTRIBUTING.md): how the code is laid out and how to add a game
- [QA.md](QA.md): what was tested, and what was not
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md): be kind, it's a game night
- [SECURITY.md](SECURITY.md): rooms, data and reporting a problem
- [docs/DEPLOY.md](docs/DEPLOY.md): putting it online and changing the address

Bubble Kart started as a weekend project starring Bubble, built with GPT-6.3 Astra in Persistent Mode, and grew into this. The code uses the [ISC license](LICENSE). Three.js, the fonts, the icons and the voice model keep [their own licenses](licenses/). Christmas music uses carols that are long out of copyright.
