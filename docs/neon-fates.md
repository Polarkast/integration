# Neon Fates

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `neon-fates`.

## The game
A 6 by 5 slot that pays anywhere: enough of one symbol pays wherever it lands (spec: `ThreadsGame.tiers`), the winning symbols clear and new ones drop in, until nothing pays.

A Spindle can land with a board and throw a thread that ties two symbols together. Tied symbols are one group: they count, win and clear as one, by a pay table of their own, and the group has a multiplier. A thread between two groups joins them, and the new group's multiplier is the two added, less 1; every symbol starts at x1, so a first tie is still x1. A thread between two symbols of one group is a knot, and adds 1 to its multiplier. A group wins once a spin: after its win it is dark until the spin ends, and its symbols then pay on their own, each by its own count. Enough scatters on a spin start the bonus, the Loom, which opens with symbols already tied, keeps every tie and multiplier from spin to spin, lights every group again at the start of each spin, and adds a spin for each thread its spins throw, up to `maxSpins` in all. A tie made on the normal spin is not carried into the Loom. A board pays at most `maxTumbles` times. All nine paying symbols in one group is the top prize: the round wins the game's `cap` and ends there. One round never wins more than `cap` in total.

The player picks one of four modes:

| `mode` | What it plays |
|---|---|
| `base` | One spin, and the bonus when the scatters start it. |
| `ante` | The same at a higher price, with its own draws. |
| `bonus` | The bonus at once. |
| `super` | The bonus at once, opening with its own number of ties. |

How many ties each start opens with, the scatters that start the bonus and its spins are in the display model (spec: `ThreadsGame`). A bought round opens on a trigger board, which pays nothing.

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `ThreadsGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games). Your `stake_limits` apply to the cost, so a large play amount may offer only the cheaper modes. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and every tumble and the whole of the bonus are in that one win. Every round stands alone: no tie or multiplier is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game.

## Check
The sandbox has the game once `GET /v1/games` there lists `neon-fates` ([catalog.md](catalog.md)). Then launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round` ([rounds.md](rounds.md)): its `threads.cost` is the amount your wallet was debited, and the two parts of `threads.win_x100` add up to `script.win`.
