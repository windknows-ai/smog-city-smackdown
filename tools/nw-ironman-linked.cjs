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
  await p.evaluateOnNewDocument(()=>{window.ironDraws={};window.ironWarning=[];const orig=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(img?.src?.includes('/fx/ironman-')&&img.naturalWidth){const s=img.src.split('/').at(-1);window.ironDraws[s]=(window.ironDraws[s]||0)+1;if(s==='ironman-fireline.webp'){const m=this.getTransform();const line=G.hk.find(o=>o.kind==='iron-line'&&o.life===34);if(line&&line.t<15)window.ironWarning.push([args[3],m.d,m.f,this.globalAlpha,line.y,line.t]);}}return orig.call(this,img,...args);};});
  await p.goto(base+'?newKits='+(process.env.NW_TEST_KIT||'ironman'));await p.keyboard.press('Enter');
 }
 const [h,g]=pages;
 const w=(p,f,...args)=>p.waitForFunction(f,{timeout:16000,polling:33},...args);
 const all=(f,...args)=>Promise.all(pages.map(p=>w(p,f,...args)));
 await all(()=>CLASSES.ironman?.sk[0][1]==='Palm Repulsor');
 const fifth=process.env.NW_TEST_KIT==='private-five';
 const fourth=fifth||process.env.NW_TEST_KIT==='private-four';
 const paired=fourth||process.env.NW_TEST_KIT?.startsWith('captain-iron');
 if(paired)await all(n=>ROSTER.length===n&&CLASSES.captain&&NW_CAP.active,fifth?56:fourth?55:process.env.NW_TEST_KIT.endsWith('-strange')?54:53);
 await h.evaluate(()=>netHost());await w(h,()=>NET.code&&NET.room);
 const code=await h.evaluate(()=>NET.code);
 await g.evaluate(c=>netJoin(c),code);await w(g,()=>NET.hostPeer);await g.evaluate(id=>{MYLINE=[id];sendLine();},paired?'captain':'ranger');
 await w(h,id=>G.players.length===2&&G.players[1].pkRaw?.[0]===id,paired?'captain':'ranger');
 await h.evaluate(()=>{MYLINE=['ironman'];sendLine();Object.assign(RULES,{mode:1,fmt:1,time:170,haz:0,can:0,dmg:100,hp:100,en:0});syncPVP();startRoom();});
 await all(()=>G.pvp?.st==='fight'&&G.players[0].cls==='ironman');
 async function seed(x,initial=false,targetY=450){await h.evaluate(({x,initial,targetY})=>{
  const [p,e]=G.players,y=450,t={state:'idle',t:0,inv:0,z:0,vx:0,vy:0,vz:0,stun:0,barrier:0,barrierT:0,brk:false,guard:0,juggle:0,pinUntil:0};
  if(initial){Object.assign(p,t,{x:300,y,meter:220,face:1,ultCool:0,hp:300,maxHp:300});p.cds={gale:0,root:0,vac:0,beam:0};}
  Object.assign(e,t,{x,y:targetY,hp:300,maxHp:300,face:-1});G.cineNext=0;
 },{x,initial,targetY});await all(()=>G.players[1].hp===300);}
 async function press(p,k){await p.bringToFront();await p.keyboard.down(k);await new Promise(r=>setTimeout(r,66));await p.keyboard.up(k);}
 async function ready(){await w(h,()=>['idle','walk'].includes(G.players[0].state));}
 const output=async()=>Promise.all(pages.map(p=>p.evaluate(()=>[G.players[0].meter,G.players[0].barrier,G.players[1].hp,G.hk.filter(o=>o.kind.startsWith('iron')).map(o=>[o.kind,o.x,o.r])])));
 let result={};
 await seed(360,true);await press(h,'f');await new Promise(r=>setTimeout(r,900));assert.deepEqual(await h.evaluate(()=>[G.players[0].meter,G.players[0].cds.beam,G.cine?.slot??null]),[220,0,null],'without a device F must not spend or start a cinematic');
 await seed(360,true);await press(h,'q');await all(()=>G.players[1].hp<300&&G.hk.some(o=>o.kind==='iron-device'&&o.x===422));result.Q=await output();await ready();
 await seed(488);await press(h,'e');await all(()=>G.players[1].hp<300&&G.hk.some(o=>o.kind==='iron-device'&&o.x===488));result.E=await output();await ready();
 await seed(356);await press(h,'r');await all(()=>G.players[0].barrier===9&&G.hk.some(o=>o.kind==='iron-device'&&o.x===255));result.R=await output();await ready();
 await seed(388,false,467);await press(h,'f');await all(()=>pvpCinematicView()?.slot==='beam');
 const warning=[];
 if(process.env.IRON_VISUAL){
  await all(()=>window.ironWarning.length>0);
  for(const page of pages){const draws=await page.evaluate(()=>window.ironWarning);const ground=draws.find(([height,scale,origin,alpha,y])=>height===52&&Math.abs(scale-1/1.44)<.001&&Math.abs(origin-y)<.01&&alpha<.6);assert.ok(ground,'F must paint the actual floor depth, not only the narrow elevated core: '+JSON.stringify(draws.slice(0,5)));warning.push(ground);}
 }
 if(process.env.IRON_WARNING_SCREEN)await Promise.all(pages.map((p,i)=>p.screenshot({path:process.env.IRON_WARNING_SCREEN+'-'+(i?'guest':'host')+'.png'})));
 await all(()=>G.players[1].hp<300);result.F=await output();await ready();
 await seed(390);await press(h,'i');await all(()=>pvpCinematicView()?.slot==='ult');await all(()=>G.players[1].hp<300&&G.hk.some(o=>o.kind==='iron-line'&&o.life===127));result.I=await output();
 if(process.env.IRON_VISUAL){await all(()=>window.ironDraws['ironman-relay.webp']>0&&window.ironDraws['ironman-fireline.webp']>0);
 if(process.env.IRON_SCREEN){await h.screenshot({path:process.env.IRON_SCREEN+'-host.png'});await g.screenshot({path:process.env.IRON_SCREEN+'-guest.png'});}}
 const bare=await b.newPage();await bare.goto(base);assert.equal(await bare.evaluate(()=>ROSTER.length===51&&!CLASSES.ironman&&!CLASSES.captain),true);assert.deepEqual(errs,[]);
 console.log(JSON.stringify({...result,network:'2 linked Chromium peers',visual:!!process.env.IRON_VISUAL,warning}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
