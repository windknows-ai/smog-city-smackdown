'use strict';
// Four independent browser users in a private real relay room. Fixture
// positions and low enemy HP accelerate a round; only real keys deal damage.
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const pages=[],errors=[];
  for(let i=0;i<4;i++){
   const page=await(await b.createBrowserContext()).newPage();page.on('pageerror',e=>errors.push(e.message));pages.push(page);
   await page.goto(process.argv[2]||'http://127.0.0.1:53054/');
  }
  const [host,...guests]=pages;
  const wait=(page,fn,...args)=>page.waitForFunction(fn,{timeout:16000,polling:100},...args);
  const all=(fn,...args)=>Promise.all(pages.map(page=>wait(page,fn,...args)));
  await host.evaluate(()=>netHost());await wait(host,()=>NET.room&&NET.code);
  const code=await host.evaluate(()=>NET.code);console.log('Host room opened');
  const lines=[['odin','ranger','qin'],['lincoln','wukong','turing'],['greta','einstein','curie'],['tesla','darwin','mbappe']];
  for(let i=0;i<guests.length;i++){
   const guest=guests[i],line=lines[i+1];
   await guest.evaluate(c=>netJoin(c),code);await wait(guest,()=>NET.hostPeer);
   await guest.evaluate(line=>{MYLINE=line;sendLine();},line);
   await wait(host,n=>G.players.length===n,i+2);console.log('Guest joined',i+1);
  }
  await host.evaluate(line=>{
   Object.assign(RULES,{mode:2,fmt:3,time:180,haz:0,can:0,dmg:100,hp:100,en:0});
   MYLINE=line;sendLine();syncPVP();
  },lines[0]);
  await wait(host,line=>G.players.length===4&&G.players.every((p,i)=>i===0||p.pkRaw?.join()===line[i].join()),lines);
  await host.evaluate(()=>startRoom());
  await all(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players.length===4);
  console.log('Round 1');const owners=await host.evaluate(()=>G.players.map(p=>[p.idx,p.cls,pside(p),p.uid]));
  assert.deepEqual(owners.map(p=>p.slice(0,3)),[['odin',0],['lincoln',1],['greta',0],['tesla',1]].map((p,i)=>[i,...p]));
  const attacker=guests[1];
  await host.evaluate(()=>{
   G.pvp.chaos=false;G.truck=null;
   const [a,b,c,d]=G.players;
   const y=(GT+GB)/2;
   G.players.forEach((p,i)=>Object.assign(p,{x:[480,509,330,870][i],y:y+(i===3?70:0),z:0,vx:0,vy:0,inv:0,state:'idle',barrier:0,face:1}));
   b.hp=1; d.hp=1; c.cds.root=0; a.hp=70;
  });
  await all(()=>G.players[0].hp===70&&G.players[1].hp===1&&G.players[2].x===330&&G.players[3].hp===1);
  await attacker.bringToFront();await attacker.keyboard.down('e');await new Promise(r=>setTimeout(r,110));await attacker.keyboard.up('e');
  await wait(host,()=>G.players[1].hp===0&&pst(G.players[2]).casts[1]===1&&G.pvp.st==='fight').catch(async ex=>{console.log('first diagnostic',JSON.stringify(await Promise.all([host,attacker].map(q=>q.evaluate(()=>({room:NET.room.direct(),st:G.pvp.st,roster:G.players.map(p=>[p.idx,p.cls,p.hp,p.x,p.y,p.face,p.peer,p.netGone,pst(p).casts])}))))));throw ex;});
  assert.deepEqual(await host.evaluate(()=>[G.players[0].hp,G.players[3].hp]),[70,1],'Friendly fire or off-lane hit');
  console.log('First KO');await all(()=>G.players[1].hp===0&&G.players[0].hp===70&&G.pvp.st==='fight');
  await wait(host,()=>G.players[2].state==='idle');
  await host.evaluate(()=>{
   const [a,b,c,d]=G.players;
   d.y=c.y;d.x=510;d.inv=0;c.cds.root=0;G.truck=null;
   d.meter=26; b.meter=19;
  });
  await all(()=>Math.abs(G.players[3].y-G.players[2].y)<2&&G.players[3].x===510);
  await attacker.bringToFront();await attacker.keyboard.down('e');await new Promise(r=>setTimeout(r,110));await attacker.keyboard.up('e');
  await wait(host,()=>G.pvp.st==='ko'&&G.pvp.win===0&&pst(G.players[2]).casts[1]===2).catch(async ex=>{console.log('second diagnostic',JSON.stringify(await host.evaluate(()=>({st:G.pvp.st,r:G.pvp.round,w:G.pvp.win,p:G.players.map(p=>[p.cls,p.hp,p.x,p.y,p.state,p.cds,pst(p).casts])}))));throw ex;});
  const expectedMeter=await host.evaluate(()=>[G.players[1].meter,G.players[3].meter]); console.log('Second KO',expectedMeter); await all(()=>G.pvp?.round===2&&G.pvp.st==='fight'&&G.players.map(p=>p.cls).join()==='odin,wukong,greta,darwin');
  assert.deepEqual(await host.evaluate(()=>G.players.map(p=>[p.uid,p.hp,p.meter]).filter((_,i)=>i%2)),
   [[owners[1][3],await host.evaluate(()=>G.players[1].maxHp),expectedMeter[0]],[owners[3][3],await host.evaluate(()=>G.players[3].maxHp),expectedMeter[1]]]);
  await all(()=>G.players[0].hp===70&&G.pvp.score[0]===1);
  assert.deepEqual(errors,[]);
  console.log('PASS four real clients: teammate unharmed, opposing second KO scores only once, both reserves and UID synced, survivor HP and energy carried.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
