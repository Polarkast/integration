# 4 Star Dragons

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `four-star-dragons`.

## The game
A 5-reel, 3-row, 20-line slot with a hold-and-win feature, the Star Hoard. Coins carry prizes, and four dragons, the spec's pots, each have coins of their own. Six coins of any kind in a spin start the Star Hoard, and so do three coins of one dragon, which also wake it: coins stay and empty cells respin, and an awake dragon joins with its power (a named prize, a multiplier, a collect, or a board opened to 5 by 5). In the Star Hoard one coin of a sleeping dragon wakes it. The player can also buy a round that starts the Star Hoard at once (Wake two). RTP is 96.32% for base rounds and 96.35% for bought rounds; one round pays at most 5,000 times the play amount. The client shows the full rules and the game sheet.

## What your wallet sees
One bet and one win per round, like any game ([wallet.md](wallet.md)). The bet's `amount` is the round's cost: the play amount for a base round, 42.2 times it (rounded up to a whole minor unit) for a bought round. Your stake limits for the currency apply to that amount, so the game offers a bought round only at play amounts whose cost is within your maximum stake. The win's `amount` is the payout; 0 closes a losing round.

The game supports free rounds ([freebets.md](freebets.md)). A player with a reward for it is offered its free rounds when the game opens and plays them before paid play, each a base round at the reward's `bet`; buying a round and changing the play amount wait until they are used. Your wallet sees no bet for a free round, only its win with `reward_id`.

Nothing carries from round to round: every round starts with the four dragons' hoards empty, and Polarkast keeps no state for the player between rounds. (Version 1 kept each player's dragons between rounds; its rounds show where they stood.) From version 3 the `collect` part of a round's win split is always 0: a dragon that wakes collects in the Star Hoard.

## Play amounts
The game offers your minimum stake for the currency, then steps of 1, 2 and 5 up to your maximum stake (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set stake limits per currency.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)); `game_url` serves the game, which talks only to Polarkast. For play money in your lobby, launch with `"mode": "fun"` (launch.md, Fun mode). `POST /v1/round` describes each round in `hold_and_win`: mode, play amount, cost, win split and the dragons at the start (empty) and end of the round ([rounds.md](rounds.md)).

## Check
In the sandbox, launch it for your test player, open `game_url` in a browser and play a base round and a bought round: each time your wallet's balance changes by exactly `-cost + payout`, and every spin starts with the dragons' hoards empty. Create a reward of two free rounds for the game and launch it again: it offers them, and each moves your balance by its win alone. Without a browser: [sandbox.md](sandbox.md), step 6.
