# Bubble Games

Sixteen party games for up to eight people. Put it on the TV and use your phones as controllers, or play on one phone. No sign-up.

**[Play](https://bubble-game-night.vercel.app/) · [Host on a TV](https://bubble-game-night.vercel.app/?tv) · [Join with a phone](https://bubble-game-night.vercel.app/join) · [Trailer](https://youtu.be/UVC7eee599M)**

[![Trailer](docs/media/bubble-games.jpg)](https://youtu.be/UVC7eee599M)

## Games

![Covers of the sixteen games](docs/media/games.webp)

| Game | What you do |
| --- | --- |
| Bubble Kart | Race nine tracks in five modes |
| Bubble Ops | First-person bubble shooter, split screen. Four maps, team battles or everyone against the vacuums |
| Tumble Cats | Obstacle race |
| Nine Lives | Four playground dares, nine lives |
| Messy Paws | Paint the most rug |
| Hot Yarn | Don't be holding it when it pops |
| Snowball Showdown | Snowball fight |
| Bubble Bumpers | Knock everyone into the bath |
| Vacuum Panic | Throw yarn at robot vacuums |
| Shh! Santa's Asleep | Steal cookies, freeze when he looks |
| Rooftop Dash | One-button runner |
| Present Stackers | One-button stacking |
| Bubble Pop | Match three |
| Where's Bubble? | Find the cat |
| Brainy Whiskers | Quiz |
| Paw-casso | Draw and guess |

**Game Night** plays three, five or seven in a row and adds up the points.

## How to play

- **TV:** open the [TV page](https://bubble-game-night.vercel.app/?tv) and scan the code with each phone. The first phone picks the games.
- **One phone:** open the [game](https://bubble-game-night.vercel.app/) and tap a cover. Computer players fill the empty seats.
- **Keyboard:** choose **Add keyboard player**. Arrows move, Space and Shift are the buttons.

**Invite friends:** when a friend plays from your link, you both unlock an outfit you cannot buy. Three and five friends unlock better ones.

![Four games on a sideways phone](docs/media/phones.webp)

If a phone can't join, put it on the same Wi-Fi as the TV and turn off any VPN.

## Run it

Needs Node.js 22 or newer.

```sh
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000). Phones on the same Wi-Fi can join.

| Command | |
| --- | --- |
| `npm test` | Tests |
| `npm run test:browser` | Plays every game in Chrome |
| `npm run verify` | Tests and build check |

The TV runs the game. Phones send button presses over WebRTC, or a WebSocket if that is blocked. There are no accounts and no database. Invite links are counted with random numbers for up to 60 days.

Loving it? Give it a ⭐ on GitHub. Want to help? See [CONTRIBUTING.md](CONTRIBUTING.md).

[ISC license](LICENSE). Third-party licences are in [licenses](licenses/). The voices are AI-generated.
