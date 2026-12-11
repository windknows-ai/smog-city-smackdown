'use strict';
const A=require('node:assert/strict'),pw=require('puppeteer-core');
const u=process.argv[2]||'http://127.0.0.1:53973/';
A.equal(new URL(u).hostname,'127.0.0.1');
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--autoplay-policy=no-user-gesture-required']});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.42;});await p.goto(u);
 await p.evaluate(()=>warmCombatFighter('wukong'));await p.waitForFunction(()=>SPRK.wukong?.[2]?.naturalWidth&&['wu-staff','wu-nimbus','wu-basalt'].every(fxOk),{polling:55});
 const result=await p.evaluate(()=>{
  const prep=(pvp,face=1,dist=45,z=0)=>{toTitle();startTraining('wukong',pvp);Object.assign(G.training,{collapsed:true,level:1,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});G.wipe=G.shake=G.flash=G.hurtFlash=0;G.truck=null;G.truckT=99999;
   const [p]=G.players,e=G.training.target,x=470,y=(GT+GB)/2;ME=p;
   Object.assign(p,{x,y,z,face,inv:0,vx:0,vy:0,vz:0,state:z?'jump':'idle',hp:125,maxHp:125,meter:100,sy:1});
   Object.assign(e,{x:x+face*dist,y,z,face:-face,inv:0,vx:0,vy:0,vz:0,state:pvp?'idle':'move',hp:900,maxHp:900});return {p,e,x,y};};
  const trace=[],passive=[],guard=[];
  for(const pvp of [true,false])for(const face of [-1,1])for(const id of ['L1','L2','L3','H','HC','A1']){
   const {p,e}=prep(pvp,face,43,id==='A1'?40:0),rows=[], sounds=[],draw=ctx.drawImage, orig=sfx;
   sfx=k=>{sounds.push(k);return orig(k);};
   try{
    render();startAtk(id);
    for(let i=1;i<=17;i++){const t=p.t;const hp=e.hp;step();
     if(p.state!=='atk'||p.t<ATK[id].a0||p.t>ATK[id].a1+2)continue;
     const found=[];ctx.drawImage=function(im,...args){if(im===SPR.wukong||SPRK.wukong?.includes(im)){const T=this.getTransform();const [x,y,w,h]=args.slice(-4);found.push({src:im.src.split('/').pop(),h,alpha:this.globalAlpha,foot:T.transformPoint({x:0,y:y+h}).y});}return draw.call(this,im,...args);};
     try{G.flash=G.hurtFlash=G.shake=0;render();}finally{ctx.drawImage=draw;}
     rows.push({i,t:p.t,damage:Math.round((hp-e.hp)*100)/100,found});
    }
   }finally{sfx=orig;ctx.drawImage=draw;}
   trace.push({pvp,face,id,damage:Math.round((900-e.hp)*100)/100,rows,sounds});
  }
  for(const pvp of [true,false]){
   const s=prep(pvp,1,43,43),{p,e,x,y}=s;startAtk('A1');for(let i=0;i<14&&e.hp===900;i++)step();
   const aired=p.wuTalent-G.frame;
   const reset=()=>{Object.assign(p,{x,y,z:0,vz:0,vx:0,state:'idle',inv:0});Object.assign(e,{x:x+43,y,z:0,vx:0,vz:0,state:pvp?'idle':'move',inv:0,hp:900,maxHp:900});G.hitstop=0;G.combo=0;G.comboT=0;};
   const hit=()=>{reset();startAtk('L1');for(let i=0;i<14&&e.hp===900;i++)step();return 900-e.hp;};
   const buffed=hit(),remaining=p.wuTalent,raw=hit();passive.push({pvp,aired,buf:buffed,raw,remaining,ratio:buffed/raw});
  }
    for(const pvp of [true,false]){
   const {p,e}=prep(pvp,1),orig=sfx,sounds=[];sfx=k=>{sounds.push(k);return orig(k);};
   try{
    if(pvp){e.guard=120;hitPvP(e,{...ATK.L1,by:p},1);}
    else{e.state='move';e.shield=39;hitEnemy(e,{...ATK.L1,by:p},1);}
   }finally{sfx=orig;}
   guard.push({pvp,sounds,damage:900-e.hp,shield:e.shield||0});
  }
  return {trace,passive,guard};
 });
 console.log(JSON.stringify(result));for(const t of result.trace){A.ok(t.damage>0,JSON.stringify(t));A.ok(t.rows.some(r=>r.found.some(x=>x.src==='wukong_h.webp')),JSON.stringify(t));}
 for(const t of result.passive){ A.equal(t.aired,180);A.equal(t.remaining,0);A.ok(Math.abs(t.ratio-1.2)<.02,JSON.stringify(t)); }
 if(process.env.WU_BASICS_ASSERT)A.ok(result.guard.every(r=>r.sounds.includes("wu-staff-hit-guard")&&(r.pvp?r.damage>0:r.damage===0&&r.shield<39)),JSON.stringify(result.guard));
 if(process.env.WU_BASICS_ASSERT)for(const t of result.trace){A.ok(t.rows.every(r=>r.found.length===1),JSON.stringify({id:t.id,face:t.face,pvp:t.pvp,bodies:t.rows.map(r=>r.found.map(f=>f.src))}));A.ok(t.sounds.some(s=>s.startsWith('wu-staff-hit-')),JSON.stringify(t.sounds));}
 A.deepEqual(errors,[]);
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
