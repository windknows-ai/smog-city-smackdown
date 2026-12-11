'use strict';
const A=require('node:assert/strict'),PW=require('puppeteer-core');
(async()=>{
 const b=await PW.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.613;});await p.goto(process.argv[2]||'http://127.0.0.1:53888/');
 const out=await p.evaluate(()=>{
  const out={I:{},value:{}};const y=416;
  function reset(v){
   toTitle();startTraining('yuan',v);
   Object.assign(G.training,{level:1,invincible:false,noCooldown:false,collapsed:true,sparring:false});if(v)G.pvp.teams=false;
   G.props=[];G.truck=null;G.truckT=99999;
   const a=ME=G.players[0],e=G.training.target;
   Object.assign(a,{x:350,y,z:0,face:1,inv:0,hp:520,maxHp:650,meter:100,ylStill:100});
   Object.assign(e,{x:455,y,z:0,face:-1,inv:0,hp:650,maxHp:650,vx:0,vy:0,vz:0,state:v?'idle':'move',t:0,stun:0,hardStun:0,pinUntil:0,pvpSkillStunUntil:0,rooted:0,cd:99999,spCd:99999,cbD:0,nextTrainingAttack:99999});
   return {a,e};
  }
  const tick=n=>{while(n-->0)step();};
  const keys=(id,n=1)=>{devPress(DEV.solo,id);tick(n);devRelease(DEV.solo,id);};
  for(const [v,name,x,face] of [[true,'first',220,1],[true,'second',390,1],[true,'third',700,1],[true,'mirror',700,-1],[true,'outside',800,1],[true,'protected',390,1],[false,'solo',390,1],[false,'boss',390,1]]){
   const {a,e}=reset(v);a.x=120;a.face=face;e.x=x;a.meter=ultCost(1,a);
   if(name==='protected')e.inv=450;if(name==='boss')e.T={...e.T,boss:true};
   a.buf.ult=5;let start=null;
   const row=out.I[name]={damage:0,first:null,holdUntil:null,before:null,release:null,move:null,bind:false};
   for(let n=0;n<550;n++){
    const hp=e.hp,ox=e.x,oy=e.y,ost=e.state;
    step();if(start===null&&a.state==='ult')start=G.frame;
    if(start===null)continue;
    const f=G.frame-start,stage=G.yuanPoseFields?.find(s=>s.caster===a);
    if(stage?.anchors.has(e.uid))row.before=f;
    else if(row.before!==null&&row.release===null)row.release=f;
    if(row.first===null&&e.hp<hp){
     row.first=f;row.damage=hp-e.hp;row.holdUntil=e.pinUntil>G.frame?e.pinUntil-start:null;
     e.trainingDummy=false;if(v)G.training.sparring=true;
    }
    if(row.first!==null&&f>row.first&&(e.walking||e.state==='walk')&&Math.abs(e.x-ox)+Math.abs(e.y-oy)>.001&&ost!=='air')row.move??=f;
    row.bind||=G.hk.some(o=>o.tg===e&&o.kind==='sweep'&&o.b===4&&o.life>=80);
   }
   row.self=a.hp-520;
  }
  for(const v of [false,true]){
   const r=out.value[v]={};
   {const {a}=reset(v);const x=a.x;keys('gale');tick(10);r.Q={retreat:x-a.x,dike:G.hk.find(o=>o.kind==='seedrow')?.life};}
   {const {a,e}=reset(v);keys('root');tick(36);r.E={damage:650-e.hp};}
   for(const boosted of [false,true]){
    const {a,e}=reset(v);a.x=352;e.x=387;
    const patch=yuanPaddy(a,a.x,a.y,1e6);patch.t=24;
    if(boosted){keys('vac');tick(17);}else tick(18);
    const heal=a.hp-520,own=!!a.hvT,ripe=patch.b===1;
    keys('light');tick(31);
    r[boosted?'R':'plain']={heal,own,ripe,damage:650-e.hp,used:!a.hvT};
   }
   for(const amount of [49,50]){
    const {a,e}=reset(v);e.x=a.x+44;a.meter=amount;keys('beam');let paid=null;
    for(let i=0;i<180;i++){
     step();if(paid===null&&a.cast==='ylharvest')paid=a.meter;
    }
    r['F'+amount]={paid,damage:650-e.hp,heal:a.hp-520,plot:G.hk.filter(o=>o.kind==='paddy').length};
   }
   {const {a,e}=reset(v);
    if(v)G.pvp.teams=true;
    const ally=Object.assign(mkPlayer(2,[],'solo',null,'gates'),{uid:999,x:470,y,z:0,face:1,inv:0,state:'idle',hp:500,maxHp:650});
    G.players.push(ally);
    const home=yuanPaddy(a,a.x,a.y,1e6),other=yuanPaddy(a,ally.x,ally.y,1e6);home.t=15;other.t=25;
        keys('vac');tick(17);r.team={self:a.hp-520,heal:ally.hp-500,armed:ally.paddyStrike>G.frame,other:other.b===1,home:home.b===1};
    function allyTestHit(){
     Object.assign(e,{inv:0,state:v?'idle':'move',guard:0,cbD:0,t:0});G.combo=0;G.hitstop=0;
     const hp=e.hp;hkHit(ally,e,{id:'L1',dmg:4,el:'nature',kb:0,hs:0,shake:0});return hp-e.hp;
    }
    const boosted=allyTestHit(),normal=allyTestHit();
    r.team.attackBoost=boosted/normal;r.team.spent=!ally.paddyStrike;
   }
   for(const patch of [false,true]){
    const {a,e}=reset(v);
    if(patch)yuanPaddy(a,a.x,a.y,1e6).t=125;
    const hp=a.hp;
    if(v)hitPvP(a,{by:e,id:'L1',dmg:10,el:'steel',chip:true},1);
    else hurtPlayer(a,10,1,false,'steel',e);
    r[patch?'defPaddy':'defPlain']=hp-a.hp;
   }
   {const {a}=reset(v);a.ylStill=0;
    tick(65);const home=G.hk.find(o=>o.kind==='paddy'&&o.by===a);
    const delta=a.hp-520;tick(90);
    r.passive={created:!!home,recovered:a.hp-520>delta,protected:inPaddy(a)};
   }
  }
  return out;
 });
 console.log(JSON.stringify(out));
 if(process.env.YUAN_BASELINE)return;
 for(const k of ['first','second','third','mirror','solo']){
  const r=out.I[k];A.ok(r.damage>0&&r.self>0&&r.bind,k);
  A.equal(r.holdUntil-r.first,90,k);A.ok(r.move>=r.holdUntil,k);
 }
 for(const [k,f] of [['first',75],['second',123],['third',171],['mirror',75]]){A.equal(out.I[k].first,f,k);A.equal(out.I[k].release,f,k);}
 for(const k of ['outside','protected']){A.equal(out.I[k].damage,0);A.equal(out.I[k].holdUntil,null);}
 A.equal(out.I.boss.holdUntil-out.I.boss.first,18);
 for(const r of Object.values(out.value)){
  A.equal(r.Q.retreat,160);A.equal(r.Q.dike,240);A.ok(r.E.damage>0&&r.R.heal>0&&r.R.ripe&&r.R.own&&r.R.used);A.ok(r.R.damage>r.plain.damage);
  A.equal(r.F49.paid,null);A.equal(r.F49.damage,0);A.equal(r.F50.paid,0);A.ok(r.F50.damage>0&&r.F50.heal>0);
  A.ok(r.team.heal>0&&r.team.self>0&&r.team.armed&&r.team.other&&!r.team.home);
  A.ok(r.passive.created&&r.passive.recovered&&r.passive.protected);
  A.ok(Math.abs(r.team.attackBoost-1.15)<.0001&&r.team.spent,JSON.stringify(r.team));
  A.ok(Math.abs(r.defPaddy/r.defPlain-.85)<.0001,JSON.stringify(r));
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
