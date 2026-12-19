'use strict';
// Tool illustrations are also used as sprites on the stage.
const svg = (paths,box='0 0 100 100') => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" stroke="#15182a" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+paths+'</svg>';
const coinArt=svg(`<circle cx="50" cy="51" r="45" fill="#ee8910" stroke-width="7"/><circle cx="50" cy="47" r="40" fill="#ffda29" stroke="#fff485" stroke-width="4"/><circle cx="50" cy="47" r="31" fill="#ffbe11" stroke="#d97d08"/><path d="M15 29Q26 7 49 8M80 67L73 76" fill="none" stroke="white" stroke-width="7"/><path fill="#fff280" stroke="#b56503" stroke-width="3" d="M31 39Q45 25 66 38L68 44C51 43 36 53 40 58Q45 65 66 60C41 79 12 56 49 42Q46 39 31 43Z"/><circle cx="53" cy="53" r="3.5" fill="#b96500" stroke="none"/>`);
const lockArt=svg(`<path d="M28 47V31a22 22 0 0 1 44 0v16" fill="none" stroke-width="17"/><rect x="13" y="41" width="74" height="50" rx="11" fill="#19233a"/><circle cx="50" cy="62" r="9" fill="white" stroke="none"/><path d="M50 63v13" stroke="#fff" stroke-width="8"/>`);
const icons=[
svg(`<g transform="rotate(26 50 50)">
<path fill="#b41828" d="M27 68C11 50 13 34 17 20C21 6 48 1 68 8C85 14 87 29 82 44L72 68Z"/>
<path fill="#ff4133" stroke="none" d="M18 32Q15 6 52 8T79 36Q74 53 48 51L45 64 27 60Z"/>
<path fill="#f6332c" d="M40 61Q37 46 53 41C49 26 84 24 87 41Q89 57 67 70L40 70"/>
<path d="M52 58Q74 53 78 37Q86 47 65 65H42Z" stroke="none" fill="#bf1025"/>
<path fill="#e41e2b" d="M25 66Q26 62 33 63L70 63Q75 64 73 70L70 87Q70 92 63 92H32Q26 93 26 88Z"/>
<path d="M28 81H71V90H28Z" fill="#b51a29" stroke="none"/>
<path fill="#fff6d8" stroke-width="3" d="M37 68H63V84H37Z"/>
<path d="M27 28Q29 18 44 16M55 16H59M63 39L70 38" fill="none" stroke="#ffb290" stroke-width="6"/>
</g>`),
svg(`<g transform="rotate(27 50 50)">
<path fill="#077297" d="M27 35Q25 6 48 5C67 3 80 20 75 37L69 77Q67 98 49 96Q30 96 31 76Z"/>
<path fill="#17cee0" d="M23 30C20 6 49 -4 63 13Q75 24 67 45L61 77Q59 89 44 90Q30 89 29 75Z"/>
<path d="M32 52L40 76Q49 86 54 68L60 39 43 30Z" fill="#0498bd" stroke="none"/>
<path d="M43 31L28 48 34 61 45 44 59 58 68 48 51 31 51 22H42Z" fill="#ffaf0f"/>
<path d="M41 36L32 48M52 35L62 47M30 27Q30 20 38 16" stroke-width="4" stroke="#fffacc" fill="none"/>
<path d="M39 67H53M40 74H50" stroke="#0c637d" stroke-width="3"/></g>`),
svg(`<g transform="rotate(-12 50 50)">
<path fill="#e51e27" d="M47 24C16 12 -1 43 10 67Q22 94 57 89Q100 85 92 46C90 27 69 16 47 24Z"/>
<path fill="#ff4b31" stroke="none" d="M11 45Q16 16 48 28Q80 17 86 44Q80 77 43 75Q14 72 11 45Z"/>
<path d="M38 37Q54 54 42 77Q61 54 45 36M65 34Q80 36 81 57Q87 38 71 33Z" fill="#cc1728" stroke="none"/>
<path fill="#71cb3f" stroke-width="3.5" d="M47 24Q34 13 24 15L36 27Q21 28 14 38Q32 33 42 35L51 49 57 34 79 37Q73 30 61 27L73 15Q57 16 54 24L55 7 48 5Z"/>
<path stroke="#ffd2a1" stroke-width="7" d="M21 54Q21 47 28 44M72 49L73 52" fill="none"/>
</g>`),
svg(`<g transform="rotate(15 50 50)">
<path d="M15 77H86V90H15Z" fill="#ee4031"/>
<path d="M10 61Q10 56 15 56H85Q90 56 90 61V79H10Z" fill="#de8538"/>
<path d="M13 66H87V75H13Z" fill="#a84a24" stroke="none"/>
<path d="M18 62H74" stroke="#ffda86" stroke-width="4"/>
<path d="M32 56Q44 45 34 32C17 10 37 5 50 5Q80 5 67 30Q57 44 69 56Z" fill="#c13720"/>
<path d="M37 28Q22 10 53 8Q66 8 60 24Q52 38 60 53H39Q47 42 37 28" fill="#ff6733" stroke="none"/>
<path d="M37 20Q37 13 48 13" stroke="#ffdc8c" stroke-width="5" fill="none"/>
<path d="M32 37H69V47H32Z" fill="#ffcf35"/>
</g>`),
svg(`<path d="M41 8L83 6 60 37 85 35 20 95 38 57 14 59Z" fill="#f39305" stroke-width="6"/>
<path d="M41 8L83 6 55 39 80 37 28 84 43 50 16 56Z" fill="#ffec2b" stroke="none"/>
<path d="M29 42L45 14 64 13 48 18Z" fill="#fffdea" stroke="none"/>
<path d="M13 21L21 28M11 39L6 37M71 69L85 78M82 59L94 61" stroke="#252040" stroke-width="5"/>`),
svg(`<circle cx="56" cy="33" r="26" fill="#ffcd22"/><path d="M42 38L51 46 71 23M50 12L44 15" stroke="#b76a13" fill="none" stroke-width="6"/>
<path d="M6 71Q18 69 29 45C42 22 74 30 72 48C56 39 67 75 94 60Q92 87 59 91Q19 96 6 71Z" fill="#12b4ff"/>
<path d="M12 74Q30 81 42 53Q51 83 84 73Q54 98 12 74" fill="#136ad1" stroke="none"/>
<path d="M21 57C24 28 71 12 76 49C74 60 61 59 60 48Q50 46 39 59Q27 69 21 57Z" fill="#e0fffe" stroke-width="4"/>
<path d="M10 43L7 36M82 25L89 17M87 40L95 39" stroke-width="6"/>`)
];
const sounds=[svg('<path fill="#171e35" d="M9 36H28L54 14V86L28 64H9Z"/><path d="M68 34Q84 50 68 66M79 17Q108 50 79 83" stroke-width="9" fill="none"/>'),svg('<path fill="#171e35" d="M9 36H28L54 14V86L28 64H9Z"/><path d="M67 36L92 64M67 64L92 36" stroke-width="10"/>')];
const sprites=icons.concat(coinArt).map(code=>{const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(code);return img});
// All actions have a resident first frame. Only a large presentation needs
// the full-resolution layer, which swaps in atomically after decode.
const low=GameBoot.images,upgradesBySheet=new Map(),promotions=new Set();
const gear=low.gearSmall,travel=low.travelSmall,steel=low.steelSmall,icebox=low.icebox;
const wardrobe=low.wardrobe,flame=low.flameSmall,suit=new Image();
const lowSheets=new Map([[gear,'gear'],[travel,'travel'],[steel,'steel'],[flame,'flame']]);
const heads=Array.from({length:21},(_,i)=>i===0?[low.face00,0,0,610,754]:
 [low.reactions,((i-1)%5)*192,Math.floor((i-1)/5)*232,192,232]);
