const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:1280,height:720});
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1});
 await p.goto(process.argv[2]||'http://127.0.0.1:51854/index.html');await p.waitForFunction(()=>fxOk('status-protection'),{polling:100});
 const out=await p.evaluate(()=>{
  const items=[],real=paintFx, pMask=STATUS_FX, shots=[];
  paintFx=(key,frame,...more)=>{if(key==='status-protection')shots.push(frame);return real(key,frame,...more);};
  for(const pvp of [false,true])for(const lv of pvp?[1]:[1,2,3]){
   toTitle();startTraining('confucius',pvp);G.training.level=lv;const c=G.players[0];
   c.hp=c.maxHp-40;const base=sigHurt(c,100);
   c.buf.vac=5;for(let j=0;j<18;j++)step();
   const beforeExpire=G.frame;
   shots.length=0;drawStatusFx(c);
   const mask=statusFxMask(c), hostFrame=shots.slice(), separate=(c.barrier||0)===0 && (mask&pMask.shield)===0;
   const netMask=buildSnap().P[0].at(-3);
   shots.length=0;const old=NET.role;c.netStatus=netMask;NET.role='guest';try{drawStatusFx(c);}finally{NET.role=old;}
   const remoteFrame=shots.slice(), reduced=sigHurt(c,100), duration=c.renT-beforeExpire;
   G.frame=c.renT;shots.length=0;drawStatusFx(c);const expired=statusFxMask(c), expiredFrame=shots.slice();
   items.push({pvp,lv,base,reduced,duration,mask,hostFrame,remoteFrame,separate,expired,expiredFrame,end:sigHurt(c,100)});
  }
  paintFx=real;
  return {items,reduce:pMask.reduce};
 });
 for(const x of out.items){
  assert.equal(x.base,100);assert.equal(x.reduced,60);
  assert.ok(x.duration>150&&x.duration<=180);
  assert.ok(x.mask&out.reduce);assert.ok(x.separate);
  assert.ok(x.hostFrame.includes(1));assert.ok(x.remoteFrame.includes(1));
  assert.equal(x.expired&out.reduce,0);assert.ok(!x.expiredFrame.includes(1));assert.equal(x.end,100);
  console.log('PASS Confucius R',x.pvp?'PvP':'PvE',x.lv,'damage reduction on/off, painted protection and client state, no HP shield');
 }
 assert.deepEqual(errors,[]);
 if(process.env.WARD_SHOT){await p.evaluate(()=>{startTraining('confucius',true);G.training.collapsed=true;const a=G.players[0];a.hp-=35;a.buf.vac=5;for(let i=0;i<35;i++)step();render();});await p.screenshot({path:process.env.WARD_SHOT});}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
