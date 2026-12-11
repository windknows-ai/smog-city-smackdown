'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const pg=await b.newPage(),err=[];pg.on('pageerror',e=>err.push(e.message));await pg.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});await pg.goto(process.argv[2]||'http://127.0.0.1:53871/');
 const rows=await pg.evaluate(()=>{
  CINE_PROFILE.jobs=undefined;
  const reset=(pv,lv=1)=>{toTitle();startTraining('jobs',pv);Object.assign(G.training,{level:lv,invincible:false,collapsed:true,freeEnergy:false,noCooldown:false,unlimitedEnergy:false});const [p]=G.players,e=G.training.target,y=(GT+GB)/2;
   Object.assign(p,{x:430,y,z:0,vx:0,vy:0,vz:0,meter:150,hp:650,maxHp:650,face:1,inv:0,state:'idle'});Object.assign(e,{x:548,y,z:0,vx:0,vy:0,vz:0,hp:650,maxHp:650,face:-1,inv:0,state:'idle'});
   ME=p;G.slow=0;return [p,e];};
  const run=n=>{for(let j=0;j<n;j++){G.mols=[];G.props=[];step();}};
  const cast=(p,s,n)=>{p.buf[s]=5;run(1);p.buf[s]=0;run(n-1);};
  const hit=(p,e,a)=>{const before=p.hp;hitPvP(p,{dmg:10,by:e,hs:1,kb:0,stun:10,el:'steel',id:'L1',...a},-1);return +(before-p.hp).toFixed(5);};
  const ward=[];
  for(const kind of ['no-ward','clean','guard','ultimate','f','expired']){
   const [p,e]=reset(true);
   if(kind!=='no-ward')cast(p,'vac',17);else run(17);
   if(kind==='expired')run(256);
   p.guard=kind==='guard'?7:0;
   const one=kind==='f'?srcRun(mkSrc(e,'beam'),()=>hit(p,e,{})):hit(p,e,kind==='ultimate'?{ult:true}:{});
   const active=G.hk.find(q=>q.kind==='rdf')?.b||0,ref=G.hk.some(q=>q.kind==='jb-refraction');
   p.guard=0;const two=hit(p,e,{});
   ward.push({kind,one,two,ref,active});
  }
  const solo=[];
  for(const slot of ['vac','beam'])for(const lv of [1,3]){
   const [p,e]=reset(false,lv);e.state='move';const old=e.hp;
   let hitAt,active,free;
   p.buf[slot]=5;
   for(let j=0;j<270;j++){
    const last=G.frame;run(1);if(j===0)p.buf[slot]=0;
    if(G.frame===last)continue;
    if(slot==='vac'&&e.pinUntil>G.frame&&hitAt===undefined){hitAt=G.frame;active=e.pinUntil-G.frame;}
    if(slot==='beam'&&e.hp<old&&hitAt===undefined){hitAt=G.frame;active=e.stun||0;}
    if(hitAt!==undefined&&G.frame>hitAt&&free===undefined){
      if(slot==='vac'&&!(e.pinUntil>G.frame))free=G.frame-hitAt;
      if(slot==='beam'&&['move','windup','recover'].includes(e.state))free=G.frame-hitAt;
    }
   }
   solo.push({slot,lv,hitAt,active,free});
  }
  const approach=[];
  for(const mob of ['gob','golem']){
   const [p]=reset(false,3),e=mkEnemy(mob,1);if(!e?.T)throw Error(mob);
   G.enemies=[e];Object.assign(e,{x:p.x+143,y:p.y,z:0,state:'move',vx:0,vy:0,vz:0,cd:9999,trainingDummy:false,hp:900,maxHp:900});
   cast(p,'vac',7);
   const end=e.pinUntil,armed=end>G.frame,x=e.x;let delta=0;
   for(let j=0;j<85&&G.frame<end-1;j++){run(1);delta=Math.max(delta,Math.abs(e.x-x));}
   const ex=e.x;run(15);approach.push({mob,armed,delta,after:+Math.abs(e.x-ex).toFixed(4),hp:e.hp});
  }
  return {ward,solo,approach};
 });
 console.log(JSON.stringify(rows));assert.deepEqual(err,[]);
 const [base,clean,guard,ult,f,expired]=rows.ward,at=(slot,lv)=>rows.solo.find(a=>a.slot===slot&&a.lv===lv);
 assert.equal(+((clean.one/base.one).toFixed(3)),.7,'PvP field must help in a solo 1v1 against a standard attacking opponent');
 assert.equal(clean.two,base.two,'field may reduce only one qualifying hit');assert.equal(clean.ref,true,'show absorbed hit');
 assert.equal(guard.active,1,'guard should not consume the independent field');assert.equal(ult.active,1,'ultimate must bypass ward');assert.equal(f.active,1,'F must bypass ward');assert.equal(expired.one,base.one);
 assert.equal(at('vac',3).active,90,'rank-III ordinary PvE root');assert.equal(at('vac',3).free,90,'actual movement bind expires at 90');
 assert.ok(at('beam',3).free>=90,'rank-III ordinary grounded F advertised stagger does not last 90');
 const g=rows.approach[0];assert.equal(g.armed,true,'actual approaching gob bound');assert.ok(g.delta<.01&&g.after>1,'mob must walk again after root, not simply show a flag');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
