# Highkeep Raiders

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `highkeep-raiders`.

## The game
A courtyard below a sandstone keep, 7 columns by 7 rows, that wins in clusters: five or more of one symbol touching side to side pay, clear, and new symbols drop in, as long as something pays. Nothing is wild and nothing scatters.

Every winning cluster throws a boulder from a catapult outside the left wall. It flies as many cells as the cluster has symbols, in one of three directions (up-right, right, down-right), and bounces off the top, bottom and left walls. Each cell it passes becomes a multiplier spot that doubles on every further pass, and a cluster on spots wins its pay times the sum of the spots under it. A boulder that reaches the gate in the right wall smashes it and starts the raid: ten spins in which the spots stay. Each smash there doubles every spot and adds two spins, and the first widens the gate to three rows (spec: `RaidGame.gates`); from the third smash every winning cluster throws two boulders, and the fourth is Highkeep Falls, which doubles every spot again and makes every cell of the courtyard a spot. One round wins at most 50,000 times the play amount in total, and ends when it gets there.

The player picks one of five modes:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Spin | One spin, and the raid when a boulder smashes the gate. |
| `ante` | Loaded Catapult | The same, with more highs. |
| `bonus` | The Raid | The raid at once. |
| `gate` | Gate Down | The raid at once, with one smash already made and an opening throw's cells already spots. |
| `keep` | Storm the Keep | The raid at once, with two smashes already made and two opening throws. |

The names in the second column are working names. Each bought mode opens on a real trigger, a board with no win and one boulder through the gate, which pays nothing. Each start's smashes and opening throws are in the display model (spec: `RaidGame.starts`). `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `RaidGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); Highkeep Raiders' prices are whole multiples of the play amount, so the cost is whole at every play amount. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your limits: a `keep` round costs 450 times the play amount, so a large play amount may offer only the cheaper modes. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and every cluster and the whole of the raid are in that one win. Every round stands alone: nothing carries from one to the next, and no spot, smash or gate is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `raid`: mode, play amount, cost and the win split between the normal spin and the raid ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `raid.cost` is the amount your wallet was debited, and the two parts of `raid.win_x100` add up to `script.win`.
