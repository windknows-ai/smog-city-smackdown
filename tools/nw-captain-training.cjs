
'use strict';
const assert=require('node:assert/strict'),pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const origin=process.env.CAP_ORIGIN||'http://127.0.0.1:53217/';
const near=(a,b,t=.1)=>assert.ok(Math.abs(a-b)<t,JSON.stringify({a,b,t}));
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await page.goto(origin+'?newKits='+(process.env.NW_TEST_KIT||'captain'));
  const init=async(v=true)=>page.evaluate(v=>{
   startTraining('captain',v);G.training.invincible=false;G.training.allyHp=100;spawnTrainingAlly();
   let p=G.players[0], enemy=G.training.target, ally=G.players.find(x=>x!==p&&x!==enemy);
   const m={z:0,vx:0,vy:0,vz:0,inv:0,t:0,stun:0,hp:100,maxHp:150,face:1,state:'idle',pinUntil:0};
   Object.assign(p,m,{x:300,y:419,meter:220});
   Object.assign(enemy,m,{x:428,y:419,face:-1,hp:300,maxHp:300});
   Object.assign(ally,m,{x:352,y:419,face:-1});
   G.cineNext=0;G.proj=[];G.bhz=[];enemy.cd=999;
   if(v)G.pvp.stats={};
   return {count:CLASS_ORDER.length,skills:CLASSES.captain?.sk.map(x=>x[0]),ult:ultCost(1,p),pveUlt:ultCost(1,p,false)};
  },v);
  const ticks=n=>page.evaluate(n=>{for(let i=0;i<n;i++)step();},n);
  const tap=async(k,n=1)=>{await page.keyboard.down(k);await ticks(1);await page.keyboard.up(k);await ticks(n);};
  const info=()=>page.evaluate(()=>{
   const p=G.players[0],e=G.training.target,a=G.players.find(x=>x!==p&&x!==e);
   return {p:{x:p.x,hp:p.hp,cd:p.cds,m:p.meter,state:p.state},e:{x:e.x,hp:e.hp,state:e.state},ally:{x:a.x,bar:a.barrier,hp:a.hp,bonus:NW_CAP.hasBonus(a)},fx:(G.hk||[]).filter(x=>x.kind.startsWith('cap-')).map(x=>[x.kind,x.x,x.y,x.b]),cine:G.cine?.slot,pool:NW_CAP.releasing(p)};
  });
  const scoped=await init();
  assert.deepEqual(scoped,{count:process.env.NW_TEST_KIT==='private-five'?56:process.env.NW_TEST_KIT==='private-four'?55:process.env.NW_TEST_KIT==='captain-iron-strange'?54:process.env.NW_TEST_KIT==='captain-iron'?53:52,skills:['capreturn','capcover','capguard','capcounter'],ult:155,pveUlt:155});
  // Returning segment is the only one that awards the graze; an enemy is hurt once.
  await tap('q',19);const go=await info();assert.equal(go.ally.bar,0);assert.ok(go.e.hp<300);
  await ticks(40);const back=await info();assert.equal(back.ally.bar,7);near(back.e.hp,go.e.hp);
  const hitAlly=await page.evaluate(()=>{
   const [p,e,a]=G.players;
   e.inv=a.inv=0;const before=p.meter,u=a.barrier;
   hkHit(e,a,{dmg:2,kb:0,el:'steel'},-1);
   const first=p.meter-before;a.inv=0;hkHit(e,a,{dmg:2,kb:0,el:'steel'},-1);
   return {before:u,after:a.barrier,first,second:p.meter-before};
  });
  assert.equal(hitAlly.first,3);assert.equal(hitAlly.second,3);assert.ok(hitAlly.after<hitAlly.before);
  // Advancing E marks rear ally; a real skill hit consumes the mark, unlike a basic hit.
  await init();
  await page.evaluate(()=>{G.players[2].x=257;});
  await tap('e',31);
  const e=await info();assert.ok(e.p.x>332);assert.equal(e.ally.bonus,true);
  const eBonus=await page.evaluate(()=>{
   const [p,o,a]=G.players;
   const normal=()=>{o.inv=0;o.hp=300;o.state='idle';};normal();
   hkHit(a,o,{dmg:6,kb:0,id:'L1',noMeter:true});const afterBasic=NW_CAP.hasBonus(a);
   normal();srcRun(mkSrc(a,'gale'),()=>hkHit(a,o,{dmg:6,kb:0,noMeter:true}));
   const boosted=300-o.hp, consumed=!NW_CAP.hasBonus(a);normal();
   srcRun(mkSrc(a,'gale'),()=>hkHit(a,o,{dmg:6,kb:0,noMeter:true}));
   return {afterBasic,boosted,base:300-o.hp,consumed};
  });
  assert.equal(eBonus.afterBasic,true);assert.equal(eBonus.consumed,true);near(eBonus.boosted/eBonus.base,1.12,.001);
  await init();await tap('r',28);assert.equal((await info()).ally.bar,12);
  // Held-F and return-F use separate lanes; far targets outside the engaged lane stay unharmed.
  await init();await tap('f',1);assert.equal((await info()).cine,'beam');await ticks(94);
  const f=await info();assert.ok(f.e.hp<300);assert.equal(f.p.m,170+11.7*.26);assert.ok(f.fx.every(k=>k[3]!==31));
  await init();await page.evaluate(()=>{G.training.target.x=585;});await tap('q',22);await tap('f',1);
  assert.equal((await info()).cine,'beam');
  await page.evaluate(()=>{G.training.target.x=520;});await ticks(50);
  const fAir=await info();assert.ok(fAir.e.hp<300,'airborne-shield route reaches a target outside held-shield lane');assert.ok(fAir.fx.some(k=>k[0]==='cap-sweep'&&k[3]===31));
  // I lasts independently of the casting animation; two eligible allies share one finite budget.
  await init();
  await page.evaluate(()=>{
   const [p,e,a]=G.players;Object.assign(a,{x:253,y:419});
   const q=mkPlayer(4,[],'solo',null,'ranger');Object.assign(q,{x:221,y:419});
   placeTrainingFighter(q);p.meter=155;
  });
  await tap('i',1);assert.equal((await info()).cine,'ult');await ticks(133);
  const i=await info();assert.equal(i.pool,true);assert.equal(i.p.m,0);assert.equal(i.p.state,'idle');
  const use=await page.evaluate(()=>{
   const [p,e,a,b]=G.players;const pool=()=>G.hk.find(o=>o.kind==='cap-defence'&&o.life===210&&!o.dead).b;
   const h=a.hp;hkHit(e,a,{dmg:18,kb:0},1);const wrongSide=pool(),rearHp=a.hp;
   a.inv=0;a.state='idle';a.y=419;const start=b.hp;a.x=p.x-45;b.x=p.x-70;
   hkHit(e,a,{dmg:22,kb:0},-1);const first=pool();
   hkHit(e,b,{dmg:50,kb:0},-1);return {h,rearHp,wrongSide,first,remaining:pool(),bHP:b.hp,start,pEnergy:p.meter};
  });
  assert.equal(use.wrongSide,24);assert.ok(use.rearHp<use.h);assert.ok(use.first<24&&use.first>0);
  assert.equal(use.remaining,0);assert.ok(use.bHP<use.start);assert.equal(use.pEnergy,3);
  await tap('i',25);assert.equal((await info()).pool,false);
  // PvP release sees original I eligibility, not disconnected/captured-later targets.
  await init();
  await page.evaluate(()=>{const q=mkPlayer(3,[],'solo',null,'ranger');Object.assign(q,{x:770,y:419,hp:300,maxHp:300});placeTrainingFighter(q);});
  await tap('i',135);assert.ok((await info()).pool);
  await page.evaluate(()=>{G.players.find(p=>p.idx===3).x=495;});
  await tap('i',34);const iDmg=await page.evaluate(()=>[300-G.training.target.hp,300-G.players.find(p=>p.idx===3).hp, G.pvp.stats[0]?.casts[4]]);
  near(iDmg[0],18);assert.equal(iDmg[1],0);assert.equal(iDmg[2],1);
  const pve={};
  for(const [key,n] of [['q',60],['e',30],['r',29],['f',44],['i',52]]){
   await init(false);
   await page.evaluate(key=>{
    const p=G.players[0],a=G.players[1],e=G.training.target;
    p.meter=key==='i'?155:220;e.x=key==='r'?420:415;e.y=419;
    if(key==='e'||key==='i')a.x=249;
   },key);
   await tap(key,n);
   const d=await info();
   if(key==='q')assert.ok(d.e.hp<300&&d.ally.bar===7);
   if(key==='e')assert.ok(d.p.x>332&&d.ally.bonus);
   if(key==='r')assert.equal(d.ally.bar,12);
   if(key==='f')assert.ok(d.e.hp<300&&!d.cine);
   if(key==='i'){
    assert.ok(d.pool&&!d.cine);assert.equal(d.p.m,0);
    await page.evaluate(()=>{
     const [p,a]=G.players,e=G.training.target;remove();
     function remove(){G.enemies=[];const g=spawn('golem',true);Object.assign(g,{x:450,y:419,z:0,vx:0,vy:0,cd:10000,state:'move',hp:400,maxHp:400});G.training.target=g;}
     a.inv=0;hurtPlayer(a,9,-1,false,'steel',G.training.target);
    });
    await tap('i',24);
    const boss=await info();assert.ok(boss.e.hp<400&&boss.e.hp>=374);assert.equal(boss.pool,false);
    pve.bossHp=boss.e.hp;
   }
   pve[key]={damage:300-d.e.hp,shield:d.ally.bar};
  }
  console.log(JSON.stringify({Q:300-back.e.hp,E:eBonus,Rshield:12,heldF:300-f.e.hp,returnF:300-fAir.e.hp,ultimate:iDmg,pool:use,pve}));
  // Classic Solo entry and wave, separate from the training dummy/Boss fixture.
  await page.evaluate(()=>{toTitle();openSelect('solo');SEL.i=CLASS_ORDER.indexOf('captain');startSolo();});
  const wave=await page.evaluate(()=>{
   for(let i=0;i<1100&&!G.enemies.length;i++)step();
   const p=G.players[0];
   const e=G.enemies.find(q=>q.hp>0&&q.z<30);
   if(!e)throw Error('no natural grounded enemy');
   const y=Math.min(GB-30,Math.max(GT+30,e.y));
   const x=Math.min(W-150,Math.max(170,e.x));
   Object.assign(e,{x,y,vx:0,vy:0,cd:999,inv:0,state:'move'});
   Object.assign(p,{x:x-95,y,face:1,state:'idle',vx:0,vy:0,z:0,inv:0});
   return {id:e.id,type:e.type,hp:e.hp,roster:p.cls,nativeRun:!!G.run,training:!!G.training,rank:{...RUN.sk},ult:RUN.ult};
  });
  assert.ok(Number.isInteger(wave.id)&&wave.nativeRun&&!wave.training&&wave.roster==='captain');
  assert.deepEqual(wave.rank,{gale:1,root:0,vac:0,beam:0});assert.equal(wave.ult,false);
  await tap('q',32);
  const soloAfter=await page.evaluate(id=>{
   const p=G.players[0],e=G.enemies.find(q=>q.id===id);
   return {hp:e?.hp??0,id:e?.id,ultCine:G.cine?.slot??null,stop:G.tstop||0,qCd:p.cds.gale};
  },wave.id);
  assert.equal(soloAfter.id,wave.id);
  assert.ok(soloAfter.hp<wave.hp&&soloAfter.qCd>0,JSON.stringify({wave,soloAfter}));
  assert.equal(soloAfter.stop,0);
  console.log(JSON.stringify({classicSolo:{wave,soloAfter,positionsStaged:true}}));
  assert.deepEqual(errors,[]);
  await page.goto(origin);
  const off=await page.evaluate(()=>({count:CLASS_ORDER.length,found:CLASSES.captain,active:NW_CAP.active}));
  assert.equal(off.count,51);assert.equal(off.found,undefined);assert.equal(off.active,false);
  console.log('PASS Captain five-slot browser keys plus real PvE damage/defence, relay is tested separately; no-flag canonical 51 unchanged.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});

