/* Original tiles and depth layers for the isolated Solo world. */
(function(){
'use strict';
if(!SOLO_DUNGEON)return;
const names=['floor','floor-cool','wall','gate','crate','kiosk','chest','reactor'];
const tex={};
function load(n){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>{tex[n]=i;resolve(i);};i.onerror=reject;i.src='dungeon-world/art/'+n+'.webp';});}
const ready=Promise.all(names.map(load));for(const n of ['merchant','portal','aid','cell','pipes','lamp','filtration'])load(n).catch(()=>{});
const patterns=new WeakMap(),scenery=new WeakMap();
const theme={transit:['floor-cool','#85d2cf'],maintenance:['floor','#dec28a'],filtration:['floor','#7bceaa'],depot:['floor-cool','#e8c180'],market:['floor-cool','#ffc590'],reactor:['floor','#de9992'],laboratory:['floor-cool','#a7bed9']};
const center=r=>[r.x+r.w/2,r.y+r.h/2];
function rect(ctx,x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function view(S){return {x:S.cam.x-95,y:S.cam.y-120,r:S.cam.x+1055,b:S.cam.y+665};}
function see(r,v){return r.x+r.w>v.x&&r.y+r.h>v.y&&r.x<v.r&&r.y<v.b;}
function sprite(ctx,n,x,y,h,alpha=1){const a=tex[n];if(!a)return;const w=h*a.naturalWidth/a.naturalHeight;ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(a,x-w*.5,y-h,w,h);ctx.restore();}
function textAt(ctx,s,x,y,col='#e4f7ed',size=13,align='center'){ctx.save();ctx.fillStyle=col;ctx.textAlign=align;ctx.font='750 '+size+'px system-ui,"Microsoft YaHei",sans-serif';ctx.fillText(s,x,y);ctx.restore();}
function lamp(ctx,x,y,r,col){const a=ctx.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col+'55');a.addColorStop(.35,col+'19');a.addColorStop(1,col+'00');rect(ctx,x-r,y-r,r*2,r*2,a);}
function shadow(ctx,x,y,w,h){ctx.fillStyle='#070c10a0';ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();}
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
  m.amt+=((m.open?0:1)-m.amt)*.19;
  const vertical=d.axis==='x',u=vertical?d.h:d.w,n=vertical?d.w:d.h;
  ctx.save();ctx.translate(d.x+d.w/2,d.y+d.h/2);if(vertical)ctx.rotate(Math.PI/2);
  const im=tex.gate;ctx.drawImage(im,0,408,512,100,-u/2,-n/2,u,n);
  const cap=16;ctx.drawImage(tex.wall,0,0,120,250,-u/2-cap,-n/2-12,cap+5,n+24);ctx.drawImage(tex.wall,360,0,120,250,u/2-4,-n/2-12,cap+5,n+24);
  if(m.amt>.026){const panel=(u/2)*m.amt;ctx.drawImage(im,0,0,248,512,-u/2,-n/2-8,panel,n+16);ctx.drawImage(im,262,0,250,512,u/2-panel,-n/2-8,panel,n+16);}
  sprite(ctx,'lamp',-u/2-9,9,22);sprite(ctx,'lamp',u/2+9,9,22);lamp(ctx,-u/2-3,0,36,m.open?'#86e7bb':'#ff794e');lamp(ctx,u/2+3,0,36,m.open?'#86e7bb':'#ff794e');ctx.restore();
 }
}
function drawItem(ctx,it,x,y,size,opacity=1){try{drawIco(it,x,y,size,0,null,opacity);}catch{sprite(ctx,'crate',x,y+5,size,.85);}}
function paint(ctx,S,labels){
 const v=view(S),world=worldCache(S.map);
 for(const r of S.map.floorRects){
  if(!see(r,v))continue;const n=theme[r.theme]?.[0]??'floor';rect(ctx,r.x,r.y,r.w,r.h,floorPattern(ctx,n));
  if(r.theme){const [x,y]=center(r),col=theme[r.theme][1];ctx.save();ctx.beginPath();ctx.rect(r.x,r.y,r.w,r.h);ctx.clip();
   lamp(ctx,x-r.w*.23,y-r.h*.18,Math.min(r.w,r.h)*.65,col);
   lamp(ctx,x+r.w*.28,y+r.h*.19,Math.min(r.w,r.h)*.48,col);
   ctx.restore();
  }
 }
 for(const o of world){if(o.y<v.y||o.y>v.b||o.x<v.x||o.x>v.r)continue;if(o.side!=='south')wallFace(ctx,o);}
 gates(ctx,S,v);
 for(const r of S.map.rooms){
  if(!see(r,v))continue;
  const [x,y]=center(r),name=labels[r.id];textAt(ctx,name,x,r.y+29,'#bdd7ce',15);
  if(r.id==='shop'){const market=S.props.find(p=>p.room===r.id&&p.kind==='counter');
   if(market){lamp(ctx,market.x,market.y-26,145,'#efba83');if(S.shopItems)S.shopItems.forEach((it,i)=>{
    const x=market.x+(i===0?-95:95),y=market.y+72;
    sprite(ctx,'crate',x,y+9,48,it.sold?.44:.92);if(!it.sold){if(tex.aid&&tex.cell)sprite(ctx,it.k==='heal'?'aid':'cell',x,y-15,34);else drawItem(ctx,it.k==='heal'?'apple':'spark',x,y-27,22);textAt(ctx,it.price+' CR',x,y+26,'#f1d19d',11);}
   });}}
  if(S.rooms[r.id].clear&&r.id!=='chest'&&r.id!=='boss')textAt(ctx,'已净化',x,r.y+50,'#90bd97',10);
 }
 for(const d of S.drops){if(d.x<v.x||d.x>v.r||d.y<v.y||d.y>v.b)continue;const dy=Math.sin(G.frame*.11+d.x*.05)*4;shadow(ctx,d.x,d.y+1,12,4);lamp(ctx,d.x,d.y,27,'#ffcd75');drawItem(ctx,'coin',d.x,d.y-10+dy,16);}
}
function depth(ctx,S,ents){
 const v=view(S);
 for(const o of S.props){
  if(o.x<v.x||o.x>v.r||o.y<v.y||o.y>v.b||o.broken)continue;
  if(o.kind==='portal'&&!S.rooms.boss.clear)continue;
  const n={crate:'crate',column:'reactor',tank:'filtration',console:'pipes',counter:'kiosk',chest:'chest',portal:'portal'}[o.kind],h={crate:72,column:94,tank:114,console:80,counter:125,chest:80,portal:118}[o.kind];
  if(o.kind==='counter')ents.push({y:o.y-8,d:()=>sprite(ctx,'merchant',o.x+70,o.y-23,96)});
  ents.push({y:o.y,d:()=>{
   shadow(ctx,o.x,o.y+1,Math.min(h*.55,o.r+12),10);
   if(o.kind==='tank'||o.kind==='portal')lamp(ctx,o.x,o.y-28,94,o.kind==='portal'?'#7bf1de':'#91e6c7');
   sprite(ctx,tex[n]?n:o.kind==='portal'?'reactor':o.kind==='console'||o.kind==='tank'?'reactor':n,o.x,o.y+1,h,S.rooms[o.room].clear&&o.kind==='chest'?.68:1);
   if(o.kind==='portal')textAt(ctx,'升降梯',o.x,o.y-116,'#c1f5e7',14);
  }});
 }
 for(const wall of worldCache(S.map))if(wall.side==='south'&&wall.x>=v.x&&wall.x<=v.r&&wall.y>=v.y&&wall.y<=v.b)ents.push({y:wall.y+9,d:()=>{ctx.save();ctx.globalAlpha=.92;wallFace(ctx,wall);ctx.restore();}});
}
function mini(ctx,S){
 const x=786,y=21,w=157,h=110,mx=8,my=8,k=Math.min((w-2*mx)/S.map.w,(h-2*my)/S.map.h),ox=x+mx+(w-2*mx-S.map.w*k)/2,oy=y+my;
 rect(ctx,x,y,w,h,'#101b22ec');
 ctx.strokeStyle='#688e832f';ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);
 function tile(r,color){rect(ctx,ox+r.x*k,oy+r.y*k,r.w*k,r.h*k,color);}
 for(const c of S.map.corridors){const a=S.rooms[c.a].visited,b=S.rooms[c.b].visited;if(a&&b)c.rects.forEach(r=>tile(r,'#547266'));else if(a||b){const id=a?c.a:c.b;const d=c.doors.find(d=>d.room===id);if(d)tile(d,'#728876');}}
 for(const r of S.map.rooms){const status=S.rooms[r.id];if(!status.visited)continue;tile(r,status.clear?'#83a571':'#586f6b');if(['shop','chest','elite','boss','exit'].includes(r.type)){const [cx,cy]=center(r);textAt(ctx,{shop:'$',chest:'◆',elite:'!',boss:'✦',exit:'⇧'}[r.type],ox+cx*k,oy+cy*k+3,'#e4dac1',9);}}
 const p=G.players[0];ctx.fillStyle='#f7dea0';ctx.beginPath();ctx.arc(ox+p.x*k,oy+p.y*k,3.1,0,Math.PI*2);ctx.fill();
}
function hud(ctx,S,labels,p){
 rect(ctx,15,15,237,91,'#101b22ed');ctx.strokeStyle='#688e8366';ctx.strokeRect(15,15,237,91);
 textAt(ctx,classOf(p).name,26,35,'#ecf7f1',14,'left');textAt(ctx,RUN.cr+' CR',239,35,'#ffdd9a',13,'right');
 bar(25,46,212,15,p.hp/p.maxHp,'#934745','#f08d78','HP '+hpText(p.hp));drawHealthShield(p,25,40,212);meterBar(p,25,72,212,10);textAt(ctx,'能量 '+Math.floor(p.meter)+' / '+MAXM,25,96,'#bce8dc',11,'left');
 mini(ctx,S);textAt(ctx,'地下净化站 · 1-'+S.floor,938,147,'#e3f6eb',13,'right');
 if(G.boss&&!G.boss.dead){textAt(ctx,'污染核心',480,39,'#ffd1ac',15);bar(360,47,240,12,G.boss.hp/G.boss.maxHp,'#823b4c','#ff9275','');}
 if(S.until>G.frame){rect(ctx,306,432,348,27,'#0d1922dc');textAt(ctx,S.msg,480,450,'#e9efc5',13);}
 if(S.prompt){rect(ctx,307,462,346,25,'#132932ee');textAt(ctx,'X / 交互 · '+S.prompt.name,480,479,'#fae6b8',12);}
 if(!matchMedia('(pointer:coarse)').matches&&!S.prompt)textAt(ctx,'WASD 移动 · J/K 普攻重击 · L 冲刺 · X 交互',480,478,'#b6cfc9',11);
}
window.DungeonScene=Object.freeze({ready,paint,depth,hud});
})();
