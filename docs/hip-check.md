# Hip Check

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `hip-check`.

## The game
A corner laundrette at 2 a.m.: a board of 6 reels by 5 rows, wins on ways from the left, 3 to 6 reels of a kind.

Dolores, the hippo who runs the place, lands only on the first and the last reel. Where she lands she hip-checks her row: from the first reel the row slides one cell right, the far symbol drops into the basket and she stands on the second reel as a wild; from the last reel the mirror, the wild on the fifth. Dolores on both ends of a row is a squeeze: the whole row turns wild, every wild of it x1. All five rows squeezed in one spin is the Full Load: the round wins the top prize, 25,000 times the play amount, and ends.

Three or more tokens start the Hot Wash: free spins with a lamp on every row. A row's first hip check lights its lamp at x2, each later one adds 1 (a squeeze bumps it too), the lamps carry from spin to spin, and the wild a single hip check leaves is worth its lamp; a squeeze's wilds stay x1. A wild's value multiplies every way through it, and the values of several wilds on one way add: a way through an x2 and an x3 wild pays x5. Beside the board the Full Load meter has a light for every row, all off when the wash starts: a row's first squeeze in the wash turns its light on to the wash's end. A light adds nothing to its row, which lands and plays as any other; the free spin that turns on the fifth light is the Full Load (spec: `ShoveSpin.meter`, `ShoveSpin.lit`). Four tokens start the Boil Wash, every lamp from x3; five the Tumble Dry, every lamp from x5. Tokens in a free spin add spins (spec: `ShoveGame.retrigger`). One round wins at most 25,000 times the play amount in total, and ends when it gets there.

The player picks one of six modes:

| `mode` | What it plays |
|---|---|
| `base` | One spin, and the Hot Wash when three or more tokens land. |
| `ante` | The same, with Dolores about twice as often and more tokens. |
| `chance` | Lucky Token: one spin with a printed chance (spec: `ShoveGame.chance`) to start the Hot Wash. |
| `bonus` | The Hot Wash at once, every lamp off. |
| `boil` | The Boil Wash at once, every lamp from x3. |
| `hip` | The Hip Spin: one spin with Dolores on the first reel of every row and every row's lamp drawn (spec: `ShoveGame.hip`). |

Each bought mode, and a Lucky Token that wins, opens on a real trigger, a spin landing its tokens, which pays nothing. Each start's tokens, spins and lamps are in the display model (spec: `ShoveGame.starts`). `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `ShoveGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games): with Hip Check's prices, `chance` (37.02x) and `boil` (280.54x) are offered at play amounts that are multiples of 50 minor units and `bonus` (183.29x) at multiples of 100; `ante` (3x) and `hip` (500x) at every play amount. Of the default play amounts (spec: `GameOpenResponse.bets`, from a minimum of 10: 10, 20, 50, 100, ...), 10 and 20 offer neither `chance` nor `boil`, and 10, 20 and 50 do not offer `bonus`: those rounds are `INVALID_REQUEST` and nothing is debited. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your limits: a `hip` round costs 500 times the play amount, so a large play amount may offer only the cheaper modes. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and every way and the whole Hot Wash, the Full Load included, are in that one win. Every round stands alone: nothing carries from one to the next, and no lamp, light, wild or free spin is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `shove`: mode, play amount, cost and the win split between the round's first spin and the Hot Wash ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `boil` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"boil"}'
# -> {"round_id":"...","mode":"boil","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `shove.cost` is the amount your wallet was debited, and the two parts of `shove.win_x100` add up to `script.win`.
