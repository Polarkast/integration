# Fairground Gold

Implements: [openapi.yaml](openapi.yaml), sections Games and Fun mode. `game_id`: `fairground-gold`.

## The game
A scratch ticket at a fairground booth. A card has nine fields, 3 by 3, and every field is drawn on its own. Three or more of one prize symbol win; the more alike, the more they win. Three of a badge play a bonus game:

- **The high striker** (three mallets): the puck rises to a multiplier, up to x25, that multiplies the card's three-alike wins plus the striker's own prize.
- **The wheel** (three wheels): twelve fields, ten prizes and two gold fields.
- **The duck pond** (three ducks): twelve ducks, nine prizes and three STOPs, in an order drawn with the card; the ducks before the first STOP win. The player picks ducks on the screen, and the picks change nothing.
- **Tickets** (three tickets): a better ticket.

Tickets climb a ladder: paper, silver and gold. Three tickets, or the wheel's gold field, deal the next ticket up in the same round: it is scratched and played in full, and its wins add to what is already won. Silver pays 5 times paper's prizes and gold 25 times. Only gold has crowns, and on gold the wheel's gold field and three tickets win the big field instead. Three crowns on a gold card win the top prize, 25,000 times the ticket price, and one round wins at most that much in total.

The player picks one of three tickets:

| `mode` | Shown as | What it plays |
|---|---|---|
| `base` | Paper ticket | One ticket from paper, at the ticket price. |
| `silver` | Silver ticket | One ticket from silver, at 6 times the ticket price. |
| `gold` | Gold ticket | One ticket from gold, with crowns from the start, at 140 times the ticket price. |

`GET /v1/games` has each ticket's price (`cost_x100`) and RTP (`rtp`) ([catalog.md](catalog.md)).

## Ticket prices
Fairground Gold has fixed ticket prices. The play amount (`bet`) is the paper ticket's price, and it is one of a price list per currency, never any other amount between your stake limits (spec: section Games). For example:

| Currency | Ticket prices, in minor units |
|---|---|
| `EUR`, `USD`, `GBP` (precision 2) | 100, 200, 500, 1000, 2500, 5000, 10000 |
| `SEK` (precision 2) | 1000, 2000, 5000, 10000, 25000, 50000, 100000 |

A silver or gold ticket costs the price times 6 or 140. Your `stake_limits` apply to that cost, so a session offers only the prices inside them (`/game/open`'s `bets`, the catalog's `bets`), and a silver or gold ticket whose cost is above your maximum is refused. The session's whole list is in `/game/open`'s `game.prices`.

A currency the game has no list for cannot play it: a launch in it is `NOT_AVAILABLE`, and the catalog leaves it out of the game's `stakes`. To play Fairground Gold in another currency, or at other prices, ask your Polarkast contact for a price list; every price is a multiple of 10 minor units.

## What your wallet sees
One `/wallet/bet` and one `/wallet/win` per round, like any game ([wallet.md](wallet.md)); a free round makes only the win. The `amount` of the `/wallet/bet` is the ticket's cost: the price for a paper ticket, the price times the ticket's multiple for the others (spec: `ScratchGame.costs`). The `amount` of the `/wallet/win` is what the round won, `bet * script.win / 100`, always a whole number of minor units; 0 closes a round that won nothing, and every card, bonus game and better ticket of the round is in that one win. Every round stands alone: nothing carries from one to the next, and no card, ticket or tier is kept for the player.

Refused with `INVALID_REQUEST` before your wallet is called: a price that is not on the session's list, a ticket whose cost is outside your stake limits, and a price whose largest win would not fit a wallet call (spec: section Games). Free rounds are paper tickets at a price on the list, and their `/wallet/win` carries the `reward_id` ([freebets.md](freebets.md)).

## Launch and rounds
Launch it like any game ([launch.md](launch.md)), in a currency it has a price list for. `game_url` opens the game's page, which plays every round on the game server. For a session that makes no wallet call, launch with `"mode": "fun"` (launch.md, Fun mode): it plays the same game at the same prices. `POST /v1/round` describes each round in `scratch`: mode, ticket price, cost and the win split between the paper, silver and gold cards and what the cap took off ([rounds.md](rounds.md)).

## Check
In the sandbox, launch it in `EUR` for your test player and open the session with the `t` of `game_url`, as in [sandbox.md](sandbox.md), steps 4 and 5. `/game/open` answers the ticket prices (`bets`, `game.prices`) and the ticket multiples (`game.costs`). Play a `base`, a `silver` and a `gold` round at a price from `bets`, each with a new `request_id`:

```sh
curl -s https://sandbox.polarkast.tech/game/round -H 'Content-Type: application/json' \
  -d '{"game_session_id":"<id>","request_id":"fg1","bet":<price>,"mode":"silver"}'
# -> {"round_id":"...","mode":"silver","bet":...,"cost":...,"payout":...,"balance":...,"script":{...}}
```

Each time your wallet's balance changes by exactly `-cost + payout`. A `bet` that is not in `bets` is `INVALID_REQUEST` and your wallet sees nothing. Look each round up with `POST /v1/round`: its `scratch.cost` is the amount your wallet was debited, and `paper + silver + gold - cut` of `scratch.win_x100` is `script.win`.
