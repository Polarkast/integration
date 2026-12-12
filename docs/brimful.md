# Brimful

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `brimful`.

## The game
A private party on the aft deck of a superyacht at night: 7 by 7 cells of luxuries, and above them a champagne tower of seven levels of coupes. Five or more of one item joined side by side win, then clear; what is above falls and new symbols drop in, until nothing wins.

Every item a win clears pours champagne into the top glass, and a full glass overflows into the two below it. Bottles land among the items in six sizes, from a bottle to a nebuchadnezzar: each pours the moment it lands and leaves its cell. Every level of the tower that fills raises the multiplier on every win, and a win's own pour counts before it is paid.

Three or more bottles poured in one spin start Midnight Pour, free spins in which the tower keeps every drop; every level newly filled adds spins. The seventh level filling is the full tower: the round wins the top prize, 50,000 times the play amount, and ends. One round wins at most that in total, and ends when it gets there.

The player picks one of five modes:

| `mode` | What it plays |
|---|---|
| `base` | One spin, and Midnight Pour (10 spins) when three or more bottles pour. |
| `ante` | The same, with bottles more often. |
| `bonus` | Midnight Pour at once, 10 spins, from three bottles: two levels full. |
| `magnum` | Midnight Pour at once, 25 spins, from a bottle, a magnum and a jeroboam: three levels full. |
| `grand` | Midnight Pour at once, 30 spins, from a bottle, a magnum and a salmanazar: four levels full. |

Each bought mode opens on a real trigger, a spin landing its three bottles, which pays nothing. `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `TowerGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); Brimful's prices are whole multiples of the play amount, so every play amount offers every mode. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole of Midnight Pour, the full tower included, is in that one win. Every round stands alone: nothing carries from one to the next, and no drop, glass or bottle is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `tower`: mode, play amount, cost and the win split between the normal spin and Midnight Pour ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `tower.cost` is the amount your wallet was debited, and the two parts of `tower.win_x100` add up to `script.win`.
