'use strict';
const assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
  await page.goto(process.argv[2]||'http://127.0.0.1:53831/',{waitUntil:'load'});
  const rows=await page.evaluate(()=>{
   const results=[];
   for(const pvp of [false,true]) for(const [key,z,lv] of [['gale',0,1],['gale',0,3],['root',0,1],['root',90,1],['root',155,1],['beam',0,1],['beam',155,1]]){
    const seed=Math.random; Math.random=()=>.417;
    CINE_PROFILE.brucelee=undefined;toTitle();startTraining('brucelee',pvp);
    Object.assign(G.training,{invincible:false,freeEnergy:false,noCooldown:false,level:lv,collapsed:true});
    const [p]=G.players,e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:435,y,z:0,face:1,inv:0,meter:150,state:'idle',vx:0,vy:0,vz:0});
    Object.assign(e,{x:550,y,z,face:-1,inv:0,hp:900,maxHp:900,trainingDummy:true,vx:0,vy:0,vz:0,state:pvp?'idle':'move'});
    const out={pvp,lv,key,z,strikes:[],states:[]};ME=p;G.slow=0;p.buf[key]=4;
    try{
     for(let i=0;i<210;i++){
      if(z)Object.assign(e,{z,vz:0}); if(key==='beam')Object.assign(e,{x:539,y});
      const hp=e.hp,f=G.frame;G.mols=[];G.props=[];step();if(!i)p.buf[key]=0;
      if(e.hp<hp)out.strikes.push({f:G.frame,hp:e.hp,state:e.state,stun:e.stun||0,z:e.z});
      if(key==='gale' && out.strikes.length && G.frame!==f)out.states.push([G.frame-out.strikes[0].f,e.state]);
     }
    }finally{Math.random=seed;}
    out.resume=out.states.find(([delta,st])=>delta>0&&['move','idle','walk','windup'].includes(st))?.[0];
    delete out.states;results.push(out);
   }
   return results;
  });
  console.log(JSON.stringify(rows));
  assert.deepEqual(errors,[]);
  const get=(pvp,key,lv,z)=>rows.find(t=>t.pvp===pvp&&t.key===key&&t.lv===lv&&t.z===z);
  assert.ok(get(false,'gale',3,0).resume>=90,'III solo Q dedicated hold fails to last 90 actual simulation ticks');
  for(const pvp of [true,false]){
   assert.ok(get(pvp,'root',1,0).strikes.length,'grounded punch should land');
   assert.ok(get(pvp,'root',1,90).strikes.length,'moderate high opponent still overlaps punch');
   assert.equal(get(pvp,'root',1,155).strikes.length,0,'punch must not hit visually separate target above it');
   assert.ok(get(pvp,'beam',1,0).strikes.length,'flying kicks should land on grounded targets');
   assert.equal(get(pvp,'beam',1,155).strikes.length,0,'kicks must not hit visually separate target above them');
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

