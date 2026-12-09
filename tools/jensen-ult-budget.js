'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 const [url,out]=process.argv.slice(2);await page.goto(url||'http://127.0.0.1:53054/');
 const data=await page.evaluate(()=>{
 const cases=[];const rd=x=>Math.round(x*100)/100;
 for(const pvp of [false,true])for(const el of ['energy','flow','nature'])for(const fixture of ['standing','leave-before-third','protected-third']){
  toTitle();startTraining('jensen',pvp);Object.assign(G.training,{level:1,collapsed:true,invincible:false,noCooldown:false,unlimitedEnergy:false});
  const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
  Object.assign(p,{x:310,y,face:1,z:0,vx:0,vy:0,inv:0,meter:ultCost(1,p),state:'idle'});
  Object.assign(e,{x:475,y,z:0,vx:0,vy:0,inv:0,state:pvp?'idle':'move',el,hp:800,maxHp:800});
  const seen=new Set(),dispatch=[];let cd=0,spent=null,hold=0;
  p.buf.ult=5;
  for(let i=0;i<340;i++){
   const rack=G.hk.find(x=>x.kind==='racks');
   if(rack?.t===75&&fixture==='leave-before-third')e.x=955;
   if(rack?.t===77&&fixture==='protected-third')e.inv=12;
   const hp=e.hp, m=p.meter, frame=G.frame;step();
   if(G.cine&&frame===G.frame)hold++;
   if(p.ultCool>0&&spent===null)spent=rd(m-p.meter);
   cd=Math.max(cd,p.ultCool);
   for(const o of G.hk) if(o.kind==='jh-dispatch'&&!seen.has(o.a)){
    seen.add(o.a);dispatch.push({job:o.a,at:rack?.t,found:!!o.b,damage:rd(hp-e.hp)});
   }
  }
  cases.push({pvp,el,fixture,spent,cd,hold,dispatch,total:rd(800-e.hp)});
 }
 const copy={};
 for(const l of ['en','zh']){setLang(l);copy[l]=matchUltimateTiers('jensen',true)[0].effect;}
 return {cases,copy,cap:pvpMaxCastDamage('jensen','ult'),preview:neutralPvpHit('jensen',4,25,1)};
 });
 assert.deepEqual(errors,[]);assert.equal(data.cases.length,18);
 for(const x of data.cases) assert.deepEqual(x.dispatch.map(o=>o.at),[20,50,80,110,140]);
 if(out)fs.writeFileSync(out,JSON.stringify(data,null,2));
 if(process.argv.includes('--expect-35')){
   for(const [el,total] of [['energy',35],['flow',24.5],['nature',35]]){
     const x=data.cases.find(c=>c.pvp&&c.el===el&&c.fixture==='standing');assert.equal(x.total,total,JSON.stringify(x));
   }
   assert.match(data.copy.en,/35 total neutral damage/);
   assert.match(data.copy.zh,/35 点中性伤害/);
   assert.equal(data.cap,35);
   assert.ok(data.cases.filter(c=>c.pvp&&c.fixture==='leave-before-third').every(x=>x.dispatch.filter(y=>y.found).length===2));
   assert.ok(data.cases.filter(c=>c.pvp&&c.fixture==='protected-third').every(x=>!x.dispatch[2].found&&x.dispatch[2].damage===0));
 }
 console.log(JSON.stringify(data));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
