# AGENTS.md — Installing mcp-cek-resi

Instructions for AI agents setting up **mcp-cek-resi**, an MCP server that
tracks Indonesian shipments across 29 couriers. Follow this file to install,
verify, and use the server correctly.

## Preferred setup: public endpoint (no install)

Connect the MCP client to the hosted Streamable HTTP endpoint:

```text
https://mcp-cek-resi.adityaarta085.workers.dev/mcp
```

Generic remote MCP client configuration:

```json
{
  "mcpServers": {
    "cek-resi": {
      "url": "https://mcp-cek-resi.adityaarta085.workers.dev/mcp",
      "headers": { "x-apipedia-token": "apk_your-token" }
    }
  }
}
```

Adapt the shape to the client in use (`url` + `headers` for remote servers;
some clients call it `serverUrl` or nest headers differently). Keep the
server name `cek-resi` unless the user asks otherwise.

## API key (bring your own)

Live tracking runs on the user's own provider key, sent per request in a
header and never stored by the endpoint:

| Header | Provider | How to get a key |
| --- | --- | --- |
| `x-apipedia-token` | APIPedia (recommended, free) | Register at https://console.apipedia.id, create a token in the **Token API** menu. Free plan: 500 requests/day. |
| `x-binderbyte-api-key` | BinderByte | Register at https://binderbyte.com and copy the API key from the dashboard. |

Rules for agents:

- Ask the user for their key only through the client's configuration or a
  secure entry flow. Never ask them to paste it into chat.
- Never log, echo, commit, or share the key.
- Without a key the endpoint answers with clearly labelled demo data. Tell
  the user a free key is needed for live tracking; do not present demo data
  as a real shipment status.

## Alternative: local stdio server

Requires Node.js 18+.

```bash
git clone https://github.com/adityaaputraa/mcp-cek-resi.git
cd mcp-cek-resi
npm install
npm run build
```

```json
{
  "mcpServers": {
    "cek-resi": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-cek-resi/dist/index.js"],
      "env": { "APIPEDIA_TOKEN": "apk_your-token" }
    }
  }
}
```

`BINDERBYTE_API_KEY` is accepted in place of `APIPEDIA_TOKEN`.

## Tools

| Tool | Parameters | Notes |
| --- | --- | --- |
| `track_package` | `courier` (string, required), `awb` (string, required), `phone_last5` (string, optional), `transaction_date` (string `YYYY-MM-DD`, optional) | Returns status, service, sender/receiver, origin/destination, and full checkpoint history. |
| `list_couriers` | none | All 29 couriers with codes, aliases, and provider coverage. |
| `detect_courier` | `awb` (string, required) | Likely courier for an unknown tracking number, with a confidence level. |

Courier codes include `jne`, `jnt`, `jnt_cargo`, `sicepat`, `spx`,
`anteraja`, `pos`, `tiki`, `ninja`, `lion`, `ide`, `wahana`, `sap`,
`paxel`, and cargo services. Common aliases (`j&t`, `shopee`, `idexpress`)
resolve automatically.

## Usage rules

1. **Unknown courier?** Call `detect_courier` first, then `track_package`
   with the suggested code. Mention the confidence when it is not high.
2. **JNE requires `phone_last5`** — the last five digits of the recipient's
   (or sender's) phone number. Ask the user for it; do not guess.
   SiCepat needs it too when the shipment is phone-locked.
3. **Laris Cargo requires `transaction_date`** in `YYYY-MM-DD` format.
4. **Report only what the tool returns.** Never invent a status, location,
   date, or delivery estimate. If the tool errors, relay the error plainly
   and suggest checking the tracking number and courier.
5. **Protect personal data.** Tracking results can include names and phone
   digits. Show them only to the user who asked, and do not store them.

Example calls:

```json
{ "name": "detect_courier", "arguments": { "awb": "JP1234567890" } }
{ "name": "track_package", "arguments": { "courier": "jnt", "awb": "JP1234567890" } }
{ "name": "track_package", "arguments": { "courier": "jne", "awb": "8825112045716759", "phone_last5": "12345" } }
{ "name": "list_couriers", "arguments": {} }
```

## Verify the installation

After configuring the client:

1. Confirm the client connects and `initialize` succeeds
   (server name `mcp-cek-resi`).
2. Confirm `tools/list` returns exactly `track_package`, `list_couriers`,
   and `detect_courier`.
3. Call `list_couriers` once — it needs no key and should return 29
   couriers.
4. Optionally check `GET https://mcp-cek-resi.adityaarta085.workers.dev/health`
   returns `{"status":"ok",...}`.

If verification fails, check the endpoint URL, that the transport is
Streamable HTTP, and that the API key header name matches the table above.
