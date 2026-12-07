// Service worker mínimo: hace la app instalable.
// Las notas siempre se piden al servidor.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", () => {});