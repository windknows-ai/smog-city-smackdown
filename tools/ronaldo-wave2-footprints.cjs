'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58319/';assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await p.goto(url+'?interactiveLobby=0',{waitUntil:'domcontentloaded'});
  await p.evaluate(()=>warmCombatFighter('ronaldo'));
  await p.waitForFunction(()=>SPR.ronaldo?.naturalWidth&&Object.values(CR_POSES).every(v=>v.naturalWidth),{polling:50,timeout:15000});
  const d=await p.evaluate(()=>{
   const result=[],y=(GT+GB)/2,x=350;
   function setup(pvp,dir,dx,dy,z=0){
    toTitle();startTraining('ronaldo',pvp);Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,freeEnergy:false,invincible:false,sparring:false});
    const a=ME=G.players[0],e=G.training.target;DEV.solo.pressed={};DEV.solo.held={};
    Object.assign(a,{x,y,z:0,face:dir,state:'idle',vx:0,vy:0,vz:0,meter:240,inv:0});
    Object.assign(e,{x:x+dx*dir,y:y+dy,z,face:-dir,inv:0,hp:900,maxHp:900,vx:0,vy:0,vz:0,guard:0,barrier:0,stun:0,hardStun:0,pinUntil:0,rooted:0,state:pvp?(z?'jump':'idle'):'move'});
    return [a,e];
   }
   for(const pvp of [false,true])for(const dir of [-1,1])for(const v of ['inside','outside','air','depth-flip'])for(const slot of ['root','vac','beam']){
    const inside=v!=='outside',depth=v==='depth-flip'?-1:1;
    const dx=slot==='beam'?(inside?318:322):slot==='root'?46:0;
    const dy=slot==='root'?depth*(inside?39:41):slot==='vac'?depth*(inside?62:64):0;
    const [a,e]=setup(pvp,dir,dx,dy,v==='air'?100:0);
    const tells=[],paths=[],events=[],draw=ctx.drawImage,box=vfxRangeRect,oval=vfxRangeOval,oldsfx=sfx;
    ctx.drawImage=function(im,...args){const u=im?.currentSrc||im?.src;if(u)paths.push(u.split('/').at(-1));return draw.call(this,im,...args);};
    vfxRangeRect=function(...data){tells.push(['rect',...data.slice(0,4)]);return box(...data);};
    vfxRangeOval=function(...data){tells.push(['ellipse',...data.slice(0,4)]);return oval(...data);};
    sfx=function(id,...args){events.push(id);return oldsfx(id,...args);};
    const token=mkSrc(a,slot);
    try{
     if(slot==='root'){
      a.state='cast';a.cast='crknuckle';a.t=3;drawPlayer(a);
      srcRun(token,()=>HK.crknuckle.fn(a,1));
      const ball=G.hk.find(o=>o.kind==='kball'&&o.r===0);
      ball.t=8;srcRun(token,()=>ball.tick(ball));drawRonaldoBall(ball);
     }else if(slot==='vac'){
      a.state='cast';a.cast='crsiu';a.t=31;drawPlayer(a);
      srcRun(token,()=>HK.crsiu.tick(a,40,1));
      const fx=G.hk.find(o=>o.r===CR_VIS.land);drawRonaldoBall(fx);
     }else{
      a.state='cast';a.cast='crbicycle';a.t=13;drawPlayer(a);
      srcRun(token,()=>HK.crbicycle.fn(a,1));
      const hit=G.hk.find(o=>o.r===CR_VIS.volley);
      if(hit){hit.t=5;drawRonaldoBall(hit);}
     }
    }finally{ctx.drawImage=draw;vfxRangeRect=box;vfxRangeOval=oval;sfx=oldsfx;}
    const vol=G.hk.find(o=>o.r===CR_VIS.volley);
    result.push({pvp,dir,v,slot,damage:900-e.hp,tells,paths:[...new Set(paths)],events,vol:vol&&[vol.px,vol.py],cap:token?.cap||null});
   }
   return result;
  });
  console.log(JSON.stringify(d,null,1));
  assert.deepEqual(errors,[]);assert.equal(d.length,48);
  for(const v of d){
   const hit=v.v!=='outside';assert.equal(v.damage>0,hit,JSON.stringify(v));
   assert.ok(v.damage<=(v.cap??Infinity)+.001,JSON.stringify(v));
   assert.ok(v.paths.some(n=>/^ronaldo[-_].+\.webp$/.test(n)),JSON.stringify(v));
   if(v.slot==='root'){assert.equal(v.tells[0][4]-v.tells[0][3],80);assert.ok(v.paths.includes('ball.webp'));}
   if(v.slot==='vac'){assert.equal(v.tells[0][4],63);assert.ok(v.events.includes('cr-siuu'));}
   if(v.slot==='beam'){assert.equal(Boolean(v.vol),hit);assert.equal(v.events.includes('cr-contact'),hit);}
   if(v.slot==='root')assert.equal(v.events.includes('cr-contact'),hit);
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
