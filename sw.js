const cache = "englearn-v9";
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(cache)
      .then((c) =>
        c.addAll([
          "./",
          "app.js",
          "toeic.js",
          "toeic.css",
          "stories.js",
          "shop.js",
          "reading.js",
          "arena.js",
          "review.js",
          "muses.png",
          "lofi.png",
          "pet1.png",
          "credits.txt",
          "rewards.css",
          "bean.png",
          "mochi.png",
          "luna.png",
          "bean.gif",
          "mochi.gif",
          "luna.gif",
          "supabase.js",
          "account.js",
          "welcome.js",
          "welcome.css",
          "progress.js",
          "vocab.js",
          "catalog.js",
          "arcade.js",
          "extra.css",
          "sources.txt",
          "config.js",
          "style.css",
          "icons.js",
          "fonts.css",
          "lessons.js",
          "friend.svg",
          "icon.png",
          "small.png",
          "manifest.webmanifest",
        ]),
      ),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (
    new URL(req.url).search ||
    req.method !== "GET" ||
    new URL(req.url).origin !== location.origin
  )
    return;
  event.respondWith(
    fetch(req)
      .then(async (r) => {
        if (r.ok) {
          const c = await caches.open(cache);
          await c.put(req, r.clone());
        }
        return r;
      })
      .catch(() => caches.match(req)),
  );
});
self.addEventListener("push", (e) =>
  e.waitUntil(
    self.registration.showNotification("EngLearn", {
      body: "Đến giờ ôn tiếng Anh! Dành 5 phút chơi cùng mình nhé.",
      icon: "icon.png",
      tag: "daily",
    }),
  ),
);
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(clients.openWindow(self.registration.scope));
});
