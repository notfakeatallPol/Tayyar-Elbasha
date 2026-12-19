'use strict';
// Everything here runs on the same 120 Hz simulation clock as scene contact events.
let hitPause=0,comboTimer=0,downUntil=0,rising=null,marks=[],landed=-1;
let jolt={x:0,y:0,life:0};
const angle=a=>atan2(sin(a),cos(a)),lerp=(a,b,t)=>a+(b-a)*t;
function resetMotion(){
 hitPause=comboTimer=downUntil=0;marks=[];rising=null;landed=-1;jolt.life=0
}
function neckStep(dt){
 const looking=phase==='stand'?.035*sin(clock*1.62):0;
 b.nw+=((looking-b.neck)*220-18*b.nw-b.w*3.6)*dt;b.neck=clamp(b.neck+b.nw*dt,-.49,.49);
 b.dv+=(-b.duck*260-21*b.dv)*dt;b.duck=clamp(b.duck+b.dv*dt,-6,22)
}
function beginRise(){
 phase='rise';b.vx=b.vy=b.w=0;b.a=angle(b.a);
 rising={x:b.x,y:b.y-floor,a:b.a,u:0,d:.29+.21*min(1,abs(b.a))}
}
function recover(dt){
 const r=rising,u=r.u=unit(r.u+dt/r.d),f=ease(u),lean=Math.sign(r.a||1)*.15*sin(PI*u);
 b.a=lerp(r.a,sin(clock*1.85)*.013,f)+lean;
 b.y=floor+lerp(r.y,-122+.81*(1+sin(clock*2.84)),f)+sin(PI*u)*17-3.8*sin(PI*unit((u-.63)/.37));
 b.x=lerp(r.x,clamp(r.x,110,W-110),f)-28*lean;
 b.y-=max(0,head().y+85-floor,b.y+53-floor);
 if(u>=1){phase='stand';rising=null;airTime=0}
}
function launch(side,speed,lift,spin,part=1,hold=.24){
 fly();airTime=0;wallCD=.052;downUntil=clock+hold;
 const scale=turbo?1.105:1;
 b.vx=clamp(b.vx*.22+side*speed*scale,-1610,1610);
 b.vy=clamp(b.vy*.13-lift*scale,-1640,1660);
 b.w=clamp(b.w*.26+side*spin*(part===0?1.29:part>=4?-.84:part===1?.78:.93),-12,12);
 b.nw+=side*(part===0?9:-4.1);b.dv+=part===0?152:45;
 for(let k=0;k<4;k++){
  const l=limbs[k],direct=k+2===part;
  l.vx=l.vx*.2+(direct?1.4:.18)*b.vx+55*(k%2?1:-1);
  l.vy=l.vy*.2+(direct?1.28:k<2?.46:.16)*b.vy
 }
}
function camera(){
 if(!shake||reduce)return;
 const u=shake/jolt.life,f=u*u*Math.cos((1-u)*8.8);
 ctx.translate(jolt.x*f,jolt.y*f)
}
function impact(x,y,dx,dy,mass=1,kind='dust'){
 const ground=kind==='ground',hot=kind==='hot',amp=min(2,mass),a=atan2(dy,dx);
 if(!reduce){
  const kick=amp*5.9;
  jolt={x:cos(a)*kick,y:sin(a)*kick+(ground?-1:1)*amp*1.65,life:.09+amp*.073};shake=jolt.life
 }
 if(ground){
  marks.push({x,y:floor,t:0,d:4.8,r:32+mass*36,k:'crack'});
  if(marks.length>12)marks.shift()
 }
 for(let n=0;n<Math.round(6+10*amp);n++){
  const dir=ground?-rand(.1,3):a+rand(-1.38,1.38),v=rand(97,416)*amp;
  const k=hot?'ember':ground&&n%2?'grit':'dust';
  particle(x+rand(-5,5),y+rand(-6,3),k,cos(dir)*v,sin(dir)*v-53,k==='dust'?rand(4,14):rand(1,4),rand(.17,.44)+amp*.095)
 }
}
function explode(x,y,scale){
 impact(x,y,0,-1,1.56*scale,'hot');
 effects.push({k:'blast',x,y,scale,t:0,d:.68});
 marks.push({k:'scorch',x,y:floor,t:0,d:6,r:126*scale});
 for(let j=0;j<32;j++){
  const a=rand(-PI,PI),v=rand(90,535)*scale;
  particle(x,y,j%2?'soot':'grit',v*cos(a),v*sin(a)-162,j%2?rand(15,42):rand(2,6),rand(.41,1.06))
 }
}
function stepEffects(dt){
 for(const p of burst){
  p.t+=dt;p.a+=p.w*dt;
  const float=['smoke','soot','dust','steam','bubble'].includes(p.k);
  if(float){p.vx*=1-dt*4;p.vy+=(p.k==='dust'?30:-66)*dt;p.vy*=1-dt*2}
  else p.vy+=dt*(p.k==='ember'?460:1210);
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.y>floor&&p.vy>0&&!float){
   p.y=floor;p.vy*=-.31;p.vx*=.63;p.w*=.55;
   if(abs(p.vy)<26){p.vx*=.82;p.w=0}
  }
 }
 for(const arr of [effects,stains,marks])for(const p of arr)p.t+=dt;
 burst=burst.filter(p=>p.t<p.d);effects=effects.filter(e=>e.t<e.d);stains=stains.filter(e=>e.t<e.d);marks=marks.filter(e=>e.t<e.d)
}
function glow(x,y,r,inner,outer='#ff781200'){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function drawMarks(){
 for(const p of marks){
  local(p.x,floor+3);ctx.scale(1,.24);ctx.globalAlpha=.75*unit((p.d-p.t)*.7);
  if(p.k==='scorch')glow(0,0,p.r,'#130f0cdb','#33180600');
  else if(p.k==='track'){
   for(let u=-p.r;u<p.r;u+=17){
    line(u,-40,u+9,-1,'#49301b77',9);line(u+9,1,u,40,'#49301b77',9)
   }
  }else{
   glow(0,0,p.r,'#3d231c9c','#281d1000');
   for(let j=0;j<7;j++){
    local(0,0,j*PI*2/7+p.x);
    const w=p.r*(.5+.45*abs(sin(p.x+j)));
    draw('M0 0L'+w*.42+' -8L'+w*.64+' 5L'+w+' -3',null,'#462e249c',3);done()
   }
  }
  done()
 }
}
function specks(){
 for(const p of burst){
  const t=unit(p.t/p.d);
  local(p.x,p.y,p.a);ctx.globalAlpha=unit((1-t)*2.1)*(p.k==='soot'?ease(t*5):1);
  if(['soot','dust','smoke','steam'].includes(p.k)){
   const c=p.k==='dust'?'#e2be8c9e':p.k==='steam'?'#d8faffbd':'#2d2926ce';
   glow(0,0,p.s*(.7+1.9*t),c,c.slice(0,7)+'00')
  }else if(p.k==='ember'||p.k==='spark'||p.k==='star'){
   ctx.rotate(atan2(p.vy,p.vx)-p.a);
   line(-min(33,hypot(p.vx,p.vy)*.034),0,0,0,'#ff8419',min(3,p.s));
   ellipse(0,0,2,1.4,'#fff5a6')
  }else if(p.k==='shell'){
   ctx.fillStyle='#955326';ctx.fillRect(-7,-3,14,6);line(-6,-1,6,-1,'#ffdb76',2);line(-6,-3,-6,3,'#f5b342',2)
  }else{
   ctx.scale(p.s,p.s);
   if(p.k==='chip')draw('M-.7 -.9L.7 -.3 .42 .85 -.55 .36Z','#9dedff','#ecffff',.11);
   if(p.k==='grit')draw('M-1 -.5L.5 -1 1 .48 0 .9 -1 .5Z','#533725','#a57842',.18);
   if(p.k==='tomato')ellipse(0,0,1,1.45,'#ff4513','#ae3021',.15);
   if(p.k==='bubble'){ellipse(0,0,1,1,'#7ae6ff60','#d9fbff',.14);ellipse(-.35,-.5,.2,.17,'white')}
  }
  done()
 }
}
function showEffects(){
 for(const e of effects){
  const u=e.t/e.d;
  if(e.k==='blast'){
   local(e.x,e.y);ctx.scale(e.scale,e.scale);ctx.globalAlpha=(1-u)**1.28;
   const r=32+Math.pow(u,.46)*237;
   if(u<.5&&!reduce)ellipse(0,0,r*1.56,r*1.56,null,'#fff3da72',6*(1-u));
   glow(0,0,r*1.65,'#ff8d11');
   for(let j=0;j<15;j++){
    const f=j*2.4,x=cos(f)*(.3+.55*sin(f*3))*r,y=sin(f)*r*.76-u*76;
    glow(x,y,r*(.46+.2*sin(j*7)),'#ffe866','#e0350600')
   }
   for(let j=0;j<7;j++){
    local(0,-u*36,j*PI*2/7+.21*u);blit(ctx,plumes[j%2],-r*.51,-r*1.3,r*1.02,r*1.51);done()
   }
   glow(0,-24*u,r*.85,'#fffde9','#ff9b0c00');done()
  }
 }
}

// Two rigid links per limb. The elbow and knee follow independent hands and shoes.
function cloth(a,b,w){
 const g=ctx.createLinearGradient(a.x-w*.48,a.y,a.x+w*.5,a.y);
 g.addColorStop(0,'#141526');g.addColorStop(.22,'#374363');g.addColorStop(.48,'#232d48');g.addColorStop(.88,'#12182a');g.addColorStop(1,'#0e1120');
 line(a.x,a.y,b.x,b.y,'#0b1020',w+3);line(a.x,a.y,b.x,b.y,g,w)
}
// Pin both ends of each fabric segment to the skeleton. The round overlap
// hides the cut edge at the joint while the forearm or shin rotates.
function joint(q,i){
 const arm=i<2,side=i%2?1:-1,a=pose((arm?48:23)*side,arm?-25:35);
 const d=max(1,hypot(a.x-q.x,a.y-q.y)),lift=scene?.i===9&&scene.latched?needlePose():0;
 const free=phase==='stand'&&!scene?.latched?0:phase==='rise'&&rising?1-ease(rising.u):1;
 const bend=min((arm?8:3)+free*(arm?13:16),Math.sqrt(max(0,(arm?45:38)**2-(d/2)**2)));
 const flex=bend*(arm?side:lift?scene.side:side);
 const k={x:(q.x+a.x)/2+flex*(q.y-a.y)/d,y:(q.y+a.y)/2-flex*(q.x-a.x)/d};
 if(!wardrobe.naturalWidth){cloth(a,k,arm?30:36);cloth(k,q,arm?26:32);return}
 const row=wallet.wearing,base=suits[row][2],center=arm?[922,921,913][row]:[1253,1253,1244][row];
 const width=arm?160:308,sx=center-width/2,scale=arm?.302:.307;
 const ink=arm?['#182237','#403b25','#dad6d2'][row]:['#121828','#322f20','#161f36'][row];
 const piece=(p,r,top,rows,start,end,flip)=>{
  local(p.x,p.y,atan2(p.x-r.x,r.y-p.y));ctx.scale(flip,1);
  ctx.drawImage(wardrobe,sx,base+top,width,rows,-width*scale/2,-start,width*scale,hypot(p.x-r.x,p.y-r.y)+start+end);
  done()
 };
 const flip=arm?-side:side;
 ellipse(k.x,k.y,arm?14.5:16,arm?14.5:16,ink);
 piece(a,k,0,165,arm?15:10,5,flip);
 piece(k,q,126,213,7,arm?15:16,flip)
}
function actor(){
 const s=scene,t=s?.t;
 if(s?.i===12&&t>=1.27&&t<1.68)return;
 const shrink=s?.i===17?1-.98*beamAmount(t):s?.i===12&&t>=1.68?.62+.38*ease((t-1.68)/.59):1;
 if(shrink<.08)return;
 const h=head(),shadow=clamp(1-(floor-122-b.y)/(floor-ceiling)*.83,.25,1)*shrink;
 local((b.x*2+h.x)/3,floor+4);ctx.scale(1,.153);ctx.globalAlpha=shadow;
 glow(0,0,shadow*(135+abs(sin(b.a))*58),'#220f0bd9','#36130700');done();
 local(b.x,s?.i===17?b.y:floor);ctx.scale(shrink,shrink);ctx.translate(-b.x,s?.i===17?-b.y:-floor);
 joint(limbs[2],2);joint(limbs[3],3);joint(limbs[0],0);joint(limbs[1],1);
 const turn=s?.i===9&&s.latched?needlePose():0;
 local(b.x,b.y,b.a);
 ellipse(0,32,43,22,['#151b2d','#423a27','#18223a'][wallet.wearing]);
 if(turn){
  local(-s.side*24,41);ctx.scale(s.side,1);ctx.globalAlpha=turn;
  const g=ctx.createLinearGradient(-26,0,22,0);g.addColorStop(0,'#131526');g.addColorStop(.46,'#374361');g.addColorStop(1,'#13192f');
  ellipse(0,0,30,25,g,'#141427',2);draw('M-20 -2L7 1M-22 2L6 5',null,'#13192a',2);done()
 }
 const shift=turn*(s?.side||0);
 local(shift*13,-turn*18,shift*.1);
 if(wardrobe.naturalWidth)blit(ctx,suits[wallet.wearing],-66,-54,132,106);
 else blit(ctx,clothes[0],-64,-56,128,109);
 if(damage>3){
  ctx.globalAlpha=unit(damage/13)*.77;
  for(let n=0;n<min(16,damage);n++)glow(sin(82*n+1)*38,cos(43*n+1)*35+11,6+n*.5,'#65462d9f','#493d2f00');
  ctx.globalAlpha=1
 }
 if(burn>0)glow(0,31,73,'#ff6813a9');
 done();done();
 const face=currentFace();
 local(h.x,h.y,b.a+b.neck+(shock&&!reduce?.057*sin(clock*61):0));
 ctx.shadowColor='#0d080787';ctx.shadowBlur=6*z*dpr;ctx.shadowOffsetY=4*z*dpr;
 blit(ctx,detailFace(face),-74,-90,148,179);
 done();
 done();
 if(shock){for(let j=0;j<2;j++){
  local(b.x,b.y-40,clock*9+j*PI);zigzag(-79,-79,85,-92);done()
 }}
 if(stampTime>0){
  local(b.x,b.y+12,b.a-.22);ctx.globalAlpha=unit(stampTime*2);
  ctx.fillStyle='#ffead6';ctx.strokeStyle='#b12325';ctx.lineWidth=4;ctx.fillRect(-62,-24,124,48);ctx.strokeRect(-62,-24,124,48);
  ctx.fillStyle='#b12325';ctx.font='700 31px Arabic';ctx.textAlign='center';ctx.fillText('مرفوض',0,7);done()
 }
}
