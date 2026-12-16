# Top Bins

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `top-bins`.

## The game
A ball-drop original on a Galton board, played as a free kick: the rows are the wall (8 to 16) and the risk is the shot, Placed (`low`), Driven (`medium`) or Curler (`high`). The player picks a bet, a wall and a shot and kicks; the ball lands in a slot, and the slot's multiplier pays; the round ends there. Higher risk means a lower return in the middle and a higher one at the edges, up to 1,000x the bet (high risk, 16 rows). RTP is 97.00% for every wall and shot. The client shows the board, the multiplier tables and the rules; the tables are also in `/game/open` and the catalog (spec: `GaltonGame.tables`, `CatalogGame.tables`).

## What your wallet sees
One bet and one win per round, like any game ([wallet.md](wallet.md)). The bet's `amount` is the player's bet and the win's `amount` is the payout, `bet * multiplier / 100`. When that is not a whole number of minor units the round rounds it down or up by a draw, so that on average the payout is exactly `bet * multiplier / 100`: a bet of 10 at multiplier 136 is 13.6 and pays 14 six times in ten and 13 otherwise. When it is whole, the payout is exactly that. The return is 97.00% at every bet (spec: Games, Galton).

## Bets
The bet is free-form: any positive amount within your stake limits for the currency; there is no grid. A bet whose largest possible payout (`bet * 1000`, rounded up) is above 2^53-1 is `INVALID_REQUEST`, refused before anything is debited. The game has no list of play amounts (`bets`) and no round modes. Ask your Polarkast contact to set stake limits per currency; the smallest bet is your minimum stake.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)); `game_url` serves the game, which talks only to Polarkast. For play money in your lobby, launch with `"mode": "fun"` (launch.md, Fun mode). `POST /v1/round` describes each round in `galton`: rows, risk, bet, the ball's path and slot, and the multiplier ([rounds.md](rounds.md)). On a provably fair operator each round's response carries `nonce`, the nonce to verify the round after the seed is revealed; the player can then replay the path, and the rounding draw if the round had one, from the revealed server seed, the client seed and that nonce. Several balls can be in flight at once, so keep each round's `nonce` with it.

## Check
In the sandbox, launch it for your test player, open `game_url` in a browser and kick a few balls at different walls and shots: each time your wallet's balance changes by exactly `-bet + payout`. Look one up with `POST /v1/round`: its `galton.multiplier` times `galton.bet`, divided by 100, is the win amount your wallet was credited, exactly when that is whole and otherwise rounded down or up to the next whole minor unit (a win of 13 or 14 for 13.6).
