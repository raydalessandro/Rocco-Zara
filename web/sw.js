// L'app dei bambini funziona anche senza rete. Pagina e dati: prima la rete, poi la copia.
// Disegni, voci e film: subito la copia, e intanto si guarda se ce n'è una più nuova.
// La sala di regia non passa di qui: legge sempre dal vivo.
const COPIA = 'rocco-zara-1';
const BASE = ['./', 'manifest.webmanifest', 'mondo/dati.js', 'mondo/mondo.webp', 'mondo/coppia.webp', 'mondo/nube_0.webp',
  'icone/logo.webp', 'icone/favicon-48.png', 'icone/icona-192.png', 'fonts/fraunces-latin.woff2', 'fonts/hanken-latin.woff2'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(COPIA).then((c) => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n !== COPIA) await caches.delete(n);
  await self.clients.claim();
})()));

// Mette da parte i file che mancano, uno alla volta, senza fermarsi se uno non arriva.
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data?.scorta)) return;
  e.waitUntil((async () => {
    const c = await caches.open(COPIA);
    for (const u of e.data.scorta) if (!(await c.match(u))) await c.add(u).catch(() => {});
  })());
});

const nuova = async (req) => {
  const r = await fetch(req, { cache: 'no-cache' });
  if (r.ok) await (await caches.open(COPIA)).put(req, r.clone());
  return r;
};

/** Video e audio chiedono un pezzo per volta: dal file intero si ritaglia il pezzo. */
async function pezzo(r, range) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!m || r.status !== 200) return r;
  const b = await r.blob();
  const da = m[1] ? Number(m[1]) : Math.max(0, b.size - Number(m[2]));
  const a = m[1] && m[2] ? Math.min(Number(m[2]), b.size - 1) : b.size - 1;
  if (da > a) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${b.size}` } });
  return new Response(b.slice(da, a + 1), { status: 206, headers: {
    'Content-Type': r.headers.get('Content-Type') || '', 'Content-Length': String(a - da + 1),
    'Content-Range': `bytes ${da}-${a}/${b.size}`, 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const via = u.pathname;
  const pagina = via === '/' || via === '/index.html';
  if (pagina || via === '/mondo/dati.js' || via === '/manifest.webmanifest') {
    const chiave = pagina ? '/' : via;
    e.respondWith(nuova(chiave).catch(async () => (await caches.match(chiave)) || Response.error()));
  } else if (/^\/(mondo|icone|fonts)\//.test(via)) {
    e.respondWith((async () => {
      const copia = await caches.match(via);
      const fresca = nuova(via);
      if (copia) e.waitUntil(fresca.catch(() => {}));
      const r = copia || await fresca;
      const range = e.request.headers.get('range');
      return range ? pezzo(r, range) : r;
    })());
  }
});
