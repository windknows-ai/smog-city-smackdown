const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{
const browser=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
try{
const err=[]; const expectLocal=process.argv.includes("--local");
async function open(){const p=await(await browser.createBrowserContext()).newPage();p.on('pageerror',e=>err.push(e.message));await p.evaluateOnNewDocument(local=>{const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;window.WebSocket=class extends WS{constructor(input,...args){const u=new URL(input);if(u.hostname==="smog-city-relay.smogcity.workers.dev")input=local.replace(/^http/,"ws")+u.pathname.slice(1)+u.search;else if(u.hostname!=="127.0.0.1")throw Error("non-loopback socket "+u.hostname);super(input,...args);}};window.fetch=(input,...args)=>{const u=new URL(typeof input==="string"?input:input.url,location.href);if(u.hostname==="smog-city-relay.smogcity.workers.dev"&&u.pathname==="/turn")return F(local+"turn",...args);if(u.hostname!=="127.0.0.1")return Promise.reject(Error("non-loopback fetch "+u.hostname));return F(input,...args);};window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};}, process.env.LUBU_RELAY||"http://127.0.0.1:53767/");await p.goto(process.argv[2]?.startsWith('http')?process.argv[2]:'http://127.0.0.1:52073/index.html');return p;}
const [h,g]=await Promise.all([open(),open()]);
const both=(f,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(f,{timeout:10000},...args)));
await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:15000});
await g.evaluate(()=>{MYLINE=['lubu'];sendLine();});
await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.time=180;RULES.haz=0;syncPVP();});
await new Promise(r=>setTimeout(r,800));await h.evaluate(()=>startRoom());
await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='lubu');
await h.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:7000});
for(const p of [h,g])await p.evaluate(()=>{
 window.poses=new Set();window.movie={beam:0,ult:0};window.localPaints=0;const draw=ctx.drawImage;
 const local=CINE_F_LOCAL.lubu;CINE_F_LOCAL.lubu=(p,cue,g)=>{window.localPaints++;return local(p,cue,g);};
 ctx.drawImage=function(im,...args){if(im.src?.endsWith('lb-acts.webp')){
   const slot=pvpCinematicView()?.slot;if(slot)window.movie[slot]++;else window.poses.add(Math.round(args[0]/args[2]));
 }return draw.call(this,im,...args);};
});
const specs=[['gale','lb-lane',56,1],['root','lb-circle',57,3],['vac','lb-circle',58,5],['beam','lb-lane',62,7],['ult','lb-lane',63,9]];
for(const [slot,kind,z,pose] of specs){
 await h.bringToFront();
 await h.waitForFunction(()=>G.frame>=(G.cineNext||0)&&G.players[1].state==='idle',{timeout:11000});
 await h.evaluate(slot=>{const [b,a]=G.players,y=(GT+GB)/2;
  Object.assign(a,{x:280,y,z:0,face:1,state:'idle',inv:0,meter:slot==='ult'?ultCost(1,a)+10:65,barrier:0,barrierT:0,hp:40});
  Object.assign(b,{x:421,y,z:0,face:-1,state:'idle',inv:0,hp:650,maxHp:650,barrier:0,barrierT:0});
 },slot);
 await g.waitForFunction(()=>G.players[0].hp===650&&G.players[1].hp===40&&G.players[1].x===280,{timeout:7000});
 await g.bringToFront();await g.keyboard.press({gale:"KeyQ",root:"KeyE",vac:"KeyR",beam:"KeyF",ult:"KeyI"}[slot],{delay:85});
 if(['beam','ult'].includes(slot)){
   await both((s,local)=>pvpCinematicView()?.slot===s&&pvpCinematicView().player===1&&(s==='ult'?window.movie.ult>0:!local||window.localPaints>0),slot,expectLocal);
   const frozen=p=>p.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,pvpCinematicView()?.id,pvpCinematicView()?.progress]);
   const hf=await frozen(h),gf=await frozen(g);
   await h.bringToFront();
   await h.waitForFunction((id,t)=>pvpCinematicView()?.id===id&&pvpCinematicView().progress>t+.035,{timeout:5000},hf[3],hf[4]);
   const h2=await frozen(h),g2=await frozen(g);
   assert.equal(hf[3],gf[3]);assert.deepEqual(hf.slice(0,4),h2.slice(0,4));assert.deepEqual(gf.slice(0,4),g2.slice(0,4));
   assert(h2[4]>hf[4]&&g2[4]>gf[4]);
 }
 await both((kind,z,pose)=>G.hk.some(o=>o.kind===kind&&o.z===z)&&window.poses.has(pose),kind,z,pose);
 if(slot==='vac')await both(()=>G.players[0].hp===650&&G.hk.some(o=>o.kind==='lb-circle'&&o.z===58));
 else await both(()=>G.players[0].hp<650);
 console.log('PASS physical-key Lu Bu guest '+slot+'; both peers drew its authored release and observed its native effect'+(['beam','ult'].includes(slot)?' after the real synchronized hold':''));
}
assert.deepEqual(err,[]);
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});