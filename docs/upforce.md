# Upforce

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `upforce`.

## The game
A 7 by 7 workbench in a titanium workshop, under a large electromagnet. Only the cells inside the magnet's field, a disc on the bench, hold pieces: 25 cells in the base game. There are no lines: five or more matching pieces joined side to side are a cluster and win; the chrome ball bearing is wild and joins every cluster it touches. Winning clusters lift straight up into the magnet, and the magnet drops new pieces into exactly those holes. Nothing falls or slides, and the bench lifts again while clusters form.

Three or more power cells start the Charged Run: 10, 12 or 15 pulses, each a fresh board, and three power cells on a pulse add two more. Every lifted piece adds 1 to the charge, which lasts the whole run. At charge 20 the field grows to 37 cells and pays x2, at 50 to 45 cells and x3, and at 90 to the whole bench, Full Field, at x5. OVERLOAD, charge 120 or more on Full Field, wins 25,000 times the play amount, the most a round wins, and ends the round.

The player picks one of five modes:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Pulse | One board on 25 cells, and the Charged Run when enough power cells land. |
| `ante` | Boost | The same with more power cells. |
| `bonus` | Jump Start | The Charged Run at once. |
| `deep` | Deep Field | The Charged Run at once on 37 cells at x2, the charge at 20. |
| `megawatt` | Megawatt | The Charged Run at once on 45 cells at x3, the charge at 50. |

`GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `LiftGame.costs`: 2x, 102.2x, 250x and 450x). Every play amount is a multiple of 10 minor units, so no cost and no win is ever rounded and your wallet pays the game's return at every play amount (spec: section Games): `bets` in `/game/open` lists only those, any other play amount is `INVALID_REQUEST` before your wallet is called, and a currency whose stake limits hold no multiple of 10 cannot launch the game (`NOT_AVAILABLE`). Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, a whole number of minor units; 0 closes a round that won nothing, and the whole of the Charged Run is in that one win. Every round stands alone: nothing carries from one to the next, and no piece, field, charge or pulse is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `lift`: mode, play amount, cost and the win split between the base spin and the Charged Run ([rounds.md](rounds.md)); the round's page shows the Charged Run pulse by pulse and lists its key moments.

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `deep` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"u1","bet":<bet>,"mode":"deep"}'
# -> {"round_id":"...","mode":"deep","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `lift.cost` is the amount your wallet was debited, and the two parts of `lift.win_x100` add up to `script.win`.
