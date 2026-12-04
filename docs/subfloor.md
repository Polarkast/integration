# Subfloor

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `subfloor`.

## The game
An LED dance floor seen from above: 6 reels by 5 rows, 20 lines from the first reel, wins for three to six of a kind. A Sub, a speaker cone, is wild on its own tile and carries a value of x1, x2, x3 or x5. It lights a ring of tiles around it, values add where rings cross, and a line win is multiplied by the sum of the lit values on its winning run (x1 when none is lit). In the base spin each sub pulses once.

Three or more Air Horns start the Drop, a run of free spins; three more add spins. In the Drop a sub stays where it landed and its ring moves out one tile a spin, wrapping back to the sub when it passes the floor's edge. A Full Floor, every tile lit, doubles every lit value that spin. A Double Floor, every tile under two rings or more, wins the cap at once. One round wins at most 25,000 times the play amount in total, and ends when it gets there.

The player picks one of five modes:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Spin | One spin, and the Drop when three or more Air Horns land. |
| `ante` | Bass boost | The same, with subs and the Drop more often. |
| `bonus` | The Drop | The Drop at once. |
| `loud` | Loud Drop | The Drop at once, with subs on the floor from the start. |
| `heavy` | Heavy Drop | The Drop at once, with more and stronger subs on the floor from the start. |

`GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `RingsGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); `loud`'s price is not a whole multiple, so it is offered at fewer play amounts, and another play amount in that mode is `INVALID_REQUEST`. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole of the Drop is in that one win. Every round stands alone: nothing carries from one to the next, and no sub, ring or spin is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `rings`: mode, play amount, cost and the win split between the base spin and the Drop ([rounds.md](rounds.md)); the round's page shows the Drop spin by spin.

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"s1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `rings.cost` is the amount your wallet was debited, and the two parts of `rings.win_x100` add up to `script.win`.
