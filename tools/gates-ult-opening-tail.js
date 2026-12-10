'use strict';
const url=process.argv[2]||'http://127.0.0.1:53171/';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const rows=await p.evaluate(()=>{
 const rows=[];
 for(const [label,pvp,x,pair,timeout,late,inv] of [['near',true,440,false,0,null,0],['edge',true,516,false,0,null,0],['outside',true,516.1,false,0,null,0],['late-entry',true,590,false,0,440,0],['late-exit',true,440,false,0,590,0],['pair',true,180,true,0,null,0],['expired-before-branch',true,180,true,25,null,0],['protected',true,440,false,0,null,400],['pve',false,440,false,0,null,0],['height',true,440,false,0,null,0],['too-high',true,440,false,0,null,0],['depth-edge',true,320,false,0,null,0],['depth-out',true,320,false,0,null,0],['pair-overlap',true,475,true,0,null,0],['opening-dash',true,440,false,0,null,0],['opening-down',true,440,false,0,null,0],['ally-windows-at-opening',true,180,false,0,null,0]]){
  toTitle();startTraining('gates',pvp);
  const p=ME=G.players[0],e=G.training.target,y=416;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x:320,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  const depth=label==='depth-edge'?81:label==='depth-out'?81.1:0,z=label==='height'?49:label==='too-high'?49.1:0;
  Object.assign(e,{x,y:y+depth,z,face:-1,inv,state:label==='opening-dash'?'dash':label==='opening-down'?'down':pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
  G.truck=null;G.wipe=0;
  if(pair){p.inp={held:{},pressed:{},releases:{}};HK.gtwindow.fn(p,1);if(timeout)for(const o of G.hk)if(o.by===p&&o.kind==='window')o.life=timeout;}
  if(label==='ally-windows-at-opening'){
   G.pvp.teams=true;
   const ally=mkPlayer(2,[],'solo',null,'gates');
   Object.assign(ally,{uid:901,x:550,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650});
   G.players.push(ally);HK.gtwindow.fn(ally,1);
  }
  const origin=p.x,opening=G.hk.filter(o=>o.by===p&&o.kind==='window').map(o=>[o.x,o.y,o.life]);
  p.buf.ult=5;
  let cast=null,cue=false,recovery=null,held=0;const hits=[],sites=new Set(),timeline=[];
  for(let f=0;f<360;f++){
   Object.assign(e,{x:late!==null&&cast!==null&&G.frame-cast>=82?late:x,y:y+depth,z,vx:0,vy:0,vz:0});
   const hp=e.hp;
   step();cue||=!!pvpCinematicView();
   if(G.ultStage?.anchors.has(e.uid)||G.gatesUltTail?.anchors.has(e.uid))held++;
   if(cast===null&&p.state==='ult')cast=G.frame;
   if(cast===null)continue;
   const at=G.frame-cast;
   if(recovery===null&&p.state!=='ult')recovery=at;
   for(const o of G.hk)if(o.by===p&&o.kind==='reboot')sites.add(o.x);
   if([78,79,94,95,96].includes(at)&&!timeline.some(r=>r[0]===at))timeline.push([at,p.state,!!G.gatesUltTail,e.x,e.y,e.z,e.hp]);
   if(e.hp<hp)hits.push([at,Number((hp-e.hp).toFixed(5))]);
  }
  rows.push({label,cue,held,recovery,origin,opening,sites:[...sites],hits,timeline,loss:650-e.hp});
 }return rows;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const r=Object.fromEntries(rows.map(r=>[r.label,r]));
 for(const k of ['near','edge','pair','late-exit','expired-before-branch','height','depth-edge','pair-overlap','opening-dash','ally-windows-at-opening'])assert.ok(r[k].cue&&r[k].loss>0&&r[k].hits[0][0]>r[k].recovery);
 for(const k of ['outside','late-entry','protected','too-high','depth-out','opening-down'])assert.equal(r[k].loss,0);
 assert.deepEqual(r.pair.sites,[320,620]);assert.deepEqual(r['expired-before-branch'].sites,[320,620]);
 assert.deepEqual(r['ally-windows-at-opening'].sites,[320]);
 assert.equal(r['pair-overlap'].hits.length,1);assert.equal(r['pair-overlap'].loss,r.near.loss);
 assert.deepEqual(r.near.timeline.map(([t,_,tail])=>[t,tail]),[[78,true],[79,true],[94,true],[95,false],[96,false]]);
 assert.equal(r.near.recovery,78);assert.equal(r.near.hits[0][0],95);
 assert.ok(!r.pve.cue&&r.pve.loss>0);
 if(process.argv.includes('--online'))await linked(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

async function linked(b){
 const pages=await Promise.all([0,1].map(async()=>await(await b.createBrowserContext()).newPage()));
 const [host,guest]=pages,err=[];
 for(const p of pages){p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await guest.evaluate(()=>{MYLINE=['gates'];sendLine();});
 await new Promise(r=>setTimeout(r,760));await host.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all(pages.map(p=>p.waitForFunction(fn,{timeout:15000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='gates');
 const fixtures=[['inside',440],['edge',516],['outside',516.1],['late-entry',550],['pair-overlap',475],['expired-pair-outer',180],['expired-pair-far',780]];
 for(const [label,x] of fixtures){
  const paired=label.includes('pair'),expires=label.startsWith('expired'),eligible=!['outside','late-entry'].includes(label);
  await host.waitForFunction(()=>!G.cine&&!G.gatesUltTail&&G.frame>=(G.cineNext||0),{timeout:12500});
  await host.evaluate(({x,paired,expires})=>{
   const [e,p]=G.players,y=416;
   G.hk=[];G.truck=null;
   for(const k of ['left','right','jump','dash'])devRelease(DEV.solo,k);
   Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0});
   Object.assign(p,{x:320,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,p)});
   if(paired)HK.gtwindow.fn(p,1);
   if(expires){
    // Keep genuine active windows alive until the actual cue; their remaining
    // 20 combat frames expire before the original +42 marker appears.
    const old=pvpCinematicStart;
    pvpCinematicStart=function(){
     const v=old();
     if(v&&G.cine?.uid===p.uid&&G.cine.slot==='ult'){
      for(const o of G.hk)if(o.by===p&&o.kind==='window'&&[1,2].includes(o.b))o.life=o.t+20;
      pvpCinematicStart=old;
     }
     return v;
    };
   }
   const orig=step;let cast=null;window.gateTailFrames=[];
   step=function(...args){
    const value=orig.apply(this,args);
    if(cast===null&&p.state==='ult')cast=G.frame;
    const at=cast===null?null:G.frame-cast;
    if([78,79,94,95,96].includes(at)&&!gateTailFrames.some(f=>f.at===at)){
     gateTailFrames.push({at,state:p.state,x:p.x,e:[e.x,e.y,e.z,e.hp],tail:!!G.gatesUltTail,
       sites:G.hk.filter(o=>o.kind==='reboot'&&o.by===p).map(o=>o.x),
       windows:G.hk.filter(o=>o.kind==='window'&&o.by===p&&[1,2].includes(o.b)).length});
    }
    return value;
   };
  },{x,paired,expires});
  await guest.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
  const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  const cue=await ids[0].jsonValue();assert.equal(cue,await ids[1].jsonValue());
  await both(()=>!pvpCinematicView()&&G.players[1].state==='ult');
  if(label==='inside'){
   await host.evaluate(()=>{devPress(DEV.solo,'right');devPress(DEV.solo,'jump');devPress(DEV.solo,'dash');});
   await guest.evaluate(()=>devPress(DEV.solo,'right'));
  }
  if(label==='late-entry')await host.evaluate(()=>devPress(DEV.solo,'left'));
  await both(sites=>JSON.stringify(G.hk.filter(o=>o.kind==='reboot'&&o.by?.cls==='gates').map(o=>o.x))===JSON.stringify(sites),paired?[320,620]:[320]);
  await host.waitForFunction(()=>gateTailFrames.length===5,{timeout:9500});
  const rows=await host.evaluate(()=>gateTailFrames),[a,b,c,h]=rows;
  assert.equal(a.state,'idle');assert.equal(c.tail,true);assert.equal(h.tail,false);
  assert.deepEqual(h.sites,paired?[320,620]:[320]);if(expires)assert.equal(h.windows,0);
  if(eligible){assert.deepEqual(c.e,[x,416,0,650]);assert.ok(h.e[3]<650);}
  else assert.equal(h.e[3],650);
  if(label==='inside')assert.ok(b.x>a.x,'Gates actually walks before settlement');
  if(label==='late-entry')assert.ok(h.e[0]<516);
  if(label==='inside')await both(x=>G.players[0].hp<650&&G.players[0].x>x+5,x);
  await both(wanted=>Math.abs(G.players[0].hp-wanted)<=.1,h.e[3]);
  const result=await Promise.all(pages.map(p=>p.evaluate(()=>({hp:G.players[0].hp,x:G.players[0].x}))));
  console.log('linked',label,JSON.stringify({cue,result,samples:rows}));
  await guest.evaluate(()=>devRelease(DEV.solo,'right'));
  await host.evaluate(()=>{for(const k of ['left','right','jump','dash'])devRelease(DEV.solo,k);});
 }
 assert.deepEqual(err,[]);
}
