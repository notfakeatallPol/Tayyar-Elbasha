'use strict';
const $=s=>document.getElementById(s), canvas=$('game'), ctx=canvas.getContext('2d'), stage=$('stage');
const {sin,cos,min,max,abs,hypot,atan2,PI}=Math, rand=(a,b)=>a+(b-a)*Math.random(), clamp=(x,a,b)=>max(a,min(b,x)), pick=a=>a[Math.floor(Math.random()*a.length)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const tools=[
 {name:'بوكس',desc:'بوكس سريع يزقّه الناحية التانية',gain:9,cost:0},
 {name:'شبشب',desc:'شبشب يلفّ الباشا في الهوا',gain:13,cost:0},
 {name:'طماطم',desc:'رَشّة طماطم من تلات حبات',gain:8,cost:0},
 {name:'ختم',desc:'ختم مرفوض ينزّله الأرض',gain:15,cost:0},
 {name:'كهربا',desc:'صاعقة تنطّط الباشا وتزوّد الهيصة',gain:18,cost:40},
 {name:'تعويم',desc:'موجة تعوّم الباشا فوق السطح',gain:20,cost:90},
 ...arsenal
];
const chatter=['لسّه عالهوا؟','إحنا وصلنا لفين؟','السطح ده ناقصه مطلع كوبري.'];
const groups=[[0,1,2,3,4,5],[6,7,8,10,11,16],[12,14,13,9,15,17]];
let page=2;
// A full restart clears this game's two keys only. The previous slot is reversible.
const saveKey='bashaEG.v1',clipKey='bashaEG.fridge',backupKey='bashaEG.beforeRestart';
function priorSave(){try{return JSON.parse(localStorage.getItem(backupKey))}catch{return null}}
function reboot(restore=false){
 releaseAll();mixer.halt();
 try{
  if(restore){
   const old=priorSave();if(!old)return;
   localStorage.setItem(saveKey,old.data);
   if(old.clip)localStorage.setItem(clipKey,old.clip);else localStorage.removeItem(clipKey);
   localStorage.removeItem(backupKey)
  }else{
   const clip=localStorage.getItem(clipKey);
   const hasChanges=profile.money||wallet.hits||wallet.closet.length>1||wallet.perks.some(Boolean)||wallet.claimed.length||profile.best||profile.seen.length>1||profile.night||profile.mute||profile.owned.includes(4)||profile.owned.includes(5)||clip||profile.track!=='shuffle'||profile.talk!=='mix'||Object.keys(profile.levels||{}).length>0;
   if(hasChanges||!priorSave())localStorage.setItem(backupKey,JSON.stringify({data:JSON.stringify(profile),clip}));
   localStorage.removeItem(saveKey);localStorage.removeItem(clipKey)
  }
 }catch(e){
  if(e.name==='QuotaExceededError'){
   notice('مفيش مساحة لحفظ نسخة من التقدّم، فسيبناه زي ما هو.',3);return
  }
 }
 window.location.reload()
}
let profile={money:0,owned:[0,1,2,3],mute:false,best:0};
try{const data=JSON.parse(localStorage.getItem('bashaEG.v1'));if(data&&Number.isFinite(data.money)&&Array.isArray(data.owned))Object.assign(profile,data)}catch{}
function save(){try{localStorage.setItem('bashaEG.v1',JSON.stringify(profile))}catch{}}
profile.owned=[...new Set([0,1,2,3,...profile.owned.filter(n=>Number.isInteger(n)&&tools[n])])];
for(let i=6;i<tools.length;i++)if(!profile.owned.includes(i))profile.owned.push(i);
profile.seen=[...new Set([0,...(Array.isArray(profile.seen)?profile.seen:[]).filter(n=>Number.isInteger(n)&&heads[n])])];profile.track??='shuffle';profile.talk??='mix';
profile.tricks=Array.isArray(profile.tricks)?profile.tricks.filter(id=>Object.hasOwn(recipes,id)):[];
if(!profile.levels||typeof profile.levels!=='object')profile.levels={};
let selected=12, W,H,z,dpr,floor,ceiling,clock=0,b,limbs,grab=null,phase='stand',airTime=0;
let burst=[],effects=[],stains=[],wave=0,shock=0,shake=0,blink=0,after=0,last=0,combo=0,power=0,turbo=0,cd=0,wallCD=0;
let hint=true,chatAt=6,bubbleTill=0,toastTill=0,stampTime=0,wasReady=false;
const info=$('info'), toolbar=$('tools'), bal=$('balance'), bank=$('bank');
// The v1 balance remains authoritative. All new state is in a single optional field.
const fmtCash=new Intl.NumberFormat('ar-EG-u-nu-arab');
const digits=n=>fmtCash.format(n);
const looks=[['بدلة المؤتمر',0],['بدلة المشير',180],['تريننج الصبح',65]];
const upgrades=[
 ['كومبو أطول','نص ثانية زيادة بين الضربات',[35,85,180]],
 ['هيصة أطول','ثانيتين زيادة بضعف الفلوس',[50,110,200]],
 ['حافز الإنتاج','جنيهين زيادة كل خامس ضربة',[45,95,160]]
];
function getWallet(raw={}){
 raw=raw||{};
 const list=(l,n)=>[...new Set((Array.isArray(l)?l:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<n))];
 const keep=v=>Number.isSafeInteger(v)&&v>=0?v:0;
 const closet=list([0,...list(raw.closet,looks.length)],looks.length);
 return {closet,wearing:closet.includes(raw.wearing)?raw.wearing:0,
  perks:upgrades.map((a,j)=>min(a[2].length,keep(raw.perks?.[j]))),
  hits:keep(raw.hits),used:list(raw.used,tools.length),claimed:list(raw.claimed,5),
  rounds:min(keep(raw.rounds),Math.floor(keep(raw.hits)/50))}
}
const wallet=profile.economy=getWallet(profile.economy);
const missions=[
 ['أول عشرة','اعمل ١٠ ضربات',10,20,()=>wallet.hits],
 ['إيدك سريعة','وصّل الكومبو لـ ٨',8,30,()=>profile.best],
 ['جرّب حظك','استخدم ٥ أدوات مختلفة',5,35,()=>wallet.used.length],
 ['الخلطة السرية','اكتشف خلطتين في الألبوم',2,45,()=>profile.tricks.length],
 ['غيّر وشك','افتح ١٢ ريأكشن',12,60,()=>profile.seen.length],
 ['قبض آخر الشهر','مكافأة كل ٥٠ ضربة',50,40,()=>wallet.hits-50*wallet.rounds]
];
const readyPrize=j=>missions[j]&&!wallet.claimed.includes(j)&&missions[j][4]()>=missions[j][2];
const hasPrize=()=>missions.some((_,j)=>readyPrize(j));
const turboSeconds=()=>8+2*wallet.perks[1];
let turboStart=8;
function refreshWallet(){
 const amount=digits(profile.money),reward=hasPrize();
 bal.textContent=amount;
 bank.classList.toggle('rich',amount.length>5);
 bank.classList.toggle('reward',reward);
 bank.setAttribute('aria-label','الدكّان، معاك '+amount+' جنيه'+(reward?'، ليك مكافأة':''));
 bank.title=reward?'ليك مكافأة في المهمات! (B)':'الدكّان والمهمات (B)';
 bank.querySelector('.bankPlus').textContent=reward?'!':'+'
}
function transact(tab,j){
 let price=0,note='';
 if(tab===0){
  if(!looks[j]||wallet.wearing===j)return;
  if(!wallet.closet.includes(j)){
   price=looks[j][1];if(profile.money<price)return;
   wallet.closet.push(j)
  }
  wallet.wearing=j;note='لبست '+looks[j][0]
 }else if(tab===1){
  if(j===upgrades.length){
   if(turbo>0||profile.money<35)return;
   price=35;turbo=turboStart=turboSeconds();power=0;charge();note='الهيصة هتبدأ أول ما ترجع للّعب'
  }else{
   price=upgrades[j]?.[2][wallet.perks[j]];
   if(price===undefined||profile.money<price)return;
   wallet.perks[j]++;note='اترقّيت للمستوى '+digits(wallet.perks[j])
  }
 }else if(tab===2){
  if(!readyPrize(j))return;
  if(j===missions.length-1)wallet.rounds++;else wallet.claimed.push(j);
  price=-missions[j][3];note='استلمت '+digits(-price)+' جنيه'
 }else return;
 profile.money-=price;save();refreshWallet();mixer.cash();return note
}
function shop(){
 if(info.open)return;
 info.classList.add('shop');
 panel('دكّان الباشا','<div id="pocket"></div><div id="aisles"></div><div id="goods"></div><small id="receipt" role="status"></small>','نرجع للّعب');
 const action=(j,text,locked=false)=>'<button class="deal" data-item="'+j+'" '+(locked?'disabled':'')+'>'+text+'</button>';
 const priceTag=n=>'<bdi>'+digits(n)+'</bdi> ج';
 const row=(title,detail,button,extra='')=>'<div class="offer"><div><b>'+title+'</b><small>'+detail+'</small>'+extra+'</div>'+button+'</div>';
 function aisle(tab,note=''){
  const scroller=$('details'),top=note?scroller.scrollTop:0;
  $('pocket').innerHTML=coinArt+'<bdi>'+digits(profile.money)+'</bdi> جنيه';
  $('aisles').innerHTML=['اللبس','التطوير','المهمات'].map((s,n)=>'<button aria-pressed="'+(tab===n)+'">'+s+(n===2&&hasPrize()?'<em>!</em>':'')+'</button>').join('');
  [...$('aisles').children].forEach((el,n)=>el.onclick=()=>aisle(n));
  const goods=$('goods');goods.classList.toggle('looks',tab===0);
  if(tab===0){
   goods.innerHTML=[0,2,1].map(j=>{
    const [name,cost]=looks[j],wear=wallet.wearing===j,own=wallet.closet.includes(j);
    return '<div class="outfit '+(wear?'on':'')+'"><canvas width="240" height="240"></canvas><strong>'+name+'</strong>'+
     action(j,wear?'لابسها ✓':own?'البسها':priceTag(cost),wear||(!own&&cost>profile.money))+'</div>'
   }).join('');
   goods.querySelectorAll('canvas').forEach((c,n)=>thumb(c,suits[[0,2,1][n]]))
  }else if(tab===1){
   goods.innerHTML=upgrades.map(([name,tip,costs],j)=>{
    const level=wallet.perks[j],price=costs[level];
    return row(name+' <bdi class="level">'+digits(level)+' / ٣</bdi>',tip,action(j,price?priceTag(price):'اكتمل ✓',!price||price>profile.money))
   }).join('')+row('هيصة فورية','لمرّة واحدة، ضعف الفلوس لمدة '+digits(turboSeconds())+' ثواني',action(3,turbo?'شغّالة':priceTag(35),!!turbo||profile.money<35))
  }else{
   goods.innerHTML=missions.map((m,j)=>j).sort((a,b)=>Number(readyPrize(b))-Number(readyPrize(a))||Number(wallet.claimed.includes(a))-Number(wallet.claimed.includes(b))).map(j=>{
    const [name,desc,goal,bonus,read]=missions[j],done=wallet.claimed.includes(j),n=min(goal,read());
    return row(name+' <bdi class="level">'+digits(n)+' / '+digits(goal)+'</bdi>',desc,action(j,done?'استلمت ✓':(readyPrize(j)?'خد ':'')+priceTag(bonus),!readyPrize(j)),
     '<div class="goal"><i style="width:'+n/goal*100+'%"></i></div>')
   }).join('')
  }
  for(const el of goods.querySelectorAll('button'))el.onclick=()=>{
   const message=transact(tab,+el.dataset.item);
   if(message){drawFrame();aisle(tab,message)}
  };
  $('receipt').textContent=note||['اشتري الطقم مرّة والبسه وقت ما تحب.','كل ترقية ليها ٣ مستويات.','دوس على المكافأة الصفرا عشان تقبض.'][tab];
  scroller.scrollTop=top
 }
 aisle(hasPrize()?2:0)
}

bank.onclick=shop;
info.addEventListener('close',()=>info.classList.remove('shop'));
function audioOn(){if(!profile.mute)mixer.init()}
function muteButton(){
 $('sound').innerHTML=sounds[+profile.mute];$('sound').setAttribute('aria-label',profile.mute?'شغّل الصوت':'اقفل الصوت')
}
$('sound').onclick=mixer.toggle;
$('audioPanel').onclick=mixer.soundboard;
info.addEventListener('close',mixer.exit);
muteButton();
document.querySelector('.coin').innerHTML=coinArt;refreshWallet();
function renderBar(){
 const ids=groups[page];
 for(const el of $('pages').children)el.setAttribute('aria-pressed',String(+el.dataset.page===page));
 toolbar.innerHTML=ids.map((i,n)=>{
  const t=tools[i],locked=!profile.owned.includes(i);
  return '<button class="tool t'+i+' '+([13,14,17].includes(i)?'wide ':'')+(selected===i?'selected':locked?'locked':'')+'" aria-pressed="'+(selected===i)+'" title="'+t.desc+'" aria-label="'+t.name+(locked?'، افتح بـ '+t.cost+' جنيه':'')+'">'+
  '<span class="art">'+(icons[i]||'<canvas width="220" height="220"></canvas>')+'</span><span class="title">'+t.name+'</span>'+
  (locked?'<span class="lock">'+lockArt+'</span><span class="price">'+coinArt+t.cost+'</span>':'<span class="key">'+(n+1)+'</span>')+'</button>'
 }).join('');
 [...toolbar.children].forEach((el,n)=>{
  const id=ids[n];el.onclick=()=>select(id);
  if(id>=6)thumb(el.querySelector('canvas'),props[tools[id].prop]);
  el.onpointerenter=()=>anticipate(id)
 })
}
function flip(n){
 if(info.open||n===page)return;
 audioOn();page=n;choose(groups[n][0]);
}
for(const btn of $('pages').children)btn.onclick=()=>flip(+btn.dataset.page);
function theme(){
 stage.classList.toggle('night',!!profile.night);
 $('night').innerHTML=profile.night?sunIcon:moonIcon;
 $('night').title=profile.night?'طلّع الشمس':'ليالي القاهرة';
 $('night').setAttribute('aria-pressed',String(!!profile.night))
}
let changingSky=false;
$('night').onclick=async()=>{
 if(changingSky)return;
 audioOn();changingSky=true;
 const target=!profile.night;
 try{
  await GameBoot.sky(target);
  profile.night=target;theme();save();mixer.effect('coin',.48)
 }catch{notice('مقدرناش نحمّل الخلفية. جرّب تاني.')}
 finally{changingSky=false}
};
$('album').onclick=album;
theme();collection();

function choose(i){
 anticipate(i);mixer.warm(i);
 cancelGrab();stopPress();queued=null;selected=i;loseHint();renderBar();mixer.effect('tap',.75);notice(tools[i].desc,1.4);
}
function select(i){
 if(info.open)return;
 audioOn();const t=tools[i];
 if(profile.owned.includes(i)){choose(i);return}
 let ok=t.cost<=profile.money;
 panel('افتح '+(i===4?'الكهربا':'التعويم'),icons[i]+'<p>'+t.desc+'</p><p>معاك '+digits(profile.money)+' جنيه</p>'+(ok?'':'<p>فاضلك '+(t.cost-profile.money)+' جنيه. كمّل لعب عشان تجمعهم!</p>'),ok?'افتح بـ '+t.cost+' جنيه':'كمّل لعب',()=>{
 if(ok&&!profile.owned.includes(i)&&profile.money>=t.cost){
  profile.owned.push(i);profile.money-=t.cost;refreshWallet();save();choose(i);mixer.openTool()
 }})
}
function panel(title,body,label,action){
 cancelGrab();stopPress();queued=null;mixer.halt();$('details').scrollTop=0;$('heading').textContent=title;$('details').innerHTML=body;$('ok').textContent=label;
 $('ok').onclick=()=>{audioOn();info.close();action?.()};info.showModal()
}
$('help').onclick=()=>{panel('بتتلعب إزاي؟',(priorSave()?'<button id="restoreSave">استرجع آخر حفظ</button>':'')+'<p>اختار مجموعة وبعدين أداة. دوس في أي حتة أو فضّل دايس عشان تكرّر الضرب. عشان ترمي الباشا، اسحبه من راسه أو إيده أو رجله وسيبه بسرعة.</p><p>جرّب التلاجة واضغط على التلج عشان تكسّره بدري. ولّع النار وجرّب التعويم بعدها. الريأكشنات وخلطات الأدوات هتلاقيهم في الألبوم تحت اسم اللعبة.</p><p>دوس على الجنيهات عشان تشتري لبس وترقّي الكومبو والهيصة. علامة ! معناها إن ليك مكافأة في المهمات. الهيصة بتضاعف المكسب، والكهربا والتعويم بتشتريهم من الكلاسيك.</p><p>دوس على الكاميرا عشان تحفظ اللقطة على جهازك.</p><p>زر ↻ بيبدأ اللعبة من الصفر. تقدر تسترجع آخر حفظ من هنا على نفس الجهاز لو التخزين متاح.</p><p>أعلى كومبو ×'+profile.best+'</p><small>١–٦ للأدوات · Q و E للمجموعات · Space اضرب · R ابدأ من الصفر · M كتم · S الأصوات · B الدكّان · P تصوير · N ليل ونهار</small><p><small>لعبة ساخرة. الفقاعات إفيهات مكتوبة للّعبة، والمقاطع الصوتية مقتطفات من تسجيلات عامة.</small></p>','يلا نلعب');
 GameBoot.offlineOption($('details'));
 const restore=$('restoreSave');if(restore)restore.onclick=()=>reboot(true)
};

info.querySelector('.exit').onclick=()=>info.close();
info.addEventListener('click',e=>{if(e.target===info)info.close()});
function notice(text,seconds=1.5){$('toast').textContent=text;$('toast').classList.add('on');toastTill=clock+seconds}
function say(text,secs=1.6){
 $('bubble').textContent=text;$('bubble').classList.add('on');bubbleTill=clock+secs;chatAt=clock+rand(5.8,8.8)
}
function loseHint(){hint=false;$('hint').style.opacity=0}
function charge(){
 const value=Math.round(turbo?turbo*100/turboStart:power);
 $('charge').setAttribute('aria-valuenow',value);$('fill').style.width=value+'%';$('percent').textContent=turbo?Math.ceil(turbo)+' ث':value+'%';
 $('powerName').textContent=turbo?'هيصة ×٢':'عدّاد الهيصة';stage.classList.toggle('turbo',turbo>0)
}
function earn(gain,x,y,tool=-1){
 if(shootNext)contactFrame=true;
 const wasReward=hasPrize();
 if(tool>=0){
  wallet.hits++;
  if(!wallet.used.includes(tool))wallet.used.push(tool)
 }
 combo=comboTimer>0?combo+1:1;comboTimer=1.75+.5*wallet.perks[0];last=clock;
 profile.best=max(combo,profile.best);mixer.score(combo);
 const earned=(1+min(4,Math.floor(combo/4))+(combo%5===0?2*wallet.perks[2]:0))*(turbo>0?2:1);
 profile.money+=earned;refreshWallet();save();
 bank.style.transform='scale(1.1)';
 if(combo>1){
  const c=$('combo');c.textContent='×'+combo;c.classList.remove('on');void c.offsetWidth;c.classList.add('on')
 }
 if(!turbo){
 power+=gain;
 if(power>=100){turbo=turboStart=turboSeconds();power=0;notice('هيصة! جنيهاتك ×٢',1.65);mixer.feast();
}
 charge()
 }
 const available=tools.some((t,i)=>!profile.owned.includes(i)&&profile.money>=t.cost&&profile.money-earned<t.cost);
 if(!wasReward&&hasPrize())notice('ليك مكافأة! دوس على الجنيهات',1.8);
 else if(available)notice('معاك كفاية تفتح أداة جديدة!',2)
}
renderBar();
const spots=[[-73,47],[73,47],[-33,106],[33,106]];
function pose(x,y){
 const c=cos(b.a),s=sin(b.a);return {x:b.x+x*c-y*s,y:b.y+x*s+y*c}
}
function head(){return pose(42*sin(b.neck),-119+40*(1-cos(b.neck))+b.duck)}
function place(){
 b={x:W/2,y:floor-122,vx:0,vy:0,a:0,w:0,neck:0,nw:0,duck:0,dv:0};
 limbs=spots.map(([x,y])=>({...pose(x,y),vx:0,vy:0}));
 phase='stand';airTime=0
}
function layout(){
 const oldW=W,oldFloor=floor;

 const width=canvas.clientWidth,height=canvas.clientHeight;
 if(width<=0||height<=0)return;
 dpr=min(2,window.devicePixelRatio||1);canvas.width=Math.floor(width*dpr);canvas.height=Math.floor(height*dpr);
 z=min(height*.425/312,width*.535/208);W=width/z;H=height/z;
 const rect=$('dock').getBoundingClientRect();
 floor=min(H*.768,rect.top/z-19);ceiling=max(H*(width<height?.18:.111),$('charge').getBoundingClientRect().bottom/z+5);
 if(floor-ceiling<355){z=max(.065,(floor-ceiling)*z/355);W=width/z;H=height/z;floor=min(H*.768,rect.top/z-19);ceiling=max(H*(width<height?.18:.111),$('charge').getBoundingClientRect().bottom/z+5)}
 const hintEl=$('hint');
 hintEl.style.left=min(width-hintEl.offsetWidth-width*.045,width*.5+z*149)+'px';
 hintEl.style.top=(floor-(width<height?397:292))*z+'px';
 hintEl.style.visibility=width<height&&floor-ceiling<424?'hidden':'';
 if(!b){place();return}
 const dx=clamp(b.x*W/oldW,98,W-98)-b.x,dy=floor-oldFloor;
 if(Math.abs(dx)+Math.abs(dy)<.0001)return;
 releaseAll();
 for(const p of [b,...limbs,...effects,...burst,...stains,...marks,scene?.origin,scene?.contact,scene?.entry,scene?.target,scene?.drop]){
  if(p){p.x+=dx;p.y+=dy}
 }
 if(scene){
  scene.dest+=dx;
  if(scene.fanX!==undefined){scene.fanX+=dx;scene.fanY+=dy}
  if(scene.i===12&&!scene.hit)scene.at=.78+.54*Math.sqrt(unit((head().y-84+141)/(floor+141)));
  if(scene.i===15&&!scene.hit)scene.at=.06+.556*Math.sqrt(unit((head().y-80+59)/(floor+59)))
 }
 if(rising)rising.x+=dx;
 if(!scene&&phase==='stand')b.y=floor-122
}
function reset(){
 cancelGrab();stopPress();cancelScene();clearStatus();resetMotion();place();burst=[];effects=[];stains=[];wave=shock=shake=blink=after=combo=power=turbo=cd=wallCD=stampTime=0;last=-10;hint=true;
 bank.style.transform='';$('hint').style.opacity=1;$('bubble').classList.remove('on');$('combo').classList.remove('on');$('toast').classList.remove('on');chatAt=clock+7;charge();
}
$('reset').onclick=()=>reboot();
function fly(){
 if(phase!=='flying'){phase='flying';airTime=0;rising=null}
}
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/z,y:(e.clientY-r.top)/z}}
function grabPart(p){
 const nodes=[head(),b,...limbs],radii=[81,61,32,32,35,35];
 let best=Infinity,id=-1;
 nodes.forEach((n,i)=>{let d=hypot(n.x-p.x,n.y-p.y)/radii[i];if(d<best&&d<1.15){id=i;best=d}});
 if(id<0&&abs(p.x-b.x)<67&&abs(p.y-b.y)<100)id=1;return id
}
function cancelGrab(){
 if(grab?.held){fly();airTime=0}
 grab=null;canvas.classList.remove('hold')
}
let press=null;
function stopPress(){press=null}
function repeatDown(id,p){
 if(scene?.i===12&&scene.frozen){
  if(selected!==12)queued={...p};
  crack();return
 }
 press={id,p,next:clock+.255};act(p)
}
function releasePointer(e){
 if(press?.id===e.pointerId)stopPress();
 if(grab?.id===e.pointerId)cancelGrab()
}
canvas.addEventListener('pointerdown',e=>{
 if(grab||press||e.button!==0||info.open)return;
 e.preventDefault();canvas.focus({preventScroll:true});audioOn();const p=point(e),part=grabPart(p);
 canvas.setPointerCapture(e.pointerId);
 if(part===-1||scene||hitPause>0){repeatDown(e.pointerId,p);return}
 grab={id:e.pointerId,part,x:p.x,y:p.y,ox:p.x,oy:p.y,held:false,t:clock,history:[{...p,t:e.timeStamp}]};
});

