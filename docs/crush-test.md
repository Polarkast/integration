# CRUSH TEST

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `crush-test`.

## The game
A 5 by 4 slot with 14 fixed lines, in which a rhino tests things under a press and nothing impresses her.

Three, four or five alike from the first column win on a line. The Fizz is wild. A Button crushes its whole column into one wild slab, whose multiplier is the tons of what it crushed, doubled for every Fizz among it. A line wins its pay times the sum of the slabs in its run.

Three or more On Air in one spin start the bonus, the Live Show: a number of drops with a gauge that adds up every slab's multiplier, win or no win. An On Air in it adds a drop, up to 50 drops in all. The show ends in the Crush Test, unless it reaches `cap` first, which ends the round: a push is added to the gauge, and the strongest of five things that force breaks multiplies what the show won. The fifth is the phone, the top prize: the round wins the game's `cap`. One round never wins more than `cap` in total. More On Air at the start put the gauge higher.

The player picks one of six modes:

| `mode` | What it plays |
|---|---|
| `base` | One spin, and the Live Show when the On Air start it. |
| `ante` | The same at a higher price, with its own draws. |
| `spin` | One spin with at least two Buttons, and the Live Show when the On Air start it. |
| `bonus` | The Live Show at once, as three On Air start it. |
| `super` | The Live Show at once, as five On Air start it. |
| `call` | The Phone Call: the Crush Test alone, with a fixed amount to multiply. |

The tons, the lines, the drops, the gauge's starts and the force each thing takes are in the display model (spec: `PressGame`). `bonus` and `super` open on a trigger landing, which pays nothing. `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `PressGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games). Your `stake_limits` apply to the cost, so a large play amount may offer only the cheaper modes. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole of the Live Show and its Crush Test are in that one win. The win is sent when the round is decided, before the player has watched the Crush Test. Every round stands alone: neither a slab nor the gauge is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `press`: mode, play amount, cost and the win split between the normal spin and the Live Show with its Crush Test ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
The sandbox has the game once `GET /v1/games` there lists `crush-test` ([catalog.md](catalog.md)). Then launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, a `spin` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `press.cost` is the amount your wallet was debited, and the two parts of `press.win_x100` add up to `script.win`.
