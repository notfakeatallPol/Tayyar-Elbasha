'use strict';
// Prop indices point at art.js. IDs are stable across the three toolbar pages.
const arsenal=[
 ['مسدس','فضّل دايس عشان تضرب ورا بعض',0,6],
 ['قنبلة','فتيل قصير وبعدها الباشا يطير',1,19],
 ['نار','ولّعها وجرّب تطفّيها بالتعويم',2,11],
 ['حقنة','شكّة في البنطلون تخليه ينطّ',3,22],
 ['صاروخ','اربطه في صاروخ العيد وشوف آخرتها',4,26],
 ['شاكوش','دقّة تقيلة تنزّله على البلاط',5,17],
 ['التلاجة','دوس تاني لما يطلع متجمّد عشان تكسّر التلج',9,34],
 ['دبابة','الدبابة داخلة من الجنب',10,28],
 ['ملكة السماء','طيّارة الرئاسة جاية على السطح',11,32],
 ['كوبري','مطلع جديد فوق دماغه على طول',7,23],
 ['مروحة','شغّل السرعة التالتة وطيّره في الهوا',6,22],
 ['طبق طاير','الفضائيين هياخدوه ويرجّعوه',8,30]
].map(([name,desc,prop,gain])=>({name,desc,prop,gain,cost:0}));

