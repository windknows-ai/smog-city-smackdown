/* The Last Supper commitment: snapshots, old 15 deadlines, whiff/no substitution, original PvP cap. */
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:8765/index.html';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
  await p.goto(url,{waitUntil:'load'});
  const r=await p.evaluate(()=>{
   function setup(pvp){
    toTitle();startTraining('davinci',pvp);G.truck=null;
    const [a,t]=G.players,e=pvp?t:G.training.target,y=(GT+GB)/2;
    Object.assign(a,{x:300,y,z:0,face:1,state:'idle',hp:650,inv:0,meter:320});
    Object.assign(e,{x:434,y,z:0,face:-1,hp:5000,maxHp:5000,inv:0,state:pvp?'idle':'move'});
    ME=a;return [a,e];
   }
   let [a,e]=setup(false);
   HULT.davinci.tick(a,1,true);
   const hits=[],warnings=[];let seen=new Set();
   for(let t=1;t<=134;t++){
    G.frame=t;const before=e.hp;hkTick();
    if(e.hp<before)hits.push(t);
    for(const w of G.hk.filter(o=>o.kind==='supper'&&o.b===2)){
     if(seen.has(w))continue;seen.add(w);const q=unpackSkillFx(packSkillFx(w));
     warnings.push([t,w.x,w.y,w.r,q.kind,q.b,q.r,q.x,q.y]);
    }
   }
   [a,e]=setup(false);
   HULT.davinci.tick(a,1,true);
   let mark=null,other=null,unchanged=false;
   for(let t=1;t<=20;t++){
    G.frame=t;
    if(t===3){other=mkEnemy('gob',1);Object.assign(other,{x:e.x,y:e.y,z:0,hp:5000,maxHp:5000,state:'move'});G.enemies.push(other);e.y+=50;}
    hkTick();
    if(t===2)mark=G.hk.find(o=>o.kind==='supper'&&o.b===2&&o.r===0);
    if(mark&&t===10)unchanged=mark.x===434&&mark.y!==e.y&&!mark.dead;
   }
   const whiff=G.hk.find(o=>o.kind==='supper'&&o.b===3&&o.r===0);
   const escape={targetHp:e.hp,substituteHp:other.hp,unchanged,whiff:!!whiff};
   [a,e]=setup(true);
   srcRun(mkSrc(a,'ult'),()=>HULT.davinci.tick(a,1,true));
   for(let t=1;t<=134;t++){G.frame=t;G.hitstop=0;e.inv=0;e.state='idle';hkTick();}
   return {hits,warnings,escape,cap:pvpMaxCastDamage('davinci','ult'),spent:5000-e.hp};
  });
  const beats=Array.from({length:15},(_,i)=>20+i*8);
  assert.deepEqual(r.hits,beats);
  assert.deepEqual(r.warnings.map(q=>q[0]),beats.map(t=>t-18));
  for(const [time,x,y,idx,kind,b,seat,px,py] of r.warnings){
   assert(time<133&&x===px&&Math.abs(y-py)<.051&&idx===seat&&kind==='supper'&&b===2);
  }
  assert.deepEqual(r.escape,{targetHp:5000,substituteHp:5000,unchanged:true,whiff:true});
  assert(Math.abs(r.cap-r.spent)<.0001,'normal PvP stationary target not capped at previous value '+JSON.stringify(r));
  console.log('PASS 15 old native hit frames and 18-tick fixed warnings, moves miss without substitute; exact PvP cap '+r.cap);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
