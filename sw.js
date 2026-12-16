// Offline support: use the network when possible, the saved copy otherwise.
const CACHE = "mots-v9";
const FILES = [
  "./", "index.html", "styles.css", "words.js", "words-1.js", "words-2.js", "words-3.js", "words-4.js", "words-5.js", "words-6.js", "words-7.js", "words-8.js", "words-9.js", "sentences.js", "sentences-2.js", "sentences-3.js", "conjugate.js", "logic.js", "practice.js", "fide.js", "app.js",
  "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png",
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
