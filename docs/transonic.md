# Transonic

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `transonic`.

## The game
A record flight from a dry lake bed at dawn, on a 6 by 5 board that tumbles. There are no lines: a symbol wins by how many of it stand anywhere on the board. The Mach meter above the board says how many a win needs. Each spin starts at 8; every tumble that pays lowers it by one, to 7 and then to 6, Mach 1, where it stays for the rest of the chain. Burners land carrying a multiplier, stay through the chain, and at its end their sum multiplies what the spin won.

Mach diamonds start the Run, a set of Run spins in which the needle stays where the last paying chain left it; a spin that wins nothing eases it back one notch. In the Run every burner also goes into the tank: wins paid at Mach 1 are multiplied by the whole tank, other wins by their spin's own burners. Diamonds in the Run add spins, twice at most. The sonic boom, 25,000 times the play amount, is the most a round wins: it ends the round when it gets there.

The player picks one of four modes:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Spin | One spin from 8, and the Run when enough Mach diamonds land. |
| `ignition` | Ignition | The same, with its spin starting a notch lower, at 7. |
| `run` | The Run | The Run at once. |
| `mach` | Mach Run | The Run at once, from Mach 1. |

`GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `NeedleGame.costs`: 3x, 100x and 150x). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); Transonic's prices are whole at every play amount. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole of the Run is in that one win. Every round stands alone: nothing carries from one to the next, and no needle, burner, tank or Run is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `needle`: mode, play amount, cost and the win split between the normal spin and the Run ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ignition` and a `run` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"t1","bet":<bet>,"mode":"run"}'
# -> {"round_id":"...","mode":"run","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `needle.cost` is the amount your wallet was debited, and the two parts of `needle.win_x100` add up to `script.win`.
