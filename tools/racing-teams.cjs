'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=(process.argv[2]||'http://127.0.0.1:53219/')+'?debut=racing';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
  const tabs=[],errors=[];
  for(let i=0;i<4;i++){const p=await(await b.createBrowserContext()).newPage();tabs.push(p);p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
  const [h,enemy,ally,other]=tabs;
  const ready=(p,f,...args)=>p.waitForFunction(f,{timeout:15000,polling:69},...args);
  const all=(f,...args)=>Promise.all(tabs.map(p=>ready(p,f,...args)));
  await h.evaluate(()=>netHost());await ready(h,()=>NET.room&&NET.code);
  const code=await h.evaluate(()=>NET.code),ids=['hamilton','verstappen','brucelee','bolt'];
  for(const [i,p] of tabs.slice(1).entries()){
   await p.evaluate(c=>netJoin(c),code);await ready(p,()=>NET.hostPeer);
   await p.evaluate(id=>{MYLINE=[id];sendLine();},ids[i+1]);
   await ready(h,n=>G.players.length===n,i+2);
  }
  await h.evaluate(()=>{MYLINE=['hamilton'];sendLine();Object.assign(RULES,{mode:2,fmt:1,time:170,haz:0,can:0,dmg:100,hp:100,en:0});syncPVP();});
  await ready(h,ids=>G.players.every((p,i)=>!i||p.pkRaw?.[0]===ids[i]),ids);
  await h.evaluate(()=>startRoom());
  await all(()=>G.pvp?.teams&&G.pvp.st==='fight'&&G.players.length===4);
  const press=async(e,k,ms=65)=>{await e.bringToFront();await e.keyboard.down(k);await wait(ms);await e.keyboard.up(k);};
  const reset=async(positions)=>{
   await h.evaluate((x)=>{
    G.truck=null;G.cineNext=0;G.hitstop=0;G.hk=[];G.proj=[];G.props=[];
    const y=(GT+GB)/2;
    G.players.forEach((p,i)=>{sigOf(p).reset?.(p);Object.assign(p,{x:x[i],y,z:0,inv:0,hp:i===2?175:300,maxHp:300,meter:180,face:1,vx:0,vy:0,vz:0,stun:0,hardStun:0,brk:false,barrier:0,guard:0,state:'idle',t:0,cds:{},ultCool:0,rcRadioTo:0,el:'steel'});});
   },positions);
   await all(x=>G.players.every((p,i)=>Math.abs(p.x-x[i])<.07),positions);
  };
  await reset([300,755,347,915]);await press(h,'q');
  await all(()=>G.players[2].barrier===7&&G.players[0].barrier===0&&G.players[0].meter===183&&G.players[1].barrier===0);
  await reset([300,760,382,915]);await press(h,'e');
  await all(()=>Math.abs(G.players[2].hp-179.8)<.025&&G.players[0].meter===183);
  await ready(h,()=>G.players[0].state==='idle');
  await press(h,'r');
  await all(()=>G.players[2].meter===188&&G.players[0].meter===183).catch(async e=>{console.log(await h.evaluate(()=>G.players.map(p=>[p.cls,p.meter,p.state,p.cast,p.rcRadioTo])));throw e;});
  await ready(h,()=>G.players[2].rcRadioTo>G.frame);
  const ten=await h.evaluate(()=>{
   const h=G.players[0],enemy=G.players[1],q=G.players[2],gain=q.rcRadioTo,q0=q.hp; // authoritatively probe the same neutral 10-HP hit twice.
   hitPvP(q,{by:enemy,dmg:10/.6,kb:0,el:'steel'},1);const protectedHit=q0-q.hp;
   Object.assign(q,{state:'idle',t:0,inv:0,stun:0,rcRadioTo:0,hp:q0});
   hitPvP(q,{by:enemy,dmg:10/.6,kb:0,el:'steel'},1);const standard=q0-q.hp;
   return [protectedHit,standard,gain>G.frame];
  });
  assert.deepEqual(ten,[8.5,10,true]);
  await reset([300,760,349,915]);await press(h,'i');
  await ready(h,()=>G.players[0].rcDraw&&G.players[0].state!=='ult');
  await h.keyboard.down('d');await ready(h,()=>G.players[0].x>=485);await h.keyboard.up('d');await press(h,'i');
  await all(()=>G.hk.some(o=>o.kind==='race-ground'&&o.r===8&&o.by.cls==='hamilton'));
  await press(ally,'d',820);
  await all(()=>Math.abs(G.players[2].hp-181.4)<.027&&G.players[2].meter===190&&G.players[0].meter===63);
  assert.deepEqual(errors,[]);
  console.log('PASS four linked clients: Q ally-only shield 7 and caster +3; E flat 4.8 PvP and repair passive; R +8 to ally, one-hit damage 10 -> 8.5; I genuine guest ran the route +6.4/+10 once, caster +3.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
