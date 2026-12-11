
const {chromium}=require(process.env.APPDATA+'/npm/node_modules/@playwright/cli/node_modules/playwright'),assert=require('assert/strict');
(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
const p=await b.newPage();
await p.addInitScript(()=>{requestAnimationFrame=()=>0;});
await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
await p.goto(process.argv[2]);
const result={};
async function trial(role,phase,dx,play){
 await p.evaluate(({role,phase,dx})=>{
  Math.random=()=>.431;toTitle();startTraining(role,phase==='speech'||phase==='neutral');
  const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
  Object.assign(G.training,{level:1,collapsed:true,invincible:false,sparring:false});
  Object.assign(a,{x:400,y,z:0,face:1,meter:180,hp:60,maxHp:150,ultCool:0,state:'idle',inv:0});
  Object.assign(e,{x:400+dx,y,z:0,hp:1000,maxHp:1000,face:-1,inv:0,state:e.isP?'idle':'move'});
  if(phase==='shield')e.shield=100;
  if(phase==='union'){const r=mkEnemy('gob',1);Object.assign(r,{x:550,y:y+22,z:0,hp:1000,maxHp:1000,cd:999,state:'move',face:-1});G.enemies.push(r);window.recipient=r;}
  G.truck=null;G.props=[];delete CINE_PROFILE[role];window.p0={a,e,ox:e.x,oy:e.y};
 },{role,phase,dx});
 if(play){await p.keyboard.down(play);await p.evaluate(()=>{const {e,ox,oy}=window.p0;for(let f=0;f<175;f++){step();e.x=ox;e.y=oy;e.vx=0;e.vy=0;e.vz=0;if(window.recipient&&G.enemies.includes(window.recipient)){Object.assign(window.recipient,{x:550,y:oy+22,vx:0,vy:0,vz:0});}}});await p.keyboard.up(play);}
 await p.keyboard.down('j');
 const r=await p.evaluate((phase)=>{
 const {a,e,ox,oy}=window.p0;const begin=G.frame,r0=a.state;const base=e.hp,shield=e.shield,other=window.recipient,otherHp=other?.hp;
 let hits,stitches=0; const oldFx=new Set(G.hk);
 for(let f=0;f<38;f++){step();if(!f)devRelease(DEV.solo,'light'); if(!hits&&e.hp<base)hits=base-e.hp;
  if(phase==='union')stitches=Math.max(stitches,G.hk.filter(o=>o.by===a&&o.kind==='lincoln-detail'&&o.a===7&&!oldFx.has(o)).length);
  e.x=ox;e.y=oy;e.vx=e.vy=0;}
 return {begin,r0,hits,shield:shield-e.shield,reach:sigOf(a).reachK||1,other:phase==='union'?otherHp-other?.hp:0,stitches,speech:Math.max(0,(a.speechT||0)-G.frame)};
 },phase);
 await p.keyboard.up('j');return r;
}
result.lincoln=await trial('lincoln','neutral',35);result.lincolnSpeech=await trial('lincoln','speech',35,'e');result.curie=await trial('curie','neutral',35);
result.lincolnShield=await trial('lincoln','shield',35);result.curieShield=await trial('curie','shield',35);
result.union=await trial('lincoln','union',35,'i');
result.range={};
for(const id of ['lincoln','curie']){let far=0;for(let x=36;x<116;x+=4){const t=await trial(id,'neutral',x);if(t.hits)far=x;}result.range[id]=far;}
console.log(JSON.stringify(result,null,2));
assert.ok(Math.abs(result.lincolnSpeech.hits/result.lincoln.hits-1.2)<.001);
assert.ok(result.lincolnShield.shield>0&&Math.abs(result.lincolnShield.shield/result.curieShield.shield-2)<.001);
assert.ok(result.range.lincoln>result.range.curie&&result.lincoln.reach===1.15);
assert.ok(result.union.hits>0&&result.union.other>0&&result.union.stitches===1,result.union);
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
