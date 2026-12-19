/* Offline engine regression tests. Run with npm test. No packages needed. */
const {readFileSync}=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const noop=()=>{};
const store=new Map(),events=[],elements={};
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},
 {get(t,k){return t[k]||((...args)=>{if(args.some(a=>typeof a==='number'&&!Number.isFinite(a)))throw Error('Invalid canvas argument for '+k)})}});
function element(id){
 return elements[id]??={id,width:150,height:150,open:false,style:{setProperty:noop},dataset:{},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},
  addEventListener:noop,setAttribute:noop,getContext:()=>ctx,clientWidth:1280,clientHeight:850,offsetWidth:175,offsetHeight:43,
  querySelector:element,querySelectorAll:()=>[],children:[],getBoundingClientRect(){return{top:element('game').clientHeight*.79,bottom:element('game').clientHeight*.13}},click(){this.onclick()}}
}
const doc={getElementById:element,querySelector:element,querySelectorAll:()=>[],addEventListener:noop,fonts:{ready:{then:noop}}};
const win={addEventListener:noop,location:{reload(){events.push('reload')}}};
const context=vm.createContext({document:doc,window:win,matchMedia:()=>({matches:false}),requestAnimationFrame:noop,performance,assert,console,
 Image:class {naturalWidth=1254;}, Path2D:class{}, localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},events,store});

const imgs=new Proxy({}, {get(t,k){return t[k]??=(new context.Image())}});
const boot={images:imgs,load:async()=>new context.Image(),playable:noop};
Object.assign(context,{GameBoot:boot,navigator:{connection:{saveData:true}}});
const bundle=readFileSync('tmp/full.js','utf8');
vm.runInContext(bundle,context,{filename:'full.js'});
vm.runInContext(`
let strikes=0,steps=0,actions=0;
const fb=feedback;
feedback=(...a)=>{strikes++;fb(...a)};
function run(n){
 for(let j=0;j<n;j++){
  integrate(1/120);steps++;
  if(j%8===0){drawFrame();hud()}
  assert(Number.isFinite(b.x+b.y+b.a+b.neck),'Invalid body at tool '+selected);
  assert(b.x>=-5&&b.x<W+5&&b.y<=floor+15,'out of play '+selected);
  assert(limbs.every(p=>Number.isFinite(p.x+p.y+p.vx+p.vy)),'Invalid joint');
  assert(burst.length<=160&&effects.length<20);
 }
}
function use(i,p=head()){
 selected=i;act(p);actions++
}
for(const [w,h] of [[1280,850],[375,812],[844,390],[320,560]]){
 canvas.clientWidth=w;canvas.clientHeight=h;layout();
 for(const i of tools.keys()){
  reset();let prior=strikes;use(i);run(Math.floor(scene.at*120)-1);
  assert.equal(strikes,prior,'Premature contact '+i);
  run(1000);assert.equal(strikes,prior+1,'Lost or duplicate contact '+i);
  assert.equal(scene,null);assert.equal(phase,'stand','Did not settle '+i);
  assert.equal(combo,1);assert.equal(comboTimer,0)
 }
 for(const key of Object.keys(recipes)){
  reset();profile.tricks=[];const [first,second]=key.split(':').map(Number);
  use(first);while(scene)run(1);use(second);
  for(let j=0;scene&&j<660;j++)run(1);
  assert(!scene,'Stuck during '+key);assert.equal(combo,2,'Combo expired '+key);
  assert(profile.tricks.includes(key),'Missed recipe '+key)
 }
 reset();use(12);run(264);assert(scene.frozen);let before=strikes;
 selected=8;repeatDown('key',head());stopPress();run(112);
 assert.equal(strikes,before+1);assert.equal(lastToolIndex,8);assert.equal(combo,2);
 reset();selected=6;repeatDown('space',head());run(376);stopPress();assert(combo>10);
 reset();for(let j=0;j<70;j++){
  use((j*7)%18,j%3===0?limbs[2]:head());
  if(j%9===3){canvas.clientWidth=h;canvas.clientHeight=w;layout()}
  if(j%9===7){canvas.clientWidth=w;canvas.clientHeight=h;layout()}
  run(59+j%31)
 }
 run(1260);assert(!scene&&!queued);assert.equal(phase,'stand')
}

assert.equal(wallet.hits,strikes);assert.equal(wallet.used.length,18);
const earnedMoney=profile.money;
assert(readyPrize(0));transact(2,0);transact(2,0);assert.equal(profile.money,earnedMoney+20);
const beforeStore=profile.money;transact(0,2);transact(0,0);transact(0,2);assert.equal(profile.money,beforeStore-65);assert.equal(wallet.wearing,2);
transact(1,0);assert.equal(wallet.perks[0],1);
profile.money=0;transact(0,1);assert(!wallet.closet.includes(1));
profile.money=54;profile.night=true;save();store.set(clipKey,'clip');store.set('unrelated','ok');
reboot();assert(!store.has(saveKey)&&!store.has(clipKey));assert.equal(store.get('unrelated'),'ok');
reboot(true);assert.equal(JSON.parse(store.get(saveKey)).money,54);assert.equal(store.get(clipKey),'clip');assert.equal(events.length,2);
assert.equal(Object.values(clips).filter(c=>c.group==='voice').length,60);
assert.equal(Object.values(clips).filter(c=>c.group==='fx').length,54);
console.log('Passed',steps,'simulation ticks,',actions,'input actions,',strikes,'contacts. All 18 tools, 10 combos, 4 layouts, reload & restore.');
`,context)
