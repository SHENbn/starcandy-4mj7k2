'use strict';
const {tag,book,payload}={"tag":"75a240112a2cce906ad6","book":{"index.html":"6f42d2cbbf1ab23e809197a51b8b3a3c7ed765c2334a5571d1e2dd970cfaada6","manifest.webmanifest":"dadd54e936dd9462420eff062183cde4c47181963c4a5bd56bde28fadbd8ba7c","apple-touch-icon.png":"2ee878d5ff647a3955a525f54a6df219517c30a77746e118a7fff3ae73dbc4af","star-192.png":"aee2697b2e4e6620af7ef503343270e67918914496d0c93cce5a41f322702d40","star-512.png":"bfaa5700e0835eb842381a4e5459ea88b49c60aeec6dfeda8f48c23f43cae334","salon-03d92cf7ccdbde21.bin":"03d92cf7ccdbde21f7f523e2fa9369472f4958d6cefb8d9bf926eac57aad0fce"},"payload":"salon-03d92cf7ccdbde21.bin"};
const base=self.registration.scope;
const prefix='salon-private '+base+' ';
const name=prefix+tag;
const names=Object.keys(book);
const url=f=>f==='index.html'?base:new URL(f,base).href;
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const hash=async r=>hex(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()));
let saving;

async function check(){
 if(!(await caches.has(name)))return false;
 const all=new Set((await (await caches.open(name)).keys()).map(r=>r.url));
 return names.every(f=>all.has(url(f)))
}

async function save(){
 const c=await caches.open(name);
 for(const f of [...names.filter(f=>f!=='index.html'),'index.html']){
  const addr=url(f);
  const local=await c.match(addr);
  if(local&&await hash(local)===book[f])continue;
  const r=await fetch(addr,{cache:'reload',redirect:'error',credentials:'omit'});
  if(!r.ok||r.type!=='basic'||await hash(r.clone())!==book[f])throw Error('incomplete release');
  await c.put(addr,r)
 }
 if(!(await check()))throw Error('offline storage unavailable');
}
async function ready(){
 if(await check())return;
 if(!saving)saving=save().finally(()=>saving=null);
 await saving
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 await save();
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()){
  if(key!==name&&key.startsWith(prefix)&&/^[0-9a-f]{20}$/.test(key.slice(prefix.length)))await caches.delete(key)
 }
 await self.clients.claim()
})()));
self.addEventListener('message',event=>{
 if(event.data!=='salon:verify'||!event.source||event.source.type!=='window'||!event.source.url.startsWith(base))return;
 event.waitUntil((async()=>{
  let ok=false;try{await ready();ok=true}catch{}
  event.source.postMessage({type:'salon:saved',tag,ok})
 })())
});
self.addEventListener('fetch',event=>{
 const r=event.request;
 if(r.method!=='GET')return;
 const u=new URL(r.url);
 u.hash='';u.search='';
 const addr=u.href===new URL('index.html',base).href?base:u.href;
 const asset=names.find(f=>url(f)===addr);
 if(!asset)return;
 event.respondWith((async()=>{
  // Check all executable documents on every launch, even offline.
  try{
   const hit=await caches.match(addr,{cacheName:name});
   if(hit&&(asset===payload||await hash(hit.clone())===book[asset]))return hit
  }catch{}
  const fresh=await fetch(addr,{cache:'reload',redirect:'error',credentials:'omit'});
  if(!fresh.ok||fresh.type!=='basic'||await hash(fresh.clone())!==book[asset])return Response.error();
  try{await (await caches.open(name)).put(addr,fresh.clone())}catch{}
  return fresh
 })())
});
