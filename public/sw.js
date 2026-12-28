/* RéviseBF — service worker unique : mode hors ligne + notifications push.
   Pour forcer une mise à jour du cache chez tous les élèves, change VERSION. */
const VERSION = "v6";
const CACHE_PAGES = `revisebf-pages-${VERSION}`;
const CACHE_STATIC = `revisebf-static-${VERSION}`;
const MAX_STATIC = 400;

const COQUILLE = ["/", "/manifest.webmanifest", "/logo-v2-192.png", "/logo-v2-512.png", "/logo-v2-maskable-512.png", "/logo-v2-48.png", "/logo-v2-apple-180.png", "/favicon.ico"];
const SONS = ["/sons/music.mp3", "/sons/cheer-short.mp3", "/sons/cheer-long.mp3", "/sons/fail.mp3", "/sons/boo-short.mp3", "/sons/boo-long.mp3"];
// Pages qu'on ne garde jamais en copie (liens reçus par e-mail, appels serveur).
const JAMAIS_EN_CACHE = ["/confirmation", "/reset-password", "/mot-de-passe-oublie", "/_serverFn", "/api/"];

/* ---------- Installation / activation ---------- */
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_STATIC);
    await Promise.allSettled(COQUILLE.map(async (u) => {
      const r = await fetch(u, { cache: "reload" });
      if (r.ok && !r.redirected) await cache.put(u, r);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const garder = [CACHE_PAGES, CACHE_STATIC];
    for (const k of await caches.keys()) {
      if (k.startsWith("revisebf-") && !garder.includes(k)) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

/* ---------- Messages venant de la page ---------- */
self.addEventListener("message", (event) => {
  const type = event.data && event.data.type;
  if (type === "SKIP_WAITING") self.skipWaiting();
  if (type === "PRECHARGER") event.waitUntil(precharger(event.data.sons !== false));
});

/** Télécharge en arrière-plan tous les fichiers de l'appli (et les sons) pour l'usage hors ligne. */
async function precharger(avecSons) {
  const cache = await caches.open(CACHE_STATIC);
  let liste = [];
  try {
    const r = await fetch("/precache-manifest.json", { cache: "no-cache" });
    if (r.ok) liste = await r.json();
  } catch (e) { /* pas de liste : le cache se remplira au fil des visites */ }
  for (const u of [...COQUILLE, ...liste, ...(avecSons ? SONS : [])]) {
    try {
      if (await cache.match(u)) continue;
      const r = await fetch(u);
      if (r.ok && !r.redirected) await cache.put(u, r);
    } catch (e) { return; /* connexion coupée : on réessaiera à la prochaine ouverture */ }
  }
  await limiter(cache);
}

async function limiter(cache) {
  const cles = await cache.keys();
  for (let i = 0; i < cles.length - MAX_STATIC; i++) await cache.delete(cles[i]);
}

/* ---------- Réseau ---------- */
function pasEnCache(pathname) { return JAMAIS_EN_CACHE.some((p) => pathname.startsWith(p)); }

function avecDelai(request, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("délai dépassé")), ms);
    fetch(request).then((r) => { clearTimeout(t); resolve(r); }, (e) => { clearTimeout(t); reject(e); });
  });
}

