// Files of public/. A site may live in a folder, as on GitHub Pages.
export const file = (path) => (import.meta.env?.BASE_URL ?? "/") + path;

// Where the tables are. Undefined: on the server that gave this page. The site on
// GitHub Pages names another one in .env.pages; with an empty line there it has no
// server at all, and there are only bots to play with.
export const server = import.meta.env?.VITE_SERVER;
export const local = server === "";

// Nobody else can come to such a game, so that site runs it in the browser, even
// while a free server is asleep.
export const alone = (m) =>
  m.type === "create"
    ? !!m.demo
    : m.type === "restore" && m.save?.seats?.length === 1;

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
export const openSocket = (own = local) =>
  own
    ? new LocalSocket()
    : new WebSocket((server || location.origin).replace(/^http/, "ws"));
