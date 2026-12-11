const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(process.argv[2]||'http://127.0.0.1:53917/');
 const rows=await p.evaluate(()=>{
  const r=[];
  for(const pv of [true,false]){
   for(const test of ['baseline','armed','guard','primed']){
     toTitle();startTraining('lubu',pv);Object.assign(G.training,{level:1,invincible:false,noCooldown:false,unlimitedEnergy:false,sparring:false,collapsed:true});
     const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
     const reset=()=>{Object.assign(a,{x:420,y,face:1,z:0,inv:0,state:'idle',vx:0,vy:0});Object.assign(e,{x:454,y,face:-1,z:0,inv:0,state:'idle',hp:500,maxHp:500,guard:0,vx:0,vy:0});};
     const cast=(key,n)=>{G.combo=0;devPress(DEV.solo,key);step();devRelease(DEV.solo,key);for(let i=0;i<n;i++)step();};
     reset();
     if(test==='guard'||test==='armed'){cast('vac',19);reset();}
     if(test==='guard')e.guard=70;
     if(test==='primed'){cast('light',65);reset();cast('light',65);reset();}
     const pre=a.sigK,win=a.sigT-G.frame,h=e.hp;
     cast(test==='primed'?'root':'light',48);
     const data={pv,test,before:pre,after:a.sigK,loss:h-e.hp,win,remaining:Math.max(0,a.sigT-G.frame)};
     if(test==='baseline'){reset();const h=e.hp;cast('root',48);data.baseE=h-e.hp;}
     r.push(data);
   }
  }
  return r;
 });
 console.log(JSON.stringify(rows));
 for(const pv of [true,false]){
  const a=Object.fromEntries(rows.filter(r=>r.pv===pv).map(r=>[r.test,r]));
  assert.ok(a.baseline.loss>0&&a.armed.win>100&&a.armed.remaining===0&&Math.abs(a.armed.loss/a.baseline.loss-1.35)<.001,JSON.stringify(a));
  assert.equal(a.primed.before,2);assert.equal(a.primed.after,0);assert.ok(Math.abs(a.primed.loss/a.baseline.baseE-1.2)<.001,JSON.stringify(a));
  if(pv)assert.ok(a.guard.remaining>0&&a.guard.loss<a.baseline.loss,JSON.stringify(a));
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
