const C='as-v3';
const FILES=['./','index.html','game.js','manifest.webmanifest','icon-192.png','icon-512.png','og.png','plevne.mp3','music2.mp3','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
// audio players ask for parts of a file, so cut the saved copy to size
async function part(req){const hit=await caches.match(req.url,{ignoreSearch:true});if(!hit)return fetch(req);
 const buf=await hit.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range'))||[],from=+m[1]||0,to=m[2]?Math.min(+m[2],buf.byteLength-1):buf.byteLength-1;
 return new Response(buf.slice(from,to+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${from}-${to}/${buf.byteLength}`,'Content-Length':to-from+1,'Accept-Ranges':'bytes'}})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 if(r.headers.has('range'))return e.respondWith(part(r));
 e.respondWith(fetch(r).then(x=>{if(x.status===200||x.type==='opaque'){const copy=x.clone();caches.open(C).then(c=>c.put(r,copy))}return x}).catch(()=>caches.match(r,{ignoreSearch:true})))});
