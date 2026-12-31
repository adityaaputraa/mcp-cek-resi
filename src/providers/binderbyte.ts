import type { HasilLacak, ProviderLacak, RiwayatPaket } from "../types.js";

/**
 * Provider BinderByte — dokumentasi: https://binderbyte.com/docs/resi
 * GET https://api.binderbyte.com/v1/track?api_key=...&courier=jne&awb=...&number=12345
 * Parameter `number` (5 digit terakhir nomor HP) wajib untuk JNE,
 * dan untuk SiCepat bila resi dikunci nomor HP.
 */
export function buatProviderBinderByte(apiKey: string): ProviderLacak {
  return {
    nama: "binderbyte",
    async lacak(kurir: string, awb: string, phoneLast5?: string, tanggalTransaksi?: string): Promise<HasilLacak> {
      const params = new URLSearchParams({ api_key: apiKey, courier: kurir, awb });
      if (phoneLast5) params.set("number", phoneLast5);
      if (tanggalTransaksi) params.set("date", tanggalTransaksi);
      const url = `https://api.binderbyte.com/v1/track?${params.toString()}`;

      let respons: Response;
      try {
        respons = await fetch(url, { signal: AbortSignal.timeout(10000) });
      } catch (e) {
        throw new Error(`Gagal menghubungi BinderByte: ${(e instanceof Error ? e.message : String(e)).split(apiKey).join('[redacted]').slice(0, 200)}`);
      }
      const teks = (await respons.text()).slice(0, 524288);
      let json: any;
      try {
        json = JSON.parse(teks);
      } catch {
        throw new Error(`BinderByte membalas bukan JSON (HTTP ${respons.status}).`);
      }
      // BinderByte memakai status integer: 200 = sukses.
      if (json?.status !== 200 || !json?.data) {
        const pesan = String(json?.message ?? `HTTP ${respons.status}`).split(apiKey).join('[redacted]').slice(0, 300);
        throw new Error(`BinderByte: ${pesan}`);
      }
      const d = json.data;
      const ringkasan = d.summary ?? {};
      const detail = d.detail ?? {};
      const riwayat: RiwayatPaket[] = Array.isArray(d.history)
        ? d.history.slice(0, 100).map((h: any) => ({
            tanggal: String(h?.date ?? ""),
            keterangan: String(h?.desc ?? ""),
            lokasi: h?.location ? String(h.location) : undefined,
          }))
        : [];
      return {
        mode: "live",
        provider: "binderbyte",
        kurir,
        awb: String(ringkasan.awb ?? awb),
        status: String(ringkasan.status ?? "tidak diketahui"),
        keterangan: ringkasan.desc ? String(ringkasan.desc) : undefined,
        layanan: ringkasan.service ? String(ringkasan.service) : undefined,
        pengirim: detail.shipper ? String(detail.shipper) : undefined,
        penerima: detail.receiver ? String(detail.receiver) : undefined,
        asal: detail.origin ? String(detail.origin) : undefined,
        tujuan: detail.destination ? String(detail.destination) : undefined,
        riwayat,
      };
    },
  };
}
