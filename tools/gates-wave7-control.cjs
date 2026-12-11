'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53903/';
(async()=>{const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>1);
 await p.goto(url,{waitUntil:'load'});
 const rows=await p.evaluate(()=>{
  CINE_PROFILE.gates=undefined;
  const results=[];
  function reset(pvp,lv,x=350,target=x+115){
   toTitle();startTraining('gates',pvp);Object.assign(G.training,{level:lv,freeEnergy:false,noCooldown:false,invincible:false,collapsed:true});const [p]=G.players,e=G.training.target,y=(GT+GB)/2;
   Object.assign(p,{x,y,z:0,face:1,hp:800,maxHp:800,meter:180,inv:0,vx:0,vy:0,vz:0,state:'idle'});
   Object.assign(e,{x:target,y,z:0,face:-1,hp:800,maxHp:800,inv:0,vx:0,vy:0,vz:0,state:pvp?'idle':'move',trainingDummy:true});
   G.mols=[];G.props=[];G.truck=null;G.truckT=99999;ME=p;return [p,e];
  }
  for(const [mode,lv,slot,extra] of [[false,3,'gale',false],[false,1,'gale',false],[false,1,'root',false],[true,1,'root',false],[true,1,'root',true],[true,1,'beam',false],[false,1,'beam',false]]){
   const [p,e]=reset(mode,lv,350,slot==='gale'?360:465),out={mode,lv,slot,extra,entered:null,resume:null,damage:[],teleports:[]},end=260;
   let after=false;
   p.buf[slot]=5;
   for(let i=0;i<end;i++){
    const old=G.frame,hp=e.hp,x=e.x;
    if(extra&&!after&&out.entered!==null&&old>=out.entered+15){after=true;hitPvP(e,{by:p,dmg:2,id:'L1',hs:1,kb:0,stun:14,el:'nature'},1);}
    G.mols=[];G.props=[];step();if(i===0)p.buf[slot]=0;
    if(G.frame!==old&&e.state==='hurt'&&out.entered===null){out.entered=G.frame;out.authored=e.stun||0;out.duration=(e.hardStun||G.frame)-G.frame;}
    if(G.frame!==old&&out.entered!==null&&out.resume===null&&G.frame>out.entered&&['move','idle','walk','windup'].includes(e.state))out.resume=G.frame;
    if(e.hp<hp&&!after)out.damage.push([G.frame,+(hp-e.hp).toFixed(4)]);
    if(Math.abs(e.x-x)>150)out.teleports.push([G.frame,e.x]);
   }
   returnRecord(out);
  }
  function returnRecord(o){o.hold=o.resume===null||o.entered===null?null:o.resume-o.entered;results.push(o);}
  return results;
 });
 console.log(JSON.stringify(rows));assert.deepEqual(errs,[]);
 const get=(mode,slot,lv=1,extra=false)=>rows.find(x=>x.mode===mode&&x.slot===slot&&x.lv===lv&&x.extra===extra);
 assert.equal(get(false,'gale',3).hold,90,'III portal ordinary hard daze');
 assert.equal(get(false,'gale',3).teleports.length,1,'one portal pair should not indefinitely bounce an enemy already teleported');
 assert.equal(get(false,'gale').entered,null,'original ordinary Q should not control');
 assert.equal(get(true,'root',1,true).hold,90,'ordinary follow-up must not erase Blue Screen real stun');
 const f=get(true,'beam');
 assert.ok(f.hold>=119,'hostile update must actually hold until its 120f install completes');
 assert.ok(f.damage[0][0]-f.entered>=119&&f.damage[0][0]-f.entered<=120,'deferred damage only at completion');
 assert.ok(get(false,'beam').damage[0][0]-get(false,'beam').entered>=119);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
