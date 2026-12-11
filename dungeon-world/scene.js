/* Original tiles and depth layers for the isolated Solo world. */
(function(){
'use strict';
if(!SOLO_DUNGEON)return;
const names=['floor','floor-cool','wall','gate','crate','kiosk','chest','reactor','chest-body','chest-lid','merchant-wave','debris','valve','fan'];
const tex={};
function load(n,src='dungeon-world/art/'+n+'.webp'){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>{tex[n]=i;resolve(i);};i.onerror=reject;i.src=src;});}
const portalReducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const portalAssets=SOLO_PURIFICATION?[load('portal'),load('portal-flow','fx/jensen-auth-mist.webp')].map(p=>p.catch(()=>{})):[];
const ready=Promise.all([...names.map(n=>load(n)),load('steam','fx/smoke.webp'),...portalAssets]);
for(const n of ['merchant','aid','cell','pipes','lamp','filtration',...(SOLO_PURIFICATION?[]:['portal'])])load(n).catch(()=>{});
const patterns=new WeakMap(),scenery=new WeakMap(),merchantMotion=new WeakMap();
const theme={transit:['floor-cool','#85d2cf'],maintenance:['floor','#dec28a'],filtration:['floor','#7bceaa'],depot:['floor-cool','#e8c180'],market:['floor-cool','#ffc590'],reactor:['floor','#de9992'],laboratory:['floor-cool','#a7bed9']};
const center=r=>[r.x+r.w/2,r.y+r.h/2];
function rect(ctx,x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function view(S){return {x:S.cam.x-95,y:S.cam.y-120,r:S.cam.x+1055,b:S.cam.y+665};}
function see(r,v){return r.x+r.w>v.x&&r.y+r.h>v.y&&r.x<v.r&&r.y<v.b;}
function sprite(ctx,n,x,y,h,alpha=1){const a=tex[n];if(!a)return;const w=h*a.naturalWidth/a.naturalHeight;ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(a,x-w*.5,y-h,w,h);ctx.restore();}
function textAt(ctx,s,x,y,col='#e4f7ed',size=13,align='center'){ctx.save();ctx.fillStyle=col;ctx.textAlign=align;ctx.font='750 '+size+'px system-ui,"Microsoft YaHei",sans-serif';ctx.fillText(s,x,y);ctx.restore();}
function lamp(ctx,x,y,r,col){const a=ctx.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col+'55');a.addColorStop(.35,col+'19');a.addColorStop(1,col+'00');rect(ctx,x-r,y-r,r*2,r*2,a);}
function shadow(ctx,x,y,w,h){ctx.fillStyle='#070c10a0';ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();}
const age=(s,f)=>Number.isFinite(f)?Math.max(0,(s.clock??G.frame)-f):Infinity;
const unit=x=>Math.max(0,Math.min(1,x));
const out=x=>1-(1-unit(x))**3;
function posed(c,n,x,y,h,sx=1,sy=1,rot=0,alpha=1){c.save();c.translate(x,y);c.rotate(rot);c.scale(sx,sy);sprite(c,n,0,0,h,alpha);c.restore();}
function ember(c,x,y,len,col,a,dir){
 c.save();c.globalAlpha=unit(a);c.translate(x,y);c.rotate(dir);
 const g=c.createLinearGradient(-len,0,len,0);g.addColorStop(0,col+'00');g.addColorStop(.8,col);g.addColorStop(1,'#fff4ce');
 rect(c,-len,-.75,len*2,1.5,g);c.restore();
}
function haze(c,x,y,r,col,a){c.save();c.globalAlpha=unit(a);lamp(c,x,y,r,col);c.restore();}
function vapor(c,x,y,t){
 for(let i=0;i<4;i++){
  const p=((t+i*19)%79)/79,a=Math.sin(p*Math.PI)*.26;
  const xx=x+Math.sin(4*p+i)*7+p*17,yy=y-46*p;
  posed(c,'steam',xx,yy,10+p*21,1,1,Math.sin(i+p)*.4,a*.68);
  haze(c,xx,yy,7+p*14,'#d8eeec',a*.43);
  haze(c,xx+p*5,yy+p*5,8+p*14,'#91b9be',a*.27);
 }
}
function chest(c,S,o,h){
 const t=age(S,o.openF),open=Number.isFinite(t)||S.rooms[o.room].clear;
 const shake=t<9?Math.sin(t*2.2)*(1-t/9)*2.5:0,p=open?Number.isFinite(t)?out((t-9)/22):1:0;
 if(!tex['chest-body']||!tex['chest-lid']){sprite(c,'chest',o.x+shake,o.y+1,h);return;}
 const top=tex['chest-lid'],base=tex['chest-body'],k=h/376,w=base.naturalWidth*k,bh=base.naturalHeight*k,lh=top.naturalHeight*k;
 const th=p*1.86,rise=Math.sin(th),plane=Math.cos(th)-1.13*rise,pivot=-bh*.915;
 c.save();c.translate(o.x+shake,o.y+1);
 const lid=()=>{c.save();c.translate(0,pivot);c.transform(1,0,-.14*rise,plane,0,0);c.drawImage(top,-w*.5,-lh*.54,w,lh);c.restore();};
 if(plane<.1)lid();
 c.drawImage(base,-w*.5,-bh,w,bh);
 if(plane>=.1)lid();
 haze(c,0,-h*.5,h,'#ffc879',p*(Number.isFinite(t)?Math.max(.25,1-t/75):.25));
 if(t<70)for(let i=0;i<14;i++){
  const f=(t-14-i*.75)/45;if(f<=0||f>=1)continue;
  ember(c,Math.cos(i*2.4)*f*38,-39-Math.sin(Math.PI*.83*f)*52-i%4,2.5+f*3,'#ffbc52',(1-f)*p*.9,i*.8);
 }
 c.restore();
}
function crate(c,S,o,h){
 const t=age(S,o.brokenF);
 if(o.broken){
  sprite(c,'debris',o.x,o.y+3,35,.91);
  if(t<33)for(let i=0;i<7;i++){
   const p=t/33,b=i*2.4;
   const x=o.x+Math.cos(b)*p*(23+i*4),y=o.y+Math.sin(b)*p*15-58*Math.sin(Math.PI*p);
   if(tex.debris){const im=tex.debris,w=im.naturalWidth,h=im.naturalHeight;c.save();c.translate(x,y);c.rotate(b+p*7);c.globalAlpha=1-p;c.drawImage(im,w*(i%4)*.19,h*(i%2)*.33,w*.3,h*.4,-8,-5,16,10);c.restore();}
  }
  return;
 }
 const a=age(S,o.hitF),f=a<10?Math.sin(a*2.4)*(1-a/10):0;
 posed(c,'crate',o.x+f*4,o.y+1,h,1,1,f*.042);
}
function purificationPortal(c,S,o,h,t){
 const readyAge=age(S,S.portalReadyF??S.bossEndF);
 const rise=Number.isFinite(readyAge)?out(readyAge/34):1;
 const travelling=S.transition?.kind==='exit',travel=travelling?unit(age(S,S.transition.start)/31):0;
 const calm=portalReducedMotion.matches;
 const surface=unit(rise*(1-.92*travel*travel));
 const x=o.x,y=o.y+1,im=tex.portal,w=h*im.naturalWidth/im.naturalHeight;
 const cy=y-h*.545,rx=w*.264,ry=h*.28,phase=calm?0:t*.014;
 // Only the aperture and its lighting animate. The original metal frame never changes size or anchor.
 if(surface>.012){
  c.save();c.beginPath();c.ellipse(x,cy,rx,ry,0,0,Math.PI*2);c.clip();
  const glow=c.createRadialGradient(x,cy,2,x,cy,ry+3);
  glow.addColorStop(0,'rgba(28,108,115,.90)');glow.addColorStop(.52,'rgba(11,54,62,.86)');glow.addColorStop(1,'rgba(4,18,27,.98)');
  c.globalAlpha=surface;rect(c,x-rx,cy-ry,rx*2,ry*2,glow);c.restore();
  c.save();c.beginPath();c.ellipse(x,cy,rx,ry,0,0,Math.PI*2);c.clip();
  const drift=calm?0:Math.sin(phase*.70),flow=1+.12*travel;
  posed(c,'portal-flow',x+drift*9,cy+ry,ry*2.2,flow,flow,.14+Math.sin(phase)*.19,surface*.72);
  c.globalCompositeOperation='screen';
  posed(c,'portal-flow',x-drift*7,cy+ry*.81,ry*1.88,-flow,flow,-.28+Math.cos(phase)*.16,surface*(.29+.17*travel));
  c.restore();
 }
 haze(c,x,y-h*.42,w*.66,'#6bcfc4',.36*surface);
 sprite(c,'portal',x,y,h);
 const pulse=travelling?Math.sin(Math.PI*Math.min(1,travel*1.63)):(calm?.46:.42+.15*Math.sin(phase*2.3));
 for(const side of [-1,1]){
  haze(c,x+side*w*.291,y-h*.204,w*.17,'#5cf3de',rise*(.34+.42*pulse));
  haze(c,x+side*w*.293,y-h*.62,w*.15,'#8efce6',rise*(.15+.29*pulse));
 }
 if(travelling)haze(c,x,cy,h*.57,'#a9fff0',rise*pulse*.72);
 if(rise>.85&&!travelling)textAt(c,'净化出口',x,y-h+2,'#c1f5e7',14);
}
function portal(c,S,o,h,t){
 if(SOLO_PURIFICATION&&tex.portal&&tex['portal-flow']){purificationPortal(c,S,o,h,t);return;}
 const a=age(S,S.portalReadyF??S.bossEndF),p=Number.isFinite(a)?out((a-2)/36):1;
 if(p<=0)return;
 const x=o.x,y=o.y,col='#7bf1de';
 haze(c,x,y-45,75+15*Math.sin(t*.065),col,p);
 posed(c,tex.portal?'portal':'reactor',x,y+1,h,.75+.25*p,.45+.55*p,0,p);
 c.save();c.beginPath();c.ellipse(x,y-h*.53,h*.205,h*.32,0,0,Math.PI*2);c.clip();
 haze(c,x+Math.sin(t*.052)*13,y-h*.58+Math.cos(t*.074)*19,39,col,.45*p);c.restore();
 for(let i=0;i<8;i++){const f=(t*.013+i/8)%1,b=i*2.4+f*1.5;ember(c,x+Math.cos(b)*(29-f*16),y-8-f*99,2+f*2,col,Math.sin(Math.PI*f)*p*.7,b+Math.PI/2);}
 if(p>.85)textAt(c,'\u51c0\u5316\u51fa\u53e3',x,y-116,'#c1f5e7',14);
}
function eventFx(c,S,e){
 const a=age(S,e.f),n={spawn:e.boss?46:27,death:e.boss?78:33,shop:30,portal:44,boss:62,crate:23,upgrade:37,pickup:16}[e.kind];
 if(!n||a>=n)return;
 const p=a/n,x=e.x,y=e.y,boss=e.boss||e.kind==='boss',r=boss?108:48;
 const enemy=e.kind==='spawn'||e.kind==='death',machine=boss||['bot','drone','golem','titan','gridlock'].includes(e.enemy);
 const color={spawn:boss?'#ff9b72':machine?'#9be6ff':'#98be84',death:boss?'#ff9b63':machine?'#ffbd72':'#aeb68d',shop:'#ffd894',portal:'#7bf1de',boss:'#ffac67',crate:'#b99165',upgrade:'#91ecbf',pickup:'#ffda82'}[e.kind];
 haze(c,x,y-20*(1-p),r*(.35+p*.65),color,(1-p)*.66);
 if((e.kind==='shop'||e.kind==='upgrade')&&Number.isFinite(e.toX)&&Math.hypot(e.toX-x,e.toY-y)>5){
  const q=out(p),gx=x+(e.toX-x)*q,gy=y+(e.toY-y)*q-25-49*Math.sin(Math.PI*q);
  if(e.good==='scroll')drawItem(c,'gear',gx,gy,23,Math.min(1,4*(1-p)));
  else posed(c,e.good==='heal'?'aid':'cell',gx,gy+10,30,1,1,.33*Math.sin(p*Math.PI*3),Math.min(1,4*(1-p)));
 }
 for(let i=0;i<(boss?22:9);i++){
  const b=i*2.399,s=Math.sqrt(p)*r*(.3+(i%5)*.12),xx=x+Math.cos(b)*s,yy=y+Math.sin(b)*s*.34-34*Math.sin(Math.PI*p)-i%4*3;
  if(enemy&&!machine){
   haze(c,xx,yy,14+p*18,color,(1-p)*.42);
   if(i%3===0){haze(c,xx+p*7,yy-5,10+p*18,color,(1-p)*.25);posed(c,'steam',xx,yy+3,15+p*13,1,1,b,(1-p)*.18);}
  } else if(enemy&&e.kind==='death'&&i%4===0&&tex.debris){
   const im=tex.debris,w=im.naturalWidth,h=im.naturalHeight;
   c.save();c.translate(xx,yy);c.rotate(b+p*9);c.globalAlpha=(1-p)*.84;c.drawImage(im,w*(i%3)*.21,0,w*.34,h*.65,-6,-4,12,8);c.restore();
  } else ember(c,xx,yy,2+p*3,color,(1-p)*.7,b);
 }
}
function floorPattern(ctx,n){
 if(!patterns.has(ctx))patterns.set(ctx,{});const p=patterns.get(ctx);
 if(!p[n]){p[n]=ctx.createPattern(tex[n],'repeat');p[n].setTransform(new DOMMatrix().scale(.44));}return p[n];
}
function worldCache(map){
 if(scenery.has(map))return scenery.get(map);
 const walls=[],len=34;
 for(const q of map.floorRects){
  for(const side of ['north','south','west','east']){
   const horizontal=side==='north'||side==='south',span=horizontal?q.w:q.h;
   for(let u=0;u<span;u+=len){
    const z=Math.min(len,span-u), x=horizontal?q.x+u:(side==='west'?q.x:q.x+q.w),y=horizontal?(side==='north'?q.y:q.y+q.h):q.y+u;
    const sampleX=horizontal?x+z*.5:x+(side==='west'?-3:3);
    const sampleY=horizontal?y+(side==='north'?-3:3):y+z*.5;
    if(!DungeonMap.isFloor(map,sampleX,sampleY))walls.push({side,x,y,z,horizontal});
   }
  }
 }
 scenery.set(map,walls);return walls;
}
function wallFace(ctx,o){
 const im=tex.wall, {x,y,z,side,horizontal}=o;
 if(horizontal){
  const top=side==='north'?y-55:y-25;
  ctx.drawImage(im,0,13,176,480,x,top,z,50);
  ctx.drawImage(im,12,0,160,45,x,top,z,8);
  rect(ctx,x,top+44,z,6,'#070e13a8');
 } else {
  const ox=side==='west'?x-29:x;
  ctx.drawImage(im,40,22,190,310,ox,y-20,29,z+22);
  rect(ctx,side==='west'?x-5:x, y-16,5,z+12,'#111b21bb');
 }
}
function gates(ctx,S,v){
 for(const [d,m] of S.gates){
  if(!see(d,v))continue;
  const prev=m.amt,wanted=m.open?0:1;
  m.amt+=(wanted-m.amt)*.19;if(Math.abs(m.amt-wanted)<.002)m.amt=wanted;
  const vertical=d.axis==='x',u=vertical?d.h:d.w,n=vertical?d.w:d.h;
  ctx.save();ctx.translate(d.x+d.w/2,d.y+d.h/2);if(vertical)ctx.rotate(Math.PI/2);
  const im=tex.gate;ctx.drawImage(im,0,408,512,100,-u/2,-n/2,u,n);
  const cap=16;ctx.drawImage(tex.wall,0,0,120,250,-u/2-cap,-n/2-12,cap+5,n+24);ctx.drawImage(tex.wall,360,0,120,250,u/2-4,-n/2-12,cap+5,n+24);
  if(m.amt>.026){const panel=(u/2)*m.amt;ctx.drawImage(im,248*(1-m.amt),0,248*m.amt,512,-u/2,-n/2-8,panel,n+16);ctx.drawImage(im,262,0,250*m.amt,512,u/2-panel,-n/2-8,panel,n+16);}
  sprite(ctx,'lamp',-u/2-9,9,22);sprite(ctx,'lamp',u/2+9,9,22);const moving=Math.abs(wanted-prev)>.04,t=S.clock??G.frame,col=moving?'#ffca69':m.open?'#86e7bb':'#ff794e';
  const glow=moving?.55+.45*Math.sin(t*.22)**2:.87+.13*Math.sin(t*.08);
  haze(ctx,-u/2-3,0,36,col,glow);haze(ctx,u/2+3,0,36,col,glow);
  if(moving&&m.amt>.5)for(let i=0;i<4;i++)ember(ctx,(i-1.5)*8,n*.32-((t+i*6)%15)*.47,4,'#fcb25f',.35+(1-m.amt)*.45,i*.9+t*.08);
  ctx.restore();
 }
}
function drawItem(ctx,it,x,y,size,opacity=1){if(!drawIco(it,x,y,size,0,null,opacity))sprite(ctx,it==='gear'?'cell':'crate',x,y+5,size,opacity*.88);}
function floorLive(ctx,map,v){
 for(const r of map.floorRects){
  if(!see(r,v))continue;const n=theme[r.theme]?.[0]??'floor';rect(ctx,r.x,r.y,r.w,r.h,floorPattern(ctx,n));
  if(r.theme){const [x,y]=center(r),col=theme[r.theme][1];ctx.save();ctx.beginPath();ctx.rect(r.x,r.y,r.w,r.h);ctx.clip();
   lamp(ctx,x-r.w*.23,y-r.h*.18,Math.min(r.w,r.h)*.65,col);
   lamp(ctx,x+r.w*.28,y+r.h*.19,Math.min(r.w,r.h)*.48,col);
   ctx.restore();
  }
 }
}
// The floor (tiled texture + two radial light pools per room) never changes once a map exists, but repainting it
// covered ~5 screens of pixels every frame, which dropped big windows to 15-30 fps. Paint it once into 512 world-px
// chunks at the current pixel scale and blit the visible ones. Chunks overlap by PAD so no seam shows.
const CHUNK=512,PAD=2,MAX_CHUNKS=24,chunkCache=new WeakMap();
function floorChunks(ctx,map,v){
 const k=ctx.getTransform().a;
 if(!(k>0)||!map.floorRects.every(r=>tex[theme[r.theme]?.[0]??'floor']))return false;   // textures still loading: paint live
 let c=chunkCache.get(map);if(!c||Math.abs(c.k-k)>1e-3){c={k,m:new Map()};chunkCache.set(map,c);}
 for(let cy=Math.floor(v.y/CHUNK)*CHUNK;cy<v.b;cy+=CHUNK)for(let cx=Math.floor(v.x/CHUNK)*CHUNK;cx<v.r;cx+=CHUNK){
  const id=cx+','+cy;let e=c.m.get(id);
  if(e)c.m.delete(id);
  else{const box={x:cx-PAD,y:cy-PAD,w:CHUNK+PAD*2,h:CHUNK+PAD*2};
   if(!map.floorRects.some(r=>see(r,{x:box.x,y:box.y,r:box.x+box.w,b:box.y+box.h}))){e={empty:true};}
   else{const cv=document.createElement('canvas');cv.width=Math.ceil(box.w*k);cv.height=Math.ceil(box.h*k);const g=cv.getContext('2d');
    g.setTransform(k,0,0,k,-box.x*k,-box.y*k);floorLive(g,map,{x:box.x,y:box.y,r:box.x+box.w,b:box.y+box.h});e={cv,box};}
   while(c.m.size>=MAX_CHUNKS)c.m.delete(c.m.keys().next().value);}
  c.m.set(id,e);
  if(!e.empty)ctx.drawImage(e.cv,e.box.x,e.box.y,e.box.w,e.box.h);
 }
 return true;
}
function paint(ctx,S,labels){
 const v=view(S),world=worldCache(S.map);
 if(!floorChunks(ctx,S.map,v))floorLive(ctx,S.map,v);
 for(const o of world){if(o.y<v.y||o.y>v.b||o.x<v.x||o.x>v.r)continue;if(o.side!=='south')wallFace(ctx,o);}
 gates(ctx,S,v);
 for(const r of S.map.rooms){
  if(!see(r,v))continue;
  const [x,y]=center(r),name=labels[r.id];textAt(ctx,name,x,r.y+29,'#bdd7ce',15);
  if(r.id==='shop'){const market=S.props.find(p=>p.room===r.id&&p.kind==='counter');
   if(market){lamp(ctx,market.x,market.y-26,145,'#efba83');if(S.shopItems)S.shopItems.forEach((it,i)=>{
    const x=market.x+(i-(S.shopItems.length-1)/2)*96,y=market.y+72,spr={heal:'aid',energy:'cell'}[it.k];
    sprite(ctx,'crate',x,y+9,48,it.sold?.44:.92);if(!it.sold){const lift=Math.sin((S.clock??G.frame)*.086+i*2)*3;haze(ctx,x,y-29+lift,26,{heal:'#efba83',gear:'#e1ba72',scroll:'#ffd84a',revive:'#ffd84a',maxhp:'#8dffb0'}[it.k]||'#70cabb',.8);if(spr&&tex[spr])sprite(ctx,spr,x,y-15+lift,34);else drawItem(ctx,{heal:'apple',energy:'spark',scroll:'star',gear:'gear',maxhp:'apple',revive:'sun'}[it.k]||'spark',x,y-32+lift,30);textAt(ctx,it.price+' CR',x,y+26,'#f1d19d',11);textAt(ctx,{heal:'急救包',energy:'能量芯',scroll:(KEYLAB.solo[SLOTS.indexOf(it.slot)]||'')+' 卷轴 '+(['','I→II','II→III'][it.lv]||''),gear:'装备',maxhp:'生命+8%',revive:'复活币'}[it.k]||'',x,y+39,'#c9d3d8',10);}
   });}}
  if(S.rooms[r.id].clear&&r.id!=='chest'&&r.id!=='boss')textAt(ctx,'已净化',x,r.y+50,'#90bd97',10);
 }
}
// Warning signs on the corridor side of every elite / boss room door, until that room is cleared.
function warnSigns(ctx,S,ents,visible,tick){
 for(const c of S.map.corridors)for(const d of c.doors){
  const r=S.map.rooms.find(q=>q.id===d.room);if(!r||(r.type!=='elite'&&r.type!=='boss')||S.rooms[r.id]?.clear)continue;
  const [rx,ry]=center(r),dx=d.x+d.w/2,dy=d.y+d.h/2,across=d.axis==='x';
  const out=across?Math.sign(dx-rx)||1:Math.sign(dy-ry)||1;
  const x=across?dx+out*78:d.x-26,y=across?d.y+4:dy+out*78;
  if(!visible(x,y))continue;
  const boss=r.type==='boss';
  ents.push({y,d:()=>{
   const pulse=.5+.5*Math.sin(tick*.12),col=boss?'#ff5a3c':'#ffb02e';
   shadow(ctx,x,y+2,16,4);
   ctx.save();ctx.fillStyle='#3a3530';ctx.fillRect(x-2.5,y-46,5,46);
   ctx.translate(x,y-62);
   haze(ctx,0,0,40,col,.35+.35*pulse);
   ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(24,20);ctx.lineTo(-24,20);ctx.closePath();
   ctx.fillStyle='#1d1b19';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=col;ctx.stroke();
   ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(17,15);ctx.lineTo(-17,15);ctx.closePath();ctx.fillStyle=col;ctx.fill();
   ctx.fillStyle='#1d1b19';ctx.fillRect(-2,-5,4,11);ctx.fillRect(-2,9,4,4);
   ctx.restore();
   const tag=boss?'BOSS':'精英';ctx.save();ctx.font='900 13px system-ui,"Microsoft YaHei",sans-serif';ctx.textAlign='center';
   const w=ctx.measureText(tag).width+14;ctx.fillStyle='rgba(20,18,16,.88)';ctx.fillRect(x-w/2,y-34,w,18);ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.strokeRect(x-w/2,y-34,w,18);
   ctx.fillStyle=col;ctx.fillText(tag,x,y-20);ctx.restore();
  }});
 }
}
function depth(ctx,S,ents){
 const v=view(S),visible=(x,y)=>x>=v.x&&x<=v.r&&y>=v.y&&y<=v.b,tick=S.clock??G.frame;
 for(const d of S.drops){
  if(!visible(d.x,d.y))continue;
  ents.push({y:d.y,d:()=>{
   const z=Math.max(0,d.z??0),size=d.size??16;
   if(z<45&&d.mode!=='magnet')shadow(ctx,d.x,d.y+2,Math.max(4,10-z*.11),Math.max(1.5,3.7-z*.045));
   const n=d.kind==='heal'?'aid':d.kind==='energy'||d.kind==='reward'?'cell':null,h=size*.6,yy=d.y-z-h;
   const gear=d.kind==='gear';lamp(ctx,d.x,yy,20+size*.2,n?'#8bdfc9':gear?'#ffc27d':'#ffcd75');
   if(n&&tex[n])posed(ctx,n,d.x,yy+h,size+6,1,1,d.rot??0);
   else if(gear){drawItem(ctx,'gear',d.x,yy,size);}
   else{const f=Math.cos(d.spin??(tick*.13+d.x*.05));ctx.save();ctx.translate(d.x,yy);ctx.rotate(d.rot??0);ctx.scale((f<0?-1:1)*Math.max(.2,Math.abs(f)),1);drawItem(ctx,'coin',0,0,size);ctx.restore();}
  }});
 }
 for(const o of S.props){
  if(!visible(o.x,o.y)||o.kind==='portal'&&!S.rooms.boss.clear)continue;
  const n={crate:'crate',column:'reactor',tank:'filtration',console:'pipes',counter:'kiosk',chest:'chest',portal:'portal'}[o.kind],h={crate:72,column:94,tank:114,console:80,counter:125,chest:80,portal:118}[o.kind];
  if(!n)continue;
  const t=tick+o.x*.59;
  if(o.kind==='counter')ents.push({y:o.y-8,d:()=>{
   const x=o.x+70,y=o.y-23,player=G.players[0],near=player&&Math.hypot(player.x-o.x,player.y-o.y)<168;
   const m=merchantMotion.get(o)??{near:false,start:-9999,bought:-9999};
   if(near&&!m.near)m.start=tick;
   m.near=near;
   for(const e of S.events??[])if((e.kind==='shop'||e.kind==='upgrade')&&e.f>m.bought&&Math.hypot(e.x-o.x,e.y-o.y)<133){
    m.bought=e.f;
    if(tick-e.f<24)m.start=e.f;
   }
   merchantMotion.set(o,m);
   const idle=t%326-124,a=tick-m.start,phase=a<40?a:idle;
   if(phase>=0&&phase<40&&tex['merchant-wave']){
    const f=Math.sin(Math.PI*phase/40);
    if(f<.5)posed(ctx,'merchant',x,y,96,1-Math.sin(t*.061)*.006,1+Math.sin(t*.061)*.019,0,1-f*2);
    posed(ctx,'merchant-wave',x,y,96,1+f*.012,1+f*.019,Math.sin(phase*.41)*f*.024,Math.min(1,f*2));
   } else posed(ctx,'merchant',x,y,96,1-Math.sin(t*.061)*.006,1+Math.sin(t*.061)*.019);
  }});
  ents.push({y:o.y,d:()=>{
   shadow(ctx,o.x,o.y+1,Math.min(h*.55,o.r+12),o.broken?6:10);
   if(o.kind==='crate'){crate(ctx,S,o,h);return;}
   if(o.kind==='chest'){chest(ctx,S,o,h);return;}
   if(o.kind==='portal'){portal(ctx,S,o,h,t);return;}
   if(o.kind==='tank'||o.kind==='column')lamp(ctx,o.x,o.y-28,69+8*Math.sin(t*.065),'#91e6c7');
   sprite(ctx,tex[n]?n:'reactor',o.x,o.y+1,h);
   if(o.kind==='console'||o.kind==='tank'){
    const ventX=o.x+(o.kind==='console'?12:20),ventY=o.y-h*.78;
    if((t%226)<125)vapor(ctx,ventX,ventY,t);
    if(o.kind==='console'&&tex.valve){ctx.save();ctx.translate(o.x+7,o.y-h*.46);ctx.rotate(Math.sin(t*.025)*1.5);sprite(ctx,'valve',0,9,17);ctx.restore();}
    haze(ctx,o.x-19,o.y-h*.57,17,'#e7b15f',.15+.64*Math.sin(t*.041)**6);
   }
   if(o.kind==='column'&&tex.fan){ctx.save();ctx.translate(o.x,o.y-h*.46);ctx.rotate(t*.095);sprite(ctx,'fan',0,12,24,.8);ctx.restore();}
  }});
 }
 for(const e of S.events??[])if(visible(e.x,e.y))ents.push({y:e.y+5,d:()=>eventFx(ctx,S,e)});
 warnSigns(ctx,S,ents,visible,tick);
 for(const wall of worldCache(S.map))if(wall.side==='south'&&wall.x>=v.x&&wall.x<=v.r&&wall.y>=v.y&&wall.y<=v.b)ents.push({y:wall.y+9,d:()=>{ctx.save();ctx.globalAlpha=.92;wallFace(ctx,wall);ctx.restore();}});
}
// Minimap room icons, drawn with shapes so they look the same on every machine (no emoji fonts).
function miniIcon(ctx,type,x,y,done){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));if(done)ctx.globalAlpha=.55;
 const disc=(fill,edge)=>{ctx.beginPath();ctx.arc(0,0,6.2,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle=edge;ctx.stroke();};
 if(type==='boss'){disc('#7a1f24','#ff7a6e');ctx.fillStyle='#ffd6a0';ctx.beginPath();ctx.moveTo(-4,2.6);ctx.lineTo(-4,-1.6);ctx.lineTo(-2,.4);ctx.lineTo(0,-3.4);ctx.lineTo(2,.4);ctx.lineTo(4,-1.6);ctx.lineTo(4,2.6);ctx.closePath();ctx.fill();}
 else if(type==='elite'){ctx.rotate(Math.PI/4);ctx.fillStyle='#8a4b12';ctx.strokeStyle='#ffb35c';ctx.lineWidth=1.2;ctx.fillRect(-4.6,-4.6,9.2,9.2);ctx.strokeRect(-4.6,-4.6,9.2,9.2);ctx.rotate(-Math.PI/4);ctx.fillStyle='#ffe2b0';ctx.fillRect(-.9,-3.3,1.8,4);ctx.fillRect(-.9,1.6,1.8,1.7);}
 else if(type==='shop'){disc('#7a6014','#ffd85a');ctx.fillStyle='#fff2c0';ctx.font='900 8px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('$',0,.5);}
 else if(type==='chest'){ctx.fillStyle='#6b4325';ctx.strokeStyle='#e8b26a';ctx.lineWidth=1.1;ctx.fillRect(-5,-2,10,6.5);ctx.strokeRect(-5,-2,10,6.5);ctx.beginPath();ctx.moveTo(-5,-2);ctx.quadraticCurveTo(0,-6.5,5,-2);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#ffd85a';ctx.fillRect(-1,-1,2,2.6);}
 else {ctx.fillStyle='#bfe8d8';ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(4.5,0);ctx.lineTo(1.6,0);ctx.lineTo(1.6,4.5);ctx.lineTo(-1.6,4.5);ctx.lineTo(-1.6,0);ctx.lineTo(-4.5,0);ctx.closePath();ctx.fill();}
 ctx.restore();
}
function mini(ctx,S){
 const x=786,y=21,w=157,h=110,mx=8,my=8,k=Math.min((w-2*mx)/S.map.w,(h-2*my)/S.map.h),ox=x+mx+(w-2*mx-S.map.w*k)/2,oy=y+my;
 rect(ctx,x,y,w,h,'#101b22ec');
 ctx.strokeStyle='#688e832f';ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);
 function tile(r,color){rect(ctx,ox+r.x*k,oy+r.y*k,r.w*k,r.h*k,color);}
 // 2026-12-10: the whole floor is shown from the start; unvisited rooms are dimmer. Boss / elite / shop / chest have their own icons.
 for(const c of S.map.corridors){const seen=S.rooms[c.a]?.visited&&S.rooms[c.b]?.visited;c.rects.forEach(r=>tile(r,seen?'#547266':'#2f4446'));}
 for(const r of S.map.rooms){const status=S.rooms[r.id];tile(r,status.visited?(status.clear?'#83a571':'#586f6b'):'#2a3b3f');if(!status.visited){ctx.strokeStyle='#5d7c7655';ctx.lineWidth=1;ctx.strokeRect(ox+r.x*k+.5,oy+r.y*k+.5,r.w*k-1,r.h*k-1);}
  if(S.current===r.id){ctx.strokeStyle='#f7dea0aa';ctx.lineWidth=1.2;ctx.strokeRect(ox+r.x*k+.5,oy+r.y*k+.5,r.w*k-1,r.h*k-1);}
  if(['shop','chest','elite','boss','exit'].includes(r.type)){const [cx,cy]=center(r);miniIcon(ctx,r.type,ox+cx*k,oy+cy*k,status.visited&&status.clear&&(r.type==='elite'||r.type==='boss'));}}
 const p=G.players[0];ctx.fillStyle='#f7dea0';ctx.beginPath();ctx.arc(ox+p.x*k,oy+p.y*k,3.1,0,Math.PI*2);ctx.fill();
}
const interactionCards=new WeakMap(), interactKey="E", cardScale=.5;
function labelFit(ctx,s,x,y,max,style='#ebf5eb',size=14,align='left'){
 ctx.save();ctx.font='750 '+size+'px system-ui,"Microsoft YaHei",sans-serif';ctx.fillStyle=style;ctx.textAlign=align;
 let v=String(s??'');
 if(ctx.measureText(v).width>max){while(v.length>1&&ctx.measureText(v+'…').width>max)v=v.slice(0,-1);v+='…';}
 ctx.fillText(v,x,y);ctx.restore();
}
const feedLane=new WeakMap();
const feedStyle={
 coin:['#e8c77d','coin','金币'],energy:['#86dae4','cell','能量'],
 heal:['#9bd39a','aid','生命'],scroll:['#a4bcff','parcel','等级'],
 gear:['#f5ce86','gear','生命上限'],bless:['#c5a7ec','star','祝福']
};
const tierAccent=['#9cbbc6','#f5ce86','#95c7f3','#c7a3f3','#f0a57a','#ffe28b'];
// Boss / mini-boss HP plus its armour (poise) bar: empty it to ARMOR BREAK the boss.
function bossHud(ctx){
 const b=G.boss&&!G.boss.dead?G.boss:G.enemies.find(e=>!e.dead&&!e.remove&&(e.mini||e.T?.boss));
 if(!b)return;
 textAt(ctx,G.boss===b?'污染核心':'首领',480,39,'#ffd1ac',15);bar(360,47,240,12,b.hp/b.maxHp,'#823b4c','#ff9275','');
 const pm=typeof poiseMax==='function'?poiseMax(b):0;if(!pm)return;
 const broke=b.stagger>0,k=broke?0:Math.max(0,Math.min(1,b.poise/pm));
 rect(ctx,360,63,240,7,'#0b1318d8');rect(ctx,361,64,238*k,5,broke?'#ff8a3d':'#d9dee2');
 textAt(ctx,broke?'破甲！':'护甲',356,70,broke?'#ff9d5c':'#c9d3d8',10,'right');
 if(b.dmgTakenK!=null&&b.dmgTakenK!==1)textAt(ctx,b.dmgTakenK<1?'受到伤害 '+Math.round(b.dmgTakenK*100)+'%'+(b.dmgTakenK<=.2?' · 先打铜阀':''):'泄压窗口 · 伤害 '+Math.round(b.dmgTakenK*100)+'%',480,84,b.dmgTakenK<1?'#9fb6c4':'#ffd84a',11);
}
function pickupFeed(ctx,S){
 const list=(S.pickups??[]).slice(0,4),now=S.clock;
 for(const [i,r] of list.entries()){
  const info=feedStyle[r.kind];if(!info)continue;
  const fresh=now-r.start,old=now-r.last,enter=out(fresh/13),leave=unit((245-old)/48);
  if(!leave)continue;
  const width=177,h=27,x=943-width+(1-enter)*33+(1-leave)*10;
  const goal=156+i*30,last=feedLane.get(r)??goal+5,y=last+(goal-last)*.24;
  feedLane.set(r,y);
  const color=r.kind==='gear'?(tierAccent[r.tier]??info[0]):info[0],opacity=enter*leave;
  const pulse=1-unit(old/20),n=String(Math.round(r.amount*10)/10),amount=r.kind==='scroll'?'+'+n+' 级':r.kind==='gear'?r.stat==='hp'?'+'+n+' Max HP':'已装备':r.kind==='bless'?'已获得':'+'+n+(r.kind==='coin'?' CR':r.kind==='heal'?' HP':' EN');
  const displayAmount=r.stat==='damage-percent'?'+'+n+'% DMG':amount;
  ctx.save();ctx.beginPath();ctx.rect(762,151,182,127);ctx.clip();
  ctx.globalAlpha=opacity;ctx.fillStyle='#101d26ee';ctx.beginPath();ctx.roundRect(x,y,width,h,6);ctx.fill();
  rect(ctx,x+1,y+5,2,h-10,color+'ce');
  ctx.strokeStyle=color+(pulse>.4?'83':'42');ctx.stroke();
  if(tex[info[1]])sprite(ctx,info[1],x+17,y+23,18,opacity);
  else drawItem(ctx,info[1],x+17,y+13,16,opacity);
  ctx.font='750 12px system-ui,"Microsoft YaHei",sans-serif';
  const textWidth=width-48-Math.min(65,Math.ceil(ctx.measureText(displayAmount).width));
  labelFit(ctx,r.name+(r.count>1&&r.kind!=='coin'?' ×'+r.count:''),x+31,y+17,textWidth,'#e8f3ec',11);
  labelFit(ctx,displayAmount,x+width-8,y+17,60,color,12,'right');
  ctx.restore();
 }
}
function interactionCard(ctx,S){
 const it=S.prompt,frame=S.clock??G.frame;
 let card=interactionCards.get(S);
 if(!card){card={curr:null,f:0,last:frame};interactionCards.set(S,card);}
 if(it?.popup){card.curr=it;card.f=Math.min(1,card.f+Math.max(1,frame-card.last)*.22);}
 else card.f=Math.max(0,card.f-Math.max(1,frame-card.last)*.16);
 card.last=frame;
 if(!card.curr||!card.f)return;
 const target=card.curr,m=target.popup,touch=matchMedia('(pointer:coarse)').matches;
 const baseW=touch?370:350,baseH=112,w=baseW*cardScale,h=baseH*cardScale,screenX=target.x-S.cam.x,screenY=target.y-S.cam.y;
 const y=clamp(screenY-h-42,112,386)+(1-card.f)*7,player=G.players[0];
 const px=player.x-S.cam.x,py=player.y-(player.z||0)-S.cam.y;
 let x=clamp(screenX-w*.5,12,948-w);
 if(x<px+64&&x+w>px-64&&y<py+35&&y+h>py-116){
  const leanLeft=screenX<px, left=px-66-w,right=px+66;
  x=leanLeft&&left>=12||right+w>948?Math.max(12,left):Math.min(948-w,right);
 }
 if(S.pickups?.length&&x+w>763&&y<156+Math.min(4,S.pickups.length)*30&&x>=px+64&&px-66-w>=12)x=px-66-w;
 const theme=m.price!=null?'#71cdb4':m.icon==='gear'?'#e1ba72':'#a6bcd3';
 const disabled=!!m.blocked||m.missing>0;
 const hotkey=m.action==='break'?(touch?'轻击 / 重击':'J / K'):m.action==='approach'?'自动拾取':touch?'交互':'按 '+interactKey;
 const state=m.price!=null&&m.missing>0?'还差 '+m.missing+' CR':m.blocked||(m.action==='buy'?'可购买':m.action==='open'?'开启':m.action==='travel'?'进入':m.action==='break'?'击打':'走近拾取');
 ctx.save();ctx.globalAlpha=card.f;
 // Subdued target tick ties the single card to the winning world object.
 if(it&&screenX>7&&screenX<953&&screenY>18&&screenY<428&&(screenX<x-5||screenX>x+w+5||screenY>y+h+8)){
  ctx.strokeStyle=theme+'ac';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(screenX-5,screenY-5);ctx.lineTo(screenX,screenY);ctx.lineTo(screenX+5,screenY-5);ctx.stroke();
 }
 ctx.translate(x,y);ctx.scale(cardScale,cardScale);
 {
 const x=0,y=0,w=baseW,h=baseH;
 const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#172831f8');g.addColorStop(1,'#0b161ff5');
 ctx.shadowColor='#030709c4';ctx.shadowBlur=13;ctx.shadowOffsetY=4;ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.fill();
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle=theme+'87';ctx.lineWidth=1;ctx.stroke();
 ctx.fillStyle=theme+'16';ctx.beginPath();ctx.roundRect(x+10,y+12,45,42,7);ctx.fill();
 const asset={aid:'aid',cell:'cell',chest:'chest',portal:'portal',crate:'crate'}[m.icon];
 if(asset&&tex[asset])sprite(ctx,asset,x+32,y+50,m.icon==='portal'?37:33,card.f);
 else drawItem(ctx,{gear:'gear',scroll:'star',apple:'apple',sun:'sun'}[m.icon]||'parcel',x+33,y+33,30,card.f);
 const sx=x+65,right=x+w-13;
 labelFit(ctx,m.category,sx,y+20,w-76,theme,touch?18:17);
 labelFit(ctx,m.name,sx,y+42,w-(m.price!=null?140:78),'#f5f5ed',touch?22:21);
 if(m.price!=null)labelFit(ctx,m.price+' CR',right,y+42,65,'#fadc94',15,'right');
 labelFit(ctx,m.effect,x+13,y+65,w-26,'#e7efec',touch?19:18);
 labelFit(ctx,m.duration,x+13,y+83,w-26,'#aebfc2',touch?18:17);
 rect(ctx,x+13,y+90,w-26,1,theme+'4c');
 labelFit(ctx,hotkey,x+13,y+106,w*.44,disabled?'#b7a49b':'#d3f7e5',touch?18:17);
 labelFit(ctx,state,right,y+106,w*.53,disabled?'#ffb38d':'#ede4bd',touch?18:17,'right');
 }
 ctx.restore();
}
const campaignSceneNames=Object.freeze({
 'C1-T01':'地下净化站','C2-T01':'生化实验室','C3-T01':'核污染核心'
});
function floorLabel(S){
 const {chapter,stage,theme}=S.map;
 return campaignSceneNames[theme]&&Number.isInteger(chapter)&&Number.isInteger(stage)
   ? campaignSceneNames[theme]+' · '+chapter+'-'+stage
   : '地下净化站 · 1-'+S.floor;
}
function hud(ctx,S,labels,p){
 rect(ctx,15,15,237,91,'#101b22ed');ctx.strokeStyle='#688e8366';ctx.strokeRect(15,15,237,91);
 textAt(ctx,classOf(p).name,26,35,'#ecf7f1',14,'left');textAt(ctx,RUN.cr+' CR',239,35,'#ffdd9a',13,'right');
 bar(25,46,212,15,p.hp/p.maxHp,'#934745','#f08d78','HP '+hpText(p.hp));drawHealthShield(p,25,40,212);meterBar(p,25,72,212,10);textAt(ctx,'能量 '+Math.floor(p.meter)+' / '+MAXM,25,96,'#bce8dc',11,'left');
 mini(ctx,S);textAt(ctx,floorLabel(S),938,147,'#e3f6eb',13,'right');
 bossHud(ctx);
 if(S.until>G.frame){rect(ctx,306,432,348,27,'#0d1922dc');textAt(ctx,S.msg,480,450,'#e9efc5',13);}
 pickupFeed(ctx,S);
 interactionCard(ctx,S);
 if(!matchMedia('(pointer:coarse)').matches&&!S.prompt)textAt(ctx,'WASD 移动 · J/K 普攻重击 · L 冲刺 · '+interactKey+' 交互',480,478,'#b6cfc9',11);
 const tr=S.transition;
 if(tr){
  const p=unit(age(S,tr.start)/(tr.kind==='enter'?31:37)),fade=tr.kind==='enter'?(1-p)**2:out(p);
  if(fade>.003){ctx.save();ctx.globalAlpha=fade*.97;rect(ctx,0,0,960,540,'#080e14');ctx.restore();}
 }
}
window.DungeonScene=Object.freeze({ready,paint,depth,hud,interactKey});
})();
