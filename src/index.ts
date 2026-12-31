#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import type { ProviderLacak } from "./types.js";
import { buatServer } from "./server.js";
import { providerDemo } from "./providers/demo.js";
import { buatProviderBinderByte } from "./providers/binderbyte.js";
import { buatProviderApipedia } from "./providers/apipedia.js";

/**
 * MCP server cek resi ekspedisi Indonesia (transport stdio, lokal).
 * Provider dari environment variable milik pengguna sendiri:
 * BINDERBYTE_API_KEY / APIPEDIA_TOKEN; tanpa key = mode demo.
 * Endpoint publik: lihat src/worker.ts (Cloudflare Workers, BYO-key header).
 */
function pilihProvider(): ProviderLacak {
  if (process.env.CEK_RESI_DEMO === "1") return providerDemo;
  const binderbyte = process.env.BINDERBYTE_API_KEY?.trim();
  if (binderbyte) return buatProviderBinderByte(binderbyte);
  const apipedia = process.env.APIPEDIA_TOKEN?.trim();
  if (apipedia) return buatProviderApipedia(apipedia);
  return providerDemo;
}

async function main() {
  const provider = pilihProvider();
  const server = buatServer(provider);
  await server.connect(new StdioServerTransport());
  console.error(`mcp-cek-resi berjalan (stdio), provider aktif: ${provider.nama}`);
}

main().catch((e) => {
  console.error("mcp-cek-resi gagal start:", e);
  process.exit(1);
});
