/* Hero HQ v4: one big rectangular room, one representative object per function along the walls.
   Art: lobby/art/v4/room.png (1600x960, walls + floor only) and one green-screen PNG per object
   (portal, arena, vault, heroes, archive, relics, training, desk). Missing art draws a placeholder,
   so the room is playable before the art lands. ?hqArt=v3 keeps the painted v3 hall. */
(function(){
'use strict';
if(new URLSearchParams(location.search).get('hqArt')==='v3')return;
const W=1600,H=960,R=(x,y,w,h)=>({x,y,w,h});
// Walkable floor (feet): the whole room inside the walls, plus the entrance gap.
const floorRects=[R(70,300,1460,575),R(725,870,150,80)];
// Objects: x = centre, foot = where it touches the floor (sort line), w/h = sprite size, block = footprint depth.
const props=[
 {id:'portal',  x:800, foot:300,w:300,h:340,block:0,  station:'solo',    tint:'#2fb8a6'},
 {id:'arena',   x:1265,foot:300,w:300,h:320,block:0,  station:'pvp',     tint:'#c8632c'},
 {id:'vault',   x:335, foot:300,w:320,h:300,block:0,  station:'vault',   tint:'#7bbf4a'},
 {id:'heroes',  x:240, foot:590,w:340,h:260,s:.85,block:60, station:'heroes',  tint:'#c9a04a'},
 {id:'archive', x:1360,foot:600,w:340,h:280,s:.85,block:60, station:'archive', tint:'#4aa3c9'},
 {id:'relics',  x:280, foot:830,w:320,h:200,s:.85,block:50, station:'relics',  tint:'#9a6ad0'},
 {id:'training',x:1320,foot:845,w:340,h:240,s:.85,block:50, station:'training',tint:'#b5794a'},
 {id:'desk',    x:800, foot:660,w:360,h:230,block:75, station:'settings',tint:'#8a5a32'},
 {id:'plant',   x:120, foot:330,w:140,h:180,block:30, deco:true},
 {id:'plant',   x:1480,foot:330,w:140,h:180,block:30, deco:true},
 {id:'bench',   x:560, foot:470,w:200,h:120,block:35, deco:true},
 {id:'crates',  x:1050,foot:470,w:160,h:140,block:45, deco:true}
];
for(const p of props)if(p.s){p.w=Math.round(p.w*p.s);p.h=Math.round(p.h*p.s);}
// Station feet points: in front of each object, where the prompt measures from.
const stations={},labels={};
for(const p of props)if(p.station){
 const y=Math.min(870,p.foot+(p.block?22:28));stations[p.station]={x:p.x,y,r:p.block?Math.min(40,p.w*.1):30};
 labels[p.station]=[p.x,Math.min(890,p.foot+(p.block?36:44))];
}
const spawn={x:800,y:900};
const npc={x:800,y:600};   // clerk behind the desk (hub draws one only while desk art is missing)
const imgs={},keyedCache={},pending=new Set(),fallback=new Set();
let keyWorker;
function queueKeying(name,src){
 if(fallback.has(name)||!globalThis.Worker||!globalThis.OffscreenCanvas||!globalThis.createImageBitmap||keyWorker===false)return false;
 if(pending.has(name))return true;
 if(!keyWorker){
  try{keyWorker=new Worker(new URL('lobby/hq-v4-keying.js',document.baseURI));}
  catch(_){keyWorker=false;return false;}
  keyWorker.onmessage=({data:{name,image,mask}})=>{pending.delete(name);if(image)keyedCache[name]={image,mask,width:image.width,height:image.height};else fallback.add(name);};
  keyWorker.onerror=()=>{keyWorker.terminate();keyWorker=false;pending.clear();};
 }
 pending.add(name);
 createImageBitmap(src).then(image=>{if(keyWorker)keyWorker.postMessage({name,source:image},[image]);else image.close();}).catch(()=>{pending.delete(name);fallback.add(name);});
 return true;
}
function load(name){if(!(name in imgs)){const i=new Image();i.decoding='async';i.onerror=()=>{i._bad=true;};i.src='lobby/art/v4/'+name+(name==='room'?'.webp':'.png');imgs[name]=i;}return imgs[name];}
const ok=i=>i&&i.complete&&i.naturalWidth>0&&!i._bad;
function keyed(name){ // pure green -> transparent, soft edge, green spill removed
 if(keyedCache[name])return keyedCache[name];const src=load(name);if(!ok(src)||queueKeying(name,src))return null;
 const w=src.naturalWidth,h=src.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d');x.drawImage(src,0,0);const im=x.getImageData(0,0,w,h),d=im.data;
 for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],k=g-Math.max(r,b);if(k>60)d[i+3]=0;else if(k>20){d[i+3]=255*(60-k)/40;d[i+1]=Math.max(r,b);}}
 x.putImageData(im,0,0);c._a=new Uint8Array(w*h);for(let i=0;i<w*h;i++)c._a[i]=d[i*4+3]>140?1:0;return keyedCache[name]={image:c,mask:c._a,width:w,height:h};
}
// Footprint collision: the bottom band of each object (back-wall objects need none: the wall stops you).
function blocked(x,y,r=0){
 for(const p of props){if(!p.block)continue;const hw=p.w*.42;
  if(x+r*.7>p.x-hw&&x-r*.7<p.x+hw&&y>p.foot-p.block&&y<p.foot+6)return true;}
 return false;
}
const material=(x,y)=>y>760&&x>1100?'rubber':y>760&&x<500?'walnut':'limestone';
// Placeholder room: brass-trimmed teal walls, warm stone floor.
function room(ctx){
 const im=load('room');if(ok(im)){ctx.drawImage(im,0,0,W,H);return true;}
 ctx.fillStyle='#0b1a1b';ctx.fillRect(0,0,W,H);
 let g=ctx.createLinearGradient(0,0,0,300);g.addColorStop(0,'#123236');g.addColorStop(1,'#1d4a4c');ctx.fillStyle=g;ctx.fillRect(0,0,W,300);
 ctx.fillStyle='#b88a3e';ctx.fillRect(0,286,W,10);ctx.fillRect(0,60,W,6);
 for(let x=120;x<W;x+=240){ctx.fillStyle='rgba(120,240,210,.18)';ctx.fillRect(x,90,90,130);ctx.strokeStyle='#b88a3e';ctx.lineWidth=4;ctx.strokeRect(x,90,90,130);}
 for(let y=296;y<880;y+=48)for(let x=60;x<1540;x+=64){const k=((x/64|0)+(y/48|0))%2;ctx.fillStyle=k?'#6e5640':'#655039';ctx.fillRect(x,y,64,48);ctx.strokeStyle='rgba(20,10,4,.35)';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,63,47);}
 g=ctx.createRadialGradient(800,600,60,800,600,760);g.addColorStop(0,'rgba(255,220,150,.10)');g.addColorStop(1,'rgba(0,0,0,.35)');ctx.fillStyle=g;ctx.fillRect(60,296,1480,584);
 ctx.fillStyle='#1a3a3c';ctx.fillRect(0,296,60,600);ctx.fillRect(1540,296,60,600);
 ctx.fillStyle='#173436';ctx.fillRect(0,880,720,80);ctx.fillRect(880,880,720,80);ctx.fillStyle='#b88a3e';ctx.fillRect(0,876,720,8);ctx.fillRect(880,876,720,8);
 return false;
}
function placeholder(ctx,p){
 const x0=p.x-p.w*.42,w=p.w*.84,h=p.h*.62,y0=p.foot-h;
 ctx.save();ctx.fillStyle='rgba(0,10,12,.35)';ctx.beginPath();ctx.ellipse(p.x,p.foot,p.w*.44,14,0,0,2*Math.PI);ctx.fill();
 const g=ctx.createLinearGradient(0,y0,0,p.foot);g.addColorStop(0,p.tint||'#7a6a50');g.addColorStop(1,'#2a2018');
 ctx.fillStyle=g;ctx.strokeStyle='#d9b26a';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x0,y0,w,h,14);ctx.fill();ctx.stroke();ctx.restore();
}
function glow(ctx,x,y,r,color,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');ctx.save();ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();}
function sprite(p){return keyed(p.id);}
// Does the object's painted (opaque) area cover a good part of the actor's body box?
function covers(p,box){
 const s=sprite(p),x0=p.x-p.w/2,y0=p.foot-p.h;
 if(!s||!s.mask)return p.foot-p.h<box[3]&&p.x+p.w*.4>box[0]&&p.x-p.w*.4<box[2];
 let hit=0,n=0;const sw=s.width,sh=s.height;
 for(let j=1;j<=6;j++)for(let i=1;i<=4;i++){const wx=box[0]+(box[2]-box[0])*i/5,wy=box[1]+(box[3]-box[1])*j/7;n++;
  const u=Math.floor((wx-x0)/p.w*sw),v=Math.floor((wy-y0)/p.h*sh);if(u>=0&&v>=0&&u<sw&&v<sh&&s.mask[v*sw+u])hit++;}
 return hit>=n*.25;
}
// actors: [{y, box, ghost, draw()}] from hub. Objects and actors are sorted by their floor line;
// an actor standing behind an object is redrawn faintly on top so it is never lost.
function paint(ctx,t,actors,nearest,reduce){
 room(ctx);
 const pulse=reduce?0:Math.sin(t*.05);
 glow(ctx,800,170,170,'rgba(80,255,220,.30)',.6+.25*pulse);
 const list=props.map(p=>({y:p.foot,p,draw(){const s=sprite(p);if(s)ctx.drawImage(s.image,p.x-p.w/2,p.foot-p.h,p.w,p.h);else placeholder(ctx,p);}}));
 for(const a of actors)list.push(a);
 list.sort((a,b)=>a.y-b.y);
 if(nearest)glow(ctx,nearest.x,nearest.y-20,90,'rgba(106,255,206,.35)',.55+.2*pulse);
 for(const o of list)o.draw();
 for(const a of actors){if(!a.ghost||!a.box)continue;
  const hid=props.some(p=>p.foot>a.y&&covers(p,a.box));
  if(hid){const fx=(a.box[0]+a.box[2])/2,fy=a.y;ctx.save();ctx.globalAlpha=.6;a.ghost();ctx.globalAlpha=.9;ctx.strokeStyle='#8ff0cf';ctx.lineWidth=3;ctx.shadowColor='#5fffd0';ctx.shadowBlur=10;ctx.beginPath();ctx.ellipse(fx,fy,24,9,0,0,2*Math.PI);ctx.stroke();ctx.restore();}}
}
window.HqV3=Object.freeze({
 floor:{w:W,h:H,floorRects},stations,walls:[],command:{x:800,y:600,r:0},research:[],arenaFixtures:[],civicFixtures:[],
 solids:[],spawn,labels,blocked,materialAt:material,paint,v3:true,v4:true,view:{w:1100,h:640},
 get npc(){return ok(load('desk'))?null:npc;}
});
})();
