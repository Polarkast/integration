# TAKE A NUMBER

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `take-a-number`.

## The game
A 6 by 4 slot with 20 fixed lines. The board is a service counter, and Mr. Pym, a tortoise with a very large stamp, sees to everybody in the queue in his own time.

Three to six alike from the first column win on a line. There are nine kinds: four things from the desk and five applicants. When a stamp comes down on a kind it is approved, and every copy of it on the board turns wild. A stamp on a kind that is approved already is a countersignature. Every win of the spin is multiplied by the number of approved kinds and countersignatures together, by 1 when there are none.

Three or more tickets in one spin start the bonus, Now Serving: a number of spins with some kinds approved from the start, in which what is approved stays approved to the end and every approval and countersignature adds to the multiplier. A ticket in it adds a spin, up to 30 spins in all. Now Serving ends in Closing Time, unless it reaches `cap` first, which ends the round: one or more kinds not yet approved join the others, and one more board lands, unless they complete all nine. Four tickets or more at the start approve more kinds than three do.

All nine kinds approved is the top prize: the round wins the game's `cap`, 50,000 times the play amount, and ends there. One round never wins more than `cap` in total.

The player picks one of six modes:

| `mode` | What it plays |
|---|---|
| `base` | One spin, and Now Serving when the tickets start it. |
| `ante` | The same at a higher price, with its own draws. |
| `spin` | One spin with at least two stamps, on two kinds unless the board has only one, and Now Serving when the tickets start it. |
| `bonus` | Now Serving at once, as three tickets start it. |
| `super` | Now Serving at once, with the kinds approved that five tickets start it with, and its spins drawn by weights of their own. |
| `last` | Closing Time alone, with some kinds approved. |

The lines, the pays, the spins and the kinds approved at the start are in the display model (spec: `FormsGame`). `bonus` and `super` open on a trigger landing, which pays nothing. `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `FormsGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games). Your `stake_limits` apply to the cost, so a large play amount may offer only the cheaper modes. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole of Now Serving and its Closing Time are in that one win. The win is sent when the round is decided, before the player has watched Closing Time. Every round stands alone: no kind stays approved for the player after it.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `forms`: mode, play amount, cost and the win split between the normal spin and Now Serving with its Closing Time ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
The sandbox has the game once `GET /v1/games` there lists `take-a-number` ([catalog.md](catalog.md)). Then launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, a `spin` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `forms.cost` is the amount your wallet was debited, and the two parts of `forms.win_x100` add up to `script.win`.
