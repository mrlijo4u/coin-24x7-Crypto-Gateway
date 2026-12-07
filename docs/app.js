function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function copyCode(btn) {
  const code = btn.nextElementSibling.innerText;
  navigator.clipboard.writeText(code);
  const old = btn.innerText;
  btn.innerText = "Copied!";
  setTimeout(() => {
    btn.innerText = old;
  }, 1500);
}

function codeBlock(code) {
  return `
    <div class="code-box">
      <button class="copy-btn" onclick="copyCode(this)">Copy</button>
      <pre>${escapeHtml(code)}</pre>
    </div>
  `;
}

function card(title, content, tag = "") {
  return `
    <div class="doc-card">
      <div class="section-title">
        <h2>${title}</h2>
        ${tag ? `<span class="tag">${tag}</span>` : ""}
      </div>
      ${content}
    </div>
  `;
}

function infoBox(title, content) {
  return `
    <div class="info-box">
      <h4>${title}</h4>
      ${content}
    </div>
  `;
}

function endpointBadge(method, path) {
  const cls = method.toUpperCase() === "POST" ? "http-post" : "http-get";
  return `
    <div class="endpoint-header">
      <span class="http-badge ${cls}">${method}</span>
      <div class="endpoint-path">${path}</div>
    </div>
  `;
}

function flowStep(no, title, text) {
  return `
    <div class="flow-step">
      <div class="step-no">${no}</div>
      <div class="step-content">
        <h4>${title}</h4>
        <p>${text}</p>
      </div>
    </div>
  `;
}

function table(headers, rows) {
  const thead = `
    <tr>
      ${headers.map(h => `<th>${h}</th>`).join("")}
    </tr>
  `;

  const tbody = rows.map(row => `
    <tr>
      ${row.map(cell => `<td>${cell}</td>`).join("")}
    </tr>
  `).join("");

  return `
    <table class="kv-table">
      <thead>${thead}</thead>
      <tbody>${tbody}</tbody>
    </table>
  `;
}

function setHeader(title, desc) {
  document.getElementById("pageTitle").innerText = title;
  document.getElementById("pageDesc").innerText = desc;
}

function setActiveNav(el, page) {
  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.remove("active");
  });

  if (el) {
    el.classList.add("active");
  } else {
    const target = document.querySelector(`.nav-link[data-page="${page}"]`);
    if (target) target.classList.add("active");
  }
}

