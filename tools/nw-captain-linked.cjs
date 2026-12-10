
'use strict';
const assert=require('node:assert/strict'),pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const base=process.env.CAP_ORIGIN||'http://127.0.0.1:53217/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
  const pages=[],errs=[];
  for(let j=0;j<4;j++){
   const p=await(await b.createBrowserContext()).newPage();pages.push(p);p.on('pageerror',e=>errs.push(e.stack));
   if(process.env.CAP_VISUAL)await p.evaluateOnNewDocument(()=>{
    window.capWardDraws=0;window.capTeamDraws=0;
    const draw=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
     if(img?.src?.endsWith('/fx/captain-team-ward.webp')&&img.naturalWidth>0){window.capWardDraws++;if(args[3]===104&&this.globalAlpha>.04)window.capTeamDraws++;}
     return draw.call(this,img,...args);
    };
   });
   await p.goto(base+'?newKits='+(process.env.NW_TEST_KIT||'captain'));await p.keyboard.press('Enter');
  }
  const [h,attacker,squad,other]=pages;
  const w=(p,f,...args)=>p.waitForFunction(f,{timeout:18000,polling:45},...args);
  const all=(f,...args)=>Promise.all(pages.map(p=>w(p,f,...args)));
  await h.evaluate(()=>netHost());await w(h,()=>NET.code&&NET.room);
  const code=await h.evaluate(()=>NET.code),roster=['captain','ronaldo','ranger','tesla'];
  for(let j=1;j<pages.length;j++){
   const p=pages[j];await p.evaluate(c=>netJoin(c),code);await w(p,()=>NET.hostPeer);
   await p.evaluate(k=>{MYLINE=[k];sendLine();},roster[j]);await w(h,n=>G.players.length===n,j+1);
  }
  await h.evaluate(()=>{MYLINE=['captain'];sendLine();Object.assign(RULES,{mode:2,fmt:1,time:170,haz:0,can:0,dmg:100,hp:100,en:0});syncPVP();});
  await w(h,r=>G.players.slice(1).every((p,i)=>p.pkRaw?.[0]===r[i+1]),roster);
  await h.evaluate(()=>startRoom());
  await all(()=>G.pvp?.teams&&G.pvp.st==='fight'&&G.players[0].cls==='captain');
  for(const p of [attacker,squad,other]){await p.bringToFront();await p.keyboard.press('ArrowUp');}
  await w(h,()=>G.players.slice(1).every(p=>NET.inSeq[p.peer]?.cv===1));
  async function seed(enemyX=428,allyX=352,otherX=795){
   await h.evaluate(({enemyX,allyX,otherX})=>{
    const [p,e,a,b]=G.players,y=(GT+GB)/2,t={z:0,vx:0,vy:0,vz:0,inv:0,stun:0,t:0,pinUntil:0,hardStun:0,brk:false,barrier:0,barrierT:0,state:'idle'};
    Object.assign(p,t,{x:300,y,meter:220,face:1,ultCool:0});p.cds={gale:0,root:0,vac:0,beam:0};
    Object.assign(e,t,{x:enemyX,y,face:-1,hp:300,maxHp:300});Object.assign(a,t,{x:allyX,y,hp:100,maxHp:150});
    Object.assign(b,t,{x:otherX,y,hp:300,maxHp:300,face:-1});
    p.buf.ult=0;G.cineNext=0;G.hk=G.hk.filter(o=>!o.kind.startsWith('cap-'));
   },{enemyX,allyX,otherX});
   await all(()=>G.players[1].hp===300&&G.players[2].hp===100&&G.players[2].barrier===0);
  }
  async function press(p,k){
   await p.bringToFront();await p.keyboard.down(k);await new Promise(r=>setTimeout(r,64));await p.keyboard.up(k);
  }
  const shared=async()=>Promise.all(pages.map(p=>p.evaluate(()=>[G.players[0].meter,G.players[1].hp,G.players[2].barrier,G.players[3].hp])));
  await seed();await press(h,'q');
  await all(()=>G.players[1].hp<300&&G.players[2].barrier===7);
  const Q=await shared();
  await seed(428,257);
  await press(h,'e');await w(h,()=>NW_CAP.hasBonus(G.players[2]));
  await all(()=>G.players[0].x>332);
  const E=await shared();
  if(process.env.CAP_VISUAL)await Promise.all(pages.map(p=>p.evaluate(()=>{window.capWardDraws=0;window.capTeamDraws=0;})));
  await seed(428,350);await press(h,'r');await all(()=>G.players[2].barrier===12);
  const R=await shared();
  if(process.env.CAP_VISUAL)await all(()=>window.capWardDraws>0);
  await seed();await press(h,'f');await all(()=>pvpCinematicView()?.slot==='beam'); console.log('all peers saw F cue'); await all(()=>G.players[1].hp<300);
  const F=await shared();
  await seed(428,251,770);
  await press(h,'i');await all(()=>pvpCinematicView()?.slot==='ult'); console.log('all peers saw I cue');
  await w(h,()=>NW_CAP.releasing(G.players[0]));
  await all(()=>G.hk.some(o=>o.kind==='cap-defence'&&o.b===24));
  if(process.env.CAP_VISUAL){
   await Promise.all(pages.map(p=>p.evaluate(()=>{window.capWardDraws=0;window.capTeamDraws=0;})));
   await all(()=>window.capWardDraws>0);
   if(process.env.CAP_SCREEN){
    await h.screenshot({path:process.env.CAP_SCREEN+'-host.png'});
    await attacker.screenshot({path:process.env.CAP_SCREEN+'-guest.png'});
   }
  }
  await h.evaluate(()=>{G.players[3].x=495;});
  await all(()=>Math.abs(G.players[3].x-495)<3);
  await press(h,'i');await all(()=>Math.abs(G.players[1].hp-282)<.2&&G.players[3].hp===300);
  const I=await shared();
  // A separate paid cast is left alone: the timed defensive line should not emit the manual damage wave.
  await w(h,()=>['idle','walk'].includes(G.players[0].state));
  await seed(428,251,770);
  const prev=await h.evaluate(()=>pst(G.players[0]).casts[4]);
  const seen=await Promise.all(pages.map(p=>p.evaluate(()=>window.capTeamDraws)));
  await press(h,'i');
  await all(()=>G.hk.some(o=>o.kind==='cap-defence'&&o.b===24&&o.life===210));
  if(process.env.CAP_VISUAL)await Promise.all(pages.map((p,j)=>w(p,n=>window.capTeamDraws>n,seen[j])));
  await all(()=>!G.hk.some(o=>o.kind==='cap-defence'&&o.life===210));
  assert.equal(await h.evaluate(()=>NW_CAP.releasing(G.players[0])),false,'expired ward still recastable');
  const draws=await Promise.all(pages.map(p=>p.evaluate(()=>window.capTeamDraws)));
  await new Promise(r=>setTimeout(r,340));
  assert.deepEqual(await Promise.all(pages.map(p=>p.evaluate(()=>window.capTeamDraws))),draws,'expired ward still renders');
  const expiry=await shared();
  assert.ok(expiry.every(row=>row[1]===300&&row[3]===300),'expiry itself emits a hit');
  assert.equal(await h.evaluate(()=>pst(G.players[0]).casts[4]),prev+1,'ward paid once');
  assert.deepEqual(errs,[]);
  console.log(JSON.stringify({Q,E,R,F,I,expiry,teamDraws:draws.map((n,j)=>n-seen[j]),counts:pages.length,network:'4 real Chromium peers, native relay'}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});


