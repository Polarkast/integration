# The Overhang

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `the-overhang`.

## The game
A gold truck hangs over a cliff. The board is its bed, 6 reels by 4 rows: reels 1 to 3 stand over the road, reels 4 to 6 over the drop. Three or more of a kind on neighbouring reels from reel 1 win, on any rows (4,096 ways).

Gold lands as bars, stacks and pallets. Over the drop it is wild; over the road it pays nothing. The lean is the gold's weight over the drop minus its weight over the road. Each notch of the lean, 0 to 11, is a multiplier on that spin's wins and awards nothing by itself.

A spin that ends at notch 6 or more starts the bonus. Gold stays where it is, and everything else is drawn again each spin. The bonus ends when the first of these happens:
- The lean reaches 12 and the truck goes over.
- The cliff side is full of gold. This is the Hold, and it wins the limit.
- The spin limit is reached (spec: `LeanGame.maxSpins`) and the truck is winched back.

All wins are kept, however the bonus ends. One round wins at most 25,000 times the play amount in total, and ends when it gets there.

The player picks one of five modes:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Drive | One spin, and the bonus when the spin starts it. |
| `ante` | Heavy load | The same, with gold landing more often. |
| `bonus` | Release the brake | The bonus at once, from notch 6. |
| `counter` | Counterweight | The bonus at once, with more gold on both sides. |
| `brink` | On the brink | The bonus at once, closer to the edge. |

`GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)). The client shows the full rules.

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)). The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `LeanGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); another play amount in that mode is `INVALID_REQUEST`. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing. Every round stands alone: nothing carries from one to the next.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). The page that `game_url` opens comes with the game's client, which is not released yet: until then, play the game over the API as in the check below. For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `lean`: mode, play amount, cost and the win split between the base spin, the bonus spins and the Hold ([rounds.md](rounds.md)).

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `brink` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"o1","bet":<bet>,"mode":"brink"}'
# -> {"round_id":"...","mode":"brink","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `lean.cost` is the amount your wallet was debited, and the three parts of `lean.win_x100` add up to `script.win`.
