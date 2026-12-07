# Coin24x7 API v1 reference

Derived from the supplied gateway documentation; not independently verified against the production backend. Test before enabling live financial operations.

Base URL: https://coin24x7.com/api/v1/
Currency/network: USDT BEP20 only.

## Authentication
Use X-API-KEY and X-SIGNATURE. For POST, sign the exact raw JSON body with HMAC-SHA256 using the API secret, encoded as lowercase hex. For withdraw-report.php, sign the query string. The check-payment GET signing input is not explicitly documented; confirm before integration. Never expose secrets in browser or mobile code.

## Endpoints
- POST /create-address — body {}; creates or returns active deposit address. Response: status, address, reused.
- GET /check-payment?address=0x123 — payment history for authenticated client address. Response: status, address, count, data (txhash, amount, fee, net, status, created_at).
- POST /withdraw — body {"address":"0xUserWallet","amount":10}. Response: status, message, withdraw_id, send_amount, fee, total_debit, transaction_status (pending).
- GET /withdraw-report.php?address=0x123 — sign address=0x123. Response: status, address, count, summary (total_amount, total_fee, total_debit), data (id, amount, fee, total_debit, status, txhash, created_at). Latest first.

## Status
Payment: pending, confirmed, failed, expired.
Withdrawal: pending, processing, confirmed, rejected.
Example error: {"status":"error","message":"Invalid signature"}.

## Webhooks
Deposit: deposit.detected, status detected, default 3 confirmations. Fields: event_id, event, txhash, from, to, amount, currency, network, client_id, wallet_id, transaction_id, wallet_address, status, block_number, timestamp.
Withdrawal: withdraw.completed, status completed. Fields: event_id, event, withdraw_id, client_id, from_wallet, address, txhash, fee_txhash, gas_txhash, amount, fee, total_debit, currency, network, status, timestamp.
Verify X-SIGNATURE against raw body using constant-time comparison and validate X-API-KEY. Deduplicate event_id. Return 2xx promptly. HTTPS endpoints must respond directly without redirects. Timeout 20 seconds; up to three attempts for network errors, HTTP 408, 425, 429 or 5xx, with 1 and 2 second delays. No later background retry queue. Reconcile missed events using authenticated reports.

## Integration examples
Node.js: crypto.createHmac("sha256", secret).update(rawBody).digest("hex")
PHP: hash_hmac("sha256", $body, $apiSecret)
Use server-side environment variables GATEWAY_BASE_URL, GATEWAY_API_KEY, GATEWAY_API_SECRET.
Full documentation and client download links: https://coin24x7.com/docs/
