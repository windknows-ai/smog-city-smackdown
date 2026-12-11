const NW_RACING=(()=> {
'use strict';
const active=globalThis.SMOG_PRIVATE_ROSTER_PORTS.includes(location.port)&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('newKits')==='private-eighteen-release';
const own=p=>active&&(p?.cls==='hamilton'||p?.cls==='verstappen');
let registerFx=()=>{},prewarmMaxBasics=()=>{};
if(!active)return {active,own,registerFx};

const plan={
 hamilton:{name:'LEWIS HAMILTON',zh:'汉密尔顿',title:'Pit-wall Strategist',col:'#79e6df',el:'flow',roleIndex:0,arch:'healer',hp:100,
  ult:['Team Relay','车队接力','Draw a relay for up to three seconds; re-press I to close it early. Team members can join along the route, then run to the finish for 8 HP and 10 energy. Once each.'],
  passive:['Consistent Lap','The first ally to use a route or pit station refunds Hamilton 3 energy, once per seven seconds.'],
  sk:[
   ['rcPacer','Safety Car','安全车',346,6.5,'MOVE','Open a safety lane; the first teammate to step on it gains 7 shield.'],
   ['rcPit','Pit Stop','维修站',600/1.3,6.5,'HEAL','Place a pit station. One ally can take a 6 HP repair and one enemy approach triggers a short repelling pulse.'],
   ['rcRadio','Team Radio','车队电台',508,0,'SHIELD','Nearby teammates gain 8 energy; drivers who have used a repair gain 15% damage reduction for two seconds.'],
   ['rcRain','Wet-weather Line','雨战改线',646,13,'DAMAGE','Send an attack down a line drawn from your current pit station, or start at your feet if there is no station.']]},
 verstappen:{name:'MAX VERSTAPPEN',zh:'维斯塔潘',title:'Late-Braking Apex',col:'#ffab77',el:'steel',roleIndex:1,arch:'ninja',hp:90,
  ult:['Shadow Lap','影车重跑','Record two seconds of your actual route. When the shadow car repeats it, take another route yourself. A target outside the committed geometry is not struck.'],
  passive:['Claim the Inside','Hit a target on opposite sides of a bend with different skills to gain 4 energy; once every six seconds.'],
  sk:[
   ['rcBrake','Late Braking','晚刹入弯',300,10,'MOVE','Cut the steering once mid-run; damage only at the end of the bend.'],
   ['rcInside','Inside Line','内线插入',369,8,'MOVE','Intersect the opponent’s position on a diagonal line.'],
   ['rcReturn','Back to the Racing Line','回到赛车线',392,4,'MOVE','Retrace a short section you actually passed; damage only at the tail’s final touchdown.'],
   ['rcLock','Seal the Apex','封住弯心',600,18,'DAMAGE','Charge down your current velocity or last steered line; hit once along the heavy run.']]}
};
const roster=Object.entries(plan).map(([id,c])=>({id,name:c.name,zh:c.zh,title:c.title,col:c.col,hp:c.hp,style:'fist',el:c.el,roleIndex:c.roleIndex,arch:c.arch,dmg:1,armor:1,field:'Smog City Arena',bio:c.title}));
function install(){
 HERO_SFX['lh-hit']=()=>{noise(.057,.17,2150,1.6,'bandpass');tone('triangle',323,188,.069,.15);};
 HERO_SFX['lh-finish']=()=>arp([392,494,658],.030,.076,.13,'triangle');
 HERO_SFX['mv-tap']=()=>{noise(.058,.17,1420,1.2,'bandpass',0,.06,2570);tone('triangle',280,164,.094,.22);};
 HERO_SFX['mv-cross']=()=>{noise(.10,.25,870,1.26,'bandpass',0,.056,1730);tone('sine',172,71,.16,.34);};
 HERO_SFX['mv-guard']=()=>{tone('triangle',478,250,.11,.15);noise(.064,.23,2170,1.5,'bandpass',0,.12,4040);};
 HERO_SFX['mv-road-hit']=()=>{noise(.095,.26,720,1.25,'bandpass',0,.08,1840);tone('triangle',192,101,.085,.19);};
 HERO_SFX['mv-apex']=()=>{noise(.14,.18,1730,1.25,'bandpass',0,.10,3890);tone('sine',97,163,.15,.22,.019,.23);};
 HERO_SFX['mv-shadow']=()=>{tone('sine',105,205,.24,.18,0,.33);noise(.19,.17,1270,1.2,'bandpass',.065,.23,3110);};
 const start=()=>G.frame, legal=()=>!G.pvp||G.pvp.st==='fight';
 const bound=(x,y)=>({x:clamp(x,31,W-31),y:clamp(y,GT+10,GB)});
 const qpos=p=>[p.x,p.y];
 const norm=(x,y)=>Math.hypot(x,y*1.54);
 const dist=(a,b)=>norm(a[0]-b[0],a[1]-b[1]);
 const key=(p,k)=>!!p.inp.held?.[k];
 const aim=p=>({d:(+key(p,'right')-+key(p,'left'))||p.face,s:+key(p,'down')-+key(p,'up')});
 const actors=p=>allies(p).filter(q=>q!==p&&live(q)&&!q.netGone);
 const support=p=>{const a=actors(p);return a.length?a:[p];};
 function projection(a,b,x,y){
   const dx=b[0]-a[0],dy=(b[1]-a[1])*1.54,l=dx*dx+dy*dy;
   const t=l?clamp(((x-a[0])*dx+(y-a[1])*1.54*dy)/l,0,1):0;
   return {t,d:norm(x-a[0]-dx*t,y-a[1]-dy*t/1.54)};
 }
 const tube=(e,a,b,r)=>(e.z||0)<48&&projection(a,b,e.x,e.y).d<=r;
 const oval=(e,x,y,rx,ry)=>(e.z||0)<48 && Math.hypot((e.x-x)/rx,(e.y-y)/ry)<=1;
 function road(points,r,q){
   if((q.z||0)>=48)return false;
   for(let i=1;i<points.length;i++)if(tube(q,points[i-1],points[i],r))return true;
   return false;
 }
 function list(p,proof,stage){
   if(stage)return [...stage.targets.keys()].filter(q=>{AUTHORS_COMBAT.freeze(q);return !q.netGone&&pvpHittable(q,true);});
   return G.pvp&&proof?G.players.filter(q=>q!==p&&!sameSide(p,q)&&!q.netGone&&pvpHittable(q,true)):foes(p).filter(live);
 }
 function noteApex(p,e,slot,side){
   if(!side||p.cls!=='verstappen')return;
   const old=p.rcSides.get(e);
   if(old&&G.frame-old.at<=360&&old.slot!==slot&&old.side!==side&&G.frame-p.rcPassive>=360){
      gainMeter(p,4,true);p.rcPassive=G.frame;
   }
   p.rcSides.set(e,{slot,side,at:G.frame});
 }
 function strike(p,contains,value,{slot='',proof,stage,ult=false,seen,side=0,kb=3}={}){
   const a=p.cls==='hamilton'?.65:1;
   for(const q of list(p,proof,stage)){
      if(seen?.has(q)||!contains(q))continue;
      seen?.add(q);
      const hp=q.hp,shield=q.barrier||0,dir=Math.sign(q.x-p.x)||p.face;
      const blocked=G.pvp&&q.guard>0&&dir===-q.face&&!ult;
      hkHit(p,q,{dmg:value/(G.pvp?.6*a:1),kb,stun:ult?15:10,el:elOf(p),authoredContact:proof,ult,noMeter:ult},dir);
      if(stage)AUTHORS_COMBAT.remember(p,q,proof);
      if(q.hp>=hp&&(q.barrier||0)>=shield)continue;
      noteApex(p,q,slot,side||Math.sign(q.y-p.y));
      effect(p,3,q.x,q.y,18);
      if(!blocked&&q.hp<hp){if(p.cls==='hamilton')sfx('lh-hit');else if(p.cls==='verstappen')sfx('mv-road-hit');}
   }
 }
 function refund(p,q){
   if(p!==q&&G.frame-p.rcPassive>=420){gainMeter(p,3,true);p.rcPassive=G.frame;}
 }
 const artRoot='racing-art/';
 const art={};
 function media(id,k){
   if(art[id]?.[k])return art[id][k];
   const i=new Image();i.src=artRoot+id+'/'+k+'.webp';i.decoding='async';
   (art[id]||={})[k]=i;return i;
 }
 const painted=i=>i?.complete&&i.naturalWidth;
 const racePoseMeta={"hamilton":{"q":[0.43,0.990625,0.90],"e":[0.439,0.990625,0.57],"r":[0.474,0.990625,0.90],"f":[0.528,0.990625,0.88],"i":[0.651,0.990625,0.95]},"verstappen":{"q":[0.405,0.990625,0.85],"e":[0.749,0.990625,0.72],"r":[0.525,0.990625,0.9],"f":[0.74,0.990625,0.73],"i":[0.771,0.990625,1]}};
 const artGate={hamilton:['q','e','r','f','i','car','impact','pit','plaque','radio','finish','road','repair'],verstappen:['q','e','r','f','i','car','impact','plaque','shadow','brake','inside','reverse','apex']};
 for(const [id,keys] of Object.entries(artGate))for(const k of keys)media(id,k);
 function picture(p,k,x,y,w,h,fade=1,d=1){
   const i=art[p.cls]?.[k];if(!painted(i)||fade<=0)return false;
   const f=Math.min(w/i.width,h/i.height);
   ctx.save();ctx.translate(x,y);ctx.scale(d,1);ctx.globalAlpha*=fade;
   ctx.drawImage(i,-i.width*f*.5,-i.height*f*.5,i.width*f,i.height*f);
   ctx.restore();return true;
 }
 const effect=(p,r,x,y,life,more={})=>hkFx({kind:[0,1,2,6,8,9].includes(r)?'race-ground':'race-authored',by:p,x,y,life,r,pvpRound:G.pvp?.round,...more});
 const maxBasicPivot={'basic-jab':.43,'basic-cross':.42,'basic-rise':.53,'basic-heavy':.44};
 prewarmMaxBasics=()=>Object.keys(maxBasicPivot).forEach(k=>media('verstappen',k));
 function maxBasic(p){
   if(p.cls!=='verstappen'||p.state!=='atk'||!p.atk||p.atk.air||p.t<p.atk.a0||p.t>p.atk.a1+3)return null;
   const key=({L1:'basic-jab',L2:'basic-cross',L3:'basic-rise',H:'basic-heavy',HC:'basic-heavy'})[p.atk.id];
   return key&&painted(media('verstappen',key))?key:null;
 }
 const poseKeys=['q','e','r','f','i'];
 function drawFx(o){
   const p=o.by;if(!p)return;
   if(o.r===10){
     if(!o.pts?.length)return;
     const r=o.a;ctx.save();ctx.scale(1,1/1.54);ctx.strokeStyle=plan[p.cls].col;ctx.globalAlpha=.20;
     ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=2*r;ctx.beginPath();
     o.pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y*1.54):ctx.moveTo(x,y*1.54));ctx.stroke();ctx.restore();return;
   }
   if(o.r===1||o.r===2){
     if(!o.pts?.length)return;
     // Non-story geometry UI: thin lane preview, not the vehicle or strike.
     ctx.save();ctx.globalAlpha=o.r===1?.63:.88;
     ctx.lineWidth=o.r===1?1.5:2;ctx.setLineDash(o.r===1?[6,9]:[]);ctx.strokeStyle=plan[p.cls].col;
     ctx.beginPath();ctx.moveTo(o.pts[0][0],o.pts[0][1]);
     for(const pt of o.pts.slice(1))ctx.lineTo(pt[0],pt[1]);ctx.stroke();ctx.restore();
     return;
   }
   if(o.r===4){drawPlaque(p,L(plan[p.cls].ult[0]),{slot:'ult',progress:clamp(o.t/o.life,0,1),reducedMotion:CINE_MOTION.matches});return;}
   if(o.r===5)return;
   const fade=Math.min(1,(o.life-o.t)/5);
   if(o.r===0)picture(p,o.b&&p.cls==='verstappen'?'shadow':'car',o.x,o.y-17,123+(o.b?25:0),67,fade,o.a||1);
   if(o.r===9){
     const names=p.cls==='hamilton'?['road','repair','impact']:['brake','inside','reverse','apex'];
     const k=names[o.b]||'impact',t=clamp(o.t/o.life,0,1);
     picture(p,k,o.x,o.y-(p.cls==='hamilton'&&o.b===1?27:2),100+15*t,60,fade*.9,o.a||1);
   }
   if(o.r===3)picture(p,'impact',o.x,o.y-27,119,62,fade);
   if(o.r===6)picture(p,'pit',o.x,o.y-41,117,86,fade);
   if(o.r===7)picture(p,'radio',o.x,o.y-74,74,57,fade);
   if(o.r===8)picture(p,'finish',o.x,o.y-30,86,74,fade);
 }
 registerFx=()=>{hkKind('race-authored',drawFx,true);hkKind('race-ground',drawFx,false);};
 function drawPlaque(p,title,cue){
   const i=art[p.cls]?.plaque;if(!painted(i))return false;
   const ult=cue.slot==='ult',t=clamp(cue.progress,0,1),u=Math.min(1,t*9),exit=clamp((t-.77)/.23,0,1);
   const y=G.training?123:G.players.length>2?151:91,h=ult?53:45;
   const w=ult?160:144,dx=(1-u)*(p.cls==='hamilton'?-25:25)-exit*8;
   ctx.save();ctx.translate(16+w*.5+(cue.reducedMotion?0:dx),y);ctx.globalAlpha*=(.2+.8*u)*(1-exit);
   const sh=Math.min(h,i.height*w/i.width);ctx.drawImage(i,-w/2,-sh/2,w,sh);
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+(ult?18:15)+'px "Segoe UI","Microsoft YaHei",sans-serif';ctx.fillStyle='#fffdeb';ctx.strokeStyle='#0d161c';ctx.lineWidth=2;ctx.strokeText(title,0,1,w*.83);ctx.fillText(title,0,1,w*.83);ctx.restore();return true;
 }
 function pose(p,k,frames){
   for(const o of G.hk||[])if(o.by===p&&o.kind==='race-authored'&&o.r===5)o.dead=true;
   effect(p,5,p.x,p.y,frames,{a:poseKeys.indexOf(k)});
 }
 function activePose(p){
   if(['hurt','held','down'].includes(p.state))return null;
   const cue=pvpCinematicView();
   if(cue?.slot==='beam'&&cue.player===p.idx&&cue.uid===p.uid)return 'f';
   const o=G.hk?.filter(a=>a.by===p&&a.kind==='race-authored'&&a.r===5&&!a.dead).at(-1);
   const k=o?poseKeys[o.a]:null;
   return k==='f'&&(p.state!=='cast'||!['rcRain','rcLock'].includes(p.cast))?null:k;
 }
 function append(p,points,actual=false){
   const q=qpos(p),last=points.at(-1);
   if(!last||dist(last,q)>(actual?.005:2.5))points.push(q);
 }
 function visualRoad(p,points,life,danger){
   if(points.length<2)return [];
   const out=[];for(let i=0;i<points.length-1;i+=15){
     const part=points.slice(i,i+16);
     out.push(effect(p,danger?2:1,part[0][0],part[0][1],life,{pts:part}));
   }
   return out;
 }
 function maxRacingGuide(p,pts,life,r){
   const actual=pts.filter((pt,i)=>!i||dist(pt,pts[i-1])>.005);
   const marks=[];
   for(let j=0;j<actual.length-1;j+=15){const part=actual.slice(j,j+16);marks.push(effect(p,10,part[0][0],part[0][1],life,{a:r,pts:part}));}
   return ()=>marks.forEach(o=>{o.dead=true;});
 }
 function optRoad(p,pts,alive){
   // Limit only draw samples; the replay and capture always use measured points.
   const stride=Math.max(1,Math.ceil(pts.length/49));
   const points=pts.filter((_,i)=>i%stride===0);
   if(pts.at(-1)!==points.at(-1))points.push(pts.at(-1));
   const chunks=visualRoad(p,points,alive,false);
   return ()=>chunks.forEach(o=>{o.dead=true;});
 }
 function tracks(p,path,life,callback,shadow=false){
   const [x,y]=path[0];
   return effect(p,0,x,y,life+1,{a:p.face,b:shadow?1:0,tick:o=>{
      if(!legal()||p.netGone||!live(p)){o.dead=true;return;}
      const k=Math.min(path.length-1,o.t/life*(path.length-1)),i=Math.floor(k),a=path[i],b=path[Math.min(path.length-1,i+1)];
      const before=[o.x,o.y];o.x=lerp(a[0],b[0],k-i);o.y=lerp(a[1],b[1],k-i);
      o.a=Math.sign(o.x-before[0])||o.a;
      callback(o,before,[o.x,o.y]);
   }});
 }
 const startMove=(p)=>{p.vx=p.vy=0;return qpos(p);};
 function drive(p,d,s,spd=8){
   const prev=startMove(p);if(pinned(p))return [prev,prev];
   const a=bound(p.x+d*spd,p.y+s*spd*.46);p.x=a.x;p.y=a.y;p.face=d||p.face;return [prev,qpos(p)];
 }
 function layLine(x,y,d,s,length,widen=0){
   const pts=[];for(let k=0;k<=12;k++){
     const t=k/12, q=bound(x+d*length*t,y+s*(length*.42*t+Math.sin(t*Math.PI)*widen));
     pts.push([q.x,q.y]);
   }
   return pts;
 }
 function stay(p,o){
   return o&&o.end>start()&&live(p)&&legal()&&!p.netGone;
 }
 function personalRound(p){
   return [G,G.pvp?.round,p.uid];
 }
 function sameround(p,record){
   return record&&record[0]===G&&record[1]===G.pvp?.round&&record[2]===p.uid;
 }

 // HAMILTON — team members take the line and pit stop; the caster can use a
 // support feature only when no other living teammate is available.
 HK.rcPacer={at:4,dur:16,fn:p=>{
   const a=aim(p),points=layLine(p.x,p.y,a.d,a.s,G.pvp?137:113,0),radius=G.pvp?34:27;
   if(G.pvp)effect(p,10,p.x,p.y,15,{a:radius,pts:points});
   const clean=optRoad(p,points,115), used=new Set(), origin=personalRound(p);
   const laneVis=tracks(p,points,14,(o,old,now)=>{
     strike(p,e=>tube(e,old,now,radius),6.5,{slot:'Q',seen:used,kb:2});
     if(o.t%6===0)effect(p,9,o.x,o.y,23,{b:0,a:o.a});
   });
   p.rcSafety?.clean();
   p.rcSafety={points,end:start()+108,clean,laneVis,origin,used:false};
   pose(p,'q',14);
 }};
 HK.rcPit={at:7,dur:20,fn:p=>{
   const a=aim(p),q=bound(p.x+a.d*83,p.y+a.s*45);
   if(p.rcPit?.fx)p.rcPit.fx.dead=true;
   const old=p.rcPit={...q,end:start()+420,src:SRC,origin:personalRound(p),repairUsed:false,pulseUsed:false};
   old.fx=effect(p,6,q.x,q.y,420,{tick:o=>{if(!stay(p,old)||p.rcPit!==old||!sameround(p,old.origin))o.dead=true;}});
   pose(p,'e',15);
 }};
 HK.rcRadio={at:5,dur:16,fn:p=>{
   const pit=stay(p,p.rcPit)?p.rcPit:p;
   effect(p,7,pit.x,pit.y,47);
   for(const q of support(p))if(live(q)&&oval(q,p.x,p.y,181,82)){
      gainMeter(q,8,true); if(p.rcRepaired.has(q))q.rcRadioTo=Math.max(q.rcRadioTo||0,start()+120);
      effect(p,7,q.x,q.y-3,21);
   }
   pose(p,'r',13);
 }};
 HK.rcRain={at:7,dur:18,fn:p=>{
   const a=aim(p),o=stay(p,p.rcPit)?p.rcPit:p,points=layLine(o.x,o.y,a.d,a.s,184,32);
   const proof=AUTHORS_COMBAT.issue(p,SRC,'beam','rcRain'),seen=new Set(),radius=24;
   face(p,a.d);pose(p,'f',16);
   effect(p,10,o.x,o.y,18,{a:radius,pts:points});
   tracks(p,points,15,(v,x,y)=>{strike(p,e=>tube(e,x,y,radius),13,{slot:'F',proof,seen,kb:5});if(v.t%4===0)effect(p,9,v.x,v.y,18,{b:2,a:v.a});});
 }};
 const face=(p,d)=>{p.face=d||p.face;};
 HULT.hamilton={draw(){},tick(p){
   if(p.t===3){p.rcDraw={path:[qpos(p)],end:start()+180,start:start(),origin:personalRound(p),guide:null};pose(p,'i',9);}
   if(p.t===6){p.state='idle';p.t=0;}
 }};
 function totalPath(pts){
   return pts.slice(1).reduce((n,q,i)=>n+dist(q,pts[i]),0);
 }
 function snapshotDrawing(p,points,old){
   if(old)for(const o of old)o.dead=true;
   if(points.length<2)return [];
   const stride=Math.max(1,Math.ceil(points.length/50)),draw=points.filter((q,j)=>j%stride===0);
   if(draw.at(-1)!==points.at(-1))draw.push(points.at(-1));
   return visualRoad(p,draw,12,false);
 }
 function closeRelay(p,s){
   if(s.guide)for(const o of s.guide)o.dead=true;
   p.rcDraw=null;
   const len=totalPath(s.path);if(s.path.length<3||len<45)return;
   const prefix=[0];for(let i=1;i<s.path.length;i++)prefix.push(prefix[i-1]+dist(s.path[i-1],s.path[i]));
   const [x,y]=s.path.at(-1);
   p.rcRelay?.clean();
   p.rcRelay={path:s.path,prefix,length:len,at:start(),end:start()+390,origin:s.origin,takers:new Map(),clean:optRoad(p,s.path,390)};
   effect(p,8,x,y,388);
   // A successfully committed team route pauses only its presenter. It cannot
   // claim a target, modify the road, grant immunity, or stop the match clock.
   if(G.pvp){
    if(AUTHORS_COMBAT.capture(p,p.ultTok,()=>false,11))pose(p,'i',12);
    else effect(p,4,p.x,p.y,27);
   }
   sfx('lh-finish');
 }
 function relayTick(p,r){
   if(!stay(p,r)||!sameround(p,r.origin)){r.clean();p.rcRelay=null;return;}
   for(const q of support(p)){
      if(!live(q)||q.z>=36)continue;
      let a=r.takers.get(q);if(a?.done)continue;
      let best=Infinity,pos=0;
      for(let i=1;i<r.path.length;i++){
         const res=projection(r.path[i-1],r.path[i],q.x,q.y);
         const v=lerp(r.prefix[i-1],r.prefix[i],res.t);
         if(a && (v<a.progress-18||v>a.progress+37))continue;
         if(res.d<best-.5 || (Math.abs(res.d-best)<.5&&a&&v>pos)){best=res.d;pos=v;}
      }
      if(best>28){if(a)a.out=true;continue;}
      if(!a){if(r.length-pos<34)continue;r.takers.set(q,{entry:pos,progress:pos,at:0,done:false,out:false});continue;}
      if(a.out&&pos>a.entry+15){r.takers.delete(q);continue;}
      a.out=false;a.at++;a.progress=Math.max(a.progress,pos);
      if(a.at>=7&&pos-a.entry>=31&&pos>=r.length-18){
         a.done=true;restoreHp(q,8/HEAL_BOOST);gainMeter(q,10,true);refund(p,q);effect(p,8,q.x,q.y,20);
      }
   }
 }
 function tickHamilton(p){
   const s=p.rcSafety;
   if(s){
      if(!stay(p,s)||!sameround(p,s.origin)){s.clean();p.rcSafety=null;}
      else if(!s.used)for(const q of support(p))if(live(q)&&road(s.points,20,q)){
        q.barrier=(q.barrier||0)+7;q.barrierT=Math.max(q.barrierT||0,150);refund(p,q);s.used=true;effect(p,8,q.x,q.y,16);break;
      }
   }
   const pit=p.rcPit;
   if(pit){
      if(!stay(p,pit)||!sameround(p,pit.origin)){pit.fx.dead=true;p.rcPit=null;}
      else{
       if(!pit.repairUsed)for(const q of support(p))if(live(q)&&q.hp<q.maxHp&&oval(q,pit.x,pit.y,48,36)){
          restoreHp(q,6/HEAL_BOOST);p.rcRepaired.add(q);refund(p,q);pit.repairUsed=true;effect(p,9,q.x,q.y,27,{b:1,a:p.face});break;
       }
       if(!pit.pulseUsed&&list(p).some(q=>oval(q,pit.x,pit.y,53,37))){
          pit.pulseUsed=true;srcRun(pit.src,()=>strike(p,q=>oval(q,pit.x,pit.y,53,37),6.5,{slot:'E',kb:9}));effect(p,3,pit.x,pit.y,21);
       }
      }
   }
   const d=p.rcDraw;
   if(d){
      if(!sameround(p,d.origin)||!live(p)||!legal()){if(d.guide)for(const o of d.guide)o.dead=true;p.rcDraw=null;}
      else{
       append(p,d.path);
       if(G.frame%6===0)d.guide=snapshotDrawing(p,d.path,d.guide);
       if(p.buf.ult>0){p.buf.ult=0;if(start()>=d.start+18&&totalPath(d.path)>=45)closeRelay(p,d);}
       else if(start()>=d.end)closeRelay(p,d);
      }
   }
   if(p.rcRelay)relayTick(p,p.rcRelay);
 }

 // VERSTAPPEN — late physical steering, a crossed route, real backtracking,
 // and an independent replay of the captured—not extrapolated—inputs.
 HK.rcBrake={at:3,dur:20,move:true,fn:p=>{
   const a=aim(p);p.rcMotion={...a,orig:a.s,change:false};startMove(p);pose(p,'q',17);
 },tick:(p,t)=>{
   const a=p.rcMotion;if(!a||t<4||t>15)return;
   const next=aim(p);
   if(!a.change&&t>=6&&(next.d!==a.d||next.s!==a.s)){a.d=next.d;a.s=next.s;a.change=true;p.rcCorner={d:a.d,s:a.s,at:start()};}
   drive(p,a.d,a.s*(t<7?.65:1),t<7?10.5:8.1);
   if(t===15){effect(p,9,p.x,p.y,20,{b:0,a:a.d});strike(p,e=>oval(e,p.x+a.d*16,p.y,41,30),10,{slot:'Q',side:a.s});}
 }};
 HK.rcInside={at:3,dur:20,move:true,fn:p=>{
   const a=aim(p);p.rcMotion={...a,s:a.s||((p.rcCorner?.s||0)>=0?-1:1),seen:new Set()};startMove(p);pose(p,'e',18);
   if(G.pvp){const pts=[qpos(p)];for(let i=0;i<13;i++){const [x,y]=pts.at(-1),q=bound(x+p.rcMotion.d*8.7,y+p.rcMotion.s*8.7*.46);pts.push([q.x,q.y]);}effect(p,10,p.x,p.y,15,{a:36,pts});}
 },tick:(p,t)=>{
   const a=p.rcMotion;if(!a||t<4||t>16)return;
   const [x,y]=drive(p,a.d,a.s,8.7);if(t===9)effect(p,9,p.x,p.y,16,{b:1,a:a.d});strike(p,e=>tube(e,x,y,G.pvp?36:28),8,{slot:'E',side:a.s,seen:a.seen});
 }};
 HK.rcReturn={at:3,dur:21,move:true,fn:p=>{
   const now=qpos(p),saved=p.rcTrail.slice(-18).reverse().filter(x=>dist(x,now)>3);
   const kept=[now];for(const x of saved)if(dist(x,kept.at(-1))>=3)kept.push(x);
   p.rcMotion={path:kept};
   if(kept.length>1)visualRoad(p,kept,15,false);
   startMove(p);pose(p,'r',17);
 },tick:(p,t)=>{
   const a=p.rcMotion;if(!a||t<4||t>15)return;
   const total=a.path.length-1;
   if(!total)return;
   const k=(t-3)/12*total,i=Math.floor(k),u=a.path[i],v=a.path[Math.min(total,i+1)];
   startMove(p);
   if(pinned(p))return;
   const next=bound(lerp(u[0],v[0],k-i),lerp(u[1],v[1],k-i));
   p.face=Math.sign(next.x-p.x)||p.face;p.x=next.x;p.y=next.y;
   if(t===15){effect(p,9,p.x,p.y,23,{b:2,a:p.face});strike(p,e=>oval(e,p.x,p.y,58,34),4,{slot:'R',side:Math.sign(v[1]-a.path[0][1])});effect(p,3,p.x,p.y,14);}
 }};
 HK.rcLock={at:5,dur:23,move:true,fn:p=>{
   const a=aim(p),moving=Math.abs(p.vx)+Math.abs(p.vy)>.8,
     v=moving?{d:Math.sign(p.vx)||a.d,s:Math.sign(p.vy)}:p.rcCorner&&start()-p.rcCorner.at<160?p.rcCorner:a;
   p.rcMotion={d:v.d,s:v.s,seen:new Set(),proof:AUTHORS_COMBAT.issue(p,SRC,'beam','rcLock')};
   startMove(p);pose(p,'f',19);
   // Match the 14 actual movement steps and the collision capsule, not a cosmetic center line.
   const pts=[qpos(p)];
   for(let n=0;n<14;n++){const [x,y]=pts.at(-1),q=bound(x+v.d*10.2,y+v.s*10.2*.46);pts.push([q.x,q.y]);}
   maxRacingGuide(p,pts,16,27);
 },tick:(p,t)=>{
   const a=p.rcMotion;if(!a||t<6||t>19)return;
   const [x,y]=drive(p,a.d,a.s,10.2);if(t===10||t===16)effect(p,9,p.x,p.y,19,{b:3,a:a.d});strike(p,e=>tube(e,x,y,27),18,{slot:'F',proof:a.proof,seen:a.seen,side:a.s,kb:6});
 }};
 HULT.verstappen={draw(){},tick(p){
   if(p.t===3){p.rcRecord={path:[qpos(p)],timed:[qpos(p)],start:start(),end:start()+120,src:p.ultTok,origin:personalRound(p),guide:null};pose(p,'i',9);}
   if(p.t===6){p.state='idle';p.t=0;}
 }};
 function endRecord(p,a){
   p.rcRecord=null;if(a.guide)for(const o of a.guide)o.dead=true;
   if(a.path.length<3||totalPath(a.path)<35)return; // stationary setup consumes the cast but creates no unavoidable point.
   const actual=a.timed.slice(), stage=G.pvp?AUTHORS_COMBAT.capture(p,a.src,q=>road(actual,27,q),actual.length+4):null;
   if(G.pvp&&!stage)return;
   const out=maxRacingGuide(p,actual,actual.length+5,27);
   if(G.pvp){new18UltCueMark(p);pose(p,'i',12);}
   sfx('mv-shadow');
   const seen=new Set();p.rcReplay={start:start(),end:start()+actual.length,src:a.src,stage};
   srcRun(a.src,()=>tracks(p,actual,actual.length-1,(o,x,y)=>{
      if(stage&&!AUTHORS_COMBAT.active(p,stage.proof)){o.dead=true;out();p.rcReplay=null;return;}
      strike(p,q=>tube(q,x,y,27),34,{slot:'I',proof:stage?.proof,stage,seen,ult:true,kb:4});
      if(o.t>=o.life-1){out();p.rcReplay=null;if(stage)AUTHORS_COMBAT.close(p);}
   },true));
 }
 function tickMax(p){
   append(p,p.rcTrail);if(p.rcTrail.length>67)p.rcTrail.shift();
   const a=p.rcRecord;
   if(a){
      if(!sameround(p,a.origin)||!live(p)||!legal()){if(a.guide)for(const o of a.guide)o.dead=true;p.rcRecord=null;}
      else{
         p.buf.ult=0;
         append(p,a.path);a.timed.push(qpos(p));
         if(G.frame%6===0)a.guide=snapshotDrawing(p,a.path,a.guide);
         if(start()>=a.end)endRecord(p,a);
      }
   }
   if(p.rcReplay){p.buf.ult=0;if(start()>p.rcReplay.end+2)p.rcReplay=null;}
 }
 function reset(p){
   p.rcDraw=p.rcRecord=p.rcReplay=p.rcRelay=p.rcPit=p.rcSafety=p.rcMotion=p.rcCorner=null;
   p.rcRepaired=new Set();p.rcTrail=[];p.rcSides=new Map();p.rcPassive=-9999;p.rcRadioTo=0;
 }
 AUTHORS_COMBAT.register('hamilton',{beam:'rcRain',ult:'relay-close',fixedUlt:true,canIntro:()=>false});
 AUTHORS_COMBAT.register('verstappen',{beam:'rcLock',ult:'shadow-replay',actorFree:true,fixedUlt:true,canIntro:()=>false});
 for(const [id,c] of Object.entries(plan)){
   hkHero(id,{ult:c.ult[0],ud:c.ult[2],sig:{
      unit:100,pips:1,name:c.passive[0],desc:c.passive[1],reset,fieldPose:p=>!!activePose(p)||!!maxBasic(p),tick:p=>{
        if(!p.rcTrail)reset(p);
        if(id==='hamilton')tickHamilton(p);else tickMax(p);
        p.sigS=+(G.frame-p.rcPassive>=(id==='hamilton'?420:360));
      }
   },sk:c.sk.map(([key,name,cn,cd,d,type,desc],i)=>[key,name,cd,i===3?50:0,desc,type,[desc,desc,desc]])});
   HERO_ACT_POSE[id]=p=>{
      const basic=maxBasic(p);if(basic){const im=art.verstappen[basic],h=122,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,-w*maxBasicPivot[basic],-h,w,h);return true;}
      const k=activePose(p),i=art[id]?.[k];if(!painted(i))return false;
      const [pivot,ground,bias]=racePoseMeta[id]?.[k]||[.5,.98,1];
      const f=122*bias/i.height;ctx.drawImage(i,-i.width*f*pivot,-i.height*f*ground,i.width*f,i.height*f);return true;
   };
   CINE_PROFILE[id]={beam:.58,ult:0,paintTitle:drawPlaque};
   CINE_F_LOCAL[id]=(p,c)=>picture(p,'car',p.x+p.face*(42+29*c.progress),p.y-18,93,52,Math.sin(c.progress*Math.PI),p.face);
   CINE_ART[id]=(p,c)=>{if(c.slot==='beam')CINE_F_LOCAL[id](p,c);};
   if(id==='verstappen')CINE_ART[id].sound=c=>{if(c.slot==='beam')sfxX('mv-apex',1);};
 }
}
(globalThis.SMOG_DEBUT||=[]).push({roster,install,zhPairs:Object.values(plan).flatMap(c=>[[c.ult[0],c.ult[1]],...c.sk.map(([,en,zh])=>[en,zh])])});
return {active,own,registerFx:()=>registerFx(),prewarmMaxBasics:()=>prewarmMaxBasics()};
})();
