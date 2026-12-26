# SUSAN WON'T GET UP

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `susan-wont-get-up`.

## The game
A 5 by 5 slot with 20 fixed lines. The board is a banquet table, and the 8 cells round the middle are its round table. Susan, a capybara and a waitress on her break, sits down in the middle and will not get up, so she turns the table instead.

Three, four or five alike from the first column win on a line. Susan lands only on the middle cell and is wild. When she does, the round table makes 1 to 7 stops: at each one everything on it moves one place clockwise, and all lines win again. A golden dish is wild and has a value, 1, 2, 3 or 5: a line's win is multiplied by the value of every golden dish in it, and they multiply each other.

Three or more gongs in one spin start the bonus, the Banquet: a number of spins with some golden dishes served from the start, in which Susan is at the table on every spin and a golden dish that lands on the round table is served, which means that it stays to the end and moves with the table. A gong in it adds a spin, up to 30 spins in all. The Banquet ends in Last Orders, unless it reaches `cap` first, which ends the round: one or more golden dishes join, a board lands, and the table makes one full turn, with a win for the landing and for each of seven stops. More gongs at the start serve more dishes.

All eight places served is the top prize: the round wins the game's `cap`, 50,000 times the play amount, and ends there. One round never wins more than `cap` in total.

The player picks one of six modes:

| `mode` | What it plays |
|---|---|
| `base` | One spin, and the Banquet when the gongs start it. |
| `ante` | The same at a higher price, with its own draws. |
| `spin` | One spin with Susan at the table for at least four stops, and the Banquet when the gongs start it. |
| `bonus` | The Banquet at once, as three gongs start it. |
| `super` | The Banquet at once, as five gongs start it. |
| `last` | Last Orders alone, with some golden dishes served. |

The lines, the pays, the spins and the golden dishes served at the start are in the display model (spec: `TableGame`). `bonus` and `super` open on a trigger landing, which pays nothing. `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `TableGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games). Your `stake_limits` apply to the cost, so a large play amount may offer only the cheaper modes. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole of the Banquet and its Last Orders are in that one win. The win is sent when the round is decided, before the player has watched Last Orders. Every round stands alone: no dish stays served for the player after it.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `table`: mode, play amount, cost and the win split between the normal spin and the Banquet with its Last Orders ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
The sandbox has the game once `GET /v1/games` there lists `susan-wont-get-up` ([catalog.md](catalog.md)). Then launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, a `spin` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `table.cost` is the amount your wallet was debited, and the two parts of `table.win_x100` add up to `script.win`.
