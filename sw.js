"use strict";

const base = new URL(self.registration.scope);
const cachePrefix = "dar-za-dusata:" + base.pathname + ":";
const appCache = cachePrefix + "v1";
const home = new URL("./index.html", base).href;
const shell = ["./index.html", "./install.js", "./manifest.webmanifest", "./icon-192.svg", "./icon-512.svg"]
  .map(path => new URL(path, base).href);

self.addEventListener("install", event => {
  event.waitUntil(caches.open(appCache).then(cache => cache.addAll(
    shell.map(url => new Request(url, {cache: "reload"}))
  )));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(cachePrefix) && name !== appCache) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;

  if (request.mode === "navigate" && (url.pathname === base.pathname || url.pathname === new URL(home).pathname)) {
    // Keep HTML and its assets on the same version when a new worker is waiting.
    event.respondWith(caches.open(appCache).then(async cache => (await cache.match(home)) || fetch(request)));
  } else if (shell.includes(url.href)) {
    event.respondWith(caches.open(appCache).then(async cache => (await cache.match(request)) || fetch(request)));
  }
});
