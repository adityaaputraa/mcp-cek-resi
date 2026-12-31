# mcp-cek-resi

Track packages from dozens of Indonesian couriers through MCP.

`mcp-cek-resi` is a Model Context Protocol (MCP) server that lets AI clients
such as Claude Desktop, Cursor, and other MCP-compatible tools check Indonesian
shipment tracking numbers (resi / AWB) directly inside the conversation — no
copy-pasting tracking numbers into courier websites.

## Features

- **29 couriers built in** — JNE, J&T Express, J&T Cargo, SiCepat, SPX (Shopee
  Express), AnterAja, POS Indonesia, TIKI, Ninja Xpress, Lion Parcel, ID
  Express, Wahana, SAP Express, Paxel, and more, including cargo services
  such as Indah Cargo, Dakota Cargo, and Laris Cargo.
- **Three focused tools** — track a package, list supported couriers with
  their aliases, and identify the likely courier from a tracking-number
  pattern.
- **Full tracking history** — current status, service, sender and receiver,
  origin and destination, and the complete checkpoint history.
- **Courier-specific handling** — JNE's last-five-phone-digits requirement,
  SiCepat phone-locked shipments, and Laris Cargo transaction dates are
  handled for you.
- **Pluggable providers** — live data through BinderByte or APIPedia; adding
  another provider is a single small module.
- **Public endpoint, zero install** — connect any remote MCP client straight
  to the hosted endpoint below, or run it locally over stdio with Node.js 18+.

## Tools

| Tool | Description |
| --- | --- |
| `track_package` | Track a shipment by courier code and AWB. Optional `phone_last5` (required for JNE) and `transaction_date` (Laris Cargo). |
| `list_couriers` | List every supported courier with its code, aliases, and provider coverage. |
| `detect_courier` | Suggest the likely courier for an unknown tracking number, with a confidence level. |

## Public endpoint

No installation needed. Point any remote MCP client (Streamable HTTP) at:

```text
https://mcp-cek-resi.adityaarta085.workers.dev/mcp
```

```json
{
  "mcpServers": {
    "cek-resi": {
      "url": "https://mcp-cek-resi.adityaarta085.workers.dev/mcp",
      "headers": { "x-binderbyte-api-key": "your-api-key" }
    }
  }
}
```

Live tracking runs on your own free provider key, sent per request in the
`x-binderbyte-api-key` header (or `x-apipedia-token` for APIPedia) and never
stored by the endpoint. Health check: `GET /health` on the same host.

## Quick start (local)

Requires Node.js 18 or newer.

```bash
git clone https://github.com/adityaaputraa/mcp-cek-resi.git
cd mcp-cek-resi
npm install
npm run build
```

Add the server to your MCP client. For Claude Desktop
(`claude_desktop_config.json`) and other stdio clients:

```json
{
  "mcpServers": {
    "cek-resi": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-cek-resi/dist/index.js"],
      "env": {
        "BINDERBYTE_API_KEY": "your-api-key"
      }
    }
  }
}
```

Then ask your AI client:

> Track JNE shipment 8825112045716759, phone last five digits 12345.

## Configuration

Live tracking uses your own provider API key, set in the `env` block above
(or in a local `.env` file — see `.env.example`). Pick one provider:

