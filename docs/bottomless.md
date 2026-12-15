# Bottomless

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `bottomless`.

## The game
A seaside promenade on the hottest day of the year: Mavis, 82, on a bench with a picnic blanket at her feet, 7 columns by 5 rows. Five or more of one symbol joined side by side win, then clear; what is left falls and new symbols drop in, until nothing wins.

Handbags land among the symbols. Each one opens the moment it lands, stays on its cell, and Mavis pulls something out of it: a thing of its own size, from a lipstick (one cell) to a blue whale (six by two). The thing lands at a drawn spot on the blanket, squashes what was under it and stays there, whole, while the symbols tumble around it. Things are wild: a group connects through them, but only the symbols themselves count towards the five. A win is multiplied by the sum of the multipliers of every thing touching it.

Three or more handbags in one spin start Elbow Deep, free spins in which everything pulled out stays to the end, and each handbag pulls the next thing on her List, bigger each time. After the whale comes the bottom of the bag: her keys, after which the free spins play on with the pile, or, rarely, the Moon, which covers the blanket and wins the top prize, 50,000 times the play amount, and ends the round. One round wins at most that in total, and ends when it gets there.

The player picks one of five modes:

| `mode` | What it plays |
|---|---|
| `base` | One spin, and Elbow Deep when three or more handbags land: 10 spins for three, 12 for four, 15 for five or more. |
| `ante` | The same, with handbags more often. |
| `bonus` | Elbow Deep at once, 10 spins, from the top of the List. |
| `super` | Elbow Deep at once, 10 spins, with the first four things already on the blanket: the next pull is the piano. |
| `deep` | Elbow Deep at once, 15 spins, with the first seven things already on the blanket: the next pull is the bus. |

Each bought mode opens on a real trigger, a spin landing its three handbags, which pays nothing. Each thing's size and multipliers and each start are in the display model (spec: `BagGame.things`, `BagGame.starts`). `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `BagGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); Bottomless's prices are whole multiples of the play amount, so every play amount offers every mode. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole of Elbow Deep, the Moon included, is in that one win. Every round stands alone: nothing carries from one to the next, and no thing, handbag or place on the List is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `bag`: mode, play amount, cost and the win split between the normal spin and Elbow Deep ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `bag.cost` is the amount your wallet was debited, and the two parts of `bag.win_x100` add up to `script.win`.
