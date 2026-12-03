# Ringshot

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `ringshot`.

## The game
A ball-court slot, 7 columns by 7 rows, that wins in clusters: five or more of one symbol touching side to side pay, clear, and new symbols drop in, as long as something pays. Nothing is wild and nothing scatters.

Sometimes the ball is thrown onto the court. Every winning cluster strikes it: it flies three cells and bounces off the walls, and each cell it passes becomes a multiplier spot that doubles on every further pass. A cluster on spots wins its pay times the sum of the spots under it. Through one of the two stone rings on the side walls, the ball scores a goal and starts The Game: ten spins in which the ball and its spots stay. Each goal there doubles every spot, lights one of four suns and adds two spins; the goal that lights the fourth sun is the Fifth Sun, which doubles every spot again and makes every cell of the court a spot. One round wins at most 25,000 times the play amount in total, and ends when it gets there.

The player picks one of four modes:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Spin | One spin, and The Game when the ball goes through a ring. |
| `ante` | Ball in play | The same, with the ball thrown in on every spin. |
| `bonus` | The Game | The Game at once. |
| `sun` | First Sun | The Game at once, with one sun already lit and a first flight's cells already spots. |

The names in the second column are working names. `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per paid round, like any game ([wallet.md](wallet.md)). The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `CourtGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); another play amount in that mode is `INVALID_REQUEST`. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole of The Game, however many spins it plays, is in that one win. Every round stands alone: nothing carries from one to the next, and no ball, spot or sun is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and a free round makes no `/wallet/bet`: only the `/wallet/win`, which carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). The page that `game_url` opens comes with the game's client, which is not released yet: until then, play the game over the API as in the check below. For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `court`: mode, play amount, cost and the win split between the base spin and The Game ([rounds.md](rounds.md)).

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `sun` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"r1","bet":<bet>,"mode":"sun"}'
# -> {"round_id":"...","mode":"sun","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `court.cost` is the amount your wallet was debited, and the two parts of `court.win_x100` add up to `script.win`.
