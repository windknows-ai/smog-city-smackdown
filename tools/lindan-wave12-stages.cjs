'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('puppeteer-core');
(async()=>{const b=await P.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(process.argv[2]||'http://127.0.0.1:53993/?newKits=private-eighteen-release');await p.waitForFunction(()=>CANDIDATE_RALLY.active&&CLASSES.lindan,{timeout:12000,polling:50});
await p.evaluate(()=>{
 const d=CanvasRenderingContext2D.prototype.drawImage,fx=sfx;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...z){const src=im?.src||'';if(/\/(?:lindan[_\-.]|nw-rally-lin)/.test(src)&&G.players[0]?.atk)collect.roles.add([G.players[0].atk.id,src.split('/').at(-1)].join(':'));else if(/\/fx\/nw-rally-lin/.test(src))collect.art.add(src.split('/').at(-1));else if(/\/spr\/lindan[_\-.]/.test(src))collect.pose.add(src.split('/').at(-1));return d.call(this,im,...z);};
 sfx=(id,...args)=>{window.collect?.audio.add(id);return fx(id,...args)};
 window.seed=(pv,dx,dy=0,z=0)=>{
  toTitle();Math.random=()=>.99;if(pv){startTraining('lindan',true);Object.assign(G.training,{collapsed:true,freeEnergy:false,noCooldown:false,invincible:false});} else{SEL.i=CLASS_ORDER.indexOf('lindan');startSolo();RUN.ult=true;Object.assign(RUN.sk,{gale:1,root:1,vac:1,beam:1});}
  const a=G.players[0],y=(GT+GB)/2,e=pv?G.training.target:spawn('gob',true); if(!pv){G.enemies=[e];e.trainingDummy=true;G.spawns=[]}
  const q={hp:500,maxHp:500,z:0,vz:0,vx:0,vy:0,inv:0,brk:false,stun:0,state:'idle',t:0,barrier:0,pinUntil:0};
  Object.assign(a,q,{x:300,y,face:1,meter:ultCost(1,a)+50,ultCool:0});Object.assign(e,q,{x:300+dx,y:y+dy,z,face:-1});a.el=pvpElementOf(e);a.cds={gale:0,root:0,vac:0,beam:0};G.cineNext=0;G.truck=null;G.wipe=0;
  window.e=e;window.collect={roles:new Set(),audio:new Set(),art:new Set(),hits:[],cine:new Set(),shape:[],pose:new Set()};
 };
 window.run=(n)=>{
  const a=G.players[0],S=collect;
  for(let i=0;i<n;i++){const h=e.hp;step();render();for(const o of G.hk)if(o.by===a&&!S.shape.some(x=>x[0]===o.r))S.shape.push([o.r,o.px||0,o.z||0]);if(h>e.hp)S.hits.push([G.frame,a.atk?.id,a.cast,h-e.hp]);const cue=pvpCinematicView();if(cue)S.cine.add([cue.id,cue.slot,cue.duration].join(':'));}
  return {a:[a.x,a.y,a.z,a.hp,a.barrier,a.meter,a.ultCool],e:[e.x,e.y,e.z,e.hp],phase:a.state,prep:!!CANDIDATE_RALLY.memory(a).prep,high:!!CANDIDATE_RALLY.memory(a).high,reward:CANDIDATE_RALLY.memory(a).reward||0,cds:{...a.cds},...Object.fromEntries(Object.entries(S).map(([k,v])=>[k,[...v]]))};
 };
});
await p.evaluate(()=>seed(true,35));await p.waitForFunction(()=>SPR.lindan?.naturalWidth&&SPRK.lindan[2]?.naturalWidth,{timeout:10000,polling:50});
const out={},init=(...a)=>p.evaluate(v=>seed(...v),a),step=n=>p.evaluate(n=>run(n),n),press=async(k,n,hold=1)=>{await p.keyboard.down(k);await step(hold);await p.keyboard.up(k);return step(n);};


await init(false,100);await press('r',3);
await p.evaluate(()=>fireSmog(e));const counter=await step(55);assert.ok(counter.hits.length===1&&counter.high&&counter.a[3]===500);
out.rPvE=counter;
await init(true,34);
await p.evaluate(()=>{e.devs=['p2'];e.keys='p2';});
await press('r',3);
await p.evaluate(()=>{G.players[0].devs=[];});
await p.keyboard.press('j');
let melee=await step(50);
assert.ok(!melee.high&&melee.hits.length===0&&melee.a[3]<500,JSON.stringify(melee));out.rMelee=melee;
for(const pv of [false,true]){
 const k=pv?'pvp':'solo',o=out[k]={};
 for(const [label,t,dx] of [['early',8,151],['peak',22,131],['late',38,72]]){
   await init(pv,dx);const prep=await press('i',t),v=await press('i',105);
   assert.ok(prep.prep&&prep.a[5]===await p.evaluate(()=>ultCost(1,G.players[0])+50));
   assert.equal(v.hits.length,1,JSON.stringify({k,label,v}));
   o[label]={dmg:v.hits[0][3],shape:v.shape.find(x=>x[0]===7),prep:prep.a[5],cine:v.cine};
 }
 assert.ok(o.peak.dmg>o.late.dmg&&o.late.dmg>o.early.dmg);
 for(const [rank,rr] of [[2,'II'],[3,'III']]){
  if(pv)continue;
  o[rr]={};
  for(const [key,slot,dx] of [['q','gale',91],['e','root',98],['r','vac',100],['f','beam',171]]){
   await init(false,dx);const m=await p.evaluate(([slot,rank])=>{RUN.sk[slot]=rank;return G.players[0].meter;},[slot,rank]);
   const v=await press(key,0);assert.equal(m-v.a[5],key==='f'?50:0);
   if(key==='r'){await step(3);await p.evaluate(()=>fireSmog(e));}
   const y=await step(65);assert.equal(y.hits.length,1);o[rr][key]={cd:v.cds[slot],damage:y.hits[0][3],energy:m-v.a[5]};
  }
 }
}
assert.deepEqual(errors,[]);if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));console.log(JSON.stringify(out));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
