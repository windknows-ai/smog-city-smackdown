'use strict';
// An idle pose must not depend on a stale spell ID. Compare renders before/after
// temporarily clearing that ID only once the actual cast has ended.
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const p=await b.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.608;});
  await p.goto(process.argv[2]||'http://127.0.0.1:53054/');
  await p.waitForFunction(()=>CLASS_ORDER.length===51&&CLASS_ORDER.every(id=>SPR[id]?.naturalWidth),{timeout:12000});
  const rows=[];
  for(const id of await p.evaluate(()=>CLASS_ORDER.slice()))rows.push(...await p.evaluate(id=>{
   const output=[],q=HERO_ACT_POSE[id];

   const signature=p=>{
    const old=ctx.drawImage,list=[];
    ctx.drawImage=function(im,...a){list.push([im?.src?.split('/').at(-1)||'<canvas>',...a.map(n=>+(+n).toFixed(2))]);return old.call(this,im,...a);};
    ctx.save();
    try{drawPlayer(p);return list;}finally{ctx.restore();ctx.drawImage=old;}
   };
   for(const vs of [false,true])for(const slot of ['gale','root','vac','beam']){
    toTitle();startTraining(id,vs);Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,invincible:false,sparring:false});
    const [p]=G.players,e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:320,y,z:0,face:1,meter:230});Object.assign(e,{x:465,y,z:0,hp:1000,maxHp:1000,inv:0});
    p.buf[slot]=5;
    let cast=false,settled=false;
    for(let i=0;i<260;i++){
     step();cast||=p.state==='cast'&&!G.cine;
     if(cast&&p.state==='idle'){settled=true;break;}
    }
    const castId=p.cast,before=settled?signature(p):null;
    let control=null;
    if(settled){p.cast=null;try{control=signature(p);}finally{p.cast=castId;}}
    output.push({id,custom:!!q,vs,slot,cast,settled,castId,changed:JSON.stringify(before)!==JSON.stringify(control),before,control});
   }
   return output;
  },id));
  assert.deepEqual(errors,[]);
  if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(rows,null,2));
  const problems=rows.filter(r=>r.changed);
  console.log(JSON.stringify({heroes:new Set(rows.map(r=>r.id)).size,custom:new Set(rows.filter(r=>r.custom).map(r=>r.id)).size,actualIdle:rows.filter(r=>r.settled).length,suspectCount:problems.length,groups:[...new Set(problems.map(r=>r.id))]}));
  if(process.argv.includes('--strict'))assert.deepEqual(problems,[],'stale cast influenced idle pose; inspect for intentional hold before changing');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
