'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53171/',id=process.argv[3]||'jensen';
const config={
 jensen:{caster:300,edge:880,inside:470,out:920,near:540,primary:61,recovery:78,final:181,phases:[61,91,121,151,181],cadence:'rack'},
 yuanzhang:{caster:320,edge:620,inside:470,out:755,near:540,primary:74,recovery:78,final:186,phases:[74,130,186],cadence:'camp'},
 buffett:{caster:330,edge:581,inside:480,out:650,near:510,primary:71,recovery:78,final:311,phases:[71,131,191,251,311],cadence:'cash'}
};
const cfg=config[id];assert.ok(cfg,'unknown role');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
 args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
   const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
   const results=await p.evaluate(({cfg,id})=>{
    const tests=[];
    const inputs=[['inside',true,cfg.inside,0,null],['edge',true,cfg.edge,0,null],['outside',true,cfg.edge+0.1,0,null],['late-entry',true,cfg.out,0,cfg.near],['late-exit',true,cfg.inside,0,cfg.out],['dash',true,cfg.inside,0,null],['protected',true,cfg.inside,500,null],['pve',false,cfg.inside,0,null]];
    if(id==='buffett')inputs.push(['height-in',true,cfg.inside,0,null],['height-out',true,cfg.inside,0,null],['unrelated-knockdown',true,cfg.inside,0,null]);
    for(const [label,pvp,x,inv,change] of inputs){
     toTitle();startTraining(id,pvp);
     const p=ME=G.players[0],e=G.training.target,y=400;
     Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
     Object.assign(p,{x:cfg.caster,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
     Object.assign(e,{x,y,z:0,face:-1,inv,state:label==='dash'?'dash':pvp?'idle':'move',t:label==='dash'?2:0,hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
     G.truck=null;G.wipe=0;p.buf.ult=5;
     let cast=null,cue=false,recovery=null,lastAnchor=null,countAnchor=0,down=0,cancelled=false;const hits=[];
     for(let f=0;f<610;f++){
      const before=cast===null?0:G.frame-cast;
      const z=before<cfg.primary+5?(label==='height-in'?48.9:label==='height-out'?49.0:0):0;
      Object.assign(e,{x:change!==null&&before>=cfg.primary+5?change:x,y,z,vx:0,vy:0,vz:0});
      // Simulate an unrelated knockdown beginning just before the middle dividend.
      if(label==='unrelated-knockdown'&&before===cfg.phases[2]-1)Object.assign(e,{state:'down',t:0,brk:false});
      const hp=e.hp;
      step();cue||=!!pvpCinematicView();
      if(cast===null&&p.state==='ult')cast=G.frame;
      if(cast===null)continue;
      const at=G.frame-cast;
      if(G.ultStage?.anchors.has(e.uid)){lastAnchor=at;countAnchor++;}
      if(recovery===null&&p.state!=='ult')recovery=at;
      if(e.state==='down')down++;
      if(e.hp<hp)hits.push([at,Number((hp-e.hp).toFixed(5))]);
      cancelled||=!!p.ultTok?.cancelledStage;
     }
     tests.push({label,cue,recovery,lastAnchor,countAnchor,hits,down,cancelled,cap:p.ultTok?.cap,loss:650-e.hp});
    }return tests;
   },{cfg,id});
   for(const r of results)console.log(JSON.stringify(r));
   const r=Object.fromEntries(results.map(r=>[r.label,r]));
   for(const label of ['inside','edge','dash']){
    const v=r[label];assert.ok(v.cue&&v.countAnchor>0,label+' lock absent');
    assert.equal(v.lastAnchor,cfg.primary-1);assert.equal(v.recovery,cfg.recovery);assert.equal(v.cancelled,false);
    assert.deepEqual(v.hits.map(([at])=>at),cfg.phases);assert.ok(v.loss<=v.cap+.0001);
   }
   for(const label of ['outside','late-entry']){
    const v=r[label];assert.equal(v.countAnchor,0);assert.equal(v.loss,0);assert.equal(v.cancelled,false);
   }
   assert.equal(r.protected.loss,0);
   assert.deepEqual(r['late-exit'].hits.map(([at])=>at),[cfg.primary]);
   assert.equal(r.pve.cue,false);assert.equal(r.pve.countAnchor,0);
   assert.deepEqual(r.pve.hits.map(([at])=>at),cfg.phases);
   if(id==='buffett'){
    assert.equal(r.inside.down,0,'Buffett dividends may not self-knock down');
    assert.deepEqual(r['height-in'].hits.map(([at])=>at),cfg.phases);assert.equal(r['height-out'].loss,0);
    const protectedStage=r['unrelated-knockdown'];assert.ok(protectedStage.down>0);
    assert.deepEqual(protectedStage.hits.map(([at])=>at),cfg.phases.filter((_,i)=>i!==2&&i!==3));
   }
   if(process.argv.includes('--online'))await online(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),err=[];
 for(const p of [h,g]){p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(id=>{MYLINE=[id];sendLine();},id);
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:16500},...args)));
 await both(id=>G.pvp?.st==='fight'&&G.players[1]?.cls===id,id);
 for(const [label,x] of [['inside',cfg.inside],['edge',cfg.edge],['outsider-enters',cfg.out],['outside-one-unit',cfg.edge+1]]){
   await h.waitForFunction(()=>!G.cine&&!G.ultStage&&G.frame>=(G.cineNext||0),{timeout:11500});
   await h.evaluate((x,cfg)=>{
      const [e,p]=G.players,y=400;G.hk=G.hk.filter(o=>o.by!==p);G.truck=null;G.hitstop=0;
      for(const k of ['right','left','jump','dash'])devRelease(DEV.solo,k);
      Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0});
      Object.assign(p,{x:cfg.caster,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,p)});
   },x,cfg);
   await g.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
   const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
   assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
   await both(()=>!pvpCinematicView()&&G.players[1].state==='ult');
   const entrant=label==='outsider-enters',eligible=x<=cfg.edge;
   if(eligible){
    await h.evaluate(()=>{devPress(DEV.solo,'right');devPress(DEV.solo,'jump');devPress(DEV.solo,'dash');});
    await h.waitForFunction(()=>!!G.ultStage?.anchors.has(G.players[0].uid)&&G.players[1].t>=30,{timeout:7000});
    await both(x=>G.players[1].t>=30&&G.players[0].x===x&&G.players[0].z===0&&G.players[0].hp===650,x);
    // Clear the attack input attempt but keep movement so release can be observed.
    await h.evaluate(()=>{devRelease(DEV.solo,'jump');devRelease(DEV.solo,'dash');});
    if(label==='edge')await h.evaluate(()=>devRelease(DEV.solo,'right'));
   }else if(entrant){
    await h.evaluate(()=>devPress(DEV.solo,'left'));
    await h.waitForFunction(x=>G.players[0].hp===650&&G.players[0].x<x-20,{timeout:7000},x);
   }
   const primary=await h.waitForFunction((eligible,first)=>G.players[1].state==='ult'&&G.players[1].t>=first&&
     !G.ultStage&&(!eligible||G.players[0].hp<650)?{hp:G.players[0].hp,t:G.players[1].t}:null,{timeout:11500},eligible,cfg.primary).then(r=>r.jsonValue());
   if(entrant){
    await h.waitForFunction(x=>G.players[0].x<x,{timeout:7500},cfg.near);
    await h.evaluate(()=>devRelease(DEV.solo,'left'));
   }
   if(label==='inside'){
    await both(x=>G.players[0].x>x+8,x);
    await h.evaluate(()=>devRelease(DEV.solo,'right'));
   }
   const done=await h.waitForFunction(()=>G.players[1].state!=='ult'?G.frame:null,{timeout:8000}).then(r=>r.jsonValue());
   await h.waitForFunction((f,remain)=>G.frame>f+remain,{timeout:17000},done,cfg.final-cfg.recovery+25);
   await new Promise(r=>setTimeout(r,280));
   const hp=await Promise.all([h,g].map(p=>p.evaluate(()=>G.players[0].hp)));
   assert.equal(Number(hp[0].toFixed(1)),hp[1]);
   if(!eligible)assert.equal(hp[0],650);
   else assert.ok(hp[0]<650);
   console.log('linked',label,JSON.stringify({cue:await ids[0].jsonValue(),primary,hp}));
   await h.evaluate(()=>{for(const k of ['right','left','jump','dash'])devRelease(DEV.solo,k);});
 }
 assert.deepEqual(err,[]);
}
