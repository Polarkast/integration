# Signing

Implements: [openapi.yaml](openapi.yaml), section Signing.

Header `X-Signature` = lowercase hex HMAC-SHA256, keyed with the shared secret. What it covers depends on the direction.

## Verify incoming requests (wallet endpoints)
Wallet calls from Polarkast carry no `X-Timestamp`: their signature covers the exact raw request body bytes alone.

1. Read the raw body bytes. Do not parse JSON first. Capture the raw bytes before any body parser touches the request: a JSON parser mounted earlier or globally (for example `express.json()`) consumes the stream and breaks verification. Mount a raw-body reader on the wallet routes first (Express: `express.raw`), or keep the bytes the framework offers (a `verify` hook, the unparsed request body), and parse JSON yourself after the signature passes.
2. Compute HMAC-SHA256 with the secret over those bytes, hex lowercase.
3. Compare to the header in constant time (for example `crypto.timingSafeEqual`, `hmac.compare_digest`).
4. On mismatch or a missing header, return `INVALID_SIGNATURE` (see [errors.md](errors.md)) and do nothing else.

## Sign outgoing requests (launch, round, catalog, assets, rewards)
The spec, section Signing:

> Requests to Polarkast (`/v1/launch`, `/v1/round`, `/v1/games`, `/v1/games/{game_id}/assets`, `/v1/rewards` and `/v1/rewards/cancel`) carry `X-Operator-Id` (issued by Polarkast, so the secret can be found) and `X-Timestamp`: the current Unix time in whole seconds, decimal digits only (for example `1766188800`). `X-Signature` is the HMAC over the `X-Timestamp` value exactly as sent, then the character `.`, then the exact raw bytes of the request body (zero bytes for a `GET`).

1. Serialize the body to a string once.
2. Read the clock once: that value is the `X-Timestamp` header and the start of what you sign.
3. Sign `<timestamp>.<body>`; send that exact body. Do not serialize twice.
4. Add `X-Timestamp`, `X-Signature` and `X-Operator-Id`.

Sign each request as you send it: a retry gets a fresh timestamp and signature. Polarkast refuses a timestamp outside the spec's window, so keep the server clock in step with NTP.

Nothing else is signed: not the path or other headers. Responses are not signed. Load the secret from configuration; never write it in code or logs.

Check: send a body with a wrong signature to any wallet endpoint; the answer must be `INVALID_SIGNATURE`. [conformance.md](conformance.md) tests this. For outgoing requests, the check in [catalog.md](catalog.md) returns 200 only when the timestamp and signature are right.
