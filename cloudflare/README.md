# Casa da Vida multiplayer on Cloudflare Workers Free

This alternative has the same lobby, arena, 20Hz private-room event stream and
input protocol as the Node host. It does not fork the game: its static routes
proxy the public deployment at https://eitaluis.github.io/CASADAVIDA/ and its
room backend partitions clients by unpredictable room code. Names selected in
the lobby and match data are transient. No Google login, payment, third-party
TURN, or persistent character database is required.

## Deployment

1. Sign into an existing Cloudflare account with permission to deploy Workers.
   Keep Workers **Free**; do not enable a paid plan. Free Workers supports
   SQLite-backed Durable Objects.
2. The public repository must include this folder and wrangler.toml on main.
3. Recommended: create Worker from GitHub repository eitaluis/CASADAVIDA,
   branch main, root directory '.', deploy command `npx wrangler@4 deploy`.
   If the dashboard asks for Github authorization, authorize only this repository
   if it offers repository-scoped access.
4. Alternatively, use an authorized existing CLI session and run
   `npx wrangler@4 deploy --config wrangler.toml` from the checkout.
   The migration creates a SQLite-backed Durable Object class binding DUEL_ROOM.
5. Verify the actual resulting workers.dev URL at /healthz (backend
   cloudflare-durable-room), then open /multiplayer/ in two independent browser
   sessions and complete a duel. Do not distribute an unverified URL.

Free quota: API requests are frequent (20Hz controls per client and host state
updates). Suitable for small experimental/private duels, not unlimited public
matchmaking. A 4-player full 3-minute match can consume about 15,000 incoming
requests, plus assets. Don't promise unlimited concurrent players. A later
WebSocket transport can significantly reduce request counts.
Cloudflare may recycle in-memory objects during updates; the client terminates
rather than falsely preserving an interrupted match. No ranked/anti-cheat claim.

## Local tests

`node --test tools/test-cloudflare-room.mjs`

The test invokes the actual Worker routing and Durable Object logic with an
in-process binding, including 1v1, 2v2, input validation, terminal state, security
rules. Real workerd/production verification is a separate test.
