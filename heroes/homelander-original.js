const NW_HOMELANDER=(()=>{
'use strict';
const active=location.port==='53967'&&['127.0.0.1','localhost'].includes(location.hostname)&&['private-sixteen','private-eighteen','private-twenty','private-twenty-one','private-twenty-three-mechanics'].includes(new URLSearchParams(location.search).get('newKits'));
const own=p=>active&&p?.cls==='homelander';
let registerFx=()=>{};
if(!active)return {active,own,registerFx};
const id='homelander';
const rows=[
 ['hlDive','Change Altitude','\u4f4e\u7a7a\u6362\u7ebf',8,0,'MOVE','Choose a landing lane. A dive raises the beam line during flight, then hits only around the chosen touchdown.'],
 ['hlTap','Heat Tap','\u70ed\u89c6\u70b9\u5c04',10,0,'DAMAGE','A short, narrow heat burst. Can link from a light attack recovery.'],
 ['hlGuard','Steel Body','\u94a2\u94c1\u8eab\u8eaf',6,0,'SHIELD','A close shock and brief 25% incoming damage reduction.'],
 ['hlVent','Thermal Vent','\u8fc7\u70ed\u6cc4\u538b',16,50,'DAMAGE','Vent through a narrow lane after a local cue. Sustained exposure widens it; a defender can physically leave the lane.']];
const ult=['Live from Above','\u9ad8\u7a7a\u76f4\u64ad','Hold I for up to 2.5s. Steer slowly with Up/Down. Release to stop. In PvP only enemies in the opening lane are locked and eligible; circumnavigate the beam from outside.'];
const roster=[{id,name:'HOMELANDER',zh:'\u7956\u56fd\u4eba',title:'The Overexposed Idol',col:'#ef476f',hp:100,style:'fist',el:'smog',roleIndex:1,arch:'mage',dmg:1,armor:1,field:'Smog City Arena',bio:'A fictional showman whose single lane becomes more dangerous the longer he holds it.'}];
function install(){
 const art={};for(const k of ['q','e','r','f','i','air','beam','vent','shock','guard','focus','plaque','hit']){const im=new Image();im.decoding='async';im.src='homelander-art/'+k+'.webp';art[k]=im;}
 const poses=['q','e','r','f','i'];
 const sigmoid=(t,n)=>clamp(t/n,0,1);
 const pvp=()=>G.pvp?.st==='fight';
 const frame=()=>G.frame;
 const targets=p=>pvp()?G.players.filter(q=>q!==p&&live(q)&&!q.netGone&&!sameSide(p,q)):G.enemies.filter(live);
 const physical=(p,x,y,h,dir,angle,len,width)=>({x,y,h,dir,angle,len,width});
 const steer=p=>+!!p.inp.held.down-+!!p.inp.held.up;
 const facing=p=>(+!!p.inp.held.right-+!!p.inp.held.left)||p.face;
 const line=(p,len,width,d=facing(p),a=steer(p)*.25,h=p.z||0)=>physical(p,p.x+d*11,p.y,h,d,a,len,width);
 function pointIn(q,a){const X=((q.x-a.x)*a.dir),Y=(q.y-a.y)*1.55,A=a.angle;
  const depth=X*Math.cos(A)+Y*Math.sin(A),cross=-X*Math.sin(A)+Y*Math.cos(A);
  return depth>=0&&depth<=a.len&&Math.abs(cross)<=a.width&&Math.abs((q.z||0)-a.h)<=27;
 }
 const paintable=k=>art[k]?.complete&&art[k].naturalWidth>0;
 function paint(k,x,y,w,h,alpha=1,dir=1,rot=0){
  if(!paintable(k)||alpha<=0)return false;const i=art[k],s=Math.min(w/i.width,h/i.height);
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(dir,1);ctx.globalAlpha*=alpha;
  ctx.drawImage(i,-i.width*s/2,-i.height*s/2,i.width*s,i.height*s);ctx.restore();return true;
 }
 const effect=(p,r,x,y,l,data={})=>hkFx({kind:'hl-art',by:p,r,x,y,life:l,pvpRound:G.pvp?.round,...data});
 function stripe(p,r,a,life){const x=a.x+Math.cos(a.angle)*a.len*a.dir,y=a.y+Math.sin(a.angle)*a.len/1.55;
  return effect(p,r,a.x,a.y,life,{px:x,py:y,z:a.h,b:a.width,a:a.dir});
 }
 function panel(name,t,major){
  if(!paintable('plaque'))return false;const u=sigmoid(t,0.13),d=1-sigmoid(t-.82,.18),w=major?191:163,y=G.players.length>2?144:94;
  ctx.save();ctx.globalAlpha*=u*d;ctx.translate(16+w/2+(1-u)*17,y);
  paint('plaque',0,0,w,55,1);ctx.font='900 '+(major?19:16)+'px Segoe UI, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#fff1cf';ctx.strokeStyle='#271c3d';ctx.lineWidth=2;ctx.strokeText(name,0,0,w*.72);ctx.fillText(name,0,0,w*.72);ctx.restore();return true;
 }
 registerFx=()=>hkKind('hl-art',o=>{
  const p=o.by;if(!p)return;
  const alpha=Math.min(1,(o.life-o.t)/5, (o.t+2)/5);
  if(o.r<=2||o.r===10){
    const w=Math.hypot(o.px-o.x,o.py-o.y),angle=Math.atan2(o.py-o.y,o.px-o.x);
    if(o.r===0){ctx.save();ctx.globalAlpha*=alpha*.6;ctx.strokeStyle='#e99378';ctx.setLineDash([5,7]);ctx.beginPath();
      const ux=-Math.sin(angle)*o.b*.63,uy=Math.cos(angle)*o.b*.63;
      for(const side of [-1,1]){ctx.moveTo(o.x+ux*side,o.y+uy*side);ctx.lineTo(o.px+ux*side,o.py+uy*side);}ctx.stroke();ctx.restore();return;}
    const h=o.r===1?108:o.r===10?115:110;
    const k=o.r===2?'vent':'beam',im=art[k];if(!paintable(k)||w<2)return;
    const y=(o.y+o.py)/2-(o.z||0)-h,th=o.r===1?17:o.r===10?31:Math.max(24,o.b*1.4);
    ctx.save();ctx.translate((o.x+o.px)/2,y);ctx.rotate(angle);ctx.globalAlpha*=alpha;
    ctx.drawImage(im,-w/2,-th/2,w,th);
    if(o.r===10&&paintable('vent')){ctx.globalAlpha*=.30+.11*Math.sin(o.t*1.5);ctx.drawImage(art.vent,-w/2,-20,w,40);}
    ctx.restore();
  }else if(o.r===3)paint('air',o.x,o.y-17,106,53,alpha,o.a);
  else if(o.r===4)paint('shock',o.x,o.y-22,116,50,alpha,o.a);
  else if(o.r===5)paint('guard',p.x-p.face*33,p.y-(p.z||0)-58,56,79,alpha,p.face);
  else if(o.r===6)panel(L(ult[0]),o.t/o.life,true);
  else if(o.r===7)paint('hit',o.x,o.y-(o.z||0)-45,54,54,alpha,o.a);
  else if(o.r===8)paint('focus',p.x+p.face*14,p.y-(p.z||0)-111,39,25,alpha,p.face);
 },true);
 const pose=(p,k,t)=>{for(const o of G.hk||[])if(o.kind==='hl-art'&&o.r===9&&o.by===p)o.dead=true;return effect(p,9,p.x,p.y,t,{a:poses.indexOf(k)});};
 const poseKey=p=>{if(['hurt','held','down'].includes(p.state))return null;
  const c=pvpCinematicView();if(c?.slot==='beam'&&c.uid===p.uid&&c.player===p.idx)return 'f';
  return poses[(G.hk?.findLast(o=>o.kind==='hl-art'&&o.by===p&&o.r===9&&!o.dead))?.a];
 };
 function strike(p,q,damage,slot,proof,kb=0,limit){
  if(pvp()&&!pvpHittable(q,!!proof))return false;
  const hp=q.hp,b=q.barrier||0,d=q.x>=p.x?1:-1;
  hkHit(p,q,{dmg:damage/(G.pvp?.6:1),stun:slot==='I'?0:7,hs:1,kb,chip:slot==='I',shake:slot==='I'?0:1,ult:slot==='I',noMeter:slot==='I',el:elOf(p),hlChannelLimit:limit,authoredContact:proof},d);
  if(slot==='I'&&proof)AUTHORS_COMBAT.remember(p,q,proof);
  if(q.hp<hp||(q.barrier||0)<b){effect(p,7,q.x,q.y,10,{a:d,z:q.z||0});return true;}return false;
 }
 function exposure(p,q,lane){
  const h=p.hl;
  if(h.last===q&&frame()-h.seen<=63&&Math.abs(lane.y-h.lane)<24&&lane.dir===h.dir)h.heat=Math.min(90,h.heat+19);
  else h.heat=Math.max(14,h.heat*.25);
  h.last=q;h.lane=lane.y;h.dir=lane.dir;h.seen=frame();
 }
 function finish(p){const u=p.hl.u;if(u?.pose)u.pose.dead=true;if(u?.pre)u.pre.dead=true;for(const o of G.hk||[])if(o.by===p&&o.kind==='hl-art'&&(o.r===6||o.r===8))o.dead=true;p.hl.u=null;AUTHORS_COMBAT.close(p);
  if(p.state==='ult'){p.state='idle';p.t=0;p.vx=p.vy=p.vz=0;} }
 HK.hlDive={at:2,dur:27,fn:p=>{
  const d=facing(p),s=steer(p),x=p.x,y=p.y,z=p.z||0;
  p.face=d;p.hl.dive={x,y,z,ex:clamp(x+112*d,34,W-34),ey:clamp(y+52*s,GT,GB),d};pose(p,'q',24);
 },tick:(p,t)=>{
  const v=p.hl.dive;if(!v||t<3||t>19)return;
  const a=(t-3)/16;p.x=lerp(v.x,v.ex,a);p.y=lerp(v.y,v.ey,a);p.z=lerp(v.z,0,a)+52*Math.sin(Math.PI*a);p.vz=0;
  if(t===19){p.z=0; effect(p,3,p.x,p.y,21,{a:v.d});for(const q of targets(p))if(Math.hypot(q.x-p.x,(q.y-p.y)*1.6)<=59&&(q.z||0)<25)strike(p,q,G.pvp?7:8,'Q',null,3);}
 }};
 HK.hlTap={at:3,dur:14,fn:p=>{
  const a=line(p,245,13);p.face=a.dir;pose(p,'e',12);stripe(p,1,a,12);
  for(const q of targets(p))if(pointIn(q,a)&&strike(p,q,G.pvp?8.5:10,'E'))exposure(p,q,a);
 }};
 HK.hlGuard={at:4,dur:19,fn:p=>{
  p.hlGuard=frame()+60;pose(p,'r',15);effect(p,5,p.x,p.y,60,{a:p.face});effect(p,4,p.x,p.y,18,{a:p.face});
  for(const q of targets(p))if((q.z||0)<28&&Math.hypot(q.x-p.x,(q.y-p.y)*1.5)<=80)strike(p,q,G.pvp?10:6,'R',null,4);
 }};
 HK.hlVent={at:2,dur:29,fn:p=>{
  const a=line(p,280,p.hl.heat>=42?40:15);p.face=a.dir;p.hl.heat=0;
  p.hl.vent={a,source:SRC,proof:AUTHORS_COMBAT.issue(p,SRC,'beam','hlVent')};pose(p,'f',23);stripe(p,0,a,12);
 },tick:(p,t)=>{
  const v=p.hl.vent;if(t!==14||!v)return;p.hl.vent=null;stripe(p,2,v.a,15);
  for(const q of targets(p))if(pointIn(q,v.a))strike(p,q,G.pvp?14:16,'F',v.proof,4);
 }};
 const maxHold=150,windup=10;
 HULT[id]={ownTimeline:true,draw(){},tick(p){
  const t=p.t;let u=p.hl.u;
  if(!u&&t<=2){const a=line(p,365,17,facing(p),steer(p)*.26,p.z||0);p.face=a.dir;u=p.hl.u={a,started:false,held:!!p.inp.held.ult,spend:new Map(),pose:pose(p,'i',170),pre:stripe(p,0,a,11)};}
  if(!u)return;
  if(!p.inp.held.ult&&(u.held||t>windup+9)||t>=windup+maxHold){finish(p);return;}
  if(p.inp.held.ult)u.held=true;
  if(t<windup)return;
  if(!u.started){u.started=true;if(pvp()){
    u.stage=AUTHORS_COMBAT.capture(p,p.ultTok,q=>pointIn(q,u.a),maxHold+2);
    if(!u.stage){finish(p);return;}
    effect(p,6,p.x,p.y,80);
   }}
  u.a.angle=clamp(u.a.angle+steer(p)*.011,-.62,.62);
  if((t-windup)%4===0){stripe(p,10,u.a,6);if((t-windup)%12===0)effect(p,8,p.x,p.y,13,{a:p.face});}
  if((t-windup)%15!==0)return;
  const available=u.stage?[...u.stage.targets.keys()]:targets(p);
  for(const q of available){if(!pointIn(q,u.a))continue;
    const left=32-(u.spend.get(q)||0),before=q.hp+(q.barrier||0);
    if(left<=.05)continue;
    srcRun(pvp()?p.ultTok:null,()=>{if(strike(p,q,3.2,'I',u.stage?.proof,0,left)){
      u.spend.set(q,32-left+before-q.hp-(q.barrier||0));exposure(p,q,u.a);
    }});
  }
 }};
 AUTHORS_COMBAT.register(id,{beam:'hlVent',ult:'hlLive',actorFree:true,fixedUlt:true,canIntro:()=>false});
 hkHero(id,{ult:ult[0],ud:ult[2],sig:{unit:100,name:'Stay on Camera',desc:'Keep damaging the same target in the same heat-vision lane to widen Thermal Vent. Heat fades after the shot leaves the lane.',pips:3,authoredCastPulse:()=>true,fieldPose:p=>!!poseKey(p),
  hurt:(p,d)=>p.hlGuard>frame()?d*.75:d,
  reset:p=>{p.hl={heat:0,last:null,lane:0,seen:-1e6,dir:1,u:null,vent:null,dive:null};p.hlGuard=0;},
  tick:p=>{if(!p.hl)return;const h=p.hl;if(p.state!=='ult'&&h.u)finish(p);
    if(frame()-h.seen>30)h.heat=Math.max(0,h.heat-.47);
    p.sigS=Math.min(3,Math.ceil(h.heat/30));
    if(p.state==='atk'&&p.atk===ATK.L1&&p.t>=10&&p.buf.root>0&&!(p.cds.root>0))p.state='idle';
  }},sk:rows.map(([key,en,zh,cd,cost,type,des])=>[key,en,(cd*60)/1.3,cost,des,type,[des,des,des]])});
 HERO_ACT_POSE[id]=p=>{const k=poseKey(p);if(!paintable(k))return false;const i=art[k],f=122/i.height;ctx.drawImage(i,-i.width*f*.5,-i.height*f*.985,i.width*f,i.height*f);return true;};
 CINE_PROFILE[id]={beam:.54,ult:0,paintTitle:(p,n,c)=>panel(n,c.progress,false)};
 CINE_F_LOCAL[id]=(p,c)=>paint('focus',p.x+p.face*14,p.y-(p.z||0)-111,51,42,Math.sin(c.progress*Math.PI),p.face);
 CINE_ART[id]=(p,c)=>{if(c.slot==='beam')CINE_F_LOCAL[id](p,c);};
}
(globalThis.SMOG_DEBUT||=[]).push({roster,install,zhPairs:[[ult[0],ult[1]],...rows.map(([,en,zh])=>[en,zh])]});
return {active,own,registerFx:()=>registerFx()};
})();
