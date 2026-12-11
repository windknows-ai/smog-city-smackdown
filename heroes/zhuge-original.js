'use strict';
const NW_ZHUGE=(()=>{
const id='zhugeliang';
const active=globalThis.SMOG_PRIVATE_ROSTER_PORTS.includes(location.port)&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('newKits')==='private-eighteen-release';
const own=p=>active&&p?.cls===id;
let registerFx=()=>{};
if(!active)return {active,own,registerFx};
const specs=[
 ['zgOx','Wooden Ox','木牛入阵',420,0,'CONTROL','Send the wooden ox to a directed waypoint. The arrival tugs nearby enemies toward the lure.'],
 ['zgFlags','Twin Standards','双旗',570,0,'CONTROL','Plant two banners. Each enemy’s first transverse crossing roots for 1.5 seconds.'],
 ['zgWind','Borrow the East Wind','借东风',600,0,'CONTROL','Push nearby enemies sideways, shift a banner the same way and draw in PvE smog.'],
 ['zgFire','Wind-fed Fire','顺风火计',810,50,'DAMAGE','Burn the active banner line. During warning, press a ready R once to pivot the line and restart its warning.']];
const ult=['Eight Gates','八门开合','Outline four edges and two clearly open exits. Press I once to swap the open sides. A closed gate punishes each distinct enemy only on crossing. Open exits stay safe.'];
const roster=[{id,name:'ZHUGE LIANG',zh:'诸葛亮',title:'The Patient Strategist',col:'#82dfca',hp:102,style:'fist',el:'nature',roleIndex:2,arch:'control',dmg:1,armor:1,field:'Smog City Arena',bio:'A fictional strategist who reads movement and leaves an intentional exit.'}];
function install(){
 const pvp=()=>G.pvp?.st==='fight';
 const legal=()=>!G.pvp||pvp();
 const at=()=>G.frame;
 const pos=o=>[o.x,o.y];
 const lim=(x,y)=>[clamp(x,34,W-34),clamp(y,GT+12,GB)];
 const aim=p=>({x:(+!!p.inp.held.right-+!!p.inp.held.left)||p.face,y:+!!p.inp.held.down-+!!p.inp.held.up});
 const dx=(a,b)=>Math.hypot(a[0]-b[0],(a[1]-b[1])*1.45);
 const near=(e,x,y,rx,ry)=>(e.z||0)<=43&&Math.hypot((e.x-x)/rx,(e.y-y)/ry)<=1;
 const low=e=>live(e)&&!e.netGone&&(e.z||0)<=43;
 const rosterTargets=p=>G.pvp?G.players.filter(q=>q!==p&&!sameSide(p,q)&&low(q)):G.enemies.filter(low);
 const readyTarget=(q,ignoreDash=false)=>!G.pvp||pvpHittable(q,ignoreDash);
 const capped=(p,v,life=90)=>{
   if(!p.zg||!legal()||!live(p)||p.netGone)return null;
   return {v,until:at()+life,room:G,round:G.pvp?.round,uid:p.uid};
 };
 const active=(p,a)=>a&&a.room===G&&a.round===G.pvp?.round&&a.uid===p.uid&&a.until>=at()&&live(p)&&legal()&&!p.netGone;
 const sign=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const dot=(a,b,q)=>((q[0]-a[0])*(b[0]-a[0])+(q[1]-a[1])*(b[1]-a[1]))/(Math.pow(b[0]-a[0],2)+Math.pow(b[1]-a[1],2)||1);
 function crossing(a,b,x,y){
   const z=sign(a,b,x),w=sign(a,b,y);
   if(Math.abs(z)<.0001||z*w>0||dx(x,y)<.12||Math.abs(z-w)<.0001)return false;
   const f=clamp(z/(z-w),0,1), hit=[lerp(x[0],y[0],f),lerp(x[1],y[1],f)],r=dot(a,b,hit);
   return r>=-.04&&r<=1.04;
 }
 const tube=(e,a,b,r)=>{
   const q=pos(e),f=clamp(dot(a,b,q),0,1);
   return (e.z||0)<47&&dx(q,[lerp(a[0],b[0],f),lerp(a[1],b[1],f)])<=r;
 };
 const poseMeta={"q":[0.5,0.985,1],"e":[0.52,0.985,0.83],"r":[0.48,0.985,1],"f":[0.49,0.985,0.94],"i":[0.53,0.985,1]};
 const art={};for(const k of ['q','e','r','f','i','ox','flag','wind','fire','open','closed','plaque','embers','command']){
    const i=new Image();i.decoding='async';i.src='zhuge-art/'+k+'.webp';art[k]=i;
 }
 const paintReady=i=>i?.complete&&i.naturalWidth;
 function paint(k,x,y,w,h,fade=1,d=1,angle=0){
   const i=art[k];if(!paintReady(i)||fade<=0)return false;
   const f=Math.min(w/i.width,h/i.height);
   ctx.save();ctx.translate(x,y);if(angle)ctx.rotate(angle);ctx.scale(d,1);ctx.globalAlpha*=fade;
   ctx.drawImage(i,-i.width*f*.5,-i.height*f*.5,i.width*f,i.height*f);ctx.restore();return true;
 }
 const fx=(p,r,x,y,life,more={})=>hkFx({kind:[0,1,3,5,6,7,8].includes(r)?'zhuge-floor':'zhuge-front',by:p,r,x,y,life,pvpRound:G.pvp?.round,...more});
 function title(p,name,cue){
   const i=art.plaque;if(!paintReady(i))return false;
   const t=clamp(cue.progress,0,1),u=1-Math.pow(1-Math.min(1,t*9),3),exit=clamp((t-.8)/.2,0,1);
   const major=cue.slot==='ult',y=G.training?122:G.players.length>2?145:94;
   const w=major?165:146,h=w*i.height/i.width;
   ctx.save();ctx.globalAlpha*=(.23+.77*u)*(1-exit);
   ctx.translate(16+w*.5-(cue.reducedMotion?0:(1-u)*23+exit*14),y);
   ctx.drawImage(i,-w/2,-h/2,w,h);
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+(major?21:18)+'px "Segoe UI","Microsoft YaHei",sans-serif';
   ctx.fillStyle='#fff6d9';ctx.strokeStyle='#1d2c2f';ctx.lineWidth=2.5;ctx.strokeText(name,0,0,w*.76);ctx.fillText(name,0,0,w*.76);
   ctx.restore();return true;
 }
 function draw(o){
   const p=o.by;if(!p)return;
   const vanish=Math.min(1,(o.life-o.t)/6),appear=Math.min(1,(o.t+1)/6),alpha=vanish*appear;
   switch(o.r){
    case 0: paint('ox',o.x,o.y-31,115,74,alpha,o.a||1);break;
    case 1: paint('flag',o.x,o.y-44,50,98,alpha,o.a||1);break;
    case 2: paint('wind',o.x,o.y-23,115,53,alpha,o.a||1,o.z||0);break;
    case 3:case 5:case 6:{
      if(o.px===undefined)return;
      const a=[o.x,o.y],b=[o.px,o.py],s=dx(a,b),angle=Math.atan2(o.py-o.y,o.px-o.x);
      if(o.r===3){ // solid guides are gameplay, not skill-body art
       ctx.save();ctx.globalAlpha*=alpha*.67;ctx.strokeStyle=o.a?'#ffe088':'#74ddd1';ctx.lineWidth=2;ctx.setLineDash(o.a?[]:[5,7]);ctx.beginPath();ctx.moveTo(o.x,o.y);ctx.lineTo(o.px,o.py);ctx.stroke();ctx.restore();
      }
      if(o.r===5){
       for(let i=0;i<Math.ceil(s/63);i++){const k=clamp((i+.55)*63/s,0,1);
         const f=clamp((o.t-i*1.3)/4,0,1);paint('fire',lerp(o.x,o.px,k),lerp(o.y,o.py,k)-12,89,55,vanish*f,1,angle*.36);}
      }
      if(o.r===6){
        const x=(o.x+o.px)*.5,y=(o.y+o.py)*.5;
        const f=s<90?.83:1;paint(o.a?'open':'closed',x,y-23,103*f,73*f,alpha,1,angle*.18);
        ctx.save();ctx.globalAlpha*=alpha*.6;ctx.strokeStyle=o.a?'#9bfaac':'#ffcc90';ctx.lineWidth=o.a?1.5:2.5;ctx.setLineDash(o.a?[6,6]:[]);ctx.beginPath();ctx.moveTo(o.x,o.y);ctx.lineTo(o.px,o.py);ctx.stroke();ctx.restore();
      }
      break;
    }
    case 4: paint('embers',o.x,o.y-15,89,65,alpha,o.a||1);break;
    case 7: paint('command',o.x,o.y-21,96,59,alpha,o.a||1);break;
    case 8: paint('wind',o.x,o.y-15,85,41,alpha*.74,o.a||1,o.z||0);break;
    case 9: if(G.pvp)title(p,L(ult[0]),{slot:'ult',progress:clamp(o.t/o.life,0,1),reducedMotion:CINE_MOTION.matches});break;
   }
 }
 registerFx=()=>{hkKind('zhuge-floor',draw,false);hkKind('zhuge-front',draw,true);};
 const poseKeys=['q','e','r','f','i'];
 function pose(p,k,life){
   for(const o of G.hk||[])if(o.by===p&&o.kind==='zhuge-front'&&o.r===10)o.dead=true;
   fx(p,10,p.x,p.y,life,{a:poseKeys.indexOf(k)});
 }
 function poseKey(p){
   if(['hurt','held','down'].includes(p.state))return null;
   const c=pvpCinematicView();
   if(c?.slot==='beam'&&c.uid===p.uid&&c.player===p.idx)return 'f';
   const q=G.hk?.filter(o=>o.by===p&&o.kind==='zhuge-front'&&o.r===10&&!o.dead).at(-1);
   return q?poseKeys[q.a]:null;
 }
 function impact(p,q,amount,{slot='',kb=0,dir=1,root=0,proof,stage,noFlare=false}={}){
   if(!readyTarget(q,!!proof))return false;
   const hp=q.hp,barrier=q.barrier||0,guarded=q.isP&&q.guard>0&&dir===-q.face;
   hkHit(p,q,{dmg:amount/(G.pvp?.48:1),stun:root?6:11,kb,el:elOf(p),hs:root?0:1,
       ult:slot==='I',authoredContact:proof,noMeter:slot==='I'},dir);
   if(stage)AUTHORS_COMBAT.remember(p,q,proof);
   if(q.hp>=hp&&(q.barrier||0)>=barrier)return false;
   if(root&&!guarded&&q.hp<hp){const n=bossy(q)?Math.min(root,18):root;if(pinE(q,null,n,n,!!proof))q.rooted=Math.max(q.rooted||0,n*(G.pvp?2:1));}
   const mark=p.zg.marks.get(q);
   if(slot!=='I'&&mark>=at()&&at()-p.zg.reward>=480){
      gainMeter(p,4,true);p.zg.reward=at();p.zg.marks.delete(q);
   }
   if(!noFlare)fx(p,4,q.x,q.y,16,{a:dir});
   return true;
 }
 function trim(o){if(o)o.dead=true;}
 function flagPair(p,a,b){
    const f=capped(p,{a,b,seen:new Set(),prev:new Map(),src:SRC},309);
    if(!f)return null;
    f.v.arts=[fx(p,1,a[0],a[1],310,{a:1}),fx(p,1,b[0],b[1],310,{a:-1}),fx(p,3,a[0],a[1],310,{px:b[0],py:b[1]})];
    return f;
 }
 function moveFlag(p){
   const f=p.zg.flags;if(!active(p,f))return;
   const v=f.v;const dir=aim(p);
   // Move one standard, retaining the endpoints' old team ownership and cast.
   v.b=lim(v.b[0]+dir.x*29,v.b[1]+(dir.y||1)*41);
   v.prev.clear();
   for(const art of v.arts.slice(1)){if(art.r===1){art.x=v.b[0];art.y=v.b[1];}else{art.px=v.b[0];art.py=v.b[1];art.a=0;}}
 }
 function wind(p){
   const s=aim(p);moveFlag(p);
   for(const q of rosterTargets(p))if(near(q,p.x,p.y,126,54)){
      impact(p,q,3.2,{slot:'R',dir:s.x,kb:6,noFlare:true});
   }
   if(!G.pvp){
     for(const m of G.mols||[])if(!m.dead&&dx(pos(p),pos(m))<=238){
       const x=p.x+s.x*24,y=p.y+s.y*19;m.suck=p;m.vx=clamp((x-m.x)*.08,-7,7);m.vy=clamp((y-m.y)*.08,-7,7);
     }
   }
   fx(p,2,p.x+s.x*52,p.y,20,{a:s.x,z:s.y*.28});
 }
 HK.zgOx={at:6,dur:19,fn:p=>{
   const s=aim(p),[ex,ey]=lim(p.x+s.x*152,p.y+s.y*51),x=p.x,y=p.y;
   pose(p,'q',15);sfx('zhugeliang-skill-q');
   fx(p,0,x,y,65,{a:s.x,px:ex,py:ey,tick:o=>{
     if(!live(p)||p.netGone||!legal()){o.dead=true;return;}
     const t=clamp(o.t/30,0,1);o.x=lerp(x,ex,t);o.y=lerp(y,ey,t);
     if(o.t!==30)return;
     fx(p,7,ex,ey,26);
     for(const q of rosterTargets(p))if(near(q,ex,ey,67,41)){
       const dir=Math.sign(ex-q.x)||s.x;
       if(impact(p,q,6.4,{slot:'Q',dir,kb:3.5,noFlare:true})&&Math.abs(ey-q.y)>3)q.vy+=clamp((ey-q.y)*.078,-3,3);
     }
   }});
 }};
 HK.zgFlags={at:7,dur:19,fn:p=>{
   const d=aim(p),center=lim(p.x+d.x*96,p.y+d.y*32);
   p.zg.flags?.v.arts.forEach(trim);
   const a=lim(center[0]-30*d.y,center[1]-55),b=lim(center[0]+30*d.y,center[1]+55);
   p.zg.flags=flagPair(p,a,b);
   pose(p,'e',15);sfx('zhugeliang-skill-e');
 }};
 HK.zgWind={at:5,dur:17,fn:p=>{pose(p,'r',14);sfx('zhugeliang-skill-r');wind(p);}};
 function firePath(p){
   const s=aim(p),f=p.zg.flags;
   if(active(p,f))return [f.v.a.slice(),f.v.b.slice()];
   return [pos(p),lim(p.x+s.x*172,p.y+s.y*64)];
 }
 function fireGuide(p,f){
   const [a,b]=f.path;trim(f.sign);
   f.sign=fx(p,3,a[0],a[1],22,{px:b[0],py:b[1]});
 }
 HK.zgFire={at:3,dur:34,fn:p=>{
   const o=p.zg.fire={path:firePath(p),source:SRC,proof:AUTHORS_COMBAT.issue(p,SRC,'beam','zgFire'),go:18,turn:false};
   fireGuide(p,o);pose(p,'f',30);sfx('zhugeliang-skill-f');
 },tick:(p,t)=>{
   const o=p.zg.fire;if(!o)return;
   if(!o.turn&&t>=5&&t<=13&&p.buf.vac>0&&(G.training?.noCooldown||!(p.cds.vac>0))){
      p.buf.vac=0;o.turn=true;
      if(!G.training?.noCooldown)p.cds.vac=600;
      p.cdMax.vac=600; if(G.pvp)pst(p).casts[2]++;
      srcRun(mkSrc(p,'vac'),()=>wind(p));
      const f=firePath(p),s=aim(p);
      if(!active(p,p.zg.flags))f[1]=lim(f[1][0],f[1][1]+(s.y||1)*52);
      o.path=f;o.go=Math.max(18,t+13);fireGuide(p,o);
   }
   if(t===o.go){
      const [a,b]=o.path;
      pose(p,'f',9);trim(o.sign);fx(p,3,a[0],a[1],11,{px:b[0],py:b[1],a:1});
      fx(p,5,a[0],a[1],21,{px:b[0],py:b[1]});
      for(const q of rosterTargets(p))if(tube(q,a,b,35)){
         impact(p,q,14.4,{slot:'F',proof:o.proof,dir:Math.sign(q.x-p.x)||p.face,kb:3.5});
      }
      if(t<25)p.t=25; // same post-impact recovery whichever warning duration was necessary, no extra old windup.
      p.zg.fReleaseCast=p.castF;p.zg.fReleaseT=p.t;
      p.zg.fire=null;
   }
 }};
 function checkFlags(p){
   const f=p.zg.flags;if(!f)return;
   if(!active(p,f)){f.v.arts.forEach(trim);p.zg.flags=null;return;}
   const v=f.v;
   for(const q of rosterTargets(p)){
      const prev=v.prev.get(q),now=pos(q);v.prev.set(q,now);
      if(!prev||v.seen.has(q)||!crossing(v.a,v.b,prev,now))continue;
      if(!readyTarget(q))continue;
      v.seen.add(q);srcRun(v.src,()=>impact(p,q,8,{slot:'E',dir:p.face,kb:0,root:90,noFlare:true}));
      fx(p,7,q.x,q.y,18);
   }
 }
 function outline(v){
   return [
    [[v.l,v.t],[v.r,v.t]],[[v.r,v.t],[v.r,v.b]],[[v.l,v.b],[v.r,v.b]],[[v.l,v.t],[v.l,v.b]]
   ];
 }
 const isOpen=(v,i)=>i%2===v.open;
 function inside(v,q){return q[0]>v.l+.1&&q[0]<v.r-.1&&q[1]>v.t+.1&&q[1]<v.b-.1;}
 function signGate(p,g,dispose=false){
   const v=g.v;v.labels?.forEach(trim);
   if(dispose)return;
   v.labels=v.edges.map(([a,b],i)=>fx(p,6,a[0],a[1],Math.max(12,g.until-at()),{px:b[0],py:b[1],a:isOpen(v,i)?1:0}));
 }
 function formation(p){
   const x=clamp(p.x,125,W-125),y=clamp(p.y,GT+55,GB-48);
   const v={l:x-106,r:x+106,t:y-48,b:y+48,open:1,turned:false,spent:new Set(),pending:[],prev:new Map(),source:p.ultTok,stage:null};
   v.edges=outline(v);
   for(const q of rosterTargets(p))v.prev.set(q,pos(q));
   if(p.zg.gates)signGate(p,p.zg.gates,true);
   const g=p.zg.gates=capped(p,v,285);signGate(p,g);pose(p,'i',13);sfx('zhugeliang-skill-i');fx(p,7,x,y,21);
 }
 HULT[id]={draw(){},tick(p){
   if(p.t===4)formation(p);
   if(p.t===14){p.state='idle';p.t=0;}
 }};
 function beginClosure(p,g){
   const v=g.v;
   if(!v.pending.length||v.stage)return;
   const snapshot=new Set(v.pending.splice(0).filter(q=>readyTarget(q,true)&&low(q)&&!v.spent.has(q)));
   if(!snapshot.size)return;
   const stage=G.pvp?AUTHORS_COMBAT.capture(p,v.source,q=>snapshot.has(q),11):null;
   if(G.pvp&&!stage){v.pending.push(...snapshot);return;}
   if(G.pvp)fx(p,9,p.x,p.y,31);
   const permitted=stage?[...stage.targets.keys()]:[...snapshot];
   v.stage=stage;
   srcRun(v.source,()=>{
      fx(p,7,p.x,p.y,13,{tick:o=>{
        if(o.t!==7)return;
        if(stage&&!AUTHORS_COMBAT.active(p,stage.proof)){v.stage=null;return;}
        for(const q of permitted){
           if(!low(q)||v.spent.has(q))continue;
           if(stage)AUTHORS_COMBAT.freeze(q);
           v.spent.add(q);
           impact(p,q,25.6,{slot:'I',proof:stage?.proof,stage,root:90,dir:Math.sign(q.x-p.x)||p.face,kb:0});
        }
        if(stage)AUTHORS_COMBAT.close(p);
        v.stage=null;
      }});
   });
 }
 function tickGates(p){
   const g=p.zg.gates;if(!g)return;
   if(!active(p,g)||p.ultTok!==g.v.source){signGate(p,g,true);p.zg.gates=null;return;}
   const v=g.v;
   if(p.state!=='ult'&&p.buf.ult>0){
      p.buf.ult=0;
      if(!v.turned&&!v.stage){v.turned=true;v.open=1-v.open;signGate(p,g);pose(p,'i',12);fx(p,7,p.x,p.y,19);}
   }
   for(const q of rosterTargets(p)){
      const now=pos(q),prev=v.prev.get(q);v.prev.set(q,now);
      if(!prev)continue;
      for(const [i,[a,b]] of v.edges.entries()){
         if(!crossing(a,b,prev,now))continue;
         if(isOpen(v,i)){
           if(inside(v,prev)&&!inside(v,now))p.zg.marks.set(q,at()+320);
         }else if(!v.spent.has(q)&&!v.pending.includes(q)&&!v.stage?.targets.has(q))v.pending.push(q);
      }
   }
   beginClosure(p,g);
 }
 function fresh(){return {flags:null,fire:null,gates:null,marks:new Map(),reward:-9999};}
 AUTHORS_COMBAT.register(id,{beam:'zgFire',ult:'gate-closure',repeatedStage:true,actorFree:true,fixedUlt:true,canIntro:()=>false});
 hkHero(id,{ult:ult[0],ud:ult[2],sig:{unit:100,name:'Read the Exit',desc:'When an enemy leaves a gate you intentionally kept open, land another skill on them to regain 4 energy, once per 8 seconds.',pips:1,
    reset:p=>{p.zg=fresh();},fieldPose:p=>!!poseKey(p),
    tick:p=>{
      if(!p.zg)p.zg=fresh();
      checkFlags(p);tickGates(p);p.sigS=+(at()-p.zg.reward>=480);
    }},sk:specs.map(([key,en,zh,cd,cost,type,des])=>[key,en,cd/1.3,cost,des,type,[des,des,des]])});
 HERO_ACT_POSE[id]=p=>{
    const k=poseKey(p),i=art[k];if(!paintReady(i))return false;
    const [pivot,ground,bias]=poseMeta[k]||[.5,.988,1];
    const s=122*bias/i.height;ctx.drawImage(i,-s*i.width*pivot,-s*i.height*ground,s*i.width,s*i.height);return true;
 };
 CINE_PROFILE[id]={beam:.56,ult:0,paintTitle:title};
 CINE_F_LOCAL[id]=(p,c)=>paint('wind',p.x+p.face*(41+c.progress*21),p.y-p.z-18,110,54,Math.sin(c.progress*Math.PI),p.face);
 CINE_ART[id]=(p,c)=>{if(c.slot==='beam')CINE_F_LOCAL[id](p,c);};
}
(globalThis.SMOG_DEBUT||=[]).push({roster,install,zhPairs:[[ult[0],ult[1]],...specs.map(([,en,zh])=>[en,zh])]});
return {active,own,registerFx:()=>registerFx()};
})();
