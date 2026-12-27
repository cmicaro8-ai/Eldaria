// guarda o jogo inteiro no aparelho; a lista e a versão são preenchidas por ferramentas/iphone.js
const V = 'eldaria-__VERSAO__', L = __LISTA__;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
let indo = null;
const avisa = async (d) => { for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage({ eld: 1, ...d }); };
const guarda = async () => {
  const c = await caches.open(V), tem = new Set((await c.keys()).map(r => r.url)); if (tem.size >= L.length) return;
  let n = tem.size;
  for (const f of L) { const u = new URL(f, self.registration.scope).href; if (tem.has(u)) continue; const r = await fetch(u, { cache: 'reload' }); if (!r.ok) throw new Error(f); await c.put(u, r); n++; await avisa({ feito: Math.min(n, L.length), total: L.length }); }
  for (const k of await caches.keys()) if (k.startsWith('eldaria-') && k !== V) await caches.delete(k); // a versão antiga só sai quando a nova está completa
};
self.addEventListener('message', e => { if (e.data === 'guarda') e.waitUntil(indo ||= guarda().catch(() => avisa({ erro: 1 })).finally(() => { indo = null; })); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const u = new URL(e.request.url); u.search = ''; u.hash = ''; if (u.href === self.registration.scope) u.pathname += 'index.html';
  e.respondWith((async () => { const c = await caches.open(V); return (await c.match(u.href)) || fetch(e.request).catch(() => caches.match(u.href)).then(r => r || Response.error()); })());
});
