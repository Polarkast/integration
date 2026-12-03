# Under the Ice

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `under-the-ice`.

## The game
A sheet of sea ice at night, seen straight down, and something large under it. 6 reels by 5 rows and 15 lines, each read from both edges: three or more of a kind on a line from the first reel win, and so do three or more from the last. The winning blocks give way and the ice in their cells is gone, new blocks rise in the same cells, and the wins are counted again until there are none.

Before every spin its eye stops under 2 by 2 cells. A normal spin's wins are multiplied by 2, 3, 5 or 10 for one, two, three or four of those cells open at its end. On some spins a claw strikes two of them first: they are wild and their ice is gone. All four open start Open Water: five spins in which the ice never closes, a claw strikes every time, and the multiplier goes up by 1 whenever the light finds open water. As the sheet opens a second claw wakes, then the Jaws, each with one more spin. When all 30 cells are open it breaks free, the Rising, which ends the round and wins 1,000, 3,000 or 9,000 times the play amount with no, one or two spins left, and 25,000 times with more. One round wins at most 25,000 times the play amount in total, and ends when it gets there.

The player picks one of six modes:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Spin | One spin, and Open Water when all four lit cells are open. |
| `ante` | Restless ice | The same, with a claw striking the lit cells more often. |
| `bonus` | Wake it | Open Water at once, with the light's four cells open, three cracks and one claw awake. |
| `thin` | Thin ice | Open Water at once, with 20 cracks, both claws and the Jaws awake, and four spins. |
| `claws` | Two claws | Open Water at once, with ten cracks, both claws awake and the multiplier at 3. |
| `deep` | Breaking up | Open Water at once, with 12 cracks, everything awake, six spins and the multiplier at 6. |

The names in the second column are working names. `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `IceGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); another play amount in that mode is `INVALID_REQUEST`. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole of Open Water, the Rising included, is in that one win. Every round stands alone: nothing carries from one to the next, and no open ice, light or multiplier is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). `game_url` opens the game's page, which plays every round on the game server. In a frame, add `accelerometer; gyroscope` to its `allow` and the light on the ice follows how a phone is held; the game plays the same without it. For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `ice`: mode, play amount, cost and the win split between the normal spin, Open Water's spins and the Rising ([rounds.md](rounds.md)).

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `thin` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"i1","bet":<bet>,"mode":"thin"}'
# -> {"round_id":"...","mode":"thin","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `ice.cost` is the amount your wallet was debited, and the three parts of `ice.win_x100` add up to `script.win`.
