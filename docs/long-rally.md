# Long Rally

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `long-rally`.

## The game
The night final of a world table-tennis championship: two boards of 5 reels by 3 rows face each other across a net, the near side and the far side. Each wins 243 ways from the left.

The ball is wild and lands on the first three reels of either board in a normal spin. When it is part of a win it is hit over the net and a rally starts: it lands on the other board carrying ×2, and that board re-spins around it. Wins through the ball are multiplied by its value; a win through it is a return, and the ball goes back over the net one step up the ladder (×2, ×3, ×4 and on). No win through the ball ends the rally. The fifteenth return in one rally is the Golden Rally: the round wins the top prize, 50,000 times the play amount, and ends.

Three or more floodlights start the Final: points in which the far board lands and wins, then the ball is served onto the near board. Its value carries from point to point and only climbs; more floodlights in the Final add points. One round wins at most 50,000 times the play amount in total, and ends when it gets there.

The player picks one of six modes:

| `mode` | What it plays |
|---|---|
| `base` | One spin, its rallies, and the Final when three or more floodlights land: 10 points for three, 12 for four, 15 for five or more. |
| `ante` | The same, with the ball more often. |
| `bonus` | The Final at once: 10 points, the first serve at ×2. |
| `smash` | The Final at once: 8 points, the first serve at ×8. |
| `championship` | The Final at once: 10 points, the first serve at ×10. |
| `golden` | The Final at once: 9 points, the first serve at ×20, and every serve starts with 4 returns already on the scoreboard. |

Each bought mode opens on a real trigger, a spin landing its floodlights, which pays nothing. Each start's points, starting value and returns are in the display model (spec: `RallyGame.starts`). `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `RallyGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); Long Rally's prices are whole multiples of the play amount, so every play amount offers every mode. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and every rally and the whole Final, the Golden Rally included, are in that one win. Every round stands alone: nothing carries from one to the next, and no ball, value, return or point is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `rally`: mode, play amount, cost and the win split between the normal spin and the Final ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `rally.cost` is the amount your wallet was debited, and the two parts of `rally.win_x100` add up to `script.win`.
