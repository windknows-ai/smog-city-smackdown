'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const {origin,pinLocalCandidate,watchArt,artMark,actualArt}=require('./nw-rally-linked-art.cjs');
(async()=>{
 const B=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-background-timer-throttling']});
 try{
  const tabs=[],errors=[];
  for(let i=0;i<4;i++){
   const p=await(await B.createBrowserContext()).newPage();
   p.on('pageerror',e=>errors.push(e.stack));tabs.push(p);
   await pinLocalCandidate(p);await watchArt(p);await p.goto(origin+'?newKits=rally');await p.keyboard.press('Enter');
  }
  const [h,enemy,ally,other]=tabs;
  const all=(f,...a)=>Promise.all(tabs.map(p=>p.waitForFunction(f,{timeout:16000,polling:80},...a)));
  const ready=(p,f,...a)=>p.waitForFunction(f,{timeout:16000},...a);
  await h.evaluate(()=>netHost());await ready(h,()=>NET.code&&NET.room);
  const code=await h.evaluate(()=>NET.code),ids=['leechongwei','odin','brucelee','bolt'];
  for(const [i,p] of tabs.slice(1).entries()){
   await p.evaluate(c=>netJoin(c),code);await ready(p,()=>NET.hostPeer);
   await p.evaluate(id=>{MYLINE=[id];sendLine();},ids[i+1]);
   await ready(h,n=>G.players.length===n,i+2);
  }
  await h.evaluate(()=>{MYLINE=['leechongwei'];sendLine();Object.assign(RULES,{mode:2,fmt:1,time:170,haz:0,can:0,dmg:100,hp:100,en:0});syncPVP();});
  await ready(h,ids=>G.players.every((p,i)=>!i||p.pkRaw?.[0]===ids[i]),ids);
  await h.evaluate(()=>startRoom());
  await all(()=>G.pvp?.teams&&G.pvp.st==='fight'&&G.players.length===4);
  const key={ult:'i',gale:'q',root:'e',vac:'r',beam:'f',right:'ArrowRight',light:'j'};
  const press=async(p,k,ms=57)=>{
   await p.bringToFront();await p.keyboard.down(key[k]);
   await new Promise(r=>setTimeout(r,ms));
   await p.keyboard.up(key[k]);
  };
  const reset=async(x,y,hp)=>{
   await h.evaluate((x,y,hp)=>{
    const t=(GT+GB)/2;G.truck=null;G.cineNext=0;
    G.players.forEach((z,i)=>Object.assign(z,{x:x[i],y:t+y[i],hp:hp[i],maxHp:300,z:0,face:1,vx:0,vy:0,vz:0,inv:0,stun:0,hardStun:0,brk:false,
      state:'idle',t:0,barrier:0,meter:150,guard:0,cds:{gale:0,root:0,vac:0,beam:0},ultCool:0}));
   },x,y,hp);
   await all((hp,x)=>G.players.every((p,i)=>Math.abs(p.hp-hp[i])<.02&&Math.abs(p.x-x[i])<.05),hp,x);
  };
  const out={};
  await reset([300,810,361,865],[0,0,0,70],[300,300,190,300]);await press(h,'gale');
  await all(()=>Math.abs(G.players[2].hp-193.6)<.015);out.q=193.6;
  await reset([300,810,414,865],[0,0,0,70],[300,300,201,300]);await press(h,'root');
  await ready(h,()=>G.hk.some(o=>o.by===G.players[0]&&o.kind==='nw-rally-shuttle'&&o.r===2&&o.t>21));
  await press(ally,'right',330);
  // Verify a real remote teammate enters the E landing marker (removed on pass).
  await ready(h,()=>!G.hk.some(o=>o.by===G.players[0]&&o.kind==='nw-rally-shuttle'&&o.r===2));
  out.e=await h.evaluate(()=>G.players[2].x);
  await ready(h,()=>!G.players[2].inp.held.right&&Math.abs(G.players[2].vx)<.05);
  await reset([300,810,378,865],[0,0,0,70],[300,300,202,300]);await press(h,'vac');
  await all(()=>G.players[2].barrier===8&&Math.abs(G.players[2].x-378)<.05&&G.players[0].x!==300);out.r=8;
  await reset([300,810,401,865],[0,0,0,70],[300,300,203,300]);await press(h,'beam');
  await all(()=>Math.abs(G.players[2].hp-207)<.015);out.fInitial=207;
  await h.evaluate(()=>{const a=G.players[0],e=G.players[1];a.x=401;e.x=503;e.y=a.y;});
  await press(h,'beam');
  await all(()=>Math.abs(G.players[1].hp-289.6)<.015&&G.players[0].meter<120);out.fReturn=289.6;
  await reset([300,401,435,873],[0,0,0,76],[300,300,91,300]);await press(h,'ult');
  await ready(h,()=>!!CANDIDATE_RALLY.memory(G.players[0]).rescue);
  await ready(h,()=>G.players[0].state==='idle');
  await press(enemy,'light');
  await ready(h,()=>CANDIDATE_RALLY.memory(G.players[0]).rescue?.candidate===G.players[2]);
  const threshold=await h.evaluate(()=>G.players[2].hp);
  assert(threshold>0&&threshold<90);
  const before=await artMark(tabs);await press(h,'ult');
  const rescuedDraws=await actualArt(tabs,['leechongwei_i.webp','nw-rally-lee-shuttle.webp'],before);
  await all(hp=>Math.abs(G.players[2].hp-(hp+9.6))<.025,threshold);
  out.i={threshold,recovery:9.6,allFour:true,rescuedDraws};
  assert.deepEqual(errors,[]);console.log('PASS linked candidate Lee genuine 2v2 all supports '+JSON.stringify(out));
 }finally{await B.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
