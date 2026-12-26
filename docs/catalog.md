# Game catalog

Implements: [openapi.yaml](openapi.yaml), `GET /v1/games` and the schemas `GamesResponse`, `CatalogGame` and `CatalogStake`. The studio base URL (`POLARKAST_STUDIO_URL`), `X-Operator-Id` (`POLARKAST_OPERATOR_ID`) and the shared secret (`POLARKAST_SHARED_SECRET`) come from the client area ([sandbox.md](sandbox.md)). If you were not given them, take all three as configuration, do not guess values, and report the missing values to a human.

## What it returns
The games Polarkast offers to import into your lobby, for your operator, ordered by `game_id`: name, category, RTP per round mode, platforms, free-round support, blocked countries, thumbnails and dates, and the stakes of each currency enabled for you. It moves no money and is safe to repeat. Field types, units and ranges are in the spec; rates are integers in basis points (9400 is 94.00%), never floats.

## Call it
It is a GET, signed like every studio call ([signing.md](signing.md)): the body is empty, so sign the `X-Timestamp` value followed by `.`.

## How often
Sync it when you set up and then about once a day. The list changes when a game is added, retired or switched on or off for you, not between rounds. A game is never listed before Polarkast has its RTP.

## Reading it
- `enabled`: you can launch the game now. A game that is listed but not enabled for you, or switched off, has `enabled: false`; ask your Polarkast contact to enable it ([launch.md](launch.md)). A suspended operator is still answered, with every game `enabled: false`.
- `stakes` and `bets`: one entry per currency enabled for you, with your minimum and maximum stake in minor units. For hold-and-win, pay-anywhere, canals, offers, starbind, folds, climb, lean, merge, auction, court, ice, rivals, rings, lane, herd, needle, lift, tower, rally, bag, roll, shove, jump, bounce, raid, threads, lens, press, block, table, gossip, forms, frames and scratch games `bets` lists the play amounts a session in that currency offers, the same as `/game/open`; a free round's `bet` must be one of them. A scratch game such as [Fairground Gold](fairground-gold.md) has fixed ticket prices: its `bets` are the prices of its list for the currency inside your stakes, and a currency it has no price for is left out of its `stakes`. A lift game such as [Upforce](upforce.md) plays only multiples of 10 minor units: its `bets` are those, and a currency whose stakes hold none is left out of its `stakes`. A galton game has no `bets`: its bet is any positive amount within your stakes, and it carries its multiplier `tables` instead.
- `modes`: `base` first, then the game's other modes (`buy`, `ante`; for a canals game `ante`, `bonus`, `torrent`, `canal`, `flood`; for an offers game `rare`, `ante`, `bonus`, `grand`; for a starbind game `starfall`, `bonus`, `bright`, `totality`; for a folds game `charged`, `bonus`, `deep`, `grand`, `singularity`; for a climb game `ante`, `wall`, `bonus`, `storm`, `balcony`, `lastflight`; for a lean game `ante`, `bonus`, `counter`, `brink`; for a merge game `ante`, `bonus`, `rich`, `loaded`; for a rings game `ante`, `bonus`, `loud`, `heavy`; for a lane game `ante`, `bonus`, `express`, `overtime`, `lastlap`; for a herd game `ante`, `bonus`, `wide`, `chase`; for a needle game `ignition`, `run`, `mach`; for a lift game `ante`, `bonus`, `deep`, `megawatt`; for a tower game `ante`, `bonus`, `magnum`, `grand`; for a rally game `ante`, `bonus`, `smash`, `championship`, `golden`; for a bag game `ante`, `bonus`, `super`, `deep`; for a roll game `ante`, `bonus`, `headstart`, `giant`; for a shove game `ante`, `chance`, `bonus`, `boil`, `hip`; for a jump game `ante`, `bonus`, `roar`, `tall`; for a bounce game `ante`, `bonus`, `bumpers`, `pro`; for a raid game `ante`, `bonus`, `gate`, `keep`; for a threads game `ante`, `bonus`, `super`; for a lens game `ante`, `bonus`, `early`, `double`; for a press game `ante`, `spin`, `bonus`, `super`, `call`; for a block game, a table game, a gossip game and a forms game `ante`, `spin`, `bonus`, `super`, `last`; for an auction game `ante`, `bonus`, `war`, `prime`; for a court game `ante`, `bonus`, `sun`; for an ice game `ante`, `bonus`, `thin`, `claws`, `deep`; for a rivals game `ante`, `bonus`, `fuses`, `half`; for a frames game `hotlane`, `strikeroll`, `bonus`, `prolane`, `turkey`, `frontfour`; for a scratch game `silver`, `gold`; a galton game has `base` only), each with its `cost_x100` (hundredths of the play amount) and its own `rtp`. A session you launch with `base_only` offers `base` only ([launch.md](launch.md)).
- RTP variants: a variant of a game is a game of its own, with its own `game_id` and `rtp`. Enable the one you want.
- `end_date`: the game is being retired. It stays listed and playable through that day (UTC); after it, it is no longer listed and launches and new rounds are `NOT_AVAILABLE` (rounds already open still settle). Stop offering it to players before then.
- `blocked_countries`: launches with one of these as `country` get `NOT_AVAILABLE`.
- `thumbnails` is enough for a lobby tile; for a game page, banners and clips take the game's assets package ([assets.md](assets.md)).

## Check
With placeholders for your values, the timestamp and its signature go in the headers and the response lists your games:

```sh
TS=$(date +%s)
SIG=$(printf '%s.' "$TS" | openssl dgst -sha256 -hmac "$POLARKAST_SHARED_SECRET" -hex | awk '{print $NF}')
curl -s "$POLARKAST_STUDIO_URL/v1/games" -H "X-Operator-Id: $POLARKAST_OPERATOR_ID" -H "X-Timestamp: $TS" -H "X-Signature: $SIG"
```

Done when the status is 200 and `games` has `stub` with `rtp` 9600. The same call with a wrong signature returns 401 `INVALID_SIGNATURE` ([errors.md](errors.md)).
