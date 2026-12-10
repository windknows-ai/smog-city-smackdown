'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('puppeteer-core');
(async()=>{const b=await P.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const p=await b.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(process.argv[2]||'http://127.0.0.1:53279/');await p.waitForFunction(()=>SPR.mrbeast?.naturalWidth&&Object.values(MB_BATTLE_ART.world).every(i=>i.naturalWidth));
const proof=await p.evaluate(()=>{
 const evidence={range:{},timing:{},combo:{},pose:{},sound:{},basics:{}},normal=CINE_PROFILE.mrbeast;delete CINE_PROFILE.mrbeast;
 const sounds=[],sfx0=sfx;sfx=(n,...args)=>{if(n.startsWith('mb-')||n.startsWith('sk_mb')||n==='boom')sounds.push({t:G.frame,n,own:typeof HERO_SFX[n]==='function'});return sfx0(n,...args);};
 function seed(pvp,slot='gale'){
   toTitle();startTraining('mrbeast',pvp);Object.assign(G.training,{invincible:false,collapsed:true,noCooldown:false,unlimitedEnergy:false,level:1});
   const a=G.players[0],e=G.training.target,y=(GT+GB)/2,x=slot==='ult'?120:300;
   Object.assign(a,{x,y,face:1,hp:80,maxHp:150,meter:slot==='ult'?ultCost(1,a):175,z:0,state:'idle'});
   Object.assign(e,{x:x+34,y,z:0,face:-1,hp:800,maxHp:800,inv:0,vx:0,vy:0});
   return {a,e,x,y};}
 function tick(){step();}
 function push(q,k){q.buf[k]=5;tick();q.buf[k]=0;}
 function hp(o){return o.hp+(o.barrier||0)+(o.tileHp||0);}
 for(const pv of [false,true]){
   const {a,e}=seed(pv);for(let i=0;i<15;i++)tick();const k=pv?5:10;const before=sigOf(a).dmg(a);const hits=[];
   for(let i=0;i<k;i++){
      e.inv=0;e.brk=false;e.state=pv?'idle':'move';e.z=e.vz=0;
      const was=hp(e);
      if(pv)hitPvP(e,{...ATK.L1,by:a,kb:0},1);else hitEnemy(e,{...ATK.L1,by:a,kb:0},1);
      hits.push(was-hp(e));tick();
   }
   const ready=sigOf(a).dmg(a),count=pv?a.pc:G.combo;
   let after=ready;
   if(pv){hitPvP(a,{...ATK.L1,by:e,kb:0},-1);after=sigOf(a).dmg(a);}
   else{for(let i=0;i<140;i++)tick();after=sigOf(a).dmg(a);}
   evidence.combo[pv?'pvp':'pve']={before,ready,count,after,hits};
 }
 for(const pv of [false,true])for(const k of ['gale','root','vac','beam','ult']){
   const prefix=`${pv?'pvp':'pve'}/${k}`;
   const off={gale:100,root:200,vac:90,beam:150,ult:120}[k];
   const location={on:[off,0,0],depth:[off,75,0],high:[off,0,115],edge:[k==='ult'?641:k==='root'?330:k==='gale'?205:k==='beam'?312:226,0,0]};
   for(const [mode,[dx,dy,z]] of Object.entries(location)){
      const {a,e,x,y}=seed(pv,k),fx0=G.frame,sound0=sounds.length,energy=a.meter,states=[],keys=new Set(),hits=[],events=new Set();
      const ex=x+dx,ey=Math.min(GB,y+dy);const oldHp=hp(e);Math.random=()=>k==='root'?.99:.61;
      function put(){e.x=ex;e.y=ey;e.z=z;e.vz=e.vx=e.vy=0;if(z)e.inv=0;}
      put();push(a,k);
      let entered=a.state==='cast'||a.state==='ult',exit=null,cd=a.cds[k]??a.ultCool;
      for(let i=0;i<(k==='vac'?195:265);i++){
        put();const before=hp(e);tick();const f=G.frame-fx0;
        const stage=a.state==='cast'||a.state==='ult';
        if(stage)entered=true;
        if(!stage&&entered&&exit===null)exit=f;
        if(hp(e)<before)hits.push([f,before-hp(e)]);
        const pose=MB_BATTLE_ART.poseKey(a);if(pose)keys.add(pose);
        for(const o of G.hk)if(o.by===a)events.add(o.kind+'/'+o.r);
        if(k==='vac'&&i===22){const pot=G.hk.find(o=>o.kind==='sapling'&&o.by===a);if(pot){a.x=pot.x+(mode==='edge'?83:0);a.y=pot.y;}}
        if(k==='gale'&&i===29&&mode==='on'){const bill=G.hk.find(o=>o.kind==='bill'&&o.by===a);if(bill){a.x=bill.x;a.y=bill.y;}}
      }
      const row={x:dx,y:ey-y,z,hp:oldHp-hp(e),selfHeal:a.hp-80,received:energy-a.meter,cd,exit,hits,keys:[...keys],events:[...events]};
      evidence.range[prefix+'/'+mode]=row;
      if(mode==='on'){evidence.timing[prefix]={exit,firstHit:hits[0]?.[0]??null,lastHit:hits.at(-1)?.[0]??null,poses:[...keys],returnsBase:MB_BATTLE_ART.poseKey(a)===''};evidence.sound[prefix]=sounds.slice(sound0).map(o=>({...o,t:o.t-fx0}));}
   }
 }
 {
   const {a,e}=seed(true);const rows=[];
   for(const attack of ['L1','L2','L3','H']){
     e.guard=60;e.face=-1;e.inv=0;e.state='idle';const before=hp(e);hitPvP(e,{...ATK[attack],by:a},1);rows.push({attack,guardDamage:before-hp(e)});
     e.guard=0;e.state='idle';const open=hp(e);hitPvP(e,{...ATK[attack],by:a},1);rows.at(-1).openDamage=open-hp(e);
   }evidence.basics.guard=rows;
 }
 const renderer={el:MB_BATTLE_ART.images};
 const actualPose={rush:['mbcash',7],box:['mbbox',8],plant:['mbtrees',9],buzzer:['mblast',5],rally:[null,28],point:[null,7]};
 for(const [id,[cast,t]] of Object.entries(actualPose)){
   const {_a}= { _a:G.players[0] };Object.assign(_a,{state:cast?'cast':'ult',cast,t});const seen=[];
   const g={save(){},restore(){},translate(x,y){seen.push(['translate',x,y]);},scale(){},rotate(){},globalAlpha:1,drawImage(im,x,y,w,h){seen.push(['draw',im.naturalWidth,im.naturalHeight,x,y,w,h]);}};
   if(!MB_BATTLE_ART.body(g,_a))throw Error('owned pose not drawn '+id);
   const d=seen.find(v=>v[0]==='draw');evidence.pose[id]={key:MB_BATTLE_ART.poseKey(_a),height:d.at(-1),stock:SPR_H,foot:d.at(-3)+d.at(-1),ratio:d.at(-2)/d.at(-1),nativeRatio:d[1]/d[2],translate:seen[0]};
 }
 CINE_PROFILE.mrbeast=normal;return evidence;
});
const dest=process.argv[3];if(dest)fs.writeFileSync(dest,JSON.stringify(proof,null,2));console.log(JSON.stringify({combo:proof.combo,pose:proof.pose,timing:proof.timing,range:Object.fromEntries(Object.entries(proof.range).map(([k,v])=>[k,[v.hp,v.selfHeal,v.cd]])),basics:proof.basics,sound:proof.sound},null,2));assert.deepEqual(errors,[]);
for(const [mode,val] of Object.entries(proof.combo)){assert.equal(val.ready,1.05);assert.equal(val.after,1);assert.equal(val.count,mode==='pvp'?5:10);}
for(const v of Object.values(proof.pose)){assert.ok(Math.abs(v.height-v.stock)<=10);assert.equal(v.foot,0);assert.ok(Math.abs(v.ratio-v.nativeRatio)<1e-7);}
for(const v of Object.values(proof.timing)){assert.ok(v.returnsBase&&v.poses.length>=2&&v.exit>0);}
for(const m of ['pve','pvp']){
 for(const k of ['gale','root','beam','ult']){assert.ok(proof.range[m+'/'+k+'/on'].hp>0);assert.equal(proof.range[m+'/'+k+'/edge'].hp,0);assert.ok(proof.range[m+'/'+k+'/high'].hp>0);}
 assert.ok(proof.range[m+'/vac/on'].selfHeal>0);assert.equal(proof.range[m+'/vac/edge'].selfHeal,0);
 assert.ok(proof.range[m+'/gale/on'].selfHeal>0);
 assert.ok(proof.sound[m+'/root'].some(v=>v.n==='mb-box-blast'&&v.own&&v.t===proof.timing[m+'/root'].firstHit));
 assert.ok(proof.sound[m+'/beam'].some(v=>v.n==='mb-finish'&&v.own&&v.t===proof.timing[m+'/beam'].firstHit));
}
for(const v of proof.basics.guard)assert.ok(v.guardDamage>0&&v.guardDamage<v.openDamage);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
