'use strict';
const {tag,book}={"tag":"33569683e68f59452660","book":{"index.html":"70c5e09a76ba0501ce17ccc8405d66791def4b6d714d4bd83fbc78824631ef32","manifest.webmanifest":"dadd54e936dd9462420eff062183cde4c47181963c4a5bd56bde28fadbd8ba7c","apple-touch-icon.png":"2ee878d5ff647a3955a525f54a6df219517c30a77746e118a7fff3ae73dbc4af","star-192.png":"aee2697b2e4e6620af7ef503343270e67918914496d0c93cce5a41f322702d40","star-512.png":"bfaa5700e0835eb842381a4e5459ea88b49c60aeec6dfeda8f48c23f43cae334","salon-04070c5516b4b9ba.bin":"04070c5516b4b9baa9c2e558c9b295285ccd11187c913d0ee0119c3f7ea6af6c","salon-513bb407ba1b8a5e.bin":"513bb407ba1b8a5e3598af828a043c26f84f6a104e1e1c5a9e8d94dc5cf4b9ce","salon-dd3cd084c1faf498.bin":"dd3cd084c1faf49806fddbed1da089f3cec88b8315ffdcff51b9bdf036a945e0","salon-0799cd6f8038077e.bin":"0799cd6f8038077e728b3ea1e52010431b34a1f4cbb1b8b4c8ecb5452a74c71f","salon-d79f4f33e91a5f75.bin":"d79f4f33e91a5f759d31a485f7bfc3d0a4ff67e158d7cf77e33b1ce3aafdd92d","salon-3866d16efc475a3d.bin":"3866d16efc475a3d85c56a582a1f6ef7fadefca2a059125c460a92696dd53d60","salon-7491851c0bdad514.bin":"7491851c0bdad5142b5d47cdd739013adb5b07a135c401b7dc470ba3c2e03f13","salon-ff46f4db0363200b.bin":"ff46f4db0363200b5e1c7791c1f4e32d5043b4512fccd1ef33b9c8a6d037e439","salon-de15b043d9241846.bin":"de15b043d92418464d7ba1b73b77bb3c6d7dd33cf36649f08ad99726ae7182ec","salon-3114a443ea1239d5.bin":"3114a443ea1239d56f5aabcb2342ed1fd7757adcfd5141ee0bb8398e40b60e35","salon-d1ef86b4ef24cfb3.bin":"d1ef86b4ef24cfb3f4673f7d0520a989954f3d77452b90c68a73fe2365878fbc","salon-4ee4beed240d9d3e.bin":"4ee4beed240d9d3e40fb240a4f16fe35784d897f68063a03bd733eef13104c32","salon-d5217398bf8d18ac.bin":"d5217398bf8d18ac8e29ac57f055ed223ebce25e2316c4bee6021b308ffa004a","salon-01a443682fb05340.bin":"01a443682fb053405cebdcce483a9361e0eeb1920923dc59296f6dd6c109fa56","salon-5db49be71843ddf5.bin":"5db49be71843ddf52becf444f7d49b016c65047b47f9f6a648e7dde466d7da89","salon-762256b29d9bc7f2.bin":"762256b29d9bc7f28fb7dac3be7199a72d97d424bacf916de39f56fb665a4eb3","salon-15e6706a0d7b5b2f.bin":"15e6706a0d7b5b2f627c25f58653cb14d325425295d508d54a98870229334eff","salon-105f01730886919a.bin":"105f01730886919a09cada5bcc3e0646b9211f40327ebcb928de83544d0d721f","salon-e3c02ab36d3e7472.bin":"e3c02ab36d3e7472905076a598a97839aa419f4faa774d61e0417178a4ad411e","salon-107886fefa517a58.bin":"107886fefa517a58c53f5165b8e5cfe30fe44b87504a58b29b885abf2cc284d6","salon-32a399de645a7414.bin":"32a399de645a7414699f46cd20bb0bed4c304f4a84927e44990144d99f8a1143","salon-bb08b008d0c5cf79.bin":"bb08b008d0c5cf790252d6c48dc8e373226f194adaa79420334d27d6fa411c65","salon-394f088121d1108b.bin":"394f088121d1108b116aad4b218df4706b1a959d4f6bcc6e5b4fea1ed428cbff","salon-c7cf9df441082d1d.bin":"c7cf9df441082d1ddd899e0196481a7898b89d1e3d4135678a8c39ec209659a7","salon-53fef4430d3f3ed7.bin":"53fef4430d3f3ed7a3cb2d5e646e7269c0877b3d0d3f2144a54c0c5b5de460b4"}};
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
