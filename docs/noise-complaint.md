# NOISE COMPLAINT

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `noise-complaint`.

## The game
A 5 by 3 slot with 15 fixed lines. The board is a block of flats, three floors by five stairwells, and the tenants party while the heron in the attic tries to sleep.

Three, four or five alike from the first column win on a line. A speaker starts a party along its whole floor or its whole stairwell, a party line, and every flat of that line is wild. A flat where a floor and a stairwell party meet is a double party: every win through it is multiplied by 3, and two of them in one win by 9.

Three or more doorbells in one spin start the bonus, the House Party: a number of spins with some party lines awake from the start, in which a line that starts stays awake to the end. On every spin each awake line without a new speaker sends one guest, who makes one flat of the line wild. A doorbell in it adds a spin, up to 30 spins in all. The House Party ends in the Last Song, unless it reaches `cap` first, which ends the round: one or more sleeping lines join, and every awake line parties along its whole length for one more spin. More doorbells at the start wake more lines.

All eight party lines awake is the top prize: the round wins the game's `cap`, 50,000 times the play amount, and ends there. One round never wins more than `cap` in total.

The player picks one of six modes:

| `mode` | What it plays |
|---|---|
| `base` | One spin, and the House Party when the doorbells start it. |
| `ante` | The same at a higher price, with its own draws. |
| `spin` | One spin with at least two speakers for two party lines, and the House Party when the doorbells start it. |
| `bonus` | The House Party at once, as three doorbells start it. |
| `super` | The House Party at once, as five doorbells start it. |
| `last` | The Last Song alone, with some party lines awake. |

The lines, the pays, the spins and the party lines awake at the start are in the display model (spec: `BlockGame`). `bonus` and `super` open on a trigger landing, which pays nothing. `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `BlockGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games). Your `stake_limits` apply to the cost, so a large play amount may offer only the cheaper modes. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole of the House Party and its Last Song are in that one win. The win is sent when the round is decided, before the player has watched the Last Song. Every round stands alone: no party stays awake for the player after it.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `block`: mode, play amount, cost and the win split between the normal spin and the House Party with its Last Song ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
The sandbox has the game once `GET /v1/games` there lists `noise-complaint` ([catalog.md](catalog.md)). Then launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, a `spin` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `block.cost` is the amount your wallet was debited, and the two parts of `block.win_x100` add up to `script.win`.
