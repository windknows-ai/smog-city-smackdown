/* Modular materials for the HQ preview. Everything is anchored in world coordinates. */
(function(root){
 'use strict';
 const colors={
  limestone:['#c2b5a0','#9f9380','#776b60'], 'brass-runway':['#627c79','#3c5359','#263c44'],
  porcelain:['#aec0b8','#899f99','#577576'], walnut:['#9a7251','#715443','#493c37'],
  felt:['#8e5d50','#6a4440','#433135'], 'gridded-steel':['#7e7d83','#5e6168','#3c414e'],
  rubber:['#555d71','#414a5c','#303949']
 };
 const anchor=(r)=>({x:Math.min(...r.map(o=>o.x)),y:Math.min(...r.map(o=>o.y)),w:Math.max(...r.map(o=>o.x+o.w))-Math.min(...r.map(o=>o.x)),h:Math.max(...r.map(o=>o.y+o.h))-Math.min(...r.map(o=>o.y))});
 function materialAt(model,x,y){
  return model.zones.findLast(z=>z.rects.some(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h))?.material;
 }
 function path(c,r){c.beginPath();for(const o of r)c.rect(o.x,o.y,o.w,o.h);}
 function line(c,x,y,xx,yy,color,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=w;c.stroke();}
 function grid(c,b,dx,dy,offset=false){
  for(let row=0,y=b.y;y<=b.y+b.h;y+=dy,row++){
   line(c,b.x,y,b.x+b.w,y,'rgba(28,26,30,.31)');
   line(c,b.x,y+1,b.x+b.w,y+1,'rgba(248,241,220,.14)');
   for(let x=b.x+(offset&&row%2?dx/2:0);x<b.x+b.w;x+=dx)line(c,x,y,x,y+dy,'rgba(28,26,30,.24)');
  }
 }
 function finish(c,zone){
  const b=anchor(zone.rects),[a,mid,dark]=colors[zone.material],g=c.createLinearGradient(b.x,b.y,b.x+b.w,b.y+b.h);
  g.addColorStop(0,a);g.addColorStop(.45,mid);g.addColorStop(1,dark);
  c.save();path(c,zone.rects);c.clip();c.fillStyle=g;c.fillRect(b.x,b.y,b.w,b.h);
  if(zone.material==='walnut'){
   grid(c,b,143,12,true);
   for(let i=0;i<180;i++){let x=b.x+(i*73.7)%b.w,y=b.y+(i*41.9)%b.h;line(c,x,y,x+12+(i%6)*5,y,'rgba(231,187,138,.13)');}
  }else if(zone.material==='brass-runway'){
   grid(c,b,89,42,true);
   for(const x of [657,669,811,823]){
    line(c,x,81,x,360,'#302923',5);line(c,x,81,x,360,'#aa8f62',2);line(c,x+1,81,x+1,360,'#d4b781');
   }
   for(let y=199;y<354;y+=32){line(c,672,y,808,y,'#334c50',2);}
  }else if(zone.material==='felt'){
   c.strokeStyle='#bb9479';c.lineWidth=2;c.strokeRect(b.x+10,b.y+10,b.w-20,b.h-20);
   c.strokeStyle='#9e7762';c.strokeRect(b.x+16,b.y+16,b.w-32,b.h-32);
  }else {
   grid(c,b,zone.material==='porcelain'?34:zone.material==='gridded-steel'?51:105,zone.material==='porcelain'?33:zone.material==='rubber'?51:53,zone.material==='limestone');
   if(zone.material==='gridded-steel'){for(let x=b.x+9;x<b.x+b.w;x+=20)line(c,x,b.y+14,x+9,b.y+14,'#d09c5d',4);}
   if(zone.material==='rubber'){
    for(let y=b.y+24;y<b.y+b.h;y+=51){for(let x=b.x+19;x<b.x+b.w;x+=105){line(c,x,y,x+38,y,'rgba(169,183,206,.16)',2);}}
   }
  }
  if(zone.id==='archives'){
   // Recessed display bays along the existing shared wall. The walnut cap belongs to that wall.
   for(const x of [163,333]){
    const s=c.createLinearGradient(x,425,x,470);s.addColorStop(0,'#303034');s.addColorStop(1,'#59463e');
    c.fillStyle='#45352e';c.fillRect(x-4,426,158,46);c.fillStyle=s;c.fillRect(x,429,150,35);
    c.strokeStyle='#9e815d';c.lineWidth=2;c.strokeRect(x,429,150,35);
    for(let k=0;k<3;k++)line(c,x+13,438+k*7,x+137,438+k*7,'rgba(187,155,109,.23)');
   }
  }
  if(zone.id==='gallery'){
   // Recessed bronze display plinths, independent of the relic chest trigger.
   for(const [x,y,w,h] of [[230,646,100,59],[385,646,84,54]]){
    c.fillStyle='#4d3938';c.fillRect(x-3,y-3,w+6,h+8);
    c.fillStyle='#775e48';c.fillRect(x,y,w,h);
    c.strokeStyle='#be9b62';c.lineWidth=2;c.strokeRect(x+3,y+3,w-6,h-6);
    c.strokeStyle='#a38257';c.lineWidth=1;c.strokeRect(x+8,y+8,w-16,h-16);
   }
  }
  if(zone.id==='reception'){
   // Brass threshold set into the stepped service bay, contrasting with the public limestone.
   const x=611,y=685,w=261,h=110;
   c.fillStyle='#595145';c.fillRect(x,y,w,h);
   c.fillStyle='#766757';c.fillRect(x+4,y+4,w-8,h-8);
   c.strokeStyle='#bd966c';c.lineWidth=2;c.strokeRect(x+6,y+6,w-12,h-12);
   line(c,x,y+14,x+w,y+14,'rgba(238,207,158,.28)');
  }
  if(zone.id==='arena'){
   // Inset gate apron with front lip and legible approach corridor.
   const x=1155,y=193,w=210,h=96;
   const apron=c.createLinearGradient(x,y,x,y+h);apron.addColorStop(0,'#6c5a4f');apron.addColorStop(1,'#4e443f');
   c.fillStyle='#3b3331';c.fillRect(x-3,y+5,w+6,h+3);c.fillStyle=apron;c.fillRect(x,y,w,h);
   c.strokeStyle='#ba955d';c.lineWidth=2;c.strokeRect(x+3,y+3,w-6,h-6);
   for(let a=x+12;a<x+w-8;a+=15)line(c,a,y+h-7,a+7,y+h-15,'#c5995d',2);
   for(const a of [1195,1325]){line(c,a,y+h+7,a,y+h+54,'#c79355',1);}
  }
  if(zone.id==='training'){
   const x=1105,y=456,w=218,h=163;
   c.fillStyle='#283847';c.fillRect(x-3,y-3,w+6,h+6);c.fillStyle='#465c6d';c.fillRect(x,y,w,h);
   c.strokeStyle='#7e989b';c.lineWidth=2;c.strokeRect(x+5,y+5,w-10,h-10);
   c.strokeStyle='#70858e';c.lineWidth=1;c.strokeRect(x+10,y+10,w-20,h-20);
   for(let a=1;a<4;a++)line(c,x+12,y+a*h/4,x+w-12,y+a*h/4,'rgba(164,192,190,.20)');
   for(const a of [x+23,x+w-23])for(let m=16;m<h-13;m+=10)line(c,a,y+m,a+(a<x+w/2?5:-5),y+m,'#93aba8');
  }
  if(zone.id==='laboratory'){
   // Recessed research bay, tiled safety threshold, and brass strip around the chamber.
   c.fillStyle='rgba(31,62,58,.32)';c.fillRect(183,147,338,46);
   c.fillStyle='rgba(213,218,181,.23)';c.fillRect(190,189,325,3);
   c.strokeStyle='#7b8e7c';c.lineWidth=2;c.strokeRect(265,199,147,91);
   for(let x=478;x<545;x+=10)line(c,x,313,x+6,306,'#c1ad75',2);
   line(c,475,316,545,316,'#718a7e');
   line(c,460,194,460,225,'#486e62',6);
   line(c,460,194,460,225,'#998863',3);
  }
  if(zone.id==='command'){
   c.strokeStyle='#736455';c.lineWidth=6;c.beginPath();c.ellipse(744,449,187,124,0,0,Math.PI*2);c.stroke();
   c.strokeStyle='#c1aa83';c.lineWidth=2;c.beginPath();c.ellipse(744,449,184,121,0,0,Math.PI*2);c.stroke();
   c.strokeStyle='#b9a386';c.beginPath();c.ellipse(744,449,172,109,0,0,Math.PI*2);c.stroke();
   for(let x=651;x<=827;x+=176){line(c,x,295,x,338,'#776a59',3);line(c,x,295,x,338,'#e3c6a1',1);}
  }
  for(let i=0;i<1150;i++){
   const x=b.x+(i*71.73)%b.w,y=b.y+(i*44.19)%b.h;
   c.fillStyle=i%2?'rgba(255,239,212,.06)':'rgba(16,18,24,.075)';c.fillRect(x,y,i%5+1,1);
  }
  c.restore();
 }
 function edges(rects){
  const xs=[...new Set(rects.flatMap(r=>[r.x,r.x+r.w]))].sort((a,b)=>a-b);
  const ys=[...new Set(rects.flatMap(r=>[r.y,r.y+r.h]))].sort((a,b)=>a-b);
  const inside=(x,y)=>rects.some(r=>x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h);
  const out=[];
  for(const y of ys)for(let i=0;i<xs.length-1;i++){
   const a=xs[i],b=xs[i+1],x=(a+b)/2,above=inside(x,y-.5),below=inside(x,y+.5);
   if(above===below)continue;
   const kind=below?'north':'south',prev=out.at(-1);
   if(prev?.kind===kind&&prev.y===y&&prev.x+prev.w===a)prev.w=b-prev.x;else out.push({kind,x:a,y,w:b-a});
  }
  for(const x of xs)for(let i=0;i<ys.length-1;i++){
   const a=ys[i],b=ys[i+1],y=(a+b)/2,l=inside(x-.5,y),r=inside(x+.5,y);
   if(l===r)continue;
   const kind=r?'west':'east',prev=out.at(-1);
   if(prev?.kind===kind&&prev.x===x&&prev.y+prev.h===a)prev.h=b-prev.y;else out.push({kind,x,y:a,h:b-a});
  }
  return out;
 }
 function groundShadows(c,objects){
  for(const o of objects){
   c.save();c.translate(o.x+o.r*.15,o.y+o.r*.18);c.scale(Math.max(1,o.r*1.12),Math.max(1,o.r*.48));
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,'rgba(17,20,21,.46)');g.addColorStop(.68,'rgba(17,20,21,.25)');g.addColorStop(1,'rgba(17,20,21,0)');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
 }
 function surface(model){
  const art=document.createElement('canvas');art.width=model.floor.w;art.height=model.floor.h;const c=art.getContext('2d');
  c.save();c.translate(0,12);path(c,model.floor.floorRects);c.fillStyle='#272724';c.fill();c.restore();
  for(const z of model.zones)finish(c,z);
  c.save();path(c,model.floor.floorRects);c.clip();
  const spill=(x,y,r,tint)=>{
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,tint);g.addColorStop(1,'rgba(255,248,222,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  };
  spill(464,314,410,'rgba(255,234,191,.12)');
  spill(835,530,305,'rgba(255,213,171,.08)');
  for(const edge of edges(model.floor.floorRects).filter(e=>e.kind==='north')){
   const g=c.createLinearGradient(edge.x,edge.y,edge.x,edge.y+28);
   g.addColorStop(0,'rgba(24,25,31,.26)');g.addColorStop(1,'rgba(24,25,31,0)');
   c.fillStyle=g;c.fillRect(edge.x,edge.y,edge.w,28);
  }
  c.restore();
  return art;
 }
 function face(c,x,y,w,h,trim){
  const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#bbb4a4');g.addColorStop(.24,'#817f79');g.addColorStop(1,'#4b5052');
  c.fillStyle='#25282e';c.fillRect(x,y+4,w,h+2);
  c.fillStyle=g;c.fillRect(x,y,w,h);
  c.fillStyle='#4a4c4c';c.fillRect(x,y+h-4,w,4);
  c.fillStyle='#bdb299';c.fillRect(x,y+1,w,3);
  c.fillStyle=trim;c.fillRect(x,y+6,w,2);
  for(let a=x+38;a<x+w;a+=68){line(c,a,y+9,a,y+h-4,'rgba(38,40,44,.47)');line(c,a+1,y+9,a+1,y+h-4,'rgba(237,224,199,.19)');}
 }
 function boundaryBack(c,es){
  for(const o of es){
   if(o.kind==='north')face(c,o.x,o.y-26,o.w,26,'#d3ad71');
   else if(o.kind==='east'||o.kind==='west'){
    const x=o.kind==='east'?o.x:o.x-7;
    c.fillStyle='#585650';c.fillRect(x,o.y,7,o.h);
    line(c,o.x,o.y,o.x,o.y+o.h,'#b8a994',2);
   }
  }
 }
 function occluders(model){
  return model.walls.map(d=>({wall:d,y:d.y+d.h}));
 }
 function divider(c,d){
  if(d.w>d.h)face(c,d.x,d.y-21,d.w,d.h+21,'#b59b78');
  else {
   const top=d.y-25;
   c.fillStyle='#33383b';c.fillRect(d.x,top,d.w,d.h+25);
   c.fillStyle='#a19a89';c.fillRect(d.x+2,top,d.w-5,d.h+23);
   line(c,d.x+4,top,d.x+4,d.y+d.h,'#d9c6aa');
  }
 }
 function frontEdge(c,o){face(c,o.x,o.y-2,o.w,14,'#8e8067');}
 root.HqFinishes=Object.freeze({edges,surface,materialAt,groundShadows,boundaryBack,occluders,divider,frontEdge});
})(window);
