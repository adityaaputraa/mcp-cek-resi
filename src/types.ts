export interface RiwayatPaket {
  tanggal: string;
  keterangan: string;
  lokasi?: string;
}

export interface HasilLacak {
  mode: "live" | "demo";
  provider: string;
  kurir: string;
  awb: string;
  status: string;
  keterangan?: string;
  layanan?: string;
  pengirim?: string;
  penerima?: string;
  asal?: string;
  tujuan?: string;
  riwayat: RiwayatPaket[];
  catatan?: string;
}

export interface ProviderLacak {
  nama: string;
  lacak(kurir: string, awb: string, phoneLast5?: string, tanggalTransaksi?: string): Promise<HasilLacak>;
}
