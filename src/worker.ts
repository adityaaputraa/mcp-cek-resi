import type { ProviderLacak } from "./types.js";
import { DAFTAR_TOOL, VERSI, jalankanTool } from "./tools.js";
import { providerDemo } from "./providers/demo.js";
import { buatProviderBinderByte } from "./providers/binderbyte.js";
import { buatProviderApipedia } from "./providers/apipedia.js";

/**
 * Endpoint MCP publik (Cloudflare Workers, Streamable HTTP stateless, JSON).
 *
 * Handler JSON-RPC MCP ditulis langsung tanpa SDK agar bundle Worker kecil;
 * transport stdio lokal tetap memakai SDK resmi (src/server.ts). Metode yang
 * didukung: initialize, ping, tools/list, tools/call, notifikasi diabaikan
 * dengan 202 sesuai spesifikasi Streamable HTTP.
 *
 * BYO-key: data live memakai API key milik pengguna sendiri, dikirim
 * per-request lewat header dan TIDAK disimpan/dicatat server:
 *   x-binderbyte-api-key: <key pengguna>
 *   x-apipedia-token: <token pengguna>
 * Tanpa header key, track_package mengembalikan data contoh berlabel DEMO.
 * Server tidak memegang API key siapa pun.
 */

const MAKS_BODY = 16384;
const BATAS_PER_MENIT = 60;
const PROTOKOL_DIDUKUNG = ["2025-06-18", "2025-03-26", "2024-11-05"];

// Rate limit best-effort per IP per isolate Worker (tanpa penyimpanan).
const ember = new Map<string, { jendela: number; jumlah: number }>();
function kenaBatas(ip: string): boolean {
  const jendela = Math.floor(Date.now() / 60000);
  const b = ember.get(ip);
  if (!b || b.jendela !== jendela) {
    ember.set(ip, { jendela, jumlah: 1 });
    if (ember.size > 10000) ember.clear();
    return false;
  }
  b.jumlah += 1;
  return b.jumlah > BATAS_PER_MENIT;
}

const CORS: Record<string, string> = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, DELETE, OPTIONS",
  "access-control-allow-headers":
    "content-type, accept, mcp-session-id, mcp-protocol-version, last-event-id, x-binderbyte-api-key, x-apipedia-token",
  "access-control-expose-headers": "mcp-session-id, mcp-protocol-version",
  "access-control-max-age": "86400",
};

function denganHeader(respons: Response): Response {
  const h = new Headers(respons.headers);
  for (const [k, v] of Object.entries(CORS)) h.set(k, v);
  h.set("cache-control", "no-store");
  h.set("x-content-type-options", "nosniff");
  h.set("referrer-policy", "no-referrer");
  return new Response(respons.body, { status: respons.status, headers: h });
}

function json(data: unknown, status = 200): Response {
  return denganHeader(
    new Response(JSON.stringify(data), {
      status,
      headers: { "content-type": "application/json; charset=utf-8" },
    }),
  );
}

function kunciValid(nilai: string | null): string | undefined {
  const k = nilai?.trim();
  if (!k || k.length < 8 || k.length > 200 || /\s/.test(k)) return undefined;
  return k;
}

function providerDariHeader(request: Request): ProviderLacak {
  const binderbyte = kunciValid(request.headers.get("x-binderbyte-api-key"));
  if (binderbyte) return buatProviderBinderByte(binderbyte);
  const apipedia = kunciValid(request.headers.get("x-apipedia-token"));
  if (apipedia) return buatProviderApipedia(apipedia);
  return providerDemo;
}

interface PesanRpc {
  jsonrpc?: unknown;
  id?: string | number | null;
  method?: unknown;
  params?: Record<string, unknown>;
}

function hasilRpc(id: string | number | null, result: unknown) {
  return { jsonrpc: "2.0", id, result };
}
function galatRpc(id: string | number | null, code: number, message: string) {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

async function tanganiPesan(provider: ProviderLacak, pesan: PesanRpc): Promise<object | null> {
  const id = pesan.id ?? null;
  const method = typeof pesan.method === "string" ? pesan.method : "";
  const params = pesan.params ?? {};
  // Notifikasi (tanpa id) tidak dibalas.
  if (pesan.id === undefined) return null;

  switch (method) {
    case "initialize": {
      const diminta = typeof params.protocolVersion === "string" ? params.protocolVersion : "";
      return hasilRpc(id, {
        protocolVersion: PROTOKOL_DIDUKUNG.includes(diminta) ? diminta : "2025-03-26",
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "mcp-cek-resi", version: VERSI },
        instructions:
          "Track Indonesian parcel shipments. Use list_couriers for courier codes, detect_courier when the courier is unknown, and track_package to track. JNE requires phone_last5. Live data uses the caller's own provider API key header; without it results are labelled DEMO sample data.",
      });
    }
    case "ping":
      return hasilRpc(id, {});
    case "tools/list":
      return hasilRpc(id, { tools: DAFTAR_TOOL });
    case "tools/call": {
      const nama = typeof params.name === "string" ? params.name : "";
      if (!DAFTAR_TOOL.some((t) => t.name === nama)) {
        return galatRpc(id, -32602, `Tool tidak dikenal: ${nama}`);
      }
      try {
        return hasilRpc(id, await jalankanTool(provider, nama, params.arguments ?? {}));
      } catch (e) {
        return galatRpc(id, -32602, e instanceof Error ? e.message : "Parameter tidak valid.");
      }
    }
    default:
      return galatRpc(id, -32601, `Method tidak didukung: ${method}`);
  }
}

