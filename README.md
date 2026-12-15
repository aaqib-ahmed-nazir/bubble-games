# Bubble Kart

**[Play now](https://bubble-kart.vercel.app/) · [Host a TV race](https://bubble-kart.vercel.app/?tv) · [Join with a phone](https://bubble-kart.vercel.app/join) · [Watch the trailer](https://youtu.be/YrCRVZIV4Ew)**

I gave my cat a kart. He beat me by **0.050 seconds**.

Bubble Kart turns one browser into a split-screen race for up to eight people. Put the game on the TV, hand everyone their own phone, and see who can hold on to the crown when the paws come out. You can also race on a single phone or keyboard. No app or sign-up required.

[![Watch By a Whisker on YouTube. Bubble wears racing goggles next to the words I gave my cat a kart.](docs/media/trailer.png)](https://youtu.be/YrCRVZIV4Ew)

**By a Whisker** · [Watch on YouTube](https://youtu.be/YrCRVZIV4Ew) · [Download the 40-second trailer](docs/media/bubble-kart.mp4)

## Beat the lap from the film

Bubble ran **22.401s** on Orbital Express. I got **22.451s**. [Take the same one-lap challenge](https://bubble-kart.vercel.app/?challenge=b.7.1.0.1.0.22401) or [try today's track](https://bubble-kart.vercel.app/?daily). Find the cyan diamond on the minimap, aim for a launch lane and grab a fuel cell in midair.

## Get everyone on the grid

1. Open the [TV lobby](https://bubble-kart.vercel.app/?tv) on a computer with WebGL. Connect or mirror it to your TV, then go fullscreen. Keep the host tab in front.
2. Each player scans the QR with their phone camera or types the six-character code on the [join page](https://bubble-kart.vercel.app/join). Enter a different nickname, pick a driver and turn the phone sideways.
3. Choose **Phones only** for zero keyboard players and zero computer opponents. Otherwise you can add one keyboard player and fill spare spots with up to seven CPUs. **Auto pick** leaves Bubble available until the other drivers are taken. If there's a spare CPU spot, Bubble can race there. Only human players get cameras.
4. Lock the room once your friends are in. Open **Race setup** and start on the TV. For a first family race, try two laps of Coconut Cove with Cozy CPUs and **Pranks off**. For round two, try a 60-second Crown Chase.

![A phone controls a kart on the TV. Two paws hold Gas and tap Bop to steal a crown.](docs/media/controller.png)

## Drive it

| Action | Phone controller | Keyboard |
| --- | --- | --- |
| Accelerate | Hold **2** or enable Auto-gas | W or ↑ |
| Brake | **1** | S or ↓ |
| Steer | Left / right pad or optional tilt | A / D or ← / → |
| Drift | Slide down while turning, then release | Hold Shift through a turn, then release |
| Use a question-box item | **ITEM** | Space |
| Bop, guard or block | **PAW** when prompted | E |
| Pause | On the TV | Esc |

Press gas for the first time on **1** and hold through **GO** for a launch boost. Tuck in behind another kart for a slipstream. If **BLOCK** flashes, time a tap for a counter-boost. Auto-gas starts off and resets on reconnect.

Blue fork signs lead to a faster line. Gold signs lead up to food and a jump. Orange dots on the minimap mark ramps. Pink scratching posts give speed, catnip attracts food and a full family bowl gives everyone on the human team a boost and a shield.

## Pick a fight or a finish line

| Mode | How to win |
| --- | --- |
| Quick Race | Cross first after 1–5 laps. Try Fast or Turbo CPUs. |
| Bubble Cup | Score the most points over three tracks. |
| Dinner Dash | Collect the most food in 30, 60 or 90 seconds. Golden fish are worth five. |
| Crown Chase | Hold the crown longest. It moves every six seconds. Bop its wearer or reach the next crown first. Requires a rival. |
| Beat Bubble | Beat a recorded ghost in one lap. Every run uses the same item order. |

Each of the **nine courses** also has a mirrored layout and its own ghost. Cut across Coconut Cove's pier, charge a drift in Frosty Falls, bounce over syrup in Candy Canyon, or chase stars around Starfall Skyway. Catch a tailwind at Sunset Mesa, light three lanterns in Lantern Grove, dive under Whisker Reef, sail through Orbital Express or dodge the toy train in Bubble's Den. **Surprise me** cycles through the tracks without repeats.

Question boxes hold 12 items, including Paint Paws, Box Trap, Fish Heist and Nine Lives. Turn off pranks in Quick Race, Bubble Cup or Dinner Dash to keep the boosts and skip the attacks.

### The garage

Finish races to bank treats. Spend them on kart styles from the Cardboard GT to the Royal Purr. All six styles drive the same. Save a profile in **My garage** to keep your collection on this browser or race as a guest. Profiles do not sync across devices.

Save a race card or copy a challenge link from the results. The picture includes your nickname. The challenge link leaves out your nickname and room. Share that link and keep your live QR private.

## If a phone drops out

Leave the TV tab open. Return to the same controller tab or reload it in the same browser. An active disconnect pauses the race. Resume on the TV after the player reconnects. Opening the remote twice on one phone moves the seat to the latest tab. Remove a stale entry in the lobby with **×**.

Use the same home Wi-Fi when possible. Guest networks and VPNs can block connections. If tilt is unavailable or permission is declined, use the pad. If a player cannot finish, pause after someone crosses the line and choose **End race & see results**.

## Run it locally

Use Node.js 22 or newer with npm. From a clone of this repository, run

```sh
npm ci
npm start
```

Open [localhost on port 3000](http://localhost:3000) and put the phones on the same trusted network. The local QR contains the computer's network address and a four-character code. The Mac launcher **Play Bubble Kart.command** also starts the server. Set `LAN_IP` or `PORT` if detection picks the wrong interface or port. Stop the server with Ctrl+C.

The LAN server uses plain HTTP and listens on all interfaces. Keep it off the public internet. A second, optional HTTPS listener on the next port uses a temporary self-signed certificate for tilt. Set `MOTION_HTTPS=off` to skip it. The hosted version uses HTTPS.

## Build and contribute

- [Contributing](CONTRIBUTING.md) explains the code, tests, tracks, items and artwork.
- [Testing and device coverage](QA.md) lists the checks behind this release.
- [Security and privacy](SECURITY.md) explains rooms, reporting and network limits.
- [Vercel deployment](docs/DEPLOY.md) covers building, verifying and changing the production domain.

Run `npm run verify` for the tests, ghost replays and web build. Use `WEB_BUILD=1 npm start` after building to exercise the hosted transport locally.

Bubble Kart started as a weekend project starring Bubble, built with GPT-6.3 Astra in Persistent Mode. The code uses the [ISC license](LICENSE). See [third-party notices](licenses/) for Three.js, the fonts and icons. The web build also includes `/credits.txt`.
