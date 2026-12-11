'use strict';
const pp=require('puppeteer-core'),assert=require('node:assert/strict');
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const pg=await b.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>0.61;});await pg.goto(process.argv[2]);
const actual=await pg.evaluate(()=>{
 function tap(dev,k,on){(on?devPress:devRelease)(DEV[dev],k);}
 function set(p,x,y){Object.assign(p,{x,y,z:0,face:1,hp:600,maxHp:600,inv:0,state:'idle',t:0,vx:0,vy:0,barrier:0});}
 function setup(pvp){
  toTitle();startTraining('hamilton',pvp);Object.assign(G.training,{level:1,freeEnergy:false,sparring:false,unlimitedEnergy:false,invincible:false,collapsed:true,noCooldown:false});
  const p=G.players[0], e=G.training.target, y=(GT+GB)/2;
  set(p,350,y);set(e,750,y);p.meter=245;
  if(!pvp)return [p,e,null];
  const teammate=mkPlayer(2,['p1'],'p1',null,'ranger');placeTrainingFighter(teammate);set(teammate,800,y+60);e.devs=['p2'];
  return [p,e,teammate];
 }
 function fire(p,k){p.buf[k]=5;step();}
 function scope(pvp, mode){
  const [p,e,a]=setup(pvp);const rows=[];
  fire(p,'ult');for(let i=0;i<8;i++)step();
  if(mode!=='empty'){tap('solo','right',true);for(let i=0;i<30;i++)step();tap('solo','right',false);}
  fire(p,'ult'); // successful short course only if it recorded enough travel
  if(mode==='timeout')for(let j=0;j<181&&!p.rcRelay;j++)step();
  if(!p.rcRelay)return {pvp,mode,route:false,cue:!!new18UltCueView()};
  const init={meter:p.meter,hp:p.hp,x:p.x,ex:e.x,ax:a?.x,at:p.rcRelay.at,len:p.rcRelay.length};
  tap('solo','right',true);if(pvp){tap('p2','left',true);tap('p1','right',true);}
  let hit=null;for(let i=0;i<18;i++){
    step();
    if(mode==='hit'&&i===4){const before=p.hp;
      hitPvP(p,{by:e,dmg:10/.6,kb:0,el:'steel'},1);
      hit={before,after:p.hp,state:p.state,inv:p.inv,frame:G.frame};}
    rows.push({age:G.frame-init.at,px:p.x,ex:e.x,ax:a?.x,inv:p.inv,stage:!!G.ultStage,cue:new18UltCueView()?.frame});
  }
  tap('solo','right',false);if(pvp){tap('p2','left',false);tap('p1','right',false);}
  return {pvp,mode,route:true,init,rows,hit,out:stageProbe(p,e,a)};
 }
 function stageProbe(p,e,a){return {enemyPin:pinned(e),allyPin:a?pinned(a):false,actorInv:p.inv,enemyHp:e.hp,allyHp:a?.hp};}
 function team(pvp,withAlly){
  const [p,e,a]=setup(pvp); if(a&&!withAlly){G.players=G.players.filter(q=>q!==a);}
  let receiver=a&&withAlly?a:p;
  if(!pvp&&withAlly){receiver=mkPlayer(2,['p1'],'p1',null,'ranger');placeTrainingFighter(receiver);}
  const enemy=e;p.meter=40;
  Object.assign(receiver,{x:receiver===p?350:390,y:p.y,state:'idle',maxHp:600,hp:570,meter:receiver===p?40:20,barrier:0,z:0});
  const restore=restoreHp, heals=[]; restoreHp=function(w,...args){const before=w.hp,v=restore(w,...args);if(w===receiver)heals.push(+(w.hp-before).toFixed(2));return v;};
  // The route's Q shield is independent of the far opponent.
  fire(p,'gale');for(let i=0;i<48;i++)step();
  const q={ownerShield:p.barrier,receiverShield:receiver.barrier,ownerMeter:p.meter,consumed:p.rcPassive>=0};
  const m=p.meter;
  fire(p,'root');for(let i=0;i<25;i++)step();
  if(!p.rcPit)return {q,pit:false};
  Object.assign(receiver,{x:p.rcPit.x,y:p.rcPit.y,vx:0,vy:0});
  for(let i=0;i<10;i++)step();
  const repair=heals.filter(x=>x>=4).at(-1),repaired=p.rcRepaired.has(receiver),repeated=p.meter-m;
  const en=receiver.meter;
  fire(p,'vac');for(let i=0;i<27;i++)step();
  restoreHp=restore;
  return {pvp,withAlly,q,repair,repaired,repeated,radio:receiver.rcRadioTo>G.frame,personalEnergy:receiver.meter-en,enemy:enemy.hp};
 }
 const cases=[team(true,false),team(true,true),team(false,false),team(false,true)];
 const sr=scope(true,'qualified'), ht=scope(true,'hit'), pe=scope(false,'qualified'), loose=scope(true,'empty');
 return {sr,ht,pe,loose,cases};
 });
 console.log(JSON.stringify({actual,errs},null,2));assert.deepEqual(errs,[]);
 const {sr,ht,pe,loose}=actual;
 assert(sr.route&&pe.route&&!loose.route);
 assert(sr.rows.slice(0,11).every(v=>v.px===sr.init.x&&v.ex<sr.init.ex&&v.ax>sr.init.ax&&!v.inv&&!v.stage));
 assert(sr.rows[11].px>sr.init.x);assert(sr.rows.every(v=>v.cue===sr.init.at));assert.equal(sr.out.enemyHp,600);assert.equal(sr.out.allyHp,600);assert(!sr.out.enemyPin&&!sr.out.allyPin);
 assert.equal(pe.rows[0].cue,undefined);assert(pe.rows[0].px>pe.init.x);
 for(const t of actual.cases){assert(t.repaired&&t.radio);assert.equal(t.repair,t.pvp?4.8:6);assert.equal(t.personalEnergy,8);assert.equal(t.q.receiverShield,7);assert.equal(t.q.ownerShield,t.withAlly?0:7);assert.equal(t.q.consumed,t.withAlly);assert.equal(t.repeated,0);}
 assert(ht.hit.after<ht.hit.before);assert.equal(ht.hit.inv,0);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
