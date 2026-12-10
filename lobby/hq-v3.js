/* Hero HQ v3: one painted scene (lobby/art/v3). World units = pixels of concept.png (1644x957).
   base.png = floor/walls without props; props are cut from concept.png at the same place and y-sorted
   with the player; foreground.png (green screen) occludes the player. Default HQ; ?hqArt=old (or hqArchitecture=0) falls back. */
(function(){
'use strict';
const R=(x,y,w,h)=>({x,y,w,h});
// Walkable floor (feet). Rooms open onto the central atrium.
const floorRects=[
 R(560,236,530,70),            // north landing under the portal stairs
 R(545,290,560,485),           // atrium
 R(600,250,450,520),
 R(700,740,250,190),           // entrance hall to the double doors
 R(70,410,500,85),             // hero hall (west, upper)
 R(110,630,470,142),           // relic gallery (west, lower)
 R(1080,405,500,85),           // monster archive (east, upper)
 R(1060,620,500,152),          // training floor (east, lower)
 R(205,158,345,90),R(420,225,150,80), // seed lab + its stair down to the landing
 R(1150,188,440,80),R(1080,225,140,80)  // arena landing + its stair
];
// Interactive stations: x,y = feet point the prompt measures from; r = blocking radius.
const stations={
 solo:{x:822,y:226,r:30},
 pvp:{x:1395,y:206,r:28},
 vault:{x:470,y:182,r:26},
 heroes:{x:350,y:418,r:24},
 archive:{x:1300,y:420,r:24},
 relics:{x:395,y:700,r:40},
 training:{x:1305,y:650,r:22},
 settings:{x:822,y:640,r:46}
};
// Extra solid furniture (circles).
const solids=[
 {x:735,y:440,r:80},{x:910,y:440,r:80},{x:822,y:470,r:70},{x:822,y:300,r:24},{x:740,y:300,r:30},{x:905,y:300,r:30}, // holo table, sofa
 {x:760,y:632,r:40},{x:890,y:632,r:40},{x:992,y:612,r:12},                                     // desk wings
 {x:1440,y:645,r:22},{x:1515,y:668,r:20},{x:1235,y:735,r:18},                // targets, bag, bench
 {x:563,y:390,r:16},{x:1083,y:390,r:16},{x:578,y:625,r:14},{x:1066,y:625,r:14}  // atrium planters
];
const command={x:822,y:440,r:0};
// Props cut from concept.png: sx,sy,sw,sh crop (also where it is drawn), foot = sort y.
const props=[
 {id:'sofa',c:[628,236,385,92],foot:318},
 {id:'holo',c:[640,316,368,192],foot:470,glow:[822,410,150,'rgba(70,230,215,.30)']},
 {id:'statues',c:[180,272,345,150],foot:405},
 {id:'archive',c:[1125,262,455,222],foot:470},
 {id:'cases',c:[268,512,300,148],foot:612},
 {id:'relictable',c:[240,630,270,100],foot:712},
 {id:'desk',c:[640,520,345,140],foot:652},
 {id:'dummy',c:[1262,520,90,150],foot:662},
 {id:'targets',c:[1385,545,115,122],foot:662},
 {id:'bag',c:[1488,575,62,125],foot:690},
 {id:'bench',c:[1175,680,130,90],foot:752},
 {id:'rack',c:[1140,560,110,90],foot:640},
 {id:'lab',c:[200,92,345,150],foot:236},
 {id:'tanks',c:[392,48,135,150],foot:190},
 {id:'arenadoor',c:[1290,60,220,150],foot:200},
 {id:'portal',c:[720,0,205,190],foot:200,portal:true}
];
const spawn={x:822,y:880};
const material=(x,y)=>x<560&&y>600?'walnut':x>1060&&y>600?'rubber':y<300&&x>1080?'gridded-steel':y<260&&x<560?'porcelain':'limestone';
const imgs={};
function load(name){if(!imgs[name]){const i=new Image();i.decoding='async';i.src='lobby/art/v3/'+name+'.webp';imgs[name]=i;}return imgs[name];}
const ok=i=>i&&i.complete&&i.naturalWidth>0;
let cut=null,fore=null;
function feathered(src,[sx,sy,sw,sh],f=10){
 const c=document.createElement('canvas');c.width=sw;c.height=sh;const x=c.getContext('2d');
 x.drawImage(src,sx,sy,sw,sh,0,0,sw,sh);
 x.globalCompositeOperation='destination-in';
 const mask=(g,a,b)=>{g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(a,'#000');g.addColorStop(b,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,sw,sh);};
 mask(x.createLinearGradient(0,0,sw,0),f/sw,1-f/sw);mask(x.createLinearGradient(0,0,0,sh),f/sh,1-f/sh);
 return c;
}
function keyed(src){ // pure green -> transparent, soft edge; split into a high piece (sorted) and the front walls
 const w=src.naturalWidth,h=src.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d');x.drawImage(src,0,0);const im=x.getImageData(0,0,w,h),d=im.data;
 for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],k=g-Math.max(r,b);if(k>60)d[i+3]=0;else if(k>25){d[i+3]=255*(60-k)/35;d[i+1]=Math.max(r,b);}}
 x.putImageData(im,0,0);
 const piece=(sy,sh)=>{const p=document.createElement('canvas');p.width=w;p.height=sh;p.getContext('2d').drawImage(c,0,sy,w,sh,0,0,w,sh);return {c:p,y:sy};};
 return {rail:piece(150,110),front:piece(260,h-260)};
}
function ready(){
 const c=load('concept'),b=load('base'),f=load('foreground');
 if(!ok(c)||!ok(b))return false;
 if(!cut)cut=props.map(o=>({...o,img:feathered(c,o.c)}));
 if(!fore&&ok(f))fore=keyed(f);
 return true;
}
function glow(ctx,x,y,r,color,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');ctx.save();ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();}
// actors: [{y, draw()}] from hub (player, NPCs). nearest: station highlighted.
function paint(ctx,t,actors,nearest,reduce){
 if(!ready()){ctx.fillStyle='#0b1a1b';ctx.fillRect(0,0,1644,957);return;}
 ctx.drawImage(imgs.base,0,0,1644,957);
 const pulse=reduce?0:Math.sin(t*.05);
 const list=cut.map(o=>({y:o.foot,draw(){
  if(o.glow){const [x,y,r,col]=o.glow;glow(ctx,x,y,r,col,.75+.2*pulse);}
  ctx.drawImage(o.img,o.c[0],o.c[1]);
  if(o.portal&&!reduce){ // living vortex: re-draw the swirl with a slow screen-blend wobble
   ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.22+.1*pulse;
   ctx.translate(822,95);ctx.rotate(Math.sin(t*.02)*.05);ctx.drawImage(o.img,-102,-95);ctx.restore();
   glow(ctx,822,120,120,'rgba(80,255,220,.35)',.6+.25*pulse);
  }
 }}));
 if(fore)list.push({y:236,draw(){ctx.drawImage(fore.rail.c,0,fore.rail.y);}});
 for(const a of actors)list.push(a);
 list.sort((a,b)=>a.y-b.y);
 if(nearest)glow(ctx,nearest.x,nearest.y-20,90,'rgba(106,255,206,.35)',.7+.2*pulse);
 for(const o of list)o.draw();
 if(fore)ctx.drawImage(fore.front.c,0,fore.front.y);
}
window.HqV3=Object.freeze({
 floor:{w:1644,h:957,floorRects},stations,walls:[],command,research:[],arenaFixtures:[],civicFixtures:[],
 solids,spawn,materialAt:material,paint,v3:true,view:{w:1100,h:640}
});
})();
