# Sign War

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `sign-war`.

## The game
One block of old neon signs long after closing time, seen from across the wet road. 5 reels by 5 rows, 20 lines from the first reel, and eight signs that all win the same: 0.5, 2.5 or 5 times the play amount for three, four or five of a kind on a line. Nothing is wild and nothing scatters.

Before every spin the game calls two of the eight signs, one against the other, and they are counted as they land. A lead of three or more is a takeover: every space of the sign with fewer turns into the other, and the lines are counted again. Both counts are won. On some spins the first of the two surges and lands about twice as often. A lead of eight or more starts the Blackout, once that spin's wins are counted.

In the Blackout only the sign that won its spin still burns. It holds the sign it beat, and has three fuses. Each match is one spin against a rival sign: a sign it holds lands as itself and then turns into it, and then the two are counted. With more it takes the rival's spaces, counts its lines again and holds that sign; with fewer a fuse blows and the rival comes back; level, the rival comes back and no fuse blows. Rivals land more often the more signs it holds. It ends with the last fuse or after 100 matches, and keeps its wins, or when all eight signs are held: the whole street, which wins 1,000 times the play amount on top, 2,500 times with only one fuse blown, and 25,000 times with none. One round wins at most 25,000 times the play amount in total, and ends when it gets there.

The player picks one of five modes:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Spin | One spin, and the Blackout when one called sign leads by eight or more. |
| `ante` | Live wire | The same, with a surge more often. |
| `bonus` | Cut the power | The Blackout at once, with two signs held and three fuses. |
| `fuses` | Full fuse box | The Blackout at once, with two signs held and five fuses. |
| `half` | Half the street | The Blackout at once, with four signs held and eight fuses. |

The names in the second column are working names. `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `RivalsGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); another play amount in that mode is `INVALID_REQUEST`. Your `stake_limits` apply to the cost, so the game offers each mode only at play amounts whose cost is within your maximum. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and the whole of the Blackout, the whole street included, is in that one win. Every round stands alone: nothing carries from one to the next, and no sign, fuse or surge is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). The page that `game_url` opens comes with the game's client, which is not released yet: until then, play the game over the API as in the check below. For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `rivals`: mode, play amount, cost and the win split between the normal spin, the Blackout's matches and the whole street ([rounds.md](rounds.md)).

## Check
In the sandbox, launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"s1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `rivals.cost` is the amount your wallet was debited, and the three parts of `rivals.win_x100` add up to `script.win`.
