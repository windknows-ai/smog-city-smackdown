'use strict';
// Integration benchmark, not a mobile-device or GPU-output certification.
const pp=require('puppeteer-core'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:53050/';
const profiles=[
 {name:'desktop',width:1280,height:720,deviceScaleFactor:1},
 {name:'phone-landscape-emulation',width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}
];
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{for(const {name,...viewport} of profiles){
  const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setViewport(viewport);
  await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
  await p.goto(base); await p.waitForFunction(()=>['wukong','biden','hawking','musk','yuan'].every(cls=>!!sprOf({cls})),{polling:50,timeout:20000});
  const report=await p.evaluate(()=>{
    const percentile=(a,f)=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*f)];
    const stages=['wukong','biden','hawking','musk','yuan'].filter(id=>Object.hasOwn(CINE_PROFILE,id));
    const out=[];
    for(const mode of [false,true])for(const id of stages){
      toTitle();startTraining(id,mode);G.training.collapsed=true;
      const [a]=G.players,e=G.training.target; a.meter=ultCost(1,a);a.inv=999;
      a.x=288;e.x=465;e.hp=e.maxHp=2000;
      const shots={battle:[],hold:[]};G.shake=0;
      for(let i=0;i<12;i++)render();
      a.buf.ult=5;
      let seen=false;
      for(let i=0;i<160;i++){
        const t=performance.now();step();
        const holding=!!pvpCinematicView();
        render();
        const elapsed=performance.now()-t;
        if(i>3)shots[holding?'hold':'battle'].push(elapsed);
        seen=seen||holding;
      }
      if(seen!==mode)throw Error('invalid timing fixture '+id+' '+mode);
      const stats=Object.fromEntries(Object.entries(shots).filter(([,v])=>v.length).map(([k,v])=>[k,{n:v.length,p50:+percentile(v,.5).toFixed(1),p95:+percentile(v,.95).toFixed(1),gt16_7:v.filter(t=>t>16.7).length,gt33_3:v.filter(t=>t>33.3).length}]));
      out.push({id,mode,stats});
    }
    return {canvas:[cv.width,cv.height],cases:out};
  });
  assert.deepEqual(errors,[]);console.log(JSON.stringify({profile:name,...report}));
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});