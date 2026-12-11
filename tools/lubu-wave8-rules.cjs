const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
const p=await b.newPage();p.on('pageerror',e=>console.error(e.message));await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(process.argv[2]||'http://127.0.0.1:53917/');
const data=await p.evaluate(()=>{
 const result=[];
 for(const pvp of [true,false])for(const [slot,scenario] of [['gale','normal'],['root','normal'],['vac','normal'],['beam','normal'],['beam','dodge'],['beam','protected'],['beam','outside'],['beam','guard'],['beam','energy49'],['beam','boss'],['ult','normal']]){
 toTitle();startTraining('lubu',pvp);Object.assign(G.training,{invincible:false,noCooldown:false,unlimitedEnergy:false,level:1,collapsed:true,sparring:false});
 if(pvp&&scenario==='boss')continue;
 const a=G.players[0],b=G.training.target,y=(GT+GB)*.5,x=385,
 f=G.frame, energy=slot==='beam'?(scenario==='energy49'?49:50):slot==='ult'?ultCost(1,a):0,
 keys={gale:'KeyQ',root:'KeyE',vac:'KeyR',beam:'KeyF',ult:'KeyI'};
 Object.assign(a,{x,y,z:0,face:1,state:'idle',inv:0,meter:energy,sigK:0});
 const dx=scenario==='outside'?306:slot==='vac'?35:110;
 Object.assign(b,{x:x+dx,y,z:0,face:-1,inv:0,state:'idle',hp:500,maxHp:500});
 if(scenario==='boss') b.T={...b.T,boss:true};
 const s=sfx, voices=[], rows=[], pose=new Set();sfx=(id,...args)=>{voices.push(id);return s(id,...args);};
 const lock=t=>{const isF=slot==='beam'&&t>=0,scenarioGuard=isF&&scenario==='guard',scenarioDodge=isF&&scenario==='dodge';
 Object.assign(b,{x:slot==='vac'?a.x+dx:x+dx,y,z:0,face:-1,state:scenarioDodge?'dash':'idle',t:scenarioDodge?3:0,guard:scenarioGuard?30:0,inv:scenario==='protected'?8:0,vx:0,vy:0,vz:0});};
 const e=(ev,code)=>document.dispatchEvent(new KeyboardEvent(ev,{code,key:code.at(-1).toLowerCase(),bubbles:true,cancelable:true}));
 let over=null,cd=0,paid=null,castAt=null,cine=0,emp=0,rBefore=null;
 try{
  G.flash=0;G.wipe=0;e('keydown',keys[slot]);for(let i=0;i<255;i++){
   if(i===0){a.buf[slot]=6;} // deterministic fallback, the real physical input is tested in both linked peers
   if(i===1)e('keyup',keys[slot]);
   if(slot==='vac'&&i===14){rBefore=a.sigT-G.frame;devPress(DEV.solo,'light');}
   if(slot==='vac'&&i===15)devRelease(DEV.solo,'light');
   lock(i);const bh=b.hp,sf=G.frame;step();
   if(G.frame===sf&&pvpCinematicView())cine++;
   if(a.state==='cast'||a.state==='ult'){if(castAt===null){castAt=G.frame-f;paid=energy-a.meter;}pose.add(a.t);}
   if(castAt!==null&&over===null&&a.state!=='cast'&&a.state!=='ult')over=G.frame-f;
   cd=Math.max(cd,a.cds?.[slot]||0);
   if(b.hp<bh)rows.push({t:G.frame-f,loss:bh-b.hp,stun:b.stun||b.st||0,root:Math.max(0,(b.pinUntil||0)-G.frame),state:b.state});
   emp=Math.max(emp,a.sigK);
  }
 }finally{sfx=s;}
 result.push({pvp,slot,scenario,rows,voices:[...new Set(voices.filter(x=>x.startsWith('lb-')))],over,castAt,cine,paid,cd,emp,rBefore,pose:pose.size});
 }
 return result;
});
console.log(JSON.stringify(data));
for(const mode of [true,false]){
 const get=(slot,scenario='normal')=>data.find(r=>r.pvp===mode&&r.slot===slot&&r.scenario===scenario);
 for(const slot of ['gale','root','vac','beam','ult'])assert.ok(get(slot).rows.length&&get(slot).castAt!==null&&get(slot).voices.length,JSON.stringify(get(slot)));
 assert.equal(get('beam').paid,50);assert.equal(get('beam','energy49').castAt,null);assert.equal(get('beam','outside').rows.length,0);
 assert.ok(get('vac').rBefore>100&&get('vac').emp>=1);
 assert.equal(get('beam').cine>0,mode);assert.equal(get('ult').cine>0,mode);
 if(!mode){assert.ok(get('beam','boss').rows.length===1&&get('beam','boss').rows[0].root===0);}
 if(mode){assert.deepEqual(get('beam','dodge').rows.map(r=>r.loss),get('beam').rows.map(r=>r.loss));assert.equal(get('beam','protected').rows.length,0);assert.ok(get('beam','guard').rows[0].loss<get('beam').rows[0].loss);}
}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
