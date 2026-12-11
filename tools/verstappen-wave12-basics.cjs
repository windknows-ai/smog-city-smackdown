'use strict';
const A=require('node:assert/strict'),pw=require('puppeteer-core');
const u=process.argv[2]||'http://127.0.0.1:53992/?newKits=private-eighteen-release';
A.equal(new URL(u).hostname,'127.0.0.1');
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--autoplay-policy=no-user-gesture-required']});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.42;});await p.goto(u);
 await p.evaluate(()=>{warmCombatFighter('verstappen');NW_RACING.prewarmMaxBasics?.();});if(process.env.VERST_BASICS_ASSERT)await p.evaluate(async()=>{await Promise.all(['jab','cross','rise','heavy'].map(k=>{const i=new Image();i.src='racing-art/verstappen/basic-'+k+'.webp';return i.decode();}));});await p.waitForFunction(()=>SPRK.verstappen?.[2]?.naturalWidth&&NW_RACING.active,{polling:55});
 const result=await p.evaluate(()=>{
  const prep=(pvp,face=1,dist=45,z=0)=>{toTitle();startTraining('verstappen',pvp);Object.assign(G.training,{collapsed:true,level:1,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});G.wipe=G.shake=G.flash=G.hurtFlash=0;G.truck=null;G.truckT=99999;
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
     const found=[];ctx.drawImage=function(im,...args){if(im===SPR.verstappen||SPRK.verstappen?.includes(im)||/\/verstappen\/basic-/.test(im?.src||'')){const T=this.getTransform();const [x,y,w,h]=args.slice(-4);found.push({src:im.src.split('/').pop(),h,alpha:this.globalAlpha,foot:T.transformPoint({x:0,y:y+h}).y});}return draw.call(this,im,...args);};
     try{G.flash=G.hurtFlash=G.shake=0;render();}finally{ctx.drawImage=draw;}
     rows.push({i,t:p.t,damage:Math.round((hp-e.hp)*100)/100,found});
    }
   }finally{sfx=orig;ctx.drawImage=draw;}
   trace.push({pvp,face,id,damage:Math.round((900-e.hp)*100)/100,rows,sounds});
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
 console.log(JSON.stringify(result));for(const t of result.trace){A.ok(t.damage>0,JSON.stringify(t));A.ok(t.rows.some(r=>r.found.some(x=>x.src===(process.env.VERST_BASICS_ASSERT&&t.id!=='A1'?('basic-'+({L1:'jab',L2:'cross',L3:'rise',H:'heavy',HC:'heavy'})[t.id]+'.webp'):'verstappen_h.webp'))),JSON.stringify(t));}
 if(process.env.VERST_BASICS_ASSERT)A.ok(result.guard.every(r=>r.sounds.includes("mv-guard")&&(r.pvp?r.damage>0:r.damage===0&&r.shield<39)),JSON.stringify(result.guard));
 if(process.env.VERST_BASICS_ASSERT)for(const t of result.trace){A.ok(t.rows.every(r=>r.found.length===1),JSON.stringify({id:t.id,face:t.face,pvp:t.pvp,bodies:t.rows.map(r=>r.found.map(f=>f.src))}));A.ok(t.sounds.some(s=>['mv-tap','mv-cross'].includes(s)),JSON.stringify(t.sounds));}
 A.deepEqual(errors,[]);
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
