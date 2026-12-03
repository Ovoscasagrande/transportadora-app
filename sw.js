/* ============================================================================
   SERVICE WORKER DE DESREGISTRO
   ----------------------------------------------------------------------------
   Este arquivo NÃO guarda cache de nada. Ele existe com o mesmo nome (sw.js)
   do service worker antigo porque é assim que o navegador o substitui: o
   registro aponta para /sw.js, o navegador busca esse caminho, encontra este
   código e o instala no lugar do antigo.

   Ao instalar, ele:
     1. apaga todos os caches do app antigo;
     2. se desregistra;
     3. deixa de interceptar qualquer requisição.

   Sem isso, o celular de quem já usou o app antigo continuaria servindo a
   versão em cache — e a pessoa nunca cairia no app novo.
   ========================================================================== */

self.addEventListener('install', function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.keys().then(function (chaves) {
      return Promise.all(chaves.map(function (k) {
        return caches.delete(k).catch(function () {});
      }));
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    try {
      const chaves = await caches.keys();
      await Promise.all(chaves.map(function (k) {
        return caches.delete(k).catch(function () {});
      }));
    } catch (e) {}

    try {
      await self.clients.claim();
      const lista = await self.clients.matchAll({ type: 'window' });
      lista.forEach(function (c) {
        try { c.navigate('https://casagrande-empresas.vercel.app'); } catch (e) {}
      });
    } catch (e) {}

    try { await self.registration.unregister(); } catch (e) {}
  })());
});

/* Nenhum fetch handler: o navegador passa a ir direto na rede. */
