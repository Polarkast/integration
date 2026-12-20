# Showstopper

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `showstopper`.

## The game
A 1970s stunt arena at dusk: Vera Valiant, a legendary stuntwoman, and a row of parked vehicles on a board of 6 reels by 5 rows. A symbol on reel 1 and on the reels beside it, in a row from the left, wins by ways: its count on each of those reels multiplied, for runs of 3 to 6 reels.

A launch ramp lands only on reel 1, a landing ramp only on reels 3 to 6. A row with a launch ramp on reel 1 is a jump: Vera jumps to the farthest landing ramp in that row and clears every symbol between them. The jump wins the sum of what each cleared symbol is worth (spec: `JumpGame.jump`) times a length bonus that grows with the reels it spans (spec: `JumpGame.length`).

A jump that lands on reel 6, the full width, starts the Show: free spins in which reel 1 is Vera's launch tower, a few storeys tall. Each free spin she jumps from the tower to the farthest landing ramp in the tower's storeys and clears every symbol between, times the Roar. After every landed jump the tower rises one storey, up to five. A jump to reel 6 adds spins, and from a tall enough tower it is a Full Arena: the Roar doubles for every jump after it (spec: `JumpGame.starts`, `JumpGame.added`, `JumpGame.maxRoar`). One round wins at most 50,000 times the play amount in total, the Hall of Fame, and ends when it gets there.

The player picks one of five modes:

| `mode` | What it plays |
|---|---|
| `base` | One spin, and the Show when a jump lands on reel 6. |
| `ante` | Sell-out Night: the same, with ramps more often. |
| `bonus` | Start the Show: the Show at once. |
| `roar` | Wild Crowd: the Show at once, in which every jump to reel 6 doubles the Roar, whatever the tower's height. |
| `tall` | Tall Tower: the Show at once, from a taller tower. |

Each bought mode opens on a real trigger, a spin with a jump to reel 6, which pays like any spin. Each start's spins, storeys and when the Roar starts doubling are in the display model (spec: `JumpGame.starts`). `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `JumpGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); Showstopper's prices are whole multiples of the play amount, so the cost is whole at every play amount. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your limits: a `tall` round costs 380 times the play amount, so a large play amount may offer only the cheaper modes. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and every ways win, every jump and the whole of the Show are in that one win. Every round stands alone: nothing carries from one to the next, and no tower, storey or Roar is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `jump`: mode, play amount, cost and the win split between the normal spin and the Show ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `jump.cost` is the amount your wallet was debited, and the two parts of `jump.win_x100` add up to `script.win`.
