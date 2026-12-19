/* Dantas Beauty PWA — troque VERSION a cada publicação para renovar o cache */
const VERSION = "db-v2-2026-12-19";
const SHELL = ["./","index.html","assets/css/app.css?v=20261219","assets/js/app.js?v=20261219","assets/data/catalogo.json",
 "manifest.webmanifest","icons/icon-192.svg","icons/icon-512.svg","icons/maskable-512.svg","icons/apple-touch-icon.svg",
 "assets/img/hero.svg","assets/img/cat-arabes.svg","assets/img/cat-perfumes.svg","assets/img/cat-splash.svg",
 "assets/img/cat-maquiagem.svg","assets/img/cat-cabelo.svg","assets/img/cat-infantil.svg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("db-v")&&k!==VERSION&&k!==VERSION+"-img").map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const req=e.request; if(req.method!=="GET")return;
  const url=new URL(req.url);
  if(req.mode==="navigate"){ // pagina: rede primeiro (catalogo novo), cache offline
    e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put("index.html",cp));return r;})
      .catch(()=>caches.match("index.html")));
    return;
  }
  if(url.pathname.endsWith("catalogo.json")){ // dados: rede primeiro, cache offline
    e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp));return r;})
      .catch(()=>caches.match(req)));
    return;
  }
  if(url.hostname==="cdn.vendizap.com"){ // fotos: cache primeiro, atualiza atras
    e.respondWith(caches.open(VERSION+"-img").then(async c=>{
      const hit=await c.match(req);
      const net=fetch(req).then(r=>{if(r.ok||r.type==="opaque")c.put(req,r.clone());return r;}).catch(()=>hit);
      return hit||net;
    }));
    return;
  }
  if(url.origin===location.origin){ // shell: cache primeiro, atualiza atras
    e.respondWith(caches.match(req).then(hit=>{
      const net=fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp));}return r;}).catch(()=>hit);
      return hit||net;
    }));
  }
});
