# Woolgather

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `woolgather`.

## The game
A 6x6 pasture on a midsummer mountain farm with a fold below it: one stall per column, five places each. There are no lines: wins come only from sheep herded through the gates. A Collie runs down its own column, and every sheep and herd bell at or below it goes through that column's gate; Old Bas, the lead dog, runs his own column and both neighbours. Each sheep pays its value tag. The dogs leave, what stays falls, new symbols fill in from the top, and the dogs that land run again.

Three or more herd bells landing in a spin start the Muster: 6 drops, each a fresh pasture. In the Muster the stalls keep their sheep, a stall with five shuts its gate, every run pays times 1 + the gates shut, and each bell herded adds a drop (20 at most). At 2 gates shut the pasture grows to 7x7, at 4 to 8x8. The Full Fold, all eight gates of the 8x8 pasture shut, wins the cap: 25,000 times the play amount. One round wins at most that in total, and ends when it gets there.

The player picks one of five modes:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Spin | One spin, and the Muster when three or more herd bells land. |
| `ante` | More Dogs | The same, with more dogs and bells: the Muster about twice as often. |
| `bonus` | The Muster | The Muster at once on 6x6. |
| `wide` | Wide Pasture | The Muster at once on 7x7. |
| `chase` | High Summer | The Muster at once on 8x8. |

`GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `HerdGame.costs`: 2x, 100x, 250x and 450x). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); Woolgather's prices are whole at every play amount. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole of the Muster is in that one win. Every round stands alone: nothing carries from one to the next, and no sheep, stall, gate or pasture size is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `herd`: mode, play amount, cost and the win split between the base spin and the Muster ([rounds.md](rounds.md)); the round's page shows the Muster drop by drop.

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"w1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `herd.cost` is the amount your wallet was debited, and the two parts of `herd.win_x100` add up to `script.win`.
