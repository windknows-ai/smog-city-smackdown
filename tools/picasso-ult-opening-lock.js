'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53424/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const rows=await p.evaluate(()=>{
 const rows=[];
 for(const [label,pvp,x,offset,change,inv] of [['inside',true,700,0,null,0],['edge',true,760,0,null,0],['outside',true,761,0,null,0],['late-entry',true,761,0,640,0],['late-exit',true,700,0,840,0],['airborne',true,660,60,null,0],['protected',true,660,0,null,390],['protected-at-open',true,660,0,null,22],['pve',false,600,0,null,0]]){
  toTitle();startTraining('picasso',pvp);
  const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x:120,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  Object.assign(e,{x,y,z:offset,face:-1,inv,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
  G.truck=null;G.wipe=0;p.buf.ult=5;
  let cast=null,cue=false,recovery=null,read=null,lastStun=null,reply=null,held=0;
  const hits=[];
  for(let f=0;f<430;f++){
   const t0=cast===null?0:G.frame-cast;
   Object.assign(e,{x:change!==null&&t0>=160?change:x,y,vx:0,vy:0});
   if(label==='airborne'&&t0<50){e.z=offset;e.vz=0;}
   const old=e.hp;
   step();cue||=!!pvpCinematicView();
   if((typeof paintReadPoseOpenings === 'function' ? paintReadPoseOpenings() : []).some(s=>s.anchors.has(e.uid)))held++;
   if(cast===null&&p.state==='ult')cast=G.frame;
   if(cast===null)continue;
   const t=G.frame-cast;
   if(recovery===null&&p.state!=='ult')recovery=t;
   const current=G.hk.find(o=>o.by===p&&o.kind==='canvas');
   if(current?.tgs.includes(e)){
    read??=t;
    if(e.state==='hurt')lastStun=t;
   }
   if(e.hp<old){hits.push([t,Number((old-e.hp).toFixed(5))]);reply??=t;}
  }
  rows.push({label,cue,held,recovery,acquired:read,lastStun,firstImpact:reply,hits,loss:650-e.hp});
 }return rows;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const r=Object.fromEntries(rows.map(r=>[r.label,r]));
 assert.ok(r.inside.cue&&r.inside.acquired===42&&r.inside.held>=40&&r.inside.held<=42&&r.inside.hits.at(-1)[0]>r.inside.recovery);
 assert.ok(r.edge.loss>0);
 assert.equal(r.outside.loss,0);
 assert.equal(r['late-entry'].loss,0);
 assert.equal(r['late-exit'].loss,r.inside.loss);
 assert.equal(r.protected.loss,0);
 assert.equal(r.protected.held,0);
 assert.equal(r["protected-at-open"].loss,0);
 assert.equal(r["protected-at-open"].held,0);
 assert.ok(!r.pve.cue&&r.pve.held===0&&Math.abs(r.pve.loss-104.429325)<0.00001);
 if(process.argv.includes('--online'))await online(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),err=[];
 for(const p of [h,g]){p.on('pageerror',e=>err.push(e.message));await onlyLocal(p);await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['picasso'];sendLine();});
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:15000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='picasso');
 for(const [label,x,move,early,protect=0] of [['inside-escapes-before-read',745,'right',true],['outside-enters-before-read',770,'left',true],['edge',760,null,false],['outside',761,null,false],['protected-at-open',745,null,false,22]]){
  await h.waitForFunction(()=>!G.cine&&G.frame>=(G.cineNext||0),{timeout:10500});
  await h.evaluate(({x,protect})=>{
   const [e,p]=G.players,y=(GT+GB)/2;
   devRelease(DEV.solo,'right');devRelease(DEV.solo,'left');
   Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,guard:0,inv:protect,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0});
   Object.assign(p,{x:120,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,p),dealt:0,dealt0:0});
  },{x,protect});
  await g.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
  const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await both(()=>!pvpCinematicView()&&G.players[1].state==='ult');

  if(move)await h.evaluate(move=>devPress(DEV.solo,move),move);
  if(early){
   await h.waitForFunction(()=>G.players[1].state==='ult'&&G.players[1].t>=24,{timeout:8000});
   const pre=await h.evaluate(()=>({x:G.players[0].x,t:G.players[1].t}));
   assert.ok(pre.t<42,'missed authoritative sample before acquisition');
   if(label.startsWith('inside'))assert.equal(pre.x,x,'opening anchor moved before acquisition');
   else assert.ok(pre.x<760,'opening outsider did not actually cross into range before acquisition');
  }
  await both(()=>G.hk.some(o=>o.by?.cls==='picasso'&&o.kind==='canvas'));

  await both(()=>!G.hk.some(o=>o.by?.cls==='picasso'&&o.kind==='canvas'));
  const result=await Promise.all([h,g].map(p=>p.evaluate(()=>({hp:G.players[0].hp,x:G.players[0].x}))));
  console.log('two-peer',label,JSON.stringify({cue:await ids[0].jsonValue(),result}));
  assert.equal(Number(result[0].hp.toFixed(1)),result[1].hp);
  assert.equal(result[1].hp<650,label==='edge'||label==='inside-escapes-before-read');
  await h.evaluate(()=>{devRelease(DEV.solo,'right');devRelease(DEV.solo,'left');});
 }
 assert.deepEqual(err,[]);
}
async function onlyLocal(page){
 if(!process.env.PC_RELAY)return;
 await page.evaluateOnNewDocument(local=>{
  const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;
  window.WebSocket=class extends WS{constructor(input,...args){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-local socket blocked');super(input,...args);}};
  window.fetch=(input,...args)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...args);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('non-local fetch blocked'));return F(input,...args);};
  window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};
 },process.env.PC_RELAY);
}