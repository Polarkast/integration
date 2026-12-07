# Cartastrophe

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `cartastrophe`.

## The game
A supermarket car park at closing time, seen from above: 7 by 7 bays of shopping. Five or more of one item joined side by side win, then clear; the items above fall and new ones drop in, until nothing wins.

A yellow lane runs from the entrance through every bay to the trolley shelter in the middle. Trolleys fill it from the entrance as one chain that never moves back. A win joins through trolleys, though they do not count towards its five, and a win touching the chain is multiplied by the chain's length: the longer it is, the higher the mark. A win touching the front trolley is collected: every item it clears adds one trolley, and the chain rolls on that far. Now and then a normal spin starts with a Trolley Run, a short chain for that spin.

Three or more trolley tokens start Closing Time, a run of free spins in which the chain stays and is pushed on one bay before every spin; three more tokens add spins. A chain that reaches the shelter is the full car park: the round wins the top prize, 25,000 times the play amount, and ends. One round wins at most that in total, and ends when it gets there.

The player picks one of six modes:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Spin | One spin, and Closing Time when three or more tokens land. |
| `ante` | Trolley Run | The same, with a Trolley Run more often. |
| `bonus` | Call Closing Time | Closing Time at once. |
| `express` | Express Lane | Closing Time at once, with a longer chain and fewer spins. |
| `overtime` | Overtime | Closing Time at once, with a longer chain still. |
| `lastlap` | Last Lap | Closing Time at once, with the longest chain. |

`GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `LaneGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); Cartastrophe's prices are whole multiples of the play amount, so every play amount offers every mode. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole of Closing Time, the full car park included, is in that one win. Every round stands alone: nothing carries from one to the next, and no trolley, chain or token is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). `game_url` opens the game's page, which plays every round on the game server. For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `lane`: mode, play amount, cost and the win split between the normal spin and Closing Time ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"c1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `lane.cost` is the amount your wallet was debited, and the two parts of `lane.win_x100` add up to `script.win`.
