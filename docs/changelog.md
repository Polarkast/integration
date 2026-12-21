# Changelog

Every version of the operator API after 1.0.0, newest first, with the date it takes effect. A breaking change is published here 14 days before it takes effect. The spec [openapi.yaml](openapi.yaml) is authoritative.

## 2.1.0 (20 Dec 2026)

Changed: nothing you call or host. Rate limits on rounds played by the Polarkast game client (`/game/round`, which operators never call) now apply in every session.

What to do: nothing.

See: [openapi.yaml](openapi.yaml), section Limits.

## 2.0.0 (20 Dec 2026)

Changed: requests to Polarkast carry `X-Timestamp` and are signed over the timestamp, `.` and the body, within 300 seconds of Polarkast's clock. The old body-only signature is refused. The wallet calls did not change.

What to do: add `X-Timestamp` and sign `<timestamp>.<body>` on every request to Polarkast.

See: [signing.md](signing.md).
