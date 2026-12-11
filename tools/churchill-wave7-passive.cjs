
const assert=require('assert/strict'),{chromium}=require(process.env.APPDATA+'/npm/node_modules/@playwright/cli/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const p=await b.newPage();await p.addInitScript(()=>{requestAnimationFrame=()=>0;});
 await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await p.goto(process.argv[2]);
 const result={};
 for(const which of ['plain','I-morale','R-rank3','E-cross','E-down']){
 await p.evaluate(which=>{
  Math.random=()=>.431;toTitle();const pvp=which!=='R-rank3';startTraining('churchill',pvp);
  const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2,ex=which.startsWith('E-')?610:353;
  Object.assign(G.training,{level:pvp?1:3,collapsed:true,invincible:false,sparring:false});
  Object.assign(a,{x:315,y,z:0,face:1,meter:180,hp:45,maxHp:100,ultCool:0,state:'idle',inv:0});
  Object.assign(e,{x:ex,y,z:0,hp:1000,maxHp:1000,face:-1,inv:0,state:e.isP?'idle':'move'});G.props=[];G.truck=null;delete CINE_PROFILE.churchill;
  window.fixture={a,e,ex,y};
 },which);
 if(which==='E-down')await p.keyboard.down('ArrowDown');
 const skill={'I-morale':'i','R-rank3':'r','E-cross':'e','E-down':'e'}[which];
 if(skill)await p.keyboard.down(skill);
 const row=await p.evaluate(which=>{
  const {a,e,ex,y}=window.fixture;const base=e.hp,segs=new Map();
  for(let i=0;i<114;i++){
   step();e.x=ex;e.y=y;e.vx=e.vy=0;
   for(const o of G.hk.filter(o=>o.by===a&&o.kind==='vblade'))segs.set(o.b,[o.b,o.px,o.vy,o.y,o.x]);
  }
  return {damage:base-e.hp,state:a.state,boost:a.fhT>G.frame?sigOf(a).dmg(a):null,r:a.nsT>G.frame?sigOf(a).dmg(a):null,segs:[...segs.values()]};
 },which);
 if(skill)await p.keyboard.up(skill);if(which==='E-down')await p.keyboard.up('ArrowDown');
 if(!which.startsWith('E-')){
  await p.keyboard.down('j');
  row.j=await p.evaluate(()=>{
    const {e,ex,y}=window.fixture;const base=e.hp;let damage=0;
    for(let f=0;f<38;f++){step();if(f===0)devRelease(DEV.solo,'light');if(!damage&&e.hp<base)damage=base-e.hp;e.x=ex;e.y=y;e.vx=e.vy=0;}
    return damage;
  });
  await p.keyboard.up('j');
 }
 result[which]=row;
 }
 result.passive=await p.evaluate(()=>{
  function init(pvp){
   toTitle(); startTraining('churchill',pvp);const a=ME=G.players[0],e=G.training.target;
   Object.assign(G.training,{invincible:false,sparring:false});
   Object.assign(a,{hp:2,maxHp:100,armorK:1,x:400,y:(GT+GB)/2,z:0,inv:0,state:'idle',nsT:0,furyT:0,bulldog:-1});
   Object.assign(e,{x:450,y:a.y,hp:500,maxHp:500});
   return [a,e];
  }
  const [a,e]=init(false), expected=[100,50,20,1].map(h=>{a.hp=h;return [h,sigHurt(a,100)];});
  const lethal=()=>{Object.assign(a,{hp:2,inv:0,nsT:0,state:'idle'});hurtPlayer(a,600,1,false,'steel',e);return {hp:a.hp,id:a.bulldog,boost:(a.furyT||0)-G.frame};};
  const first=lethal(),same=lethal();G.wave++;
  const next=lethal();
  const [b,c]=init(true);hitPvP(b,{by:c,dmg:600,id:'L1',chip:true},-1);
  return {expected,first,same,next,pvp:b.hp};
 });
 console.log(JSON.stringify(result,null,2));
 assert.ok(Math.abs(result['I-morale'].j/result.plain.j-1.3)<.001);
 assert.equal(result['R-rank3'].r,1.3);assert.ok(result['R-rank3'].j>0);
 assert.ok(result['E-cross'].damage>0&&result['E-cross'].segs.every(q=>q[1]!==0));assert.equal(result['E-down'].damage,0);assert.ok(result['E-down'].segs.every(q=>q[1]===0&&q[2]===0));
 const s=result.passive;
 assert.deepEqual(s.expected.map(q=>Math.round(q[1])),[100,80,68,60]);
 assert.equal(s.first.hp,1);assert.equal(s.first.boost,300);assert.equal(s.same.hp,0);assert.equal(s.next.hp,1);assert.notEqual(s.next.id,s.first.id);assert.equal(s.pvp,0);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
