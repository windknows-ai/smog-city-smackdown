'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('puppeteer-core');
(async()=>{const b=await P.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(process.argv[2]||'http://127.0.0.1:53993/?newKits=private-eighteen-release');await p.waitForFunction(()=>CANDIDATE_RALLY.active&&CLASSES.lindan,{timeout:12000,polling:50});
await p.evaluate(()=>{
 const d=CanvasRenderingContext2D.prototype.drawImage,fx=sfx;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...z){const src=im?.src||'';if(/\/spr\/lindan[_\-.]/.test(src)&&this.globalAlpha>.03&&this.globalCompositeOperation!=='lighter')window.paintThis++;if(/\/(?:lindan[_\-.]|nw-rally-lin)/.test(src)&&G.players[0]?.atk)collect.roles.add([G.players[0].atk.id,src.split('/').at(-1)].join(':'));else if(/\/fx\/nw-rally-lin/.test(src))collect.art.add(src.split('/').at(-1));else if(/\/spr\/lindan[_\-.]/.test(src))collect.pose.add(src.split('/').at(-1));return d.call(this,im,...z);};
 sfx=(id,...args)=>{window.collect?.audio.add(id);return fx(id,...args)};
 window.seed=(pv,dx,dy=0,z=0)=>{
  toTitle();Math.random=()=>.99;if(pv){startTraining('lindan',true);Object.assign(G.training,{collapsed:true,freeEnergy:false,noCooldown:false,invincible:false});} else{SEL.i=CLASS_ORDER.indexOf('lindan');startSolo();RUN.ult=true;Object.assign(RUN.sk,{gale:1,root:1,vac:1,beam:1});}
  const a=G.players[0],y=(GT+GB)/2,e=pv?G.training.target:spawn('gob',true); if(!pv){G.enemies=[e];e.trainingDummy=true;G.spawns=[]}
  const q={hp:500,maxHp:500,z:0,vz:0,vx:0,vy:0,inv:0,brk:false,stun:0,state:'idle',t:0,barrier:0,pinUntil:0};
  Object.assign(a,q,{x:300,y,face:1,meter:ultCost(1,a)+50,ultCool:0});Object.assign(e,q,{x:300+dx,y:y+dy,z,face:-1});a.el=pvpElementOf(e);a.cds={gale:0,root:0,vac:0,beam:0};G.cineNext=0;G.truck=null;G.wipe=0;
  window.e=e;window.collect={roles:new Set(),audio:new Set(),art:new Set(),hits:[],cine:new Set(),shape:[],pose:new Set(),draws:[]};
 };
 window.run=(n)=>{
  const a=G.players[0],S=collect;
  for(let i=0;i<n;i++){const h=e.hp;step();window.paintThis=0;render();S.draws.push(window.paintThis);for(const o of G.hk)if(o.by===a&&!S.shape.some(x=>x[0]===o.r))S.shape.push([o.r,o.px||0,o.z||0]);if(h>e.hp)S.hits.push([G.frame,a.atk?.id,a.cast,h-e.hp]);const cue=pvpCinematicView();if(cue)S.cine.add([cue.id,cue.slot,cue.duration].join(':'));}
  return {a:[a.x,a.y,a.z,a.hp,a.barrier,a.meter,a.ultCool],e:[e.x,e.y,e.z,e.hp],phase:a.state,prep:!!CANDIDATE_RALLY.memory(a).prep,high:!!CANDIDATE_RALLY.memory(a).high,reward:CANDIDATE_RALLY.memory(a).reward||0,cds:{...a.cds},...Object.fromEntries(Object.entries(S).map(([k,v])=>[k,[...v]]))};
 };
});
await p.evaluate(()=>seed(true,35));await p.waitForFunction(()=>SPR.lindan?.naturalWidth&&SPRK.lindan[2]?.naturalWidth,{timeout:10000,polling:50});
const out={},init=(...a)=>p.evaluate(v=>seed(...v),a),step=n=>p.evaluate(n=>run(n),n),press=async(k,n,hold=1)=>{await p.keyboard.down(k);await step(hold);await p.keyboard.up(k);return step(n);};

const launch=()=>p.evaluate(()=>{const a=G.players[0];G.proj.push({kind:'smog',owner:G.pvp?'player':'enemy',by:e,x:a.x+48,y:a.y,z:34,vx:-1.7,vy:0,life:25,dmg:3});});
const wants={solo:{q:[0,59,37],e:[1,48,34],r:[1,58,35]},pvp:{q:[0,59,37],e:[1,58,42],r:[1,58,35]}};
for(const pv of [false,true]){
 const m=pv?'pvp':'solo',o=out[m]={};
 for(const [k,x] of [['q',91],['e',100],['f',171]]){
  await init(pv,x);o[k]=await press(k,90);assert.ok(o[k].hits.length===1,JSON.stringify(o[k]));
 }
 await init(pv,100);o.r0=await press('r',42);assert.equal(o.r0.hits.length,0);
 await init(pv,100);await press('r',3);await launch();o.r=await step(55);assert.ok(o.r.hits.length===1&&o.r.high,JSON.stringify(o.r));
 await init(pv,131);o.i1=await press('i',22);assert.ok(o.i1.prep&&o.i1.hits.length===0&&o.i1.cine.length===0);o.i2=await press('i',120);assert.equal(o.i2.hits.length,1);
 await init(pv,37);await press('j',9);await press('j',10);o.lights=await press('j',60);assert.ok(o.lights.hits.some(x=>x[1]==='L3'),JSON.stringify(o.lights.hits));
 await init(pv,43);o.tap=await press('k',60);assert.ok(o.tap.hits.length);
 await init(pv,43);o.charge=await press('k',60,37);assert.ok(o.charge.hits.length);
 await init(pv,103);await press('e',45);o.eq=await press('q',62);assert.ok(o.eq.reward>0&&o.eq.hits.length===2);
 for(const [slot,shape] of Object.entries(wants[m]))assert.ok(o[slot].shape.some(r=>JSON.stringify(r)===JSON.stringify(shape)),JSON.stringify({m,slot,shape:o[slot].shape}));
 for(const [row,art] of [['lights','L1:lindan_drive.webp'],['lights','L2:lindan_sweep.webp'],['lights','L3:lindan_q.webp'],['tap','H:lindan_heavy.webp'],['charge','HC:lindan_heavy.webp']])
   assert.ok(o[row].roles.includes(art),JSON.stringify({m,row,want:art,seen:o[row].roles}));
 for(const [slot,cue] of [['q','lin-drive-contact'],['e','lin-net-tap'],['r','lin-block-contact'],['f','lin-smash-contact'],['i2','lin-decide-contact'],['eq','lin-high-contact']])
   assert.ok(o[slot].audio.includes(cue)&&await p.evaluate(k=>Object.hasOwn(HERO_SFX,k),cue),m+' missing '+cue);
 assert.ok(!o.r0.audio.includes('lin-block-contact'));for(const k of ['q','e','r','f','i2','lights','tap','charge'])assert.equal(Math.max(...o[k].draws),1,m+' duplicate/missing body '+k);
}
for(const pv of [false,true]){
 for(const k of ['q','e','f']){
   const [d,b]=k==='q'?[91,37]:k==='e'?[100,pv?42:34]:[171,32];
   for(const [depth,hit] of [[b-2,true],[b+2,false]]){
     await init(pv,k==='e'?(pv?108:98):d,depth);const v=await press(k,80);
     assert.equal(v.hits.length>0,hit,JSON.stringify({pv,k,depth,v}));
   }
 }
}
assert.deepEqual(errors,[]);if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));
console.log(Object.fromEntries(Object.entries(out).map(([m,o])=>[m,{lights:o.lights.roles,tap:o.tap.roles,charge:o.charge.roles,shapes:['q','e','r','f','i2'].map(k=>o[k].shape),sfx:[...new Set(['q','e','r','f','i2'].flatMap(i=>o[i].audio))]}])));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
