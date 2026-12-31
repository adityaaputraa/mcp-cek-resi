export interface KandidatKurir {
  kode: string;
  nama: string;
  alasan: string;
  keyakinan: "tinggi" | "sedang" | "rendah";
}

/**
 * Heuristik tebakan kurir dari pola nomor resi.
 * Ini TEBAKAN dari awalan/pola umum, bukan kepastian: format resi
 * antar kurir tumpang tindih dan bisa berubah. Selalu verifikasi
 * dengan track_package pada kurir yang benar.
 */
export function deteksiKurir(awbMentah: string): KandidatKurir[] {
  const awb = awbMentah.trim().toUpperCase().replace(/[\s-]/g, "");
  const hasil: KandidatKurir[] = [];
  const tambah = (k: KandidatKurir) => {
    if (!hasil.some((h) => h.kode === k.kode)) hasil.push(k);
  };

  if (/^SPXID/.test(awb)) {
    tambah({ kode: "spx", nama: "SPX Express (Shopee Express)", alasan: "Awalan SPXID khas SPX Indonesia.", keyakinan: "tinggi" });
  }
  if (/^JP\d+$/.test(awb)) {
    tambah({ kode: "jnt", nama: "J&T Express", alasan: "Awalan JP diikuti angka khas J&T Express.", keyakinan: "tinggi" });
  }
  if (/^JX\d+$/.test(awb)) {
    tambah({ kode: "jnt_cargo", nama: "J&T Cargo", alasan: "Awalan JX diikuti angka sering dipakai J&T Cargo.", keyakinan: "sedang" });
  }
  if (/^\d{12}$/.test(awb) && awb.startsWith("00")) {
    tambah({ kode: "sicepat", nama: "SiCepat Ekspres", alasan: "12 digit diawali 00 sering dipakai SiCepat.", keyakinan: "sedang" });
  }
  if (/^1\d{11}$/.test(awb)) {
    tambah({ kode: "anteraja", nama: "AnterAja", alasan: "12 digit diawali 1 sering dipakai AnterAja.", keyakinan: "rendah" });
  }
  if (/^[A-Z]{2}\d{9}ID$/.test(awb)) {
    tambah({ kode: "pos", nama: "POS Indonesia", alasan: "Pola 2 huruf + 9 angka + ID adalah format EMS/UPU POS Indonesia.", keyakinan: "tinggi" });
  }
  if (/^NLID/.test(awb) || /^NVID/.test(awb)) {
    tambah({ kode: "ninja", nama: "Ninja Xpress", alasan: "Awalan NLID/NVID khas Ninja Xpress Indonesia.", keyakinan: "tinggi" });
  }
  if (/^IDE/.test(awb) || /^ID[A-Z0-9]{8,}$/.test(awb)) {
    tambah({ kode: "ide", nama: "ID Express", alasan: "Awalan ID/IDE sering dipakai ID Express.", keyakinan: "rendah" });
  }
  if (/^\d{10,16}$/.test(awb)) {
    tambah({ kode: "jne", nama: "JNE", alasan: "Resi JNE umumnya deretan angka 10-16 digit (tetapi kurir lain juga begitu).", keyakinan: "rendah" });
    tambah({ kode: "tiki", nama: "TIKI", alasan: "Resi TIKI juga umumnya deretan angka.", keyakinan: "rendah" });
    tambah({ kode: "wahana", nama: "Wahana Express", alasan: "Resi Wahana juga umumnya deretan angka.", keyakinan: "rendah" });
  }
  if (/^[A-Z]{3}\d{6,}$/.test(awb)) {
    tambah({ kode: "lion", nama: "Lion Parcel", alasan: "Awalan 3 huruf kota + angka sering dipakai Lion Parcel.", keyakinan: "rendah" });
  }

  return hasil;
}
