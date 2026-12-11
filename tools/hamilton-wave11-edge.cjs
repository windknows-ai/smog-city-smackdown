const pp=require('puppeteer-core'),assert=require('node:assert/strict');
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const pg=await b.newPage(),errors=[];pg.on('pageerror',e=>errors.push(e.message));
await pg.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.61;});await pg.goto(process.argv[2]);
const data=await pg.evaluate(()=>{
 const fire=k=>{dispatchEvent(new KeyboardEvent('keydown',{code:'Key'+k}));dispatchEvent(new KeyboardEvent('keyup',{code:'Key'+k}));};
 const edge=[];
 for(const face of [-1,1])for(const sy of [-1,1])for(const d of [15.45,15.7]){
   toTitle();startTraining('hamilton',true);Object.assign(G.training,{level:1,unlimitedEnergy:false,noCooldown:false,freeEnergy:false,sparring:false,invincible:false,collapsed:true});
   const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(p,{x:420,y,z:0,state:'idle',face,meter:245,inv:0});
   Object.assign(e,{x:420+126*face,y:y+d*sy,z:0,face:-face,state:'idle',hp:600,maxHp:600,inv:0,guard:0,barrier:0,el:pvpElementOf(p)});
   fire('F');let guide=null;
   for(let n=0;n<100;n++){step(); const art=G.hk.find(o=>o.kind==='race-authored'&&o.r===10&&o.by===p);if(art)guide={width:art.a,r:art.r,y0:art.pts[0][1],y1:art.pts.at(-1)[1],dx:art.pts.at(-1)[0]-art.pts[0][0]};}
   edge.push({face,sy,d,guide,loss:600-e.hp});
 }
 const solo=[];
 for(const [slot,d] of Object.entries({Q:90,E:83,R:400,F:116,I:400})){
   toTitle();SEL.i=CLASS_ORDER.indexOf('hamilton');startSolo();
   Object.assign(RUN.sk,{gale:1,root:1,vac:1,beam:1});RUN.ult=true;
   const p=G.players[0],e=spawn('gob',true),y=(GT+GB)/2;
   Object.assign(p,{x:350,y,z:0,face:1,state:'idle',meter:245,hp:p.maxHp-20,inv:0});
   Object.assign(e,{x:350+d,y,z:0,hp:620,maxHp:620,cd:999,face:-1,vx:0,vy:0,vz:0,tgt:p,trainingDummy:true,state:'move'});
   G.enemies=[e];G.props=[];G.soloWaveWait=999; const start=G.frame;fire(slot);
   let lock=0,first=null;
   for(let n=0;n<94;n++){
     if(slot==='I'&&n===9)devPress(DEV.solo,'right');
     if(slot==='I'&&n===42){devRelease(DEV.solo,'right');fire('I');}
     if(slot==='I'&&n===48&&p.rcRelay){[p.x,p.y]=p.rcRelay.path[0];p.vx=p.vy=0;devPress(DEV.solo,'right');}
     step();
     if(e.hp<620&&first===null)first=G.frame-start;
     if(pvpCinematicView()||new18UltCueView()||G.ultStage)lock++;
   }
   devRelease(DEV.solo,'right');
   solo.push({slot,hero:p.cls,training:!!G.training,loss:620-e.hp,lock,first,shield:p.barrier,health:p.hp,energy:p.meter,relay:p.rcRelay?.takers.get(p)?.done||false});
 }
 return {edge,solo};
});
console.log(JSON.stringify({data,errors},null,2));assert.deepEqual(errors,[]);
for(const e of data.edge){assert.equal(e.guide.width,24);assert.equal(e.guide.y0,e.guide.y1);assert.equal(e.guide.dx,184*e.face);assert.equal(e.loss,e.d<15.58?13:0);}
assert(data.solo.every(v=>!v.training&&!v.lock&&v.hero==='hamilton'));
assert(data.solo.filter(x=>'QEF'.includes(x.slot)).every(x=>x.loss>0));
assert(data.solo.find(x=>x.slot==='I').relay);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
