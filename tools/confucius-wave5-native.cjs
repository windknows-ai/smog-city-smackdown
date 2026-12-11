
const {chromium}=require(process.env.APPDATA+'/npm/node_modules/@playwright/cli/node_modules/playwright');
const assert=require('assert/strict'),fs=require('fs');
const url=process.argv[2];
(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
const p=await b.newPage({viewport:{width:1280,height:720}});
const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon')&&!r.url().includes('.map'))errors.push(r.status()+' '+r.url());});
await p.addInitScript(()=>{requestAnimationFrame=()=>0;});
await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort()); await p.goto(url);await p.waitForFunction(()=>SPR.confucius?.naturalWidth&&fxOk('confucius-poses'),{},{polling:75});
const cases=[["q-pvp",true,1,"q"],["e-pvp",true,1,"e"],["r-pvp",true,1,"r"],["f-pvp",true,1,"f"],["i-pvp",true,1,"i"],["j-pvp",true,1,"j"],["k-pvp",true,1,"k"],["q-pve",false,3,"q"],["q-team",true,1,"q","team"],["e-pve",false,3,"e"],["e-team",true,1,"e","team"],["r-pve",false,3,"r"],["r-team",true,1,"r","team"],["f-pve",false,3,"f"],["f-team",true,1,"f","team"],["i-pve",false,3,"i"],["i-team",true,1,"i","team"],["q-boss",false,3,"q","boss"],["e-boss",false,3,"e","boss"],["f-boss",false,3,"f","boss"],["i-boss",false,3,"i","boss"],["q-shield",false,3,"q","shield"],["e-shield",false,3,"e","shield"],["r-ally",false,3,"r","ally"],["q-guard",true,1,"q","guard"],["q-barrier",true,1,"q","shield"],["f-out",true,1,"f","outside"],["f-inv",true,1,"f","inv"],["f-dodge",true,1,"f","dash"]];
const rows={};
for(const [id,pvp,level,key,variation] of cases){
await p.evaluate(({pvp,level,key,variation})=>{
Math.random=()=>.431;toTitle();startTraining('confucius',pvp);Object.assign(G.training,{level,invincible:false,noCooldown:false,collapsed:true});
const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
Object.assign(a,{x:190,y,z:0,inv:0,face:1,meter:key==='i'?ultCost(1,a):174,hp:60,maxHp:150});
Object.assign(e,{x:variation==='outside'?415:key==='j'||key==='k'?230:key==='r'?290:key==='q'?284:361,y,z:0,vx:0,vy:0,inv:0,hp:1000,maxHp:1000,face:-1});
if(variation==='shield'&&pvp)e.barrier=150;
if(variation==='guard')e.guard=999;
if(variation==='dash'){e.state='dash';e.t=1;e.dashDir=-1;}
if(variation==='inv')e.inv=999;
if(variation==='boss')e.T={...e.T,boss:true};
if(variation==='shield'&&!pvp){Object.assign(e,{shield:999,state:'move'});}
if(variation==='ally'){const teammate={...a,idx:1,uid:5417,x:310,y,hp:45,meter:0,devs:[],inp:{held:{},pressed:{}},buf:{},cds:{},ai:false};G.players.push(teammate);}
if(variation==='team'){const ally=mkPlayer(2,[],'solo',null,'ranger'),foe=mkPlayer(3,[],'solo',null,'greta');placeTrainingFighter(ally);placeTrainingFighter(foe);G.pvp.teams=true;Object.assign(ally,{x:228,y:y+9,z:0,hp:65,maxHp:120,inv:0});Object.assign(foe,{x:360,y:y+8,z:0,hp:950,maxHp:950,inv:0});} window.fixture={a,e};G.frame=9;G.shake=0;
if(G.pvp){G.pvp.time=9999;G.pvp.chaos=false;}
delete CINE_PROFILE.confucius; // combat clock samples only; separate short-run visuals test exact cine
}, {pvp,level,key,variation});
await p.keyboard.down(key);
const result=await p.evaluate(({key,variation,pvp,level})=>{
const {a,e}=window.fixture;let release,first,stunMax=0,stunFirst,pinMax=0,rootedMax=0,fx=[],seen=new Set(),hp=0,damageFrames=[],as,beats=[],castCost,cd,cues=[],after={};
const targetX=e.x, y=e.y, ally=variation==='team'?G.players[2]:G.players[1]===e?null:G.players[1];
const poses=[],frames=[],paint=[];const real=CanvasRenderingContext2D.prototype.drawImage;
CanvasRenderingContext2D.prototype.drawImage=function(im,...args){const src=im?.src||'';if(src.includes('confucius'))paint.push(src.split('/').pop());return real.call(this,im,...args)};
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
 if(a.renT>G.frame){after.ward=Math.max(after.ward||0,a.renT-G.frame);after.reduced=sigHurt(a,100);after.barrier=a.barrier||0;} after.stuT=Math.max(after.stuT||0,(e.stuT||0)-G.frame);after.hard=Math.max(after.hard||0,(e.hardStun||0)-G.frame);after.reserved=Math.max(after.reserved||0,(e.pvpSkillStunUntil||0)-G.frame);if(e.z>2)after.air=Math.max(after.air||0,e.z);if(e.y!==y)after.shift=e.y-y;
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
 if(['q','e','r','f','i'].includes(key)){const po=confBodyCue(a)?.[0];if(po!=null&&!poses.includes(po))poses.push(po);}
 if(G.hk.some(o=>o.kind==='jupiter'&&o.t%40===39&&o.by===a)&&(!beats.length||beats.at(-1)!==G.frame))beats.push(G.frame);
 if(i===0)for(const d of a.devs.filter(d=>DEV[d]))for(const k of ['light','heavy','gale','root','vac','beam','ult'])devRelease(DEV[d],k);
 if(variation!=='move'&&variation!=='late')e.x=targetX;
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
if (process.env.ASSERT_CF) {
 for(const slot of ['q','e','r','f','i'])assert.ok(rows[slot+'-pvp'].state,slot);
 for(const id of ['q-pvp','e-pvp','i-pvp','q-pve','e-pve'])assert.ok(rows[id].damageFrames.length,id);
 assert.equal(rows['q-pve'].stunFirst,90);assert.equal(rows['e-pve'].pinMax,90);assert.ok(rows['e-pve'].air>0);
 assert.equal(rows['q-boss'].pinMax,0);assert.ok(rows['q-boss'].stunMax<90);assert.equal(rows['e-boss'].pinMax,0);
 for(const id of ['q-shield','e-shield','q-barrier']){assert.equal(rows[id].damageFrames.length,0,id);assert.equal(rows[id].pinMax,0,id);assert.ok(!rows[id].shift,id);}
 assert.ok(rows['q-guard'].damageFrames.length); assert.ok(!rows['q-guard'].shift);
 assert.equal(rows['f-pvp'].hard,90);assert.equal(rows['f-pvp'].reserved,90);assert.equal(rows['f-pvp'].stuT,240);
 assert.equal(rows['f-dodge'].hard,90);assert.ok(!rows['f-out'].stuT&&!rows['f-inv'].stuT);
 assert.ok(rows['f-pve'].stunMax>=240);assert.ok(rows['f-boss'].stunMax<90);
 assert.ok(rows['i-pvp'].hard>=150);assert.ok(rows['i-pve'].stunMax>=300);assert.equal(rows['i-boss'].stunMax,90);
 for(const id of ['r-pvp','r-pve','r-ally']){assert.equal(rows[id].ward,180);assert.equal(rows[id].reduced,60);assert.equal(rows[id].barrier,0);assert.ok(rows[id].healing>0);}
 assert.ok(rows['r-ally'].ally>45);
 for(const k of ['q','e','r','f','i']){const r=rows[k+'-team'];assert.equal(r.ally,65,k);assert.ok(k==='r'?r.healing>0:k==='f'?r.hard===90:r.damageFrames.length>0,k);}
 assert.ok(rows['j-pvp'].frames.some(r=>r.paint.includes('confucius-tablet.webp')));assert.ok(rows['k-pvp'].frames.some(r=>r.paint.includes('confucius-slip.webp')));
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

