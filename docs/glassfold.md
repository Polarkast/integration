# Glassfold

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `glassfold`.

## The game
A 6 by 6 slot where 8 or more of the same glass anywhere on the board win, paid once a spin with no tumbles. Mirrors can land on the second, fourth and sixth reel, and each one held folds the board onto itself before it is paid: one mirror shows the left half again on the right, two then show the top half again on the bottom, three then show the top-left quarter again across its diagonal, so every count on the board doubles with each fold. Three mirrors on a base spin start the Kaleidoscope in the same round: free spins where every mirror that lands stays and adds a spin, and each mirror past the third raises a multiplier, Lustre, on every win. A board showing one glass in all 36 cells, One Glass, wins the top prize and ends the round. The player can play a Polished Spin (`polish`: at least one mirror on the spin) or open the Kaleidoscope outright: Open the Kaleidoscope (`bonus`), Deep Mirror (`deep`: fewer spins, opening fourfold), Grand Kaleidoscope (`grand`: opening fourfold) or The Rose (`rose`: opening eightfold). RTP is 96.31% for base rounds, 96.31% for `polish`, 96.34% for `bonus`, 96.34% for `deep`, 96.31% for `grand` and 96.34% for `rose`; one round pays at most 25,000 times the play amount. The client shows the full rules and the game sheet.

## What your wallet sees
One bet and one win per round, like any game ([wallet.md](wallet.md)). The bet's `amount` is the round's cost: the play amount for a base round, then 3.19, 100, 85.5, 171.2 and 500 times it for `polish`, `bonus`, `deep`, `grand` and `rose` (spec: `FoldsGame.costs`). Each is offered only at play amounts where its cost is a whole number of minor units, so its return holds at every play amount: `polish` at multiples of 100, `deep` at multiples of 2, `grand` at multiples of 5, `bonus` and `rose` at any play amount (spec: section Games); another play amount in that mode is `INVALID_REQUEST`. Your stake limits for the currency apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum stake. The win's `amount` is the payout; 0 closes a losing round. Nothing carries from one round to the next.

## Play amounts
The game offers your minimum stake for the currency, then steps of 1, 2 and 5 up to your maximum stake (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set stake limits per currency.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)); `game_url` serves the game, which talks only to Polarkast. For play money in your lobby, launch with `"mode": "fun"` (launch.md, Fun mode). `POST /v1/round` describes each round in `folds`: mode, play amount, cost and win split between the base spin and the Kaleidoscope ([rounds.md](rounds.md)).

## Check
In the sandbox, launch it for your test player, open `game_url` in a browser and play a base round, a Polished Spin and an opened Kaleidoscope: each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `folds.cost` is the amount your wallet was debited.
