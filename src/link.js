// Files of public/. A site may live in a folder, as on GitHub Pages.
export const file = (path) => (import.meta.env?.BASE_URL ?? "/") + path;

// "npm run build:pages" makes a site without a server: the table is run by the
// player's own browser, so there are only bots to play with.
export const local = import.meta.env?.VITE_LOCAL === "1";

export class LocalSocket {
  readyState = 0;
  constructor() {
    import("../rooms.js").then(
      ({ connect }) => {
        if (this.readyState) return;
        this.readyState = 1;
        this.table = connect({
          readyState: 1,
          send: (data) => queueMicrotask(() => this.onmessage?.({ data })),
          close: () => this.close(),
        });
        this.onopen?.();
      },
      () => this.close(),
    );
  }
  send(data) {
    queueMicrotask(() => this.table.message(data));
  }
  close() {
    if (this.readyState === 3) return;
    this.readyState = 3;
    this.table?.close();
    queueMicrotask(() => this.onclose?.());
  }
}
export const openSocket = () =>
  local
    ? new LocalSocket()
    : new WebSocket(
        (location.protocol === "https:" ? "wss:" : "ws:") +
          "//" +
          location.host,
      );
