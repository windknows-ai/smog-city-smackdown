'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53173/';
const baseline=process.argv.includes('--baseline');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const rows=await p.evaluate(()=>{
  const out=[];
  const cases=[
   ['left',30],['left-reversed',30,true],['right',930],['right-reversed',930,true],
   ['zero-one',336],['zero-one-reversed',336,true],['two-ones',96],['two-ones-reversed',96,true],
   ['before-overlap',331.1],['inside-overlap',331.3],['protected-brief',336,false,87],['protected-full',336,false,135],
   ['interrupt-before-tape',930,false,0,'interrupt',35],['interrupt-after-tape',930,false,0,'interrupt',50],
   ['held-after-tape',930,false,0,'held',50],['caster-KO-after-tape',930,false,0,'KO',50],
   ['caster-gone-after-tape',930,false,0,'gone',50],['reset-after-tape',930,false,0,'reset',50],
   ['target-gone',930,false,0,'target-gone',50],['pve',400,false,0,null,null,true],
  ];
  for(const [label,x,down,inv,action,trigger,pve] of cases){
   toTitle();startTraining('turing',!pve);G.truck=null;G.wipe=0;devRelease(DEV.solo,'down');
   const a=ME=G.players[0],e=G.training.target,y=401;
   Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
   Object.assign(a,{x:240,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,a),ultCool:0});
   Object.assign(e,{x,y,z:0,face:-1,inv:inv||0,state:pve?'move':'idle',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
   a.buf.ult=5;let cast=null,used=false,cue=false,recovery=null,firstFreeze=null,release=null,shots=null,stop=null;
   const marks=[],states=[];
   for(let i=0;i<390;i++){
    if(!used&&cast!==null&&G.frame-cast===trigger){
     used=true;
     if(action==='interrupt'){a.state='hurt';a.t=0;a.stun=40;}
     if(action==='held'){a.state='held';a.t=0;}
     if(action==='KO')a.hp=0;
     if(action==='gone')a.netGone=true;
     if(action==='reset')G.pvp.round++;
     if(action==='target-gone')e.netGone=true;
    }
    Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0});const before=e.hp,stun=e.stun;
    step();cue||=!!pvpCinematicView();
    if(cast===null&&a.state==='ult'){cast=G.frame;if(down)devPress(DEV.solo,'down');}
    if(cast===null)continue;
    const at=G.frame-cast;
    if(recovery===null&&a.state!=='ult')recovery=at;
    const stage=G.turingPoseTapes?.find(s=>s.caster===a);
    if(stage?.anchors.has(e.uid))firstFreeze??=at;else if(firstFreeze!==null)release??=at;
    const tape=G.hk.find(o=>o.kind==='tape'&&o.by===a);
    if(tape)shots??=[at,tape.b];else if(shots)stop??=at;
    if(before!==e.hp)marks.push([at,'damage',+(before-e.hp).toFixed(5)]);
    if(stun<120&&e.stun>=120)marks.push([at,'control']);
    if([78,79].includes(at)&&!states.some(r=>r[0]===at))states.push([at,a.state,e.x,e.z]);
    if(at>=196)break;
   }
   out.push({label,cue,recovery,firstFreeze,release,shots,stop,marks,states,hp:e.hp});
  }
  devRelease(DEV.solo,'down');return out;
 });
 rows.forEach(r=>console.log(JSON.stringify(r)));
 const r=Object.fromEntries(rows.map(r=>[r.label,r]));
 if(!baseline){
  for(const [name,last,dir] of [['left',61,1],['left-reversed',137,-1],['right',137,1],['right-reversed',61,-1],['zero-one',89,1],['zero-one-reversed',113,-1],['two-ones',69,1],['two-ones-reversed',133,-1],['before-overlap',85,1],['inside-overlap',89,1],['protected-brief',89,1],['protected-full',89,1]]){
   assert.deepEqual([r[name].recovery,r[name].release,...r[name].shots],[78,last,42,dir],name);
  }
  assert.deepEqual(r['zero-one'].marks.map(a=>a.slice(0,2)),[[85,'control'],[89,'damage']]);
  assert.deepEqual(r['zero-one-reversed'].marks[0].slice(0,2),[109,'damage']);
  assert.equal(r['before-overlap'].hp,650);assert.ok(r['inside-overlap'].hp<650);
  assert.equal(r['protected-full'].hp,650);assert.ok(r['protected-brief'].hp<650);
  assert.equal(r['interrupt-before-tape'].shots,null);assert.equal(r['interrupt-before-tape'].release,36);
  for(const key of ['interrupt-after-tape','held-after-tape','caster-KO-after-tape','caster-gone-after-tape']){assert.equal(r[key].release,137);assert.ok(r[key].hp<650);}
  for(const key of ['reset-after-tape','target-gone']){assert.equal(r[key].release,51);assert.equal(r[key].hp,650);}
  assert.equal(r.pve.cue,false);assert.ok(r.pve.hp<650);
 }
 if(process.argv.includes('--online'))await linked(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function linked(b){
 const pages=await Promise.all([0,1].map(async()=>await(await b.createBrowserContext()).newPage()));
 const [h,g]=pages,err=[];
 for(const p of pages){p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 const both=(fn,...args)=>Promise.all(pages.map(p=>p.waitForFunction(fn,{timeout:17000},...args)));
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:17000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['turing'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['turing'];sendLine();});
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 await both(()=>G.pvp?.st==='fight'&&G.players.every(q=>q.cls==='turing'));
 for(const [label,idx,x,down,final] of [['guest-forward-first',1,30,false,61],['guest-late-down',1,930,true,61],
  ['guest-forward-overlap',1,336,false,89],['host-late-down-overlap',0,336,true,113],
  ['host-forward-last',0,930,false,137],['host-late-down-left',0,30,true,137]]){
  const atk=pages[idx],def=pages[1-idx];
  await h.waitForFunction(()=>!G.cine&&!G.turingPoseTapes?.length&&G.frame>=(G.cineNext||0),{timeout:13500});
  await Promise.all(pages.map(p=>p.evaluate(()=>{for(const k of ['ult','right','left','down','jump','dash'])devRelease(DEV.solo,k);})));
  await h.evaluate(({idx,x})=>{
   const a=G.players[idx],e=G.players[1-idx],y=401;
   G.hk=[];G.truck=null;G.pvp.chaos=false;
   for(const [q,qx] of [[a,240],[e,x]])Object.assign(q,{x:qx,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0,ultCool:0,meter:ultCost(1,q)});
   const step0=step;let cast=null,release=null;const log=window.tuProbe={shots:null,marks:[],ready:null,release:null,prior:null,after:null,xyz:[x,y,0]};
   step=function(...args){
    const hp=e.hp,stun=e.stun,result=step0.apply(this,args);
    if(cast===null&&a.state==='ult')cast=G.frame;
    if(cast===null)return result;
    const at=G.frame-cast;
    const active=G.turingPoseTapes?.find(s=>s.caster===a);
    if(active?.anchors.has(e.uid))log.prior=[at,e.x,e.y,e.z];
    else if(log.prior&&log.release===null){log.release=at;log.after=[e.x,e.y,e.z];}
    if(at===78&&!log.ready)log.ready=[a.state,a.x];
    const o=G.hk.find(o=>o.kind==='tape'&&o.by===a);
    if(o&&!log.shots)log.shots=[at,o.b];
    if(hp!==e.hp)log.marks.push([at,'damage',e.hp]);
    if(stun<120&&e.stun>=120)log.marks.push([at,'control']);
    return result;
   };
  },{idx,x});
  await atk.evaluate(()=>devPress(DEV.solo,'ult'));
  const stamps=await both(idx=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().player===idx&&pvpCinematicView().id,idx);
  assert.equal(await stamps[0].jsonValue(),await stamps[1].jsonValue());
  await both(idx=>!pvpCinematicView()&&G.players[idx].state==='ult',idx);
  if(down)await atk.evaluate(()=>devPress(DEV.solo,'down'));
  await def.evaluate(x=>{devPress(DEV.solo,x>500?'left':'right');devPress(DEV.solo,'jump');devPress(DEV.solo,'dash');},x);
  await h.waitForFunction(()=>tuProbe.release!==null&&tuProbe.ready,{timeout:12500});
  const log=await h.evaluate(()=>tuProbe);
  assert.deepEqual(log.shots,[42,down?-1:1],label);
  assert.equal(log.release,final,label);
  assert.deepEqual(log.prior,[final-1,...log.xyz],label);
  assert.deepEqual(log.after,log.xyz,label);assert.equal(log.ready[0],'idle');
  const hp=await h.evaluate(i=>G.players[i].hp,1-idx);
  await both((i,hp)=>Math.abs(G.players[i].hp-hp)<=.11,1-idx,hp);
  await both((i,x)=>Math.abs(G.players[i].x-x)>3,1-idx,x);
  console.log('linked',JSON.stringify({label,log,hp,cue:await stamps[0].jsonValue()}));
 }
 assert.deepEqual(err,[]);
}
