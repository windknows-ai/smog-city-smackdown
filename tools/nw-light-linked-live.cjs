'use strict';
const art=require('./nw-light-linked-art.cjs');const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
  const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),errs=[];
  for(const p of [h,g]){
   await art.pinLocalCandidate(p);await art.watchArt(p);await p.setViewport({width:1280,height:720});p.on('pageerror',e=>errs.push(e.stack));await p.goto('http://127.0.0.1:53194/?newKits=light');await p.keyboard.press('Enter');
  }
  await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
  await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:16000});
  await h.evaluate(()=>{MYLINE=['carney'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
  await g.evaluate(()=>{MYLINE=['lightyagami'];sendLine();});await new Promise(r=>setTimeout(r,850));await h.evaluate(()=>startRoom());
  const pages=[h,g];let mark; const show=async(...files)=>console.log(JSON.stringify(await art.actualArt(pages,files,mark))); const both=(f,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(f,{timeout:12000},...args)));
  await both(()=>G.pvp?.st==='fight'&&G.players[1].cls==='lightyagami');
  async function seed(x){
   await h.evaluate(x=>{
    const y=(GT+GB)/2,[e,a]=G.players,q={hp:400,maxHp:400,z:0,vz:0,vx:0,vy:0,inv:0,brk:false,stun:0,state:'idle',t:0,barrier:0,pinUntil:0,hardStun:0};
    Object.assign(a,q,{x:300,y,face:1,meter:160,ultCool:0});Object.assign(e,q,{x,y,face:-1,meter:150,dashRefill:0,dashStock:2});
    a.cds={gale:0,root:0,vac:0,beam:0};e.cds={gale:0,root:0,vac:0,beam:0};G.cineNext=0;
   },x);
   await both(()=>G.players.every(p=>p.hp===400));
   for(const p of [h,g])await p.evaluate(()=>{globalThis.seen={};});
    mark=await art.artMark(pages);
  }
  for(const p of [h,g])await p.evaluate(()=>setInterval(()=>{
   const c=pvpCinematicView();if(c&&G.players[c.player]?.cls==='lightyagami')seen[c.slot]=c.id;
  },10));
  async function key(p,k,mods=[]){await p.bringToFront();for(const m of mods)await p.keyboard.down(m);
   await p.keyboard.down(k);await new Promise(r=>setTimeout(r,66));await p.keyboard.up(k);
   for(const m of mods)await p.keyboard.up(m);
  }
  const values={};
  async function read(name,loss){
    await both(l=>Math.abs(G.players[0].hp-(400-l))<.02,loss);
    const d=await Promise.all([h,g].map(p=>p.evaluate(()=>400-G.players[0].hp)));
    assert.ok(Math.abs(d[0]-d[1])<1e-6);assert.ok(Math.abs(d[0]-loss)<1e-5);values[name]=d[0];
  }
  await seed(426);await key(g,'q');await read('q',6.4);await show('light_q.webp');
  await both(()=>G.hk.some(o=>o.r===2&&o.by?.cls==='lightyagami'));
  await g.waitForFunction(()=>G.players[1].state==='idle');
  mark=await art.artMark(pages);await key(g,'r');await both(()=>G.hk.some(o=>o.r===4&&o.by?.cls==='lightyagami'&&o.t>17));
  await h.bringToFront();await h.keyboard.down('ArrowRight');await read('r_plus_q',12.8);await show('light_r.webp','nw-light-boundary.webp');await h.keyboard.up('ArrowRight');
  await seed(455);await key(g,'e');await both(()=>G.hk.some(o=>o.r===3&&o.by?.cls==='lightyagami'&&o.t>15));
  await h.bringToFront();await h.keyboard.down('ArrowLeft');await read('e',6.4);await show('light_e.webp','light_page.webp');await h.keyboard.up('ArrowLeft');
  await seed(560);await key(g,'e');await both(()=>G.hk.some(o=>o.r===3&&o.by?.cls==='lightyagami'&&o.t>15));
  await h.evaluate(()=>{G.players[0].x=467;});await key(g,'f');
  const fc=await both(()=>seen.beam);assert.equal(await fc[0].jsonValue(),await fc[1].jsonValue());await read('f',12.8);await show('light_f.webp','nw-light-falsepage.webp','nw-light-plaque.webp');
  for(const [kind,trigger,mode] of [[6,'l',[]],[7,'f',['ArrowDown']]]){
   await seed(420);await key(g,'i',mode);
   await both(k=>G.hk.some(o=>o.r===k&&o.tg?.uid===G.players[0].uid&&o.by?.cls==='lightyagami'),kind);
   assert.deepEqual(await Promise.all([h,g].map(p=>p.evaluate(()=>!!pvpCinematicView()))),[false,false]);
   await key(h,trigger);
   const ic=await both(()=>seen.ult);assert.equal(await ic[0].jsonValue(),await ic[1].jsonValue());
   const freeze=await Promise.all([h,g].map(p=>p.evaluate(()=>G.players[0].x)));assert.deepEqual(freeze,[420,420]);
   await read(kind===6?'i_dash':'i_f',25.6);await show('light_i.webp','nw-light-judgment.webp','nw-light-plaque.webp');
  }
  await both(()=>!pvpCinematicView()&&!G.hk.some(o=>o.kind==='nw-light-paper'&&[6,7,9,10].includes(o.r)));
  assert.equal(await h.evaluate(()=>NW_LIGHT.freeze(G.players[0])),false);
  await h.bringToFront();await h.keyboard.down('ArrowLeft');
  await both(()=>G.players[0].x<415);
  await h.keyboard.up('ArrowLeft');
  await seed(420);await key(g,'i'); // don't violate the next published rule
  await both(()=>G.hk.some(o=>o.kind==='nw-light-paper'&&o.r===6&&o.by?.cls==='lightyagami'));
  const edge=await h.evaluate(()=>{
    const paper=()=>G.hk.filter(o=>o.kind==='nw-light-paper'&&o.r===6&&o.by?.cls==='lightyagami').map(o=>({age:o.t,life:o.life,dead:!!o.dead}));
    window.lightExitTrace=[];const old=NW_LIGHT.violated;
    NW_LIGHT.violated=function(q,k){
      const r=old(q,k);
      if(q===G.players[0]&&k==='dash')lightExitTrace.push({frame:G.frame,hp:q.hp,paper:paper(),judgment:G.hk.some(o=>o.kind==='nw-light-paper'&&o.r===9)});
      return r;
    };
    return {frame:G.frame,hp:G.players[0].hp,paper:paper()};
  });
  await both(()=>!G.hk.some(o=>o.kind==='nw-light-paper'&&[6,7,9].includes(o.r))&&!pvpCinematicView());
  const vanished=await h.evaluate(()=>({frame:G.frame,hp:G.players[0].hp}));
  await h.bringToFront();
  await h.keyboard.down('ArrowLeft');
  try{
    await key(h,'l');
    // Aim explicitly. Direction-free dashes may follow the last input instead of screen left.
    await h.waitForFunction(()=>G.players[0].dashStock===1,{timeout:4000});
    await both(()=>G.players[0].x<410);
  }finally{await h.keyboard.up('ArrowLeft');}
  console.log('Light rule expiration trace',JSON.stringify({edge,vanished,dash:await h.evaluate(()=>lightExitTrace)}));
  assert.deepEqual(await Promise.all([h,g].map(p=>p.evaluate(()=>[G.players[0].hp,!!pvpCinematicView()]))),[[400,false],[400,false]]);
  console.log('Light cleanup: judgment releases movement, unviolated rule expires, later dash never recaptures');
  await art.exportArt(h,"host");await art.exportArt(g,"guest");assert.deepEqual(errs,[]);console.log('PASS linked Light QERFI keyboard and native dash/F violations, same snapshots/cues',values);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
