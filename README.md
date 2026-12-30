# Bubble Games

A growing fleet of browser party games for up to eight people, starring Bubble the ginger cat and friends. Put it on the TV and use your phones as controllers, or play on one phone. No sign-up.

**[Play](https://games.bubblenapping.top/) · [Host on a TV](https://games.bubblenapping.top/?tv) · [Join with a phone](https://games.bubblenapping.top/join) · [Trailer](https://youtu.be/b_cVBfEJuiw)**

[![Trailer](docs/media/bubble-games.jpg)](https://youtu.be/b_cVBfEJuiw)

## Games

![Covers of the nineteen games](docs/media/games.webp)

| Game | What you do |
| --- | --- |
| Bubble Kart | Race nine tracks in five modes |
| Bubble Ops | First-person bubble shooter, split screen. Four maps, team battles or everyone against the vacuums |
| LeBubble Hoops | Basketball. Shoot in the green, dunk, and dodge the biggest cat in the league |
| Tumble Cats | Obstacle race |
| Nine Lives | Four playground dares, nine lives |
| Messy Paws | Paint the most rug |
| Hot Yarn | Don't be holding it when it pops |
| Lights Out | Hide and seek in the dark, by torchlight |
| Snowball Showdown | Snowball fight |
| Bubble Bumpers | Knock everyone into the bath |
| Vacuum Panic | Throw yarn at robot vacuums |
| Shh! Santa's Asleep | Steal cookies, freeze when he looks |
| Rooftop Dash | One-button runner |
| Flappy Bubble | One-button flying through scratching posts |
| Present Stackers | One-button stacking |
| Bubble Pop | Match three |
| Where's Bubble? | Find the cat |
| Brainy Whiskers | Quiz |
| Paw-casso | Draw and guess |

**Game Night** plays three, five or seven in a row, adds up the points, and builds a shareable **Night Wrapped** scoreboard poster at the end.

**[Today's Flap](https://games.bubblenapping.top/today)** is the daily challenge. One life, and everyone gets the same course. Share your score and see where your friends crashed.

**Create and share:**
- **9:16 video clips:** export a 3-second animated Reels/TikTok/Shorts clip of your cat's victory dance (or dramatic last-place faint) right from the share menu in any game.
- **Make your own quiz:** write 3 to 8 inside-joke questions in Brainy Whiskers and share one link. Everything lives in the URL with no sign-up.
- **Paw-casso comic strips:** save every drawing from a round as a single shareable gallery poster.
- **Streamer mode:** hide the TV room code and QR code from Party options when streaming live.

## How to play

- **TV:** open the [TV page](https://games.bubblenapping.top/?tv) and scan the code with each phone. The first phone picks the games.
- **One phone:** open the [game](https://games.bubblenapping.top/) and tap a cover. AI players fill the empty seats.
- **Keyboard:** choose **Add keyboard player**. Arrows move, Space and Shift are the buttons.

**Invite friends:** when a friend plays from your link, you both unlock a secret outfit. Three and five friends unlock better ones.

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

Loving it? Give it a ⭐ on GitHub. Got a game idea, art suggestion or bug report? [Drop it here](https://github.com/aaqib-ahmed-nazir/bubble-games/issues/new/choose). Want to help? See [CONTRIBUTING.md](CONTRIBUTING.md).

[ISC license](LICENSE) · [Terms of Service](https://games.bubblenapping.top/terms) · [Privacy Policy](https://games.bubblenapping.top/privacy) · Third-party licences are in [licenses](licenses/). Voices are AI-generated. Bubble Games is an independent hobby project and is not affiliated with or endorsed by Nintendo, the NBA, or any other game or sports brand.
