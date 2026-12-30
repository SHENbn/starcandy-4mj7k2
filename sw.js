'use strict';
const {tag,book}={"tag":"9f84fd27bdecca75d1c9","book":{"index.html":"dfe0fe75b0cc8dd7c2b3761e63c1849d5b1ff3c9a138e0e8b63c45d3c99e3756","manifest.webmanifest":"dadd54e936dd9462420eff062183cde4c47181963c4a5bd56bde28fadbd8ba7c","apple-touch-icon.png":"2ee878d5ff647a3955a525f54a6df219517c30a77746e118a7fff3ae73dbc4af","star-192.png":"aee2697b2e4e6620af7ef503343270e67918914496d0c93cce5a41f322702d40","star-512.png":"bfaa5700e0835eb842381a4e5459ea88b49c60aeec6dfeda8f48c23f43cae334","salon-341ada2587574c63.bin":"341ada2587574c63776c3f197f3f8d6a0bd335356e01e22f97d6474c2715dbf1","salon-b11c1d46450a471b.bin":"b11c1d46450a471ba7146548b7fa38784ee36c6f6a363eae065a971459a7f6b1","salon-7a390625c8780b2b.bin":"7a390625c8780b2b1de51e712691c350114f0bb2d2e3015cd07a8959e7082671","salon-9b2fc5b873d6073e.bin":"9b2fc5b873d6073e38c6010e7fc1cce30856cac2e4ef405fa72abe043352e84a","salon-8548652a97d16f46.bin":"8548652a97d16f464ca5360c8efb2fc8fc4093e50d0bf3463a44ef2d7def32cf","salon-356a16a4f13556cb.bin":"356a16a4f13556cbc293a1ebc3caa92f9fbba7721aa6c2c6996ff57cacc825e8","salon-99e508139b30f97b.bin":"99e508139b30f97b1686e5f08e3f1ce5788f5e222b6e9911ffb642caee0348e6","salon-30ea3690b6a4f4ee.bin":"30ea3690b6a4f4ee6ccca554fee9b624be374443daaa3f6c2788f82139bcda58","salon-d83d1415efc85c3c.bin":"d83d1415efc85c3cf98df9b9f15bcdb92836b3ae4aef8e569c604cb25bf51e3a","salon-9e49138e0cf353ad.bin":"9e49138e0cf353ad75f3487f069c1870c424ce40f81d363a03f4886d4777a62b","salon-cce3ee705836870a.bin":"cce3ee705836870aa1e5b6b89628ad83be034f28f0e1eb1892e02b989b0ce313","salon-abfdb9b15a1f62c4.bin":"abfdb9b15a1f62c4dadeaf8d934e3d4d19c0203cac634aadba9c708cd5ed643d","salon-a1c7730a5bb4f76d.bin":"a1c7730a5bb4f76de0ca08186fe8bc696fe8a76ccc7d68b361c980914fbc6676","salon-f34d6e29efd59673.bin":"f34d6e29efd59673cda953c485a7be6177bccf76e1183b1d3e98a7dc1966d056","salon-1a9b057ae01b38ae.bin":"1a9b057ae01b38aece453eef00e123e16ba4f7ee884cf0043283d4d747e40d16","salon-7c9c4023da153e6b.bin":"7c9c4023da153e6be1b6df4f2dd4b0b900a6944e622ab735bf3c0014b777aa7b","salon-f6c769423d0052f6.bin":"f6c769423d0052f6919482d54c23b4f9aa2d2af564c0d4ccb21530be1778581a","salon-7395d371b8124e73.bin":"7395d371b8124e7395f1f4fc3b99ee449b9cd73099689cfec59f6f2dc0f3a3bc","salon-18262828c2978977.bin":"18262828c2978977953fab373be0f9da2acfb13baca57ec550ac98b416e1e6db","salon-6033555b51a347da.bin":"6033555b51a347da894a1afc90df00a4191cc27e3694524e7599e5804ae85840","salon-cc121aead1bf6698.bin":"cc121aead1bf66985b158a2b9ebb2cdbcc35b90e739f10e8b0dfb50b9f258a5c","salon-7dd6b9f104135115.bin":"7dd6b9f1041351154250b1e80999a20fc5f650dfdd384e3e08888ee7d79fca5f","salon-80c1e84e3ac17793.bin":"80c1e84e3ac1779363d9a4c57252fd6390bc62fb517161da9f3240ffd19c12c9","salon-b30c4f6a9f45035c.bin":"b30c4f6a9f45035c3ddfad435f0be400616bd48710d3b8d0724129e3c3906ec6","salon-157b56e68c50b6e2.bin":"157b56e68c50b6e2bcff93f832c913ee9a1290f3d3923e5c8f298a311a556713"}};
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
 const fetchAsset=async f=>{
  const addr=url(f);
  const local=await c.match(addr);
  if(local&&await hash(local)===book[f])return;
  const r=await fetch(addr,{cache:'reload',redirect:'error',credentials:'omit'});
  if(!r.ok||r.type!=='basic'||await hash(r.clone())!==book[f])throw Error('incomplete release');
  await c.put(addr,r)
 };
 const queue=names.filter(f=>f!=='index.html');
 const lane=async()=>{while(queue.length)await fetchAsset(queue.shift())};
 await Promise.all([lane(),lane(),lane()]);
 await fetchAsset('index.html');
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
   if(hit&&await hash(hit.clone())===book[asset])return hit
  }catch{}
  const fresh=await fetch(addr,{cache:'reload',redirect:'error',credentials:'omit'});
  if(!fresh.ok||fresh.type!=='basic'||await hash(fresh.clone())!==book[asset])return Response.error();
  try{await (await caches.open(name)).put(addr,fresh.clone())}catch{}
  return fresh
 })())
});
