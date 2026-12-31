// Uji protokol MCP lewat stdio: initialize, tools/list, tools/call.
// Pakai data DEMO saja. Jalankan: npm run build && npm run test:mcp
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const server = spawn("node", [path.join(root, "dist/index.js")], {
  env: { ...process.env, CEK_RESI_DEMO: "1", BINDERBYTE_API_KEY: "", APIPEDIA_TOKEN: "" },
  stdio: ["pipe", "pipe", "inherit"],
});

let buffer = "";
const menunggu = new Map();
server.stdout.setEncoding("utf8");
server.stdout.on("data", (chunk) => {
  buffer += chunk;
  let idx;
  while ((idx = buffer.indexOf("\n")) >= 0) {
    const baris = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!baris) continue;
    const pesan = JSON.parse(baris);
    if (pesan.id !== undefined && menunggu.has(pesan.id)) {
      menunggu.get(pesan.id)(pesan);
      menunggu.delete(pesan.id);
    }
  }
});

let idBerikut = 1;
function kirim(method, params) {
  const id = idBerikut++;
  return new Promise((resolve, reject) => {
    menunggu.set(id, resolve);
    server.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
    setTimeout(() => reject(new Error(`Timeout menunggu ${method}`)), 10000);
  });
}
function notifikasi(method, params) {
  server.stdin.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n");
}

const ringkas = (label, obj) => console.log(`\n=== ${label} ===\n${JSON.stringify(obj, null, 2).slice(0, 1800)}`);

try {
  const init = await kirim("initialize", {
    protocolVersion: "2025-03-26",
    capabilities: {},
    clientInfo: { name: "uji-mcp-cek-resi", version: "0.1.0" },
  });
  ringkas("initialize", init.result);
  notifikasi("notifications/initialized", {});

  const tools = await kirim("tools/list", {});
  ringkas("tools/list", tools.result.tools.map((t) => t.name));

  const lacak = await kirim("tools/call", {
    name: "track_package",
    arguments: { courier: "jne", awb: "DEMO1234567890", phone_last5: "12345" },
  });
  ringkas("tools/call track_package (DEMO)", JSON.parse(lacak.result.content[0].text));

  const kurir = await kirim("tools/call", { name: "list_couriers", arguments: {} });
  const dataKurir = JSON.parse(kurir.result.content[0].text);
  ringkas("tools/call list_couriers", { provider_aktif: dataKurir.provider_aktif, mode: dataKurir.mode, jumlah_kurir: dataKurir.kurir.length, contoh: dataKurir.kurir.slice(0, 3) });

  const deteksi = await kirim("tools/call", {
    name: "detect_courier",
    arguments: { awb: "JP1234567890" },
  });
  ringkas("tools/call detect_courier", JSON.parse(deteksi.result.content[0].text));

  console.log("\nSEMUA UJI MCP LULUS");
} finally {
  server.kill();
}
