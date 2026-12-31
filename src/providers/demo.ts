import type { HasilLacak, ProviderLacak } from "../types.js";

/**
 * Provider DEMO: data contoh tetap, berlabel DEMO di semua field penting.
 * Dipakai saat belum ada API key, supaya server dan client bisa diuji
 * tanpa mengarang status paket asli siapa pun.
 */
export const providerDemo: ProviderLacak = {
  nama: "demo",
  async lacak(kurir: string, awb: string): Promise<HasilLacak> {
    return {
      mode: "demo",
      provider: "demo",
      kurir,
      awb,
      status: "DEMO — dalam perjalanan (data contoh)",
      keterangan:
        "DEMO: ini data contoh tetap untuk menguji MCP server, BUKAN status paket asli. " +
        "Untuk data live, isi BINDERBYTE_API_KEY atau APIPEDIA_TOKEN milik Anda sendiri (lihat README).",
      layanan: "DEMO REG",
      pengirim: "DEMO Pengirim Contoh",
      penerima: "DEMO Penerima Contoh",
      asal: "DEMO Jakarta",
      tujuan: "DEMO Magelang",
      riwayat: [
        { tanggal: "2026-01-01 09:00", keterangan: "DEMO: paket diterima di gerai asal", lokasi: "DEMO Jakarta" },
        { tanggal: "2026-01-01 20:30", keterangan: "DEMO: paket diberangkatkan ke hub tujuan", lokasi: "DEMO Hub" },
        { tanggal: "2026-01-02 07:15", keterangan: "DEMO: paket tiba di kota tujuan", lokasi: "DEMO Magelang" },
      ],
      catatan: "Mode demo aktif karena API key belum diisi. Jangan pakai data ini sebagai status pengiriman sungguhan.",
    };
  },
};