const lines=[
 ['هو إحنا بنسلّم بالإيد كده دلوقتي؟','استنى أخلع الساعة طيب.','إنت بتوقّع حضور وانصراف على وشي؟','الإيد دي متأمّن عليها؟'],
 ['الفردة التانية فين؟ عايز أروّح.','استنّى… المقاس ده بتاع مين؟','ماحدّش يجيب سيرة أمّي دلوقتي!','طب شيل الرمل من النعل الأول!'],
 ['بالسعر ده؟! إنت أكيد مستثمر.','هاتوا عيش، الغدا وصل.','إحنا كده دخلنا في التصنيع الغذائي.','يا ابني هات الكيلو في كيس!'],
 ['مرفوض؟ ده أنا اللي ماضي!','ناقص ختم النسر؟ طب أنا مين؟','أنا جيت بكرة وبرضه قلتولي بكرة!','دي صورة طبق الأصل من قفايا.'],
 ['النور رجع عندي أنا بس ليه؟','يا ريتنا كمّلنا تخفيف أحمال.','العدّاد ده كارت ولا فاتورة؟','شيل الفيشة يا كامل!'],
 ['الجنيه عدى من هنا بيعوم لوحده.','اللي معاه عوامة يربطها في الجنيه.','هي دي السيولة اللي طلبتها؟','ده أنا قلت حرّكوا السعر مش حرّكوني!'],
 ['بالراحة، البدلة لسه عليها أقساط!','السماعة اليمين شغّالة خلاص!','حد يقلّل صوت الإشعارات ده!','طب اقفلوا المايك الأول!'],
 ['هو العدّ التنازلي ده بتاع افتتاح إيه؟','قلت مفاجأة، ما قلتش قنبلة!','دي شمعة تورتة مين؟','مين اللي ولّع الفتيل يا كامل؟'],
 ['اللي طلبها شطّة ييجي ياخدها!','أنا قلت الأسعار ولعت، مش أنا!','طب اقلبني عالناحية التانية.','قلنا ندفي البيوت يا جماعة!'],
 ['أنا خدت الجرعة دي في المدرسة!','عضل إيه؟ دي بدلة مستوردة!','مافيش منها شرب يا دكتور؟','دكتور، دي جرعة ولا تموين شهر؟'],
 ['العيد لسه عليه شهرين يا ابني!','بكام التذكرة لو رايح بس؟','مين ربطني في الشمروخ ده؟'],
 ['النجّار قال ناقص مسمار واحد.','قلت ندقّ الأساسات يا هندسة!','طب سجّلوا دي ضربة بداية.'],
 ['أنا قعدت ١٠ سنين تلاجتي كان فيها ميّه بس!'],
 ['يا أسطى ده اتجاه واحد!','اطلع من فوق الكوبري، مش من فوقي!','طب استنّى ألمّ رجلي!','أنا طلبت تاكسي يا جماعة.'],
 ['مين كاتب عنوان البيت بدل المطار؟','يا كابتن ده سطحي مش المهبط!','هي دي خدمة التوصيل لحد البيت؟','أنا قلت هاتولي الطيّارة، مش في وشي!'],
 ['ده أول كوبري أعدّي من تحته بالعافية.','ده مطلع ولا نازل؟','كنت فاكرني هقص الشريط بس!','ما قلتلك شيل البيت الأول!'],
 ['اقفلوا الشباك، البلد بتلف بيا!','هي المروحة دي فيها رابع؟','أنا كده هانشر الغسيل من فوق!'],
 ['أنا كنت طالب طبق دِش!','شوفوا الكوكب ده محتاج كباري؟','الفضائيين طالبين يقابلوني شخصيًا.']
];
const names=['قبل المؤتمر','اتخضّ','متضايق','بيضحك','لزقة صغيرة','شايف تلاتة','اتحمّص','قلقان','بيزعّق','صلصة','مليان ميّه','غِفل','النضارة راحت','عيّط','كيس تلج','خد كف','عين وارمة','شاف نجوم','رجع مومياء','أثر الجنزير','ضحكة ناقصة'];
const clues=['استنى','ارميه','بعد الختم','سيبه شوية','بوكس','خبطة','نار','وقت الانتظار','جرّب الشاكوش','طماطم','تعويم','سيبه ينام','مسدس','حقنة','تلاجة','شبشب','كمّل ضرب','ضربة تقيلة','كومبو طويل','دبابة','بعد الكومبو'];
const usedLines={};
let queued=null,scene=null,quipEnd=0,reactionEnd=0,reaction=0,damage=0,lastBlow=-30,burn=0,faceOnScreen=-1,lastToolIndex=-1,series=0;
const unit=n=>Math.max(0,Math.min(1,n)),ease=t=>{t=unit(t);return t*t*(3-2*t)};
function collection(){
 $('collection').textContent=profile.seen.length+'/'+heads.length;
 thumb($('album').querySelector('canvas'),heads[profile.seen.at(-1)||0])
}
function album(){
 const found=profile.tricks||[];
 const tricks=Object.entries(recipes).map(([code,[title]])=>{
  const keys=code.split(':').map(n=>tools[+n].name);
  return '<div class="recipe '+(found.includes(code)?'found':'')+'"><span>'+keys.join(' ← ')+'</span><b>'+(found.includes(code)?title:'؟')+'</b></div>'
 }).join('');
 const html=heads.map((_,i)=>'<figure class="'+(profile.seen.includes(i)?'':'hiddenFace')+'"><canvas width="168" height="168"></canvas><figcaption>'+(profile.seen.includes(i)?names[i]:clues[i])+'</figcaption></figure>').join('');
 panel('ألبوم الريأكشنات','<p>جمعت '+profile.seen.length+' من '+heads.length+' وشّ</p><div id="gallery">'+html+'</div><h3>الخلطات • '+found.length+' من '+Object.keys(recipes).length+'</h3><p>اضرب بالأداتين بالترتيب في أقل من ٥ ثواني.</p>'+tricks,'نرجع للّعب');
 document.querySelectorAll('#gallery canvas').forEach((c,i)=>thumb(c,heads[i]))
}
function clearStatus(){
 burn=damage=quipEnd=reactionEnd=series=0;lastBlow=clock-13;lastToolIndex=-1;reaction=0;
 $('quip').classList.remove('on')
}
function quip(s,d=2.25){
 if(!s)return;
 const el=$('quip');el.textContent=s;el.dataset.left=b.x>=W/2?'1':'0';el.classList.add('on');
 quipEnd=clock+d;bubbleTill=0;chatAt=clock+d+5.5
}
function joke(i,force=false,d=2.2){
 if(!force&&clock<quipEnd+.48)return;
 let pool=lines[i].filter(t=>t!==usedLines[i]);usedLines[i]=pick(pool.length?pool:lines[i]);
 quip(usedLines[i],d)
}
function react(n,d=1){reaction=n;reactionEnd=clock+d}
function currentFace(){
 if(scene&&!scene.wait){
  const {i,t,hit}=scene;
  if(i===12)return t<.82?0:t<1.68?7:14;
  if(i===13&&hit)return 19;
  if(i===9)return hit?13:7;
  if(i===10&&!hit)return t<.2?7:8;
  if(i===17&&!hit)return 1;
  if(!hit&&[11,13,14,15].includes(i)&&damage<4)return 7
 }
 if(grab?.held)return 7;
 if(clock<reactionEnd){
  if(damage>=10&&[4,12,15].includes(reaction)&&clock-lastBlow>.12)return 16;
  return reaction
 }
 if(burn>0)return 6;
 if(clock-lastBlow<12){
  if(damage>=26)return clock-lastBlow<4?18:20;
  if(damage>=18)return 16;
  if(damage>=12)return 16;
  if(damage>=7)return 4;
  if(damage>=3)return 2
 }
 if(blink>0||shock)return 1;
 if(wave)return 10;
 if(phase==='stand'){
  const idle=clock-lastBlow;
  if(!hint&&idle>16&&!mixer.speaking()&&clock>bubbleTill)return 11;
  if((!hint&&idle>5.2&&idle<7.7)||clock<bubbleTill)return 3
 }
 return after>0?2:0
}
// Reward quick tool changes. Each recipe has its own response and particles.
const recipes={
 '2:8':['صلصة عالنار','خلاص، اسلقوا المكرونة بقى!','tomato'],
 '8:5':['المطافي','مين اللي فتح الحنفية على البدلة؟','bubble'],
 '5:4':['سخّان فوري','يا كامل أنا واقف في ميّه!','spark'],
 '3:0':['توقيع وختم','قلت امضي هنا، مش على عيني!','star'],
 '1:1':['الجوز كامل','اللي رمى الفردتين هيروّح حافي إزاي؟','spark'],
 '13:15':['الطريق الدائري','دي أوّل مرّة أكون أنا الأسفلت.','smoke'],
 '12:8':['فكّ التجميد','بالراحة يا ابني، أنا مش فرخة!','chip'],
 '14:17':['رحلة ترانزيت','من مطار القاهرة للمريخ مباشر؟','star'],
 '9:10':['جرعة منشطة','يا دكتور إنت كاتبلي صاروخ بعد الأكل؟','spark'],
 '6:7':['آخر طلقة','هو المخزن ده مبيخلصش؟','spark']
};
function trick(i,x,y){
 const key=lastToolIndex+':'+i,r=recipes[key];
 if(!r||clock-lastBlow>=5||(lastToolIndex===1&&i===1&&series!==1))return;
 if(i===4)shock=1.16;
 if(i===5){burn=0;mixer.effect('fuse',.5)}
 profile.tricks??=[];const fresh=!profile.tricks.includes(key);
 if(fresh)profile.tricks.push(key);
 if(!mixer.speaking()&&fresh)quip(r[1],1.9);
 const extra=fresh?15:5;
 profile.money+=extra;
 notice(r[0]+'  •  +'+extra+' جنيه',1.72);
 for(let j=0;j<9;j++)particle(x,y,r[2],rand(-550,550),rand(-710,60),rand(3,8),rand(.36,.89));
 mixer.effect(fresh?'unlock':'coin',.61,0,.04);
}
function feedback(i,x,y,weight=1){
 trick(i,x,y);
 if(clock-lastBlow>10)damage=0;
 series=(i===lastToolIndex&&clock-lastBlow<2.25)?series+1:1;lastToolIndex=i;
 damage=min(32,damage+weight);lastBlow=clock;loseHint();
 const f=[4,15,9,2,5,10,12,6,6,13,6,8,14,19,6,17,5,5][i];
 react(i===0&&series%4===0?15:f,i===6?.29:i<2?.53:i===13?2.63:i===3?.87:1.33);
 mixer.hit(i,x);
 if(i!==12&&!mixer.speaking()&&clock>quipEnd+2.6&&series===1)joke(i,false,1.67);
 earn(tools[i].gain,x,y,i)
}
function tickStatus(dt){
 if(clock-lastBlow>8&&damage>0)damage=max(0,damage-dt*7);
 if(burn>0){
  burn=max(0,burn-dt);
  if(Math.random()<dt*18)particle(b.x+rand(-33,33),b.y-28,'smoke',rand(-90,90),rand(-500,-240),rand(7,19),.48);
 }
}
function sceneHud(){
 if(clock>quipEnd)$('quip').classList.remove('on');
 const q=$('quip');
 if(q.classList.contains('on')){
  const w=q.offsetWidth,h=q.offsetHeight,px=head().x*z,py=head().y*z;
  const top=$('charge').getBoundingClientRect().bottom+max(9,14*z);
  // Pick one position for the entire line. Fade when the action crosses it.
  const wide=W*z>2.4*w+z*180;
  const xx=wide?(q.dataset.left==='1'?w/2+26:W*z-w/2-26):W*z/2;
  const yy=wide?H*z*.323:max(top,min(H*z*.235,(floor-340)*z-h));
  q.style.top=yy+'px';q.style.left=xx+'px';
  q.style.visibility=abs(xx-px)<w/2+78*z&&py<yy+h+80*z?'hidden':'visible';
 }
 const face=currentFace();
 if(face!==faceOnScreen){
  faceOnScreen=face;
  if(!hint&&!profile.seen.includes(face)){profile.seen.push(face);collection();refreshWallet();save()}
 }
 const el=toolbar.querySelector('.selected');
 if(el){
  el.classList.toggle('busy',scene?.i===selected);
  if(scene)el.style.setProperty('--ready',unit((scene.t+(scene.lead||0))/(scene.d+(scene.lead||0))))
 }
}
// Contact time and end time in seconds. A hit is latched once per action.
// Direct strikes track the chosen joint until contact, then keep that world point.
const timings=[
 [.088,.205],[.137,.337],[.214,.385],[.19,.4],[.067,.41],[.13,.53],
 [.033,.178],[.71,.81],[.134,.43],[.443,1.065],[1.09,1.21],[.263,.53],
 [1.169,3.16],[.59,1.66],[.887,1.03],[.402,1.17],[.36,1.16],[1.89,2.05]
];
const force=[
 [536,265,3.1,.8],[846,513,6,1.02],[308,163,2.1,.48],[183,-810,1.8,1.31],
 [245,560,3,.78],[383,797,3.4,.73],[286,128,1.84,.54],[951,992,8,1.57],
 [204,265,1.2,.41],[488,1140,6,.52],[884,662,8.8,1.3],[238,-1208,3.7,1.87],
 [170,383,2,1.78],[173,0,0,1.46],[1258,938,10.3,1.85],[0,0,0,1.65],
 [595,548,5,.35],[282,582,4,1.43]
];
function cancelScene(){queued=null;scene=null;cd=0}
function stopHint(){loseHint();toastTill=bubbleTill=0;chatAt=clock+12}
function act(p){
 if(scene){
  if(scene.i===12&&scene.t<0){scene.t=0;quipEnd=clock+.9;if(selected!==12)queued={x:p.x,y:p.y};return}
  if(scene.i===12&&scene.frozen){if(selected!==12)queued={...p};crack();return}
  if(scene.i!==selected||(scene.d-scene.t<.14&&scene.d<.7))queued={x:p.x,y:p.y};
  return
 }
 if(cd>0){queued={x:p.x,y:p.y};return}
 stopHint();
 const i=selected,[at,d]=timings[i],part=grabPart(p),side=b.x<W*.24?1:b.x>W*.76?-1:p.x>b.x?-1:1;
 scene={i,part:part<0?0:part,side,t:0,at,d,hit:false,latched:false,dest:b.x,entry:{x:b.x,y:b.y,a:angle(b.a)}};
 const s=scene;
 anticipate(i);mixer.warm(i);
 if([6,8,9,11].includes(i)){
  const focus=part<1?head():part===1?b:limbs[part-2];
  const space=i===9?300:i===11?358:240;
  if(focus.x<min(space,W*.48))s.side=-1;
  if(focus.x>W-min(space,W*.48))s.side=1
 }
 if([13,14,16].includes(i))s.side=b.x<W*.4?1:b.x>W*.6?-1:side;
 if([9,12,13,15,17].includes(i)){
  wave=shock=burn=stampTime=0;
  // Let an airborne character land first instead of pulling it to a stage mark.
  if(phase!=='stand'){
   s.wait=true;downUntil=0;
   if(phase==='flying'&&b.vy<0)b.vy*=.36
  }
 }
 if(i===5&&burn){burn=0;for(let n=0;n<18;n++)particle(b.x+rand(-44,44),b.y,'steam',rand(-120,120),rand(-310,-180),rand(9,25),.82)}
 if(i===8&&wave){wave=0;shock=0}
 if(i===10||i===16){wave=shock=0}
 if(!s.wait)startCue(s)
}
function startCue(s){
 const {i,side}=s;
 s.wait=false;s.dest=b.x;s.entry={x:b.x,y:b.y,a:angle(b.a)};
 const cue=({1:'pass',3:'pass',7:'fuse',9:'tap',10:'rocket',11:'pass',13:'treads',14:'jet',15:'flyby',16:'fan',17:'saucer'})[i];
 if(cue)mixer.effect(cue,i===9?.4:.75,side*-.29,i===11?.066:0,.018);
 if(i===9&&abs(s.dest-W*.5)>W*.08)s.side=s.dest<W*.5?-1:1;
 if(i===12){
  s.at=.78+.54*Math.sqrt(unit((head().y-84+141)/(floor+141)));
  const clip=mixer.fridge();
  s.lead=clip==='wateronly'?max(0,3.53-s.at):clip==='watershort'?max(0,1.76-s.at):0;
  s.t=-s.lead;
  if(clip!=='myfridge')quip(clip==='watershort'?'تلاجتي كان فيها ميّه بس!':lines[12][0],s.lead+s.at)
  else quipEnd=0
 }
 if(i===15&&abs(b.x-W/2)>.1*W)s.side=b.x<W/2?1:-1;
 if(i===15)s.at=.06+.556*Math.sqrt(unit((head().y-80+59)/(floor+59)));
 if([9,10,17].includes(i))s.latched=true;
 if(i===7)s.origin={x:b.x-side*min(356,W*.45),y:ceiling-52};
 if(i===16){s.fanX=clamp(b.x-side*235,55,W-55);s.fanY=clamp(b.y-8,ceiling+87,floor-91)}
}
function aim(s){
 const {i,part,side}=s,h=head();
 const n=part===0?h:part===1?b:limbs[part-2];
 if(i===11||i===3){
  const top=[{x:h.x,y:h.y-81},{x:b.x,y:b.y-42},...limbs.map(q=>({x:q.x,y:q.y-12}))];
  return top.reduce((a,b)=>b.y<a.y?b:a)
 }
 if(i===9)return pose(-side*51,43);
 if(i===7)return{x:b.x-side*39,y:b.y-6};
 if(i===14)return{x:h.x-side*55,y:h.y+22};
 if(i===13||i===17)return{x:b.x-side*30,y:floor-28};
 if([12,15].includes(i))return{x:b.x,y:h.y-82};
 if(i===10||i===16)return{x:b.x,y:b.y-18};
 return{x:n.x-side*(part===0?51:part===1?34:10),y:n.y+(part===0?10:0)}
}
function needlePose(){return ease(scene.t/.34)*(1-.35*ease((scene.t-.7)/.27))}
function needleLimb(p,j){
 const u=needlePose(),side=scene.side,near=(j%2?1:-1)===-side;
 if(j<2)return pose(side*(near?13:81)*u+(1-u)*spots[j][0],47-60*u);
 return{x:scene.dest+side*(near?-40:36),y:floor-16-(near?47:0)*ease((scene.t-.435)/.19)}
}
function beamAmount(t){return ease((t-.29)/.66)-ease((t-1.28)/.5)}
function stagePose(){
 const s=scene,{i,t,side,dest,entry}=s;
 b.vx=b.vy=b.w=0;
 if(i===9){
  const l=needlePose(),flinch=ease((t-.437)/.09)-ease((t-.53)/.32);
  b.x=dest+side*(7*l+9*flinch);b.a=side*(.33*l+.112*flinch);b.y=floor-122+13*l-24*flinch;
 }else if(i===10){
  const u=ease((t-.18)/.91);
  b.y=lerp(entry.y,ceiling+210,u);b.a=entry.a*(1-ease(t/.26))+sin(t*28)*.041;b.x=entry.x+side*23*u
 }else if(i===13||i===15||i===12){
  const u=ease((t-s.at)/(i===13?.26:i===15?.17:.122));
  const limit=88+119*abs(sin(1.84*u));
  b.x=clamp(dest+side*u*(i===13?55:5),side<0?limit:65,side>0?W-limit:W-65);
  b.a=lerp(entry.a,side*(i===13?1.79:1.87),u);b.y=lerp(entry.y,floor-63,u);
  b.y-=max(0,head().y+78-floor);
  if(i===12&&t>=1.27){b.x=dest+(dest<W/2?1:-1)*29*ease((t-1.71)/.62);b.y=floor-122-11*sin(PI*unit((t-1.7)/1.42));b.a=0;b.neck=0}
 }else if(i===17){
  const u=beamAmount(t);
  b.x=dest;b.y=floor-122-(floor-ceiling-185)*u;b.a=sin(9*t)*u*.45
 }
}
function crack(){
 if(scene?.i!==12||!scene.frozen)return;
 scene.shatter=true
}
function resolve(s){
 const {i,side,part}=s;
 const {x,y}=s.contact=aim(s);
 const [vx,up,w,mass]=force[i];
 s.hit=true;
 const boom=[7,10,14].includes(i),heavy=[11,12,13,15,17].includes(i),floorTool=[12,13,15].includes(i);
 if(!reduce)hitPause=boom?.052:heavy?.048:i===0||i===1?.025:i===6?.009:0;
 feedback(i,x,y,heavy||boom?5:i===2||i===6?1:2);
 if(boom){
  explode(x,y,i===14?1.29:1);
  if(i===14)burn=2.3
 }else if(![4,5,8,9,16].includes(i)){
  impact(x,y,side,heavy||i===3?1:-.26,mass,i===6?'hot':i===17||i===13?'ground':'dust')
 }
 if(floorTool){
  s.latched=true;s.entry={x:b.x,y:b.y,a:angle(b.a)};b.dv=219;b.nw=side*7
 }else if(i===9){b.nw+=side*8}
 else{
  s.latched=false;
  launch(side,vx,up,w,[11,3].includes(i)?0:part,heavy||boom?.735:.28)
 }
 if(i===11||i===3){
  b.dv=460;b.nw=side*8;
  if(b.y>floor-158){impact(b.x,floor,0,-1,mass,'ground');mixer.effect('slamrock',.66,0,.042);wallCD=.145}
 }
 if(i===2){
  stains.push({x,y,r:rand(.61,.92),t:0,a:rand(0,6),d:3.5});
  for(let j=0;j<23;j++)particle(x,y,'tomato',rand(-370,370),rand(-420,122),rand(3,8),.68)
 }
 if(i===3)stampTime=1.15;
 if(i===4)shock=max(.68,shock);
 if(i===5)wave=4.2;
 if(i===6){
  if(series>1)react(damage>=8?16:series%2?4:2,.41);
  const g=gunMount(s,s.contact);
  particle(g.x-side*66,g.y-11,'shell',-side*rand(87,173),-rand(157,242),4,1.21)
 }
 if(i===8){
  burn=2.13;wave=0;
  for(let j=0;j<13;j++)particle(x,y,'ember',side*rand(22,192),rand(-230,-38),2,rand(.1,.46))
 }
}
function stepScene(dt){
 const s=scene,{i,side}=s;
 if(s.wait){
  if(phase==='stand')startCue(s);
  else if(phase==='flying'&&b.y>floor-154&&b.vy>=0&&airTime>.22)beginRise();
  return
 }
 const old=s.t,t=s.t+=dt;
 const passed=v=>old<v&&t>=v;
 if(!s.hit&&t>=s.at)resolve(s);
 if(i===9&&passed(.53))mixer.effect('push',.74);
 if(i===12){
  if(passed(.88))mixer.effect('pass',.78);
  if(passed(1.32)){impact(s.dest,floor,0,-1,1.62,'ground');mixer.effect('slamrock',.89)}
  if(passed(1.59)){mixer.effect('hinge',.35);mixer.effect('bottle',.95,s.dest/W-.5,.08);mixer.effect('frost',.55,0,.23)}
  if(passed(2.01)){s.frozen=true;notice('دوس عشان تكسّر التلج',.98)}
 }
 if(i===13&&passed(.82)){
  impact(b.x,floor,0,-1,1.46,'ground');mixer.effect('slide',.79);
  marks.push({k:'track',x:s.dest,y:floor,t:0,d:5.4,r:min(W*.46,308)})
 }
 if(i===15&&passed(.616)){impact(b.x,floor,0,-1,1.77,'ground');mixer.effect('slam',.79)}
 if(i===16&&s.hit){b.vx+=side*850*dt;b.vy-=1930*dt;b.w+=side*2*dt}
 if(t<s.d&&!s.shatter)return;
 scene=null;cd=0;
 if(i===12){
  toastTill=0;mixer.effect('ice',.94);
  for(let j=0;j<53;j++)particle(b.x+rand(-80,80),b.y+rand(-155,80),'chip',rand(-540,540),rand(-620,90),rand(6,22),rand(.41,1.03));
  react(14,1.7);launch(side,213,518,3)
 }else if(i===13||i===15){
  react(i===13?19:17,1.64);launch(side,i===13?115:41,63,.49,1,.39)
 }else if(i===9){react(13,1.25);launch(side,227,1035,3.3,1,.61)}
}
function prop(n,x,y,w,rot=0,side=1,h=w*props[n][4]/props[n][3]){
 local(x,y,rot);ctx.scale(side,1);blit(ctx,props[n],-w/2,-h/2,w,h);done()
}
function behind(){
 if(!scene||scene.wait)return;
 const {i,t,side,dest,fanX,fanY}=scene;
 if(i===12){
  const m=ease((t-.85)/.41);
  ellipse(dest,floor+4,135*m,17*m,'#26334d59');
  if(t>1.55){
   local(dest,floor+2);ctx.globalAlpha=1-ease((t-2.12)/.49);
   if(dest>W/2)ctx.scale(-1,1);
   blit(ctx,props[12],-105,-388,397,390);done()
  }
 }
 if(i===17){
  const range=floor-ceiling,top=ceiling+range*.124,beam=ease((t-.18)/.3)-ease((t-1.46)/.43);
  if(beam>0){
   local(dest,top);ctx.globalAlpha=beam*.68;
   const g=ctx.createLinearGradient(0,0,0,floor-top);
   g.addColorStop(0,'#fff78b');g.addColorStop(1,'#54ffd982');
   draw('M-34 0L-162 '+(floor-top)+'H162L34 0Z',g,'#fff996',3);
   for(let k=0;k<5;k++){let u=(k*.2+8-clock*.87%1)%1;ellipse(0,(floor-top)*u,32+106*u,10,null,'#ffffffba',3)}
   done()
  }
  prop(8,dest,top-160*(1-ease(t/.32)+ease((t-1.75)/.3)),236,.072*cos(t*9))
 }
 if(i===10&&!scene.hit){
  prop(4,b.x+side*68,b.y-45,157,-.78);
  if(t>.14)flameJet(b.x+side*70,b.y+40,PI/2,112+25*sin(39*t),18)
 }
 if(i===16){
  local(fanX,fanY);ctx.scale(side,1);
  prop(6,0,0,159,-.12);
  for(let j=0;j<8;j++){
   let d=((t*730+j*77)%365)+61,y=-87+j*19;
   line(d,y,d+69,y-10,'#e9faffba',3)
  }done()
 }
}
function frost(t){
 const s=.62+.38*ease((t-1.68)/.59);
 local(b.x,floor+5);ctx.scale(s,s);
 const ice=ctx.createLinearGradient(-100,-341,101,-7);
 ice.addColorStop(0,'#bffcffc7');ice.addColorStop(.4,'#32bbff5c');ice.addColorStop(1,'#adf2ffaa');
 draw('M-114 -22L-109 -294 -83 -341 68 -350 110 -306 118 -27 86 4 -88 4Z',ice,'#1877b4',6);
 draw('M-85 -13L-86 -297 -61 -322 87 -320 91 -19 71 -10Z',null,'#eefeffca',5);
 draw('M-108 -200L-20 -337 16 -338 -109 -151M-108 -129L35 -341 52 -341 -109 -106M89 -191L-22 -10H20L93 -137Z','#f5ffff66',null);
 draw('M-81 -335L-99 -292 -101 -247M-99 -226L-99 -203M73 -332L101 -299 105 -210M105 -51L105 -30 83 -7',null,'white',7);
 if(t>2.12)draw('M-110 -202L-53 -184 -63 -165 -8 -151 -39 -115M-47 -183L-45 -220',null,'#efffff',4);
 if(t>2.46)draw('M102 -75L49 -109 58 -141 -8 -151 22 -201 56 -208 65 -259 98 -278M22 -201L15 -241',null,'white',4);
 if(t>2.83)draw('M-9 -151L24 -91 9 -69 27 -3M-9 -151L-20 -216 -38 -263 -21 -330',null,'#e7fcff',5);
 done()
}
// Anchor a horizontal muzzle a short distance from the chosen joint.
function gunMount(s,p){
 const {side,i}=s,space=side===1?p.x:W-p.x;
 return{x:p.x-side*clamp(space*.414,i===8?61:50,i===8?185:157),y:p.y+(i===8?13:0)}
}
function pistol(s,p){
 const {t,side,hit,at}=s,g=gunMount(s,p),dt=t-at;
 const k=hit?sin(PI*unit(dt/.131))*(1-unit(dt/.13)*.74):0;
 const repeated=press&&selected===6;
 local(g.x,g.y);ctx.scale(side,1);
 if(hit&&dt<.052){
  ctx.globalAlpha=unit(1-dt/.052);
  glow(11,0,67,'#fff899');
  line(2,0,abs(p.x-g.x),0,'#fff1bbbf',1.8);
  draw('M-6 -8L12 -6 30 -21 22 -5 72 -1 20 6 29 17 8 5 -6 9Z','#ffd87b',null);
  draw('M-5 -4L11 -3 42 0 9 4 -5 4Z','#fffcea',null)
 }
 ctx.globalAlpha=repeated?1:unit((s.d-t)*30);
 const scale=clamp((side===1?g.x:W-g.x)/178,.48,1);ctx.scale(scale,scale);ctx.translate(-19*k,0);ctx.translate(-93,39);ctx.rotate(-.29*k);ctx.translate(93,-39);
 blit(ctx,props[0],-147,-19,149,107);done()
}
function hammer(s,p){
 const {side,t,at,hit}=s,u=unit(t/at),v=unit((t-at)/(s.d-at));
 // Pivot near the end of the handle. At contact the steel face is horizontal.
 const theta=hit?1.47+.08*sin(min(1,v*5)*PI)-.83*ease(v):-1.18-.12*sin(PI*u)+2.65*u**2.18;
 const height=220,w=148,arm=155;
 local(p.x,p.y);ctx.scale(side,1);
 const room=side===1?p.x:W-p.x,fit=clamp(room/360,.57,1);
 ctx.scale(fit,fit);
 const heightRoom=max(0,p.y-ceiling+48)/fit;
 const rise=max(0,264-heightRoom)*(1-ease((u-.68)/.32));
 ctx.translate(-arm+9,-49+rise-30*ease(v));
 if(!reduce&&u>.62&&!hit){
  for(let f=3;f>0;f--){
   local(0,0,theta-.116*f);ctx.globalAlpha=.12/f;
   blit(ctx,props[5],-w*.5,-height*.87,w,height);done()
  }
 }
 ctx.rotate(theta);
 ctx.globalAlpha=hit?unit((1-v)*2):unit(t*22);
 blit(ctx,props[5],-w*.5,-height*.87,w,height);
 done()
}
function flameJet(x,y,a,len,r){
 if(len<1)return;
 local(x,y,a);
 glow(len*.66,0,r*1.57,'#ff8d138c');
 ctx.rotate(PI/2);ctx.scale(1+.07*cos(clock*63),1);
 blit(ctx,plumes[2],-r*1.33,-len*1.04,r*2.7,len*1.09);done()
}
function burning(){
 if(!burn)return;
 const alpha=unit(burn*2.7);
 local(b.x,b.y);ctx.globalAlpha=alpha;glow(0,0,107,'#f8581088');
 for(let k=-1;k<=1;k++){
  const x=k*34,y=24+10*cos(11*k+clock*13),h=(114+21*sin(7*k+clock*17.1)+14*cos(k*13+clock*9))*alpha;
  local(x,y,k*.08+.1*cos(k*4+clock*13));
  ctx.scale(k?-1:1,1);
  const blend=.5+.5*sin(32*clock+4*k);
  ctx.globalAlpha=alpha*(1-blend*.85);
  blit(ctx,plumes[0],-32,-h,64,h+9);
  ctx.globalAlpha=alpha*blend;blit(ctx,plumes[1],-34,-h*1.14,68,h*1.14+10);
  done()
 }
 done()
}
function torch(s,p){
 const {t,at,side}=s,g=gunMount(s,p),u=unit(t/at);
 const target=s.hit?aim(s):p;
 const dx=target.x-g.x,dy=target.y-g.y,d=hypot(dx,dy),out=unit((s.d-t)/.1);
 const dir=atan2(dy,dx);
 flameJet(g.x,g.y,dir,(d+29)*u*out,39);
 local(g.x,g.y,dir);ctx.scale(1,side);ctx.globalAlpha=unit(t*29)*unit(out*2);
 const sc=clamp((side===1?g.x:W-g.x)/170,.5,1);ctx.scale(sc,sc);blit(ctx,props[2],-162,-30,165,95);done()
}
function syringe(s){
 const {side,t}=s,pt=aim(s),u=unit(t/.443);
 const insert=ease((t-.443)/.102),out=ease((t-.84)/.205),push=ease((t-.539)/.277);
 const gap=(1-u**2)*188+out*211,depth=17*insert*(1-out);
 const fit=clamp((side===1?pt.x:W-pt.x)/239,.47,1);
 local(pt.x,pt.y);ctx.scale(side*fit,fit);ctx.rotate(-.175+.08*(1-u));
 ctx.globalAlpha=unit(t*9)*unit((1.064-t)*9);
 if(depth>0){
  glow(0,0,13,'#00000099','#110a0400');
  line(-2,0,5,0,'#172036',3)
 }
 ctx.translate(depth-gap,0);
 // Hide the inserted length behind the trouser seam. Plunger and fluid share one edge.
 line(-52,0,-depth,0,'#303742',3);line(-52,-.6,-depth,-.6,'#e1f2ff',1.5);
 draw('M-61 -6H-45L-39 -2V3L-45 6H-61Z','#2c97b9','#102534',2);
 const glass=ctx.createLinearGradient(0,-17,0,17);
 glass.addColorStop(0,'#7792a6');glass.addColorStop(.29,'#f2fbff');glass.addColorStop(.69,'#9bb8ca');glass.addColorStop(1,'#557182');
 draw('M-155 -16H-62L-56 -10V10L-62 16H-155Z',glass,'#0d1b28',2.6);
 const piston=-143+push*77;
 ctx.fillStyle='#0783aa';ctx.fillRect(piston,-12,-61-piston,24);
 ctx.fillStyle='#4ee3ee';ctx.fillRect(piston,-9,-61-piston,8);
 line(piston-91,0,piston,0,'#17273a',11);line(piston-90,-1,piston,-1,'#dfe9ef',7);
 line(piston,-11,piston,11,'#15293e',8);
 for(let j=0;j<11;j++)line(-64-8*j,13,-64-8*j,j%2?9:5,'#132237',1.65);
 line(-151,-8,-66,-8,'#ffffffbd',3);
 for(const x of [-155,piston-91]){
  const w=x===-155?24:15;
  line(x,-w,x,w,'#172639',9);line(x,-w,x,w,'#b6d4e4',5)
 }
 done()
}
function tank(s){
 const {side,dest,t,at,d}=s,w=min(544,W*.91),delta=t-at;
 const lead=dest-side*(w*.305+30);
 const start=side===1?-w*.53:W+w*.53,end=side===1?W+w*.55:-w*.55;
 const travel=delta/(d-at);
 const x=t<at?lerp(start,lead,t/at):lerp(lead,end,.74*travel+.26*travel*travel);
 ellipse(x-side*w*.09,floor+4,w*.397,15,'#27171aa6');
 prop(10,x,floor-w*.228+sin(66*t)*1.24,w,0,side);
 for(let j=0;j<14;j++){
  const u=(t*1.91+j/14)%1;
  glow(x-side*w*(.36+.36*u),floor-58*u,21+34*u,'#d9ae76a1','#dba65d00')
 }
}
function plane(s,p){
 const {t,at,side}=s,w=min(W*.87,588),u=unit(t/at),dist=(1-u)*(W*.67+180);
 const ax=p.x-side*dist,ay=p.y-(p.y+115)*(1-u**1.46),theta=.2+.32*u;
 local(ax,ay);ctx.scale(side,1);ctx.rotate(theta);
 for(const n of [-1,1])line(-w*.85,n*26,-w*1.8,n*33,'#fffdf7a9',7);
 blit(ctx,props[11],-w,-w*.22,w,w*.3716);done()
}
function foreground(){
 burning();
 if(!scene||scene.wait)return;
 const s=scene,{i,t,side,at,hit,d,dest}=s,p=s.contact||aim(s),u=unit(t/at),v=unit((t-at)/(d-at));
 if(i<=5){
  local(p.x,p.y);ctx.scale(side,1);ctx.globalAlpha=unit((1-v)*2.6);
  if(i===0)symbol(0,-46-158*(1-u*u)-117*ease(v),11+49*(1-u+v),137,.93-v*.55);
  if(i===1)symbol(1,-6-289*(1-u)+116*v,4-89*sin(u*PI)+109*v,119,u*6.28-.41+v*3);
  if(i===2&&!hit)for(let j=-1;j<=1;j++)symbol(2,-(268+60*j)*(1-u)-13,35*j-sin(PI*u)*88,62,u*4+j);
  if(i===3)symbol(3,0,-48-239*(1-u*u)-146*ease(v),149,-.13);
  if(i===4)zigzag(24,-p.y,0,0);
  if(i===5)for(let j=0;j<5;j++)ellipse(-230*(1-u)-22*j,29-46*sin(j+.1+u*4),58,56,'#14b6e88a','#c6f5ff9c',3);
  done();return
 }
 if(i===6)pistol(s,p);
 if(i===7&&!hit){
  const a=ease(u/.72),z=unit((u-.72)/.28);
  prop(1,lerp(s.origin.x,p.x,a),lerp(s.origin.y,p.y,a)-91*sin(PI*a)-32*sin(z*PI),88,u*6.27)
 }
 if(i===8)torch(s,p);
 if(i===9)syringe(s);
 if(i===11)hammer(s,p);
 if(i===12){
  if(t<1.68){
   const fall=unit((t-.78)/.54)**2;
   const bounce=t>1.32?abs(sin((t-1.32)*17))*27*Math.exp(-(t-1.32)*8):0;
   const y=-141+fall*(floor+141)-bounce,w=214*(1-.96*ease((t-1.55)/.13));
   blit(ctx,props[9],dest-107,y-382,w,388)
  }else frost(t)
 }
 if(i===13)tank(s);
 if(i===14&&!hit)plane(s,p);
 if(i===15){
  const w=min(439,W*.9),h=w*.73;
  const y=-59+(floor+59)*unit((t-.06)/.556)**2-(floor+h)*ease((t-.823)/.347);
  prop(7,dest,y-h/2,w,0,1,h)
 }
}
