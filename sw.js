// Keeps INI opening offline. Only the app's own files are cached; data calls go straight to the server.
const CACHE='ini-v10';
const SHELL=['./','index.html','app.js','supabase.js','manifest.webmanifest','fonts/schibsted-latin.woff2','fonts/schibsted-latin-ext.woff2','icons/apple-touch-icon-v2.png','icons/icon-192-v2.png','icons/icon-512-v2.png','icons/favicon-v2.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ini-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Network first, skipping the browser's own cache, so a new version shows on the next open; the cache is only used offline.
self.addEventListener('fetch',e=>{
  const r=e.request;const u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(Promise.race([fetch(r,{cache:'no-cache'}),new Promise((_,no)=>setTimeout(no,5000))])
    .then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r.mode==='navigate'?'index.html':r,copy))}return res})
    .catch(()=>caches.match(r.mode==='navigate'?'index.html':r)));
});
