---
name: integrate
description: Integrate an operator's casino codebase with the Polarkast seamless-wallet API (five wallet endpoints, signing, idempotency, launch) until the conformance CLI passes. Use when asked to integrate or connect to Polarkast.
---

# Integrate with Polarkast

Read `llms.txt` first, then the pages it lists. The spec `openapi.yaml` is authoritative.

Rules: money is integers in minor units; secrets come from configuration, never code, under the names `POLARKAST_SHARED_SECRET`, `POLARKAST_OPERATOR_ID` and `POLARKAST_STUDIO_URL` (a person creates the sandbox operator in the client area and reads out the secret once); stop and ask a human for production credentials, compliance approval, commercial terms and go-live.

## Procedure
1. Find where the codebase keeps players, balances, currency and sessions.
2. Add `POST /wallet/authenticate`, `/wallet/balance`, `/wallet/bet`, `/wallet/win`, `/wallet/rollback` per `wallet.md` (a win may carry `reward_id`: a free round, see `freebets.md`).
3. Verify `X-Signature` on the raw body of every wallet call before parsing, per `signing.md`.
4. Store every money call by `transaction_id` atomically; replay, mismatch and rollback rules per `idempotency.md`. Use only the error codes of `errors.md`.
5. Add the signed `POST /v1/launch` call per `launch.md`, its `X-Timestamp` signed with the body per `signing.md`, configured from `POLARKAST_STUDIO_URL`, `POLARKAST_OPERATOR_ID` and `POLARKAST_SHARED_SECRET`.
6. Start the wallet, create a conformance test player with at least 1000 minor units, a session token and a token of an expired session (expiry in the past), then run:
   `conformance --wallet-url <url> --session-token <token> --expired-session-token <token>` (secret from `POLARKAST_SHARED_SECRET`)
   Get the binary asset for your platform (`conformance-linux-x86_64`, `conformance-macos-arm64`, `conformance-windows-x86_64.exe`; none for an Intel Mac, build it there) from https://github.com/Polarkast/integration/releases/tag/conformance-latest (fallback: `cargo build --release -p conformance`).
   Fix each printed failure and rerun (see `conformance.md`). SKIP means not verified; go-live needs zero skips.
7. Make the wallet reachable over public HTTPS (locally `cloudflared tunnel --url http://localhost:<port>`; the URL changes every run, so a human must save the new one under Integration in the client area), launch against the sandbox with a different test player than conformance used, and play one round per `sandbox.md`. The wallet balance must change by exactly -bet + payout.
8. Launch `four-star-dragons` and play a base and a bought round per `sandbox.md` step 6 (`four-star-dragons.md`). The wallet balance must change by exactly -cost + payout each time; every base round starts from empty pots (`script.potsBefore` is `[0,0,0,0]`). `stub` stays the forced-outcome test game.
9. Force one rollback per `sandbox.md` step 5 (`force_rollback`): your wallet settles a signed rollback and its balance does not change.
10. Afterwards, where the casino shows games: import the catalog (`catalog.md`) and, for each game page, tile or promotion, the game's assets package (`assets.md`): its words, colours, logos, key art, characters and clips, each image with its `alt` text.

## Check
The `conformance` command exits 0 with every check PASS and none SKIP, and sandbox rounds of `stub` and `four-star-dragons` (`sandbox.md`) settled against your wallet. If it cannot run for lack of credentials or the binary, stop and ask a human.
