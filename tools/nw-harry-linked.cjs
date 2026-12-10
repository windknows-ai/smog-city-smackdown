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
  await p.evaluateOnNewDocument(()=>{window.harryDraws={};const orig=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(img?.src?.includes('/fx/harry-')&&img.naturalWidth){const s=img.src.split('/').at(-1);window.harryDraws[s]=(window.harryDraws[s]||0)+1;}return orig.call(this,img,...args);};});
  await p.goto(base+'?newKits='+(process.env.NW_TEST_KIT||'harrypotter'));await p.keyboard.press('Enter');
 }

 const [h,g]=pages;
 const w=(p,f,...args)=>p.waitForFunction(f,{timeout:13000,polling:24},...args), all=(f,...args)=>Promise.all(pages.map(p=>w(p,f,...args)));
 await all(()=>CLASSES.harrypotter?.sk[0][1]==='Disarming Charm');
 const mixed=process.env.HARRY_MATCH==='ironman';
 if(['private-four','private-five'].includes(process.env.NW_TEST_KIT))await all(n=>ROSTER.length===n&&CLASSES.captain&&CLASSES.ironman&&CLASSES.doctorstrange,process.env.NW_TEST_KIT==='private-five'?56:55);
 await h.evaluate(()=>netHost());await w(h,()=>NET.code&&NET.room);
 const code=await h.evaluate(()=>NET.code);await g.evaluate(c=>netJoin(c),code);
 await w(g,()=>NET.hostPeer);await g.evaluate(id=>{MYLINE=[id];sendLine();},mixed?'ironman':'newton');
 await w(h,id=>G.players.length===2&&G.players[1].pkRaw?.[0]===id,mixed?'ironman':'newton');
 await h.evaluate(()=>{MYLINE=['harrypotter'];sendLine();Object.assign(RULES,{mode:1,fmt:1,time:170,haz:0,can:0,dmg:100,hp:100,en:0});syncPVP();startRoom();});
 await all(()=>G.pvp?.st==='fight'&&G.players[0].cls==='harrypotter');
 async function seed(x,reset=true,y=450){await h.evaluate(({x,reset,y})=>{
   const [p,e]=G.players,t={state:'idle',t:0,inv:0,z:0,vx:0,vy:0,vz:0,stun:0,barrier:0,barrierT:0,brk:false,guard:0,juggle:0,pinUntil:0};
   if(reset){Object.assign(p,t,{x:300,y:450,meter:190,face:1,ultCool:0,hp:300,maxHp:300});p.el=pvpElementOf(e);for(const k of SLOTS)p.cds[k]=0;}
   Object.assign(e,t,{x,y,hp:300,maxHp:300,face:-1});G.cineNext=0;
  },{x,reset,y});await all(()=>G.players[1].hp===300);}
 async function press(p,k){await p.bringToFront();await p.keyboard.down(k);await new Promise(r=>setTimeout(r,67));await p.keyboard.up(k);}
 const ready=()=>w(h,()=>['idle','walk'].includes(G.players[0].state));
 const out=()=>Promise.all(pages.map(p=>p.evaluate(()=>({m:G.players[0].meter,h:G.players[1].hp,self:G.players[0].hp,fx:G.hk.filter(o=>o.kind==='harry-magic').map(o=>[o.px,o.x,o.r])}))));
 const drawMark=()=>Promise.all(pages.map(p=>p.evaluate(()=>({...window.harryDraws}))));
 const proof={};
 async function record(slot,mark,file){
  if(!process.env.HARRY_VISUAL)return;
  await Promise.all(pages.map((p,i)=>w(p,(file,n)=>window.harryDraws[file]>n,file,mark[i][file]||0)));
  proof[slot]=(await drawMark()).map((after,i)=>after[file]-(mark[i][file]||0));
  if(process.env.HARRY_SCREEN)await Promise.all(pages.map((p,i)=>p.screenshot({path:process.env.HARRY_SCREEN+'-'+slot+'-'+(i?'guest':'host')+'.png'})));
 }
 async function apple(){
  await g.bringToFront();
  for(const id of ['L1','L2','L3','L4']){
   await g.keyboard.press('KeyJ');
   await w(h,id=>G.players[1].state==='atk'&&G.players[1].atk?.id===id,id);
   if(id!=='L4'){
    await w(h,id=>G.players[1].atk?.id===id&&G.players[1].t>=G.players[1].atk.a1+2,id);
    const early=await h.evaluate(()=>[G.proj.some(o=>o.kind==='shot'&&o.by===G.players[1]),G.hk.some(o=>o.kind==='harry-magic'&&o.px===4),G.players[0].hp]);
    assert.deepEqual(early,[false,false,300],id+' neither shoots nor triggers a catch');
   }
  }
 }
 if(mixed){
  await seed(385);await press(g,'q');
  await all(()=>G.players[0].hp<300&&G.hk.some(o=>o.kind==='iron-device'));
  const incoming=await out();
  await seed(420);await press(h,'i');await all(()=>pvpCinematicView()?.slot==='ult');
  await all(()=>G.hk.some(o=>o.kind==='harry-magic'&&o.px===3));await ready();
  const count=await h.evaluate(()=>pst(G.players[0]).casts[4]);
  const mark=await drawMark();await press(h,'i');await all(()=>G.players[1].hp===287);
  await record('I-return',mark,'harry-comet.webp');
  assert.equal(await h.evaluate(()=>pst(G.players[0]).casts[4]),count);
  assert.deepEqual(errs,[]);
  console.log(JSON.stringify({match:'Harry host versus Iron Man guest',incoming,released:await out(),visual:proof}));
  return;
 }
 const result={};let mark;
 await seed(375);mark=await drawMark();await press(h,'q');await all(()=>G.players[1].hp<300);result.Q=await out();await record('Q',mark,'harry-comet.webp');
 assert.equal(await h.evaluate(()=>NW_HARRY.forbidBasic(G.players[1],'light')),true);
 await ready();await seed(380);mark=await drawMark();await press(h,'e');await all(()=>G.players[1].hp<300);
 assert.ok(await h.evaluate(()=>G.players[1].pinUntil>G.frame));result.E=await out();await record('E',mark,'harry-comet.webp');await ready();
 await seed(448);mark=await drawMark();await h.keyboard.press('KeyR');await all(()=>G.hk.some(o=>o.kind==='harry-magic'&&o.px===1));
 await apple();await w(h,()=>NW_HARRY.canContinue(G.players[0],'vac'));await record('R-ward-catch',mark,'harry-comet.webp');
 assert.equal(await h.evaluate(()=>G.players[0].hp),300);
 mark=await drawMark();await press(h,'r');await all(()=>G.players[1].hp<300);result.R=await out();await record('R-return',mark,'harry-comet.webp');await ready();
 await seed(420);await press(h,'f');await all(()=>pvpCinematicView()?.slot==='beam');
 await all(()=>G.hk.some(o=>o.kind==='harry-magic'&&o.px===1));assert.equal(await h.evaluate(()=>G.players[1].hp),300);
 await ready();const f0=await h.evaluate(()=>[pst(G.players[0]).casts[3],G.players[0].meter]);
 mark=await drawMark();await press(h,'f');await all(()=>G.players[1].hp<300);result.F=await out();await record('F-stag',mark,'harry-silver-stag.webp');
 assert.equal(await h.evaluate(()=>pst(G.players[0]).casts[3]),f0[0]);await ready();
 await seed(448);await press(h,'i');await all(()=>pvpCinematicView()?.slot==='ult');
 await all(()=>G.hk.some(o=>o.kind==='harry-magic'&&o.px===3));await ready();mark=await drawMark();await apple();
 await all(()=>G.hk.some(o=>o.kind==='harry-magic'&&o.px===4));assert.equal(await h.evaluate(()=>G.players[0].hp),300);
 await record('I-catch',mark,'harry-comet.webp');
 const i0=await h.evaluate(()=>pst(G.players[0]).casts[4]);
 mark=await drawMark();await press(h,'i');await all(()=>G.players[1].hp<300);result.I=await out();await record('I-return',mark,'harry-comet.webp');
 assert.equal(await h.evaluate(()=>pst(G.players[0]).casts[4]),i0);
 await seed(420);await press(h,'i');await all(()=>G.hk.some(o=>o.kind==='harry-magic'&&o.px===3));await ready();
 await press(h,'i');await all(()=>G.players[1].hp===287);result.weak=await out();
 await seed(563);await press(h,'i');await all(()=>G.hk.some(o=>o.kind==='harry-magic'&&o.px===3));await ready();
 await seed(420,false);await press(h,'i');await new Promise(r=>setTimeout(r,560));assert.equal(await h.evaluate(()=>G.players[1].hp),300);
 for(const [slot,n] of Object.entries({Q:6.4,E:6.4,R:6.4,F:12.8,I:25.6,weak:13})){
  assert.ok(Math.abs(300-result[slot][0].h-n)<.03,slot+' damage');assert.ok(Math.abs(result[slot][1].h-result[slot][0].h)<.6,slot+' peer HP');}
 if(process.env.HARRY_VISUAL){await all(()=>window.harryDraws['harry-comet.webp']>0&&window.harryDraws['harry-silver-stag.webp']>0);}
 const bare=await b.newPage();await bare.goto(base);assert.equal(await bare.evaluate(()=>ROSTER.length===51&&!CLASSES.harrypotter),true);
 assert.deepEqual(errs,[]);
 console.log(JSON.stringify({...result,network:'2 linked Chromium peers',capture:'remote Newton four presses, no early catch; separate charged and weak echo paths, no late target',visual:proof}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
