const NW_FOOTBALL=(()=> {
'use strict';
const active=globalThis.SMOG_PRIVATE_ROSTER_PORTS.includes(location.port)&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('newKits')==='private-eighteen-release';
const own=p=>active&&(p?.cls==='neymar'||p?.cls==='haaland');
let registerFx=()=>{};
if(!active)return {active,own,registerFx};

const plan={
 neymar:{name:'NEYMAR', zh:'内马尔', title:'The Touchline Illusionist', el:'wind', col:'#d9db70', unit:125,
  ult:['Samba Solo','桑巴独舞','Show the first lane, then shoot down it or take one extra touch into the selected side lane.'],
  passive:['Read the Footwork','Hit on a different side after changing direction to regain 3 energy; once every 5 seconds.'],
  specs:[
   ['fbStep','Stepover','踩单车',254,8,'MOVE','Show the first side, then change direction before the touch.'],
   ['fbCurve','Outside Boot','外脚背',346,10,'RANGED','Choose an inward or outward curve. The ball can go around cover.'],
   ['fbRainbow','Rainbow Flick','彩虹过人',415,4,'MOVE','Hop the close lane, briefly evade, and deal damage only where you land.'],
   ['fbFeint','Dummy and Finish','假射接单刀',577,18,'DAMAGE','One F re-press cancels the preview. Only the actual kick produces a solid attack guide and damage.']]},
 haaland:{name:'HAALAND',zh:'哈兰德',title:'The Far-post Finisher',el:'steel',col:'#85c9ee',unit:130,
  ult:['Box Predator','禁区吃饼','Cross into a visible lane and move to the near or far receiving point. A missed reception ends the cast without damage.'],
  passive:['Sniff Out Space','After receiving the ball, finish one-touch without a close-marking enemy to regain 4 energy; once every 7 seconds.'],
  specs:[
   ['fbRun','Curved Run','弧线前插',300,8,'MOVE','Bend your run and toe-poke from the endpoint, never while running.'],
   ['fbOne','One-touch Finish','一脚终结',323,8,'DAMAGE','Snap a close shot. Release sooner if you cross your own passing path.'],
   ['fbReturn','Layoff and Follow','回做抢点',392,8,'MOVE','Lay the ball wide, then fill the other lane. Only the returning touch can hit.'],
   ['fbFar','Far Post','远柱埋伏',600,16,'DAMAGE','Send to the far post and run into the marked receiving window before attempting the shot.']]}
};
const roster=Object.entries(plan).map(([id,c])=>({id,name:c.name,zh:c.zh,title:c.title,col:c.col,hp:id==='neymar'?92:110,style:'fist',el:c.el,roleIndex:1,arch:'ninja',dmg:1,armor:1,field:'Smog City Arena',bio:c.title}));
function install(){
 HERO_SFX['haa-boot']=()=>{noise(.054,.23,1530,1.3,'bandpass');tone('triangle',158,90,.091,.19);};
 const BASE='football-art/';
 const load=name=>{const i=new Image();i.decoding='async';i.src=BASE+name+'.webp';return i;};
 const ready=i=>i?.complete&&i.naturalWidth;
 const poseGeometry={"neymar":{"q":[0.338,0.990625,0.95],"e":[0.464,0.990625,0.93],"r":[0.17,0.990625,0.86],"f_feint":[0.744,0.990625,0.93],"f_strike":[0.35,0.990625,1],"i_cut":[0.545,0.990625,0.87],"i_strike":[0.252,0.990625,1.01]},"haaland":{"q":[0.071,0.990625,0.96],"e":[0.452,0.990625,1],"r":[0.821,0.990625,1],"f_receive":[0.188,0.990625,1],"f_finish":[0.196,0.990625,0.92],"i_header":[0.24,0.990625,0.93],"i_farpost":[0.123,0.990625,0.94]}};
 const poseKeys=['q','e','r','f_feint','f_strike','i_cut','i_strike','f_receive','f_finish','i_farpost','i_header'];
 const assets={};for(const id of Object.keys(plan)){
   assets[id]={};for(const k of {"neymar": ["q", "e", "r", "f_feint", "f_strike", "i_cut", "i_strike", "ball","trail","impact","plaque"], "haaland": ["q", "e", "r", "f_receive", "f_finish", "i_farpost", "i_header", "ball","trail","impact","plaque"]}[id])assets[id][k]=load(id+'/'+k);
 }
 const running=()=>!G.pvp||G.pvp.st==='fight';
 const aim=p=>({d:((!!p.inp.held.right)-(!!p.inp.held.left))||p.face,s:(!!p.inp.held.down)-(!!p.inp.held.up)});
 const side=(p,def=1)=>aim(p).s||def;
 const limit=(x,y)=>({x:clamp(x,32,W-32),y:clamp(y,GT+10,GB)});
 const face=p=>aim(p).d;
 const near=(e,x,y,rx,ry)=>Math.hypot((e.x-x)/rx,(e.y-y)/ry)<=1&&(e.z||0)<49;
 const length=(x,y,ex,ey)=>Math.hypot(ex-x,(ey-y)*1.55);
 function tube(e,x,y,ex,ey,r){
   const dx=ex-x,dy=(ey-y)*1.55,l=dx*dx+dy*dy;
   const t=clamp(l?((e.x-x)*dx+(e.y-y)*1.55*dy)/l:0,0,1);
   return (e.z||0)<50&&length(x+dx*t,y+dy*t/1.55,e.x,e.y)<=r;
 }
 function path(p,tx,ty,frames,bend=0){
   const a=limit(tx,ty);return {x:p.x,y:p.y,...{tx:a.x,ty:a.y},frames,bend};
 }
 function point(o,t){
   return limit(lerp(o.x,o.tx,t),lerp(o.y,o.ty,t)+Math.sin(Math.PI*t)*o.bend);
 }
 function travel(p,m,t){
    if(!m||pinned(p))return false;
    const a=point(m,clamp(t/m.frames,0,1));p.vx=p.vy=0;p.x=a.x;p.y=a.y;return true;
 }
 function image(i,x,y,maxW,maxH,alpha=1,rotation=0){
   if(!ready(i)||alpha<=0)return false;
   const scale=Math.min(maxW/i.width,maxH/i.height),w=i.width*scale,h=i.height*scale;
   ctx.save();ctx.translate(x,y);if(rotation)ctx.rotate(rotation);ctx.globalAlpha*=alpha;ctx.drawImage(i,-w/2,-h/2,w,h);ctx.restore();return true;
 }
 const fx=(p,kind,x,y,life,more={})=>hkFx({kind:'fb-contact',by:p,x,y,life,r:kind,pvpRound:G.pvp?.round,...more});
 registerFx=()=>hkKind('fb-contact',o=>{
   if(o.r===5)return;
   if(o.r===6&&o.by.cls==='neymar'){
     vfxRangeOval(o.x,o.y,49,31,'#efde78',Math.min(.78,.35+o.t*.07));
     return;
   }
   if(o.r===4){
     if(G.pvp)plaque(o.by,L(plan[o.by.cls].ult[0]),{slot:'ult',progress:clamp(o.t/o.life,0,1),reducedMotion:CINE_MOTION.matches});
     return;
   }
   // Haaland's warning is the remaining sweep, not a bright line over the ball.
   // Use this shot's damage capsule; the authored ball/trail is painted next.
   if(o.r===3&&o.by?.cls==='haaland'){
     if(!o.a||o.t>=8)return;
     const u=clamp(o.t/8,0,1);
     ctx.save();ctx.scale(1,1/1.55);ctx.strokeStyle='#bedcff';ctx.globalAlpha=.16*(1-.45*u);
     ctx.lineCap='round';ctx.lineWidth=2*o.a;ctx.beginPath();
     ctx.moveTo(lerp(o.x,o.px,u),lerp(o.y,o.py,u)*1.55);ctx.lineTo(o.px,o.py*1.55);ctx.stroke();ctx.restore();
     return;
   }
   if(o.r===3&&o.a&&o.t<8){
     ctx.save();ctx.scale(1,1/1.55);ctx.strokeStyle='#bedcff';ctx.globalAlpha=.21*Math.min(1,(1-o.t/o.life)*5);
     const u=clamp(o.t/8,0,1);ctx.lineCap='round';ctx.lineWidth=2*o.a;ctx.beginPath();ctx.moveTo(lerp(o.x,o.px,u),lerp(o.y,o.py,u)*1.55);ctx.lineTo(o.px,o.py*1.55);ctx.stroke();ctx.restore();
   }
   if(o.r===2||o.r===3){
     const t=clamp(o.t/o.life,0,1), dy=o.py-o.y, dx=o.px-o.x;
     // Keep the live space ahead visible; let the authored ball/trail own
     // crossed space. The two flight guides are distinct from landing marks,
     // and the default full guide remains wherever authored art is absent.
     const flight=o.r===3&&(o.life===14?8:o.by.cls==='neymar'&&o.life===22?24:0);
     const shotArt=flight&&ready(assets[o.by.cls]?.trail);
     if(shotArt&&o.t>=flight)return;
     const travel=shotArt&&o.t>2?o.t/flight:0;
     const a=o.r===2?.49:.88;
     ctx.save();ctx.strokeStyle=o.by.cls==='neymar'?'#efde78':'#bedcff';ctx.globalAlpha=a*Math.min(1,(1-t)*5);
     ctx.lineWidth=o.r===2?1.5:2;ctx.setLineDash(o.r===2?[5,10]:[]);
     ctx.beginPath();
     const mx=o.x+dx*.5,my=o.y+dy*.5+(o.b||0)*2;
     const cx=lerp(mx,o.px,travel),cy=lerp(my,o.py,travel);
     const sx=lerp(lerp(o.x,mx,travel),cx,travel),sy=lerp(lerp(o.y,my,travel),cy,travel);
     ctx.moveTo(sx,sy);ctx.quadraticCurveTo(cx,cy,o.px,o.py);
     ctx.stroke();ctx.restore();
     return;
   }
   const t=clamp(o.t/Math.max(1,o.life),0,1), art=assets[o.by?.cls];
   if(o.r===0){
     const f=Math.min(1,(1-t)*8),size=o.a||24,angle=o.b||0;
     if(o.t>2&&o.t<o.life-1&&ready(art?.trail)){
       const off=size*.48,dir=Math.cos(angle);
       image(art.trail,o.x-dir*off,o.y-Math.max(8,o.z||0)-Math.sin(angle)*off,size*2.1,size*1.35,f,angle);
     }else image(art?.ball,o.x,o.y-Math.max(8,o.z||0),size,size,f);
     return;
   }
   image(art?.impact,o.x,o.y-18,91,57,Math.sin(Math.PI*t),o.a||0);
 },true);
 function plaque(p,title,cue){
   const art=assets[p.cls]?.plaque;if(!ready(art))return false;
   const ult=cue.slot==='ult',minor=cue.reducedMotion,t=clamp(cue.progress,0,1);
   const entry=1-Math.pow(1-clamp(t*(ult?8:11),0,1),3);
   const leave=Math.pow(clamp((t-(ult?.80:.74))/(ult?.20:.26),0,1),2);
   const alpha=(.22+.78*entry)*(1-leave),y=G.training?123:G.players.length>2?147:94;
   const height=ult?61:51, titleSize=ult?21:18;
   const w=height*art.width/(art.height*.57);
   ctx.save();
   try{
     ctx.globalAlpha*=alpha;
     const drift=minor?0:(1-entry)*(p.cls==='neymar'?-39:24)-leave*9;
     ctx.translate(18+w/2+drift,y);
     if(!minor)ctx.scale(.92+entry*.08,.78+entry*.22);
     const h=art.height, top=Math.round(h*.21), sh=Math.round(h*.57);
     ctx.drawImage(art,0,top,art.width,sh,-w/2,-height*.5,w,height);
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+titleSize+'px "Segoe UI","Microsoft YaHei",sans-serif';
     let size=titleSize;
     while(size>10&&ctx.measureText(title).width>w*.75){size--;ctx.font='900 '+size+'px "Segoe UI","Microsoft YaHei",sans-serif';}
     ctx.strokeStyle='#131b22';ctx.lineWidth=2;ctx.fillStyle='#fff9de';ctx.strokeText(title,0,1);ctx.fillText(title,0,1);
   }finally{ctx.restore();}
   return true;
 }
 function visiblePose(p){
   const cue=pvpCinematicView();
   if(cue?.slot==='beam'&&cue.player===p.idx&&cue.uid===p.uid)
     return p.cls==='neymar'?'f_feint':'f_receive';
   if(p.fbPose?.until>G.frame)return p.fbPose.k;
   const shown=G.hk?.filter(o=>o.by===p&&o.kind==='fb-contact'&&o.r===5&&!o.dead).at(-1);
   return shown?poseKeys[shown.a]:null;
 }
 const boolPose=p=>!['hurt','held','down'].includes(p.state)&&!!visiblePose(p);
 const guide=(p,m,real,life,width)=>fx(p,real?3:2,m.x,m.y,life,{px:m.tx,py:m.ty,b:m.bend||0,...(width?{a:width}:{})});
 const ball=(p,m,life,hit,arc=15)=>fx(p,0,m.x,m.y,life,{z:9,a:25,tick:o=>{
   if(!running()||!live(p)||p.netGone){o.dead=true;return;}
   const q=point(m,o.t/o.life), old={x:o.x,y:o.y};o.x=q.x;o.y=q.y;o.z=9+Math.sin(Math.PI*o.t/o.life)*arc;o.b=Math.atan2(o.y-old.y,o.x-old.x);
   if(o.t<=o.life)hit?.(o,old);
 }});
 function eligible(p,proof,stage){
   if(stage)return [...stage.targets.keys()].filter(e=>{AUTHORS_COMBAT.freeze(e);return pvpHittable(e,true)&&!e.netGone;});
   return G.pvp&&proof?G.players.filter(e=>e!==p&&!sameSide(p,e)&&!e.netGone&&pvpHittable(e,true)):foes(p).filter(live);
 }
 function contact(p,contains,dmg,{proof,stage,ult=false,tag=0,seen,shot=true}={}){
   let n=0;
   for(const e of eligible(p,proof,stage)){
      if(seen?.has(e)||!contains(e))continue;
      seen?.add(e);
      const hp=e.hp,b=e.barrier||0,dir=Math.sign(e.x-p.x)||p.face;
      const blocked=G.pvp&&e.guard>0&&dir===-e.face&&!ult;
      hkHit(p,e,{dmg:dmg/(G.pvp?.6:1),stun:ult?21:9,kb:shot?3:1,el:'neutral',authoredContact:proof,ult,noMeter:ult},dir);
      if(stage)AUTHORS_COMBAT.remember(p,e,proof);
      if(e.hp>=hp&&(e.barrier||0)>=b)continue;
      n++;
      if(p.cls==='neymar'&&tag&&tag!==p.fbLastSide){
         if(p.fbLastSide&&G.frame-(p.fbPassive??-9999)>=300){gainMeter(p,3,true);p.fbPassive=G.frame;}
         p.fbLastSide=tag;
      }
      fx(p,1,e.x,e.y,13,{a:0});
      if(p.cls==='haaland'&&!blocked&&e.hp<hp)sfx('haa-boot');
   }
   return n;
 }
 function opened(p,x,y){
   if(!(G.pvp?G.players.filter(e=>!sameSide(e,p)):G.enemies).some(e=>e!==p&&live(e)&&!e.netGone&&length(e.x,e.y,x,y)<50)&&G.frame-(p.fbPassive??-9999)>=420){
     gainMeter(p,4,true);p.fbPassive=G.frame;
   }
 }
 function shot(p,m,dmg,opts={},width=24){
    guide(p,m,true,14,(p.cls==='haaland'||width!==24)?width:undefined);const seen=new Set();
    ball(p,m,8,(o,old)=>contact(p,e=>tube(e,old.x,old.y,o.x,o.y,width),dmg,{...opts,seen}),9);
    sfx(p.cls==='neymar'?'ney-finish':'swing');
 }
 function pose(p,k,t){
    for(const o of G.hk||[])if(o.by===p&&o.kind==='fb-contact'&&o.r===5)o.dead=true;
    p.fbPose={k,until:G.frame+t};fx(p,5,p.x,p.y,t,{a:poseKeys.indexOf(k)});
 }
 // Neymar: deceptive preparation switches which lane is crossed, and normal
 // shots still honor standard dodge/check eligibility.
 HK.fbStep={at:2,dur:19,move:true,fn:p=>{
   const d=face(p),s=side(p);p.fbMotion={d,s};p.vx=p.vy=0;pose(p,'q',16);sfx('ney-step');
   guide(p,path(p,p.x+d*91,p.y+s*32,13),false,7);
 },tick:(p,t)=>{
   const m=p.fbMotion;if(!m)return;
   if(t===6){m.next=side(p,m.s);m.path=path(p,p.x+m.d*86,p.y+m.next*31,8);p.face=m.d;}
   if(t>=7&&t<=14)travel(p,m.path,t-6);
   if(t===14&&m.path)contact(p,e=>near(e,p.x+m.d*24,p.y,38,30),8,{tag:m.next!==m.s?m.next:0,shot:false});
 }};
 HK.fbCurve={at:5,dur:20,fn:p=>{
    const d=face(p),s=side(p,-1),m=path(p,p.x+d*262,p.y+s*22,24,s*54), seen=new Set();
    pose(p,'e',14);guide(p,m,true,22);
    ball(p,m,24,(o,old)=>{
      const blocked=(G.props||[]).some(q=>!q.dead&&length(q.x,q.y,o.x,o.y)<25);
      if(blocked){o.dead=true;return;}
      contact(p,e=>tube(e,old.x,old.y,o.x,o.y,22),10,{seen});
    });sfx('ney-curve');
 }};
 HK.fbRainbow={at:4,dur:20,move:true,fn:p=>{
   const d=face(p);p.fbMotion=path(p,p.x+d*93,p.y+aim(p).s*21,11);
   p.inv=Math.max(p.inv||0,11);p.vx=p.vy=0;
   pose(p,'r',15);ball(p,p.fbMotion,12,null,53);sfx('ney-hop');
   fx(p,6,p.fbMotion.tx,p.fbMotion.ty,11);
 },tick:(p,t)=>{
    if(t>=5&&t<=15){travel(p,p.fbMotion,t-4);p.z=35*Math.sin(Math.PI*(t-4)/11);p.vz=0;}
    if(t===15){p.z=0;sfx('ney-land');contact(p,e=>near(e,p.x,p.y,49,31),4);}
 }};
 HK.fbFeint={at:2,dur:20,fn:p=>{
   p.fbF={src:SRC,proof:AUTHORS_COMBAT.issue(p,SRC,'beam','fbFeint')};
   pose(p,'f_feint',10);p.fbF.preview=guide(p,path(p,p.x+face(p)*165,p.y+aim(p).s*23,1),false,12);
 },tick:(p,t)=>{
   if(t<3||t>11||!p.fbF)return;
   if(t<11&&p.buf.beam>0){p.buf.beam=0;p.fbF.preview.dead=true;p.fbF=null;p.fbPose=null;for(const o of G.hk)if(o.by===p&&o.kind==='fb-contact'&&o.r===5)o.dead=true;p.state='idle';p.t=0;return;}
   if(t===11){p.fbF.preview.dead=true;pose(p,'f_strike',12);
     shot(p,path(p,p.x+face(p)*163,p.y+aim(p).s*30,8),18,{proof:p.fbF.proof});
   }
 }};
 // Haaland: scoring occurs at the receiving player, never at an autonomous
 // ball. Clear presses while casting; native movement remains live afterwards.
 HK.fbRun={at:3,dur:22,move:true,fn:p=>{
   const d=face(p),s=side(p,-1);p.fbMotion=path(p,p.x+d*129,p.y+s*17,13,s*38);
   pose(p,'q',18);guide(p,p.fbMotion,false,14);
 },tick:(p,t)=>{
   if(t>=4&&t<=16)travel(p,p.fbMotion,t-3);
   if(t===16){const d=face(p);pose(p,'e',8);shot(p,path(p,p.x+d*77,p.y,8),8);}
 }};
 function pass(p,spec,x,y,setup,life,key){
   const where=limit(x,y),m=path(p,where.x,where.y,setup,key==='i'?side(p)*35:0);
   const preview=guide(p,m,false,setup+life);
   const state={spec,key,m,where,preview,from:G.frame,ready:G.frame+setup,end:G.frame+setup+life,src:key==='i'?p.ultTok:SRC};
   ball(p,m,setup,null,key==='i'?35:21);p.fbPass=state;return state;
 }
 function closePass(p,s){s.preview.dead=true;p.fbPass=null;}
 HK.fbOne={at:2,dur:18,fn:p=>{p.fbOneT=G.frame;pose(p,'e',11);},tick:(p,t)=>{
   if(t!==3&&t!==8)return;
   const a=p.fbPass,fast=a&&G.frame<a.end&&tube(p,a.m.x,a.m.y,a.where.x,a.where.y,33);
   if(p.fbOneT==null||(t===3&&!fast))return;
   p.fbOneT=null;const d=face(p);

   shot(p,path(p,p.x+d*(G.pvp?98:78),p.y+aim(p).s*17,8),8,{},G.pvp?32:24);
 }};
 HK.fbReturn={at:4,dur:17,fn:p=>{
   const d=face(p),s=side(p);const a=pass(p,8,p.x+d*73,p.y+s*34,18,42,'r');
   a.original={x:p.x,y:p.y};a.next=limit(p.x+d*88,p.y-s*32);a.nextAt=a.ready+13;
   pose(p,'r',13);guide(p,{x:a.where.x,y:a.where.y,tx:a.next.x,ty:a.next.y,bend:0},false,31);
 }};
 HK.fbFar={at:4,dur:18,fn:p=>{
   const d=face(p),s=side(p,-1);const a=pass(p,16,p.x+d*157,p.y+s*48,23,49,'f');
   a.proof=AUTHORS_COMBAT.issue(p,SRC,'beam','fbFar');pose(p,'f_receive',15);
 }};
 const ultShape=(p,s)=>{
   const d=face(p),x=p.x,y=p.y;
   return path(p,x+d*(p.cls==='neymar'?223:184),y+(s||0)*27,8);
 };
 function offense(p,s,dmg,tag=0){
   const m=ultShape(p,s),radius=34,stage=G.pvp?AUTHORS_COMBAT.capture(p,p.ultTok,e=>tube(e,m.x,m.y,m.tx,m.ty,radius),14):null;
   if(G.pvp&&!stage)return false;
   p.vx=p.vy=0;p.fbPose=null;pose(p,p.cls==='neymar'?'i_strike':(dmg===35?'i_farpost':'i_header'),20);
   if(G.pvp)fx(p,4,p.x,p.y,30);
   const src=p.ultTok;
   srcRun(src,()=>{
     guide(p,m,true,14,p.cls==='haaland'?radius:undefined);const seen=new Set();
     ball(p,m,8,(o,old)=>{
       if(stage&&!AUTHORS_COMBAT.active(p,stage.proof)){o.dead=true;return;}
       contact(p,e=>tube(e,old.x,old.y,o.x,o.y,radius),dmg,{proof:stage?.proof,stage,ult:true,seen,tag});
       if(o.t===8&&stage)AUTHORS_COMBAT.close(p);
     },15);
   });
   sfx(p.cls==='neymar'?'ney-strike':'heavy');
   return true;
 }
 HULT.neymar={draw(){},tick(p){
   if(p.t===2){const s=aim(p).s||0;p.fbI={s,d:face(p),m:ultShape(p,s)};p.fbI.f=guide(p,p.fbI.m,false,21);pose(p,'i_cut',16);sfx('ney-ult');}
   if(p.fbI?.cut&&p.t>=11&&p.t<=17)travel(p,p.fbI.path,p.t-10);
   if((p.t===10||p.t===19)&&p.fbI){
      const o=p.fbI,s=aim(p).s;
      if(p.t===10&&s&&s!==o.s){
         o.s=s;o.cut=true;o.path=path(p,p.x+o.d*22,p.y+s*37,7);o.f.dead=true;
         const m=ultShape(p,s);o.f=guide(p,{...m,x:o.path.tx,y:o.path.ty,tx:clamp(m.tx+o.path.tx-p.x,32,W-32),ty:clamp(m.ty+o.path.ty-p.y,GT,GB)},false,13);return;
      }
      if(p.t===19&&!o.cut)return;
      o.f.dead=true;offense(p,o.s,33,o.cut?o.s:0);
   }
   if(p.t>=30){p.state=p.z>0?'jump':'idle';p.t=0;p.fbI=null;}
 }};
 HULT.haaland={draw(){},tick(p){
   if(p.t===3){
      const d=face(p),s=side(p,-1);
      const a=pass(p,35,p.x+d*95,p.y+s*47,22,32,'i');
      a.direction=d;a.far=limit(p.x+d*173,p.y+s*58);a.farAt=a.ready+12;
      guide(p,{x:a.where.x,y:a.where.y,tx:a.far.x,ty:a.far.y,bend:0},false,40);pose(p,'i_header',14);
   }
   if(p.t===10){p.state=p.z>0?'jump':'idle';p.t=0;}
 }};
 function receiving(p){
   const a=p.fbPass;if(!a)return;
   if(!live(p)||p.netGone||!running()||G.frame>a.end||(a.key==='i'&&p.ultTok!==a.src)){closePass(p,a);return;}
   if(G.frame<a.ready||!ultCmdState(p)||p.state==='cast'||p.z>20)return;
   const second=a.key==='r'&&a.nextAt+4>=G.frame&&a.nextAt<=G.frame;
   if(a.key==='r'&&G.frame===a.ready)ball(p,{x:a.where.x,y:a.where.y,tx:a.next.x,ty:a.next.y,bend:0},13,null,11);
   const first=a.key!=='r'&&G.frame<=a.ready+(a.key==='f'?35:9)&&near(p,a.where.x,a.where.y,38,26);
   if(a.key==='i'&&G.frame===a.ready)ball(p,{x:a.where.x,y:a.where.y,tx:a.far.x,ty:a.far.y,bend:0},12,null,19);
   const far=a.key==='i'&&G.frame>=a.farAt&&G.frame<=a.farAt+15&&near(p,a.far.x,a.far.y,36,26);
   if(!first&&!far&&!(second&&near(p,a.next.x,a.next.y,37,27)))return;
   const enemy=(G.pvp?G.players.filter(e=>!sameSide(e,p)):G.enemies).some(e=>e!==p&&live(e)&&!e.netGone&&near(e,p.x,p.y,20,16));
   closePass(p,a);if(enemy&&a.key==='i')return; // pre-positioned opponent can deny the cross.
   if(a.key==='i'){offense(p,far?aim(p).s:0,far?35:31);return;}
   opened(p,p.x,p.y);pose(p,a.key==='f'?'f_finish':'e',13);
   srcRun(a.src,()=>shot(p,path(p,p.x+face(p)*(a.key==='f'?117:75),p.y+aim(p).s*19,8),a.spec,{proof:a.proof}));
 }
 for(const [id,c] of Object.entries(plan)){
   const isN=id==='neymar';
   if(isN)Object.assign(HERO_SFX,{
     'ney-step':()=>{noise(.08,.14,2160,1.2,'bandpass');tone('triangle',593,327,.085,.13);},
     'ney-curve':()=>{tone('sine',140,54,.12,.22);noise(.15,.19,1490,1.2,'bandpass',.025);},
     'ney-hop':()=>tone('triangle',241,544,.11,.155),
     'ney-land':()=>{tone('sine',155,57,.12,.25);noise(.10,.17,1040,1.1,'bandpass',.01);},
     'ney-finish':()=>{tone('sine',190,51,.16,.24);noise(.16,.19,1850,1.1,'bandpass',.02);},
     'ney-ult':()=>{tone('triangle',410,449,.13,.16);tone('triangle',616,502,.16,.16,.10);},
     'ney-strike':()=>{tone('sine',171,56,.22,.28);noise(.17,.24,1670,1.2,'bandpass');tone('triangle',815,536,.19,.13,.14);},
     'ney-jab':()=>noise(.09,.17,1910,1.1,'bandpass'),
     'ney-heavy':()=>{tone('sine',133,47,.16,.28);noise(.13,.18,905,1.2,'bandpass');}
   });
   AUTHORS_COMBAT.register(id,{beam:c.specs[3][0],ult:'football-commit',canIntro:()=>false,canSkill:(p,k)=>isN||k!=='beam'||!p.fbPass});
   hkHero(id,{ult:c.ult[0],ud:c.ult[2],sig:{unit:c.unit,name:c.passive[0],desc:c.passive[1],pips:1,fieldPose:p=>boolPose(p),
    basicSound:isN?(a=>sfx(['H','HC','AS'].includes(a.id)?'ney-heavy':'ney-jab')):null,
    basicPaint:isN?(p=>{
      const a=p.atk;if(p.state!=='atk'||!a||p.t<a.a0||p.t>a.a1+3)return;
      const heavy=['H','HC','AS'].includes(a.id);
      image(assets.neymar.impact,p.x+p.face*(heavy?54:36),p.y-p.z-(heavy?42:63),heavy?99:64,heavy?57:39,p.t<=a.a1?.84:.3,p.face*(heavy?.12:-.32));
    }):null,
    reset:p=>{p.fbMotion=p.fbOneT=p.fbPose=p.fbPass=p.fbF=p.fbI=null;p.fbLastSide=0;p.fbPassive=-9999;},
    tick:p=>{if(!isN)receiving(p);if(!live(p)||['hurt','held','down'].includes(p.state))p.fbPose=null;p.sigS=+(p.fbPassive+ (isN?300:420) <= G.frame);}
   },sk:c.specs.map(([key,eng,cn,cd,d,type,ds],i)=>[key,eng,cd,i===3?50:0,ds,type,[ds,ds,ds]])});
   HERO_ACT_POSE[id]=p=>{const k=boolPose(p)&&visiblePose(p),i=assets[id][k];if(!ready(i))return false;
      const [pivot,ground,bias]=poseGeometry[id][k], scale=122*bias/i.height, w=i.width*scale,h=i.height*scale;ctx.drawImage(i,-w*pivot,-h*ground,w,h);return true;};
   CINE_PROFILE[id]={beam:.55,ult:0,paintTitle:isN?((p,label,cue)=>{
     if(cue.scoped&&cue.slot==='ult'&&G.hk?.some(o=>o.by===p&&o.kind==='fb-contact'&&o.r===4&&!o.dead))return true;
     return plaque(p,label,cue);
   }):plaque};
   const f=(p,cue)=>{
      const t=cue.progress,dir=p.face,art=assets[id];
      image(art.ball,p.x+dir*30,p.y-p.z-19,28,28,Math.sin(t*Math.PI),t*4);
   };
   CINE_F_LOCAL[id]=f;CINE_ART[id]=(p,cue)=>{if(cue.slot==='beam')f(p,cue);};
 }
}
(globalThis.SMOG_DEBUT||=[]).push({roster,install,zhPairs:Object.values(plan).flatMap(c=>[[c.ult[0],c.ult[1]],...c.specs.map(([,e,z])=>[e,z])])});
return {active,own,registerFx:()=>registerFx()};
})();
