import http from "node:http";
import { networkInterfaces } from "node:os";
import { WebSocketServer, WebSocket } from "ws";
import { connect } from "./rooms.js";
import { readFile } from "node:fs/promises";
import path from "node:path";
const production = process.env.NODE_ENV === "production";
const server = http.createServer();
const vite = production
  ? null
  : await (
      await import("vite")
    ).createServer({
      server: { middlewareMode: true, ws: { server } },
      appType: "spa",
    });
const root = path.resolve("dist");
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};
server.on("request", async (req, res) => {
  if (vite) return vite.middlewares(req, res);
  try {
    const { pathname: raw, search } = new URL(req.url, "http://localhost");
    // On Render only the tables live here, the page is on GitHub Pages.
    if (process.env.SITE) {
      res.writeHead(302, { Location: process.env.SITE + search });
      return res.end();
    }
    const pathname = decodeURIComponent(raw);
    let file = path.resolve(root, "." + pathname);
    if (!file.startsWith(root + path.sep) && file !== root) throw Error();
    if (file === root) file = path.join(root, "index.html");
    let data;
    try {
      data = await readFile(file);
    } catch {
      file = path.join(root, "index.html");
      data = await readFile(file);
    }
    res.writeHead(200, {
      "Content-Type": mime[path.extname(file)] || "application/octet-stream",
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
const wss = new WebSocketServer({ noServer: true, maxPayload: 1 << 18 });
server.on("upgrade", (req, socket, head) => {
  const protocol = req.headers["sec-websocket-protocol"];
  if (vite && (protocol === "vite-hmr" || protocol === "vite-ping")) return;
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws, req));
});
const heartbeat = 30000;
// Friends cannot open "localhost", so a host playing on the server's own machine
// gets its address in the local network.
function lanAddress() {
  const found = Object.entries(networkInterfaces())
    .filter(([name]) => !/vEthernet|WSL|VirtualBox|VMware|Docker/i.test(name))
    .flatMap(([, list]) => list)
    .filter((a) => a.family === "IPv4" && !a.internal)
    .map((a) => a.address);
  const ip = found.find((a) => a.startsWith("192.168.")) ?? found[0];
  return ip ? "http://" + ip + ":" + server.address().port : null;
}
wss.on("connection", (ws, req) => {
  if (
    /^(localhost|127\.0\.0\.1)(:|$)/.test(req.headers.host ?? "") &&
    /^(::1|(::ffff:)?127\.)/.test(req.socket.remoteAddress ?? "")
  )
    ws.address = lanAddress;
  const link = connect(ws);
  ws.on("message", (raw) => link.message(raw.toString()));
  ws.on("close", link.close);
  ws.alive = true;
  ws.on("pong", () => (ws.alive = true));
});
// A sleeping laptop or lost Wi-Fi never sends "close", so silent sockets are dropped.
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) ws.terminate();
    ws.alive = false;
    if (ws.readyState === WebSocket.OPEN) ws.ping();
  }
}, heartbeat).unref();
const port = Number(process.env.PORT || 5173);
server.listen(port, "0.0.0.0", () =>
  console.log("City Estates: http://localhost:" + server.address().port),
);
