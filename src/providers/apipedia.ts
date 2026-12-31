import type { HasilLacak, ProviderLacak, RiwayatPaket } from "../types.js";

/**
 * Provider APIPedia — dokumentasi: https://www.apipedia.id/docs/lacak-resi
 * GET https://api.apipedia.id/v1/resi/track?awb=...&courier=jnt
 * Header: Authorization: Bearer apk_...
 * Respons memakai amplop { is_success, message, data }.
 * Catatan: APIPedia tidak mendokumentasikan parameter 5 digit nomor HP,
 * jadi phone_last5 tidak diteruskan ke provider ini.
 */
export function buatProviderApipedia(token: string): ProviderLacak {
  return {
    nama: "apipedia",
    async lacak(kurir: string, awb: string): Promise<HasilLacak> {
      const params = new URLSearchParams({ awb, courier: kurir });
      const url = `https://api.apipedia.id/v1/resi/track?${params.toString()}`;

      let respons: Response;
      try {
        respons = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` },
          signal: AbortSignal.timeout(10000),
        });
      } catch (e) {
        throw new Error(`Gagal menghubungi APIPedia: ${(e instanceof Error ? e.message : String(e)).split(token).join('[redacted]').slice(0, 200)}`);
      }
      const teks = (await respons.text()).slice(0, 524288);
      let json: any;
      try {
        json = JSON.parse(teks);
      } catch {
        throw new Error(`APIPedia membalas bukan JSON (HTTP ${respons.status}).`);
      }
      if (json?.is_success !== true || !json?.data) {
        const pesan = String(json?.message ?? `HTTP ${respons.status}`).split(token).join('[redacted]').slice(0, 300);
        throw new Error(`APIPedia: ${pesan}`);
      }
      const d = json.data;
      // Bentuk field data bisa berbeda antar kurir; ambil yang umum dan
      // sertakan data mentah di catatan bila field utama kosong.
      const riwayatMentah = d.history ?? d.riwayat ?? d.histories ?? [];
      const riwayat: RiwayatPaket[] = Array.isArray(riwayatMentah)
        ? riwayatMentah.slice(0, 100).map((h: any) => ({
            tanggal: String(h?.date ?? h?.tanggal ?? h?.datetime ?? ""),
            keterangan: String(h?.desc ?? h?.keterangan ?? h?.description ?? h?.status ?? ""),
            lokasi: h?.location ?? h?.lokasi ? String(h.location ?? h.lokasi) : undefined,
          }))
        : [];
      const status = d.status ?? d.summary?.status ?? d.current_status;
      return {
        mode: "live",
        provider: "apipedia",
        kurir,
        awb: String(d.awb ?? d.summary?.awb ?? awb),
        status: status ? String(status) : "tidak diketahui",
        keterangan: d.desc ?? d.keterangan ? String(d.desc ?? d.keterangan) : undefined,
        layanan: d.service ?? d.layanan ? String(d.service ?? d.layanan) : undefined,
        pengirim: d.shipper ?? d.pengirim ?? d.detail?.shipper ? String(d.shipper ?? d.pengirim ?? d.detail?.shipper) : undefined,
        penerima: d.receiver ?? d.penerima ?? d.detail?.receiver ? String(d.receiver ?? d.penerima ?? d.detail?.receiver) : undefined,
        asal: d.origin ?? d.asal ?? d.detail?.origin ? String(d.origin ?? d.asal ?? d.detail?.origin) : undefined,
        tujuan: d.destination ?? d.tujuan ?? d.detail?.destination ? String(d.destination ?? d.tujuan ?? d.detail?.destination) : undefined,
        riwayat,
        catatan:
          "Data APIPedia di-cache ±15 menit oleh penyedia. " +
          (riwayat.length === 0 ? `Data mentah: ${JSON.stringify(d).slice(0, 1500)}` : ""),
      };
    },
  };
}
