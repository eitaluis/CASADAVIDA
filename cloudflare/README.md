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

Free quota: lobby uses SSE, then battle uses one duplex WebSocket per player
to stream controls and state; no 20Hz HTTP POST traffic. Use is still bounded
by Cloudflare Free compute, request, and Durable Object limits. Suitable for
small private/friend duels, not unlimited public matchmaking.
Cloudflare may recycle in-memory objects during updates; the client terminates
rather than falsely preserving an interrupted match. No ranked/anti-cheat claim.

## Local tests

`node --test tools/test-cloudflare-room.mjs`

The test invokes the actual Worker routing and Durable Object logic with an
in-process binding, including 1v1, 2v2, input validation, terminal state, security
rules. Real workerd/production verification is a separate test.
