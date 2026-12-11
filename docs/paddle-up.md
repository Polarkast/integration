# Paddle Up

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `paddle-up`.

## The game
A car-auction slot on a crowd of bidders, 5 columns by 5 rows, that wins over ways: 3 to 5 neighbouring columns from the left, on any rows. The phone bidder is wild; the empty seat pays nothing.

Lot cards go up in the crowd, at most one a column. Three or more start the Auction, with a car on each of their columns' turntables. Spin by spin the bidders raise their paddles and a lot's price climbs, step by step, until the hammer falls and it sells; a car with a late bid stops the hammer once and stays. An empty column can take a new lot. A lot that reaches the top step sells at once as a record, and every sale after it wins its price times 1 + the records on the stage. The fifth record is Record Night: it wins the limit and ends the round. One round wins at most 25,000 times the play amount in total, and ends when it gets there.

The player picks one of five modes:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Spin | One spin, and the Auction when three or more lot cards go up. |
| `ante` | Big Crowd | The same, with lot cards going up more often. |
| `bonus` | The Auction | The Auction at once, with 3 to 5 lots. |
| `war` | Bidding War | The Auction at once, where every car has a late bid. |
| `prime` | Prime Time | The Auction at once, with a star car on all five columns. |

The names in the second column are working names. `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)). The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `AuctionGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); another play amount in that mode is `INVALID_REQUEST`. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole Auction, however many spins it plays, is in that one win. Every round stands alone: nothing carries from one to the next, and nothing about a lot or the Auction is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only.

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). The page that `game_url` opens is the game's client: it replays each round the server played, the crowd taking its seats and every Auction lot by lot, and shows the win and balance the server answered. A bought round (`bonus`, `war`, `prime`) opens on the spin whose lot cards start its Auction, as a natural one does; that board is the script's `trigger` (spec: `AuctionScript`) and wins nothing. For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `auction`: mode, play amount, cost and the win split between the ways, the Auction's sales and Record Night ([rounds.md](rounds.md)).

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `prime` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"p1","bet":<bet>,"mode":"prime"}'
# -> {"round_id":"...","mode":"prime","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `auction.cost` is the amount your wallet was debited, and the three parts of `auction.win_x100` add up to `script.win`.
