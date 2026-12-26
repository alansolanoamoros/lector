const V='lector-v75', FILES=["./", "index.html", "i18n.js", "manifest.webmanifest", "icono-sombrero-192.png", "icono-sombrero-512.png", "tx-papel-claro.png", "tx-papel-oscuro.png", "tx-puntos-claro.png", "tx-puntos-oscuro.png", "tx-lino-claro.png", "tx-lino-oscuro.png", "lib/pdf.min.js", "lib/pdf.worker.min.js", "lib/mammoth.browser.min.js", "iconos/azul.png", "iconos/verde.png", "iconos/morado.png", "iconos/rojo.png", "iconos/naranja.png", "iconos/grafito.png", "iconos/plateado.png", "iconos/dorado.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n!=='lector-share'&&n!=='lector-ultimo'&&n!=='lector-biblio').map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method==='POST'&&url.pathname.endsWith('/share')){
    e.respondWith((async()=>{
      const f=(await e.request.formData()).get('doc');
      if(f)await (await caches.open('lector-share')).put('shared-file',new Response(f,{headers:{'content-type':f.type,'x-name':encodeURIComponent(f.name)}}));
      return Response.redirect('./?shared=1',303);
    })());
    return;
  }
  if(e.request.method!=='GET')return;
  if(url.pathname.endsWith('.mp4'))return; // videos de la carátula: los pide el navegador por partes
  const saved=()=>caches.match(e.request,{ignoreSearch:true});
  if(url.origin!==location.origin){e.respondWith(saved().then(r=>r||fetch(e.request)));return}
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(async r=>{
    if(!r.ok)return (await saved())||r;
    const copy=r.clone();e.waitUntil(caches.open(V).then(c=>c.put(e.request,copy)));return r;
  }).catch(saved));
});