function loadPage(page, el = null) {
  setActiveNav(el, page);

  let html = "";

  if (page === "intro") {
    setHeader("Introduction", "Overview of coin24x7 USDT BEP20 gateway integration");

    html = `
      <div class="page-grid">

        ${card("Overview", `
          <p>
            coin24x7 is a USDT BEP20 payment gateway for websites and apps.
            It supports deposit address generation, payment tracking, withdrawal record creation,
            webhook notifications, and secure request signing.
          </p>

          <div class="info-grid">
            ${infoBox("Base URL", `<code>https://coin24x7.com/api/v1/</code>`)}
            ${infoBox("Network", `<p>USDT on BEP20 only</p>`)}
            ${infoBox("Integration", `<p>Server-to-server API with signed requests</p>`)}
            ${infoBox("Languages", `<p>PHP, Node.js, Python, Java, Go, and more</p>`)}
          </div>
        `, "Gateway v1")}

        ${card("Gateway Flow", `
          <div class="flow-steps">
            ${flowStep("1", "Create deposit address", "Client requests a deposit address for receiving USDT BEP20 payments.")}
            ${flowStep("2", "Customer sends payment", "User sends USDT to the provided address on the BEP20 network.")}
            ${flowStep("3", "Blockchain confirmation", "Gateway detects and confirms the transaction after validation.")}
            ${flowStep("4", "Webhook sent", "Deposit callbacks use deposit.detected/status detected after the confirmation gate; withdrawal callbacks use withdraw.completed/status completed after payout confirmation.")}
            ${flowStep("5", "Withdraw requests", "Clients create withdrawal records which are processed by the gateway. The withdrawal report returns the gateway's recorded status.")}
          </div>
        `)}

        ${card("Integration Flow", `
          <div class="notice">
            Use your backend to call the gateway and update your own application records:
            <br><br>
            <strong>Deposit:</strong> create an address, check payment status, and process the signed <code>deposit.detected</code> webhook idempotently.
            <br>
            <strong>Withdrawal:</strong> submit the request, save its <code>withdraw_id</code>, then use the report API or signed <code>withdraw.completed</code> webhook to update status.
          </div>
          <div style="height:16px"></div>
          <a class="primary-btn" href="javascript:void(0)" onclick="loadPage('examples', document.querySelector('[data-page=examples]'))">View code examples</a>
        `)}

      </div>
    `;
  }

  if (page === "auth") {
    setHeader("Authentication", "Secure every API request with API key and HMAC signature");

    html = `
      <div class="page-grid">

        ${card("Required Headers", `
          <p>All protected requests must include these headers.</p>
          ${codeBlock(`X-API-KEY: your_key
X-SIGNATURE: HMAC_SHA256(body, secret)
Content-Type: application/json`)}
        `, "Security")}

        ${card("Signature Logic", `
          <p>
            Signature must be generated using the raw JSON request body and your API secret.
            The server compares your signature before accepting the request.
          </p>
          ${codeBlock(`Signature = HMAC_SHA256(request_body, API_SECRET)

Example request body:
{"address":"0x123","amount":10}`)}
        `)}

        ${card("Example Signature Code", `
          <div class="split-grid">
            <div>
              <h3>JavaScript</h3>
              ${codeBlock(`const crypto = require("crypto");

const body = JSON.stringify({
  address: "0x123",
  amount: 10
});

const signature = crypto
  .createHmac("sha256", API_SECRET)
  .update(body)
  .digest("hex");

console.log(signature);`)}
            </div>

            <div>
              <h3>PHP</h3>
              ${codeBlock(`$body = json_encode([
  "address" => "0x123",
  "amount" => 10
]);

$signature = hash_hmac("sha256", $body, $apiSecret);
echo $signature;`)}
            </div>
          </div>
        `)}

      </div>
    `;
  }

  if (page === "wallet") {
    setHeader("Wallet System", "Understand the wallet roles used by the gateway");

    html = `
      <div class="page-grid">
        ${card("Wallet Architecture", `
          <p>coin24x7 uses separate wallet roles for safer accounting and cleaner fund movement.</p>
          <div class="info-grid">
            ${infoBox("Main Wallet", `<p>Platform-managed collection wallet.</p>`)}
            ${infoBox("Withdraw Wallet", `<p>Used by the gateway payout process.</p>`)}
          </div>
        `, "Operations")}
      </div>
    `;
  }

  if (page === "status") {
    setHeader("Status Codes", "Meaning of payment and withdrawal states");

    html = `
      <div class="page-grid">

        ${card("Payment Status", `
          ${table(
            ["Status", "Meaning"],
            [
              ["pending", "Waiting for blockchain confirmation"],
              ["confirmed", "Transaction confirmed and credited"],
              ["failed", "Invalid transaction, wrong network, or rejected"],
              ["expired", "Payment window ended before valid payment"]
            ]
          )}
        `)}

        ${card("Withdrawal Status", `
          ${table(
            ["Status", "Meaning"],
            [
              ["pending", "Withdrawal record created"],
              ["processing", "Payout is being sent"],
              ["confirmed", "Withdrawal completed successfully and broadcast to the network"],
              ["rejected", "Rejected due to balance, address, or admin action"]
            ]
          )}
        `)}

      </div>
    `;
  }

  if (page === "errors") {
    setHeader("Errors", "Common API errors and response format");

    html = `
      <div class="page-grid">
        ${card("Standard Error Response", `
          ${codeBlock(`{
  "status": "error",
  "message": "Invalid signature"
}`)}
        `, "Responses")}
      </div>
    `;
  }

  if (page === "create") {
    setHeader("Create Address", "Create or return active deposit address for a client");

    html = `
      <div class="page-grid">
        ${card("Endpoint", `
          ${endpointBadge("POST", "/create-address")}
          <p>Creates or returns the active deposit wallet for the authenticated client.</p>
        `, "Endpoint")}
        ${card("Request Body", `${codeBlock(`{}`)}`)}
        ${card("Success Response", `
          ${codeBlock(`{
  "status": "success",
  "address": "0xDepositWalletAddress",
  "reused": true
}`)}
        `)}
      </div>
    `;
  }

  if (page === "check") {
    setHeader("Check Payment", "Fetch payment history for a deposit address");

    html = `
      <div class="page-grid">
        ${card("Endpoint", `
          ${endpointBadge("GET", "/check-payment?address=0x123")}
          <p>Returns payment history for a deposit address belonging to the authenticated client.</p>
        `, "Endpoint")}
        ${card("Success Response", `
          ${codeBlock(`{
  "status": "success",
  "address": "0x123",
  "count": 1,
  "data": [
    {
      "txhash": "0xabc",
      "amount": "1.00000000",
      "fee": "<gateway-provided>",
      "net": "<gateway-provided>",
      "status": "confirmed",
      "created_at": "2026-04-11 09:47:17"
    }
  ]
}`)}
        `)}
      </div>
    `;
  }

  if (page === "withdraw") {
    setHeader("Withdraw", "Submit a withdrawal request from your server");

    html = `
      <div class="page-grid">
        ${card("Endpoint", `
          ${endpointBadge("POST", "/withdraw")}
          <p>Creates a withdrawal request record.</p>
        `, "Endpoint")}
        ${card("Request Body", `${codeBlock(`{
  "address": "0xUserWallet",
  "amount": 10
}`)}`)}
        ${card("Response", `
          ${codeBlock(`{
  "status": "success",
  "message": "Withdrawal request created",
  "withdraw_id": 12,
  "send_amount": "<gateway-provided>",
  "fee": "<gateway-provided>",
  "total_debit": "<gateway-provided>",
  "transaction_status": "pending"
}`)}
        `)}
      </div>
    `;
  }

  if (page === "withdraw-report") {
    setHeader("Withdraw Report", "Fetch withdrawal history for a wallet address");

    html = `
      <div class="page-grid">

        ${card("Endpoint", `
          ${endpointBadge("GET", "/api/v1/withdraw-report.php?address=0x123")}
          <p>Returns withdrawal history for a wallet address belonging to the authenticated client.</p>
        `, "Endpoint")}

        ${card("Signature Note", `
          <div class="notice">
            For this GET request, generate the signature using the query string.<br><br>
            Example query string:<br>
            <code>address=0x123</code><br><br>
            Signature = HMAC_SHA256(query_string, API_SECRET)
          </div>
        `)}

        ${card("Success Response", `
          ${codeBlock(`{
  "status": "success",
  "address": "0x123",
  "count": 2,
  "summary": {
    "total_amount": "110.00000000",
    "total_fee": "<gateway-provided>",
    "total_debit": "<gateway-provided>"
  },
  "data": [
    {
      "id": 12,
      "amount": "50.00000000",
      "fee": "<gateway-provided>",
      "total_debit": "<gateway-provided>",
      "status": "confirmed",
      "txhash": "0xabc...",
      "created_at": "2026-04-22 18:30:00"
    }
  ]
}`)}
        `)}

        ${card("Example cURL", `
          ${codeBlock(`curl "https://coin24x7.com/api/v1/withdraw-report.php?address=0x123" \\
-H "X-API-KEY: your_key" \\
-H "X-SIGNATURE: your_signature"`)}
        `)}

        ${card("Sorting", `
          <div class="notice">
            Latest withdrawals are returned first.
          </div>
        `)}

        ${card("Notes", `
          <div class="notice">
            - Returns all withdrawals for the given wallet address<br>
            - Includes summary totals and transaction rows<br>
            - Status <strong>confirmed</strong> means successful blockchain transfer
          </div>
        `)}

      </div>
    `;
  }

  if (page === "examples") {
    setHeader("Code Examples", "Copy a quick start for your backend language");

    html = `
      <div class="page-grid">
        ${card("Before you start", `
          <p>Use these examples only from your server. Set the gateway URL and credentials in your server environment, then use the matching client from the downloadable integration package.</p>
          ${codeBlock(`GATEWAY_BASE_URL=https://coin24x7.com/api/v1
GATEWAY_API_KEY=your_api_key
GATEWAY_API_SECRET=your_api_secret`)}
          <div class="notice warning">Never put the API secret in browser code, a mobile app, or a public repository. Replace sample values with your deployed API URL and keep credentials in your server configuration.</div>
        `, "Server-side only")}

        ${card("PHP", `<p>Load the PHP client and check a saved deposit address.</p>${codeBlock(`$gateway = require '/private/Gateway_Multi_Platform/php/bootstrap.php';
$result = $gateway->checkPayment($savedDepositAddress);`)}`)}
        ${card("Node.js", `<p>For Express, NestJS, or a server route.</p>${codeBlock(`import { GatewayClient } from './gateway-client.mjs';
const gateway = new GatewayClient({
  baseUrl: process.env.GATEWAY_BASE_URL,
  apiKey: process.env.GATEWAY_API_KEY,
  apiSecret: process.env.GATEWAY_API_SECRET,
});
const result = await gateway.checkPayment(savedDepositAddress);`)}`)}
        ${card("Python", `<p>For Django, Flask, FastAPI, or a worker.</p>${codeBlock(`import os
from gateway_client import GatewayClient

gateway = GatewayClient(
    os.environ['GATEWAY_BASE_URL'],
    os.environ['GATEWAY_API_KEY'],
    os.environ['GATEWAY_API_SECRET'],
)
result = gateway.check_payment(saved_deposit_address)`)}`)}
        ${card("Java", `<p>For Spring Boot and other Java backends.</p>${codeBlock(`GatewayClient gateway = new GatewayClient(
    System.getenv("GATEWAY_BASE_URL"),
    System.getenv("GATEWAY_API_KEY"),
    System.getenv("GATEWAY_API_SECRET"));
JsonNode result = gateway.checkPayment(savedDepositAddress);`)}`)}
        ${card("Go", `<p>Call the client from your server handler or worker.</p>${codeBlock(`gatewayClient, err := gateway.New(
    os.Getenv("GATEWAY_BASE_URL"),
    os.Getenv("GATEWAY_API_KEY"),
    os.Getenv("GATEWAY_API_SECRET"),
)
if err != nil { return err }
result, err := gatewayClient.CheckPayment(ctx, savedDepositAddress)
if err != nil { return err }`)}`)}
        ${card("C# / .NET", `<p>For ASP.NET Core and .NET backend services.</p>${codeBlock(`var gateway = new MrCripto.GatewayClient(
    Environment.GetEnvironmentVariable("GATEWAY_BASE_URL"),
    Environment.GetEnvironmentVariable("GATEWAY_API_KEY"),
    Environment.GetEnvironmentVariable("GATEWAY_API_SECRET"));
string json = await gateway.CheckPaymentAsync(savedDepositAddress);`)}`)}

        ${card("Downloads", `
          <p>Get the complete clients, setup notes, and additional examples for seven languages and platforms.</p>
          <div class="download-actions">
            <a class="primary-btn" href="downloads/Gateway_Multi_Platform.zip" download>Download all examples</a>
            <a class="ghost-btn" href="downloads/Gateway_Client_PHP.zip" download>Download PHP client</a>
          </div>
          <p class="download-note">Examples require server-side setup. Follow the README in the package and test with your gateway environment before enabling live actions.</p>
        `, "Copy and adapt")}
      </div>
    `;
  }

  if (page === "webhook") {
    setHeader("Webhooks", "Deposit and withdrawal callback format and signature verification");

    html = `
      <div class="page-grid">
        ${card("Configure callback URLs", `
          <p>Set these HTTPS URLs in the client record. The gateway uses the event-specific URL when present, then falls back to the shared webhook URL.</p>
          <div class="info-grid">
            ${infoBox("Deposit", `<code>api_clients.webhook_deposit</code>`)}
            ${infoBox("Withdrawal", `<code>api_clients.webhook_withdraw</code>`)}
            ${infoBox("Fallback", `<code>api_clients.webhook_url</code>`)}
          </div>
          <div class="notice">Use a final HTTPS URL that responds directly. Webhook POST requests do not follow redirects. Keep the client API secret private.</div>
        `, "Client settings")}

        ${card("Headers and signature", `
          ${table(["Header", "Value"], [
            ["Content-Type", "application/json"],
            ["X-API-KEY", "Client API key; required for delivery"],
            ["X-SIGNATURE", "Lowercase hex HMAC-SHA256 of the exact JSON request body using the client API secret; required for delivery"]
          ])}
          <p>Configure both the client API key and API secret. Verify the signature against the raw request body before parsing or re-encoding JSON. Compare signatures in constant time and reject invalid signatures. The sender waits up to 20 seconds for the callback response.</p>
          ${codeBlock(`const expected = crypto.createHmac("sha256", API_SECRET)
  .update(rawRequestBody)
  .digest("hex");
const received = Buffer.from(receivedSignature || "", "hex");
const expectedBytes = Buffer.from(expected, "hex");
const valid = received.length === expectedBytes.length &&
  crypto.timingSafeEqual(received, expectedBytes);`)}
        `, "HMAC-SHA256")}

        ${card("Deposit webhook", `
          <p>The listener emits this after the transaction passes its block-confirmation gate (default: 3 confirmations). The current payload uses <code>deposit.detected</code> and status <code>detected</code>; these are the exact event values clients receive.</p>
          ${codeBlock(`{
  "event_id": "deposit:123:0x...",
  "event": "deposit.detected",
  "txhash": "0x...",
  "from": "0x...",
  "to": "0x...",
  "amount": "25.000000000000000000",
  "currency": "USDT",
  "network": "BEP20",
  "client_id": 123,
  "wallet_id": 123,
  "transaction_id": 456,
  "wallet_address": "0x...",
  "status": "detected",
  "block_number": 123456789,
  "timestamp": "2026-10-04T15:00:00.000Z"
}`)}
          <p>Use <code>event_id</code> as the idempotency key; the transaction hash is also available. The sender makes up to three attempts for network errors and HTTP 408, 425, 429, or 5xx responses, with 1- and 2-second delays. Other 3xx/4xx responses are not retried. The final delivery result is stored in the gateway transactions table; no background retry queue is used.</p>
        `, "deposit.detected")}

        ${card("Withdrawal webhook", `
          <p>The sender emits this after payout processing is confirmed. The current payload uses event and status <code>withdraw.completed</code> / <code>completed</code>.</p>
          ${codeBlock(`{
  "event_id": "withdraw:123:789",
  "event": "withdraw.completed",
  "withdraw_id": 789,
  "client_id": 123,
  "from_wallet": "0x...",
  "address": "0x...",
  "txhash": "0x...",
  "fee_txhash": "0x...",
  "gas_txhash": null,
  "amount": "25.00000000",
  "fee": "<gateway-provided>",
  "total_debit": "<gateway-provided>",
  "currency": "USDT",
  "network": "BEP20",
  "status": "completed",
  "timestamp": "2026-10-04T15:00:00.000Z"
}`)}
          <p>Use <code>event_id</code> as the idempotency key; <code>withdraw_id</code> is the gateway withdrawal record ID. The sender makes up to three attempts for network errors and HTTP 408, 425, 429, or 5xx responses, with 1- and 2-second delays. Other 3xx/4xx responses are not retried. Final failures are written to the worker log and trigger a Telegram alert; no background retry queue is used.</p>
        `, "withdraw.completed")}

        ${card("Client handling", `
          <ol>
            <li>Read the raw request body and verify <code>X-SIGNATURE</code>.</li>
            <li>Check that the event belongs to your API key and process it idempotently.</li>
            <li>Return HTTP <code>200</code> or another <code>2xx</code> response promptly after accepting it.</li>
            <li>For ambiguous or missed events, reconcile using the authenticated payment or withdrawal report API.</li>
          </ol>
          <div class="notice warning">The senders retry transient failures up to three times, but do not queue a later retry after all attempts fail. Configure callback URLs and credentials before processing events.</div>
        `, "Receiver checklist")}

        ${card("Download client examples", `
          <p>Download integration examples to adapt for your server.</p>
          <div class="download-actions">
            <a class="primary-btn" href="downloads/Gateway_Client_PHP.zip" download>Download PHP Client</a>
            <a class="ghost-btn" href="downloads/Gateway_Multi_Platform.zip" download>Download Multi-Platform Examples</a>
          </div>
          <p class="download-note">The multi-platform package includes PHP, Node.js, Python, Go, Java, C#/.NET, Ruby, Classic ASP bridge examples, and a Postman collection.</p>
        `, "Examples")}
      </div>
    `;
  }

  document.getElementById("content").innerHTML = html;
}

function toggleTheme() {
  document.body.classList.toggle("light-mode");
  localStorage.setItem(
    "coin24x7-theme",
    document.body.classList.contains("light-mode") ? "light" : "dark"
  );
}

(function initTheme() {
  const saved = localStorage.getItem("coin24x7-theme");
  if (saved === "light") {
    document.body.classList.add("light-mode");
  }
})();

loadPage("intro");