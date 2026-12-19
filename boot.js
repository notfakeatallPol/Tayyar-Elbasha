'use strict';
const GameBoot=(()=>{
 const assets=__IMAGE_URLS__, sizes=__SIZES__,core=__CORE__;
 const images=Object.create(null),loading=new Map(),done=new Set();
 const find=id=>document.getElementById(id);
 let saved,failed=false,started=false,engine,loaded=0;
 try{saved=JSON.parse(localStorage.getItem('bashaEG.v1'))}catch{}
 const night=!!(saved&&Number.isFinite(saved.money)&&Array.isArray(saved.owned)&&saved.night);
 const skyName=night?'night':'cairo';
 const required=[...core,skyName,'arabic','kufi','game'];
 const total=required.reduce((n,k)=>n+sizes[k],0);
 function fail(){
  if(failed||started)return;
  failed=true;find('loadMessage').textContent='التحميل مكملش. اتأكد من النت وجرّب تاني.';
  find('tryAgain').hidden=false;find('tryAgain').onclick=()=>location.reload()
 }
 function complete(name){
  if(failed||started||done.has(name))return;
  done.add(name);loaded+=sizes[name];
  const pct=Math.floor(100*loaded/total);
  find('loadMeter').setAttribute('aria-valuenow',pct);
  find('loadFill').style.width=pct+'%';
  find('loadPct').textContent=pct.toLocaleString('ar-EG')+'٪';
  if(done.size===required.length){
   try{engine()}catch(e){fail();console.error(e)}
  }
 }
 function load(name,priority='auto'){
  if(images[name])return Promise.resolve(images[name]);
  if(loading.has(name))return loading.get(name);
  const work=new Promise((resolve,reject)=>{
   const img=new Image();
   img.decoding='async';img.fetchPriority=priority;
   img.onload=async()=>{
    if(img.decode){try{await img.decode()}catch{if(!img.naturalWidth)return reject(Error(name))}}
    images[name]=img;resolve(img)
   };
   img.onerror=()=>reject(Error(name));
   img.src=assets[name]
  }).finally(()=>loading.delete(name));
  loading.set(name,work);return work
 }
 async function sky(useNight){
  const img=await load(useNight?'night':'cairo','high');
  document.documentElement.style.setProperty(useNight?'--night':'--day','url("'+img.src+'")')
 }
 function start(run){engine=run;complete('game')}
 function later(callback){
  if(window.requestIdleCallback)requestIdleCallback(callback,{timeout:1200});
  else setTimeout(callback,150)
 }
 function playable(prime){
  started=true;
  performance.mark('basha-playable');
  find('stage').removeAttribute('inert');
  find('stage').removeAttribute('aria-hidden');
  find('splash').remove();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   find('stage').classList.remove('startnight');
   later(()=>{
    const script=document.createElement('script');
    script.src='__VISITS__';script.async=true;script.fetchPriority='low';document.head.append(script);
    prime()
   })
  }))
 }
 function offlineOption(parent){
  if(!('serviceWorker' in navigator)||!window.isSecureContext)return;
  const button=document.createElement('button');button.id='offlineDownload';
  button.textContent='نزّل اللعبة للعب من غير نت';
  parent.append(button);
  button.onclick=async()=>{
   button.disabled=true;button.textContent='بنحمّل باقي الصور والأصوات…';
   try{
    const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
    const worker=reg.installing||reg.waiting||reg.active;
    if(!worker)throw Error('Unavailable');
    await new Promise((resolve,reject)=>{
     const check=()=>{
      if(worker.state==='activated')resolve();
      if(worker.state==='redundant')reject(Error('Incomplete'))
     };
     worker.addEventListener('statechange',check);check()
    });
    button.textContent='اللعبة جاهزة من غير نت ✓'
   }catch{
    button.disabled=false;button.textContent='التحميل مكملش. جرّب تاني'
   }
  }
 }
 if(night)find('stage').classList.add('startnight');
 sky(night).then(()=>complete(skyName),fail);
 for(const key of core)load(key,['face00','wardrobe'].includes(key)?'high':'auto').then(()=>complete(key),fail);
 for(const [key,family] of [['arabic','Arabic'],['kufi','Kufi']]){
  if(document.fonts?.load)document.fonts.load('700 20px '+family,'طيّر الباشا').then(()=>complete(key),fail);
  else complete(key)
 }
 if(!document.getElementById('themeCSS').sheet)fail();
 return {images,load,sky,start,playable,offlineOption,fail}
})();
