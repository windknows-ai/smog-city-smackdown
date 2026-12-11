'use strict';
const A=require('node:assert/strict'),P=require('puppeteer-core');
(async()=>{const browser=await P.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await page.goto(process.argv[2]);
const r=await page.evaluate(()=>{
 function setup(versus=true){toTitle();startTraining('ranger',versus);const [a]=G.players,b=G.training.target;G.training=null;
  Object.assign(a,{x:420,y:410,z:0,hp:80,maxHp:100,inv:0,state:'idle'});Object.assign(b,{x:690,y:410,z:0,hp:20,maxHp:100,inv:0,state:versus?'idle':'move'});
  if(versus)Object.assign(G.pvp,{teams:false,st:'fight',t:0,time:-1,round:1,score:[0,0],chaos:false});
  G.hitstop=0;G.truck=null;G.wipe=0;return [a,b];}
 function traffic(a){G.truck={state:'drive',kind:1,t:0,x:a.x-15,y:a.y,dir:1,hit:new Set(),electric:true};}
 function skill(a,b){hkFx({kind:'tail-test',by:b,x:a.x,y:a.y,life:8,tick:o=>{if(o.t===1)hkHit(b,a,{dmg:10,el:elOf(a),by:b});}});}
 const cases=[];
 for(const trigger of ['timer','last','team-last'])for(const hazard of ['traffic','skill']){
  const [a,b]=setup();
  if(trigger==='timer')G.pvp.time=1;else b.hp=0;
  if(trigger==='team-last'){G.pvp.teams=true;}
  // Linger across the real pvpTick transition, collide on the next actual frame.
  if(hazard==="traffic"){traffic(a);G.truck.x=a.x-110;}
  if(hazard==='skill')hkFx({kind:'tail-test',by:b,x:a.x,y:a.y,life:8,tick:o=>{if(o.t===2)hkHit(b,a,{dmg:10,el:elOf(a),by:b});}});
  step();
  const phase=G.pvp.st,first=a.hp,t=G.pvp.t;step();
  const after=a.hp,clear=!G.truck&&G.hk.length===0;
  // Repeat through settlement, including out-of-band entry-point checks.
  hitPvP(a,{dmg:4,by:b,el:elOf(a)},1);hurtPlayer(a,4,1,false);
  const afterDirect=a.hp;for(let i=0;i<220&&G.state!=='win'&&G.pvp.st==='ko';i++)step();
  cases.push({trigger,hazard,phase,first,after,afterDirect,clear,champ:G.pvp.champ,game:G.state,score:G.pvp.score[0],firstT:t});
 }
 const [w,l]=setup();l.line=[l.cls,'musk'];l.hp=0;step();for(let i=0;i<310&&G.pvp.st!=='fight';i++)step();const next={round:G.pvp.round,st:G.pvp.st,hp:w.hp,cls:l.cls};
 const [a,b]=setup();traffic(a);skill(a,b);step();const pvp=a.hp;
 const [c]=setup(false);traffic(c);updateTruck();return {cases,pvp,pve:c.hp,next};
});
console.log(JSON.stringify(r));A.deepEqual(errors,[]);
for(const c of r.cases){A.equal(c.phase,'ko');A.equal(c.first,80);A.equal(c.after,80,c.trigger+' lingering hit');A.equal(c.afterDirect,80);A.ok(c.clear);A.equal(c.score,1);A.equal(c.game,'win');}
A.ok(r.pvp<80&&r.pve<80);A.deepEqual(r.next,{round:2,st:'fight',hp:80,cls:'musk'});
if(process.argv.includes('--online'))await linked(browser,process.argv[2]);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});

async function linked(browser,url){
 A.equal(new URL(url).hostname,'127.0.0.1');
 const [h,g]=await Promise.all([browser.createBrowserContext(),browser.createBrowserContext()]).then(cs=>Promise.all(cs.map(c=>c.newPage())));
 const errors=[];for(const p of [h,g]){p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:15000});
 await h.evaluate(()=>{MYLINE=['ranger'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['ronaldo'];sendLine();});await new Promise(r=>setTimeout(r,850));await h.evaluate(()=>startRoom());
 await Promise.all([h,g].map(p=>p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players.length===2,{timeout:15000})));
 await h.evaluate(()=>{
  const [a,b]=G.players,y=410;
  Object.assign(a,{x:420,y,z:0,hp:80,maxHp:100,vx:0,vy:0,state:'idle',inv:0});
  Object.assign(b,{x:690,y,z:0,hp:20,maxHp:100,vx:0,vy:0,state:'idle',inv:0});
  G.pvp.time=1;G.pvp.chaos=false;G.hitstop=0;
  G.truck={state:'drive',kind:1,t:0,x:310,y,dir:1,hit:new Set(),electric:true};
  hkFx({kind:'tail-test',by:b,x:a.x,y:a.y,life:8,tick:o=>{if(o.t===2)hkHit(b,a,{dmg:10,el:elOf(a),by:b});}});
 });
 await h.waitForFunction(()=>G.pvp?.st==='ko'&&G.pvp.t>=12,{timeout:10000});
 await g.waitForFunction(()=>G.pvp?.st==='ko'&&G.pvp.win===0&&!G.truck,{timeout:10000});
 const out=await Promise.all([h,g].map(p=>p.evaluate(()=>({phase:G.pvp.st,win:G.pvp.win,hp:G.players[0].hp,traffic:!!G.truck}))));A.deepEqual(out,[{phase:'ko',win:0,hp:80,traffic:false},{phase:'ko',win:0,hp:80,traffic:false}]);
 A.deepEqual(errors,[]);console.log('Loopback host/guest:',JSON.stringify(out));
}