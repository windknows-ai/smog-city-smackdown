
const {chromium}=require(process.env.APPDATA+'/npm/node_modules/@playwright/cli/node_modules/playwright');
const assert=require('assert/strict'),fs=require('fs');
const url=process.argv[2];
(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
const p=await b.newPage({viewport:{width:1280,height:720}});
const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon')&&!r.url().includes('.map'))errors.push(r.status()+' '+r.url());});
await p.addInitScript(()=>{requestAnimationFrame=()=>0;});
await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort()); await p.goto(url);await p.waitForFunction(()=>SPR.lincoln?.naturalWidth&&LINCOLN_BATTLE.ready(),{},{polling:75});
const cases=[["q-pvp",true,1,"q"],["q-pve",false,1,"q"],["q-team",true,1,"q","team"],["e-pvp",true,1,"e"],["e-pve",false,1,"e"],["e-team",true,1,"e","team"],["r-pvp",true,1,"r"],["r-pve",false,1,"r"],["r-team",true,1,"r","team"],["f-pvp",true,1,"f"],["f-pve",false,1,"f"],["f-team",true,1,"f","team"],["i-pvp",true,1,"i"],["i-pve",false,1,"i"],["i-team",true,1,"i","team"],["q-high",true,1,"q","high"],["e-high",true,1,"e","high"],["f-high",true,1,"f","high"],["e-pve3",false,3,"e"],["e-boss3",false,3,"e","boss"],["e-shield3",false,3,"e","shield"],["f-pve3",false,3,"f"],["f-boss3",false,3,"f","boss"],["f-shield3",false,3,"f","shield"],["r-outside",true,1,"r","outside"],["f-outside",true,1,"f","outside"],["i-outside",true,1,"i","outside"],["j-pvp",true,1,"j"],["k-pvp",true,1,"k"],["r-hazard",true,1,"r","hazard"],["r-cap",true,1,"r","cap"],["r-inv",true,1,"r","inv"],["r-expired",true,1,"r","late"],["f-front",true,1,"f","front"],["f-behind",true,1,"f","behind"],["i-edge",true,1,"i","boundary"],["e-dodge",true,1,"e","dash"]];
const rows={};
for(const [id,pvp,level,key,variation] of cases){
await p.evaluate(({pvp,level,key,variation})=>{
Math.random=()=>.431;toTitle();startTraining('lincoln',pvp);Object.assign(G.training,{level,invincible:false,noCooldown:false,collapsed:true});
const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
Object.assign(a,{x:190,y,z:0,inv:0,face:1,meter:key==='i'?ultCost(1,a):174,hp:60,maxHp:150});
Object.assign(e,{x:variation==='boundary'?830:variation==='outside'?key==='f'?615:850:variation==='behind'?151: key==='j'||key==='k'?226:key==='r'?290:key==='q'?450:key==='f'&&level===3?460:key==='f'?326:361,y,z:0,vx:0,vy:0,inv:0,hp:1000,maxHp:1000,face:-1});
if(variation==='shield'&&pvp)e.barrier=150;
if(variation==='guard')e.guard=999;
if(variation==='dash'){e.state='dash';e.t=1;e.dashDir=-1;}
if(variation==='inv')e.inv=999;
if(variation==='high'){e.z=245;e.state='jump';e.vz=1;}
if(variation==='boss')e.T={...e.T,boss:true};
if(variation==='shield'&&!pvp){Object.assign(e,{shield:999,state:'move'});}
if(variation==='ally'){const teammate={...a,idx:1,uid:5417,x:310,y,hp:45,meter:0,devs:[],inp:{held:{},pressed:{}},buf:{},cds:{},ai:false};G.players.push(teammate);}
if(variation==='team'){const ally=mkPlayer(2,[],'solo',null,'ranger'),foe=mkPlayer(3,[],'solo',null,'greta');placeTrainingFighter(ally);placeTrainingFighter(foe);G.pvp.teams=true;Object.assign(ally,{x:228,y:y+9,z:0,hp:65,maxHp:120,inv:0});Object.assign(foe,{x:360,y:y+8,z:0,hp:950,maxHp:950,inv:0});} window.fixture={a,e,startHp:e.hp};G.frame=9;G.shake=0;
if(G.pvp){G.pvp.time=9999;G.pvp.chaos=false;}
delete CINE_PROFILE.lincoln; // combat clock samples only; separate short-run visuals test exact cine
}, {pvp,level,key,variation});
await p.keyboard.down(key);
const result=await p.evaluate(({key,variation,pvp,level})=>{
const {a,e}=window.fixture;let release,first,stunMax=0,stunFirst,pinMax=0,rootedMax=0,fx=[],seen=new Set(),hp=0,damageFrames=[],as,beats=[],castCost,cd,cues=[],after={};
const targetX=e.x, y=e.y, ally=variation==='team'?G.players[2]:G.players[1]===e?null:G.players[1];
const poses=[],frames=[],paint=[];const real=CanvasRenderingContext2D.prototype.drawImage;
CanvasRenderingContext2D.prototype.drawImage=function(im,...args){const src=im?.src||'';if(src.includes('lincoln'))paint.push(src.split('/').pop());return real.call(this,im,...args)};
try{
for(let i=0;i<430;i++){
 const past=e.hp,b=a.meter,bf=G.frame;
 const c=G.hk.find(o=>o.kind==='chains');if(false&&c){
  if(variation==='move'&&c.t>20)e.x=900;
  if(variation==='late'&&c.t>20)e.x=360;
  if(c.t>=c.life-2&&variation==='inv')e.inv=12;
  if(c.t>=c.life-2&&variation==='guard')e.guard=10;
  if(c.t>=c.life-2&&variation==='shield')e.barrier=99;
  if(c.t>=c.life-2&&variation==='dash'){e.state='dash';e.t=2;}
 }
 step(); if(variation==='dash'&&i<15){e.state='dash';e.t=2;e.vx=e.vy=0;}
 if(key==='r'){
    if(a.honestT>G.frame)after.ward=Math.max(after.ward||0,a.honestT-G.frame);
    if((i===19&&variation!=='outside'&&variation!=='late')||(i===31&&variation==='cap')||(i===151&&variation==='late')){
      const by=variation==='hazard'?null:e;
      if(variation==='inv')e.inv=999;
      const hp=a.hp,before=e.hp,oldStop=G.hitstop;
      if(pvp)hitPvP(a,{by,dmg:20,id:'L1',chip:true},-1);else hurtPlayer(a,20,-1,false,'steel',by);
      after.reacts??=[];after.reacts.push([+(hp-a.hp).toFixed(3),+(before-e.hp).toFixed(3),...G.hk.filter(o=>o.kind==='lincoln-detail'&&[4,5].includes(o.a)).map(o=>[o.a,o.r])]);
    }
  }
  after.speech=Math.max(after.speech||0,(a.speechT||0)-G.frame);after.union=Math.max(after.union||0,(e.unionT||0)-G.frame);after.high=Math.max(after.high||0,e.z);
  if(e.z>2)after.air=Math.max(after.air||0,e.z);if(e.y!==y)after.shift=e.y-y;
 if(i===0){castCost=b-a.meter;cd=a.cds[({q:'gale',e:'root',r:'vac',f:'beam',i:'ult'})[key]]||0;}
 if(!as&&['atk','cast','ult'].includes(a.state))as=a.state;
 if(as&&release===undefined&&a.state!==as)release=G.frame;
 const set=G.hk.filter(o=>o.by===a).map(o=>o.kind);
 for(const k of set)seen.add(k);
 if(e.hp<past){damageFrames.push([G.frame,+(past-e.hp).toFixed(3)]);
  if(!first){first=G.frame;stunFirst=e.stun;}
 }
 stunMax=Math.max(stunMax,e.stun||0);
 pinMax=Math.max(pinMax,(e.pinUntil||0)-G.frame);rootedMax=Math.max(rootedMax,e.rooted||0);
 if(a.state==='atk'&&a.t===a.atk?.a0&&key.match(/^[jk]$/)){paint.length=0;render();frames.push({attack:a.atk.id,paint:[...paint]});}
 if(['q','e','r','f','i'].includes(key)){const po=(a.state==='cast'?a.cast:a.state==='ult'?'ult':null);if(po!=null&&!poses.includes(po))poses.push(po);}
 if(G.hk.some(o=>o.kind==='jupiter'&&o.t%40===39&&o.by===a)&&(!beats.length||beats.at(-1)!==G.frame))beats.push(G.frame);
 if(i===0)for(const d of a.devs.filter(d=>DEV[d]))for(const k of ['light','heavy','gale','root','vac','beam','ult'])devRelease(DEV[d],k);
 e.x=targetX;if(variation==='high'){e.z=245;e.vz=1;}
 e.y=y;e.vx=e.vy=0;
}
}finally{CanvasRenderingContext2D.prototype.drawImage=real;}
return {state:as,damageFrames,first,release,stunFirst,stunMax,pinMax,rootedMax,fx:[...seen],healing:a.hp-60,ally:ally?.hp,castCost,cd,poses,frames,beats,...after};
},{key,variation,pvp,level});
await p.keyboard.up(key);
rows[id]=result;
}
console.log(JSON.stringify({rows,errors},null,2));
assert.deepEqual(errors,[]);
if(process.env.ASSERT_LN){
 for(const z of ['q','e','r','f','i'])assert.ok(rows[z+'-pvp'].state,z);
 assert.ok(rows['q-pvp'].damageFrames.length&&rows['f-pvp'].damageFrames.length&&rows['i-pvp'].damageFrames.length);
 assert.equal(rows['e-pvp'].pinMax,90);assert.equal(rows['e-pve3'].pinMax,90);assert.equal(rows['e-boss3'].pinMax,18);assert.equal(rows['e-high'].pinMax,0);
 assert.equal(rows['f-pve3'].pinMax,90);assert.ok(rows['f-pve3'].air>0);assert.equal(rows['f-boss3'].pinMax,0);
 assert.equal(rows['q-high'].damageFrames.length,0);assert.equal(rows['f-high'].damageFrames.length,0);
 for(const id of ['f-outside','f-behind','i-outside'])assert.equal(rows[id].damageFrames.length,0,id);
 assert.ok(rows['f-front'].damageFrames.length&&rows['i-edge'].damageFrames.length);
 assert.equal(rows['r-pvp'].ward,120);assert.ok(rows['r-pvp'].reacts[0][0]===0&&rows['r-pvp'].reacts[0][1]>0);
 assert.equal(rows['r-hazard'].reacts[0][0],0);assert.equal(rows['r-hazard'].reacts[0][1],0);
 assert.equal(rows['r-cap'].reacts[1][1],0);assert.equal(rows['r-inv'].reacts[0][1],0);assert.ok(rows['r-expired'].reacts[0][0]>0);
 for(const z of ['q','e','r','f','i'])assert.equal(rows[z+'-team'].ally,65,z);
 assert.ok(rows['j-pvp'].frames.some(q=>q.paint.includes('lincoln-axe.webp')));
 assert.ok(rows['k-pvp'].frames.some(q=>q.paint.includes('lincoln-axe.webp')));
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
