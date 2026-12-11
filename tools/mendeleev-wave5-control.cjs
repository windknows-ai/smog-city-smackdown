'use strict';
const A=require('node:assert/strict'),PW=require('puppeteer-core');
(async()=>{
 const b=await PW.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const page=await b.newPage();await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;let s=51636;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);});await page.goto(process.argv[2]||'http://127.0.0.1:52660/');
 const out=await page.evaluate(()=>{
  const out={control:{},value:{}};const y=(GT+GB)/2;
  function reset(pvp,el=2,rank=1){
   toTitle();startTraining('mendeleev',pvp);
   Object.assign(G.training,{level:rank,invincible:false,freeEnergy:false,noCooldown:false,collapsed:true,sparring:false});if(pvp)G.pvp.teams=false;
   G.props=[];G.truck=null;G.truckT=99999;
   const a=ME=G.players[0],e=G.training.target;
   Object.assign(a,{x:255,y,z:0,face:1,inv:0,hp:650,maxHp:650,meter:170,mdI:el,mdT:0,el:MD_EL[el]});
   Object.assign(e,{x:475,y,z:0,face:-1,inv:0,hp:650,maxHp:650,vx:0,vy:0,vz:0,state:pvp?'idle':'move',t:0,stun:0,hardStun:0,pinUntil:0,pvpSkillStunUntil:0,rooted:0,cd:99999,spCd:99999,cbD:0});
   return {a,e};
  }
  function tick(n){while(n-->0)step();}
  function keys(id,n=1){devPress(DEV.solo,id);tick(n);devRelease(DEV.solo,id);}
  for(const [pv,skill,kind,rank] of [[false,'gale','ordinary',1],[false,'gale','boss',1],[true,'gale','ordinary',1],[false,'root','ordinary',1],[false,'root','boss',1],[true,'root','ordinary',1],[true,'root','outer',1],[false,'root','outer',1],[false,'beam','ordinary',3],[false,'beam','boss',3],[true,'beam','ordinary',1],[true,'beam','outer',1],[false,'beam','outer',3]]){
    const {a,e}=reset(pv,2,rank);
    if(kind==='boss')e.T={...e.T,boss:true};if(skill==='gale')e.x=350;if(kind==='outer'){e.y=y+145;if(skill==='beam')e.x=710;}
    const start=G.frame, row=out.control[[pv,skill,kind].join('/')]={first:null,pin:0,r:0,stun:0,move:null,firstDamage:null,dmg:0,outside:kind==='outer'};
    devPress(DEV.solo,skill);
    let displaced=false;
    for(let n=0;n<290;n++){
      if(n===2)devRelease(DEV.solo,skill);
      const hp=e.hp,ox=e.x,oy=e.y,oldState=e.state;step();
      const f=G.frame-start;if(f>210)break;
      if(e.hp<hp&&row.firstDamage===null){row.firstDamage=f;row.dmg=hp-e.hp;}
      const c=skill==='beam'?e.state==='hurt':pinned(e)||e.rooted>0;
      if(row.first===null&&c){row.first=f;row.pin=Math.max(0,e.pinUntil-start);row.r=e.rooted||0;row.stun=e.stun;e.trainingDummy=false;if(pv)G.training.sparring=true;}
      if(row.first!==null&&f>row.first&&(e.walking||e.state==='walk')&&(Math.abs(e.x-ox)>.0001||Math.abs(e.y-oy)>.0001)&&oldState!=='air')row.move??=f;
      if(row.first!==null&&skill==='root'&&kind==='ordinary'&&!displaced){
        // Only one received pulse. Move the target beyond future pulse geometry as
        // if displaced by an independent force, not by the victim's own input.
        e.y=y+64;displaced=true;
      }
    }
    row.playerX=a.x;row.inv=a.inv;
  }
  for(const pv of [false,true])for(const boost of [false,true]){
   const row=out.value[[pv,boost].join('/')]={};
   for(const i of [0,1,2,3,4,5,6]){
    const {a,e}=reset(pv,i<5?i:0);
    if(boost){
     a.cds.gale=220;a.cds.root=420;a.cds.beam=300;a.ultCool=190;
     keys('vac');tick(7);
     row.R??={gale:a.cds.gale,root:a.cds.root,beam:a.cds.beam,ult:a.ultCool,cat:a.catT-G.frame};
     tick(12);a.cds.root=a.cds.beam=0;a.ultCool=0;
    }else tick(20);
    const k=i<5?'root':i===5?'beam':'ult';
    if(k==='ult')a.meter=ultCost(1,a);else if(k==='beam')a.meter=50;
    const start=G.frame;keys(k);let paid=null;const hits=[];
    for(let n=0;n<440;n++){
     if(k==='beam'&&paid===null&&a.cast==='mdreact')paid=a.meter;
     const hp=e.hp;step();
     if(e.hp<hp)hits.push([G.frame-start,hp-e.hp]);
     if(G.frame-start>300)break;
    }
    row[k+i]={hits,paid,hp:650-e.hp,blind:e.blindT||0,cd:a.cds[k],forms:Object.keys(a.mdMix||{})};
   }
  }
  out.boundary={};
  for(const pv of [false,true])for(const face of [-1,1])for(const [edge,dx,dy] of [['X inside',439,0],['X outside',440,0],['Y inside',100,159],['Y outside',100,160]]){
   const {a,e}=reset(pv,0,1);a.x=face>0?165:795;a.y=GT+10;a.face=face;e.x=a.x+face*dx;e.y=a.y+dy;a.meter=50;
   keys('beam');tick(132);
   out.boundary[[pv,face,edge].join('/')]=650-e.hp;
  }
  {const {a}=reset(false,0,2);a.meter=48;keys('vac');tick(14);out.rank2=a.meter;}
  const {a}=reset(false,0);a.mdT=479;tick(1);out.cycle=[a.mdI,a.el,a.mdT];
  return out;
 });
 console.log(JSON.stringify(out));
 if(process.env.MD_BASELINE)return;
 const c=out.control;
 const q=c['false/gale/ordinary'];A.equal(q.pin-q.first,90);A.equal(q.move,q.pin);
 const qb=c['false/gale/boss'];A.equal(qb.pin-qb.first,18);
 A.equal(c['true/gale/ordinary'].first,null);A.equal(c['true/gale/ordinary'].playerX,475);
 for(const pv of ['false','true']){
  const e=c[pv+'/root/ordinary'];A.equal(e.pin-e.first,90,JSON.stringify(e));A.ok(e.move>=e.pin,JSON.stringify(e));
  A.equal(c[pv+'/root/outer'].first,null);
  A.equal(c[pv+'/beam/outer'].firstDamage,null);
 }
 A.ok(c['false/beam/ordinary'].move>=c['false/beam/ordinary'].first+90);
 A.ok(c['false/beam/boss'].stun<90);
 const p=out.value['true/true'].R,E=out.value['false/true'].R;
 A.ok(p.gale>95&&p.gale<115&&p.root>195&&p.root<220&&p.beam>135&&p.beam<160);
 A.deepEqual([E.gale,E.root,E.beam],[0,0,0]);A.equal(p.ult,E.ult);
 A.ok(out.value['true/true'].root4.hp>out.value['true/false'].root4.hp);
 A.ok(out.value['true/true'].beam5.hp>out.value['true/false'].beam5.hp);
 A.equal(out.value['true/true'].beam5.paid,0);
 A.ok(out.value['true/true'].ult6.hp<=35.0001);A.ok(out.value['true/false'].ult6.hp<=35.0001);
 for(const [k,v] of Object.entries(out.boundary))A.equal(v>0,k.endsWith('inside'),k);
 A.equal(out.rank2,68);
 A.deepEqual(out.cycle,[1,'flow',0]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
