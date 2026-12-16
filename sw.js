const CACHE_NAME='hb-studio-shell-v39';
const APP_SHELL=['/','/index.html','/about.html','/styles.css','/engagement.css','/engagement.js','/observatory.css','/observatory.js','/app.js','/impact.js','/command-deck.js','/project-workspace.js','/learning-arena.js','/invention-workshop.js','/community-impact.js','/global-knowledge.js','/future-lab.js','/suite.js','/suite.css','/collaboration.js','/collaboration.css','/categories.js','/categories.css','/dashboard.css','/dashboard.js','/creator-studio.js','/vault.js','/vault.css','/universe.css','/universe.js','/hb-ai.css','/hb-ai.js','/manifest.webmanifest','/icon.svg'];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{const cache=await caches.open(CACHE_NAME);await Promise.allSettled(APP_SHELL.map(path=>cache.add(path)));await self.skipWaiting()})());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(key=>key.startsWith('hb-studio-shell-')&&key!==CACHE_NAME).map(key=>caches.delete(key)));await self.clients.claim()})());
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 if(request.mode==='navigate'){
  event.respondWith((async()=>{try{const response=await fetch(request);if(response.ok){const cache=await caches.open(CACHE_NAME);cache.put('/index.html',response.clone())}return response}catch(error){return (await caches.match('/index.html'))||Response.error()}})());
  return;
 }
 event.respondWith((async()=>{const isCodeAsset=/\.(css|js)$/.test(url.pathname);const cached=await caches.match(request);if(isCodeAsset){try{const response=await fetch(request);if(response.ok){const cache=await caches.open(CACHE_NAME);cache.put(request,response.clone())}return response}catch(error){return cached||Response.error()}}if(cached)return cached;try{const response=await fetch(request);if(response.ok&&url.pathname.match(/\.(svg|webmanifest)$/)){const cache=await caches.open(CACHE_NAME);cache.put(request,response.clone())}return response}catch(error){return cached||Response.error()}})());
});