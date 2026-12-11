'use strict';
// Full natural Solo acceptance: HQ -> portal -> hero pick -> 1-1 .. 3-5 -> 3-6 settlement -> HQ -> new run.
// Only real keyboard/mouse input. The page is read (DungeonWorld.snapshot, G.players/G.enemies) but never written:
// no HP/position/damage/inventory edits, no forced doors, no test kills. Room geometry is recomputed in Node from
// the run seed with the same biome-floor module the game uses.
// Usage: node tools/solo-campaign-natural-full.cjs <base-url> [hero]   (localhost only)
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core'),fs=require('fs'),path=require('path');
const F=require('../dungeon-world/biome-floor.js');
const base=(process.argv[2]||'http://127.0.0.1:8770/').replace(/\/?$/,'/');
const hero=process.argv[3]||'wukong';
const floorLimit=Math.min(15,Math.max(1,Number(process.env.SOLO_AUDIT_FLOORS)||15));
const maxMs=Number(process.env.SOLO_AUDIT_MAX_MS)||Infinity;
const seed=process.env.SOLO_AUDIT_SEED;
const startTime=Date.now();
if(!/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(base))throw Error('localhost only');
const shots=path.resolve(process.env.SOLO_AUDIT_OUT||path.join(__dirname,'..','shots','natural',process.env.RUN_TAG||''));fs.mkdirSync(shots,{recursive:true});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const log=(...a)=>console.log(new Date().toISOString().slice(11,19),...a);
const catalog=[['C1-T01'],['C2-T01'],['C3-T01']],composition={fight:3,elite:1,shop:1,chest:1};
const center=r=>[r.x+r.w/2,r.y+r.h/2];
const inside=(a,x,y,m=0)=>!!a&&x>=a.x-m&&x<a.x+a.w+m&&y>=a.y-m&&y<a.y+a.h+m;
(async()=>{
const b=await pp.launch({headless:'new',executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--window-size=1280,720'],protocolTimeout:600000});
const p=await b.newPage();await p.setViewport({width:1280,height:720});const cdp=await p.createCDPSession();await cdp.send('Debugger.enable');
// Watchdog: any page call (read, key) stuck for 60 s -> pause the page's JS and log where it is, then exit.
let lastOk=Date.now(),dumped=false;const okNow=v=>{lastOk=Date.now();if(lastOk-startTime>maxMs)throw Error('opening audit time limit');return v;};
for(const m of ['down','up','press']){const orig=p.keyboard[m].bind(p.keyboard);p.keyboard[m]=(...a)=>orig(...a).then(okNow);}
const origEval=p.evaluate.bind(p);p.evaluate=(...a)=>origEval(...a).then(okNow);
setInterval(async()=>{if(dumped||Date.now()-lastOk<60000)return;dumped=true;
 try{const paused=new Promise(r=>cdp.once('Debugger.paused',r));await cdp.send('Debugger.pause');const ev=await Promise.race([paused,new Promise(r=>setTimeout(()=>r(null),15000))]);
  const fr=(ev?.callFrames||[]).slice(0,14).map(c=>c.functionName+' @'+c.url.split('/').pop()+':'+(c.location.lineNumber+1)+':'+(c.location.columnNumber+1));
  console.log(new Date().toISOString().slice(11,19),'HANG STACK',JSON.stringify(fr));
  for(const c of (ev?.callFrames||[]).slice(0,4)){const sc=await cdp.send('Debugger.getScriptSource',{scriptId:c.location.scriptId});const L=sc.scriptSource.split(String.fromCharCode(10))[c.location.lineNumber]||'';console.log('HANG SRC',c.functionName,L.slice(Math.max(0,c.location.columnNumber-250),c.location.columnNumber+250));}
  const vars=await cdp.send('Debugger.evaluateOnCallFrame',{callFrameId:ev.callFrames[0].callFrameId,expression:'JSON.stringify(Object.fromEntries(Object.entries(this||{}).slice(0,0)))'}).catch(e=>({e:e.message}));
 }catch(x){console.log('HANG STACK fail',x.message);}
 process.exit(3);},5000);
const errors=[];p.on('pageerror',e=>errors.push(e.message));
const result={hero,floorLimit,seed:seed??null,floors:[],errors};
const shot=async n=>{await p.screenshot({path:path.join(shots,n+'.png')});log('shot',n);};
const press=k=>{note('press '+k);return p.keyboard.press(k);};
const trail=[];const note=x=>{trail.push(new Date().toISOString().slice(11,19)+' '+x);if(trail.length>40)trail.shift();};
const tap=async(keys,ms)=>{note('hold '+keys.join('+')+' '+ms);for(const k of keys)await p.keyboard.down(k);try{await wait(ms);}finally{for(const k of keys)await p.keyboard.up(k);}};
// ---------- HQ ----------
const hq=()=>p.evaluate(()=>window.InteractiveHeroLobby?.snapshot());
async function hqWalk(tx,ty,tol=18){
 let last=null,stuck=0;
 for(let i=0;i<120;i++){
  const s=await hq();const dx=tx-s.x,dy=ty-s.y;if(Math.hypot(dx,dy)<tol)return s;
  if(last&&Math.hypot(s.x-last.x,s.y-last.y)<1){if(++stuck>5)throw Error('HQ stuck at '+JSON.stringify(s));}else stuck=0;last=s;
  const keys=[];if(Math.abs(dx)>8)keys.push(dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dy)>8)keys.push(dy>0?'ArrowDown':'ArrowUp');
  await tap(keys,Math.min(260,Math.max(30,Math.max(Math.abs(dx),Math.abs(dy))*3.5)));
 }throw Error('HQ walk timeout');
}
async function enterFromHQ(tag){
 await p.goto(base+'?interactiveLobby=1'+(seed?'&seed='+encodeURIComponent(seed):''),{waitUntil:'networkidle0'});await wait(1200);
 if(!(await hq())?.visible){await press('Enter');await wait(1500);}
 let s=await hq();if(!s?.visible)throw Error('HQ not visible');
 log('HQ',tag,JSON.stringify(s));await shot(tag+'-hq');
 // Around the command table (744,445 r91): west lane, then north to the portal.
 const v4=await p.evaluate(()=>!!window.HqV3?.v4);
 const path=v4?[[800,Math.min(s.y,780)],[600,720],[600,520],[680,500],[680,340],[800,330]] // v4: round the desk and bench, up to the portal
  :s.v3?[[822,Math.min(s.y,760)],[700,700],[600,660],[600,330],[660,300],[822,265]] // v3: west lane round the desk and holo table
  :[[600,s.y],[600,250],[740,232]];
 for(const [x,y] of path){if((await hq()).near==='solo')break;try{await hqWalk(x,y);}catch(e){if((await hq()).near!=='solo')throw e;}}
 s=await hq();if(s.near!=='solo')throw Error('portal prompt missing '+JSON.stringify(s));
 await press('KeyE');await wait(400);
 await p.click('[data-lobby-connected]');
 await p.waitForSelector('#smog-roster:not([hidden]) .roster-card[data-hero='+hero+']',{timeout:20000});
 await shot(tag+'-pick');
 await p.click('#smog-roster .roster-card[data-hero='+hero+']');
 await Promise.all([p.waitForNavigation({timeout:25000}),p.click('#smog-roster .roster-cta')]);
 await p.waitForFunction(()=>typeof G!=='undefined'&&G.state==='play'&&window.DungeonWorld?.active(),{timeout:30000});
}
// ---------- dungeon ----------
let dodges=0;
const read=()=>Promise.race([readNow(),new Promise((_,j)=>setTimeout(()=>j(Error('PAGE HUNG >60s')),60000))]);
const readNow=()=>p.evaluate(()=>{const s=DungeonWorld.snapshot();if(!s)return null;const q=G.players[0];
 return {...s,face:q.face,hp:q.hp,maxHp:q.maxHp,meter:q.meter,pstate:q.state,
  es:G.enemies.filter(e=>!e.dead&&!e.remove).map(e=>({x:e.x,y:e.y,hp:e.hp,t:e.type,k:e._puriPart,boss:!!e.T?.boss,st:e.state}))};});
let map=null;
const roomOf=(x,y)=>map.rooms.find(r=>inside(r,x,y));
async function fight(){
 let s=await read(),n=0;const id=s.fighting;log('FIGHT',id,'hp',s.hp.toFixed(1),'/',s.maxHp.toFixed(0));
 let lastState=s.state,lastDash=-99,blocked=0,side2=1;
 while(s.fighting){
  if(s.hp<=0||s.state==='over')return s;
  if(s.state!==lastState){log('STATE',lastState,'->',s.state,JSON.stringify({x:s.x,y:s.y,hp:s.hp,es:s.es.length,cur:s.current,fighting:s.fighting,g:await p.evaluate(()=>({st:G.state,stage:G.stage,wave:G.wave,between:G.between,win:G.winT}))}));lastState=s.state;}
  if(s.state!=='play'&&s.state!=='pause'){await shot('state-'+s.state);throw Error('left play state: '+s.state);}
  if(++n>2600)throw Error('combat timeout '+id);
  const area=s.puriBoss?.area;
  if(area&&inside(area,s.x,s.y,8)){ // step out of a drawn warning rectangle
   const ex=[[area.x-30-s.x,0],[area.x+area.w+30-s.x,0],[0,area.y-30-s.y],[0,area.y+area.h+30-s.y]].sort((a,c)=>Math.hypot(...a)-Math.hypot(...c))[0];
   await tap([ex[0]?(ex[0]>0?'ArrowRight':'ArrowLeft'):(ex[1]>0?'ArrowDown':'ArrowUp')],Math.min(200,Math.abs(ex[0]||ex[1])*3+20));
   s=await read();continue;
  }
  // Dodge: an enemy close by is winding up -> dash away (a well-timed dash is the game's perfect dodge).
  const threat=s.es.find(e=>(e.st==='windup'||(e.boss&&e.st==='attack'))&&Math.hypot(e.x-s.x,(e.y-s.y)*1.6)<(e.boss?210:115));
  if(threat&&n-lastDash>8){lastDash=n;
   const ax=s.x-threat.x,ay=s.y-threat.y,keys=[];
   if(Math.abs(ax)>4)keys.push(ax>0?'ArrowRight':'ArrowLeft');if(Math.abs(ay)>14||!keys.length)keys.push(ay>=0?'ArrowDown':'ArrowUp');
   for(const k of keys)await p.keyboard.down(k);await press('KeyL');await wait(160);for(const k of keys)await p.keyboard.up(k);
   dodges++;s=await read();continue;
  }
  const e=s.es.find(e=>e.k==='left')??s.es.find(e=>e.k==='right')??s.es.slice().sort((a,c)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(c.x-s.x,c.y-s.y))[0];
  if(!e){await wait(120);s=await read();continue;}
  const side=Math.abs(e.x-s.x)>12?Math.sign(s.x-e.x):-s.face;
  const tx=e.x+side*(e.boss?62:46),ty=e.y;
  const keys=[];
  if(Math.abs(ty-s.y)>22)keys.push(ty>s.y?'ArrowDown':'ArrowUp');
  if(Math.abs(tx-s.x)>20)keys.push(tx>s.x?'ArrowRight':'ArrowLeft');
  if(keys.length&&s.pstate!=='atk'&&!(area&&inside(area,tx,ty,10))){
   await tap(keys,Math.min(150,Math.max(30,Math.max(Math.abs(tx-s.x),Math.abs(ty-s.y))*3)));
   const m=await read();
   if(Math.hypot(m.x-s.x,m.y-s.y)<1.5&&Math.hypot(tx-s.x,ty-s.y)>40){ // walking into a prop: go round it
    if(++blocked>2){blocked=0;side2=-side2;const horiz=Math.abs(tx-s.x)>Math.abs(ty-s.y);
     await tap([horiz?(side2>0?'ArrowDown':'ArrowUp'):(side2>0?'ArrowRight':'ArrowLeft')],260);}
   }else blocked=0;
  }
  s=await read();
  if(Math.abs(e.x-s.x)>12&&Math.sign(e.x-s.x)!==s.face)await tap([e.x>s.x?'ArrowRight':'ArrowLeft'],25);
  const dx=Math.abs(e.x-s.x),dy=Math.abs(e.y-s.y);
  if(dy<50&&dx<240){
   if(e.boss||s.es.length>=3){note('press KeyI');await p.keyboard.press('KeyI');}
   if(!s.cd.gale)await press('KeyQ');
   else if(!s.cd.beam&&s.meter>=50&&dx<120)await press('KeyF');
   else if(!s.cd.root&&dx<120)await press('KeyE');
   else if(!s.cd.vac&&dx<140)await press('KeyR');
   else await press(n%4===3?'KeyK':'KeyJ');
  }
  await wait(110);s=await read();
 }
 log('CLEAR',id,'hp',s.hp.toFixed(1),'cr',s.credits,'dodges',dodges);return s;
}
// Walk with arrow keys; fight whatever locks us in; sidestep props when blocked.
async function go(tx,ty,tol=16){
 let last=null,stuck=0,side=0;
 for(let i=0;i<400;i++){
  let s=await read();if(!s)throw Error('dungeon gone');
  if(s.fighting){s=await fight();if(s.hp<=0||s.state==='over')return s;continue;}
  if(s.hp<=0||s.state==='over')return s;
  const dx=tx-s.x,dy=ty-s.y;if(Math.hypot(dx,dy)<tol)return s;
  if(last&&Math.hypot(s.x-last.x,s.y-last.y)<1.5&&s.state==='play'&&!s.transition){
   if(++stuck>3){ // blocked by a prop: step sideways, perpendicular to the main axis
    side++;const along=Math.abs(dx)>Math.abs(dy);const dir=side%2?1:-1;
    await tap([along?(dir>0?'ArrowDown':'ArrowUp'):(dir>0?'ArrowRight':'ArrowLeft')],120+40*side);
    stuck=0;if(side>12)throw Error('stuck going to '+tx+','+ty+' at '+s.x.toFixed()+','+s.y.toFixed());
   }
  }else stuck=0;
  last=s;
  const keys=[];if(Math.abs(dx)>6)keys.push(dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dy)>6)keys.push(dy>0?'ArrowDown':'ArrowUp');
  await tap(keys,Math.min(240,Math.max(25,Math.max(Math.abs(dx),Math.abs(dy))*3)));
 }throw Error('walk timeout '+tx+','+ty);
}
// Corridors connect room centres along one axis, so a room-to-room move is two legs through the centres.
async function travel(fromId,toId){
 const a=map.rooms.find(r=>r.id===fromId),t=map.rooms.find(r=>r.id===toId);
 const [ax,ay]=center(a),[bx,by]=center(t);
 let s=await go(ax,ay,22);if(dead(s))return s;
 s=await go(ax===bx?ax:bx,ax===bx?by:ay,22);return s;
}
const dead=s=>s.hp<=0||s.state==='over';
async function sweepDrops(roomId){
 const r=map.rooms.find(q=>q.id===roomId);
 for(let k=0;k<6;k++){
  const s=await read();const d=s.drop.filter(d=>inside(r,d.x,d.y)).sort((a,c)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(c.x-s.x,c.y-s.y))[0];
  if(!d)return;try{await go(d.x,d.y,20);}catch(e){log('drop skip',e.message);return;}await wait(250);
 }
}
async function useShop(r){
 const counter=r.props.find(o=>o.kind==='counter');if(!counter)return;
 const low=(await read()).hp<(await read()).maxHp*.6;
 for(const ox of low?[-95,-187,95]:[-187,-95,95]){ // item slots drawn below the counter
  try{await go(counter.x+ox,counter.y+72+30,12);}catch{continue;}
  const s=await read(),pop=s.popup;
  if(pop?.action==='buy'&&pop.price!=null&&s.credits>=pop.price){
   const heal=pop.icon==='aid';if(heal&&s.hp>s.maxHp*.85)continue;if(!heal&&s.hp<s.maxHp*.6&&s.credits-pop.price<30)continue;
   await press('KeyE');await wait(400);const t=await read();log('BUY',pop.name,pop.price,'cr',s.credits,'->',t.credits,'hp',s.hp.toFixed(1),'->',t.hp.toFixed(1));
  }
 }
}
async function openChest(r){
 const c=r.props.find(o=>o.kind==='chest');if(!c)return;
 await go(c.x,c.y+55,14);const s=await read();
 if(s.popup?.icon==='chest'){await press('KeyE');await wait(900);log('CHEST opened');await sweepDrops(r.id);}
}
async function playFloor(){
 let s=await read();
 map=F.make(F.makeRun(s.runSeed,catalog),s.campaignChapter,s.campaignCombatStage,{composition});
 if(map.seed!==s.seed)throw Error('map mismatch');
 const adj={};for(const c of map.corridors){(adj[c.a]??=[]).push(c.b);(adj[c.b]??=[]).push(c.a);}
 // DFS order, boss subtree last.
 const hasBoss={};const mark=(id,par)=>{let any=id==='boss';for(const n of adj[id])if(n!==par)any=mark(n,id)||any;return hasBoss[id]=any;};mark('start',null);
 const tour=[];const dfs=(id,par)=>{tour.push(id);for(const n of adj[id].filter(n=>n!==par).sort((a,c)=>(hasBoss[a]?1:0)-(hasBoss[c]?1:0))){dfs(n,id);if(!hasBoss[n])tour.push(id);}};dfs('start',null);
 log('FLOOR',s.campaignStage,'rooms',map.rooms.length,'tour',tour.join('>'));
 const rec={stage:s.campaignStage,rooms:map.rooms.length,start:{hp:+s.hp.toFixed(1),max:+s.maxHp.toFixed(0),cr:s.credits}};
 const route=(a,b)=>{const prev={[a]:null},q=[a];while(q.length){const x=q.shift();if(x===b)break;for(const n of adj[x])if(!(n in prev)){prev[n]=x;q.push(n);}}const out=[];for(let x=b;x!=null;x=prev[x])out.unshift(x);return out;};
 const shopRoom=map.rooms.find(q=>q.type==='shop');
 for(let i=1;i<tour.length;i++){
  const nextType=map.rooms.find(q=>q.id===tour[i])?.type,fightNext=nextType==='fight'||nextType==='elite';
  if((tour[i]==='boss'||fightNext&&tour[i-1]!==shopRoom?.id)&&shopRoom){ // low before a fight or the boss: walk back to the shop for a health kit, like a player would
   const t=await read();
   if((tour[i]==='boss'?t.hp<t.maxHp*.9:t.hp<t.maxHp*.5)&&t.credits>=30){
    const there=route(tour[i-1],shopRoom.id);log('DETOUR to shop',there.join('>'),'hp',t.hp.toFixed(1),'cr',t.credits);
    for(let k=1;k<there.length;k++){s=await travel(there[k-1],there[k]);if(dead(s))return {...rec,dead:true,at:there[k]};}
    await useShop(shopRoom);
    const back=there.slice().reverse();for(let k=1;k<back.length;k++){s=await travel(back[k-1],back[k]);if(dead(s))return {...rec,dead:true,at:back[k]};}
   }
  }
  s=await travel(tour[i-1],tour[i]);if(dead(s))return {...rec,dead:true,at:tour[i]};
  const r=map.rooms.find(q=>q.id===tour[i]);
  if(tour.indexOf(tour[i])===i){ // first visit
   if(r.type==='fight'||r.type==='elite')await sweepDrops(r.id);
   if(r.type==='chest')await openChest(r);
   if(r.type==='shop')await useShop(r);
   s=await read();if(dead(s))return {...rec,dead:true,at:r.id};
  }
 }
 // boss room: tour ends there; fight is triggered on entry
 const br=map.rooms.find(q=>q.type==='boss');
 s=await go(...center(br),40);if(dead(s))return {...rec,dead:true,at:'boss'};
 if(s.fighting||!s.cleared.includes('boss'))s=await fight();if(dead(s))return {...rec,dead:true,at:'boss'};
 await sweepDrops('boss');
 const portal=br.props.find(o=>o.kind==='portal');
 for(const oy of [-45,-25,-65]){await go(portal.x,portal.y+oy,10);if((await read()).popup?.icon==='portal')break;}
 s=await read();if(s.popup?.icon!=='portal')throw Error('no portal prompt '+JSON.stringify({x:s.x,y:s.y,pop:s.popup}));
 const before=s.floor;await press('KeyE');
 for(let k=0;k<80;k++){await wait(150);const t=await read().catch(()=>null);if(!t||t.floor>before||t.done)break;}
 return {...rec,end:{hp:+s.hp.toFixed(1),max:+s.maxHp.toFixed(0),cr:s.credits,cleared:s.cleared.length}};
}
try{
 await enterFromHQ('run1');
 let s=await read();
 if(s.campaignStage!=='1-1'||s.credits!==220)throw Error('not a fresh 1-1 '+JSON.stringify(s));
 await shot('run1-1-1');
 for(let f=1;f<=floorLimit;f++){
  s=await read();const rec=await playFloor();result.floors.push(rec);log('FLOOR DONE',JSON.stringify(rec));
  if(rec.dead)break;
  if([1,5,6,10,11,15].includes(f))await shot('run1-after-'+rec.stage);
 }
 if(floorLimit<15&&!result.floors.at(-1)?.dead){
  result.outcome='opening-clear';const now=await read();result.nextStage=now.campaignStage;
  log('OUTCOME',result.outcome,result.nextStage);return;
 }
 for(let k=0;k<60&&!(await p.$('.dng-overlay[data-campaign-settlement]'));k++)await wait(250);
 const outcome=await p.evaluate(()=>document.querySelector('.dng-overlay')?.dataset.campaignSettlement||null);
 result.outcome=outcome;log('OUTCOME',outcome);await shot('run1-settlement-'+outcome);
 // back to HQ, then a brand-new run from the portal
 await p.click('#dngCampaignBack');await p.waitForNavigation({waitUntil:'networkidle0'}).catch(()=>{});await wait(1500);
 if(!(await hq())?.visible){await press('Enter');await wait(1200);}
 result.hqAfter=await hq();log('HQ after',JSON.stringify(result.hqAfter));await shot('run1-back-hq');
 await enterFromHQ('run2');
 s=await read();result.newRun={stage:s.campaignStage,cr:s.credits,hp:s.hp,max:s.maxHp,floor:s.floor};
 log('NEW RUN',JSON.stringify(result.newRun));await shot('run2-1-1');
}catch(e){result.fatal=e.message;result.trail=trail;
 if(/HUNG/.test(e.message)){try{const paused=new Promise(r=>cdp.once('Debugger.paused',r));await cdp.send('Debugger.pause');const ev=await Promise.race([paused,new Promise(r=>setTimeout(()=>r(null),15000))]);
 const fr=(ev?.callFrames||[]).slice(0,12).map(c=>c.functionName+' @'+c.url.split('/').pop()+':'+(c.location.lineNumber+1)+':'+(c.location.columnNumber+1));log('HANG STACK',JSON.stringify(fr));result.stack=fr;
 for(const c of (ev?.callFrames||[]).slice(0,3)){const sc=await cdp.send('Debugger.getScriptSource',{scriptId:c.location.scriptId});const L=sc.scriptSource.split(String.fromCharCode(10))[c.location.lineNumber]||'';log('HANG SRC',c.functionName,L.slice(Math.max(0,c.location.columnNumber-200),c.location.columnNumber+200));}}catch(x){log('HANG STACK fail',x.message);}
log('HUNG trail',JSON.stringify(trail.slice(-15)));const late=await Promise.race([readNow().then(()=> 'recovered'),new Promise(r=>setTimeout(()=>r('still hung after 3 more min'),180000))]);result.hang=late;log('HANG',late);}
log('FATAL',e.message);await shot('fatal').catch(()=>{});}
finally{
 fs.writeFileSync(path.join(shots,'result-'+hero+'.json'),JSON.stringify(result,null,1));
 log('RESULT',JSON.stringify({outcome:result.outcome,floors:result.floors.length,fatal:result.fatal,errors}));
 await b.close();
}
})();
