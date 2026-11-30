# Starbinder

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `starbinder`.

## The game
A 6 by 5 slot that wins on 20 lines, three to six of a kind from the left. Stars are wild, and when two or more land, every cell inside the shape they bind is wild too. Three or more Eclipse symbols start the Eclipse: free spins in which the stars stay, the shape only grows, and the sum of the stars' values multiplies every win through it. Stars in all four corners light the whole board, the Whole Sky, which wins the top prize at once. Besides a base round the player can play Starfall (every spin has at least two stars) or start the Eclipse at once: Call the Eclipse, Bright Eclipse (fewer, brighter stars) or Total Eclipse (one corner already lit). RTP is 96.41% for base rounds, 96.32% for Starfall, 96.44% for Call the Eclipse, 96.41% for Bright Eclipse and 96.51% for Total Eclipse; one round wins at most 25,000 times the play amount. The client shows the full rules.

## What your wallet sees
One bet and one win per round, like any game ([wallet.md](wallet.md)). The bet's `amount` is the round's cost: the play amount for a base round, 3.31 times it for Starfall, 100 times it for Call the Eclipse and Bright Eclipse, 284.7 times it for Total Eclipse. Each mode is offered only at play amounts where its cost is a whole number of minor units (Starfall at multiples of 100, Total Eclipse at multiples of 10), so its return holds at every play amount (spec: section Games). Your stake limits for the currency apply to the cost. The win's `amount` is the payout; 0 closes a losing round. Nothing carries from one round to the next.

## Play amounts
The game offers your minimum stake for the currency, then steps of 1, 2 and 5 up to your maximum stake (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set stake limits per currency.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)); `game_url` serves the game, which talks only to Polarkast. For play money in your lobby, launch with `"mode": "fun"` (launch.md, Fun mode). `POST /v1/round` describes each round in `starbind`: mode, play amount, cost and win split ([rounds.md](rounds.md)).

## Check
In the sandbox, launch it for your test player, open `game_url` in a browser and play a base round, a Starfall round and a bought Eclipse: each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `starbind.cost` is the amount your wallet was debited.
