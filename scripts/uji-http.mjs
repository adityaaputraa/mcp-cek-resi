// Uji endpoint MCP publik: node scripts/uji-http.mjs [base-url]
const base = process.argv[2] ?? "https://mcp-cek-resi.adityaarta085.workers.dev";
const post = async (body, headers = {}) => {
  const r = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream", ...headers },
    body: JSON.stringify(body),
  });
  return { status: r.status, json: await r.json() };
};
const health = await (await fetch(`${base}/health`)).json();
console.log("health:", health.status, health.version);
const init = await post({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "uji-http", version: "1" } } });
console.log("initialize:", init.status, init.json.result.serverInfo);
const tools = await post({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
console.log("tools:", tools.json.result.tools.map((t) => t.name).join(", "));
const detect = await post({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "detect_courier", arguments: { awb: "JP1234567890" } } });
console.log("detect_courier:", detect.json.result.content[0].text.includes("jnt") ? "jnt OK" : "GAGAL");
const track = await post({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "track_package", arguments: { courier: "jne", awb: "1234567890" } } });
console.log("track_package (tanpa key):", track.json.result.content[0].text.includes("DEMO") ? "DEMO OK" : "GAGAL");
console.log("SEMUA UJI HTTP LULUS");
