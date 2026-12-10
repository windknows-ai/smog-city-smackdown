'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs/promises'),path=require('node:path'),pp=require('puppeteer-core');
const origin='http://127.0.0.1:45192', relay='ws://127.0.0.1:45193';
const root=process.cwd();
const teslaCastEnd=Number(process.env.F_TESLA_CAST_END || 36), releaseAt=teslaCastEnd+1;
(async()=>{
 const server=require('node:http').createServer(async(req,res)=>{
       const u=new URL(req.url,origin);
       const file=path.resolve(root,'.'+u.pathname);
       if(!file.startsWith(root+path.sep))return res.writeHead(404).end();
       try{
         let body=await fs.readFile(file);
         if(u.pathname==='/index.html')body=body.toString('utf8')
          .replace(/const RELAY_URL = '[^']+';/,"const RELAY_URL = '"+relay+"';")
          .replace(/const PEER_SIG = '[^']+';/,"const PEER_SIG = '"+relay+"/unexpected-fallback';")
          .replace(/const STUN_ONLY = \[[^\n]+;/,"const STUN_ONLY = [];");
         res.writeHead(200,{'content-type':({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json'})[path.extname(file)]||'application/octet-stream'}).end(body);
       }catch(e){res.writeHead(404).end();}
 });
 await new Promise(r=>server.listen(45192,'127.0.0.1',r));
 const browser=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-features=WebRtcHideLocalIpsWithMdns']});
 const errors=[];
 try{
   async function pageFor(){
     const context=await browser.createBrowserContext(),page=await context.newPage();
     page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/WebSocket/.test(m.text()))console.error(m.text())});
     await page.setRequestInterception(true);
     page.on('request',req=>{
       const u=new URL(req.url());
       if([origin,relay,'http://127.0.0.1:45193'].includes(u.origin)&&!['image','font','media'].includes(req.resourceType()))return req.continue();
       return req.abort();
     });
     await page.evaluateOnNewDocument(()=>{
       window.dcProof={sends:{},sockets:[]};
       const WebSocket0=WebSocket;
       window.WebSocket=class extends WebSocket0{constructor(url,...args){if(!String(url).startsWith('ws://127.0.0.1:45193/room/'))throw Error('non-fixture websocket: '+url);dcProof.sockets.push(String(url));super(url,...args);}};
       const send=RTCDataChannel.prototype.send;
       RTCDataChannel.prototype.send=function(...args){dcProof.sends[this.label]=(dcProof.sends[this.label]||0)+1;return send.apply(this,args);};
     });
     await page.goto(origin+'/index.html?interactiveLobby=0',{waitUntil:'domcontentloaded'});
     return {page,context};
   }
   const cases=[];
   for(const fromGuest of [false,true]){
     const h=await pageFor(),g=await pageFor();
     for(const side of [h,g])await side.page.waitForFunction(()=>CINE_ART.tesla);
     await h.page.evaluate(()=>netHost());
     await h.page.waitForFunction(()=>NET.room&&NET.code,{timeout:8000}).catch(async e=>{console.error(await h.page.evaluate(()=>({proof:dcProof,status:NET.status,relay:RELAY_URL,room:!!ROOM,loc:location.href})),errors);throw e;});
     const code=await h.page.evaluate(()=>NET.code);
     await g.page.evaluate(code=>netJoin(code),code);
     await g.page.waitForFunction(()=>NET.hostPeer);
     await h.page.evaluate(cls=>{MYLINE=[cls];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();},fromGuest?'ranger':'tesla');
     await g.page.evaluate(cls=>{MYLINE=[cls];sendLine();},fromGuest?'tesla':'ranger');
     await new Promise(r=>setTimeout(r,800));
     await h.page.evaluate(()=>startRoom());
     for(const side of [h,g])await side.page.waitForFunction(()=>G.pvp?.st==='fight'&&G.players.length===2&&Object.values(dcProof.sends).some(x=>x>0),{timeout:17000});
     const ci=fromGuest?1:0,di=1-ci;
     await h.page.evaluate((ci,di)=>{
       const p=G.players[ci],q=G.players[di],y=(GT+GB)/2;
       Object.assign(p,{x:410,y,z:0,face:1,state:'idle',vx:0,vy:0,vz:0,inv:0,hp:650,maxHp:650,meter:180});
       Object.assign(q,{x:220,y:y-19,z:0,face:-1,state:'idle',vx:0,vy:0,vz:0,inv:0,hp:650,maxHp:650,meter:0});
       window.frameProof={rows:[],y:q.y,holdStart:0};
       const original=simStep;
       simStep=function(m){
         const f=G.frame;
         const r=original(m);
         if(p.cast==='tpray'&&G.frame>f)frameProof.rows.push({t:G.frame-p.castF,y:q.y,hp:q.hp,lead:!!G.pvpFStops?.length,st:p.state});
         return r;
       };
     },ci,di);
     const caster=(fromGuest?g:h).page,defender=(fromGuest?h:g).page;
     await caster.keyboard.press('f');
     for(const side of [h,g])await side.page.waitForFunction(()=>pvpCinematicView()?.skill==='tpray'&&pvpCinematicView().progress>.22,{timeout:8000});
     await defender.keyboard.down('w');
     await h.page.waitForFunction(()=>frameProof.rows.some(r=>r.t>=69),{timeout:10000});
     await defender.keyboard.up('w');
     const result=await h.page.evaluate(()=>frameProof);
     const committed=result.rows.find(r=>r.t===0),complete=result.rows.find(r=>r.t===teslaCastEnd),released=result.rows.find(r=>r.t===releaseAt);
     assert.ok(committed.y<result.y,'existing native direction retained on accepted commit tick');
     assert.equal(complete.y,committed.y);
     assert.equal(complete.st,'idle');
     assert.ok(released.y<committed.y,'release after real cast end');
     assert.equal(result.rows.find(r=>r.t===30).hp,650,'out of range remains unharmed');
     await g.page.waitForFunction((i,maxY)=>G.players[i].hp>=649.9&&G.players[i].y<maxY,{timeout:8000},di,committed.y-18);
     const snap=await g.page.evaluate(i=>({y:G.players[i].y,hp:G.players[i].hp,dc:dcProof}),di);
     const directHost=await h.page.evaluate(()=>dcProof);
     cases.push({fromGuest,end:teslaCastEnd,movementFrom:releaseAt,hostSent:directHost.sends,guest:snap});
     await g.context.close();await h.context.close();
   }
   // A real four-client 2v2, with a teammate moving and a second opposing fighter beyond the initial footprint.
   const team=await Promise.all(Array.from({length:4},pageFor));
   const th=team[0].page;
   await th.evaluate(()=>netHost());
   await th.waitForFunction(()=>NET.room&&NET.code,{timeout:10000});
   const tc=await th.evaluate(()=>NET.code);
   const rosters=[['ranger','curie','musk'],['ranger','curie','musk'],['tesla','curie','musk'],['ranger','curie','musk']];
   for(let i=1;i<=3;i++){
     const page=team[i].page;
     await page.evaluate(c=>netJoin(c),tc);
     await page.waitForFunction(()=>NET.hostPeer,{timeout:12000});
     await page.evaluate(line=>{MYLINE=line;sendLine();},rosters[i]);
     await th.waitForFunction(n=>G.players.length===n,{timeout:10000},i+1);
   }
   await th.evaluate(line=>{Object.assign(RULES,{mode:2,fmt:3,time:180,haz:0,can:0,dmg:100,hp:100,en:0});MYLINE=line;sendLine();syncPVP();},rosters[0]);
   await th.waitForFunction(lines=>G.players.every((p,i)=>!i||p.pkRaw?.join()===lines[i].join()),{timeout:10000},rosters);
   await th.evaluate(()=>startRoom());
   for(const {page} of team)await page.waitForFunction(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players[2]?.cls==='tesla'&&G.players.length===4&&Object.values(dcProof.sends).some(n=>n>0),{timeout:20000});
   const teamStart=await th.evaluate(()=>{
     const y=(GT+GB)/2;
     G.pvp.chaos=false;G.truck=null;
     G.players.forEach((p,i)=>Object.assign(p,{x:[630,492,410,532][i],y:y+[0,-19,0,47][i],z:0,face:1,state:'idle',vx:0,vy:0,vz:0,inv:0,hp:650,maxHp:650,meter:i===2?180:0}));
     const [ally,q,p,out]=G.players;
     window.teamProof={rows:[],resumeReads:[],y:G.players.map(p=>p.y)};
     const nativeUpdate=updatePlayer;
     updatePlayer=function(actor){
       if(actor===p&&p.buf.beam>0)teamProof.resumeReads.push(q.y);
       return nativeUpdate(actor);
     };
     const original=simStep;
     simStep=function(m){
       const f=G.frame,r=original(m);
       if(p.cast==='tpray'&&G.frame>f)teamProof.rows.push({t:G.frame-p.castF,y:[ally.y,q.y,p.y,out.y],hp:G.players.map(x=>x.hp),held:Array.from(G.pvpFStops?.[0]?.targets||[],x=>x.idx),st:p.state});
       return r;
     };
     return {y:teamProof.y,sides:G.players.map(pside)};
   });
   assert.deepEqual(teamStart.sides,[0,1,0,1]);
   await team[2].page.keyboard.press('f');
   for(const {page} of team)await page.waitForFunction(()=>pvpCinematicView()?.skill==='tpray'&&pvpCinematicView().progress>.2,{timeout:10000});
   for(const i of [0,1,3])await team[i].page.keyboard.down('w');
   await th.waitForFunction(()=>teamProof.rows.some(r=>r.t===65),{timeout:10000});
   for(const i of [0,1,3])await team[i].page.keyboard.up('w');
   const teamResult=await th.evaluate(()=>teamProof);
   const f0=teamResult.rows.find(r=>r.t===0),f11=teamResult.rows.find(r=>r.t===11),f30=teamResult.rows.find(r=>r.t===30),lastHeld=teamResult.rows.find(r=>r.t===teslaCastEnd),firstFree=teamResult.rows.find(r=>r.t===releaseAt);
   assert.deepEqual(f0.held,[1,3]);assert.deepEqual(f11.held,[1,3]);assert.deepEqual(firstFree.held,[]);
   assert.equal(f11.y[1],f0.y[1]);assert.equal(f11.y[3],f0.y[3]);assert.equal(lastHeld.y[3],f0.y[3]);
   assert.ok(f11.y[0]<teamStart.y[0]-12,'teammate moves independently');
   assert.deepEqual([f30.hp[0],f30.hp[2],f30.hp[3]],[650,650,650]);assert.ok(f30.hp[1]<650,'native ray damages only the in-range opponent');
   assert.ok(firstFree.y[3]<lastHeld.y[3]);
   await Promise.all(team.map(({page})=>page.waitForFunction(()=>G.players[0].hp===650&&G.players[1].hp<650&&G.players[3].hp===650,{timeout:7000})));
   assert.equal(teamResult.resumeReads[0],f0.y[1],'same accepted tick leaves earlier native movement intact');
   const teamEvidence={f0,f11,f30,lastHeld,firstFree,observedAndPublishedCommitY:f0.y[1]};
   await Promise.all(team.map(({context})=>context.close()));
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({cases,teamEvidence},null,2));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
