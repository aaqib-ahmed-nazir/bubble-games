# Release Bubble Games on Vercel

Vercel serves the TV and phone pages together. The same project runs [the pairing function](../api/pair.js). A static copy of `dist/` alone cannot pair devices. The TV runs the game, so an open TV tab is required for multiplayer.

## Prepare a release

1. Use Node.js 22 or 24. Run `npm ci`, `npm run verify` and `npm audit`. Review test output, the lockfile and [the release checklist](../QA.md).
2. Exercise the production bundle locally with `WEB_BUILD=1 npm start`. Load `/?tv` and scan its invitation. This pairs through an in-memory stand-in for the regional cache.
3. Use an authenticated Vercel CLI linked to the intended project. Run `vercel deploy --dry --json` and review its file list locally. Keep environment files, credentials, raw artwork, launch videos, tests and private documentation out of the upload.
4. The checked-in [Vercel configuration](../vercel.json) selects `npm run build` and `dist`, rewrites controller codes, and runs `/api/pair` in one region. Deploy the repository root. Leave the Node function and regional cache available. Use HTTPS and keep deployment protection on for non-production URLs.
5. To stage the production build without switching the public alias, run `vercel deploy --prod --skip-domain`. Inspect the deployment status and build output. Use `vercel promote <deployment-id>` when ready. With Git integration, coordinate releases so a merge and a manual deployment do not race.

## Verify the public alias

From the same verified build, run `npm run verify:live` to compare the public files, page aliases and response headers against `dist/`. This command makes unauthenticated requests to the configured production origin. It does not create rooms.

Open the public home page with a fresh session. Check `/?tv`, `/join`, `/?play` and `/?daily`. Scan a fresh QR, check that the host matches the TV, and race with two controllers. Lock the room, refresh one controller, confirm the same seat and resume. Check a challenge link on a different device. Check the deployed asset list against the local build, response headers, pairing latency and any function errors. Do not publish invite URLs or log signalling payloads.

Record the last healthy production deployment before promotion. If joining or play breaks, promote that deployment again and recheck the public alias. Existing TVs and phones may need to reload together after a deployment.

## Move to a custom domain

1. Add and verify the hostname in the same Vercel project and wait for HTTPS to be ready. Use one canonical hostname for both TV and phone.
2. Set the production build variable `BUBBLE_KART_ORIGIN` to the HTTPS origin, for example `https://race.example`. It must have no extra path, credentials, query, fragment or custom port. See [origin validation](../tools/origin.cjs).
3. Add the matching `wss://` origin to `connect-src` in [vercel.json](../vercel.json) for browsers that treat WebSockets separately. Keep only active origins. If replacing the original entry, update the matching LAN substitution in [server.cjs](../server.cjs). Keep the rest of the policy intact.
4. Rebuild, verify canonical and social metadata, and test a newly copied challenge URL. Update the README play links. Local LAN builds use the default sharing origin in [garage.js](../public/garage.js) and [origin.cjs](../tools/origin.cjs). Change the default and matching HTML references together if retiring that origin.
5. Check both an old challenge and a new room. Rooms and saved browser profiles are scoped to their origin. Drivers switching hosts must rejoin, and profiles do not migrate automatically.

The trailer, thumbnail and end card do not contain a deployment address. The README links to the video separately.
