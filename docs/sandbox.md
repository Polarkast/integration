# Sandbox

Hosted studio sandbox: `https://sandbox.polarkast.tech`. Use it after [conformance.md](conformance.md) passes.

## 1. What you get
A human signs in to the client area at `https://client.polarkast.tech` with their email. The first time, they request sandbox access on Get started (company, website, licence, markets); Polarkast staff review it and reply by email. Once it is approved, they open Integration and create a sandbox operator (choose its id and RNG mode; up to 3 per person). It shows the operator id and the studio base URL, and shows the shared secret once, at creation and again at each rotation; the secret cannot be read later, and rotating makes the old one stop working at once. Keep all three in configuration, under one set of names everywhere:

| Variable | Value |
| --- | --- |
| `POLARKAST_OPERATOR_ID` | the operator id (sent as `X-Operator-Id`) |
| `POLARKAST_SHARED_SECRET` | the shared secret (signs requests, verifies the wallet's) |
| `POLARKAST_STUDIO_URL` | the studio base URL, `https://sandbox.polarkast.tech` |

You register your sandbox wallet's base URL, and every later change to it, in the client area (Integration, Wallet URL): the sandbox calls only the URL registered for your operator. It must be `https://` and resolve to a public address; loopback, private, link-local, CGNAT and cloud-metadata addresses are refused, both when you save it and on every call, and redirects are not followed. A quick-tunnel URL changes every run, so save the new one each time before you launch. Never invent these values; if you lack them, stop and ask a human to create the operator and read out the secret.

A new operator has the games `stub` and `four-star-dragons` and the currency EUR with precision 2 (stakes from 1 to 1,000,000 minor units). Another currency or game is enabled on request; until then launch returns `NOT_AVAILABLE` (see [launch.md](launch.md)). Your test player's wallet must return that currency and precision from `/wallet/authenticate`.

The test game is `stub`: play it first (step 5), then the real game, `four-star-dragons` (step 6). `stub`'s outcomes are deterministic when forced (`force_outcome` works only in the sandbox and only for `stub`):

| `force_outcome` | multiplier | payout for bet 100 |
|---|---|---|
| `0` | 0.00x (loss) | 0 |
| `2` | 2.00x (win) | 200 |

Other indexes: `1` is 1.00x, `3` is 5.00x, `4` is 16.00x. Payout is `bet * multiplier`.

## 2. Make your wallet reachable over HTTPS
The sandbox calls your wallet over the internet, so it needs a public HTTPS URL. Locally, run a Cloudflare quick tunnel (no account):

```sh
cloudflared tunnel --url http://localhost:<port>
```

It prints `https://<random>.trycloudflare.com`. That URL changes on every run: keep the tunnel running, or save the new URL in the client area each time. Staging and production wallets use their own public endpoints.

## 3. Conformance first
Run the conformance CLI against your wallet ([conformance.md](conformance.md)). Do not go on until it exits 0.

## 4. Launch
Call `POST /v1/launch` on `$POLARKAST_STUDIO_URL` with `$POLARKAST_OPERATOR_ID` and `$POLARKAST_SHARED_SECRET` ([launch.md](launch.md)), using a sandbox test player whose balance is at least 1000 minor units. This must be a different player from the one conformance used: that is the player with the expired-session token, and the CLI moves its balance. Sandbox rounds use their own player, with a normal active session. You get `https://sandbox.polarkast.tech/g/<game_id>?t=<token>`.

## 5. Play a forced win and a forced loss
Without a game client, use the game client's own endpoints (spec: tag `game`; not part of the operator contract, you never call them in production). `launch_token` is the `t` query parameter of `game_url`; it works once and is valid for 5 minutes:

```sh
curl -s https://sandbox.polarkast.tech/game/open -H 'Content-Type: application/json' \
  -d '{"launch_token":"<t>"}'
# -> {"game_session_id":"...","player_id":"...","game_id":"stub","currency":"EUR","precision":2,"balance":...,
#     "server_seed_commitment":"...","client_seed":"...","next_nonce":0}

curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"r1","bet":100,"force_outcome":2}'
# -> {"round_id":"...","outcome_index":2,"payout":200,"balance":...}
```

`/game/open` fields: `game_session_id` (pass it to `/game/round`), `player_id`, `game_id`, `currency`, `precision`, `balance` (minor units, read from your wallet), `lobby_url` (when launch sent one), `base_only` (when launch sent `base_only: true`) and `currency_symbol` (when Polarkast configured one for your currency). It also accepts an optional `device` (`mobile` or `desktop`), which the game client sends, never you. On provably fair operators it also returns `server_seed_commitment` (SHA-256 commitment to the server seed, shown before the first round), `client_seed` (the client seed in use) and `next_nonce` (the nonce the next round uses); a verifier needs these three, a plain integration ignores them. Full shapes: the spec.

Repeat with a new `request_id` and `"force_outcome":0` for a loss (payout 0). A repeated `request_id` returns the stored result and places no second bet. A `stub` round answers only `round_id`, `outcome_index`, `payout` and `balance`; 4 Star Dragons (step 6) adds `mode`, `bet`, `cost` and `script`. For `stub` the cost is the `bet`.

Check: after each round, your wallet's balance changed by exactly `-bet + payout` (win: +100, loss: -100 for bet 100), and the `balance` in the response equals your wallet's balance.

Then force one rollback, which Get started's last step needs. Polarkast sends the bet, then rolls it back instead of playing (sandbox operators only, any game):

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"rb1","bet":100,"force_rollback":true}'
# -> {"error":{"code":"INTERNAL_ERROR","message":"The bet did not complete and was rolled back; nothing was debited. ..."}}
```

Check: your wallet received a `bet` and then a signed `rollback` naming it, and its balance is unchanged. The rolled-back bet shows in the client area's live feed (Rounds, newest first), though no round was played; search there by its `round_id` or `transaction_id` and open it to see the bet and the rollback with their state. Get started's rollback step is done. Get started reaches 7 / 7 once a passing conformance run from the client area (not only the CLI) is stored too ([conformance.md](conformance.md)).

## 6. Play 4 Star Dragons
Launch `four-star-dragons` as in step 4 with `"game_id":"four-star-dragons"` and open `game_url` in a browser: that is the real game, playing against your wallet. Without a browser, `/game/open` also returns the play amounts (`bets`) and the opening play amount (`bet`); then play a base round and a bought round (there is no `force_outcome` for this game):

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"h1","bet":<bet>}'
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"h2","bet":<bet>,"mode":"buy"}'
# -> {"round_id":"...","mode":"buy","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Check: after each round, your wallet's balance changed by exactly `-cost + payout`. Every base round starts from empty pots: its `script.potsBefore` is `[0,0,0,0]`. Details: [four-star-dragons.md](four-star-dragons.md).

## 7. Show a chosen moment
In a sandbox operator's game you can play a chosen moment, such as the top prize, a big win or a bonus, instead of waiting for one. A game that has moments shows the button below; one without it has none yet.

Launch the game as in step 4 for real play, add `&debug=1` to the `game_url` you get and open it in a browser. A **Moments** button appears at the top left. Pick a moment, then spin, or buy its bonus for one marked `buy`, or do what the tool says for one marked `set` (in Quincunx: set the rows and the risk, then drop a ball): the next round of that kind plays it, once. If that round is refused, for example for insufficient funds, the moment stays picked. There is no picker in fun mode, and free rounds cannot play a moment.

These are real sandbox rounds: your wallet gets the same signed `bet` and `win` calls as for any other, so the player needs the balance for the bet, and the rounds count in the sandbox's reports and statements. Without a browser, send `"moment":"top-prize"` with a base round (spec: `/game/round`).

Check: pick **Top prize** in `four-star-dragons` and spin. The game plays its highest win, and your wallet's balance changed by exactly `-cost + payout`.

## What stays human
- Enabling games, currencies and stake limits, suspending or resuming your operator (through your Polarkast contact).
- Requesting sandbox access, creating the sandbox operator, reading its secret, rotating it, and registering or changing your wallet URL (a person signed in to the client area).
- Switching to production: the commercial agreement, a check of your company and its licence, credentials, compliance approval and go-live sign-off ([index.md](index.md)).
