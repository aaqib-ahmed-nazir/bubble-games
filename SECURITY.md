# Playing safely and reporting problems

Open the game publicly and share the room **only with people you know**. A room code is an invitation. Anyone who sees the code or QR can ask to join an unlocked lobby. Lock it on the TV once your group is in, remove unexpected entries from the lobby, and share a result card or challenge link instead of a lobby screenshot.

## Report a concern

Contact [the maintainer](https://github.com/aaqib-ahmed-nazir) privately through the channel where you received access. If GitHub offers **Report a vulnerability** under Security, use it. If neither option is available, open an issue asking for a private contact channel without describing the problem. Do not post security details, active invitations, account data, network addresses or full logs in an issue.

Describe the affected version, the local or hosted mode, expected behaviour, what you observed in your own test room, and the impact. Remove identifiers from any evidence. Use a local instance with test profiles for reproductions. Fixes target the current main branch and hosted release.

## What devices share

- The TV browser runs the simulation. It receives nicknames, chosen characters, outfits, kart styles, seat identifiers, doodles and inputs. Everyone looking at the TV can see names and results.
- A local garage profile keeps your progress in browser storage. It can be deleted from **My garage**. Guest play skips saving a garage profile. The controller can still remember its seat to reconnect. The seat record has a 24-hour expiry checked on subsequent visits. Clearing site data also clears the garage.
- A shared card shows the nickname and result. Challenge links contain game settings and a score target. They do not grant room access. The game has no account server, central leaderboard or real-money purchases. Local scores and cosmetics can be changed by the device owner.
- The hosted game uses Vercel for hosting and same-site pairing, and Google STUN for network discovery. A direct WebRTC data channel carries game messages when possible. Peers can learn each other's network addresses. When a compatible pair shares a server instance, the connection can fall back to a WebSocket relay. The relay handles game messages in transit. Hosting and networking providers may process connection metadata.
- The phone camera scans the QR outside the game. The site's permissions policy disables camera, microphone, geolocation and payment. Tilt steering is optional and may require a browser permission.

## How the code limits access

The shared [room logic](room.cjs) attaches each controller to its seat, validates names and selections, limits input rates and rejects new entrants during a kart race. Party games let late arrivals wait for the next round, unless the room is locked. Party controls, answers and doodles are rebuilt from checked numbers before the TV sees them, and always carry the seat of the phone that sent them. The TV controls the phase and the roster. A room lock blocks new seats but allows returning drivers. It does not make the host an impartial authority.

The hosted [pairing endpoint](lib/pair.cjs) checks site origins and scopes rooms by hostname. It bounds packet sizes, rates and pending offers. It accepts one data-channel media section and rejects audio and video sections. A TV registration uses a random host key and a six-character room code. Regional cache entries have short lifetimes of 110 seconds for a renewed registration, 16 seconds for offers and 20 seconds for answers. This is connection state. No saved garage is stored there.

[Response headers](vercel.json) restrict scripts to the same origin and suppress outgoing referrers. Controller paths request no caching or indexing. An [explicit file list](tools/assets.cjs) determines what the local server and hosted build can serve as game assets.

## Scope and limits

- These are casual rooms among friends. A room code does not authenticate a person. Do not use results as proof for prizes, paid contests or competitive rankings.
- Rate limits and the queue for concurrent updates are instance-local. Regional cache updates are not a distributed lock. The client retries a missed offer. Provision additional edge controls and capacity testing before a high-traffic event.
- There is no dedicated TURN service. Some networks can block both direct WebRTC and the available fallback. Retry with both devices on the same home Wi-Fi.
- The separate LAN server uses unencrypted HTTP and a shorter code. Keep it on a trusted private network. Avoid port forwarding. Use touch controls when the optional local motion certificate is untrusted.

The [test record](QA.md) describes the checks performed. The [OWASP WebSocket Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html) is a useful reference when changing the protocol or its limits.
