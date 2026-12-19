'use strict';
// Keep speech on a separate bus. Only instrumental effects vary in pitch.
const mixer=(()=>{
 let ctx, master, fx, music, voice, duck, voiceNode, musicNode, demo, speechUntil=-1, nextLine=-1, lastLine='', lastTool=-1, lastHit=-5, count=0, lastWall=-1, lastBrass=-1;
 const buffers=new Map(),live=new Set(),mostRecent={};
 const tunes=['street','cafe','ring','nile','baladi'];
 let musicIndex=0;
 const played=[];
 function bg(){
  if(!ctx||profile.mute||document.hidden||info.open||!settings().music||musicNode||info.classList.contains('studio')||['off','feast'].includes(profile.track))return;
  const key=tunes.includes(profile.track)?profile.track:tunes[musicIndex++%tunes.length];
  musicNode=play(key,{amp:.69})
 }
 const setting={voice:95,fx:76,music:27};
 function settings(){
  profile.levels??={};
  for(const k in setting)if(!Number.isFinite(profile.levels[k]))profile.levels[k]=setting[k];
  return profile.levels
 }
 function init(){
  if(!window.AudioContext&&!window.webkitAudioContext)return false;
  if(!ctx){
   try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    const limit=ctx.createDynamicsCompressor();
    limit.threshold.value=-10;limit.knee.value=9;limit.ratio.value=5;limit.attack.value=.002;limit.release.value=.115;
    limit.connect(ctx.destination);
    function bus(next){const n=ctx.createGain();n.connect(next);return n}
    master=bus(limit);duck=bus(master);fx=bus(duck);music=bus(duck);voice=bus(master);
    restoreFridge();levels(true)
   }catch{ctx=null;return false}
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
  if(!info.open&&!info.classList.contains("studio"))bg();
  return true
 }
 function levels(now=false){
  if(!ctx)return;
  const p=settings();
  for(const [n,v] of [[voice,p.voice/100],[music,p.music/100],[fx,p.fx/100],[master,profile.mute?0:.88]]){
   n.gain.cancelScheduledValues(ctx.currentTime);
   if(now)n.gain.setValueAtTime(v,ctx.currentTime);else n.gain.setTargetAtTime(v,ctx.currentTime,.008)
  }
 }
 // Cache compressed requests during a first interaction, then decoded buffers.
 // All callers for the same sound share one in-flight fetch and decode.
 const loading=new Map(),raw=new Map();
 function bytes(key){
  if(!raw.has(key)){
   const req=fetch(clips[key].url,{credentials:'same-origin'}).then(r=>{
    if(!r.ok)throw Error('Sound unavailable');
    return r.arrayBuffer()
   }).catch(e=>{raw.delete(key);throw e});
   raw.set(key,req)
  }
  return raw.get(key)
 }
 function prepare(key){
  if(buffers.has(key))return Promise.resolve(buffers.get(key));
  if(loading.has(key))return loading.get(key);
  const work=bytes(key).then(data=>ctx.decodeAudioData(data)).then(buffer=>{
   if(clips[key]?.group==='music'){
    for(const k of buffers.keys())if(k!==key&&clips[k]?.group==='music')buffers.delete(k)
   }
   buffers.set(key,buffer);return buffer
  }).finally(()=>{loading.delete(key);raw.delete(key)});
  loading.set(key,work);return work
 }
 function warm(i){
  if(!ctx||profile.mute)return;
  const list=[['punch0','punch1'],['slipper0','slipper1'],['tomato0','tomato1'],['stamp0','stamp1'],
   ['zap0','zap1'],['wave0','wave1'],['crackshot','brass'],['fuse','boom0','boom1'],['torch','embers'],
   ['sting','push'],['rocket','boom0','boom1'],['pass','iron'],
   ['pass','slam','slamrock','hinge','bottle','frost','ice'],['treads','slamrock','slide'],['jet','boom0','boom1'],
   ['flyby','slamrock','slam'],['fan'],['saucer','thump']][i]||[];
  if(settings().fx)for(const key of [...list,'drive'])prepare(key).catch(()=>{});
  if(settings().voice){
   const key=i===12?(clips.myfridge?'myfridge':profile.talk==='short'||(profile.talk==='mix'&&clock-lastFridge<11)?'watershort':'wateronly'):comments[i]?.[0];
   if(key)prepare(key).catch(()=>{})
  }
 }
 function prime(){
  if(profile.mute||profile.levels.voice===0||navigator.connection?.saveData)return;
  const key=profile.talk==='short'?'watershort':'wateronly';
  if(!buffers.has(key)&&!loading.has(key)&&!clips.myfridge)bytes(key).catch(()=>{})
 }
 function stop(v,fade=.024){
  if(!v||!ctx||!live.has(v))return;
  v.cancelled=true;
  if(!v.player){live.delete(v);return}
  const t=ctx.currentTime;
  v.level.gain.cancelScheduledValues(t);v.level.gain.setTargetAtTime(0,t,fade*.28);
  try{v.player.stop(t+fade)}catch{}
 }
 function play(key,{at=0,amp=1,pan=0,rate=1,preview=false,limit=0}={}){
  if(!ctx||profile.mute||document.hidden||!clips[key])return null;
  const group=clips[key].group;
  if(!settings()[group])return null;
  const t=ctx.currentTime+at;
  const item={group,key,preview,player:null,cancelled:false,duration:clips[key].size/24000};
  live.add(item);
  function finish(ended){
   if(!live.delete(item))return;
   item.player?.disconnect();item.level?.disconnect();item.stereo?.disconnect();
   if(item===demo){demo=null;showPlaying('')}
   if(item===voiceNode){
    voiceNode=null;
    if(!ended){
     speechUntil=nextLine=-1;
     duck.gain.cancelScheduledValues(ctx.currentTime);duck.gain.setTargetAtTime(1,ctx.currentTime,.025)
    }
   }
   if(item===musicNode){musicNode=null;if(ended&&!item.cancelled)bg()}
  }
  function start(buf){
   const now=ctx.currentTime;
   if(item.cancelled||!live.has(item)||profile.mute||document.hidden||!settings()[group]||
      (limit&&t+limit<=now)||(!preview&&group==='fx'&&now-t>.8))return finish(false);
   const when=max(t,now),player=item.player=ctx.createBufferSource(),level=item.level=ctx.createGain();
   player.buffer=buf;player.playbackRate.value=group==='voice'?1:rate;
   const dest=group==='voice'?voice:group==='music'?music:fx;
   player.connect(level);level.gain.value=amp;
   if(ctx.createStereoPanner&&pan){
    const stereo=item.stereo=ctx.createStereoPanner();
    stereo.pan.value=clamp(pan,-.68,.68);level.connect(stereo);stereo.connect(dest)
   }else level.connect(dest);
   if(item===voiceNode&&when>t+.015){
    const late=when-t;
    speechUntil+=late;nextLine+=late;
    duck.gain.cancelScheduledValues(now);duck.gain.setTargetAtTime(.68,now,.024);duck.gain.setTargetAtTime(1,speechUntil,.092)
   }
   player.onended=()=>finish(true);
   player.start(when,0,Math.min(buf.duration,item.duration));
   if(limit)player.stop(t+limit)
  }
  if(buffers.has(key))start(buffers.get(key));
  else prepare(key).then(start).catch(()=>finish(false));
  return item
 }
 function effect(name,amp=1,pan=0,at=0,spread=.04){
  if(!ctx||profile.mute||info.open)return;
  if(clips[name+'0']){
   const n=mostRecent[name]===0?1:0;mostRecent[name]=n;name+=n
  }
  play(name,{amp,pan,at,rate:1+rand(-spread,spread)})
 }
 function voiceLine(choices,delay=.12,force=false){
  if(!ctx||profile.mute||!settings().voice||document.hidden||info.open)return false;
  const t=ctx.currentTime;
  if((voiceNode&&!voiceNode.player)||t<speechUntil+.08||(!force&&(t<nextLine||clock<quipEnd)))return false;
  const valid=choices.filter(k=>clips[k]&&(profile.talk!=='short'||k==='myfridge'||clips[k].size<48000));
  if(!valid.length)return false;
  let pool=valid.filter(k=>k!==lastLine&&!played.includes(k));
  if(!pool.length)pool=valid.filter(k=>k!==lastLine);
  const key=(pool.length?pool:valid)[0];
  if(!key||key===lastLine&&!force&&t<nextLine+2.3)return false;
  const node=play(key,{at:delay,amp:1.02});
  if(!node)return false;
  voiceNode=node;lastLine=key;played.unshift(key);if(played.length>7)played.pop();
  speechUntil=t+delay+node.duration;nextLine=speechUntil+rand(1.6,2.7);
  const param=duck.gain;param.cancelScheduledValues(t);param.setTargetAtTime(.68,t+max(0,delay-.045),.024);param.setTargetAtTime(1,speechUntil,.092);
  bubbleTill=0;chatAt=clock+rand(5.4,8.9);
  return true
 }
 function speaking(){return ctx&&(ctx.currentTime<speechUntil+.12||!!(voiceNode&&!voiceNode.player))&&settings().voice&&!profile.mute}
 function halt(){
  if(!ctx)return;
  for(const v of live)stop(v);
  voiceNode=musicNode=demo=null;speechUntil=nextLine=-1;lastLine='';lastTool=-1;count=0;
  duck.gain.cancelScheduledValues(ctx.currentTime);duck.gain.setValueAtTime(1,ctx.currentTime);
  showPlaying('')
 }
 const comments=[
 ['power','strong','steadfast','evil','challenge'],['again','sir','fullrespect','admire','strong'],
 ['market','seven','appreciate','thanks','package'],['refuse','reject','point','urgent','agreed'],
 ['electric','gasline','energy','tech','fullpower'],['stable','fullmoney','billion','reassure','market'],
 ['cease','fullstop','urgent','power','stop'],['evil','crisis','again','cease'],
 ['gas','clean','focus','energy','gasline'],['support','thanks','steadfast','appreciate'],
 ['leap','visit','go','strong'],['strong','power','steadfast','challenge','effort'],
 [],['stable','solve','reassure','power','respect'],
 ['visit','deal','billion','fullmoney','leap'],['solve','invest','approach','package','billion','seven','deal'],
 ['fullenergy','clean','energy','tech','electric'],['impossible','fullrespect','sure','again','result']
 ];
 function hit(i,x){
  if(!ctx||profile.mute)return;
  const t=ctx.currentTime,pan=x/W-.5;
  const effectKey=['punch','slipper','tomato','stamp','zap','wave','crackshot','boom','torch','sting','boom','iron','slam','slamrock','boom','slamrock','fan','thump'][i];
  if(effectKey)effect(effectKey,i===6?.78:1,pan);
  if([0,1,3,7,11,13,14,15].includes(i))effect('drive',i<2?.76:.9,pan,.012,.075);
  if(i===6&&t-lastBrass>.38){effect('brass',.19,pan,.29,.12);lastBrass=t}
  if(i===8&&t-lastHit>.66)effect('embers',.47,pan,.08);
  if(i===12){lastHit=t;return}
  if(i!==lastTool||t-lastHit>6)count=0;
  lastHit=t;lastTool=i;
  const bank=comments[i],len=bank.length;
  const pool=bank.slice(count%len).concat(bank.slice(0,count%len));
  if(profile.talk==='long'||(profile.talk==='mix'&&count%3===2))pool.sort((a,b)=>(clips[b].size>=48000)-(clips[a].size>=48000));
  if(quipEnd>clock)return;
  if(voiceLine(pool,[.12,.22,.25,.295,.25,.31,.16,.34,.24,.34,.31,.29,.32,.38,.43,.3,.16,.25][i]))count++
 }
 function throwLine(){voiceLine(['leap','visit','go','again'],.16)}
 let lastFridge=-20;
 function fridge(){
  if(!ctx||profile.mute||!settings().voice)return false;
  stop(voiceNode);voiceNode=null;speechUntil=nextLine=-1;
  duck.gain.cancelScheduledValues(ctx.currentTime);duck.gain.setTargetAtTime(1,ctx.currentTime,.025);
  const quick=profile.talk==='short'||(profile.talk==='mix'&&clock-lastFridge<11);
  const key=clips.myfridge?'myfridge':quick?'watershort':'wateronly';
  if(!voiceLine([key],.025,true))return false;
  lastFridge=clock;
  return key
 }

 function wall(x,strength){
  if(!ctx||ctx.currentTime-lastWall<.20)return;
  lastWall=ctx.currentTime;
  const v=clamp(strength/1500,.25,.85);
  effect(strength>810?'slamrock':'drive',v,x/W-.5,0,.085)
 }
 function score(n){
  if(n%8===0)effect('coin',.31,0,.09,.06)
 }
 function feast(){
  if(!ctx||profile.mute)return;
  if(profile.track==='feast'){stop(musicNode);musicNode=play('baladi',{amp:.74,limit:turbo})}
  effect('unlock',.48,0,0,0)
 }
 function grabSound(){effect('grab',.73);}
 
 function openTool(){effect('unlock',1);voiceLine(['won','thanks'],.31,true)}
 function idle(){
  if(!ctx||ctx.currentTime-lastHit>28||!voiceLine(['audience','allow','end','ladies','stage','welcome','more'],.03))return false;
  return true
 }
 function toggle(){
  profile.mute=!profile.mute;
  if(profile.mute)halt();else init();
  levels();save();muteButton();if(!profile.mute)effect('tap',.7);
  if(info.classList.contains('studio'))syncSliders()
 }
 function showPlaying(key){
  document.querySelectorAll('.sampler').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.clip===key)))
 }
 function preview(key){
  if(!init())return;
  const p=settings(),g=clips[key].group;
  if(demo?.key===key){stop(demo);demo=null;showPlaying('');return}
  stop(demo);profile.mute=false;if(p[g]===0)p[g]=setting[g];levels();save();muteButton();syncSliders();
  demo=play(key,{preview:true});showPlaying(key)
 }
 function syncSliders(){
  const p=settings();
  for(const k of Object.keys(setting)){
   if(!$('vol-'+k))continue;
   $('vol-'+k).value=p[k];$('num-'+k).textContent=p[k]+'%';
   $('vol-'+k).style.setProperty('--amount',p[k]+'%')
  }
  const main=$('allMute');if(main){main.textContent=profile.mute?'شغّل الصوت':'اكتم الكل';main.setAttribute('aria-pressed',String(profile.mute))}
 }
 function change(k,value){
  settings()[k]=+value;
  if(+value>0&&profile.mute){profile.mute=false;muteButton()}
  levels();syncSliders();save();bg()
 }
 // Local audio import. Save a small mono excerpt, never the original file.
 function installFridge(data){
  const bytes=atob(data),buffer=ctx.createBuffer(1,bytes.length>>1,24000),x=buffer.getChannelData(0);
  for(let i=0;i<x.length;i++)x[i]=((bytes.charCodeAt(i*2)+256*bytes.charCodeAt(i*2+1))<<16>>16)/32768;
  buffers.set('myfridge',buffer);clips.myfridge={group:'voice',label:'تسجيل التلاجة بتاعي',size:x.length}
 }
 function restoreFridge(){try{const data=localStorage.getItem('bashaEG.fridge');if(data)installFridge(data)}catch{}}
 function importFridge(){
  const upload=$('fridgeFile'),status=$('fridgeStatus'),editor=$('slice');
  if(clips.myfridge)status.textContent='التسجيل بتاعك جاهز.';
  let source;
  $('erase').hidden=!clips.myfridge;
  $('erase').onclick=()=>{stop(demo);delete clips.myfridge;buffers.delete('myfridge');try{localStorage.removeItem('bashaEG.fridge')}catch{}$('erase').hidden=true;status.textContent='رجّعنا تسجيل التلاجة الأصلي.';editor.hidden=true;upload.value='';$('linesTab').click()};
  upload.onchange=async()=>{
   const f=upload.files[0];if(!f)return;
   editor.hidden=true;
   if(!init()||f.size>22000000){status.textContent='اختار ملف صوت أصغر من ٢٢ ميجا.';return}
   try{
    status.textContent='ثانية واحدة…';source=await ctx.decodeAudioData(await f.arrayBuffer());
    if(!info.open||!$('from'))return;
    $('from').max=Math.max(0,source.duration-.2);$('from').value=0;
    $('length').value=Math.min(7,+source.duration.toFixed(2));
    status.textContent='مدّة الملف '+source.duration.toFixed(1)+' ثانية. اختار البداية والمدّة بالثواني.';editor.hidden=false
   }catch{status.textContent='مش قادر أقرأ التسجيل. جرّب MP3 أو WAV.'}
  };
  $('useSlice').onclick=()=>{
   const from=clamp(+$('from').value,0,source.duration),d=min(9,source.duration-from,+$('length').value);
   if(!Number.isFinite(d)||d<.1){status.textContent='راجع البداية والمدّة.';return}
   const y=source.getChannelData(0),n=Math.floor(d*24000);let data='';
   for(let j=0;j<n;j++){
    const pos=(from+j/24000)*source.sampleRate,k=Math.floor(pos);
    const sample=(y[k]||0)*(1-pos+k)+(y[k+1]||0)*(pos-k);
    const v=Math.round(clamp(sample,-1,1)*32767*Math.min(1,j/240,(n-j)/480));
    data+=String.fromCharCode(v&255,(v>>8)&255)
   }
   const packed=btoa(data);installFridge(packed);
   try{localStorage.setItem('bashaEG.fridge',packed);status.textContent='اتحفظ في المتصفح للمشهد الجاي.'}catch{status.textContent='اشتغل للمرّة دي بس. المتصفح منع الحفظ.'}
   $('erase').hidden=false;$('linesTab').click();preview('myfridge')
  }
 }
 function soundboard(){
  halt();info.classList.add('studio');init();
  const channels=[['voice','صوت السيسي','again'],['fx','المؤثرات','slipper0'],['music','المزيكا','baladi']];
  const sliders=channels.map(([g,title])=>'<label class="range-row"><span>'+title+'</span><input id="vol-'+g+'" aria-label="'+title+'" type="range" min="0" max="100" step="1" dir="ltr"><b id="num-'+g+'" dir="ltr"></b></label>').join('');
  const options='<div id="choices"><label>الردود<select id="talk"><option value="mix">متنوّعة</option><option value="long">فضّل الطويلة</option><option value="short">سريعة بس</option></select></label><label>المزيكا<select id="track"><option value="shuffle">كل التراكات</option>'+tunes.map(k=>'<option value="'+k+'">'+clips[k].label+'</option>').join('')+'<option value="feast">وقت الهيصة بس</option><option value="off">من غير مزيكا</option></select></label></div>';
  const custom='<details class="sourceInfo"><summary>بدّل تسجيل التلاجة</summary><p>اختار ملف صوت من جهازك وحدّد لحد ٩ ثواني. المقطع بيفضل في المتصفح عندك. <a href="'+bashaSources.fridge[1]+'" target="_blank" rel="noopener noreferrer">شوف فيديو التلاجة الأصلي</a></p><input type="file" accept="audio/*" id="fridgeFile"><p id="fridgeStatus" role="status"></p><div id="slice" hidden><label>بداية <input id="from" type="number" step="0.1" min="0"></label><label>مدّة <input id="length" type="number" step="0.1" min="0.1" max="9"></label><button id="useSlice">احفظ واسمع</button></div><button hidden id="erase">امسح تسجيلي</button></details>';
  panel('علبة الأصوات' ,'<div class="sliders">'+sliders+'</div>'+options+'<div class="bankNav"><button id="linesTab" aria-pressed="true">الإفيهات</button><button id="longTab">الطويلة</button><button id="mixTab">مزيكا</button><button id="fxTab" aria-pressed="false">المؤثرات</button><button id="allMute"></button></div>'+custom+'<div id="pads"></div><details class="sourceInfo"><summary>التسجيلات منين؟</summary><p>دي مقتطفات حقيقية من تسجيلات عامة. قصّيناها ونضّفنا الصوت وظبّطنا مستواه. توقيتها في اللعبة ساخر، والفقاعات إفيهات مكتوبة للّعبة. جملة التلاجة من <a target="_blank" rel="noopener noreferrer" href="'+bashaSources.fridge[1]+'">مؤتمر الشباب، ٢٦ أكتوبر ٢٠١٦، الجزيرة مباشر</a>. صوت الميّه من <a href="'+bashaSources.bottle[1]+'" target="_blank" rel="noopener noreferrer">mewpudding101 · Freesound · CC0</a>.</p><p><a target="_blank" rel="noopener noreferrer" href="'+bashaSources.address[1]+'">المفوضية الأوروبية، القاهرة، ١٧ مارس ٢٠٢٤</a><br><span dir="ltr">© European Union, 2026 · <a href="'+bashaSources.address[3]+'" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></span></p><p>تسجيلات البيت الأبيض من <a target="_blank" rel="noopener noreferrer" href="'+bashaSources.april[1]+'">٣ أبريل</a> و<a target="_blank" rel="noopener noreferrer" href="'+bashaSources.may[1]+'">٢١ مايو ٢٠١٧</a>، منها ضحك الحضور.</p></details>','نرجع للّعب');
  const tabs=['linesTab','longTab','mixTab','fxTab'];
  function pads(tab){
   stop(demo);demo=null;
   tabs.forEach(id=>$(id).setAttribute('aria-pressed',String(id===tab)));
   const keys=Object.keys(clips).filter(k=>{
    const c=clips[k];if(tab==='mixTab')return c.group==='music';
    if(tab==='fxTab')return c.group==='fx';
    return c.group==='voice'&&(tab==='linesTab'||c.size>=48000)
   });
   if(tab==='longTab')keys.sort((a,b)=>clips[b].size-clips[a].size);
   $('pads').innerHTML=keys.map(k=>'<button class="sampler '+(clips[k].label.length>22?'long':'')+'" data-clip="'+k+'" aria-pressed="false"><i></i>'+clips[k].label+'</button>').join('');
   $('pads').querySelectorAll('button').forEach(btn=>btn.onclick=()=>preview(btn.dataset.clip))
  }
  tabs.forEach(id=>$(id).onclick=()=>pads(id));pads('linesTab');syncSliders();importFridge();
  $('allMute').onclick=toggle;
  for(const id of ['track','talk']){
    $(id).value=profile[id];
    $(id).onchange=()=>{profile[id]=$(id).value;save();if(id==='track'){stop(demo);demo=null;if(tunes.includes(profile.track))preview(profile.track)}}
  }

  for(const [g,title,key] of channels){
   const slider=$('vol-'+g);
   slider.oninput=()=>change(g,slider.value);
   slider.onchange=()=>{if(!profile.mute&&+slider.value>0&&demo?.group!==g)preview(key)}
  }
 }
 function exit(){
  if(!info.classList.contains('studio')){bg();return}
  info.classList.remove('studio');stop(demo);demo=null;chatAt=clock+6;
  bg();if(profile.track==='feast'&&turbo>0&&ctx&&!profile.mute){
   musicNode=play('baladi',{amp:.7,limit:turbo})
  }
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){halt();ctx?.suspend().catch(()=>{})}else if(ctx&&!profile.mute){ctx.resume().catch(()=>{});bg()}});
 function cash(){if(!profile.mute&&init())play('coin',{amp:.65})}
 function pauseShot(on){
  if(!ctx||document.hidden)return;
  if(on)ctx.suspend().catch(()=>{});else ctx.resume().catch(()=>{})
 }
 return {init,prime,warm,cash,pauseShot,throwLine,fridge,levels,toggle,halt,hit,wall,score,feast,effect,voiceLine,grabSound,openTool,idle,speaking,soundboard,exit}
})();
