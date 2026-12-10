'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53425/', role=process.argv[3];
const roles={
 newton:{caster:120,near:220,edge:760,out:761,onlineOut:815,leave:741,late:108,first:94,nativeKind:'tree'},
 mozart:{caster:120,near:420,edge:760,out:761,onlineOut:820,leave:740,late:95,first:80,nativeKind:'jupiter'},
 washington:{caster:330,near:450,edge:699.8,out:700,onlineOut:820,leave:680,late:100,first:82,nativeKind:'soldier'}
};
const cfg=roles[role];assert.ok(cfg,'unknown roster role');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const rows=await p.evaluate(({role,cfg})=>{
 const rows=[];
 const inputs=[['inside',true,cfg.near,null,0,0,false],['edge',true,cfg.edge,null,0,0,false],['outside',true,cfg.out,null,0,0,false],['late-entry',true,cfg.onlineOut,cfg.near,0,0,false],['late-exit',true,cfg.near,cfg.onlineOut,0,0,false],['attempt-first-escape',true,cfg.near,cfg.onlineOut,0,0,false],['protected',true,cfg.near,null,0,590,false],['pve',false,cfg.near,null,0,0,false]];
 for(const [label,pvp,x,late,dy,inv,down] of inputs){
  toTitle();startTraining(role,pvp);
  const p=ME=G.players[0],e=G.training.target,y=400;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x:cfg.caster,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  Object.assign(e,{x,y:y+dy,z:0,face:-1,inv,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
  devRelease(DEV.solo,'down');G.truck=null;G.wipe=0;p.buf.ult=5;
  let cast=null,cue=false,recovery=null,held=0;const hits=[],effect=new Set();
  const orig=hitPvP;hitPvP=function(q,a,d){const hp=q.hp;const r=orig(q,a,d);if(q===e&&q.hp<hp&&a.ult)hits.push([G.frame-cast,Number((hp-q.hp).toFixed(5))]);return r;};
  for(let f=0;f<740;f++){
   Object.assign(e,{x:late!==null&&cast!==null&&G.frame-cast>=(label==='attempt-first-escape'?cfg.first-6:cfg.late)?late:x,y:y+dy,z:0,vx:0,vy:0,vz:0});
   const hp=e.hp;
   step();cue||=!!pvpCinematicView();
   if(G.firstAttackPoseTails?.some(s=>s.anchors.has(e.uid)))held++;
   if(cast===null&&p.state==='ult'){cast=G.frame;if(down)devPress(DEV.solo,'down');}
   if(cast===null)continue;
   const at=G.frame-cast;
   if(recovery===null&&p.state!=='ult')recovery=at;
   for(const o of G.hk)if(o.by===p&&o.kind===cfg.nativeKind&&!o.tg)effect.add(o.kind+':'+o.z+(role==='hawking'?':'+o.x+'/'+o.y:''));
   if(!pvp&&e.hp<hp)hits.push([at,Number((hp-e.hp).toFixed(5))]);
  }
  hitPvP=orig;rows.push({label,cue,held,recovery,hits,damage:hits.reduce((a,o)=>a+o[1],0),effect:[...effect]});
 }return rows;
 },{role,cfg});
 for(const r of rows)console.log(JSON.stringify(r));
 const m=Object.fromEntries(rows.map(r=>[r.label,r]));
 if(process.argv.includes('--pve-only')){assert.ok(!m.pve.cue&&m.pve.damage>0);return;}
 assert.ok(m.inside.cue&&m.inside.damage>0);assert.ok(m.inside.held>0);
 assert.equal(m.inside.hits[0][0],cfg.first);assert.ok(m.edge.damage>0);
 assert.equal(m.outside.damage,0);assert.equal(m['late-entry'].damage,0);
 assert.ok(m['late-exit'].damage>0&&m['late-exit'].damage<m.inside.damage);
 assert.equal(m['attempt-first-escape'].hits[0]?.[0],cfg.first);
 assert.ok(m['attempt-first-escape'].damage<m.inside.damage);
 assert.equal(m.inside.recovery,role==='mozart'?42:78);
 assert.equal(m.protected.damage,0);
 assert.ok(!m.pve.cue&&m.pve.damage>0);
 if(process.argv.includes('--online'))await online(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),err=[];
 for(const p of [h,g]){p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(role=>{MYLINE=[role];sendLine();},role);
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:17000},...args)));
 await both(role=>G.pvp?.st==='fight'&&G.players[1]?.cls===role,role);
 let insideUltDamage=null;
 await h.evaluate(()=>{
   const native=hitPvP;
   hitPvP=function(q,a,d){
     const before=q.hp,original=SRC;
     const out=native(q,a,d);
     if(q===G.players[0]&&q.hp<before)window.openingTrace?.push([G.frame,before-q.hp,!!a.ult,original?.slot??null]);
     return out;
   };
 });
 for(const [label,x,move] of [['inside',cfg.near,null],['leaves',cfg.leave,'right'],['outsider',cfg.onlineOut,null],['entrant',cfg.onlineOut,'left']]){
  await h.waitForFunction(()=>!G.cine&&G.frame>=(G.cineNext||0),{timeout:10500});
  await h.evaluate((x,cfg)=>{
   const [e,p]=G.players,y=400;window.openingTrace=[];G.hk=G.hk.filter(o=>o.by!==p);G.truck=null;G.hitstop=0;
   for(const k of ['left','right'])devRelease(DEV.solo,k);
   Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0});
   Object.assign(p,{x:cfg.caster,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,p)});
  },x,cfg);
  await g.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
  const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await both(()=>!pvpCinematicView()&&G.players[1].state==='ult');
  await both(()=>G.players[1].state!=='ult');
  const start=await h.evaluate(()=>[G.frame,G.players[0].hp,G.players[0].x]);
  if(move)await h.evaluate(move=>devPress(DEV.solo,move),move);
  if(move==='left')await h.waitForFunction(x=>G.players[0].x<x,{timeout:8500},cfg.near+55).then(()=>h.evaluate(()=>devRelease(DEV.solo,'left')));
  await h.waitForFunction((start,t)=>G.frame-start>=t,{timeout:22000},start[0],role==='washington'?485:355);
  await new Promise(r=>setTimeout(r,350));
  const out=await Promise.all([h,g].map(p=>p.evaluate(()=>({hp:G.players[0].hp,x:G.players[0].x}))));
  const trace=await h.evaluate(()=>window.openingTrace);
  const ultimateDamage=trace.filter(hit=>hit[2]&&hit[3]==='ult').reduce((a,h)=>a+h[1],0);
  console.log('two-peer',label,JSON.stringify({cue:await ids[0].jsonValue(),start,out,ultimateDamage,trace}));
  assert.equal(Number(out[0].hp.toFixed(1)),out[1].hp);
  if(label==='inside'){assert.ok(ultimateDamage>0);insideUltDamage=ultimateDamage;}
  if(label==='leaves'){assert.ok(ultimateDamage>0&&ultimateDamage<insideUltDamage,'first hit retained; later attacks can be avoided');assert.ok(out[0].x>x);}
  if(label==='outsider'||label==='entrant')assert.equal(ultimateDamage,0);
  if(label==='entrant')assert.ok(out[0].x<cfg.near+55);
  for(const k of ['left','right'])await h.evaluate(k=>devRelease(DEV.solo,k),k);
 }
 assert.deepEqual(err,[]);
}
