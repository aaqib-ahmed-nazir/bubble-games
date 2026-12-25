# Bubble Games release checks

## Party games, checked on 25 December 2026

| Check | Result |
| --- | --- |
| `npm run verify` | 59 tests passed. All 18 ghost laps reproduced. 98 approved files in the build. |
| `npm audit` | No known advisories. |
| Public site | `npm run verify:live` matched 102 responses and their headers against the local build. One TV and eight simulated phones joined the live site. |
| Full Game Nights | The Classic at home and Total Chaos on the hosted build, with seven simulated phones, one phone leaving, one arriving late and a pause. No page errors. |
| Hostile input | Names containing HTML and malformed messages from four phones in every party game. Names stayed plain text, no errors, and the room carried on. |
| Bubble Ops | Every spot on the map can be reached by computer players. Computer-only matches ended 30–29 and 32–32. 60 frames a second with eight windows at 1600 × 900 on an Apple laptop. |
| Phones | Upright and sideways layouts checked in a simulated phone browser, both as a controller and playing alone. |

**Not covered.** All phones above were simulated on one computer. The hosted checks used the WebSocket fallback, because a firewall on the test computer blocked direct WebRTC. Direct WebRTC was last checked with eight simulated phones on 15 December, and that code has not changed since. Real phones, vibration, TV delay and a busy home Wi-Fi still need a proper playtest.

# Bubble Kart release checks

Checks recorded on 15 December 2026. Simulation results describe these inputs and seeds. They do not predict a family's win rate.

## Release record

| Check | Result |
| --- | --- |
| `npm run verify` | 51 tests passed. The normal and mirrored ghost for all nine courses reproduced, including the 22.401s Orbital Express lap. The built game contained 60 approved files. |
| `npm audit` | No known dependency advisories reported in the installed tree on this run. |
| Local controller transports | One TV and eight simulated phones exercised the production client bundle. Direct WebRTC and the WebSocket fallback were checked separately. Both passed input, private status updates and same-seat reconnect in a locked room. |
| Hosted room | An unauthenticated TV on the production site issued an invitation. The QR decoded to its controller page. Eight simulated phones joined using direct WebRTC, sent independent input and received the correct per-seat responses. One rejoined while locked. All eight received the results phase. |
| Public files | `npm run verify:live` matched 60 files and four entry points against the local build and checked response headers. |
| Race balance | 81 three-lap runs over nine tracks with three Fast opponents. Gas alone averaged 66.61s, gas with items 63.69s, and steering toward pickups with items 62.79s. |
| Crown Chase | 90 matches across 18 layouts. With one simulated driver and three bots the driver won 16 of 18 on Cozy, 12 on Fast and 5 on Turbo. |

The hosted connection test used software peers on one machine. The signalling network was live. This does not reproduce eight separate physical phones or eight independent internet connections. The direct path in that test used local ICE candidates. The automated suite also covers missing offers, overlapping joins, cross-site separation, replaced transports, malformed payloads, name collisions, double awards and cosmetics.

Earlier browser checks exercised touch controls, a mix of controller pages and simulated peers, an eight-seat finish, a locked reconnect, the garage and challenge sharing. The last pairing changes were verified with the controller protocol and the built client. Hardware tilt permissions, haptics, real two-thumb comfort, TV mirroring latency and busy home Wi-Fi still need a device playtest. No large public load test or independent penetration test was performed.

## Repeat the checks

Use `npm ci` and `npm run verify` from a clean checkout. Run `npm run balance` and `npm run balance:crown` when tuning gameplay. Use `npm run verify:live` only after deploying a matching build to an origin you manage. See [deployment notes](docs/DEPLOY.md).

### Two-minute living room check

1. Open the TV lobby in fullscreen. Join two phones in landscape with distinct nicknames, one with Bubble and the other with Auto pick. Toggle Phones only. There should be two chase cameras and two karts.
2. Lock the room. Check that a third device cannot take a new seat. Start Quick Race. Hold **2** on the final countdown number for a launch boost. Check multi-touch steering, drift release, brake, Auto-gas and ITEM. Repeated taps must not zoom the pad.
3. Refresh a controller mid-lap. Expect a pause, the same seat and Auto-gas off. Resume on the TV. Check sound, mute, pause and fullscreen.
4. Cross the line, save a race card and open a challenge in a fresh session. Check that the card uses the chosen nickname and the link contains neither a nickname nor a room code. Test a rematch with no stale input.

### More coverage for a release

- Try a lone phone with zero CPUs, a standalone touch race, keyboard plus phone, then eight independent controllers. Only people should get camera views. A ninth controller should see a full room.
- In the lobby, try duplicate names and occupied characters. Remove a stale seat with **×**. Select an unused driver and add a CPU to check that Bubble can join without adding a camera.
- Confirm a no-pranks race has no attacks. Try a timed block and a missed block in Crown Chase. In Dinner Dash, jump for a golden fish. Finish a three-course Cup and check points after a rematch.
- Check the blue and gold routes, mirrored turns, landing boosts, underwater transition and minimap alignment. Play Beat Bubble on the daily course and compare the displayed time with its ghost.
- Buy a kart, reload a saved profile, switch to guest, then delete the test profile. Check the guest has a separate balance. Test reduced screen height, a denied tilt permission and network loss.
- If a player stops, pause after another player finishes and end the race. The unfinished racer should have no finish time or winner's medal.

Keep test invitations and personal details out of screenshots and logs. Use [private reporting](SECURITY.md) for security issues.
