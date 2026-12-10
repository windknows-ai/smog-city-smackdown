'use strict';
const assert=require('node:assert/strict'),pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'), mime={'.js':'application/javascript','.html':'text/html','.webp':'image/webp','.png':'image/png','.json':'application/json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
 if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(f,(err,data)=>{if(err)res.writeHead(404).end();else res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'}).end(data);});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try {
 const pages=[],errs=[];
 for(let j=0;j<2;j++){
  const p=await(await b.createBrowserContext()).newPage();pages.push(p);p.on('pageerror',e=>errs.push(e.stack));
  await p.evaluateOnNewDocument(()=>{window.strangeDraws={};const orig=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(img?.src?.includes('/fx/strange-')&&img.naturalWidth){const s=img.src.split('/').at(-1);window.strangeDraws[s]=(window.strangeDraws[s]||0)+1;if(s==='strange-doorway.webp'&&args[2]===220&&args[3]===80&&this.globalAlpha>.04)window.strangeDraws.close=(window.strangeDraws.close||0)+1;}return orig.call(this,img,...args);};});
  await p.goto(base+'?newKits='+(process.env.NW_TEST_KIT||'doctorstrange'));await p.keyboard.press('Enter');
 }

 const [h,g]=pages;
 const w=(p,f,...args)=>p.waitForFunction(f,{timeout:15000,polling:25},...args), all=(f,...args)=>Promise.all(pages.map(p=>w(p,f,...args)));
 await all(()=>CLASSES.doctorstrange?.sk[0][1]==='Gate Pull');
 const fifth=process.env.NW_TEST_KIT==='private-five';
 const fourth=fifth||process.env.NW_TEST_KIT==='private-four';
 const triple=fourth||process.env.NW_TEST_KIT==='captain-iron-strange';
 if(triple)await all(n=>ROSTER.length===n&&CLASSES.captain&&CLASSES.ironman,fifth?56:fourth?55:54);
 await h.evaluate(()=>netHost());await w(h,()=>NET.code&&NET.room);
 const code=await h.evaluate(()=>NET.code);await g.evaluate(c=>netJoin(c),code);
 await w(g,()=>NET.hostPeer);await g.evaluate(id=>{MYLINE=[id];sendLine();},triple?'ironman':'ranger');
 await w(h,id=>G.players.length===2&&G.players[1].pkRaw?.[0]===id,triple?'ironman':'ranger');
 await h.evaluate(()=>{MYLINE=['doctorstrange'];sendLine();Object.assign(RULES,{mode:1,fmt:1,time:170,haz:0,can:0,dmg:100,hp:100,en:0});syncPVP();startRoom();});
 await all(()=>G.pvp?.st==='fight'&&G.players[0].cls==='doctorstrange');
 async function seed(x,newP=false){
  await h.evaluate(({x,newP})=>{
   const [p,e]=G.players,y=450,t={state:'idle',t:0,inv:0,z:0,vx:0,vy:0,vz:0,stun:0,barrier:0,barrierT:0,brk:false,guard:0,juggle:0,pinUntil:0};
   if(newP){p.el=pvpElementOf(e);Object.assign(p,t,{x:300,y,meter:220,face:1,ultCool:0,hp:300,maxHp:300});for(const k of SLOTS)p.cds[k]=0;}
   Object.assign(e,t,{x,y,hp:300,maxHp:300,face:-1});G.cineNext=0;
  },{x,newP});await all(()=>G.players[1].hp===300);
 }
 async function press(p,k){await p.bringToFront();await p.keyboard.down(k);await new Promise(r=>setTimeout(r,66));await p.keyboard.up(k);}
 const ready=()=>w(h,()=>['idle','walk'].includes(G.players[0].state));
 const out=()=>Promise.all(pages.map(p=>p.evaluate(()=>({m:G.players[0].meter,s:G.players[0].barrier,h:G.players[1].hp, effects:G.hk.filter(o=>o.kind.startsWith('strange')).map(o=>[o.kind,o.x,o.r,o.px])}))));
 const result={};
 await seed(360,true);await press(h,'f');await new Promise(r=>setTimeout(r,420));assert.deepEqual(await h.evaluate(()=>[G.players[0].meter,G.players[0].cds.beam]),[220,0]);
 await press(h,'q');await all(()=>G.players[1].hp<300&&G.hk.some(o=>o.kind==='strange-gate'&&o.x===407));result.Q=await out();await ready();
 await seed(465);
 await h.keyboard.down('ArrowUp');
 await press(h,'e');await all(()=>G.players[1].hp<300&&G.hk.some(o=>o.kind==='strange-lane'&&o.x===407));
 await h.keyboard.up('ArrowUp');
 assert.ok(await h.evaluate(()=>G.players[1].pinUntil>G.frame));result.E=await out();await ready();
 await seed(320);await press(h,'r');await all(()=>G.players[0].barrier===7&&G.players[1].hp<300);result.R=await out();await ready();
 await seed(350);await press(h,'f');await all(()=>pvpCinematicView()?.slot==='beam');await all(()=>G.players[1].hp<300);result.F=await out();await ready();
 await seed(450,true);await press(h,'i');await all(()=>pvpCinematicView()?.slot==='ult');
 await w(h,()=>G.players[0].state==='ult'&&G.players[0].t>2);
 assert.equal(await h.evaluate(()=>G.players[1].x),450);
 await g.bringToFront();await g.keyboard.down('ArrowRight');await new Promise(r=>setTimeout(r,210));await g.keyboard.up('ArrowRight');
 assert.equal(await h.evaluate(()=>G.players[1].x),450);
 await all(()=>G.hk.some(o=>o.kind==='strange-gate'&&o.r===3));await ready();
 assert.equal(await h.evaluate(()=>G.players[1].hp),300);
 if(process.env.STRANGE_SCREEN){await h.screenshot({path:process.env.STRANGE_SCREEN+'-host.png'});await g.screenshot({path:process.env.STRANGE_SCREEN+'-guest.png'});}
 const prior=await h.evaluate(()=>pst(G.players[0]).casts[4]);
 await press(h,'i');await all(()=>G.players[1].hp<300);result.I=await out();
 assert.equal(await h.evaluate(()=>pst(G.players[0]).casts[4]),prior,'same paid casting');
 await ready();await seed(565,true);await press(h,'i');await all(()=>pvpCinematicView()?.slot==='ult');await all(()=>G.hk.some(o=>o.kind==='strange-gate'&&o.r===3));await ready();
 await seed(455);await press(h,'i');await w(h,()=>!G.hk.some(o=>o.kind==='strange-gate'&&o.r===3));assert.equal(await h.evaluate(()=>G.players[1].hp),300,'no post-opening capture');
 await seed(370,true);await press(h,'i');await all(()=>G.hk.some(o=>o.kind==='strange-gate'&&o.r===3));await ready();
 await g.bringToFront();await g.keyboard.down('ArrowRight');
 await all(()=>G.players[1].x>=548);await g.keyboard.up('ArrowRight');
 await press(h,'i');await w(h,()=>!G.hk.some(o=>o.kind==='strange-gate'&&o.r===3));assert.equal(await h.evaluate(()=>G.players[1].hp),300,'opponent moved through a gate and escaped independent close');
 if(process.env.STRANGE_VISUAL){await all(()=>window.strangeDraws['strange-doorway.webp']>0&&window.strangeDraws['strange-lash.webp']>0);}
 const natural=[];
 for(const eligible of [true,false]){
  await seed(eligible?450:565,true);
  await all(()=>!G.hk.some(o=>o.kind==='strange-gate'&&o.r>=2));
  const beforeDraw=await Promise.all(pages.map(p=>p.evaluate(()=>window.strangeDraws.close||0)));
  const prevCasts=await h.evaluate(()=>pst(G.players[0]).casts[4]);
  await press(h,'i');
  await all(()=>G.hk.filter(o=>o.kind==='strange-gate'&&o.r===2).length===2&&G.hk.some(o=>o.kind==='strange-gate'&&o.r===3));
  await ready();
  if(!eligible) await seed(450);
  const before=await out();
  assert.ok(before.every(p=>p.h===300),'no early hit');
  await Promise.all(pages.map((p,j)=>w(p,n=>window.strangeDraws.close>n,beforeDraw[j])));
  await all(()=>!G.hk.some(o=>o.kind==='strange-gate'&&o.r>=2));
  const after=await out();
  assert.ok(Math.abs(after[0].h-(eligible?274.4:300))<.03,'auto-close hit eligibility');
  assert.ok(Math.abs(after[1].h-after[0].h)<.6,'auto-close damage replicated');
  assert.equal(await h.evaluate(()=>pst(G.players[0]).casts[4]),prevCasts+1,'one paid cast');
  const count=await Promise.all(pages.map(p=>p.evaluate(()=>window.strangeDraws.close)));
  await new Promise(r=>setTimeout(r,380));
  assert.deepEqual(await Promise.all(pages.map(p=>p.evaluate(()=>window.strangeDraws.close))),count,'close flash stops drawing');
  assert.deepEqual((await out()).map(o=>o.h),after.map(o=>o.h),'no duplicate damage');
  natural.push({eligible,hostHP:after[0].h,guestHP:after[1].h,closeDraws:count.map((n,j)=>n-beforeDraw[j])});
 }
 const bare=await b.newPage();await bare.goto(base);assert.equal(await bare.evaluate(()=>ROSTER.length===51&&!CLASSES.doctorstrange),true);
 for(const [slot,n] of Object.entries({Q:6.4,E:8,R:3.2,F:14.4,I:25.6})){assert.ok(Math.abs(300-result[slot][0].h-n)<.03,slot+' damage');assert.ok(Math.abs(result[slot][1].h-result[slot][0].h)<.6,slot+' peer HP');}
 assert.deepEqual(errs,[]);
 console.log(JSON.stringify({...result,network:'2 linked Chromium peers',close:'no new capture, enemy gate escape, one paid cast',natural,visual:!!process.env.STRANGE_VISUAL}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
