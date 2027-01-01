// Keeps INI opening offline. Only the app's own files are cached; data calls go straight to the server.
const CACHE='ini-v18';
const SHELL=['./','index.html','app.js','supabase.js','manifest.webmanifest','fonts/schibsted-latin.woff2','fonts/schibsted-latin-ext.woff2','icons/apple-touch-icon-v2.png','icons/icon-192-v2.png','icons/icon-512-v2.png','icons/favicon-v2.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ini-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Network first, skipping the browser's own cache, so a new version shows on the next open. Offline, or after 5 seconds on a slow line, the saved copy is used;
// the download carries on and is saved, so the next load has it. With no saved copy, wait for the network.
self.addEventListener('fetch',e=>{
  const r=e.request;const u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  const key=r.mode==='navigate'?'index.html':r;
  const net=fetch(r,{cache:'no-cache'});
  e.waitUntil(net.then(res=>{if(res.ok){const copy=res.clone();return caches.open(CACHE).then(c=>c.put(key,copy))}}).catch(()=>{}));
  e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,5000))]).catch(()=>caches.match(key).then(hit=>hit||net)));
});
