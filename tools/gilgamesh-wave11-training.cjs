'use strict';
const A=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.stack));await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await p.goto('http://127.0.0.1:53985/');A.equal(await p.evaluate(()=>CLASS_ORDER.length),51);
 await p.goto('http://127.0.0.1:53985/?newKits=private-eighteen-release');A.equal(await p.evaluate(()=>CLASS_ORDER.length),69);
 const out=await p.evaluate(()=>{
  function arena(){
   toTitle();startTraining('gilgamesh',true);Object.assign(G.training,{collapsed:true,freeEnergy:false,unlimitedEnergy:false,noCooldown:false,invincible:false});
   const [p,q]=G.players,y=(GT+GB)/2,o={hp:500,maxHp:500,z:0,t:0,state:'idle',vx:0,vy:0,vz:0,inv:0,barrier:0,stun:0};
   Object.assign(p,o,{x:300,y,face:1,meter:160});Object.assign(q,o,{x:420,y,face:-1,el:pvpElementOf(p)});return {p,q,y};
  }
  function go(n,tap=()=>{}){let hold=false;for(let i=0;i<n;i++){tap(i);step();hold ||= !!pvpCinematicView();}return hold;}
  function cast(p,k,n){p.buf[k]=6;return go(n);}
  function layout(p,q){q.x=745;cast(p,'gale',49);cast(p,'root',45);}
  const r={};
  for(const [key,x,dy,store] of [['gale',420,0,3],['root',405,52,4],['vac',339,0,0]]){
    const {p,q,y}=arena();Object.assign(q,{x,y:y+dy});const hold=cast(p,key,60);
    r[key]={loss:500-q.hp,cd:p.cdMax[key],stored:G.hk.find(o=>o.r===store&&o.by===p)?.y,shield:p.barrier,hold};
  }
  for(const name of ['clean','dash','outside','inv','empty']){
    const {p,q,y}=arena();if(name!=='empty')layout(p,q);Object.assign(q,{x:415,y:y+(name==='outside'?74:0)});
    let passive=0;const old=gainMeter;gainMeter=(o,n,...args)=>{if(o===p&&n===5)passive++;return old(o,n,...args);};
    p.buf.beam=6;let hold;
    try{
      hold=go(130,()=>{if(name==='dash')Object.assign(q,{x:415,y,state:'dash',t:0,dashDir:0,dashY:0});
        if(name==='inv')q.inv=60;});
    }finally{gainMeter=old;}
    r['f'+name]={loss:500-q.hp,hold,cd:p.cdMax.beam,passive,arms:G.hk.filter(o=>[3,4].includes(o.r)&&o.by===p).map(o=>o.r)};
  }
  for(const name of ['both','outer','sword','empty','late','guard']){
    const {p,q,y}=arena();q.x=720;if(name==='sword')cast(p,'gale',49);else if(name!=='empty')layout(p,q);
    Object.assign(q,{x:name==='both'?380:408,y:y+(name==='late'?-85:name==='both'?18:0),inv:name==='guard'?130:0});
    p.buf.ult=6;let active=0,scoped=false;
    const hold=go(140,i=>{if(q.hp<500)active++;scoped||=!!new18UltCueView();if(i===80&&name==='late')q.y=y;});
    r['i'+name]={loss:500-q.hp,hold,scoped,active,arms:G.hk.filter(o=>[3,4].includes(o.r)&&o.by===p).length,state:p.state};
  }
  return r;
 });
 console.log(JSON.stringify(out,null,2));A.deepEqual(errors,[]);
 const eq=(v,h)=>A.ok(Math.abs(v-h)<1e-6,v+' != '+h);
 eq(out.gale.loss,8);eq(out.root.loss,10);eq(out.vac.loss,4);A.equal(out.vac.shield,8);A.notEqual(out.root.stored,out.gale.stored);
 for(const [k,cd] of [['gale',390],['root',510],['vac',600],['fclean',840]])A.equal(out[k].cd,cd,k);
 for(const k of ['fclean','fdash']){eq(out[k].loss,18);A.deepEqual(out[k].arms,[4]);A.equal(out[k].passive,1);}
 for(const k of ['foutside','finv','fempty'])eq(out[k].loss,0);
 A.equal(out.fempty.hold,false);
 for(const [k,n] of [['iboth',35],['iouter',29],['isword',29],['iempty',21],['ilate',0],['iguard',0]]){eq(out[k].loss,n);A.equal(out[k].hold,false);A.ok(out[k].scoped);A.equal(out[k].state,'idle');}
 A.equal(out.iboth.arms,0);
 console.log('PASS Gilgamesh Q/E distinct weapon staging, R shield, F recall space rules, I one-cap snapshot and passive');
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
