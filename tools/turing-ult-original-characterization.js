'use strict';
const url=process.argv[2]||'http://127.0.0.1:53171/';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(process.argv[2]||'http://127.0.0.1:53171/');
 const rows=await p.evaluate(()=>{
  const output=[];
  for(const [label,pvp,down,column] of [['neutral-first',true,false,0],['late-down-same-column',true,true,0],['neutral-last',true,false,19],['late-down-last',true,true,19],['pve',false,false,8]]){
   toTitle();startTraining('turing',pvp);
   const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2,x=clamp(column*48+24,30,W-30);
   Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
   Object.assign(p,{x:410,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
   Object.assign(e,{x,y,z:0,face:-1,inv:0,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
   devRelease(DEV.solo,'down');G.truck=null;G.wipe=0;p.buf.ult=5;
   let cast=null,cue=false,recovery=null,firstDamage=null,firstControl=null,tape=null,last=null,held=0;
   for(let f=0;f<370;f++){
    Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0});
    const hp=e.hp;
    step();cue||=!!pvpCinematicView();
    if(G.ultStage?.anchors.has(e.uid))held++;
    if(cast===null&&p.state==='ult'){cast=G.frame;if(down)devPress(DEV.solo,'down');}
    if(cast===null)continue;
    const at=G.frame-cast;
    if(recovery===null&&p.state!=='ult')recovery=at;
    const o=G.hk.find(o=>o.by===p&&o.kind==='tape');
    if(o){tape??=o.b;last=at;}
    if(e.hp<hp)firstDamage??=at;
    if(e.stun>0)firstControl??=at;
   }
   output.push({label,cue,held,recovery,tape,last,firstDamage,firstControl,loss:650-e.hp});
  }return output;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const [n,d,m,z,pve]=rows;
 for(const r of [n,d,m,z])assert.ok(r.cue&&r.held===0);
 assert.notEqual(n.tape,d.tape);assert.notEqual(n.firstDamage??n.firstControl,d.firstDamage??d.firstControl);
 assert.notEqual(m.firstDamage??m.firstControl,z.firstDamage??z.firstControl);
 assert.equal(pve.cue,false);
 if(process.argv.includes('--online'))await online(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),err=[];
 for(const p of [h,g]){p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['turing'];sendLine();});
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:14000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='turing');
 for(const [label,x,y,speed] of [['inside-moves',930,0,'left'],['right-edge',925,1,null]]){
  await h.waitForFunction(()=>!G.cine&&G.frame>=(G.cineNext||0),{timeout:10500});
  await h.evaluate((x,lane)=>{
   const [e,p]=G.players,y=(GT+GB)/2;
   devRelease(DEV.solo,'left');
   Object.assign(e,{x,y:lane===-1?GT+10:lane===1?GB:y,z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0});
   Object.assign(p,{x:260,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,p)});
  },x,y);
  await g.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
  const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await both(()=>!pvpCinematicView()&&G.players[1].state==='ult');
  if(speed){
   await h.evaluate(speed=>devPress(DEV.solo,speed),speed);
   await both(x=>G.players[0].x<x-30&&G.players[0].hp===650,x);
   await h.evaluate(speed=>devRelease(DEV.solo,speed),speed);
  }
  await both(()=>G.hk.some(o=>o.kind==='tape'&&o.by?.cls==='turing'));
  await both(()=>!G.hk.some(o=>o.kind==='tape'&&o.by?.cls==='turing'));
  const hp=await Promise.all([h,g].map(p=>p.evaluate(()=>G.players[0].hp)));
  assert.equal(Number(hp[0].toFixed(1)),hp[1]);if(label==='right-edge')assert.ok(hp[1]<650);
  console.log('two-peer',label,JSON.stringify({cue:await ids[0].jsonValue(),hp}));
 }
 assert.deepEqual(err,[]);
}
