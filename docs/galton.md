# Quincunx

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `galton-99`.

## The game
A ball-drop original on a Galton board. The player picks a bet, a number of rows (8 to 16) and a risk (`low`, `medium` or `high`) and drops a ball. It goes left or right at every row, lands in a slot, and the slot's multiplier pays; the round ends there. Higher risk means a lower return in the middle and a higher one at the edges, up to 1,000x the bet (high risk, 16 rows). RTP is 99.00% for every row count and risk. The client shows the board, the multiplier tables and the rules; the tables are also in `/game/open` and the catalog (spec: `GaltonGame.tables`, `CatalogGame.tables`).

## What your wallet sees
One bet and one win per round, like any game ([wallet.md](wallet.md)). The bet's `amount` is the player's bet and the win's `amount` is the payout, `bet * multiplier / 100`. The payout is always a whole number of minor units, because a bet is a multiple of 100 minor units at the currency's precision (spec: Games, Galton).

## Bets
The bet is free-form: any multiple of 100 minor units within your stake limits for the currency. Any other amount is `INVALID_REQUEST`, refused before anything is debited. The game has no list of play amounts (`bets`) and no round modes. Ask your Polarkast contact to set stake limits per currency; the smallest bet is your minimum stake rounded up to 100 minor units.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)); `game_url` serves the game, which talks only to Polarkast. For play money in your lobby, launch with `"mode": "fun"` (launch.md, Fun mode). `POST /v1/round` describes each round in `galton`: rows, risk, bet, the ball's path and slot, and the multiplier ([rounds.md](rounds.md)). On a provably fair operator each round's response carries `nonce`, the nonce to verify the round after the seed is revealed; the player can then replay the path from the revealed server seed, the client seed and that nonce. Several balls can be in flight at once, so keep each round's `nonce` with it.

## Check
In the sandbox, launch it for your test player, open `game_url` in a browser and drop a few balls at different rows and risks: each time your wallet's balance changes by exactly `-bet + payout`. Look one up with `POST /v1/round`: its `galton.multiplier` times `galton.bet`, divided by 100, is the win amount your wallet was credited.
