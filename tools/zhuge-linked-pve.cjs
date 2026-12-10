'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=(process.argv[2]||'http://127.0.0.1:53221/')+'?debut=zhuge';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
  const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),pages=[host,guest],errors=[];
  for(const page of pages){page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.keyboard.press('Enter');}
  const one=(page,f,...args)=>page.waitForFunction(f,{timeout:12000},...args);
  const both=(f,...args)=>Promise.all(pages.map(p=>one(p,f,...args)));
  await host.evaluate(()=>netHost());await one(host,()=>NET.room&&NET.code);
  await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await one(guest,()=>NET.hostPeer);
  await guest.evaluate(()=>{MYLINE=['bolt'];sendLine();});
  await host.evaluate(()=>{MYLINE=['zhugeliang'];sendLine();RULES.run=0;RULES.mode=0;syncPVP();});
  await one(host,()=>G.players[1]?.pkRaw?.[0]==='bolt');
  await host.evaluate(()=>startRoom());
  await both(()=>!G.pvp&&!G.run&&G.state==='play'&&G.players[0]?.cls==='zhugeliang'&&G.players[1]?.cls==='bolt');
  async function fixture(dx,dy=0,type='gob',z=0){
    await host.evaluate(({dx,dy,type,z})=>{
       const [p,q]=G.players,y=(GT+GB)/2;
       G.queue=[];G.mols=[];G.enemies=[];G.proj=[];G.props=[];G.hk=[];G.hitstop=0;
       sigOf(p).reset(p);
       Object.assign(p,{x:350,y,state:'idle',t:0,stun:0,hardStun:0,face:1,meter:245,cds:{},ultCool:0,z:0,vx:0,vy:0,vz:0});
       Object.assign(q,{x:855,y});
       const e=spawn(type,true);
       Object.assign(e,{x:350+dx,y:y+dy,hp:650,maxHp:650,z,vx:0,vy:0,vz:0,state:'move',trainingDummy:true,cd:800,spCd:700,el:'nature'});
       // A far slow native shot witnesses that PvE never pauses projectiles.
       G.proj.push({kind:'smog',owner:'enemy',x:933,y:y+65,z:35,vx:-1,vy:0,life:180,dmg:1});
    },{dx,dy,type,z});
    await both(()=>G.enemies.some(e=>e.hp===650));
  }
  const validate=async(min,max)=>{
    await both((a,b)=>G.enemies.some(e=>e.hp<=650-a&&e.hp>=650-b)&&!G.pvp&&!pvpCinematicView(),min,max).catch(async err=>{
      console.log('failed HP bound',min,max,await host.evaluate(()=>({en:G.enemies.map(e=>[e.id,e.hp,e.x,e.y,e.z,e.state]), flags:G.players[0].zg.flags?.v&&[...G.players[0].zg.flags.v.prev.values()]})));
      throw err;
    });
    const hp=await Promise.all(pages.map(p=>p.evaluate(()=>Math.round(G.enemies.find(e=>e.hp>500).hp*10)/10)));
    // Native PvE snapshot packs monster HP at whole-number precision.
    assert.equal(hp[1],Math.round(hp[0]));
    return hp[0];
  };
  await fixture(188);await host.keyboard.press('q');console.log('PvE co-op Q HP',await validate(5,10));
  await fixture(65);await host.keyboard.press('e');
  await both(()=>G.hk.filter(o=>o.kind==='zhuge-floor'&&o.r===1).length===2);
  await one(host,()=>G.players[0].zg.flags?.v.prev.has(G.enemies[0]));
  await host.evaluate(()=>{const p=G.players[0],e=G.enemies[0];e.x=p.zg.flags.v.a[0]+13;});
  console.log('PvE co-op E HP',await validate(7,11));
  await fixture(84);await host.evaluate(()=>pushMol('CO2',478,G.players[0].y-45));
  await host.keyboard.press('r');console.log('PvE co-op R HP',await validate(2.5,5));
  await one(host,()=>G.captured.CO2>0);
  await fixture(95);await host.keyboard.press('f');
  console.log('PvE co-op F HP',await validate(13,22));
  assert(await host.evaluate(()=>G.proj.some(o=>o.life>100&&o.x<928)));
  await fixture(36);await host.keyboard.press('i');
  await both(()=>G.hk.filter(o=>o.kind==='zhuge-floor'&&o.r===6).length===4);
  await host.evaluate(()=>{const p=G.players[0],e=G.enemies[0];e.y=p.zg.gates.v.t-12;});
  console.log('PvE co-op I HP',await validate(24,36));
  assert(await host.evaluate(()=>!G.hk.some(o=>o.kind==='zhuge-front'&&o.r===9)&&G.players[0].meter>=145&&G.players[0].meter<150&&G.proj.some(o=>o.x<927)));
  assert.deepEqual(errors,[]);
  console.log('PASS two real linked co-op browsers; host and guest agree on all five native HP outcomes and live projectile progression.');
 }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
