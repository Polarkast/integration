# Game assets

Implements: [openapi.yaml](openapi.yaml), `GET /v1/games/{game_id}/assets` and the schemas `GameAssets` and `GameMedia`. The studio base URL (`POLARKAST_STUDIO_URL`), `X-Operator-Id` (`POLARKAST_OPERATOR_ID`) and the shared secret (`POLARKAST_SHARED_SECRET`) come from the client area ([sandbox.md](sandbox.md)). If you were not given them, take all three as configuration, do not guess values, and report the missing values to a human.

## What it returns
A game's assets package: what you need to build the experience around the game in your casino, in the game's own look. A game page, a lobby tile, a banner, a promotion.
- Words: `name`, `tagline` (one sentence), `description` (one paragraph), `features` (name and text of each), plain English text.
- `colors`: the game's `background` and `accent`, `#rrggbb`.
- `media`: images and film clips, each with an absolute `url`, its MIME `type`, `width` and `height` in pixels and `alt` text. `role` says what each is for: `thumbnail`, `logo`, `key_art`, `background`, `character`, `symbol`, `title`, `loop` (a clip that loops, for a backdrop) or `moment` (a clip of a big moment, played once). `name` names the character, symbol or feature shown. Skip a role you do not know.

Figures (RTP, stakes, top prize) are not in it: take them from the catalog ([catalog.md](catalog.md)).

## Call it
It is a GET, signed like the catalog ([signing.md](signing.md)): the body is empty, so sign the `X-Timestamp` value followed by `.`. Take `game_id` from `GET /v1/games`. Every listed game has a package, enabled for you or not; the test game `stub` has none (`NOT_AVAILABLE`), and an unknown `game_id` is `INVALID_REQUEST` ([errors.md](errors.md)).

## How often
With the catalog, about once a day. A file's URL is named by its content and never changes what it serves, so cache files for good or copy them to your own storage; new art arrives as new URLs.

## Using it
- Orientation: compare `width` and `height`. Pick the first entry of a role whose shape fits the slot, for example a landscape `key_art` for a desktop hero and a portrait one for mobile.
- Put `alt` on every image you show, and give a clip's `alt` to its player as a label.
- An image's words are in its `alt`: art whose `alt` names the game already shows its name, so don't lay the `logo` over it.
- Play `loop` clips muted, looping and inline (`<video muted loop playsinline autoplay>`), with an image of the same scene as the poster.
- The words and art present the game; keep the game's name as written.

## Check
With placeholders for your values:

```sh
TS=$(date +%s)
SIG=$(printf '%s.' "$TS" | openssl dgst -sha256 -hmac "$POLARKAST_SHARED_SECRET" -hex | awk '{print $NF}')
curl -s "$POLARKAST_STUDIO_URL/v1/games/four-star-dragons/assets" -H "X-Operator-Id: $POLARKAST_OPERATOR_ID" -H "X-Timestamp: $TS" -H "X-Signature: $SIG"
```

Done when the status is 200, `media` has a `logo` and opening its `url` shows the 4 Star Dragons logo.
