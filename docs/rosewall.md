# Rosewall

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `rosewall`.

## The game
A 5 by 4 slot that wins on 20 lines, three to five of a kind from the first reel. The Prince is wild, and he climbs: he can land on the bottom row of the second or third reel, and while a winning line passes through him he climbs one row and the rest of the board spins again. A climb off the top row opens the Tower in the same round. There he stands on the middle reel and climbs storeys instead. A storey is a win multiplier on that spin's line wins, from 1x on the lowest to 100x on the highest, and awards nothing by itself. A win through the Prince lifts him one storey, a Rope lifts him two, and he has three grips, three spins, to find the next lift. The twelfth storey is the Window, which starts the Rescue: three spins with the whole middle reel wild and every win multiplied by 250. Besides a base round the player can play `ante` (the Prince lands more often) or `wall` (he lands on every spin), or start the Tower at once: `bonus` (from the lowest storey), `storm` (two grips, every storey multiplier doubled), `balcony` (from storey 5) or `lastflight` (from storey 8). RTP is 96.33% for base rounds, 96.40% for `ante`, 96.31% for `wall`, 96.33% for `bonus`, 96.33% for `storm`, 96.36% for `balcony` and 96.35% for `lastflight`. There is no fixed top win: one round wins at most 25,000 times the play amount in total, and ends when it gets there. The client shows the full rules.

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)). The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, then 1.5, 3.12, 98.23, 60.59, 257.01 and 453.6 times it for `ante`, `wall`, `bonus`, `storm`, `balcony` and `lastflight` (spec: `ClimbGame.costs`). Each is offered only at play amounts where its cost is a whole number of minor units, so its return holds at every play amount: `ante` at multiples of 2, `lastflight` at multiples of 5, `wall` at multiples of 25, `bonus`, `storm` and `balcony` at multiples of 100 (spec: section Games); another play amount in that mode is `INVALID_REQUEST`. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won; 0 closes a round that won nothing. Nothing carries from one round to the next.

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)); `game_url` serves the game, which talks only to Polarkast. For a session that makes no wallet call, in your lobby, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `climb`: mode, play amount, cost and the win split between the base spin, the Tower and the Rescue ([rounds.md](rounds.md)).

## Check
In the sandbox, launch it for your test player, open `game_url` in a browser and play a base round, a `wall` round and a `lastflight` round: each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `climb.cost` is the amount your wallet was debited.
