'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('puppeteer-core');
(async()=>{const b=await P.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(process.argv[2]||'http://127.0.0.1:53984/?newKits=private-eighteen-release');await p.waitForFunction(()=>NW_LUFFY.active&&CLASSES.luffy,{timeout:12000,polling:50});
await p.evaluate(()=>{
 const d=CanvasRenderingContext2D.prototype.drawImage,fx=sfx;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...z){const src=im?.src||'';if(/\/(?:luffy[_\-.]|nw-luffy)/.test(src)&&G.players[0]?.atk)collect.roles.add([G.players[0].atk.id,src.split('/').at(-1)].join(':'));else if(/\/fx\/nw-luffy/.test(src))collect.art.add(src.split('/').at(-1));return d.call(this,im,...z);};
 sfx=(id,...args)=>{window.collect?.audio.add(id);return fx(id,...args)};
 window.seed=(pv,dx,dy=0,z=0)=>{
  toTitle();Math.random=()=>.99;if(pv){startTraining('luffy',true);Object.assign(G.training,{collapsed:true,freeEnergy:false,noCooldown:false,invincible:false});} else{SEL.i=CLASS_ORDER.indexOf('luffy');startSolo();RUN.ult=true;Object.assign(RUN.sk,{gale:1,root:1,vac:1,beam:1});}
  const a=G.players[0],y=(GT+GB)/2,e=pv?G.training.target:spawn('gob',true); if(!pv){G.enemies=[e];e.trainingDummy=true;G.spawns=[]}
  const q={hp:500,maxHp:500,z:0,vz:0,vx:0,vy:0,inv:0,brk:false,stun:0,state:'idle',t:0,barrier:0,pinUntil:0};
  Object.assign(a,q,{x:300,y,face:1,meter:ultCost(1,a)+50,ultCool:0});Object.assign(e,q,{x:300+dx,y:y+dy,z,face:-1});a.el=pvpElementOf(e);a.cds={gale:0,root:0,vac:0,beam:0};G.cineNext=0;G.truck=null;G.wipe=0;
  window.e=e;window.collect={roles:new Set(),audio:new Set(),art:new Set(),hits:[],cine:new Set()};
 };
 window.run=(n)=>{
  const a=G.players[0],S=collect;
  for(let i=0;i<n;i++){const h=e.hp;step();render();if(h>e.hp)S.hits.push([G.frame,a.atk?.id,a.cast,h-e.hp]);const cue=pvpCinematicView();if(cue)S.cine.add([cue.id,cue.slot,cue.duration].join(':'));}
  return {a:[a.x,a.y,a.z,a.hp,a.barrier,a.meter,a.ultCool],e:[e.x,e.y,e.z,e.hp],phase:a.state,cds:{...a.cds},...Object.fromEntries(Object.entries(S).map(([k,v])=>[k,[...v]]))};
 };
});
await p.evaluate(()=>seed(true,35));await p.waitForFunction(()=>SPR.luffy?.naturalWidth&&SPRK.luffy[2]?.naturalWidth,{timeout:10000,polling:50});
const out={},init=(...a)=>p.evaluate(v=>seed(...v),a),step=n=>p.evaluate(n=>run(n),n),press=async(k,n,hold=1)=>{await p.keyboard.down(k);await step(hold);await p.keyboard.up(k);return step(n);};
await p.evaluate(()=>{window.anchorShape=()=>G.hk.find(o=>o.by===G.players[0]&&o.kind==='nw-luffy-rubber'&&o.r===4);});
for(const pv of [false,true]){
  const o=out[pv?'pvp':'solo']={};
  for(const [k,x] of [['q',75],['e',122],['r',30]]){await init(pv,x);o[k]=await press(k,60);assert.ok(o[k].hits.length===1,JSON.stringify(o[k]));}
  await init(pv,98);o.f1=await press('f',69);const shape=await p.evaluate(()=>[anchorShape().px,anchorShape().py]);assert.deepEqual(shape,[61,36]);o.f2=await press('f',55);assert.equal(o.f1.hits.length,0);assert.equal(o.f2.hits.length,1);
  await init(pv,346);o.i1=await press('i',3);o.i2=await press('i',24);o.i3=await press('i',24);o.i4=await press('i',145);assert.equal(o.i4.hits.length,1);assert.equal(o.i1.cine.length,0);assert.equal(o.i3.cine.length,0);
  await init(pv,34);await press('j',9);await press('j',10);o.lights=await press('j',60);assert.ok(o.lights.hits.some(x=>x[1]==='L3'),JSON.stringify(o.lights.hits));
  await init(pv,42);o.tap=await press('k',60);assert.ok(o.tap.hits.length);
  await init(pv,42);o.charge=await press('k',60,37);assert.ok(o.charge.hits.length);
  for(const [row,art] of [['lights','L1:luffy_h.webp'],['lights','L2:luffy_hook.webp'],['lights','L3:luffy_knee.webp'],['tap','H:luffy_heavy.webp'],['charge','HC:luffy_heavy.webp']])
    assert.ok(o[row].roles.includes(art),row+' missing '+art);
  for(const [row,cue] of [['q','lu-reel'],['e','lu-rebound'],['r','lu-inflate'],['f1','lu-anchor'],['f2','lu-stamp'],['i1','lu-form'],['i2','lu-bounce'],['i4','lu-finish']])
    assert.ok(o[row].audio.includes(cue)&&await p.evaluate(k=>Object.hasOwn(HERO_SFX,k),cue),'unrouted '+cue);
}
for(const pv of [false,true])for(const [offset,expect] of [[35,true],[37,false]]){
 await init(pv,98,offset);
 const local=await press('f',60);assert.equal(local.hits.length,0);
 const r=await press('f',55);assert.equal(r.hits.length>0,expect,JSON.stringify({pv,offset,r}));
}
out.upper={};
for(const rank of [2,3]){
 const o=out.upper[rank]={};
 for(const [k,slot,x] of [['q','gale',75],['e','root',122],['r','vac',30],['f','beam',98]]){
  await init(false,x);
  const m=await p.evaluate(({slot,rank})=>{RUN.sk[slot]=rank;return G.players[0].meter;},{slot,rank});
  const v=await press(k,0);assert.equal(m-v.a[5],k==='f'?50:0);
  let w=await step(46);
  if(k==='f')w=await press('f',46);
  assert.equal(w.hits.length,1,JSON.stringify({rank,k,w}));o[k]={cd:v.cds[slot],energy:m-v.a[5],loss:w.hits[0][3]};
 }
}
assert.deepEqual(errors,[]);if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));
console.log(Object.fromEntries(Object.entries(out).filter(([k])=>k!=='upper').map(([m,o])=>[m,{lights:o.lights.roles,tap:o.tap.roles,charge:o.charge.roles,sfx:[...new Set(['q','e','r','f2','i4'].flatMap(i=>o[i].audio))]}])));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
