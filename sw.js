const root=self.registration.scope,prefix='daybloom-',cacheName=prefix+'licensed-1'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const r=await fetch(root,{cache:'reload',redirect:'error'})
 if(!r.ok||!(await r.clone().text()).includes('Daybloom has moved'))throw Error('Waiting for migration page')
 await (await caches.open(cacheName)).put(root,r)
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);u.search='';u.hash=''
 if(e.request.method==='GET'&&['','index.html','install/','install/index.html'].some(p=>root+p===u.href))e.respondWith(fetch(e.request).then(r=>{if(!r.ok)throw Error();return r}).catch(async()=> (await caches.open(cacheName)).match(root)))
})
