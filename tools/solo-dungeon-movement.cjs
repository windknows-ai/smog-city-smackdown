
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const base=process.env.SOLO_MOVEMENT_URL||'http://127.0.0.1:54396/';
const exe=process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe';
(async()=>{
 const browser=await pp.launch({executablePath:exe,headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'?soloDungeon=1&seed=2');
  await page.click('[data-dungeon-hero=tesla]:enabled');
  const cases=await page.evaluate(()=>{
   const m=DungeonMap.make(2),r=m.rooms.find(v=>v.id==='fight-a'),p=G.players[0];
   const d=m.corridors.flatMap(c=>c.doors).find(v=>v.room===r.id);
   const wallY=r.y+35,insideX=r.x+r.w-40;
   const at=(x,y)=>{Object.assign(p,{x,y,z:0,vx:0,vy:0,vz:0,state:'idle',t:0});DungeonWorld.bound(p,[x,y]);};
   const xy=()=>[p.x,p.y];
   at(insideX,wallY);const a=xy();DungeonWorld.move(p,r.x+r.w+500,wallY);const wall=xy();
   at(insideX,wallY);p.z=84;DungeonWorld.move(p,r.x+r.w+500,wallY);const flight=[...xy(),p.z];
   at(insideX,wallY);p.x=1e9;p.y=NaN;p.z=NaN;DungeonWorld.settle();const finite=[...xy(),p.z];
   at(r.x+r.w*.5,r.y+r.h*.5);DungeonWorld.tick();
   const doorX=d.x+d.w*.5,doorY=d.y+d.h*.5;
   const from=d.axis==='x'?[d.side==='east'?doorX-44:doorX+44,doorY]:[doorX,d.side==='south'?doorY-44:doorY+44];
   const to=d.axis==='x'?[doorX+(doorX-from[0])*4,doorY]:[doorX,doorY+(doorY-from[1])*4];
   at(...from);const before=xy();DungeonWorld.move(p,...to);const end=xy();
   const blocked= (end[d.axis==='x'?0:1]-[doorX,doorY][d.axis==='x'?0:1])*(before[d.axis==='x'?0:1]-[doorX,doorY][d.axis==='x'?0:1])>0;
   at(...from);const decoy=hkFx({kind:'decoy',by:p,x:to[0],y:to[1]});
   const clone=awaitableClone();
   function awaitableClone(){ return DungeonWorld.clipProjectile({kind:'clone',by:p,x:to[0],y:to[1],vx:4}); }
   const e=spawn('golem',true);e.x=1e7;e.y=NaN;DungeonWorld.settle();const boss=[e.x,e.y];
   const add=spawn('gob',true);[add.x,add.y]=boss;DungeonWorld.settle();add.x=to[0];add.y=to[1];DungeonWorld.settle();const enemy=[add.x,add.y];
   Object.assign(p,{x:from[0],y:from[1],z:0,state:'idle',t:0});DungeonWorld.bound(p,from);
   return {room:r.id,d,a,wall,flight,finite,from,to,blocked,end,boss,enemy,clone,decoy:[decoy.x,decoy.y],fighting:DungeonWorld.snapshot().fighting};
  });
  const m=require('../dungeon-world/map').make(2),r=m.rooms.find(v=>v.id===cases.room);
  assert.equal(cases.fighting,r.id);
  assert.ok(cases.wall[0]<r.x+r.w&&cases.wall[0]>cases.a[0]);
  assert.deepEqual(cases.flight,[...cases.wall,84],'native flight Z preserved, ground footprint remains inside');
  assert.ok(cases.finite.every(Number.isFinite)&&cases.finite[2]===0);
  assert.ok(cases.blocked&&cases.clone&&m.rooms.some(o=>o.id===r.id&&cases.boss[0]>=o.x&&cases.boss[0]<=o.x+o.w&&cases.boss[1]>=o.y&&cases.boss[1]<=o.y+o.h));
  for(const q of [cases.boss,cases.enemy,cases.decoy])assert.ok(q[0]>=r.x&&q[0]<=r.x+r.w&&q[1]>=r.y&&q[1]<=r.y+r.h);
  // Browser-native key input, in locked room, for a real movement skill and dash.
  await page.evaluate(({d})=>{const p=G.players[0];p.face=d.side==='west'?-1:1;p.meter=250;},cases);
  await page.keyboard.press('q');
  await page.waitForFunction(()=>G.players[0].cds.gale>0);
  await page.waitForFunction(()=>G.players[0].state!=='cast',{timeout:6000});
  const keys=cases.d.side==='east'?'ArrowRight':cases.d.side==='west'?'ArrowLeft':cases.d.side==='south'?'ArrowDown':'ArrowUp';
  await page.keyboard.down(keys);await page.keyboard.press('l');
  await new Promise(r=>setTimeout(r,320));
  await page.keyboard.up(keys);
  assert.equal(await page.evaluate(()=>DungeonWorld.snapshot().current),r.id);
  // Run the original browser skill callbacks across the roster at a closed-arena rim.
  // This is computational browser coverage with fixtures, not 255 manual fights.
  const roster=await page.evaluate(({roomId})=>{
   const world=DungeonWorld, map=DungeonMap.make(2),r=map.rooms.find(v=>v.id===roomId),out=[];
   const doors=map.corridors.flatMap(c=>c.doors).filter(v=>v.room===roomId);
   const hitWall=x=>x>=r.x+8&&x<=r.x+r.w-8;
   const init=(id,face,withTarget)=>{
    const q=mkPlayer(0,['solo'],'solo',null,id);G.players=[q];ME=q;
    const x=face>0?r.x+r.w-35:r.x+35,y=r.y+40;
    Object.assign(q,{x,y,face,meter:260,inv:9999});DungeonWorld.bound(q,[x,y]);
    G.hitstop=0;G.shake=0;G.enemies=[];G.proj=[];G.hk=[];G.roots=[];G.zones=[];G.bhz=[];G.parts=[];G.texts=[];G.mols=[];G.pickups=[];G.tstop=0;G.slow=0;
    RUN.ult=true;RUN.hero=id;
    if(withTarget){
     const e=spawn('brute',true);
     Object.assign(e,{x:x-face*75,y:y+18,z:0,vx:0,vy:0,hp:9999,maxHp:9999,_dungeonRoom:roomId});
     world.enemyBound(e,[e.x,e.y]);
    }
    return q;
   };
   const step=(p,n)=>{
    const ox=p.x,oy=p.y,oz=p.z,max={dx:0,dy:0,dz:0};
    for(let k=0;k<n;k++){
     G.frame++;G.time++;G.hitstop=0;
     const prior=[p.x,p.y];updatePlayer(p);world.bound(p,prior);
     hkTick();world.settle();
     for(const e of G.enemies)if(!e.remove&&(![e.x,e.y,e.z].every(Number.isFinite)||!DungeonMap.canStand(map,e.x,e.y,Math.min(16,(e.T.w||24)*.35),doors,r.props.filter(p=>p.kind!=='portal'))))throw Error('illegal target: '+p.cls+' '+[e.x,e.y,e.z]+' '+k);
     max.dx=Math.max(max.dx,Math.abs(p.x-ox));max.dy=Math.max(max.dy,Math.abs(p.y-oy));max.dz=Math.max(max.dz,Math.abs(p.z-oz));
     if(![p.x,p.y,p.z].every(Number.isFinite)||!hitWall(p.x)||!DungeonMap.canStand(map,p.x,p.y,11,doors,r.props.filter(p=>p.kind!=='portal')))throw Error('illegal endpoint: '+p.cls+' '+[p.x,p.y,p.z]+' '+k);
    }
    return max;
   };
   world.scope();
   try{
    for(const withTarget of [false,true])for(const id of CLASS_ORDER) for(const [key,face] of [['gale',1],['root',-1],['vac',1],['beam',-1],['ult',1]]){
     const q=init(id,face,withTarget);q.buf[key]=8;if(key==='ult')q.meter=ultCost(1,q);
     // One actual native update to decide whether the input entered its original cast path.
     const prior=[q.x,q.y];updatePlayer(q);world.bound(q,prior);
     const accepted=key==='ult'?q.state==='ult':!!q.cds[key];
     out.push({id,key,accepted,withTarget,...step(q,240)});
    }
   }finally{world.unscope();}
   return out;
  },{roomId:r.id});
  assert.equal(roster.length,510);assert.ok(roster.every(x=>x.accepted),JSON.stringify(roster.filter(x=>!x.accepted)));
  await page.goto(base);
  const outside=await page.evaluate(()=>({flag:SOLO_DUNGEON,active:window.DungeonWorld?.active()??false}));
  assert.deepEqual(outside,{flag:false,active:false});assert.deepEqual(errors,[]);
  const output={cases,roster,defaultMode:outside};
  if(process.env.SOLO_MOVEMENT_JSON)fs.writeFileSync(process.env.SOLO_MOVEMENT_JSON,JSON.stringify(output,null,2));
  console.log('PASS native keyboard Tesla Q/dash, wall/gate/flight/knockback/clone/summon/fallback fixtures; '+roster.length+' browser-executed roster contexts (255 skills × with/without target); Solo flag off on default.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});