function move(e){
 if(press?.id===e.pointerId){press.p=point(e);return}if(!grab||e.pointerId!==grab.id)return;
 const g=grab,p=point(e);g.x=p.x;g.y=p.y;
 g.history.push({...p,t:e.timeStamp});while(g.history.length>2&&g.history[1].t<e.timeStamp-90)g.history.shift();
 if(!g.held&&hypot(p.x-g.ox,p.y-g.oy)*z>7)startGrab()
}
function startGrab(){canvas.classList.add('hold');grab.held=true;loseHint();fly();mixer.grabSound();shock=0;bubbleTill=0;chatAt=clock+5}
canvas.addEventListener('pointermove',move);
canvas.addEventListener('pointerup',e=>{
 if(press?.id===e.pointerId){stopPress();return}if(!grab||grab.id!==e.pointerId)return;move(e);const g=grab;cancelGrab();
 if(!g.held){act(g);return}
 const p=g.history[0],dt=max((e.timeStamp-p.t)/1000,.022),vx=(g.x-p.x)/dt,vy=(g.y-p.y)/dt;
 b.vx=clamp(.44*b.vx+.86*vx,-2000,2000);b.vy=clamp(.44*b.vy+.86*vy,-2000,2000);
 b.w=clamp(.003*b.vx+(g.x-b.x)*b.vy*.000018,-12,12);
 if(hypot(vx,vy)>330){mixer.effect('whizz',.94,clamp(vx/2400,-.6,.6));earn(7,b.x,b.y-110);blink=.52;react(1,.65);mixer.throwLine()}
});
canvas.addEventListener('lostpointercapture',releasePointer);
canvas.addEventListener('pointercancel',releasePointer);
function releaseAll(){queued=null;cancelGrab();stopPress()}
window.addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',releaseAll);
window.addEventListener('keyup',e=>{if(e.code==='Space'&&press?.id==='space')stopPress()});
window.addEventListener('keydown',e=>{
 if(info.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Space'){if(e.target?.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;e.preventDefault();if(!e.repeat&&!grab&&!press){audioOn();repeatDown('space',head())}return}
 if(e.repeat)return;
 if(/^Digit[1-6]$/.test(e.code))select(groups[page][+e.code.slice(-1)-1]);
 if(e.code==='KeyQ')flip((page+1)%3);if(e.code==='KeyE')flip((page+2)%3);
 if(e.code==='KeyS')mixer.soundboard();if(e.code==='KeyR')$('reset').click();if(e.code==='KeyM')$('sound').click();
 if(e.code==='KeyB')shop();if(e.code==='KeyP')takeShot();
 if(e.code==='KeyN')$('night').click();if(e.key==='Escape')releaseAll()
});

window.addEventListener('resize',layout);
document.fonts.ready.then(layout);
layout();reset();

// Fixed substeps keep launches, joint springs and contact impulses consistent.
function particle(x,y,k,vx,vy,size,d){
 burst.push({x,y,k,vx,vy,s:size,t:0,d,a:rand(-PI,PI),w:rand(-12,12)});
 if(burst.length>160)burst.shift()
}
function bounce(normalX,normalY,contact,penetration){
 b.x+=normalX*penetration;b.y+=normalY*penetration;
 const lever=contact.x*normalY-contact.y*normalX;
 const v=normalX*b.vx+normalY*b.vy+lever*b.w;
 if(v>=0)return;
 const hard=-v>390&&!grab?.held,cor=normalY<0?(hard?.22:.035):normalY>0?.18:.33;
 const j=-(1+cor)*v/(1+lever*lever/10500);
 b.vx+=normalX*j;b.vy+=normalY*j;b.w+=clamp(j*lever/10500,-14,14);
 if(normalY<0){
  const friction=min(abs(b.vx),j*.37);
  b.vx-=Math.sign(b.vx)*friction;b.w*=.91;
  if(hard)landed=clock
 }
 if(hard&&wallCD<=0){
  const x=normalX?normalX>0?4:W-4:clamp(b.x+contact.x,8,W-8),y=normalY?normalY>0?ceiling:floor:clamp(b.y+contact.y,ceiling,floor);
  wallCD=.18;impact(x,y,normalX,normalY,min(1.46,-v/990),normalY<0?'ground':'dust');
  mixer.wall(x,-v);blink=.24;after=1.05;
  b.nw+=clamp((normalX-b.w*.13)*(-v)/155,-9,9);
  if(-v>850&&reactionEnd<clock)react(damage>=8?16:4,.55)
 }
}
function integrate(dt){
 if(hitPause>0){hitPause=max(0,hitPause-dt);return}
 clock+=dt;cd=max(0,cd-dt);shake=max(0,shake-dt);shock=max(0,shock-dt);
 wave=max(0,wave-dt);blink=max(0,blink-dt);after=max(0,after-dt);wallCD=max(0,wallCD-dt);stampTime=max(0,stampTime-dt);
 if(turbo>0)turbo=max(0,turbo-dt);
 if(!scene)comboTimer=max(0,comboTimer-dt);
 if(grab&&!grab.held&&clock-grab.t>.182){
  const g=grab;cancelGrab();repeatDown(g.id,g)
 }
 if(queued&&!scene&&cd<=0){const point=queued;queued=null;act(point)}
 if(press&&clock>=press.next&&cd<=0&&!scene){act(press.id==='space'?head():press.p);if(press)press.next=clock+.06}
 tickStatus(dt);
 const grip=grab?.held;
 if(scene)stepScene(dt);
 if(scene?.latched)stagePose();
 else if(phase==='stand'){
  b.y=floor-122+.81*(1+sin(clock*2.84));b.a=sin(clock*1.85)*.013;
  b.vx=b.vy=b.w=0;
 }else if(phase==='rise'&&!grip){
  recover(dt)
 }else{
  airTime+=dt;
  if(grip){
   const id=grab.part,r=id===0?{x:0,y:-103}:id===1?{x:0,y:0}:{x:spots[id-2][0],y:spots[id-2][1]};
   const n=id===0?head():pose(r.x,r.y),dx=grab.x-n.x,dy=grab.y-n.y;
   const loose=id>=2;
   b.vx+=(dx*(loose?230:590)-b.vx*(loose?23:39))*dt;b.vy+=(dy*(loose?230:590)-b.vy*(loose?23:39)+340)*dt;
   b.w+=((dx*(b.y-n.y)+dy*(n.x-b.x))*.0037-8*b.w-atan2(sin(b.a),cos(b.a))*19)*dt;
   blink=.3;after=1.3
  }else{
   b.vy+=dt*2240;
   if(wave){
    const line=floor-135*min(wave,1)-sin(clock*5)*23;
    if(b.y>line-92){b.vy-=(max(b.y-line+92,0)*43+b.vy*4.4)*dt;b.vx+=sin(clock*6)*840*dt;b.w+=sin(clock*4)*8*dt}
    if(Math.random()<.15)particle(rand(0,W),floor,'bubble',rand(-30,30),-rand(140,330),rand(4,16),1.1)
   }
   if(shock){b.w+=sin(clock*74)*475*dt;b.vx+=sin(clock*79)*8200*dt;b.vy-=1150*dt}
  }
  b.vx*=Math.exp(-.34*dt);b.w=clamp(b.w*Math.exp(-.87*dt),-17,17);
  b.vx=clamp(b.vx,-2500,2500);b.vy=clamp(b.vy,-2400,2400);
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.w*dt;
  for(const [offset,r] of [[-1,86],[0,55],[85,34]]){
   // Recompute after each impulse, which may already have displaced the body.
   const p=offset<0?head():pose(0,offset);
   const contact={x:p.x-b.x,y:p.y-b.y};
   if(p.x<r)bounce(1,0,contact,r-p.x);else if(p.x>W-r)bounce(-1,0,contact,p.x-W+r);
   if(p.y<ceiling+r)bounce(0,1,contact,ceiling+r-p.y);else if(p.y>floor-r)bounce(0,-1,contact,p.y-floor+r)
  }
  if(!grip&&!shock&&!wave&&airTime>.30&&clock>downUntil&&
    ((b.y>floor-170&&abs(b.vy)<147&&abs(b.vx)<190&&abs(b.w)<3.1)||airTime>2.45))beginRise()
 }
 neckStep(dt);
 if(!scene?.latched){
  const h=head(),leg=pose(0,85);
  // Recovery can sweep the head into the wall even with zero linear speed.
  b.x+=max(0,86-h.x,55-b.x,34-leg.x)-max(0,h.x+86-W,b.x+55-W,leg.x+34-W);
  b.y+=max(0,ceiling+86-h.y,ceiling+55-b.y,ceiling+34-leg.y)-max(0,h.y+86-floor,b.y+55-floor,leg.y+34-floor)
 }
 limbs.forEach((q,j)=>{
  const arm=j<2,side=j%2?1:-1,hit=grip&&grab.part===j+2;
  const a=pose(side*(arm?48:23),arm?-25:35);
  let p=pose(spots[j][0],spots[j][1]);
  const plant=scene?.latched?0:phase==='stand'?1:phase==='rise'&&rising?ease((rising.u-.29)/.58):0;
  if(arm){p.x+=plant*3*sin(clock*2.65)*side;p.y+=plant*3*cos(clock*2.53+side)}
  else p.y=lerp(p.y,floor-16,plant)
  if(scene?.i===9&&scene.latched)p=needleLimb(p,j);
  if(scene?.latched&&[13,15].includes(scene.i)){
   const fall=ease((scene.t-scene.at-.05)/.29);
   const reach=arm?(side===scene.side?27:61):28;
   p.x=lerp(p.x,a.x-scene.side*reach,fall);
   p.y=lerp(p.y,floor-(arm?20:17),fall)
  }
  if(scene?.i===12&&scene.latched&&scene.t>=1.27){
   p=pose(side*(arm?55:24),arm?27:99);
   if(scene.t<1.31){q.x=p.x;q.y=p.y;q.vx=q.vy=0}
  }
  if(!grip&&phase==='flying'&&!scene?.latched&&abs(sin(b.a))>.5){
   const resting=unit((b.y-floor+121)/55)*unit((clock-landed)*6);
   p.y=lerp(p.y,floor-(arm?19:16),resting*.84)
  }
  if(hit)p=grab;
  const loose=phase==='flying'&&!scene?.latched;
  const k=hit?1600:loose?115:380+plant*125,damping=hit?51:loose?12:28+plant*10;
  q.vx+=((p.x-q.x)*k-damping*q.vx)*dt;q.vy+=((p.y-q.y)*k-damping*q.vy+(phase==='flying'?670:0))*dt;
  q.x+=q.vx*dt;q.y+=q.vy*dt;
  const dx=q.x-a.x,dy=q.y-a.y,len=hypot(dx,dy),lim=arm?96:86;
  if(len>lim){
   q.x=a.x+dx*lim/len;q.y=a.y+dy*lim/len;
   q.vx+=(b.vx-q.vx)*.28;q.vy+=(b.vy-q.vy)*.28
  }
  q.x=clamp(q.x,arm?18:31,W-(arm?18:31));q.y=clamp(q.y,ceiling+18,floor-(arm?19:16))
 });
 stepEffects(dt)
}
function hud(){
 if(turbo>0||wasReady)charge();wasReady=turbo>0;sceneHud();
 if(clock-last>.13)bank.style.transform='';
 if(!comboTimer)$('combo').classList.remove('on');
 if(clock>=toastTill)$('toast').classList.remove('on');
 else{
  const note=$('toast');
  if(clock<quipEnd&&$('quip').style.visibility!=='hidden'&&$('quip').offsetTop<note.offsetTop+note.offsetHeight+9)note.style.visibility='hidden';
  else note.style.visibility='visible'
 }
 if(!hint&&clock-lastBlow<25&&clock>chatAt&&!grab&&!scene&&!press&&phase==='stand'&&clock>quipEnd&&!mixer.speaking()){
  if(!mixer.idle())say(pick(chatter),1.9);chatAt=clock+22
 }
 const speech=$('bubble');
 if(clock>=bubbleTill||mixer.speaking()||clock<quipEnd||scene){
  speech.classList.remove('on');
  if(hint)$('hint').style.opacity=1
 }
 else{
  if(hint&&W/H<1.2)$('hint').style.opacity=0;
  const h=head(),w=speech.offsetWidth,t=speech.offsetHeight,px=clamp(h.x*z-w/2,8,W*z-w-8),py=min(h.y-99,b.y-76)*z-t;
  speech.style.left=px+'px';speech.style.top=max(ceiling*z,py)+'px';
  speech.style.visibility=(py<ceiling*z-8||(clock<toastTill&&py<.26*H*z&&abs(h.x-W/2)*z<W*z*.28))?'hidden':'visible'
 }
}

// Local character artwork. Limb endpoints are spring masses, with two-link bends.
const outline='#101628';
function draw(d,fill,stroke=outline,width=4){
 const path=new Path2D(d);
 if(fill){ctx.fillStyle=fill;ctx.fill(path)}
 if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke(path)}
}
function ellipse(x,y,rx,ry,col,edge,weight=3){
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*PI);
 if(col){ctx.fillStyle=col;ctx.fill()}if(edge){ctx.lineWidth=weight;ctx.strokeStyle=edge;ctx.stroke()}
}
function line(x1,y1,x2,y2,color,w){
 ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()
}
function local(x,y,angle=0){ctx.save();ctx.translate(x,y);ctx.rotate(angle)}
function done(){ctx.restore()}
function symbol(i,x,y,s,rotation=0){
 const img=sprites[i];if(!img.naturalWidth)return;
 local(x,y,rotation);ctx.drawImage(img,-s/2,-s/2,s,s);done()
}
function zigzag(x,y,x1,y1){
 ctx.beginPath();ctx.moveTo(x,y);
 for(let j=1;j<12;j++){let t=j/12;ctx.lineTo(x+(x1-x)*t+rand(-18,18),y+(y1-y)*t+rand(-14,14))}
 ctx.lineTo(x1,y1);ctx.strokeStyle='#2d55fc';ctx.lineWidth=11;ctx.stroke();ctx.strokeStyle='#eaffff';ctx.lineWidth=5;ctx.stroke()
}
function water(){
 if(!wave)return;
 for(let j=0;j<2;j++){
  const yy=floor-(130-j*31)*min(1,wave,(4.2-wave)*4.3);
  ctx.beginPath();ctx.moveTo(-20,H+50);
  for(let i=-20;i<W+50;i+=10)ctx.lineTo(i,yy+21*sin(i/58+clock*4+j*2)+6*cos(i/24+clock*6.4));
  ctx.lineTo(W+40,H+50);ctx.fillStyle=j?'#1b8ceb91':'#10c9ee91';ctx.fill();ctx.strokeStyle='#e5ffff';ctx.lineWidth=6;ctx.stroke()
 }
}
function drawFrame(){
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.setTransform(z*dpr,0,0,z*dpr,0,0);ctx.lineJoin=ctx.lineCap='round';
 camera();drawMarks();
 for(const p of stains){
  local(p.x,p.y,p.a);ctx.scale(p.r,p.r);ctx.globalAlpha=min(.92,(p.d-p.t)*.7);
  draw('M-44 0Q-43 -21 -68 -51Q-60 -65 -30 -36Q-15 -30 -8 -49L-6 -62Q7 -80 10 -43Q27 -21 56 -38Q74 -36 48 -15Q35 1 60 9Q80 24 54 24Q36 16 32 38Q25 69 12 40Q3 30 -12 48Q-34 73 -33 34Q-35 19 -60 26Q-86 20 -44 0Z','#ff5215','#c33b0e',3);
  for(let j=0;j<6;j++)ellipse(cos(j*2.3)*27,sin(j*2.3)*29,4,2,'#ffdf66');
  done()
 }
 behind();actor();foreground();water();showEffects();specks()
}
let prev=performance.now(),acc=0;
function animate(now){
 let dt=clamp((now-prev)/1000,0,.085);prev=now;
 if(!info.open&&!document.hidden){
  acc+=dt;
  while(acc>=1/120){integrate(1/120);acc-=1/120}
  drawFrame();hud();
  if(contactFrame)takeShot()
 }
 requestAnimationFrame(animate)
}
drawFrame();hud();
requestAnimationFrame(animate);
GameBoot.playable(mixer.prime);

