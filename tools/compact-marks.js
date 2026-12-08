const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
for(const width of [1280,844]){
 const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.setViewport({width,height:width===1280?720:390});
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});await p.goto(process.argv[2]||'http://127.0.0.1:51866/index.html');await p.waitForFunction(()=>fxOk('skill-digital'));
 const data=await p.evaluate(()=>{
  const setup=(id,versus,lv=1)=>{toTitle();startTraining(id,versus);G.training.level=lv;G.training.collapsed=true;const p=G.players[0],e=G.training.target;Object.assign(p,{x:300,y:(GT+GB)/2,face:1});Object.assign(e,{x:420,y:p.y,z:0,hp:995,maxHp:995});return [p,e];};
  const cast=(p,key)=>{DEV.solo.pressed[key]=true;for(let i=0;i<22;i++)step();};
  const hits=[];const draw=skillArt;skillArt=(key,x,y,w,h,...a)=>{hits.push({key,x,y,w,h});return draw(key,x,y,w,h,...a);};
  const scan=(key,e)=>{hits.length=0;G.shake=0;render();return {marks:hits.filter(a=>a.key===key),tag:[e.tagX??e.x,e.tagY??tagBaseY(e)]};};
  const jobs=[];
  for(const versus of [false,true]){
   const [p,e]=setup('jobs',versus);cast(p,'root');
   const remaining=e.keynoteUntil-G.frame, damage=e.keynoteK, one=G.hk.filter(o=>(o.kind==='screen'||o.kind==='tag'&&o.a===4)&&o.tg===e).length;
   const before=scan('glass-panel',e);
   const [remote]=G.hk.filter(o=>o.kind==='screen').map(o=>unpackSkillFx(packSkillFx(o)));
   if(versus&&remote){G.hk=[remote];NET.role='guest';const c=scan('glass-panel',e);jobs.push({mode:'guest',before:c,one,damage,remaining});NET.role='';}
   e.x=920;e.z=65;for(let j=0;j<2;j++)step();const moved=scan('glass-panel',e);
   for(let j=0;j<365;j++)step();
   const expired=scan('glass-panel',e);
   jobs.push({mode:versus?'pvp':'pve',before,moved,expired,one,damage,remaining});
  }
  const [j,e]=setup('jobs',false,3);
  const extra=[spawn('gob'),spawn('gob')];extra.forEach((q,i)=>Object.assign(q,{x:448+i*74,y:j.y,z:0,hp:500,maxHp:500}));
  cast(j,'root');const multi=extra.concat(e).filter(q=>q.keynoteBy===j && q.keynoteUntil>G.frame).length;
  const [g,ge]=setup('trump',false);g.meter=100;cast(g,'beam');const stamp=scan('lion-standard',ge);
  const [m,me]=setup('ponyma',true);m.meter=100;cast(m,'beam');const bubble=scan('jade-orbs',me);
  skillArt=draw;return {jobs,stamp,bubble,multi};
 });
 for(const j of data.jobs){
  assert.equal(j.one,1,'one target badge, not duplicate tags or a cover panel');
  assert.equal(j.damage,1.3);assert.ok(j.remaining>300&&j.remaining<=360);
  assert.equal(j.before.marks.length,1,j.mode);
  assert.ok(j.before.marks.every(m=>m.w<=24&&m.h<=24),j.mode+' cannot cover a fighter');
  if(j.mode==='pvp'||j.mode==='guest')assert.ok(Math.abs(j.before.marks[0].x-j.before.tag[0])>=40,'keep the overhead bars unblocked');
  if(j.moved){assert.ok(j.moved.marks.every(m=>m.x>=12&&m.x<=948));assert.equal(j.expired.marks.length,0);}
 }
 assert.equal(data.multi,3);
 for(const fixture of [data.stamp,data.bubble]){assert.ok(fixture.marks.length>0);assert.ok(fixture.marks.every(m=>m.w<=24&&m.h<=24));}
 assert.deepEqual(errs,[]);console.log('PASS',width,'one compact Jobs mark in PvE/PvP/guest, 6 s effect, tier III, moving target, other mark-only skills');await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
