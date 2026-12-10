
'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53111/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
  const matrix=await p.evaluate(()=>{
   const rows=[];
   for(const mode of ['idle','dash-in','edge','edge-out','walk-out']){
    toTitle();startTraining('wukong',true);
    Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false});
    const [a,e]=G.players,y=395;
    Object.assign(a,{x:390,y,z:0,face:1,inv:0,state:'idle',meter:170,vx:0,vy:0,vz:0});
    Object.assign(e,{x:510,y,z:0,face:-1,inv:0,state:'idle',hp:650,maxHp:650,vx:0,vy:0,vz:0});
    const movement=e.devs.map(d=>DEV[d]).filter(Boolean);
    a.buf.beam=5;
    let hold=false,resumed=null,lockSeen=false,move=false,impact=null,actualDash=false;
    for(let i=0;i<230;i++){
     if(mode==='walk-out'&&resumed!==null){
      for(const d of movement)d.held.down=true;
      // Real directional input; if this training dummy lacks a device, the row must fail.
     }
     const pending=G.hk.find(o=>o.by===a&&o.kind==='wuDoubleFeint');
     if(pending?.t===29){
      if(mode==='dash-in')Object.assign(e,{state:'dash',t:1,dashDir:1,dashY:0,vx:0,vy:0,vz:0});
      else if(mode==='edge'||mode==='edge-out')Object.assign(e,{y:y+(mode==='edge'?79:80),vx:0,vy:0,vz:0});
      if(mode==='dash-in')actualDash=e.state==='dash'&&e.t<=13;
     }
     const hp=e.hp;
     step();
     if(pvpCinematicView()?.slot==='beam')hold=true;
     else if(hold&&resumed===null)resumed=G.frame;
     if(G.ultStage)lockSeen=true;
     if(resumed!==null&&e.y>=y+80)move=true;
     if(hp>e.hp)impact={f:G.frame,x:e.x,y:e.y,hp:e.hp,damage:hp-e.hp};
    }
    for(const d of movement)d.held.down=false;
    rows.push({mode,hold,resumed,lockSeen,move,impact,actualDash,loss:650-e.hp,devices:movement.length});
   }
   return rows;
  });
  for(const m of matrix){assert(m.hold&&!m.lockSeen,m.mode+' failed to keep only the preview hold');}
  const [idle,dash,edge,out,moved]=matrix;
  assert(idle.loss>0&&dash.actualDash&&Math.abs(idle.loss-dash.loss)<.001);
  assert(edge.loss>0);assert.equal(out.loss,0);
  if(moved.devices){assert(moved.move);assert.equal(moved.loss,0);}
  console.log('PASS Wukong real F training cast, confirmed stationary and mid-dash damage, 79/80 depth boundary; moving-out must also be verified online',JSON.stringify(matrix));
  if(process.argv.includes('--online'))await online(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(browser){
 const h=await(await browser.createBrowserContext()).newPage(),g=await(await browser.createBrowserContext()).newPage();
 const errors=[];for(const p of [h,g]){p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:16000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['wukong'];sendLine();});await new Promise(r=>setTimeout(r,740));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:12000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='wukong');
 await h.evaluate(()=>{
  const base=hitPvP;window.spatialProof=[];
  hitPvP=function(q,a,dir){
   const match=SRC?.slot==='beam'&&a.by===G.players[1]&&q===G.players[0],before=match?{hp:q.hp,state:q.state,t:q.t,y:q.y,x:q.x}:null;
   const r=base(q,a,dir);
   if(before&&before.hp!==q.hp)spatialProof.push({...before,loss:before.hp-q.hp});
   return r;
  };
 });
 for(const run of ['inside-dash','exit-down']){
   await h.waitForFunction(()=>G.frame>=(G.cineNext||0)&&!G.cine,{timeout:11500});
   await h.evaluate(run=>{
     for(const k of ['down','left','right','dash'])devRelease(DEV.solo,k);
     const [e,a]=G.players,y=370;
     Object.assign(a,{x:391,y,z:0,face:1,inv:0,state:'idle',meter:175,vx:0,vy:0,vz:0});
     a.cds.beam=0;
     Object.assign(e,{x:490,y:y+(run==='exit-down'?73:0),z:0,inv:0,state:'idle',hp:650,maxHp:650,barrier:0,stun:0,hardStun:0,brk:false,vx:0,vy:0,vz:0});
     spatialProof.length=0;
   },run);
   await g.evaluate(()=>{devRelease(DEV.solo,'beam');devPress(DEV.solo,'beam');});
   await both(()=>pvpCinematicView()?.slot==='beam');
   if(run==='exit-down')await h.evaluate(()=>devPress(DEV.solo,'down'));
   else{
     await h.waitForFunction(()=>G.hk.some(o=>o.by===G.players[1]&&o.kind==='wuDoubleFeint'&&o.t>=23&&o.t<29),{timeout:9000});
     await h.evaluate(()=>{devPress(DEV.solo,'right');devPress(DEV.solo,'dash');});
   }
   await both(()=>G.hk.some(o=>o.by===G.players[1]&&o.kind==='wuDoubleFeint'&&o.t>32));
   const v=await h.evaluate(()=>({trace:spatialProof.slice(),hp:G.players[0].hp,y:G.players[0].y,locked:!!G.ultStage}));
   assert.equal(v.locked,false);
   if(run==='inside-dash'){assert.equal(v.trace.length,1,JSON.stringify(v));assert(v.trace[0].state==='dash'&&v.trace[0].t<=13,JSON.stringify(v));await both(()=>G.players[0].hp<650);}
   else {assert(v.y>=450&&v.hp===650,JSON.stringify(v));await both(()=>G.players[0].hp===650&&G.players[0].y>=450);}
   await h.evaluate(()=>{for(const k of ['down','left','right','dash'])devRelease(DEV.solo,k);});
   console.log('PASS Wukong actual two-browser F '+run,JSON.stringify(v));
 }
 assert.deepEqual(errors,[]);
}
