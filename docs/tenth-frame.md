# Tenth Frame

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `tenth-frame`.

## The game
A bowling-scored 5-reel by 4-row, 20-line slot in a classic mid-century bowling alley. Five low symbols and four high symbols pay left-to-right from the first reel for three, four or five of a kind; `wild` (id 9) and `gold_pin` (id 10, at most one per reel) substitute for paying symbols and pay `wildPays` on pure wild runs from reel 1 when higher than the paying-symbol run (paying-symbol run wins on a tie). `league` (id 11) is a non-wild scatter that never overwrites a Gold Pin and ends line runs.

Gold Pins on a spin mark the roll: 0 or 1 is an Open, 2 is a Spare (0.5x floor), and 3 to 5 is a Strike (1.0x floor). In the base game, a Spare plays 1 carry spin and a Strike plays 2 carry spins (with Gold Pins acting as wilds only, never chaining further carries): each carry spin adds its line win directly and copies it back into the Spare or Strike box, clamped to `cap`. On `base` and `hotlane`, 3, 4 or 5 `league` scatters open the Standard 10-Frame League Game with 0, 1 or 2 pre-marked Strikes.

In the 10-Frame League Game, each consecutive Strike climbs the active multiplier ladder (Standard: `1, 2, 3, 5, 8, 12, 18, 25, 40, 60`; Pro Lane: `1, 2, 4, 8, 15, 25, 40, 60, 80, 100`) and opens 2 pending carries; a Spare resets the streak, takes the 0.5x floor and opens 1 pending carry; an Open resets the streak and takes its raw line win. Each frame credits its own score and carries it back into every earlier open Spare or Strike frame. Rolling all 10 frames as Strikes is a Perfect 300: the round awards the rest of `cap` (25,000 times the play amount) immediately with no fill rolls. Otherwise, a Frame 10 Spare plays 1 fill roll and a Frame 10 Strike plays 2 fill rolls that carry into open Frame 9 and Frame 10 boxes without opening Frame 11. One round wins at most 25,000 times the play amount in total, and ends when it gets there.

The player picks one of seven modes:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Roll | One roll, with Spare/Strike carry rolls and the Standard 10-Frame League Game on 3+ scatters. |
| `hotlane` | Hot Lane | The same, with boosted Gold Pin and League Scatter chances. |
| `strikeroll` | Strike Roll | Guaranteed Strike (3+ Gold Pins) and 2 carry spins, with no scatters. |
| `bonus` | League Game | Standard 10-Frame League Game at once, from Frame 1 (0 pre-marked Strikes). |
| `prolane` | Pro Lane | Pro Lane 10-Frame League Game at once, from Frame 1 (sharper ladder, 0 pre-marked Strikes). |
| `turkey` | Opening Turkey | Standard 10-Frame League Game at once, with Frames 1 to 3 pre-marked as Strikes. |
| `frontfour` | Front Four | Standard 10-Frame League Game at once, with Frames 1 to 4 pre-marked as Strikes. |

`GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `FramesGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); another play amount in that mode is `INVALID_REQUEST`. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit (`floor(bet * script.total / 100)`); 0 closes a round that won nothing, and every carry spin, League Game frame, fill roll and Perfect 300 award is in that one win. Every round stands alone: nothing carries from one to the next, and no Gold Pin, mark, carry or frame is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). `game_url` opens the game's page, which plays every round on the game server. For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `frames`: mode, play amount, cost and the win split between the base trigger spin, base carry spins, the 10-Frame League Game and the Perfect 300 award ([rounds.md](rounds.md)).

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, a `hotlane`, a `strikeroll` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"tf1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `frames.cost` is the amount your wallet was debited, and the four parts of `frames.win_x100` add up to `script.total`.
