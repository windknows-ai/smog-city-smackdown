const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const {watchArt,artMark,actualArt,exportArt}=require('./nw-rally-linked-art.cjs');
const origin='http://127.0.0.1:53993/';
async function loop(page){
 await page.setRequestInterception(true);page.on('request',r=>r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:')?r.continue():r.abort());
 await page.evaluateOnNewDocument(local=>{const WS=WebSocket,f=fetch,PC=RTCPeerConnection;
   window.WebSocket=class extends WS{constructor(x,...z){const u=new URL(x);if(u.hostname==='smog-city-relay.smogcity.workers.dev')x=local.replace('http','ws')+u.pathname+u.search;else if(u.hostname!=='127.0.0.1')throw Error('Unexpected WS');super(x,...z);}};
   window.fetch=(x,...z)=>{const u=new URL(typeof x==='string'?x:x.url,location.href);return u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn'?f(local+'/turn',...z):u.hostname==='127.0.0.1'?f(x,...z):Promise.reject(Error('Unexpected fetch'));};
   window.RTCPeerConnection=class extends PC{constructor(o){super({...o,iceServers:[]});}};
 },'http://127.0.0.1:53767');
}

(async()=>{
 const B=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
 const h=await (await B.createBrowserContext()).newPage(),g=await (await B.createBrowserContext()).newPage(), err=[];
 for(const page of [h,g]){
  page.on('pageerror',e=>err.push(e.stack));
  await loop(page);await watchArt(page);await page.goto(origin+'?newKits=private-eighteen-release');
  await page.keyboard.press('Enter');
 }
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.code&&NET.room,{timeout:16000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:16000});
 await h.evaluate(()=>{MYLINE=['davinci'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['lindan'];sendLine();});await new Promise(r=>setTimeout(r,800));await h.evaluate(()=>startRoom());
 const both=(f,...a)=>Promise.all([h,g].map(p=>p.waitForFunction(f,{timeout:10500},...a)));
 await both(()=>G.pvp?.st==='fight'&&G.players[0].cls==='davinci'&&G.players[1].cls==='lindan');
 const launch=async(dx)=>{
  await h.evaluate(dx=>{
   const [e,a]=G.players,y=(GT+GB)/2,tidy={z:0,vx:0,vy:0,vz:0,state:'idle',t:0,inv:0,stun:0,hp:360,maxHp:360,barrier:0,brk:false,pinUntil:0};
   Object.assign(a,tidy,{x:310,y,face:1,meter:120,ultCool:0});Object.assign(e,tidy,{x:310+dx,y,face:-1});
   a.cds={gale:0,root:0,vac:0,beam:0};a.el=pvpElementOf(e);G.cineNext=0;
   globalThis.proof={};
  },dx);
  await both(()=>G.players.every(p=>p.hp===360));
 };
 for(const page of [h,g])await page.evaluate(()=>{globalThis.seen={};
   setInterval(()=>{const c=pvpCinematicView();if(c)seen[c.slot]=c.id;const i=new18UltCueView();if(i&&G.players[1].state==='ult')seen.ni=i.frame;},8);
 });
 const key={ult:'i',gale:'q',root:'e',vac:'r',beam:'f',right:'ArrowRight',jump:'Space',dash:'l'};
 const rec=async(page,k,down)=>{
  if(down)await page.keyboard.down(key[k]);else await page.keyboard.up(key[k]);
 };
 async function act(k){await g.bringToFront();await rec(g,k,true);await new Promise(r=>setTimeout(r,55));await rec(g,k,false);}
 const result={},paints={};
 const pages=[h,g];
 let mark;
 for(const [label,dx] of [['peak',131],['outside',252]]){
  console.log("stage",label);await launch(dx);mark=await artMark(pages);
  for(const page of [h,g])await page.evaluate(()=>{delete seen.ni;});
  await act('ult');
  await h.waitForFunction(()=>!!CANDIDATE_RALLY.memory(G.players[1]).prep,{timeout:6000});
  const prep=await h.evaluate(()=>({cost:G.players[1].meter,cut:!!pvpCinematicView()}));
  assert.deepEqual(prep,{cost:120,cut:false});
  await h.waitForFunction(()=>G.frame-CANDIDATE_RALLY.memory(G.players[1]).prep.opened>=20);
  await act('ult');
  const c=await both(()=>seen.ni);
  assert.equal(await c[0].jsonValue(),await c[1].jsonValue());
  if(label==='peak'){
   await h.bringToFront();for(const k of ['right','jump','dash'])await rec(h,k,true);
   await both(x=>!pvpCinematicView()&&G.players[1].state==='ult'&&G.players[0].x===x&&G.players[0].z===0,310+dx);
  }
  await both(()=>G.players[1].state==='idle'&&!pvpCinematicView());
  for(const k of ['right','jump','dash'])await rec(h,k,false);
  const hp=await Promise.all([h,g].map(p=>p.evaluate(()=>G.players[0].hp)));
  assert.equal(hp[0],hp[1]);assert(Math.abs(hp[0]-(label==='peak'?326:360))<.1);
  result[label]=hp[0];
  if(label==='peak')paints.I=await actualArt(pages,['lindan_i_toss.webp','lindan_i_strike.webp','nw-rally-lin-shuttle.webp'],mark);
 }
 for(const [label,slot,dx,want] of [['linQ','gale',91,10],['linE','root',98,6],['linR','vac',100,8]]){
  console.log("stage",label);await launch(dx);mark=await artMark(pages);
  if(slot==='vac'){
   await h.evaluate(()=>{window.groundShots=[];const q=G.players[0];const raw=fireShot;fireShot=(p,...a)=>{raw(p,...a);if(p===q){const pr=G.proj.at(-1);groundShots.push(pr);}};});
   await h.bringToFront();await h.keyboard.press('k');
   await act(slot);
   await h.waitForFunction(()=>groundShots.some(x=>x.kind==='shot'&&x.by===G.players[0]&&!x.pierce&&x.life<=0)&&CANDIDATE_RALLY.memory(G.players[1]).high,{timeout:8000});
   assert.equal(await h.evaluate(()=>groundShots.length),1);
  }else await act(slot);
  await both(()=>G.players[0].hp<360);
  const hp=await Promise.all([h,g].map(p=>p.evaluate(()=>G.players[0].hp)));
  assert.equal(hp[0],hp[1]);assert(Math.abs(hp[0]-(360-want))<.1);
  result[label]=hp[0];
  paints[label]=await actualArt(pages,['lindan_'+label.at(-1).toLowerCase()+'.webp'],mark);
 }
 await launch(171);mark=await artMark(pages);
 await act('beam');
 await both(()=>G.players[0].hp<360);
 const settled=await Promise.all([h,g].map(p=>p.evaluate(()=>G.players[0].hp)));
 assert.equal(settled[0],settled[1]);assert(Math.abs(settled[0]-344)<.1);
 result.linF=settled[0];
 paints.F=await actualArt(pages,['lindan_f.webp','lindan_h.webp','nw-rally-lin-shuttle.webp'],mark);
 await exportArt(g,'guest');
 console.log('LIN actual role/canvas',JSON.stringify({hp:result,paints}));
 assert.deepEqual(err,[]);console.log('PASS linked new author kit I prep/lock/range and Lin F '+JSON.stringify(result));
 }finally{await B.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