const LANDING = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>mcp-cek-resi — Indonesian parcel tracking for AI agents</title>
<meta name="description" content="Track packages from dozens of Indonesian couriers through MCP. A public Model Context Protocol endpoint for AI agents.">
<style>body{font-family:system-ui,sans-serif;max-width:44rem;margin:3rem auto;padding:0 1.25rem;line-height:1.6;color:#111}code,pre{background:#f4f4f5;border-radius:.375rem}code{padding:.1rem .35rem}pre{padding:1rem;overflow-x:auto}a{color:#2563eb}</style>
</head><body>
<h1>mcp-cek-resi</h1>
<p>Track packages from dozens of Indonesian couriers through MCP — JNE, J&amp;T,
SiCepat, SPX, AnterAja, POS Indonesia, TIKI, Ninja Xpress, Lion Parcel, and more,
directly inside your AI agent.</p>
<h2>Endpoint</h2>
<pre>POST /mcp   (Streamable HTTP, stateless)
GET  /health</pre>
<h2>Connect your AI agent</h2>
<pre>{
  "mcpServers": {
    "cek-resi": {
      "url": "https://mcp-cek-resi.adityaarta085.workers.dev/mcp",
      "headers": { "x-binderbyte-api-key": "your-api-key" }
    }
  }
}</pre>
<p>Live tracking runs on your own free provider key
(<a href="https://binderbyte.com/docs/resi">BinderByte</a> via
<code>x-binderbyte-api-key</code>, or
<a href="https://www.apipedia.id/docs/lacak-resi">APIPedia</a> via
<code>x-apipedia-token</code>), sent per request and never stored.
Tools: <code>track_package</code>, <code>list_couriers</code>,
<code>detect_courier</code>.</p>
<p>Open source (MIT): <a href="https://github.com/adityaaputraa/mcp-cek-resi">github.com/adityaaputraa/mcp-cek-resi</a></p>
</body></html>`;

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return denganHeader(new Response(null, { status: 204 }));
    }
    if (url.pathname === "/" && request.method === "GET") {
      return denganHeader(
        new Response(LANDING, { headers: { "content-type": "text/html; charset=utf-8" } }),
      );
    }
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ status: "ok", service: "mcp-cek-resi", version: VERSI, transport: "streamable-http", tools: DAFTAR_TOOL.map((t) => t.name) });
    }
    if (url.pathname !== "/mcp") {
      return json({ error: "Not found. MCP endpoint: POST /mcp — health: GET /health" }, 404);
    }
    if (request.method !== "POST") {
      // Stateless JSON mode: tidak ada stream SSE server-ke-client.
      return json(galatRpc(null, -32000, "Method not allowed. Use POST /mcp."), 405);
    }

    const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
    if (kenaBatas(ip)) {
      return json(galatRpc(null, -32000, "Rate limit exceeded. Try again in a minute."), 429);
    }
    const teks = await request.text();
    if (teks.length > MAKS_BODY) {
      return json(galatRpc(null, -32600, "Request body too large."), 413);
    }
    let muatan: unknown;
    try {
      muatan = JSON.parse(teks);
    } catch {
      return json(galatRpc(null, -32700, "Parse error: body harus JSON-RPC 2.0."), 400);
    }

    const provider = providerDariHeader(request);
    const daftar = Array.isArray(muatan) ? muatan : [muatan];
    const balasan: object[] = [];
    for (const pesan of daftar) {
      if (!pesan || typeof pesan !== "object") {
        balasan.push(galatRpc(null, -32600, "Invalid Request."));
        continue;
      }
      const r = await tanganiPesan(provider, pesan as PesanRpc);
      if (r) balasan.push(r);
    }
    if (balasan.length === 0) return denganHeader(new Response(null, { status: 202 }));
    return json(Array.isArray(muatan) ? balasan : balasan[0]);
  },
};
