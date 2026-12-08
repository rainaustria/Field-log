const C='field-log-v3';
const idb=k=>new Promise(res=>{const r=indexedDB.open('fieldlog',1);r.onupgradeneeded=()=>{r.result.createObjectStore('kv');r.result.createObjectStore('media')};r.onsuccess=()=>{try{const g=r.result.transaction('media','readonly').objectStore('media').get(k);g.onsuccess=()=>res(g.result||null);g.onerror=()=>res(null)}catch(e){res(null)}};r.onerror=()=>res(null)});
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const keep=(req,res)=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(req,cp))}return res};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  const mm=u.origin===location.origin&&/\/m\/([^/]+)$/.exec(u.pathname);
  if(mm){const k=decodeURIComponent(mm[1]);if(k==='__ping'){e.respondWith(new Response(null,{status:204,headers:{'x-fl':'1'}}));return}
    e.respondWith(idb(k).then(b=>b?new Response(b,{headers:{'Content-Type':b.type||'application/octet-stream','Content-Length':String(b.size),'Cache-Control':'private, max-age=31536000, immutable'}}):new Response('',{status:404})));return}
  if(r.mode==='navigate'){
    e.respondWith(new Promise(res=>{let done=false;const cached=()=>caches.match('./index.html').then(m=>m||caches.match('./'));
      const t=setTimeout(()=>cached().then(m=>{if(m&&!done){done=true;res(m)}}),3500);
      fetch(r,{cache:'no-cache'}).then(x=>{clearTimeout(t);if(x.ok){const cp=x.clone();caches.open(C).then(c=>c.put('./index.html',cp))}if(!done){done=true;res(x)}}).catch(()=>{clearTimeout(t);cached().then(m=>{if(!done){done=true;res(m||Response.error())}})})}));return}
  if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>keep(r,x))))}
});
