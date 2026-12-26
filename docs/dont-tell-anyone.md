# DON'T TELL ANYONE

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `dont-tell-anyone`.

## The game
A 5 by 4 slot with 14 fixed lines. The board is the salon of Yvonne, a cockatoo hairdresser who cannot keep a secret, and her customers.

Three, four or five alike from the first column win on a line. When Yvonne lands she tells the largest group of the same symbol beside her. She and everyone in that group know, and whoever knows is wild. Those who know and sit side to side are one rumour, and a rumour is worth its size: a line that runs through a rumour of six pays 6 times as much, and the sizes of two different rumours in one line are added together.

Three or more telephones in one spin start the bonus, Word Gets Around: a number of spins with some of the twenty already knowing, in which nobody ever forgets. On every spin Yvonne may tell more of them, and the rumour may jump from one to the next by itself. A telephone in it adds a spin, up to 30 spins in all. Word Gets Around ends in It Gets Out, unless it reaches `cap` first, which ends the round: one or more come to know at once, and then one last spin lands. More telephones at the start mean that more know from the start.

All twenty knowing is the top prize, Everyone Knows: the round wins the game's `cap`, 50,000 times the play amount, and ends there. One round never wins more than `cap` in total.

The player picks one of six modes:

| `mode` | What it plays |
|---|---|
| `base` | One spin, and Word Gets Around when the telephones start it. |
| `ante` | The same at a higher price, with its own draws. |
| `spin` | One spin with a rumour of at least three, and Word Gets Around when the telephones start it. |
| `bonus` | Word Gets Around at once, as three telephones start it. |
| `super` | Word Gets Around at once, as five telephones start it. |
| `last` | It Gets Out alone, with some of the twenty already knowing. |

The lines, the pays, the spins and how many know at the start are in the display model (spec: `GossipGame`). `bonus` and `super` open on a trigger landing, which pays nothing. `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `GossipGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games). Your `stake_limits` apply to the cost, so a large play amount may offer only the cheaper modes. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole of Word Gets Around and It Gets Out are in that one win. The win is sent when the round is decided, before the player has watched It Gets Out. Every round stands alone: nobody still knows in the next one.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `gossip`: mode, play amount, cost and the win split between the normal spin and Word Gets Around with It Gets Out ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
The sandbox has the game once `GET /v1/games` there lists `dont-tell-anyone` ([catalog.md](catalog.md)). Then launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, a `spin` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `gossip.cost` is the amount your wallet was debited, and the two parts of `gossip.win_x100` add up to `script.win`.
