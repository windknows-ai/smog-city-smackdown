'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58201/';assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await p.goto(url+'?interactiveLobby=0',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>typeof MUSK_ART!=='undefined',{polling:50});
 const d=await p.evaluate(()=>{
 const out=[],field=document.createElement('canvas');field.width=W;field.height=H;const g=field.getContext('2d',{willReadFrequently:true});
 const y=(GT+GB)/2,x=400;
 const pixel=(u,v)=>[...g.getImageData(Math.round(u),Math.round(v),1,1).data];
 const reset=pvp=>{
  toTitle();startTraining('musk',pvp);Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,unlimitedEnergy:false,invincible:false,sparring:false});
  const a=G.players[0],e=G.training.target;ME=a;DEV.solo.pressed={};DEV.solo.held={};
  Object.assign(a,{x,y,z:0,face:1,vx:0,vy:0,vz:0,meter:250,state:'idle',inv:0});
  Object.assign(e,{x:750,y,z:0,face:-1,vx:0,vy:0,vz:0,hp:950,maxHp:950,guard:0,barrier:0,stun:0,hardStun:0,rooted:0,pinUntil:0,inv:0,state:pvp?'idle':'move'});
  return [a,e];
 };
 const cc=e=>({stun:e.stun||0,hardStun:e.hardStun||0,rooted:e.rooted||0,pin:e.pinUntil||0,state:e.state,z:e.z});
 for(const pvp of [false,true]){
  for(const [k,kind,rad,damage] of [['gale',0,100,10],['root',1,90,14],['vac',4,140,14]]){
   for(const v of ['x-in','x-out','y-in','y-out','air-in','air-out']){
    const [a,e]=reset(pvp),edge=rad+fw(e)*.4;
    const yProbe=v.startsWith('y'),isIn=v.endsWith('in');
    const dx=yProbe?0:edge+(isIn?-1:1),dy=yProbe?rad*.45+(isIn?-1:1):0;
    Object.assign(e,{x:x+dx,y:y+dy,z:v.startsWith('air')?100:0,state:v.startsWith('air')?(pvp?'jump':'move'):(pvp?'idle':'move')});
    const token=mkSrc(a,k);
    srcRun(token,()=>{if(k==='vac'){a.tileLv=1;a.tileHp=40;a.tileAbs=0;muskTiles(a);}else muskBurst(a,x,y,rad,damage,kind);});
    const o=G.hk.find(z=>z.kind==='mk-impact');
    g.clearRect(0,0,W,H);MUSK_ART.impact(g,{...o,t:4});
    const visible=o.r+(pvp?PT.w*.4:0),ry=visible*.45;
    const capture={xNear:pixel(x+visible-4,y),xFar:pixel(x+visible+4,y),yNear:pixel(x,y+ry-3),yFar:pixel(x,y+ry+4),yTrueInside:pixel(x,y+rad*.45-4),yTrueOutside:pixel(x,y+rad*.45+3)};
    out.push({k,pvp,v,base:rad,edge,visible,ry,loss:950-e.hp,cap:token?.cap??null,cc:cc(e),capture});
   }
  }
  {
   reset(pvp);g.clearRect(0,0,W,H);
   MUSK_ART.drop(g,{x,y,r:110,a:1,t:9,life:50});
   out.push({k:'drop-guide',pvp,capture:{yTrueInside:pixel(x,y+110*.45-4),yTrueOutside:pixel(x,y+110*.45+3)}});
  }
  for(const v of ['x-in','x-out','other-depth','air-in','air-out']){
   const [a,e]=reset(pvp),sweepX=x;
   Object.assign(e,{x:sweepX+(v.endsWith('out')?27:25),y:v==='other-depth'?GB-4:y,z:v.startsWith('air')?100:0,state:v.startsWith('air')?(pvp?'jump':'move'):(pvp?'idle':'move')});
   const token=mkSrc(a,'beam');srcRun(token,()=>muskSweep(a,1,1));const o=G.hk.find(z=>z.kind==='sweep');o.x=sweepX-16;o.t=10;srcRun(token,()=>o.tick(o));
   g.clearRect(0,0,W,H);MUSK_ART.scan(g,o);
   out.push({k:'beam',pvp,v,base:o.r,edge:o.r,visible:o.r,loss:950-e.hp,cap:token?.cap??null,cc:cc(e),
    capture:{xNear:pixel(sweepX+24,y),xFar:pixel(sweepX+28,y),top:pixel(sweepX,GT+12),bottom:pixel(sweepX,GB-7)}});
  }
 }
 const sampleI=()=>{
  const [a,q1]=reset(true),oY=(GT+GB)/2;G.pvp.teams=false;
  const q2=mkPlayer(2,[],'solo',null,'ronaldo'),q3=mkPlayer(3,[],'solo',null,'ronaldo');placeTrainingFighter(q2);placeTrainingFighter(q3);
  const cs=[a,q1,q2,q3];
  for(const [i,xx] of [120,300,660,730].entries())Object.assign(cs[i],{x:xx,y:oY,z:0,inv:0,hp:950,maxHp:950,face:1,state:'idle',vx:0,vy:0,vz:0,trainingDummy:i!==0});
  a.meter=ultCost(1,a);a.buf.ult=5;let painted;
  for(let t=0;t<340;t++){
   step();if(pvpCinematicView()||painted)continue;
   const o=G.hk.find(o=>o.kind==='ship');
   if(o){g.clearRect(0,0,W,H);MUSK_ART.ship(g,{...o,t:62});painted={aim:o.a,reach:AUTO_TARGET_RANGE,
     weak:pixel(q1.x,oY+20),strong:pixel(q2.x,oY+20),outside:pixel(820,oY+20)};}
  }
  return {painted,loss:cs.slice(1).map(c=>950-c.hp)};
 };
 return {out,i:sampleI()};
 });
 assert.deepEqual(err,[]); console.log(JSON.stringify(d,null,2));
 assert.equal(d.out.length,48);
 for(const r of d.out){
  if(r.k==='drop-guide'){assert.ok(r.capture.yTrueInside[3]>0);if(process.argv.includes('--expect-depth'))assert.equal(r.capture.yTrueOutside[3],0,JSON.stringify(r));continue;}
  const miss=r.v.endsWith('out');assert.equal(r.loss===0,miss,JSON.stringify(r));
  assert.ok(r.loss<=(r.cap??Infinity)+.001,JSON.stringify(r));
  assert.ok(!r.cc.rooted&&!r.cc.pin&&r.cc.hardStun<90,JSON.stringify(r));
  if(r.k==='beam'){assert.ok(r.capture.xNear[3]>0);assert.equal(r.capture.xFar[3],0);assert.ok(r.capture.top[3]>0&&r.capture.bottom[3]>0);}
  else {assert.ok(r.capture.xNear[3]>0);assert.equal(r.capture.xFar[3],0);assert.ok(r.capture.yTrueInside[3]>0);assert.equal(r.capture.yFar[3],0);if(process.argv.includes('--expect-depth'))assert.equal(r.capture.yTrueOutside[3],0,JSON.stringify(r));}
 }
 assert.equal(d.i.painted.aim,660);assert.equal(d.i.painted.outside[3],0);assert.ok(d.i.painted.weak[3]>0&&d.i.painted.strong[3]>d.i.painted.weak[3]);assert.ok(d.i.loss[0]>0&&d.i.loss[0]<d.i.loss[1]&&d.i.loss[1]===d.i.loss[2]);
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
