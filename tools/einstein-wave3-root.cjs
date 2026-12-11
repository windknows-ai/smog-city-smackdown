'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58419/',corrected=process.argv.includes('--front-guard');assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.5;});
 await p.goto(url+'?interactiveLobby=0',{waitUntil:'domcontentloaded'});
 const variants=[
  ['pvp-clean',true,1,120,0],['pvp-edge',true,1,219,0],['pvp-outside',true,1,221,0],['pvp-depth-edge',true,1,200,55],['pvp-depth-out',true,1,200,62],
  ['pvp-air',true,1,120,0],['pvp-dodge',true,1,120,0],['pvp-immune',true,1,120,0],['pvp-front-guard',true,1,120,0],['pvp-back-guard',true,1,120,0],['pvp-shield',true,1,120,0],
  ['pve-clean',false,1,120,0],['pve-mirror',false,1,-120,0],['pve-wide',false,2,281,0],['pve-wide-out',false,2,301,0],['pve-vulnerability',false,3,120,0],
  ['pve-boss',false,1,120,0],['pve-boss-wide',false,3,255,0],['pve-air',false,1,120,0]
 ],rows=[];
 for(const a of variants){
  await p.evaluate(([tag,pvp,level,dx,dy])=>{
   toTitle();startTraining('einstein',pvp);Object.assign(G.training,{level,collapsed:true,freeEnergy:false,noCooldown:false,invincible:false,sparring:false});
   const a=ME=G.players[0],usual=G.training.target,y=(GT+GB)/2;
   DEV.solo.pressed={};DEV.solo.held={};
   Object.assign(a,{x:350,y,z:0,face:dx<0?-1:1,state:'idle',vx:0,vy:0,vz:0,inv:0,meter:120});
   const e=tag.includes('boss')?spawn('golem',true):usual;
   if(e!==usual){usual.remove=true;usual.dead=true;G.training.target=e;G.training.lastHp=900;}
   Object.assign(e,{x:a.x+dx,y:y+dy,z:tag.endsWith('-air')?120:0,state:pvp?'idle':'move',t:1,inv:0,guard:0,face:-1,
    vx:0,vy:0,vz:0,hp:900,maxHp:900,cd:170,stun:0,hardStun:0,pinUntil:0,rooted:0,barrier:tag.endsWith('-shield')?90:0,trainingDummy:true});
   window.eiPrepared={tag,e,x:e.x,y:e.y};
  },a);
  await p.keyboard.press('r');
  const v=await p.evaluate(()=>{
   const {tag,e,x,y}=eiPrepared,p=G.players[0];let start=null,end=null,earliest=0,applied=0,field=null,watch=null,moving=0,afterMove=0,lastValid=null,accepted=false,lockXY=null,duringAttack=false;
   for(let i=0;i<165;i++){
    // Fixed locations isolate the horizontal/ground-depth decision. Enable
    // native AI during the actual lock in the representative clean tests.
    if(!start&&i<12){e.x=x;e.y=y;e.vx=0;e.vy=0;}
    if(tag.endsWith('-air')&&!start&&i<12){e.z=120;e.vz=0;e.state=e.isP?'jump':'air';}
    if(tag.endsWith('-dodge')&&!start&&i<12){e.state='dash';e.t=2;e.inv=0;}
    if(tag.endsWith('-immune')&&!start&&i<12)e.inv=8;
    if(tag.endsWith('-guard')&&!start&&i<12){e.guard=100;e.face=tag.endsWith('back-guard')?1:-1;}
    step();
    if(p.cast==='esdilate')accepted=true;
    if(e.pinUntil>G.frame){
      if(start===null){
       start=G.frame;applied=e.pinUntil-start;lockXY=[e.x,e.y];watch=G.hk.find(o=>o.kind==='es-frame'&&o.tg===e)?.r??null;
       if(['pve-clean','pve-mirror','pvp-clean'].includes(tag)){e.trainingDummy=false;if(e.isP)G.training.sparring=true;}
      }
      if(lockXY)moving=Math.max(moving,Math.hypot(e.x-lockXY[0],e.y-lockXY[1]));
      if(['atk','attack','windup'].includes(e.state))duringAttack=true;
      lastValid=[e.x,e.y];
    }else if(start!==null&&end===null)end=G.frame;
    if(end&&lastValid)afterMove=Math.max(afterMove,Math.hypot(e.x-lastValid[0],e.y-lastValid[1]));
    const f=G.hk.find(o=>o.kind==='clock');if(f)field??=f.r;
    earliest=Math.max(earliest,e.dilateUntil>G.frame?e.dilateUntil-G.frame:0);
   }
   return {tag,accepted,start,end,applied,measured:start===null?0:end-start,watch,field,moving,afterMove,duringAttack,hp:e.hp,shield:e.barrier,boss:!!e.T?.boss,earliest};
  });
  rows.push(v);
 }
 const copy=await p.evaluate(()=>{const save=LANG;setLang('zh');const en=PVP_SKILL_COPY.esdilate,zh=L(en);setLang(save);return{en,zh};});
 if(corrected){assert.match(copy.en,/front guard/);assert.match(copy.zh,/1.7/);assert.notEqual(copy.en,copy.zh);}
 console.log(JSON.stringify(rows,null,1));assert.deepEqual(errors,[]);
 for(const r of rows){
 const miss=/-out(scene|side)?$|-air$|-dodge$|-immune$/.test(r.tag)||(corrected&&r.tag==='pvp-front-guard');
 const want=miss?0:r.boss?18:/wide$|vulnerability$/.test(r.tag)?114:102;
 assert.equal(r.applied,want,JSON.stringify(r));assert.equal(r.measured,want,JSON.stringify(r));assert.equal(r.hp,900);
 assert.equal(r.watch,want||null);
 if(['pve-clean','pve-mirror','pvp-clean'].includes(r.tag)){assert.ok(r.moving<.001);assert.ok(r.afterMove>2,JSON.stringify(r));}
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
