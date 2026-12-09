'use strict';
// Each case casts through the engine and applies a normal combat hit. A cast
// that is legally protected is not counted as a hit/down visual observation.
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await b.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>{
   requestAnimationFrame=()=>0;
   // The combo-ultimate generator needs varied successive draws.
   let seed=7283;
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  });
  await page.goto(process.argv[2]||'http://127.0.0.1:53054/');
  await page.waitForFunction(()=>CLASS_ORDER.length===51&&CLASS_ORDER.every(id=>SPR[id]?.naturalWidth),{timeout:12000});
  const rows=[];
  for(const id of await page.evaluate(()=>CLASS_ORDER.slice())){
   rows.push(...await page.evaluate(id=>{
    function signature(p){
     const original=ctx.drawImage,images=[];
     ctx.drawImage=function(im,...args){
      images.push([im?.src?.split('/').at(-1)||'<canvas>',...args.map(n=>+(+n).toFixed(2))]);
      return original.call(this,im,...args);
     };
     ctx.save();
     try{drawPlayer(p);return images;}finally{ctx.restore();ctx.drawImage=original;}
    }
    const out=[];
    for(const vs of [false,true])for(const slot of ['gale','root','vac','beam','ult'])for(const hit of ['hurt','down','ko']){
     toTitle();startTraining(id,vs);
     Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,invincible:false,sparring:false});
     const [p]=G.players,e=G.training.target,y=(GT+GB)/2;
     Object.assign(p,{x:320,y,z:0,face:1,meter:slot==='ult'?ultCost(1,p):180,inv:0,hp:150,maxHp:150});
     Object.assign(e,{x:465,y,z:0,hp:1000,maxHp:1000,inv:0});
     p.buf[slot]=5;
     for(let i=0;i<170;i++){step();if(['cast','ult'].includes(p.state)&&!G.cine)break;}
     const active=p.state,activeCast=p.cast,started=['cast','ult'].includes(active)&&!G.cine;
     if(started){
      if(hit==='ko')p.hp=1;
      if(vs)hitPvP(p,{by:e,dmg:8,id:'H',knockdown:hit==='down',el:'none'},-1);
      else hurtPlayer(p,8,-1,hit==='down','none',null);
     }
     const state=p.state,cast=p.cast,rendered=['hurt','down'].includes(state);
     let before=null,control=null;
     if(rendered){
      before=signature(p);
      p.cast=null;
      try{control=signature(p);}finally{p.cast=cast;}
     }
     out.push({id,vs,slot,hit,active,activeCast,started,state,hp:p.hp,cast,rendered,
      changed:JSON.stringify(before)!==JSON.stringify(control),before,control});
    }
    return out;
   },id));
  }
  assert.deepEqual(errors,[]);
  const failedStart=rows.filter(r=>!r.started),checked=rows.filter(r=>r.rendered),suspect=checked.filter(r=>r.changed);
  if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(rows,null,2));
  console.log(JSON.stringify({cases:rows.length,checked:checked.length,nonInterruptions:rows.length-checked.length,failedStart:failedStart.length,suspect}));
  assert.equal(rows.length,1530);
  assert.equal(failedStart.length,0,'Every case must enter a real cast');
  assert.ok(checked.length>=1182,'Lost previously demonstrated hurt/down coverage');
  assert.deepEqual(suspect,[],'An interrupted body pose still depends on the old cast ID');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
