<div align="center">

# mcp-cek-resi

**Track Indonesian shipments from inside your AI conversation.**

An MCP server for 29 Indonesian couriers — ask your AI agent where a package
is, and get the full journey back. No courier websites, no copy-pasting
tracking numbers.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP%20%2B%20stdio-6f42c1.svg)](#quick-start)
[![Couriers](https://img.shields.io/badge/couriers-29-orange.svg)](#supported-couriers)
[![Endpoint](https://img.shields.io/badge/endpoint-live-brightgreen.svg)](https://mcp-cek-resi.adityaarta085.workers.dev/health)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-339933.svg)](#run-locally)

**English** · [Bahasa Indonesia](README.id.md)

</div>

---

## Why mcp-cek-resi

| | |
| --- | --- |
| **29 couriers** | JNE, J&T, SiCepat, SPX, AnterAja, POS, TIKI, Ninja, Lion Parcel, ID Express, cargo services, and more |
| **Zero install** | A public endpoint is live — connect any remote MCP client in one config block |
| **Full history** | Current status, service, sender and receiver, origin and destination, every checkpoint |
| **Courier-aware** | JNE phone verification, SiCepat phone-locked shipments, and Laris Cargo dates handled for you |
| **Your key, your quota** | Live tracking runs on your own free provider key, sent per request and never stored |

## Quick start

Point any remote MCP client (Streamable HTTP) at the public endpoint:

```text
https://mcp-cek-resi.adityaarta085.workers.dev/mcp
```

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

Then just ask:

> Track my J&T shipment JP1234567890 — where is it now?

> This tracking number just arrived, which courier is it?

> Track JNE 8825112045716759, last five phone digits 12345.

### Get a free API key

Live tracking uses your own provider key. The fastest free option is
**APIPedia**: register at [console.apipedia.id](https://console.apipedia.id),
create a token in the **Token API** menu, and send it in the
`x-apipedia-token` header. The free plan includes 500 requests per day.

[BinderByte](https://binderbyte.com/docs/resi) works too — send its key in
the `x-binderbyte-api-key` header instead. Keys travel per request and are
never stored by the endpoint.

## Tools

| Tool | What it does | Key parameters |
| --- | --- | --- |
| `track_package` | Track a shipment and return its status and full checkpoint history | `courier`, `awb`, optional `phone_last5` (required for JNE), `transaction_date` (Laris Cargo) |
| `list_couriers` | List every supported courier with codes, aliases, and provider coverage | — |
| `detect_courier` | Identify the likely courier from a tracking-number pattern, with confidence | `awb` |

## Supported couriers

| | | |
| --- | --- | --- |
| JNE | J&T Express | J&T Cargo |
| SiCepat Ekspres | SPX (Shopee Express) | AnterAja |
| POS Indonesia | TIKI | Ninja Xpress |
| Lion Parcel | ID Express | Wahana Express |
| SAP Express | Paxel | RPX |
| JET Express | REX Express | PCP Express |
| First Logistics | KGX Express | JX Express |
| LEX | Indah Cargo | Dakota Cargo |
| Ant Cargo | Next Logistics | GTL |
| Kurir Tokopedia | Laris Cargo | |

Aliases are accepted too — `j&t`, `shopee`, and `idexpress` all resolve to
the right courier. Call `list_couriers` for the machine-readable catalogue.

## Run locally

Prefer stdio? Run the same server on your own machine with Node.js 18+:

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

Local configuration accepts `APIPEDIA_TOKEN` or `BINDERBYTE_API_KEY` in the
`env` block (see `.env.example`). Keep your key in your own client
configuration — never commit it to a repository.

## Development

```bash
npm run typecheck    # TypeScript check
npm run build        # compile the stdio server
npm run test:mcp     # end-to-end MCP protocol test
npm run build:worker # bundle the public endpoint
npm run test:http    # test the public endpoint
```

Health check: `GET https://mcp-cek-resi.adityaarta085.workers.dev/health`

## For AI agents

Agent installation guide: [AGENTS.md](AGENTS.md).

## License

[MIT](LICENSE) — free to use, modify, and share.
