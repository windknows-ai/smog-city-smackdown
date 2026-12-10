const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2];
(async()=>{
 const browser=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 assert.ok(/^[a-z0-9-]{6,50}$/.test(process.env.SMOG_TEST_ROOM||''),'Set isolated test namespace');const errors=[];const pages=[];
 try{
 for(let i=0;i<2;i++){
  const p=await(await browser.createBrowserContext()).newPage();pages.push(p);
  p.on('pageerror',e=>errors.push(e.message));
  await p.evaluateOnNewDocument(ns=>{const Socket=window.WebSocket;window.WebSocket=class extends Socket{constructor(address,...args){const u=new URL(address,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname.startsWith('/room/')){if(!/^\/room\/ssm-[a-z0-9]{4}$/i.test(u.pathname))throw Error('Not a native test room');u.pathname+='-'+ns;}super(u.href,...args);}};},process.env.SMOG_TEST_ROOM);
  await p.goto(url);await p.keyboard.press('Enter');

 }
 const [host,guest]=pages;
 await host.evaluate(()=>{toTitle();netHost();});
 await host.waitForFunction(()=>NET.room&&NET.code,{timeout:20000}).catch(async e=>{console.error(await host.evaluate(()=>NET.status));throw e;});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));
 await guest.waitForFunction(()=>NET.hostPeer,{timeout:20000});
 await guest.evaluate(()=>{MYLINE=['ranger'];sendLine();});
 await host.evaluate(()=>{MYLINE=['ranger'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
 for(const p of pages)await p.waitForFunction(()=>G.pvp?.st==='fight',{timeout:16000});
 await host.evaluate(()=>{
 const y=(GT+GB)/2; G.pvp.chaos=false;G.truck=null;G.hitstop=0;
 G.players.forEach((p,i)=>Object.assign(p,{x:400+i*43,y,z:0,face:i?-1:1,state:'idle',t:0,inv:0,vx:0,vy:0,meter:0,ultCool:0,hp:120,maxHp:120}));
 });
 for(const p of pages)await p.waitForFunction(()=>G.players.every(q=>q.meter===0&&q.hp===120),{timeout:6500});
 await guest.keyboard.press('KeyJ');
 const values=[];
 for(const p of pages){await p.waitForFunction(()=>G.players[0].hp<120&&G.players.every(q=>q.meter>0),{timeout:6500});values.push(await p.evaluate(()=>G.players.map(q=>[q.meter,q.hp])));}
 assert.deepEqual(errors,[]);for(let i=0;i<2;i++){assert.equal(Math.round(values[0][i][0]),values[1][i][0]);assert.ok(Math.abs(values[0][i][1]-values[1][i][1])<=.05,JSON.stringify(values));}
 console.log(JSON.stringify({mode:'private linked FFA',attack:'guest actual KeyJ',host:values[0],guest:values[1]}));
 }finally{for(const p of pages)await p.evaluate(()=>netLeave()).catch(()=>{});await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});