| Variable | Provider | Get a key |
| --- | --- | --- |
| `BINDERBYTE_API_KEY` | [BinderByte](https://binderbyte.com/docs/resi) — 28 couriers | Register at binderbyte.com and copy the API key from the dashboard. |
| `APIPEDIA_TOKEN` | [APIPedia](https://www.apipedia.id/docs/lacak-resi) — 60+ couriers | Register at console.apipedia.id and create a token in the Token menu. |

Keep your key in the client configuration on your own machine; never share it
in chat or commit it to a repository. Without a key the server starts in demo
mode with sample data, which is handy for trying the tools and wiring up your
client before adding a key. Set `CEK_RESI_DEMO=1` to force demo mode.

## Development

```bash
npm run typecheck   # TypeScript check
npm run build       # compile to dist/
npm run test:mcp    # end-to-end MCP protocol test over stdio (demo data)
npm run build:worker # bundle the Cloudflare Worker endpoint
npm run test:http   # test the public endpoint (demo data)
npm start           # run the server
```

## Supported couriers

JNE · POS Indonesia · SiCepat · J&T Express · AnterAja · Wahana · RPX ·
Lion Parcel · Ninja Xpress · TIKI · PCP Express · JET Express · REX Express ·
First Logistics · ID Express · SPX (Shopee Express) · KGX Express ·
SAP Express · JX Express · J&T Cargo · LEX · Indah Cargo · Dakota Cargo ·
Ant Cargo · Next Logistics · GTL · Kurir Tokopedia · Laris Cargo · Paxel

Courier codes follow the BinderByte catalogue, with aliases for the names and
codes APIPedia accepts (for example `j&t` for J&T Express). Call
`list_couriers` for the machine-readable list.

## License

MIT — see [LICENSE](LICENSE).

---

# mcp-cek-resi (Bahasa Indonesia)

Lacak paket dari puluhan ekspedisi Indonesia langsung lewat MCP.

`mcp-cek-resi` adalah MCP server yang membuat AI client seperti Claude
Desktop, Cursor, dan alat kompatibel MCP lainnya bisa mengecek nomor resi
ekspedisi Indonesia langsung di dalam percakapan.

## Fitur

- **29 kurir bawaan** — JNE, J&T Express, J&T Cargo, SiCepat, SPX (Shopee
  Express), AnterAja, POS Indonesia, TIKI, Ninja Xpress, Lion Parcel,
  ID Express, Wahana, SAP Express, Paxel, dan lainnya, termasuk layanan
  kargo seperti Indah Cargo, Dakota Cargo, dan Laris Cargo.
- **Tiga tool fokus** — lacak paket, daftar kurir beserta aliasnya, dan tebak
  kurir dari pola nomor resi.
- **Riwayat perjalanan lengkap** — status terakhir, layanan, pengirim dan
  penerima, asal dan tujuan, serta seluruh riwayat checkpoint.
- **Penanganan khusus per kurir** — syarat 5 digit terakhir nomor HP untuk
  JNE, resi SiCepat yang dikunci nomor HP, dan tanggal transaksi Laris Cargo
  ditangani otomatis.
- **Provider fleksibel** — data live lewat BinderByte atau APIPedia.
- **Endpoint publik tanpa instalasi** — sambungkan MCP client remote langsung
  ke `https://mcp-cek-resi.adityaarta085.workers.dev/mcp`, atau jalankan
  lokal lewat stdio dengan Node.js 18+.

## Cara pakai

```bash
git clone https://github.com/adityaaputraa/mcp-cek-resi.git
cd mcp-cek-resi
npm install
npm run build
```

Cara tercepat: daftarkan endpoint publik
`https://mcp-cek-resi.adityaarta085.workers.dev/mcp` ke MCP client remote
Anda dan kirim API key provider Anda sendiri lewat header
`x-binderbyte-api-key` (atau `x-apipedia-token`) — key tidak pernah disimpan
endpoint. Untuk menjalankan lokal, daftarkan server stdio seperti contoh di
bagian bahasa Inggris di atas dan isi `BINDERBYTE_API_KEY` atau
`APIPEDIA_TOKEN` milik Anda sendiri di blok `env`. Lalu minta AI client
melacak resi Anda. Tanpa key, server berjalan
dalam mode demo berisi data contoh untuk mencoba tool dan konfigurasi client.

API key cukup diisi di konfigurasi client di perangkat Anda sendiri — jangan
pernah mengirimkannya lewat chat atau menyimpannya di repositori.

## Lisensi

MIT — lihat [LICENSE](LICENSE).
