# Nugget Ned

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `nugget-ned`.

## The game
A gold-rush slot on 6 reels by 5 rows that wins on 20 fixed lines: 3 to 6 of a kind from reel 1, left to right. There is no wild.

Nuggets land on the board, each with a size and a value. Two or more nuggets of one size that touch side to side melt into one bigger nugget worth twice their sum, and melting goes on until no group is left. The nuggets pay only when the donkey stands on reel 6: he carries the board's gold home.

Three or more mine carts open the Mine, an empty rock wall: each hack lands nuggets in it and they melt. Every melt that forms a nugget of size 3 or more fills a saddlebag, up to five. After the last hack the donkey carries the wall's gold home, multiplied by the saddlebags: x1, x2, x3, x5, x10 or x25 (spec: `MergeGame.bagMultipliers`).

A nugget that reaches size 5 is the Mother Lode: it wins the limit and ends the round. One round wins at most 25,000 times the play amount in total, and ends when it gets there.

The player picks one of five modes:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Spin | One spin, and the Mine when three or more carts land. |
| `ante` | Gold Fever | The same, with carts landing more often. |
| `bonus` | Into the Mine | The Mine at once. |
| `rich` | Rich Vein | The Mine at once, with fewer and bigger nuggets. |
| `loaded` | Full Load | The Mine at once, with more hacks and two saddlebags already filled. |

The names in the second column are working names. `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)). The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `MergeGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); another play amount in that mode is `INVALID_REQUEST`. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing. Every round stands alone: nothing carries from one to the next.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only.

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)); `game_url` serves the game, which talks only to Polarkast. For a session that makes no wallet call, in your lobby, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `merge`: mode, play amount, cost and the win split between the lines, the donkey, the Mine and the Mother Lode ([rounds.md](rounds.md)).

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `loaded` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"n1","bet":<bet>,"mode":"loaded"}'
# -> {"round_id":"...","mode":"loaded","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Or open `game_url` in a browser and play the same three from the game's Bonus menu, where each opens on its trigger board, the carts that open its Mine in normal play. Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `merge.cost` is the amount your wallet was debited, and the four parts of `merge.win_x100` add up to `script.win`.
