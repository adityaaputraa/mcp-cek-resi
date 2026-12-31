import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { ProviderLacak } from "./types.js";
import { VERSI, jalankanTool } from "./tools.js";

export { VERSI };

/** Buat MCP server cek resi dengan provider tertentu (stdio lokal / HTTP publik). */
export function buatServer(provider: ProviderLacak): McpServer {
  const server = new McpServer({ name: "mcp-cek-resi", version: VERSI });

  server.registerTool(
    "track_package",
    {
      title: "Lacak paket",
      description:
        "Lacak status pengiriman paket ekspedisi Indonesia dari nomor resi (AWB). " +
        "Untuk JNE wajib phone_last5 (5 digit terakhir nomor HP penerima/pengirim). " +
        "Data live memakai API key milik pengguna sendiri; tanpa key hasilnya data contoh berlabel DEMO.",
      inputSchema: {
        courier: z.string().min(2).max(40).regex(/^[A-Za-z0-9& _-]+$/).describe("Kode kurir, mis. jne, jnt, sicepat, anteraja, pos, tiki, spx. Lihat list_couriers."),
        awb: z.string().min(4).max(40).regex(/^[A-Za-z0-9-]+$/).describe("Nomor resi / AWB paket."),
        phone_last5: z.string().regex(/^\d{5}$/, "Harus tepat 5 digit angka").optional()
          .describe("5 digit terakhir nomor HP penerima/pengirim. Wajib untuk JNE; untuk SiCepat bila resi dikunci nomor HP."),
        transaction_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format YYYY-MM-DD").optional()
          .describe("Tanggal transaksi YYYY-MM-DD. Khusus Laris Cargo."),
      },
    },
    async (args) => jalankanTool(provider, "track_package", args),
  );

  server.registerTool(
    "list_couriers",
    {
      title: "Daftar kurir",
      description: "Daftar kode kurir ekspedisi Indonesia yang dikenali server ini, beserta catatan kebutuhan 5 digit nomor HP.",
      inputSchema: {},
    },
    async () => jalankanTool(provider, "list_couriers", {}),
  );

  server.registerTool(
    "detect_courier",
    {
      title: "Tebak kurir dari nomor resi",
      description:
        "Tebak kurir dari pola nomor resi (heuristik awalan/pola umum). Hasilnya TEBAKAN berlabel tingkat keyakinan, " +
        "bukan kepastian — format resi antar kurir tumpang tindih. Verifikasi dengan track_package.",
      inputSchema: {
        awb: z.string().min(4).max(40).regex(/^[A-Za-z0-9-]+$/).describe("Nomor resi / AWB yang kurirnya belum diketahui."),
      },
    },
    async (args) => jalankanTool(provider, "detect_courier", args),
  );

  return server;
}
