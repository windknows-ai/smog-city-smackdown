/* Hero HQ v3: one painted scene (lobby/art/v3). World units = pixels of concept.png (1644x957).
   base.png = floor/walls without props; props are cut from concept.png at the same place and y-sorted
   with the player; foreground.png (green screen) occludes the player. Default HQ; ?hqArt=old (or hqArchitecture=0) falls back. */
(function(){
'use strict';
const R=(x,y,w,h)=>({x,y,w,h});
// Walkable floor (feet). Rooms open onto the central atrium.
const floorRects=[
 R(560,236,530,70),            // north landing under the portal stairs
 R(545,290,560,400),           // atrium (stops above the two entrance planters)
 R(600,250,450,440),
 R(660,690,325,85),            // atrium's lower middle, between the planters
 R(772,740,106,190),           // entrance hall, between the two open door leaves
 R(70,425,500,70),             // hero hall (west, upper); not onto the statue plinths
 R(110,630,470,128),           // relic gallery (west, lower); stops short of the front wall
 R(1080,428,500,62),           // monster archive (east, upper); not onto the shelf bases
 R(1060,620,500,136),          // training floor (east, lower); stops short of the front wall
 R(205,170,345,78),R(420,225,150,80), // seed lab + its stair down to the landing
 R(1150,200,440,68),R(1080,225,140,80)  // arena landing + its stair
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
 {x:735,y:440,r:80},{x:910,y:440,r:80},{x:822,y:470,r:70},// holo table (sofa uses its footprint)
 {x:760,y:632,r:40},{x:890,y:632,r:40},{x:905,y:578,r:12},                                     // desk wings
 {x:1440,y:645,r:22},{x:1515,y:668,r:20},{x:1235,y:735,r:18},                // targets, bag, bench
 {x:563,y:390,r:16},{x:1083,y:390,r:16},{x:578,y:625,r:14},{x:1066,y:625,r:14}  // atrium planters
];
const command={x:822,y:440,r:0};
// Where each station's name plate sits (world px), just below the thing you use.
const labels={solo:[822,262],pvp:[1395,236],vault:[470,248],heroes:[350,432],archive:[1300,488],relics:[395,742],training:[1305,690],settings:[822,676]};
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
 {id:'archdesk',c:[1335,380,125,100],foot:478},
 {id:'archterm',c:[1440,380,130,95],foot:472},
 {id:'tanks',c:[392,48,135,150],foot:190},
 {id:'arenadoor',c:[1290,60,220,150],foot:200},
 {id:'portal',c:[720,0,205,190],foot:200,portal:true}
];
const spawn={x:822,y:880};
const material=(x,y)=>x<560&&y>600?'walnut':x>1060&&y>600?'rubber':y<300&&x>1080?'gridded-steel':y<260&&x<560?'porcelain':'limestone';
const imgs={};
function load(name){if(!imgs[name]){const i=new Image();i.decoding='async';i.src='lobby/art/v3/'+name+'.webp';imgs[name]=i;}return imgs[name];}
const ok=i=>i&&i.complete&&i.naturalWidth>0;
let cut=null,fore=null,occ=null;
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
 const o=load('occlude');if(!occ&&ok(o))occ=occluder(c,o);
 return true;
}
// Occlusion: occlude.webp marks prop pixels. Each prop pixel gets the foot (lowest y) of its vertical run,
// and is redrawn over an actor whose feet are above that foot, so actors walk behind furniture correctly.
function occluder(conceptImg,maskImg){
 const W=1644,H=957,g=im=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,W,H);return x.getImageData(0,0,W,H).data;};
 const col=g(conceptImg),m=g(maskImg),foot=new Uint16Array(W*H);
 for(let x=0;x<W;x++){let f=0;for(let y=H-1;y>=0;y--){const i=y*W+x;if(m[i*4+3]>127){if(!f)f=y;foot[i]=f;}else f=0;}}
 // footprint collision only for compact furniture; big pieces keep their hand-placed circles
 const solid=new Uint8Array(W*H);
 for(const p of props)if(FOOTPRINT.includes(p.id)){const [sx,sy,sw,sh]=p.c;for(let y=sy;y<sy+sh;y++)for(let x=sx;x<sx+sw;x++)solid[y*W+x]=1;}
 const tmp=document.createElement('canvas');
 return {W,H,col,foot,solid,tmp};
}
function cover(ctx,box,y){
 if(!occ)return 0;const {W,H,col,foot,tmp}=occ;
 const x0=Math.max(0,Math.floor(box[0])),y0=Math.max(0,Math.floor(box[1])),x1=Math.min(W,Math.ceil(box[2])),y1=Math.min(H,Math.ceil(box[3]));
 const w=x1-x0,h=y1-y0;if(w<=0||h<=0)return 0;
 let any=0;const id=new ImageData(w,h),d=id.data;
 for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const i=(y0+yy)*W+x0+xx;if(foot[i]>y){const k=(yy*w+xx)*4;d[k]=col[i*4];d[k+1]=col[i*4+1];d[k+2]=col[i*4+2];d[k+3]=255;any++;}}
 if(!any)return 0;
 if(tmp.width<w||tmp.height<h){tmp.width=Math.max(w,tmp.width);tmp.height=Math.max(h,tmp.height);}
 const t=tmp.getContext('2d');t.clearRect(0,0,tmp.width,tmp.height);t.putImageData(id,0,0);
 ctx.drawImage(tmp,0,0,w,h,x0,y0,w,h);
 return any;
}
// Furniture footprint: the bottom band of every prop silhouette is solid, so feet cannot enter furniture
// while walking behind or in front of it stays free.
const BAND=24,FOOTPRINT=['sofa','desk','cases','relictable','statues','dummy','targets','bag','bench','rack','lab','tanks','archdesk','archterm'];
function blocked(x,y,r=0){
 if(!occ)return false;const {W,H,foot,solid}=occ;
 for(const dx of [-r*.7,0,r*.7]){const px=Math.round(x+dx),py=Math.round(y);if(px<0||py<0||px>=W||py>=H)continue;const i=py*W+px,f=foot[i];if(f&&solid[i]&&f-py<=BAND)return true;}
 return false;
}
function glow(ctx,x,y,r,color,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');ctx.save();ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();}
// actors: [{y, draw()}] from hub (player, NPCs). nearest: station highlighted.
function paint(ctx,t,actors,nearest,reduce){
 if(!ready()){ctx.fillStyle='#0b1a1b';ctx.fillRect(0,0,1644,957);return;}
 ctx.drawImage(occ?imgs.concept:imgs.base,0,0,1644,957);
 const pulse=reduce?0:Math.sin(t*.05);
 // With the occluder the full painting is the background; without it fall back to y-sorted crops.
 const list=occ?[]:cut.map(o=>({y:o.foot,draw(){ctx.drawImage(o.img,o.c[0],o.c[1]);}}));
 for(const o of cut){
  if(o.glow){const [x,y,r,col]=o.glow;glow(ctx,x,y,r,col,.75+.2*pulse);}
  if(o.portal&&!reduce){ // living vortex: re-draw the swirl with a slow screen-blend wobble
   ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.22+.1*pulse;
   ctx.translate(822,95);ctx.rotate(Math.sin(t*.02)*.05);ctx.drawImage(o.img,-102,-95);ctx.restore();
   glow(ctx,822,120,120,'rgba(80,255,220,.35)',.6+.25*pulse);
  }
 }
 if(fore)list.push({y:236,draw(){ctx.drawImage(fore.rail.c,0,fore.rail.y);}});
 for(const a of actors)list.push(occ&&a.box?{y:a.y,draw(){a.draw();if(cover(ctx,a.box,a.y)>60&&a.ghost){ctx.save();ctx.globalAlpha=.42;a.ghost();ctx.restore();}}}:a);
 list.sort((a,b)=>a.y-b.y);
 if(nearest)glow(ctx,nearest.x,nearest.y-20,90,'rgba(106,255,206,.35)',.55+.2*pulse);
 for(const o of list)o.draw();
 if(fore)ctx.drawImage(fore.front.c,0,fore.front.y);
}
window.HqV3=Object.freeze({
 floor:{w:1644,h:957,floorRects},stations,walls:[],command,research:[],arenaFixtures:[],civicFixtures:[],
 solids,spawn,labels,blocked,materialAt:material,paint,v3:true,view:{w:1100,h:640}
});
})();
