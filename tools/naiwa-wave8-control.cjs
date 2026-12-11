'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const page=await b.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;Math.random=()=>.411;});await page.goto(process.argv[2]||'http://127.0.0.1:53933/');
 const rows=await page.evaluate(()=>{
  CINE_PROFILE.naiwa=undefined;const out=[];
  for(const [pvp,lv,key,z,short] of [[true,1,'vac',0,false],[false,1,'vac',0,false],[true,1,'vac',0,true],[false,1,'vac',170,false],[true,1,'gale',0,false],[true,1,'gale',180,false],[false,1,'gale',180,false],[true,1,'beam',0,false],[true,1,'beam',180,false],[false,3,'beam',0,false],[false,3,'beam',180,false]]){
   toTitle();startTraining('naiwa',pvp);Object.assign(G.training,{level:lv,invincible:false,freeEnergy:false,noCooldown:false,collapsed:true});G.truck=null;G.truckT=99999;
   const [p]=G.players,e=G.training.target,y=(GT+GB)/2,dx=key==='gale'?258:key==='vac'?70:155;
   Object.assign(p,{x:350,y,z:0,face:1,hp:500,maxHp:800,meter:150,state:'idle',vx:0,vy:0,vz:0,inv:0});
   Object.assign(e,{x:350+dx,y,z,face:-1,hp:800,maxHp:800,inv:0,state:pvp?'idle':'move',trainingDummy:true,vx:0,vy:0,vz:0,pinUntil:0,stun:0});
   const o={pvp,lv,key,z,short,hit:null,root:null,mobility:null,expiry:null,visual:null};
   let end=0;
   p.buf[key]=5;
   for(let i=0;i<205;i++){
    if(z)Object.assign(e,{z,vz:0});if(short)e.y=y+([13,14].includes(i)?0:90);const before=e.hp,f=G.frame;
    G.props=[];G.mols=[];step();if(!i)p.buf[key]=0;
    if(e.hp<before&&o.hit===null)o.hit=G.frame;
    if(G.frame!==f&&o.root===null&&e.pinUntil>G.frame){o.root=G.frame;o.expiry=e.pinUntil;o.visual=G.hk.find(q=>q.kind==='milk'&&q.a===NAIWA_ART.M.pin&&q.tg===e)?.life;}
    if(G.frame!==f&&o.hit!==null&&o.mobility===null&&G.frame>o.hit&&['idle','walk','move','windup'].includes(e.state))o.mobility=G.frame-o.hit;
   }
   out.push(o);
  }
  return out;
 });
 console.log(JSON.stringify(rows));assert.deepEqual(errs,[]);
 for(const r of rows.filter(x=>x.key==='vac'&&!x.z)){assert.equal(r.expiry-r.root,90,JSON.stringify(r));assert.equal(r.visual,90);}
 for(const r of rows.filter(x=>x.z)){assert.equal(r.hit,null,JSON.stringify(r));assert.equal(r.root,null);}
 assert.ok(rows.filter(x=>['gale','beam'].includes(x.key)&&!x.z).every(x=>x.hit!==null));
 const strong=rows.find(x=>!x.pvp&&x.lv===3&&x.key==='beam'&&!x.z);
 assert.ok(strong.mobility>=90,JSON.stringify(strong));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
