# POLARKAST

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `polarkast`.

## The game
A 6 by 6 slot that wins in clusters: four or more of one symbol joined side to side pay, clear, and new symbols drop in, as long as something wins.

A lens of ice stands on the rim of the board, which has 24 places, six on each side. It lights the row or column it stands at, the first at x2. In a normal spin it rolls one place on after every winning step, clockwise, and lights the next line, one number higher. A lit line keeps its number until the lens lights it again from the other side. A cell is worth its row's number times its column's, and a cluster wins its pay times its best cell. The Paw is wild for every paying symbol, and rolls the lens one more place when it lands, win or no win.

Three or more Suns in one spin start the bonus, the Long Day: its own number of spins, without Suns, in which the light stays on from spin to spin. There the lens waits until a spin is over, then rolls one place if the spin won, however many steps it took, and one more for every Paw that landed in it. Each time it comes round a corner of the board, at the 7th, 13th and 19th place, the Long Day gets 3 more spins (spec: `LensDayStart.corner`), on its last spin too. All 24 places lit in it is Midnight Sun, the top prize: the round wins the game's `cap` and ends with that spin. One round never wins more than `cap` in total. The light of a normal spin is not carried into the Long Day.

The player picks one of five modes:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Spin | One spin, and the Long Day when the Suns start it. |
| `ante` | Extra coffee | The same at a higher price, with its own draws. |
| `bonus` | The Long Day | The Long Day at once. |
| `early` | Early shift | The Long Day at once, with fewer spins and more places already lit. |
| `double` | Double shift | The same, with the most places already lit. |

The spins and the lit places of each start are in the display model (spec: `LensGame.day`). A bought round opens on a trigger board, which pays nothing. `GET /v1/games` has each mode's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the round's cost: the play amount for a base round, and the play amount times the mode's price for the others (spec: `LensGame.costs`). Each of those is offered only at play amounts where its cost is a whole number of minor units, so the debit is never rounded (spec: section Games); POLARKAST's prices are whole multiples of the play amount, so the cost is whole at every play amount. Your `stake_limits` apply to the cost, so a large play amount may offer only the cheaper modes. The `amount` of the `/wallet/win` is what the round won, rounded down to a whole minor unit; 0 closes a round that won nothing, and every tumble and the whole of the Long Day are in that one win. Every round stands alone: neither the lens nor its light is kept for the player.

A play amount that could win more than a wallet call can carry is `INVALID_REQUEST` before your wallet is called (spec: section Games). Free rounds play `base` only, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Play amounts
The game offers the minimum of your `stake_limits`, then steps of 1, 2 and 5 up to their maximum (spec: `GameOpenResponse.bets`). Ask your Polarkast contact to set them.

## Launch and rounds
Launch it like any game ([launch.md](launch.md)). For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game. `POST /v1/round` describes each round in `lens`: mode, play amount, cost and the win split between the normal spin and the Long Day ([rounds.md](rounds.md)); the round's page lists its key moments.

## Check
The sandbox has the game once `GET /v1/games` there lists `polarkast` ([catalog.md](catalog.md)). Then launch it for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the play amounts (`bets`) and the prices (`game.costs`). Play a `base`, an `ante` and a `bonus` round, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"b1","bet":<bet>,"mode":"bonus"}'
# -> {"round_id":"...","mode":"bonus","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. Look each one up with `POST /v1/round`: its `lens.cost` is the amount your wallet was debited, and the two parts of `lens.win_x100` add up to `script.win`.
