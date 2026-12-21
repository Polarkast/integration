# Bogey Bounce

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `bogey-bounce`.

## The game
A crazy-golf course of 6 reels by 5 rows, paying ways from the left. A ball that lands on reel 1 is teed off to the right along its row. A bumper it meets turns it 90 degrees and raises its multiplier by 1; every cell it rolls over is lit with the multiplier the ball carried there. A Cup it rolls into stops it and wins the Cup's value times the multiplier (spec: `BounceGame.cups`). Then the ways are counted: a way wins its pay times the largest multiplier on its cells, so a way that runs through the lit path wins more. The lit path is not wild: a lit cell keeps its own symbol and makes no way it would not make anyway (spec: `BounceGame.wild`, empty for Bogey Bounce).

Three, four or five Tickets start the Back Nine with 10, 12 or 15 free spins (spec: `BounceGame.trigger`): free spins on a course with one Cup fixed for the whole bonus. Bumpers that land stay for the rest of it, and every free spin tees one ball on a row of reel 1. Eight or more Tickets in a free spin add 3 spins, never past 50 spins in all (spec: `BounceGame.retrigger`). A ball that sinks a Cup after 7 bounces or more is the Trick Shot: the round wins the top prize, 25,000 times the play amount, and ends. One round wins at most 25,000 times the play amount in total, and ends when it gets there.

The player picks one of five modes:

| `mode` | What it plays |
|---|---|
| `base` | One spin, and the Back Nine when three or more Tickets land. |
| `ante` | The same, with more balls. |
| `bonus` | The Back Nine at once: 10 spins. |
| `bumpers` | The Back Nine at once: 12 spins, with 6 bumpers already on the course. |
| `pro` | The Back Nine at once: 15 spins, with 8 bumpers already on the course. |

Each bought mode opens on a real trigger, a spin landing its Tickets, which pays nothing. Each start's Tickets, spins and placed bumpers are in the display model (spec: `BounceGame.starts`). `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `BounceGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); Bogey Bounce's prices are whole multiples of the play amount, so the cost is whole at every play amount. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your limits: a `pro` round costs 500 times the play amount, so a large play amount may offer only the cheaper modes. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and every Cup, every way and the whole of the Back Nine, the Trick Shot included, are in that one win. Every round stands alone: nothing carries from one to the next, and no bumper, Cup or ball is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `bounce`: mode, play amount, cost and the win split between the normal spin and the Back Nine ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `bounce.cost` is the amount your wallet was debited, and the two parts of `bounce.win_x100` add up to `script.win`.
