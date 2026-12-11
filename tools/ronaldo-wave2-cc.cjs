'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58319/';
assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
const want=Number(process.argv[3]||90);
(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try {
  const p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await p.goto(url+'?interactiveLobby=0',{waitUntil:'domcontentloaded'});
  const conditions=[
   {tag:'right',level:3,dir:1,dy:-30,dx:45,controlled:true},
   {tag:'left',level:3,dir:-1,dy:-30,dx:45,controlled:true},
   {tag:'depth-miss',level:3,dir:1,dy:49,dx:45},
   {tag:'beyond-path',level:3,dir:1,dy:-30,dx:110},
   {tag:'behind-caster',level:3,dir:-1,dy:-30,dx:-40},
   {tag:'rank-I',level:1,dir:1,dy:-30,dx:45},
   {tag:'rank-II',level:2,dir:1,dy:-30,dx:45},
   {tag:'rank-set-but-PvP-stays-I',pvp:true,level:3,dir:1,dy:-30,dx:45},
  ],seen=[];
  for(const c of conditions){
   await p.evaluate(c=>{
    toTitle();startTraining('ronaldo',Boolean(c.pvp));Object.assign(G.training,{level:c.level,collapsed:true,sparring:false,invincible:false,noCooldown:false,freeEnergy:false});
    const a=ME=G.players[0],e=G.training.target,x=400,y=(GT+GB)/2;
    DEV.solo.pressed={};DEV.solo.held={};
    Object.assign(a,{x,y,z:0,face:c.dir,state:'idle',vx:0,vy:0,vz:0,stepDir:0,inv:0,meter:100});
    Object.assign(e,{x:x+c.dir*c.dx,y:y+c.dy,z:0,state:c.pvp?'idle':'move',t:0,inv:0,guard:0,hp:900,maxHp:900,trainingDummy:!c.controlled,cd:130,stun:0,hardStun:0,rooted:0,pinUntil:0});
   },c);
   await p.keyboard.press('q');
   const row=await p.evaluate(()=>{
    const a=G.players[0],e=G.training.target,initialHP=e.hp,initialX=a.x,initialY=a.y;
    let first=null,last=null,unlock=null,nutmeg=false,after=null,accepted=false,cd=null,lockX=null,xOnRelease=null,moveAfter=0,moveDuring=0,shift=null;
    for(let t=0;t<160;t++){
     step();const s=e.state==='hurt'&&e.stun>0;
     if(s){first??=G.frame;last=G.frame;lockX??=e.x;moveDuring=Math.max(moveDuring,Math.abs(e.x-lockX));}
     if(!s&&first!==null&&unlock===null){unlock=G.frame;xOnRelease=e.x;}
     if(xOnRelease!==null)moveAfter=Math.max(moveAfter,Math.abs(e.x-xOnRelease));
     if(a.cast==='crstep'){accepted=true;cd??=a.cds.gale;}
     const dashArt=G.hk.find(o=>o.kind==='kball'&&o.r===CR_VIS.step);if(dashArt&&!shift)shift=[dashArt.x-dashArt.px,dashArt.y-dashArt.py];
     if(G.hk.some(o=>o.kind==='kball'&&o.r===CR_VIS.nutmeg))nutmeg=true;
     if(G.frame===1||s)after={vx:e.vx||0,vy:e.vy||0};
    }
    return {level:hkSlotLv(a,'gale'),duration:first===null?0:unlock-first,first,last,unlock,accepted,cd,moveAfter,moveDuring,hp:e.hp,initialHP,nutmeg,dx:shift?.[0],dy:shift?.[1],finish:[a.x-initialX,a.y-initialY],after};
   });
   seen.push({...c,...row});
  }
  const copy=await p.evaluate(()=>{
    const original=LANG;setLang('en');const en=skillLevels('ronaldo',0).join(' ');
    setLang('zh');const zh=skillLevels('ronaldo',0).join(' ');setLang(original);return{en,zh};
  });
  console.log(JSON.stringify({seen,copy},null,2));
  assert.deepEqual(err,[]);
  for(const r of seen){
   assert.ok(r.accepted&&r.dx*r.dir===90&&r.dy===-60,JSON.stringify(r));assert.equal(r.hp,r.initialHP);
   assert.equal(r.duration,r.controlled?want:0,JSON.stringify(r));assert.equal(r.nutmeg,Boolean(r.controlled));if(r.controlled){assert.equal(r.moveDuring,0);assert.ok(r.moveAfter>2,JSON.stringify(r));}
  }
  if(want===90){assert.match(copy.en,/1\.5 s/);assert.match(copy.zh,/1\.5/);}
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