const detailFaces=new Map();
function upgrade(name,apply){
 if(promotions.has(name)||navigator.connection?.saveData)return;
 promotions.add(name);
 GameBoot.load(name,'low').then(apply).catch(()=>setTimeout(()=>promotions.delete(name),8000))
}
function detailFace(i){
 if(i>0&&z*dpr*179>236){
  const name='face'+String(i).padStart(2,'0');
  upgrade(name,img=>detailFaces.set(i,[img,0,0,img.naturalWidth,img.naturalHeight]))
 }
 return detailFaces.get(i)||heads[i]
}
function anticipate(i){
 const n=[4,15,9,2,5,10,12,6,6,13,6,8,14,19,6,17,5,5][i];
 detailFace(n);
 if([9,10,11,12,13,14,15].includes(i))detailFace(7);
 const img=props[tools[i].prop]?.[0];
 if(lowSheets.has(img)&&z*dpr>1.05)upgrade(lowSheets.get(img),full=>upgradesBySheet.set(img,full));
 if([7,8,10,14].includes(i)&&z*dpr>1.15)upgrade('flame',full=>upgradesBySheet.set(flame,full))
}
const props=[
 [gear,0,0,425,413],[gear,433,0,413,418],[gear,855,0,399,423],
 [gear,0,422,409,412],[gear,410,422,423,414],[gear,848,424,406,409],
 [gear,0,835,398,419],[gear,401,856,433,398],[gear,820,876,434,327],
 [icebox,13,12,474,996],[travel,0,0,1254,585],[travel,0,726,1254,466],
 [icebox,520,12,1016,996]
];
function blit(c,frame,x,y,w,h){
 let [img,sx,sy,sw,sh]=frame;
 if(lowSheets.has(img)){
  if(upgradesBySheet.has(img))img=upgradesBySheet.get(img);
  else {sx/=2;sy/=2;sw/=2;sh/=2}
 }
 if(!img.naturalWidth)return;
 if(frame===props[7]||frame===props[8]||frame===clothes[0]||frame===clothes[2]){
  const points=frame===props[7]?[[0,0],[1,0],[1,.31],[.87,.5],[.87,1],[0,1]]:
   frame===props[8]?[[.1,0],[1,0],[1,1],[0,1],[0,.47],[.1,.25]]:
   frame===clothes[0]?[[0,0],[1,0],[1,.55],[.947,.65],[.947,1],[0,1]]:[[.025,0],[1,0],[1,1],[.025,1],[.002,.55],[.002,.28]];
  c.save();c.beginPath();for(const [u,v] of points)c.lineTo(x+w*u,y+h*v);c.closePath();c.clip();
  c.drawImage(img,sx,sy,sw,sh,x,y,w,h);c.restore()
 }else c.drawImage(img,sx,sy,sw,sh,x,y,w,h);
}
function thumb(canvas,frame){
 const c=canvas.getContext('2d'),size=canvas.width,draw=()=>{
  const scale=size/Math.max(frame[3],frame[4]),w=frame[3]*scale,h=frame[4]*scale;
  c.clearRect(0,0,size,size);c.imageSmoothingQuality='high';
  blit(c,frame,(size-w)/2,(size-h)/2,w,h)
 };
 if(frame[0].naturalWidth)draw();else frame[0].addEventListener('load',draw,{once:true})
}
const moonIcon=svg('<path d="M71 81A42 42 0 0 1 41 7A37 37 0 0 0 92 63Q85 76 71 81Z" fill="#ffcb19" stroke-width="7"/><path d="M72 8L77 21L91 26L77 31L72 45L67 31L53 26L67 21Z" fill="#ffcb19"/>');
const sunIcon=svg('<circle cx="50" cy="50" r="26" fill="#ffc117" stroke-width="6"/><path d="M50 4V13M50 87V96M4 50H13M87 50H96M17 17L24 24M76 76L83 83M17 83L24 76M76 24L83 17" fill="none" stroke-width="7"/>');

// Suit and equipment are separate pieces so each joint and contact has its own pivot.

const clothes=[[suit,0,153,765,957],[suit,798,134,416,512],[suit,733,782,520,285]];
props[0]=[steel,18,110,614,442];
props[1]=[steel,734,618,422,622];
props[2]=[steel,4,751,628,362];
props[5]=[steel,747,10,407,605];
// The adjacent saucer overlaps the bounding box of the bridge. Clip the far corner.
props[7]=[gear,397,853,445,401];
props[8]=[gear,811,885,443,334];

const plumes=[[flame,17,0,443,1024],[flame,507,0,449,1024],[flame,962,0,574,1024]];

// Each row has matching cloth, cuffs, trousers and shoes.

const suits=[1,343,684].map(y=>[wardrobe,199,y,441,338]);
