// Deixa o site abrir sem internet. Com internet, busca sempre a versão mais nova.
const CACHE = 'remedios-do-ze-1';
const ARQUIVOS = ['./', 'css/estilo.css', 'js/dados.js', 'js/armazenamento.js', 'js/sincronizar.js', 'js/app.js',
  'fontes/fredoka.woff2', 'fontes/nunito-sans.woff2', 'icones/calopsita.svg', 'icones/icone-192.png', 'manifest.webmanifest'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS))); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('remedios-do-ze-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await fetch(e.request.url, { cache: 'no-cache', signal: AbortSignal.timeout(6000) });
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch { return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await c.match('./')) || Response.error(); }
  })());
});