function pageHorsLigne() {
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RéviseBF</title></head>
<body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px;text-align:center;background:#fff;color:#111">
<div><h1 style="color:#047a32">📡 Pas de connexion</h1><p>Cette page n'a pas encore été enregistrée sur ton téléphone.<br>Reconnecte-toi une fois à Internet, puis réessaie.</p>
<button onclick="location.reload()" style="background:#047a32;color:#fff;border:0;border-radius:12px;padding:12px 20px;font-size:16px">Réessayer</button></div></body></html>`;
  return new Response(html, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

/** Pages : réseau d'abord (toujours à jour), copie locale si pas d'Internet. */
async function page(request) {
  const url = new URL(request.url);
  const cle = new Request(url.origin + url.pathname);
  const cache = await caches.open(CACHE_PAGES);
  try {
    const copie = pasEnCache(url.pathname) ? undefined : await cache.match(cle);
    const rep = await avecDelai(request, copie ? 2500 : 8000);
    if (rep.ok && !rep.redirected && !pasEnCache(url.pathname)) cache.put(cle, rep.clone());
    return rep;
  } catch (e) {
    return (await cache.match(cle)) || (await caches.match("/")) || pageHorsLigne();
  }
}

/** Fichiers au nom unique (/assets/…) : copie locale d'abord. */
async function cachePremier(request) {
  const cache = await caches.open(CACHE_STATIC);
  const trouve = await cache.match(request);
  if (trouve) return trouve;
  const rep = await fetch(request);
  if (rep.ok && !rep.redirected) { cache.put(request, rep.clone()); }
  return rep;
}

/** Autres fichiers (images, icônes…) : copie locale tout de suite, mise à jour en arrière-plan. */
async function copieEtMiseAJour(request, event) {
  const cache = await caches.open(CACHE_STATIC);
  const trouve = await cache.match(request);
  const maj = fetch(request).then((rep) => {
    if (rep.ok && !rep.redirected) cache.put(request, rep.clone());
    return rep;
  });
  if (trouve) { event.waitUntil(maj.catch(() => {})); return trouve; }
  return maj;
}

/** Sons : le lecteur audio demande des morceaux (Range), qu'on ne peut pas stocker tels quels. */
async function son(request) {
  const cache = await caches.open(CACHE_STATIC);
  const url = new URL(request.url);
  const trouve = await cache.match(url.pathname);
  const plage = request.headers.get("range");
  if (trouve) return plage ? decouper(trouve, plage) : trouve;
  try {
    const rep = await fetch(request);
    if (rep.status === 200 && !plage) cache.put(url.pathname, rep.clone());
    return rep;
  } catch (e) {
    return new Response(null, { status: 503 });
  }
}

async function decouper(cached, plage) {
  const buf = await cached.arrayBuffer();
  const taille = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(plage);
  let debut = 0, fin = taille - 1;
  if (m) {
    if (m[1] === "" && m[2] !== "") { debut = Math.max(0, taille - parseInt(m[2], 10)); }
    else { if (m[1] !== "") debut = parseInt(m[1], 10); if (m[2] !== "") fin = Math.min(parseInt(m[2], 10), taille - 1); }
  }
  if (debut > fin || debut >= taille) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${taille}` } });
  }
  return new Response(buf.slice(debut, fin + 1), {
    status: 206,
    headers: {
      "Content-Type": cached.headers.get("Content-Type") || "audio/mpeg",
      "Content-Range": `bytes ${debut}-${fin}/${taille}`,
      "Content-Length": String(fin - debut + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // Supabase, Firebase, polices : on ne touche pas
  if (url.pathname.startsWith("/_vercel/") || url.pathname === "/sw.js" || url.pathname === "/precache-manifest.json" || (pasEnCache(url.pathname) && request.mode !== "navigate")) return;

  if (request.mode === "navigate") { event.respondWith(page(request)); return; }
  if (url.pathname.startsWith("/assets/")) { event.respondWith(cachePremier(request)); return; }
  if (url.pathname.startsWith("/sons/")) { event.respondWith(son(request)); return; }
  if (/\.(png|jpg|jpeg|webp|svg|ico|webmanifest|css|js|woff2?)$/i.test(url.pathname)) {
    event.respondWith(copieEtMiseAJour(request, event));
  }
});

/* ---------- Notifications push ---------- */
self.addEventListener("push", (event) => {
  let p = {};
  try { p = event.data ? event.data.json() : {}; } catch (e) { p = { notification: { body: event.data ? event.data.text() : "" } }; }
  const n = p.notification || {};
  const d = p.data || {};
  const lien = d.url || (p.fcmOptions && p.fcmOptions.link) || "/classique";
  event.waitUntil(self.registration.showNotification(n.title || d.title || "RéviseBF", {
    body: n.body || d.body || "",
    icon: "/logo-v2-192.png",
    badge: "/logo-v2-48.png",
    vibrate: [200, 100, 200],
    silent: false,
    tag: d.tag || undefined,
    data: { url: lien },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const cible = new URL(data.url || "/classique", self.location.origin);
  const chemin = cible.pathname + cible.search;
  event.waitUntil((async () => {
    const fenetres = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of fenetres) {
      await c.focus();
      c.postMessage({ type: "OUVRIR", url: chemin }); // la page change d'écran sans recharger
      return;
    }
    await self.clients.openWindow(cible.href);
  })());
});
