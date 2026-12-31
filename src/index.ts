#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { KURIR, cariKurir, normalisasiKurir } from "./couriers.js";
import { deteksiKurir } from "./detect.js";
import type { ProviderLacak } from "./types.js";
import { providerDemo } from "./providers/demo.js";
import { buatProviderBinderByte } from "./providers/binderbyte.js";
import { buatProviderApipedia } from "./providers/apipedia.js";

/**
 * MCP server cek resi ekspedisi Indonesia (transport stdio).
 *
 * Provider dipilih dari environment variable:
 * - BINDERBYTE_API_KEY terisi  -> data live BinderByte
 * - APIPEDIA_TOKEN terisi      -> data live APIPedia
 * - CEK_RESI_DEMO=1            -> paksa mode demo
 * - tidak ada key              -> mode demo (data contoh berlabel DEMO)
 *
 * API key diisi pemilik sendiri lewat env konfigurasi MCP client.
 * Jangan pernah mengirim API key lewat chat.
 */
function pilihProvider(): ProviderLacak {
  if (process.env.CEK_RESI_DEMO === "1") return providerDemo;
  const binderbyte = process.env.BINDERBYTE_API_KEY?.trim();
  if (binderbyte) return buatProviderBinderByte(binderbyte);
  const apipedia = process.env.APIPEDIA_TOKEN?.trim();
  if (apipedia) return buatProviderApipedia(apipedia);
  return providerDemo;
}

const provider = pilihProvider();

const server = new McpServer({
  name: "mcp-cek-resi",
  version: "0.1.0",
});

function teksJson(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
}

server.registerTool(
  "track_package",
  {
    title: "Lacak paket",
    description:
      "Lacak status pengiriman paket ekspedisi Indonesia dari nomor resi (AWB). " +
      "Untuk JNE wajib phone_last5 (5 digit terakhir nomor HP penerima/pengirim). " +
      "Tanpa API key server berjalan dalam mode demo dan mengembalikan data contoh berlabel DEMO, bukan data paket asli.",
    inputSchema: {
      courier: z.string().min(2).describe("Kode kurir, mis. jne, jnt, sicepat, anteraja, pos, tiki, spx. Lihat list_couriers."),
      awb: z.string().min(4).max(40).describe("Nomor resi / AWB paket."),
      phone_last5: z
        .string()
        .regex(/^\d{5}$/, "Harus tepat 5 digit angka")
        .optional()
        .describe("5 digit terakhir nomor HP penerima/pengirim. Wajib untuk JNE; untuk SiCepat bila resi dikunci nomor HP."),
      transaction_date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Format YYYY-MM-DD")
        .optional()
        .describe("Tanggal transaksi YYYY-MM-DD. Khusus Laris Cargo."),
    },
  },
  async ({ courier, awb, phone_last5, transaction_date }) => {
    const kode = normalisasiKurir(courier);
    const info = cariKurir(kode);
    if (provider.nama !== "demo" && info?.butuhPhoneLast5 && !phone_last5) {
      return {
        ...teksJson({
          error: `Kurir ${info.nama} mewajibkan phone_last5 (5 digit terakhir nomor HP penerima/pengirim). Minta digit itu ke pemilik paket, jangan menebak.`,
          kurir: kode,
          awb,
        }),
        isError: true,
      };
    }
    try {
      const hasil = await provider.lacak(kode, awb.trim(), phone_last5, transaction_date);
      return teksJson(hasil);
    } catch (e) {
      return {
        ...teksJson({
          error: e instanceof Error ? e.message : String(e),
          kurir: kode,
          awb,
          provider: provider.nama,
          saran: "Periksa kode kurir dan nomor resi. Untuk JNE pastikan phone_last5 benar. Bila kuota API habis, tunggu atau periksa dashboard provider.",
        }),
        isError: true,
      };
    }
  },
);

server.registerTool(
  "list_couriers",
  {
    title: "Daftar kurir",
    description: "Daftar kode kurir ekspedisi Indonesia yang dikenali server ini, beserta catatan kebutuhan 5 digit nomor HP.",
    inputSchema: {},
  },
  async () =>
    teksJson({
      provider_aktif: provider.nama,
      mode: provider.nama === "demo" ? "demo (data contoh, bukan live)" : "live",
      kurir: KURIR,
      catatan: "Provider live bisa mendukung kurir di luar daftar ini; kode kurir lain tetap diteruskan ke provider.",
    }),
);

server.registerTool(
  "detect_courier",
  {
    title: "Tebak kurir dari nomor resi",
    description:
      "Tebak kurir dari pola nomor resi (heuristik awalan/pola umum). Hasilnya TEBAKAN berlabel tingkat keyakinan, " +
      "bukan kepastian — format resi antar kurir tumpang tindih. Verifikasi dengan track_package.",
    inputSchema: {
      awb: z.string().min(4).max(40).describe("Nomor resi / AWB yang kurirnya belum diketahui."),
    },
  },
  async ({ awb }) => {
    const kandidat = deteksiKurir(awb);
    return teksJson({
      awb,
      peringatan: "Hasil ini tebakan heuristik, bukan kepastian. Tanyakan kurir ke pengirim/pemilik paket bila ragu.",
      kandidat,
      ...(kandidat.length === 0
        ? { saran: "Pola tidak dikenali. Tanyakan nama kurir ke pemilik paket, lalu pakai track_package." }
        : {}),
    });
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // Log ke stderr saja; stdout khusus protokol MCP.
  console.error(`mcp-cek-resi berjalan (stdio), provider aktif: ${provider.nama}`);
}

main().catch((e) => {
  console.error("mcp-cek-resi gagal start:", e);
  process.exit(1);
});
