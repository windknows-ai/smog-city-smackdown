'use strict';
// Four independent browser users, actual FFA finish and host keyboard rematch.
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
   Object.assign(RULES,{mode:1,fmt:1,time:180,haz:0,can:0,dmg:100,hp:100,en:0});
   MYLINE=line;sendLine();syncPVP();
  },lines[0]);
  await wait(host,line=>G.players.length===4&&G.players.every((p,i)=>i===0||p.pkRaw?.join()===line[i].join()),lines);
  await host.evaluate(()=>startRoom());
  await all(()=>G.pvp?.st==='fight'&&!G.pvp.teams&&G.players.length===4);
  console.log('Round 1');const owners=await host.evaluate(()=>G.players.map(p=>[p.idx,p.cls,pside(p),p.uid]));
  assert.deepEqual(owners.map(p=>p.slice(0,3)),[['odin',0],['lincoln',1],['greta',2],['tesla',3]].map((p,i)=>[i,...p]));
  const attacker=guests[1];
  await host.evaluate(()=>{
   const y=(GT+GB)/2;
   G.pvp.chaos=false;G.truck=null;
   G.players.forEach((p,i)=>Object.assign(p,{x:[870,509,330,940][i],y,z:0,vx:0,vy:0,inv:0,state:'idle',barrier:0,face:1}));
   G.players.forEach(p=>{if(p.idx!==2)p.hp=1;});
  });
  await all(()=>G.players[1].hp===1&&G.players[2].x===330);
  await attacker.bringToFront();
  const key=async(page,key)=>{await page.keyboard.down(key);await new Promise(r=>setTimeout(r,110));await page.keyboard.up(key);};
  await key(attacker,'e');
  await all(()=>G.players[1].hp===0&&G.players[0].hp===1&&G.players[3].hp===1&&G.pvp.st==='fight');
  console.log('FFA first KO, no premature winner');
  await wait(host,()=>G.players[2].state==='idle');
  await host.evaluate(()=>{
   const [a,b,c,d]=G.players;
   Object.assign(a,{x:495,y:c.y,inv:0});
   Object.assign(d,{x:510,y:c.y,inv:0});
   c.cds.root=0;G.truck=null;
  });
  await all(()=>G.players[0].x===495&&G.players[3].x===510);
  await key(attacker,'e');
  await all(()=>G.state==='win'&&G.pvp.champ===2&&G.pvp.score[2]===1&&pst(G.players[2]).casts[1]===2);
  console.log('FFA champion and score on all four peers');
  await host.bringToFront();await key(host,'Enter');
  await all(()=>G.pvp?.round===1&&G.pvp.st==='fight'&&!G.pvp.teams&&G.players.length===4&&G.players.every(p=>p.hp===p.maxHp)&&G.pvp.score.every(n=>!n));
  assert.deepEqual(await host.evaluate(()=>G.players.map(p=>[p.idx,p.cls,pside(p),p.uid])),owners);
  assert.deepEqual(errors,[]);
  console.log('PASS four real clients: FFA finishes, all clients show stats, host Enter rematch retains identities and resets health/score.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