// Capture the already rendered game pixels. No screen access or upload.
let photoURL=null,shootNext=false,contactFrame=false;
$('shot').onclick=takeShot;
function armShot(value){
 shootNext=value;contactFrame=false;
 $('shot').classList.toggle('armed',value);
 $('shot').title=value?'التصوير جاهز للضربة الجاية':'صوّر اللقطة (P)'
}
info.addEventListener('close',()=>{
 if(!info.classList.contains('photobox'))return;
 info.classList.remove('photobox');mixer.pauseShot(false);
 if(photoURL){
  const old=photoURL;setTimeout(()=>URL.revokeObjectURL(old),45000);photoURL=null
 }
});
async function takeShot(){
 if(info.open||!canvas.width)return;
 armShot(false);releaseAll();
 const box=$('details'),light=getComputedStyle($('sky')),dark=getComputedStyle($('sky'),'::after');
 const night=Number(dark.opacity)||0;
 const layers=[[light.backgroundImage,night<1?1:0],[dark.backgroundImage,night]];
 const size=light.backgroundSize,pos=parseFloat(light.backgroundPositionX)/100;
 const quote=['quip','bubble'].map($).find(el=>el.classList.contains('on')&&el.style.visibility!=='hidden')?.textContent;
 const w=canvas.width,h=canvas.height,comboNow=comboTimer?combo:0,money=profile.money;
 const output=document.createElement('canvas');output.width=w;output.height=h;
 const pen=output.getContext('2d');pen.drawImage(canvas,0,0);
 info.classList.add('photobox');$('heading').textContent='لقطة الباشا';
 box.innerHTML='<div id="snapshot">بنجهّز اللقطة…</div><div id="captureActions"><a id="getPng" hidden download="Tayyar-El-Basha-'+Date.now()+'.png">احفظ الصورة</a><button id="nextShot">صوّر الضربة الجاية</button></div>';
 $('ok').textContent='نرجع للّعب';$('ok').onclick=()=>info.close();
 $('nextShot').onclick=()=>{info.close();armShot(true);notice('هصوّر أول ضربة تلقائي',1.6)};
 info.showModal();mixer.pauseShot(true);box.scrollTop=0;
 const preview=$('snapshot');
 try{
  // Draw the CSS backgrounds behind the action, including the night crossfade.
  pen.globalCompositeOperation='destination-over';
  for(const [raw,alpha] of layers.reverse()){
   if(!alpha)continue;
   const img=new Image();img.src=raw.slice(4,-1).replace(/^["']|["']$/g,'');
   await img.decode();
   const scale=max(w/img.width,h/img.height);
   const dw=size==='cover'?scale*img.width:size.startsWith('225%')?2.25*w:w;
   const dh=size==='cover'?scale*img.height:h;
   pen.globalAlpha=alpha;pen.drawImage(img,(w-dw)*pos,(h-dh)/2,dw,dh)
  }
  pen.globalAlpha=1;pen.globalCompositeOperation='source-over';
  const u=min(w/19,h/13);pen.direction='rtl';pen.lineJoin='round';pen.textBaseline='middle';
  function label(text,x,y,n,align,color,width){
   pen.font='700 '+n+'px Kufi, Arabic, sans-serif';pen.textAlign=align;
   pen.lineWidth=n*.21;pen.strokeStyle='#121b33';pen.fillStyle=color;
   pen.strokeText(text,x,y,width);pen.fillText(text,x,y,width)
  }
  label('طيّر الباشا',w-u*.58,u*1.12,u*.91,'right','#ffda35',w*.53);
  label(comboNow>1?'كومبو ×'+digits(comboNow):digits(money)+' جنيه',u*.66,u*1.12,u*.64,'left','#fff',w*.34);
  if(quote)label(quote,w/2,h-u*1.14,u*.66,'center','#fff8d5',w-u*1.6);
  const blob=await new Promise(resolve=>output.toBlob(resolve,'image/png'));
  if(!preview.isConnected||!info.open)return;
  if(!blob)throw Error('png');
  const img=new Image();img.alt='صورة من اللعبة';img.src=photoURL=URL.createObjectURL(blob);
  preview.replaceChildren(img);$('getPng').href=photoURL;$('getPng').hidden=false
 }catch{
  if(preview.isConnected)preview.textContent='الصورة محملتش. ارجع للّعب وجرّب الكاميرا تاني.'
 }
}
