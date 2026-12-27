/* Service worker mínimo: permite instalar o app (PWA). Não guarda nada em cache: sempre usa a versão mais nova da internet. */
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).catch(()=>new Response('Sem conexão com a internet. Conecte-se e tente de novo.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})))});
