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
 for(let j=0;j<4;j++){
  const p=await(await b.createBrowserContext()).newPage();pages.push(p);p.on('pageerror',e=>errs.push(e.stack));
  await p.evaluateOnNewDocument(()=>{window.ddDraws={};const orig=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(img?.src?.includes('/fx/dd-')&&img.naturalWidth){const s=img.src.split('/').at(-1);window.ddDraws[s]=(window.ddDraws[s]||0)+1;if(s==="dd-hearth.webp"&&args[2]===91&&this.globalAlpha>.04)window.ddDraws.evac=(window.ddDraws.evac||0)+1;}return orig.call(this,img,...args);};});
  await p.goto(base+'?newKits='+(process.env.NW_TEST_KIT||'dumbledore'));await p.keyboard.press('Enter');
 }

 const [h,e,a,z]=pages;
 const five=process.env.NW_TEST_KIT==='private-five';
 const w=(p,f,...args)=>p.waitForFunction(f,{timeout:17000,polling:30},...args), all=(f,...args)=>Promise.all(pages.map(p=>w(p,f,...args)));
 await all(()=>CLASSES.dumbledore?.sk[0][1]==='Fire Feather');
 if(five)await all(()=>ROSTER.length===56&&CLASSES.captain&&CLASSES.ironman&&CLASSES.harrypotter&&CLASSES.doctorstrange);
 await h.evaluate(()=>netHost());await w(h,()=>NET.code&&NET.room);
 const code=await h.evaluate(()=>NET.code), guests=[e,a,z], picks=five?['ironman','harrypotter','captain']:['tesla','ranger','greta'];
 for(let i=0;i<guests.length;i++){
  await guests[i].evaluate(c=>netJoin(c),code);await w(guests[i],()=>NET.hostPeer);
  await guests[i].evaluate(id=>{MYLINE=[id];sendLine();},picks[i]);
  await w(h,(n,id)=>G.players.length===n&&G.players[n-1].pkRaw?.[0]===id,i+2,picks[i]);
 }
 await h.evaluate(()=>{MYLINE=['dumbledore'];sendLine();Object.assign(RULES,{mode:2,fmt:1,time:170,haz:0,can:0,dmg:100,hp:100,en:0});syncPVP();startRoom();});
 await all(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players.length===4&&G.players[0].cls==='dumbledore');
 async function seed(x,ally=690,reset=true,y=450){await h.evaluate(({x,ally,reset,y})=>{
  const [p,e,a,z]=G.players,t={state:'idle',t:0,inv:0,z:0,vx:0,vy:0,vz:0,stun:0,barrier:0,barrierT:0,brk:false,guard:0,juggle:0,pinUntil:0};
  if(reset){p.el=pvpElementOf(e);Object.assign(p,t,{x:300,y:450,meter:190,face:1,ultCool:0,hp:300,maxHp:300});for(const k of SLOTS)p.cds[k]=0;}
  Object.assign(e,t,{x,y,hp:300,maxHp:300,face:-1});
  Object.assign(a,t,{x:ally,y:450,hp:230,maxHp:300,face:1});
  Object.assign(z,t,{x:800,y:493,hp:300,maxHp:300,face:-1});G.cineNext=0;
 },{x,ally,reset,y});await all(()=>G.players[1].hp===300&&G.players[2].hp===230);}
 async function press(p,k){await p.bringToFront();await p.keyboard.down(k);await new Promise(r=>setTimeout(r,69));await p.keyboard.up(k);}
 const ready=()=>w(h,()=>['idle','walk'].includes(G.players[0].state));
 const out=()=>Promise.all(pages.map(p=>p.evaluate(()=>({meter:G.players[0].meter,enemy:G.players[1].hp,ally:G.players[2].hp,shield:G.players[2].barrier,ax:G.players[2].x,fx:G.hk.filter(o=>o.kind==='dd-phoenix').map(o=>[o.px,o.x,o.r])}))));
 const result={};
 await seed(366,353);await press(h,'f');await new Promise(r=>setTimeout(r,430));assert.equal(await h.evaluate(()=>G.players[0].meter),190);
 await press(h,'q');await all(()=>G.players[1].hp<300&&G.players[2].hp>230);result.Q=await out();await ready();
 await seed(415);await press(h,'e');await all(()=>G.players[1].hp<300&&G.hk.some(o=>o.kind==='dd-phoenix'&&o.px===1));result.E=await out();await ready();
 await w(h,()=>G.hk.some(o=>o.kind==='dd-phoenix'&&o.px===1&&o.t>=121));
 const before=await h.evaluate(()=>G.players[0].meter);
 await h.evaluate(()=>G.players[2].x=420);
 await all(()=>G.players[2].barrier===8);assert.equal(await h.evaluate(()=>G.players[0].meter),before+4);
 await seed(320,432);await press(h,'r');await all(()=>G.players[1].hp<300&&G.players[0].x===412);result.R=await out();
 assert.equal(await h.evaluate(()=>NW_DUMBLE.defense(G.players[2],100)),75);await ready();
 await seed(382,370);await press(h,'f');await all(()=>pvpCinematicView()?.slot==='beam');await all(()=>G.players[1].hp<300&&G.players[2].hp>230);result.F=await out();await ready();
 await seed(570,343);await press(h,'i');await all(()=>pvpCinematicView()?.slot==='ult');
 await all(()=>G.hk.some(o=>o.kind==='dd-phoenix'&&o.px===4));
 const netGate=await h.evaluate(()=>{const el=G.hk.find(o=>o.kind==='dd-phoenix'&&o.px===4);return {x:el.x,r:el.r};});assert.equal(netGate.x,398);assert.equal(netGate.r,154);
 if(process.env.DD_SCREEN){await h.screenshot({path:process.env.DD_SCREEN+'-host.png'});await a.screenshot({path:process.env.DD_SCREEN+'-ally.png'});}
 await h.evaluate(()=>{G.players[2].x=398;G.players[1].x=397;});await new Promise(r=>setTimeout(r,170));
 assert.deepEqual(await h.evaluate(()=>[G.players[2].x,G.players[2].hp,G.players[2].barrier,G.players[1].x]),[398,230,0,397]);
 await h.evaluate(()=>{G.players[2].x=343;G.players[1].x=680;});
 await press(a,'l');await all(()=>G.players[2].x===154&&G.players[2].hp>230&&G.players[2].barrier===10);
 result.I=await out();
 await h.evaluate(()=>{const p=G.players[2];p.x=343;p.extraDashUntil=0;p.dashUsed=0;});
 await press(a,'l');await new Promise(r=>setTimeout(r,370));assert.ok(await h.evaluate(()=>G.players[2].x>350&&G.players[2].x!==154),'second dash must not re-use the portal');
 await all(()=>!G.hk.some(o=>o.kind==='dd-phoenix'&&o.px>=4));
 const retire=[];
 for(const knockOut of [false,true]){
  await seed(580,343);await press(h,'i');
  await all(()=>G.hk.filter(o=>o.kind==='dd-phoenix'&&o.px>=4).length===2);
  const readDraw=()=>Promise.all(pages.map(p=>p.evaluate(()=>window.ddDraws.evac||0)));
  const before=await readDraw();
  await Promise.all(pages.map((p,j)=>w(p,n=>window.ddDraws.evac>n,before[j])));
  if(process.env.DD_SCREEN&&knockOut){
   await h.screenshot({path:process.env.DD_SCREEN+'-owner-before-ko.png'});
   await a.screenshot({path:process.env.DD_SCREEN+'-ally-before-ko.png'});
  }
  if(knockOut)await h.evaluate(()=>{G.players[0].hp=0;});
  await all(()=>!G.hk.some(o=>o.kind==='dd-phoenix'&&o.px>=4));
  const end=await readDraw();
  await press(a,'l');
  await w(h,()=>G.players[2].x>350);
  assert.ok((await out()).every(r=>r.ally===230&&r.shield===0&&r.ax!==154),'retired gates cannot move, heal or shield');
  assert.deepEqual(await readDraw(),end,'retired gates still rendering');
  if(process.env.DD_SCREEN&&knockOut)await a.screenshot({path:process.env.DD_SCREEN+'-ally-after-ko.png'});
  retire.push({knockOut,newDraws:end.map((v,j)=>v-before[j])});
 }
 for(const [slot,n] of Object.entries({Q:5.2,E:6.5,R:2.6,F:11.7})){
  assert.ok(Math.abs(300-result[slot][0].enemy-n)<.03,slot+' damage');
  assert.ok(result[slot].every(u=>Math.abs(u.enemy-result[slot][0].enemy)<.2),slot+' linked HP');
 }
 assert.ok(result.I.every(u=>u.enemy===300&&u.ax===154&&u.meter===30));
 if(process.env.DD_VISUAL){await all(()=>window.ddDraws['dd-firebird.webp']>0&&window.ddDraws['dd-hearth.webp']>0);}
 const bare=await b.newPage();await bare.goto(base);assert.equal(await bare.evaluate(()=>ROSTER.length===51&&!CLASSES.dumbledore),true);
 assert.deepEqual(errs,[]);
 console.log(JSON.stringify({...result,retire,network:'4 linked Chrome contexts (2v2), support from host to a different peer'}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
