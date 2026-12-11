'use strict';
const assert=require('node:assert/strict'), pw=require('puppeteer-core'), fs=require('node:fs'),path=require('node:path');
const base=process.argv[2]||'http://127.0.0.1:51936/',mode=process.argv[3]||'',baseline=process.argv[4]||'';
const screenshot=process.env.CONFUCIUS_SHOTS;
async function online(b) {
 const host=await (await b.createBrowserContext()).newPage(),guest=await (await b.createBrowserContext()).newPage();
 const errors=[];
 for(const pg of [host,guest]){pg.on('pageerror',e=>errors.push(e.message));await pg.setRequestInterception(true);pg.on('request',r=>r.url().startsWith('http://127.0.0.1:')?r.continue():r.abort());await pg.goto(base);await pg.keyboard.press('Enter');}
 await host.evaluate(()=>netHost());
 await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 assert.ok(await host.evaluate(()=>NET.room&&NET.code),'host signaling unavailable');
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));
 await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:18000});
 await guest.evaluate(()=>{MYLINE=['ronaldo'];sendLine();});
 await host.evaluate(()=>{MYLINE=['confucius'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,900));await host.evaluate(()=>startRoom());
 await host.waitForFunction(()=>G.pvp?.st==='fight',{timeout:18000});
 await guest.waitForFunction(()=>G.players?.[0]?.cls==='confucius'&&G.players?.[1]?.cls==='ronaldo',{timeout:12000});
 // Observe the guest actually painting each authored source cell, not just receiving an FX object.
 await guest.evaluate(async()=>{const atlas=FXI['confucius-poses'];await atlas.decode();const draw=ctx.drawImage;window.confuciusGuestCells=new Set();ctx.drawImage=function(im,...args){if(im===atlas)window.confuciusGuestCells.add(args[0]+':'+args[1]);return draw.call(this,im,...args);};});
 const cells={gale:['26:5'],root:['260:30'],vac:['561:5'],beam:['18:277'],ult:['290:277','517:277']};
 const specs=[['gale',400,'oxcart',1,false],['root',455,'slips',1,false],['vac',620,'confucius-act',1,false],['beam',440,'student',1,true],['ult',440,'student',2,true]];
 for(const [slot,x,kind,sub,linked] of specs){
   await host.waitForFunction(()=>!G.cine&&G.frame>=(G.cineNext||0)&&!['cast','ult'].includes(G.players[0].state),{timeout:13000});
   await guest.evaluate(()=>window.confuciusGuestCells.clear());
   await host.evaluate(([slot,x])=>{
      const [p,e]=G.players,y=(GT+GB)/2;
      G.pvp.chaos=false;G.truck=null;
      for(const v of [p,e])Object.assign(v,{y,z:0,vx:0,vy:0,inv:0,state:'idle',t:0,stun:0,hardStun:0,root:0,hitStop:0});
      Object.assign(p,{x:285,face:1,meter:450,hp:100,maxHp:150,ultCool:0,cds:{gale:0,root:0,vac:0,beam:0},pinUntil:0,pvpSkillStunUntil:0});
      Object.assign(e,{x,face:-1,hp:999,maxHp:999});
      G.hk=[];
   },[slot,x]);
   await host.keyboard.press(({gale:'q',root:'e',vac:'r',beam:'f',ult:'i'})[slot]);
   if(slot==='beam'||slot==='ult'){const h=await host.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView().id,{timeout:5000},slot),g=await guest.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView().id,{timeout:5000},slot);assert.equal(await h.jsonValue(),await g.jsonValue());const frame=await host.evaluate(()=>G.frame);await new Promise(r=>setTimeout(r,100));assert.equal(await host.evaluate(()=>G.frame),frame);console.log('cue',slot,await h.jsonValue(),frame);}
   await guest.waitForFunction(([kind,sub,linked,slot])=>G.hk.some(o=>o.kind===kind&&(slot==='gale'||slot==='root'||o.a===sub)&&o.by===G.players[0]&&
     (!linked||o.tg===G.players[1])&&(slot!=='gale'||o.b>10))&&
     (slot!=='ult'||G.hk.some(o=>o.kind==='confucius-act'&&o.a===4&&o.by===G.players[0])),{timeout:5500},[kind,sub,linked,slot])
     .catch(async e=>{const diag=await host.evaluate(()=>({mode:G.state,pvp:G.pvp?.st,p:G.players.map(q=>[q.cls,q.state,q.cast,q.x,q.inv,q.stun,q.hardStun,q.buf]),hk:G.hk.map(o=>[o.kind,o.a])}));throw new Error(slot+': '+e.message+' / '+JSON.stringify(diag));});
   await guest.waitForFunction(keys=>keys.every(k=>window.confuciusGuestCells.has(k)),{timeout:1800},cells[slot]);
   console.log('PASS guest receives '+slot+' authored entity'+(linked?', target link':'')+' and paints dedicated body frames');
   if(['gale','root','ult'].includes(slot)){await host.waitForFunction(()=>G.players[1].hp<999,{timeout:3500});await guest.waitForFunction(()=>G.players[1].hp<999,{timeout:3500});assert.equal(Number((await host.evaluate(()=>G.players[1].hp)).toFixed(1)),await guest.evaluate(()=>G.players[1].hp));}
   console.log('runtime',slot,await host.evaluate(()=>{const [p,e]=G.players;return [p.hp,e.hp,e.hardStun-G.frame,p.renT-G.frame,e.stuT-G.frame];}),await guest.evaluate(()=>{const [p,e]=G.players;return [p.hp,e.hp,e.netStatus,p.netStatus];}));
   if(screenshot){fs.mkdirSync(screenshot,{recursive:true});await guest.screenshot({path:path.join(screenshot,'guest-'+slot+'.png')});}
   await host.waitForFunction(()=>G.players[0]?.state==='idle',{timeout:5000});
 }
 assert.deepEqual(errors,[]);
}
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try {
  if(mode==='--online'){await online(b);return;}
  const page=await b.newPage(),err=[];page.on('pageerror',e=>err.push(e.message));
  await page.setViewport({width:1280,height:720});await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;Math.random=()=>.721});
  await page.goto(base,{waitUntil:'load'});await page.waitForFunction(()=>SPR.confucius&&fxOk('bamboo-slips-wide'));
  const out=await page.evaluate(()=>{
   const make=(pvp,level,x)=>{
    toTitle();startTraining('confucius',pvp);Object.assign(G.training,{collapsed:true,invincible:false,level,freeEnergy:false,noCooldown:false});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:285,y,z:0,face:1,hp:57,maxHp:105,meter:ultCost(1,p)+53,state:'idle',inv:0});
    Object.assign(e,{x,y,z:0,face:-1,hp:1800,maxHp:1800,state:e.isP?'idle':'move',inv:0});
    return {p,e};
   };
   const run=(n)=>{for(let i=0;i<n;i++)step();};
   const d=(v)=>Math.round(v*1000)/1000;
   const setup=(slot,pvp,level)=>{
    const {p,e}=make(pvp,level,{gale:380,root:475,vac:620,beam:455,ult:453}[slot]);
    if(slot==='ult'){ME=p;startUlt(1);}else{p.buf[slot]=5;}
    return {p,e};
   };
   window.setupConfuciusFixture=setup;
   const frames={gale:28,root:27,vac:12,beam:13,ult:48}, bySlot=[],features=[];
   for(const pvp of [false,true])for(const lv of pvp?[1]:[1,2,3])for(const slot of Object.keys(frames)){
    const {p,e}=setup(slot,pvp,lv), hp=e.hp, meter=p.meter;
    run(1);
    const guide=(G.hk||[]).find(o=>o.kind==='confucius-act'&&o.a===8&&o.by===p);
    const rank=guide?unpackSkillFx(packSkillFx(guide)).b:null;
    run(frames[slot]-1);
    const visual=(G.hk||[]).filter(x=>x.by===p);
    const serial=visual.map(o=>unpackSkillFx(packSkillFx(o)));
    features.push({slot,pvp,lv,rank,kind:[...new Set(visual.map(o=>o.kind))],cart:+(visual.find(o=>o.kind==='oxcart')?.x||0),r:visual.some(o=>o.kind==='confucius-act'&&o.a===1),u:visual.some(o=>o.kind==='confucius-act'&&o.a===4),target:serial.some(o=>o.kind==='student'&&o.tg===e),serial:serial.map(o=>[o.kind,o.a,o.b])});
    const hitData={slot,pvp,lv,hit:d(hp-e.hp),facing:p.face,x:d(p.x),targetY:d(e.y),spent:d(meter-p.meter),selfHp:d(p.hp),stun:e.stun||0,hard:Math.max(0,(e.hardStun||0)-G.frame),stu:Math.max(0,(e.stuT||0)-G.frame),ren:Math.max(0,(p.renT||0)-G.frame),cut:sigHurt(p,100),barrier:p.barrier||0};
    if(slot==='gale'){run(38);hitData.finished=[p.state,d(hp-e.hp),d(p.x)];features.at(-1).cartExpired=!(G.hk||[]).some(o=>o.kind==='oxcart'&&o.by===p);}
    if(slot==='vac'){run(180);hitData.reduceExpires=sigHurt(p,100);features.at(-1).wardExpired=!(G.hk||[]).some(o=>o.kind==='confucius-act'&&o.a===1);}
    bySlot.push(hitData);
   }
   return {bySlot,features,fx:FXI['confucius-cart']?.complete===true && FXI['confucius-sash']?.complete===true};
  });
  if(mode==='--record'){fs.writeFileSync(baseline,JSON.stringify(out.bySlot,null,2));console.log('Recorded baseline mechanics',out.bySlot.length);return;}
  if(baseline)assert.deepEqual(out.bySlot, JSON.parse(fs.readFileSync(baseline,'utf8')),'Hp, x/y, costs and status durations changed from baseline');
  assert.deepEqual(out.features.filter(o=>o.slot==='root'||o.slot==='beam').map(o=>o.rank),out.features.filter(o=>o.slot==='root'||o.slot==='beam').map(o=>o.lv),'guest telegraph level did not survive its packet');
  const broken=out.features.filter(a=>a.slot==='gale'?!(a.cart>300&&a.cartExpired):a.slot==='root'?!a.kind.includes('slips'):a.slot==='vac'?!(a.r&&a.wardExpired):a.slot==='ult'?!(a.u&&a.target):!a.target);
  const bodyFrames=await page.evaluate(async()=>{
    const art=FXI['confucius-poses'];if(!art)return null;await art.decode();
    const captures=[],draw=ctx.drawImage;
    ctx.drawImage=function(im,...args){if(im===art)captures.push(args.slice(0,4).join(':'));return draw.call(this,im,...args);};
    const sample=(slot,t,st)=>{const {p}=setupConfuciusFixture(slot,true,1);for(let i=0;i<t;i++)step();if(st)p.state=st;
      captures.length=0;render();return [...new Set(captures)];};
    try{return [sample('gale',18),sample('root',11),sample('vac',7),sample('beam',12),sample('ult',36),sample('ult',49),sample('beam',3,'idle')];}
    finally{ctx.drawImage=draw;}
  });
  assert.ok(bodyFrames,'dedicated battle pose atlas not loaded');
  assert.ok(bodyFrames.slice(0,6).every(o=>o.length===1),'each active stage draws one painted body frame');
  assert.equal(new Set(bodyFrames.slice(0,6).flat()).size,6,'generic body frame reused across skill stages');
  assert.deepEqual(bodyFrames[6],[],'resting state should still use standard character art');
  assert.ok(out.fx,'purpose-built battle artwork missing');
  assert.deepEqual(broken,[],'cast visual entity/packet or timed cleanup omitted');
  if(screenshot){
    fs.mkdirSync(screenshot,{recursive:true});
    for(const [slot,frames] of Object.entries({gale:[2,12,17,42],root:[6,11,25,42],vac:[5,7,20],beam:[8,12,16,135],ult:[36,40,46,49,59]})){
      for(const t of frames){
        await page.evaluate(([slot,t])=>{const {e}=setupConfuciusFixture(slot,true,1);if(slot==='gale')e.x=585;for(let i=0;i<t;i++)step();G.shake=0;G.flash=0;G.hurtFlash=0;render();},[slot,t]);
        await page.screenshot({path:path.join(screenshot,slot+'-'+t+'.png')});
      }
    }
  }
  assert.deepEqual(err,[]);
  console.log('Verified all five Confucius casts in PvP and three PvE tiers, six distinct painted body frames, local placement, packet round-trip, effect expiry'+(baseline?', and baseline combat equality':''));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});