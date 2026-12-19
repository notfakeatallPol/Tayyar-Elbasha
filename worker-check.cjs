const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const origin='https://example.invalid/',events={},stores=new Map();
let offline=false,claimed=false,skip=false,requests=0;
const scope={
 self:{location:new URL('sw.js',origin),registration:{scope:origin},clients:{async claim(){claimed=true}},skipWaiting:async()=>{skip=true},addEventListener:(e,cb)=>events[e]=cb},URL,
 caches:{
  async open(k){
   if(!stores.has(k))stores.set(k,new Map());
   const cache=stores.get(k);
   return {put:async(k,v)=>cache.set(k,v),match:async k=>cache.get(k)}
  },async keys(){return Array.from(stores.keys())},async delete(k){return stores.delete(k)}
 },
 async fetch(file){
  requests++;
  if(offline)throw Error('Offline');
  let f=new URL(file.url||file);
  assert.equal(f.origin,new URL(origin).origin);
  const data=fs.readFileSync('dist/'+(f.pathname.slice(1)||'index.html'));
  return {ok:true,data,headers:{get:()=>/(\.html|\/)$/.test(file)?'text/html':'octet/stream'}}
 }
};
function event(name,request){
 let res;events[name]({request,waitUntil(v){res=v},respondWith(v){res=v}});return res
}
vm.runInNewContext(fs.readFileSync('dist/sw.js','utf8'),scope);
(async()=>{
 await event('install');await event('activate');
 const paths=fs.readdirSync('dist/assets',{recursive:true}).map(f=>'assets/'+f).filter(f=>fs.statSync('dist/'+f).isFile());
 assert(claimed&&skip);assert.equal(requests,paths.length+1);
 offline=true;
 for(const file of ['','index.html?from=link',...paths]){
  const response=await event('fetch',{method:'GET',mode:file.startsWith('assets/')?'cors':'navigate',url:origin+file});
  assert.deepEqual(response.data,fs.readFileSync('dist/'+(file.startsWith('assets/')?file:'index.html')))
 }
 for(const url of ['https://gc.zgo.at/count.js','https://example.goatcounter.com/counter/TOTAL.json',origin+'other']){
  assert.equal(event('fetch',{method:'GET',mode:'cors',url}),undefined)
 }
 console.log('Passed opt-in service worker install, activation, offline navigation, all',paths.length,'assets byte-for-byte, external exclusions')
})().catch(e=>{console.error(e);process.exit(1)})
