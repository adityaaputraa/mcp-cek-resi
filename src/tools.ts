import { KURIR, cariKurir, normalisasiKurir } from "./couriers.js";
import { deteksiKurir } from "./detect.js";
import type { ProviderLacak } from "./types.js";

export const VERSI = "0.2.0";

export interface HasilTool {
  [key: string]: unknown;
  content: [{ type: "text"; text: string }];
  isError?: boolean;
}

function teksJson(data: unknown, isError = false): HasilTool {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    ...(isError ? { isError: true } : {}),
  };
}

/** Definisi tool MCP (JSON Schema), dipakai transport HTTP publik. */
export const DAFTAR_TOOL = [
  {
    name: "track_package",
    title: "Lacak paket",
    description:
      "Lacak status pengiriman paket ekspedisi Indonesia dari nomor resi (AWB). " +
      "Untuk JNE wajib phone_last5 (5 digit terakhir nomor HP penerima/pengirim). " +
      "Data live memakai API key milik pengguna sendiri; tanpa key hasilnya data contoh berlabel DEMO.",
    inputSchema: {
      type: "object",
      properties: {
        courier: { type: "string", minLength: 2, maxLength: 40, pattern: "^[A-Za-z0-9& _-]+$", description: "Kode kurir, mis. jne, jnt, sicepat, anteraja, pos, tiki, spx. Lihat list_couriers." },
        awb: { type: "string", minLength: 4, maxLength: 40, pattern: "^[A-Za-z0-9-]+$", description: "Nomor resi / AWB paket." },
        phone_last5: { type: "string", pattern: "^\\d{5}$", description: "5 digit terakhir nomor HP penerima/pengirim. Wajib untuk JNE; untuk SiCepat bila resi dikunci nomor HP." },
        transaction_date: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$", description: "Tanggal transaksi YYYY-MM-DD. Khusus Laris Cargo." },
      },
      required: ["courier", "awb"],
      additionalProperties: false,
    },
  },
  {
    name: "list_couriers",
    title: "Daftar kurir",
    description: "Daftar kode kurir ekspedisi Indonesia yang dikenali server ini, beserta catatan kebutuhan 5 digit nomor HP.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "detect_courier",
    title: "Tebak kurir dari nomor resi",
    description:
      "Tebak kurir dari pola nomor resi (heuristik awalan/pola umum). Hasilnya TEBAKAN berlabel tingkat keyakinan, " +
      "bukan kepastian — format resi antar kurir tumpang tindih. Verifikasi dengan track_package.",
    inputSchema: {
      type: "object",
      properties: {
        awb: { type: "string", minLength: 4, maxLength: 40, pattern: "^[A-Za-z0-9-]+$", description: "Nomor resi / AWB yang kurirnya belum diketahui." },
      },
      required: ["awb"],
      additionalProperties: false,
    },
  },
] as const;

const POLA_KURIR = /^[A-Za-z0-9& _-]{2,40}$/;
const POLA_AWB = /^[A-Za-z0-9-]{4,40}$/;

function ambilString(args: Record<string, unknown>, nama: string): string | undefined {
  const v = args[nama];
  return typeof v === "string" ? v : undefined;
}

/** Jalankan satu tool. Melempar Error berpesan aman untuk input tidak valid. */
export async function jalankanTool(
  provider: ProviderLacak,
  nama: string,
  argsMentah: unknown,
): Promise<HasilTool> {
  const args = (argsMentah && typeof argsMentah === "object" ? argsMentah : {}) as Record<string, unknown>;

  if (nama === "list_couriers") {
    return teksJson({
      provider_aktif: provider.nama,
      mode: provider.nama === "demo" ? "demo (data contoh, bukan live)" : "live",
      kurir: KURIR,
      catatan: "Provider live bisa mendukung kurir di luar daftar ini; kode kurir lain tetap diteruskan ke provider.",
    });
  }

  if (nama === "detect_courier") {
    const awb = ambilString(args, "awb");
    if (!awb || !POLA_AWB.test(awb)) throw new Error("Parameter awb wajib berupa nomor resi 4-40 karakter alfanumerik/strip.");
    const kandidat = deteksiKurir(awb);
    return teksJson({
      awb,
      peringatan: "Hasil ini tebakan heuristik, bukan kepastian. Tanyakan kurir ke pengirim/pemilik paket bila ragu.",
      kandidat,
      ...(kandidat.length === 0
        ? { saran: "Pola tidak dikenali. Tanyakan nama kurir ke pemilik paket, lalu pakai track_package." }
        : {}),
    });
  }

  if (nama === "track_package") {
    const courier = ambilString(args, "courier");
    const awb = ambilString(args, "awb");
    const phoneLast5 = ambilString(args, "phone_last5");
    const transactionDate = ambilString(args, "transaction_date");
    if (!courier || !POLA_KURIR.test(courier)) throw new Error("Parameter courier wajib berupa kode kurir yang valid. Lihat list_couriers.");
    if (!awb || !POLA_AWB.test(awb)) throw new Error("Parameter awb wajib berupa nomor resi 4-40 karakter alfanumerik/strip.");
    if (phoneLast5 !== undefined && !/^\d{5}$/.test(phoneLast5)) throw new Error("Parameter phone_last5 harus tepat 5 digit angka.");
    if (transactionDate !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(transactionDate)) throw new Error("Parameter transaction_date harus berformat YYYY-MM-DD.");

    const kode = normalisasiKurir(courier);
    const info = cariKurir(kode);
    if (provider.nama !== "demo" && info?.butuhPhoneLast5 && !phoneLast5) {
      return teksJson(
        {
          error: `Kurir ${info.nama} mewajibkan phone_last5 (5 digit terakhir nomor HP penerima/pengirim). Minta digit itu ke pemilik paket, jangan menebak.`,
          kurir: kode,
          awb,
        },
        true,
      );
    }
    try {
      const hasil = await provider.lacak(kode, awb.trim(), phoneLast5, transactionDate);
      return teksJson(hasil);
    } catch (e) {
      return teksJson(
        {
          error: e instanceof Error ? e.message : "Pelacakan gagal.",
          kurir: kode,
          awb,
          provider: provider.nama,
          saran: "Periksa kode kurir dan nomor resi. Untuk JNE pastikan phone_last5 benar. Bila kuota API habis, tunggu atau periksa dashboard provider.",
        },
        true,
      );
    }
  }

  throw new Error(`Tool tidak dikenal: ${nama}`);
}
