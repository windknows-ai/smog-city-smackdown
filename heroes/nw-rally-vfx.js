'use strict';
// Authored transparent art for the isolated new kits. Combat never reads this renderer.
const RALLY_ART=(()=>{
 const data={
  lindan:{key:'lin',angle:2.64,clip:{shuttle:[100,35,312,258],trail:[3,20,454,286],impact:[53,18,406,275],plaque:[2,81,449,167]}},
  leechongwei:{key:'lee',angle:.32,clip:{shuttle:[54,25,321,255],trail:[3,71,446,203],impact:[39,12,421,271],plaque:[2,54,438,185]}}
 };
 if(CANDIDATE_RALLY.active)for(const d of Object.values(data)){
  d.art={};
  for(const k of ['shuttle','trail','impact','plaque']){
   const im=new Image();im.decoding='async';im.src='fx/nw-rally-'+d.key+'-'+k+'.webp';d.art[k]=im;
  }
 }
 const sat=v=>Math.min(1,Math.max(0,v));
 const ease=v=>{const q=sat(v);return q*q*(3-2*q);};
 function paint(role,key,x,y,maxW,maxH,alpha=1,angle=0,flip=1){
  const d=data[role],im=d?.art?.[key];
  if(!im?.naturalWidth||alpha<=0)return false;
  const [sx,sy,sw,sh]=d.clip[key],s=Math.min(maxW/sw,maxH/sh),w=sw*s,h=sh*s;
  ctx.save();ctx.globalAlpha*=sat(alpha);ctx.translate(x,y);ctx.rotate(angle);ctx.scale(flip,1);
  ctx.drawImage(im,sx,sy,sw,sh,-w/2,-h/2,w,h);ctx.restore();return true;
 }
 function world(o){
  const p=o.by,role=p?.cls;
  if(!data[role])return;
  const u=sat(o.t/Math.max(1,o.life)),fade=1-ease((u-.67)/.31);
  if(o.r===9){
   const grow=ease(u/.4);
   paint(role,'impact',o.x,o.y-(o.z||0)-23,56+36*grow,38+22*grow,.95*fade);
   return;
  }
  if(o.r===2){
   paint(role,'shuttle',o.x,o.y-44+5*Math.sin(o.t*.21),34,33,.81*fade,role==='lindan'?.55:-.5);
   return;
  }
  if(o.r===3){
   paint(role,'shuttle',o.x,o.y-50,33,31,.8*fade,role==='lindan'?.8:-.5);
   return;
  }
  if(o.r===5){
   // Pure support start stays in the normal arena, separate from timing/HP logic.
   if(o.t<21)paint(role,'trail',p.x+(p.face||1)*31,p.y-(p.z||0)-54,57,47,Math.sin(Math.PI*o.t/22)*.76,0,p.face||1);
   return;
  }
  if(o.r===8){
   const flight=sat(o.t/54);
   paint(role,'shuttle',o.x+(o.a-o.x)*flight,o.y-70-96*Math.sin(Math.PI*flight),38,37,.95,role==='lindan'?.55:-.5);
   return;
  }
  const contact=role==='leechongwei'&&o.py>0?o.py:o.r===7?21:o.r===6?13:o.r===4?(role==='lindan'?14:11):o.r===1?(role==='lindan'?18:Math.min(18,o.life-10)):Math.max(3,o.life-10);
  const t=sat(o.t/contact);
  if(o.t>=contact)return;
  if(role==='lindan'&&o.r===1&&o.px&&o.py)vfxRangeOval(o.a,o.b,o.px,o.py,'#ffb468',.58);
  const dx=o.a-o.x,dy=o.b-o.y,arch=o.r===7?112:o.r===4?86:o.r===1?61:o.r===6?62:36;
  const fromY=o.y-(p.z||0)-55;
  const x=o.x+dx*t,y=(fromY+(o.b-13-fromY)*t)-arch*Math.sin(Math.PI*t);
  const v=dy+42-arch*Math.PI*Math.cos(Math.PI*t);
  const dir=Math.atan2(v,dx||1);
  if(t>.2){
   const a=.76*sat((t-.2)/.35)*fade;
   paint(role,'trail',x-Math.cos(dir)*18,y-Math.sin(dir)*18,o.r===7?115:o.r===4?87:60,o.r===7?65:50,a,0,dx<0?-1:1);
  }else paint(role,'shuttle',x,y,o.r===7?46:34,o.r===7?44:31,.97*fade,dir-data[role].angle);
 }
 function cue(p,c){
  if(!p||!c)return;
  const role=p.cls, t=sat(c.progress), d=p.face||1, y=p.y-(p.z||0);
  const ultimate=c.slot==='ult', x=p.x+d*(23+t*(ultimate?87:28));
  const posY=y-83-(ultimate?83:24)*Math.sin(t*Math.PI);
  if(t<.72)paint(role,'shuttle',x,posY,ultimate?52:34,ultimate?48:32,Math.sin(Math.PI*t/.82),d>0?(role==='lindan'?-1.8:.2):.2);
  else paint(role,'trail',x,posY+9,ultimate?150:69,ultimate?73:42,Math.max(0,(1-t)*3.2),0,d);
 }
 function plaque(role,word,t,ult,training){
  if(!data[role]||!word)return false;
  const move=ease(t/.23),remain=1-ease((t-.73)/.27);
  const x=141+22*move,y=training?136:121,w=ult?236:206;
  if(!paint(role,'plaque',x,y,w,ult?74:65,move*remain))return false;
  ctx.save();ctx.globalAlpha*=move*remain;
  txt(word,x,y+1,ult?19:16,900,'#fff3d6','center');
  ctx.restore();
  return true;
 }
 function title(cue){
  if(!CANDIDATE_RALLY.active)return false;
  if(cue){
   const p=G.players.find(p=>p.uid===cue.uid&&p.idx===cue.player);
   if(!data[p?.cls])return false;
   const ult=cue.slot==='ult',C=classOf(p);
   plaque(p.cls,L(ult?C.ult:C.sk[3]?.[1]),cue.progress,ult,!!G.training);
   return true;
  }
  // Lee has no global I cue. Show only the small plaque from the replicated
  // authored startup effect; in PvE this remains a local presentation too.
  const o=G.hk?.find(o=>o.kind==='nw-rally-shuttle'&&o.r===5&&o.t<33&&o.by?.cls==='leechongwei');
  if(o)plaque(o.by.cls,L(classOf(o.by).ult),o.t/33,true,!!G.training);
  return false;
 }
 return {world,cue,title};
})();
