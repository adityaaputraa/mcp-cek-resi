export interface Kurir {
  kode: string;
  nama: string;
  alias: string[];
  provider: string[];
  butuhPhoneLast5?: boolean;
  butuhTanggalTransaksi?: boolean;
  catatan?: string;
}

/**
 * Courier codes verified against provider documentation (2026-12-31):
 * - BinderByte documents 28 couriers: https://binderbyte.com/docs/resi
 * - APIPedia documents 60+ couriers and names JNE, J&T Express, J&T Cargo,
 *   SiCepat, SPX, Ninja Xpress, Anteraja, ID Express, Lion Parcel,
 *   POS Indonesia, TIKI, Wahana, SAP, and Paxel:
 *   https://www.apipedia.id/docs/lacak-resi
 * Canonical codes below follow BinderByte; aliases cover the names and
 * codes APIPedia documents (for example `jnt`/`j&t` for J&T Express).
 */
const B = "binderbyte";
const A = "apipedia";

export const KURIR: Kurir[] = [
  { kode: "jne", nama: "JNE", alias: ["jne express", "jalur nugraha ekakurir"], provider: [B, A], butuhPhoneLast5: true, catatan: "Requires the last 5 digits of the recipient/sender phone number." },
  { kode: "pos", nama: "POS Indonesia", alias: ["pos indonesia", "posindonesia"], provider: [B, A] },
  { kode: "sicepat", nama: "SiCepat Ekspres", alias: ["sicepat ekspres", "si cepat"], provider: [B, A], catatan: "Last 5 phone digits required when the shipment is phone-locked." },
  { kode: "jnt", nama: "J&T Express", alias: ["j&t", "jt", "jtexpress", "jntexpress", "jnt express"], provider: [B, A] },
  { kode: "anteraja", nama: "AnterAja", alias: ["anter aja"], provider: [B, A] },
  { kode: "wahana", nama: "Wahana Express", alias: ["wahana express"], provider: [B, A] },
  { kode: "rpx", nama: "RPX", alias: ["rpx express"], provider: [B] },
  { kode: "lion", nama: "Lion Parcel", alias: ["lion parcel"], provider: [B, A] },
  { kode: "ninja", nama: "Ninja Xpress", alias: ["ninja xpress", "ninja van"], provider: [B, A] },
  { kode: "tiki", nama: "TIKI", alias: ["tiki express"], provider: [B, A] },
  { kode: "pcp", nama: "PCP Express", alias: ["pcp express"], provider: [B] },
  { kode: "jet", nama: "JET Express", alias: ["jet express"], provider: [B] },
  { kode: "rex", nama: "REX Express", alias: ["rex express"], provider: [B] },
  { kode: "first", nama: "First Logistics", alias: ["first logistics", "firstlogistics"], provider: [B] },
  { kode: "ide", nama: "ID Express", alias: ["idexpress", "id express"], provider: [B, A] },
  { kode: "spx", nama: "SPX Express (Shopee Express)", alias: ["shopee", "shopeeexpress", "shopee express", "spx express"], provider: [B, A] },
  { kode: "kgx", nama: "KGX Express", alias: ["kgx express"], provider: [B] },
  { kode: "sap", nama: "SAP Express", alias: ["sap express"], provider: [B, A] },
  { kode: "jxe", nama: "JX Express", alias: ["jx express"], provider: [B] },
  { kode: "jnt_cargo", nama: "J&T Cargo", alias: ["jnt cargo", "j&t cargo", "jntcargo"], provider: [B, A] },
  { kode: "lex", nama: "LEX", alias: ["lex express", "lazada express"], provider: [B] },
  { kode: "indah_cargo", nama: "Indah Cargo", alias: ["indah cargo", "indahcargo"], provider: [B] },
  { kode: "dakota", nama: "Dakota Cargo", alias: ["dakota cargo"], provider: [B] },
  { kode: "ant_cargo", nama: "Ant Cargo", alias: ["ant cargo", "antcargo"], provider: [B] },
  { kode: "next_logistik", nama: "Next Logistics", alias: ["next logistics", "next logistik"], provider: [B] },
  { kode: "gtl", nama: "GTL", alias: ["goto logistics"], provider: [B] },
  { kode: "kurir_tokopedia", nama: "Kurir Tokopedia", alias: ["kurir tokopedia", "tokopedia"], provider: [B] },
  { kode: "laris_cargo", nama: "Laris Cargo", alias: ["laris cargo", "lariscargo"], provider: [B], butuhTanggalTransaksi: true, catatan: "Requires the transaction date (YYYY-MM-DD)." },
  { kode: "paxel", nama: "Paxel", alias: ["paxel express"], provider: [A], catatan: "Listed by APIPedia; confirm the exact code via its /v1/resi/couriers endpoint." },
];

export function normalisasiKurir(input: string): string {
  const bersih = input.trim().toLowerCase();
  const cocok = KURIR.find(
    (k) => k.kode === bersih || k.nama.toLowerCase() === bersih || k.alias.includes(bersih),
  );
  return cocok ? cocok.kode : bersih.replace(/[\s-]+/g, "_");
}

export function cariKurir(kode: string): Kurir | undefined {
  return KURIR.find((k) => k.kode === kode);
}
