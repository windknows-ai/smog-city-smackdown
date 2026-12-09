'use strict';
// Real animation-frame cadence in desktop Chrome and Chrome phone emulation, not phone hardware.
const pp=require('puppeteer-core'), assert=require('node:assert/strict');
const url=process.argv[2]||'http://127.0.0.1:53053/';
const views=[['desktop',{width:1280,height:720}],['phone-landscape-emulation',{width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}]];
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
  for(const [profile,view] of views){
   const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setViewport(view);await p.goto(url);
   await p.waitForFunction(()=>['wukong','yuan'].every(cls=>!!sprOf({cls})),{timeout:20000});
   const stats=await p.evaluate(async()=>{
    const run=async crowd=>{
     toTitle();startTraining('wukong',false);G.training.collapsed=true;G.training.noCooldown=true;
     const a=G.players[0],y=(GT+GB)/2;
     Object.assign(a,{x:370,y,inv:9999,face:1,meter:240});Object.assign(G.training.target,{x:470,y,hp:14000,maxHp:14000});
     const casters=[a];
     if(crowd){
      const d=mkPlayer(2,[],'solo',null,'yuan');Object.assign(d,{x:520,y,inv:9999,face:-1,meter:240});placeTrainingFighter(d);casters.push(d);
      for(let i=0;i<15;i++){const e=spawn(i%3?'gob':'mini:gob',true);Object.assign(e,{x:260+(i%7)*72,y:y-65+Math.floor(i/7)*61,hp:2000,maxHp:2000});}
     }
     const duration=6000, deltas=[];let first,last,phase=-1,foes=0,fx=0,freeze=0;
     await new Promise(done=>{
      function draw(now){
       first??=now;if(last&&now-first>700)deltas.push(now-last);last=now;
       const x=Math.floor((now-first)/620);
       if(x!==phase){phase=x;casters.forEach((f,i)=>{if(f.state==='idle'||f.state==='walk'){const slot=['ult','beam','root','gale','vac'][(x+i)%5];f.meter=slot==='ult'?ultCost(1,f):240;f.buf[slot]=5;}});}
       foes=Math.max(foes,G.enemies.length);fx=Math.max(fx,G.hk.length+G.parts.length+G.proj.length);freeze+=Number(!!pvpCinematicView());
       if(now-first<duration)requestAnimationFrame(draw);else done();
      }
      requestAnimationFrame(draw);
     });
     const v=deltas.slice().sort((a,b)=>a-b),pct=f=>Number(v[Math.floor((v.length-1)*f)]?.toFixed(1));
     return {n:v.length,p50:pct(.5),p95:pct(.95),p99:pct(.99),over33:v.filter(n=>n>33.4).length,over50:v.filter(n=>n>50.1).length,enemyPeak:foes,effectPeak:fx,freeze};
    };
    return {normal:await run(false),crowd:await run(true),canvas:[cv.width,cv.height],webgl:!!document.createElement('canvas').getContext('webgl'),dpr:devicePixelRatio};
   });
   assert.deepEqual(errors,[]);assert(stats.normal.n>90&&stats.crowd.n>90);assert(stats.crowd.enemyPeak>=15);assert.equal(stats.crowd.freeze,0);
   console.log(JSON.stringify({profile,...stats}));await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
