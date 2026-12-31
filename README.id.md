<div align="center">

# mcp-cek-resi

**Lacak paket Indonesia langsung dari percakapan AI Anda.**

MCP server untuk 29 ekspedisi Indonesia — tanyakan ke AI agent Anda paket
sedang di mana, dan riwayat perjalanannya kembali lengkap. Tanpa membuka
situs kurir, tanpa menyalin nomor resi ke sana-sini.

[![Lisensi: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP%20%2B%20stdio-6f42c1.svg)](#mulai-cepat)
[![Kurir](https://img.shields.io/badge/kurir-29-orange.svg)](#kurir-yang-didukung)
[![Endpoint](https://img.shields.io/badge/endpoint-live-brightgreen.svg)](https://mcp-cek-resi.adityaarta085.workers.dev/health)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-339933.svg)](#jalankan-lokal)

[English](README.md) · **Bahasa Indonesia**

</div>

---

## Kenapa mcp-cek-resi

| | |
| --- | --- |
| **29 kurir** | JNE, J&T, SiCepat, SPX, AnterAja, POS, TIKI, Ninja, Lion Parcel, ID Express, layanan kargo, dan lainnya |
| **Tanpa instalasi** | Endpoint publik sudah live — sambungkan MCP client remote dalam satu blok konfigurasi |
| **Riwayat lengkap** | Status terakhir, layanan, pengirim dan penerima, asal dan tujuan, seluruh checkpoint |
| **Paham aturan kurir** | Verifikasi nomor HP JNE, resi SiCepat terkunci nomor HP, dan tanggal Laris Cargo ditangani otomatis |
| **Key Anda, kuota Anda** | Pelacakan live memakai API key gratis milik Anda sendiri, dikirim per request dan tidak pernah disimpan |

## Mulai cepat

Arahkan MCP client remote Anda (Streamable HTTP) ke endpoint publik:

```text
https://mcp-cek-resi.adityaarta085.workers.dev/mcp
```

```json
{
  "mcpServers": {
    "cek-resi": {
      "url": "https://mcp-cek-resi.adityaarta085.workers.dev/mcp",
      "headers": { "x-apipedia-token": "apk_token-anda" }
    }
  }
}
```

Lalu tinggal tanya:

> Lacak paket J&T saya JP1234567890 — sekarang sampai mana?

> Nomor resi ini baru masuk, ini kurir apa?

> Lacak JNE 8825112045716759, 5 digit terakhir nomor HP 12345.

### Ambil API key gratis

Pelacakan live memakai API key provider milik Anda sendiri. Pilihan gratis
tercepat adalah **APIPedia**: daftar di
[console.apipedia.id](https://console.apipedia.id), buat token di menu
**Token API**, lalu kirim lewat header `x-apipedia-token`. Paket gratisnya
500 request per hari.

[BinderByte](https://binderbyte.com/docs/resi) juga bisa — kirim key-nya
lewat header `x-binderbyte-api-key`. Key dikirim per request dan tidak
pernah disimpan endpoint.

## Tools

| Tool | Fungsi | Parameter utama |
| --- | --- | --- |
| `track_package` | Melacak paket dan mengembalikan status beserta riwayat checkpoint lengkap | `courier`, `awb`, opsional `phone_last5` (wajib untuk JNE), `transaction_date` (Laris Cargo) |
| `list_couriers` | Daftar semua kurir yang didukung beserta kode, alias, dan cakupan provider | — |
| `detect_courier` | Menebak kurir dari pola nomor resi, lengkap dengan tingkat keyakinan | `awb` |

## Kurir yang didukung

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

Alias juga diterima — `j&t`, `shopee`, dan `idexpress` otomatis dikenali.
Panggil `list_couriers` untuk katalog lengkapnya.

## Jalankan lokal

Lebih suka stdio? Jalankan server yang sama di perangkat Anda dengan
Node.js 18+:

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
      "args": ["/path/absolut/ke/mcp-cek-resi/dist/index.js"],
      "env": { "APIPEDIA_TOKEN": "apk_token-anda" }
    }
  }
}
```

Konfigurasi lokal menerima `APIPEDIA_TOKEN` atau `BINDERBYTE_API_KEY` di
blok `env` (lihat `.env.example`). Simpan key di konfigurasi client Anda
sendiri — jangan pernah menyimpannya di repositori.

## Pengembangan

```bash
npm run typecheck    # pemeriksaan TypeScript
npm run build        # compile server stdio
npm run test:mcp     # uji protokol MCP ujung ke ujung
npm run build:worker # bundle endpoint publik
npm run test:http    # uji endpoint publik
```

Health check: `GET https://mcp-cek-resi.adityaarta085.workers.dev/health`

## Untuk AI agents

Panduan instalasi khusus agent ada di [AGENTS.md](AGENTS.md).

## Lisensi

[MIT](LICENSE) — bebas dipakai, diubah, dan dibagikan.
