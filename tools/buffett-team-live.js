'use strict';
// Four real players in a private relay room. Verify one U over five actual pulses.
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
  const lines=[['odin','ranger','qin'],['buffett','wukong','turing'],['greta','einstein','curie'],['tesla','darwin','mbappe']];
  for(let i=0;i<guests.length;i++){
   const guest=guests[i],line=lines[i+1];
   await guest.evaluate(c=>netJoin(c),code);await wait(guest,()=>NET.hostPeer);
   await guest.evaluate(line=>{MYLINE=line;sendLine();},line);
   await wait(host,n=>G.players.length===n,i+2);console.log('Guest joined',i+1);
  }
  await host.evaluate(line=>{
   Object.assign(RULES,{mode:2,fmt:1,time:180,haz:0,can:0,dmg:100,hp:100,en:0});
   MYLINE=line;sendLine();syncPVP();
  },lines[0]);
  await wait(host,line=>G.players.length===4&&G.players.every((p,i)=>i===0||p.pkRaw?.join()===line[i].join()),lines);
  await host.evaluate(()=>startRoom());
  await all(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players.length===4);
  console.log('Round 1');const owners=await host.evaluate(()=>G.players.map(p=>[p.idx,p.cls,pside(p),p.uid]));
  assert.deepEqual(owners.map(p=>p.slice(0,3)),[['odin',0],['buffett',1],['greta',0],['tesla',1]].map((p,i)=>[i,...p]));
  const caster=guests[0];
  await host.evaluate(()=>{
   const y=(GT+GB)/2;
   G.pvp.chaos=false;G.truck=null;
   G.players.forEach((p,i)=>Object.assign(p,{x:[432,565,490,515][i],y:y+(i===2?16:0),z:0,vx:0,vy:0,inv:0,state:'idle',barrier:0,face:i===1?-1:1,hp:800,maxHp:800}));
   const caster=G.players[1];caster.meter=ultCost(1,caster);caster.ultCool=0;
   window.teamPulses=[];
   const original=hkArea;
   hkArea=function(p,x,y,r,a,...rest){
    if(p!==caster||TICKOBJ?.kind!=='cash'||!a?.ult)return original.call(this,p,x,y,r,a,...rest);
    const at=TICKOBJ.t,before=G.players.map(q=>q.hp),legal=G.players.map(q=>pvpHittable(q));
    const value=original.call(this,p,x,y,r,a,...rest);
    teamPulses.push({at,legal,delta:G.players.map((q,i)=>+(before[i]-q.hp).toFixed(4))});
    return value;
   };
  });
  await all(()=>G.players[0].hp===800&&G.players[1].x===565&&G.players[2].hp===800&&G.players[3].hp===800);
  await caster.bringToFront();await caster.keyboard.down('i');await new Promise(r=>setTimeout(r,100));await caster.keyboard.up('i');
  await all(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().player===1);
  await wait(host,()=>teamPulses.length===5);
  const evidence=await host.evaluate(()=>({rows:teamPulses,hp:G.players.map(p=>p.hp),cast:pst(G.players[1]).casts[4]}));
  assert.deepEqual(evidence.rows.map(r=>r.at),[30,90,150,210,270]);
  assert.ok(evidence.rows.every(r=>r.delta[0]>0&&r.delta[2]>0&&r.delta[1]===0&&r.delta[3]===0),'pulse must independently hit both opposing players, not self or ally: '+JSON.stringify(evidence));
  assert.equal(evidence.cast,1);
  await all(hp=>G.players.every((p,i)=>Math.abs(p.hp-hp[i])<=.11),evidence.hp);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(evidence));
  console.log('PASS both opponents independently take five Buffett pulses; same four-client HP, no ally damage or doubled cast.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
