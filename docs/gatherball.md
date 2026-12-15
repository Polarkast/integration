# Gatherball

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `gatherball`.

## The game
Bluebird noon on Puffball Hill, a ski-and-cabin village on a snowy hillside: a board of 7 columns by 6 rows. Five or more of one item joined side by side win, clear, and the board tumbles: what is left falls and new symbols drop in, until it settles.

Juni pushes a snowball right along her row to the board's edge. It flattens what it passes and gathers every snowflake under it, each worth its own value, and grows to 2×2 and then 3×3 as it gathers more (spec: `RollGame.grow`). At the edge it wins what it gathered times its size.

Three or more carrots start Snow Day: free spins in which every ball that reaches the edge rolls into the yard and is stacked. Three balls make a snowman, and the sum of its ball sizes (3 to 9) is added to the yard multiplier, which multiplies every ball for the rest of Snow Day. Carrots in a free spin add spins (spec: `RollGame.retrigger`). A snowman of three 3×3 balls is the Giant Snowman: the round wins the top prize, 25,000 times the play amount, and ends. One round wins at most 25,000 times the play amount in total, and ends when it gets there.

The player picks one of five modes:

| `mode` | What it plays |
|---|---|
| `base` | One spin, and Snow Day when three or more carrots land. |
| `ante` | The same, with more flakes and carrots. |
| `bonus` | Snow Day at once, from an empty yard. |
| `headstart` | Snow Day at once, with a 3×3 base already in the yard. |
| `giant` | Snow Day at once, with a 3×3 base in the yard and more flakes. |

Each bought mode opens on a real trigger, a spin landing its carrots, which pays nothing. Each start's carrots, spins and yard are in the display model (spec: `RollGame.starts`). `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `RollGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); Gatherball's prices are whole multiples of the play amount, so the cost is whole at every play amount. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your limits: a `giant` round costs 450 times the play amount, so a large play amount may offer only the cheaper modes. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and every cluster, every ball and the whole of Snow Day, the Giant Snowman included, are in that one win. Every round stands alone: nothing carries from one to the next, and no ball, yard, snowman or multiplier is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `roll`: mode, play amount, cost and the win split between the normal spin and Snow Day ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `roll.cost` is the amount your wallet was debited, and the two parts of `roll.win_x100` add up to `script.win`.
