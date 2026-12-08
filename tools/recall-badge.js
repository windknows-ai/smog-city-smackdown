const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});await p.goto(process.argv[2]||'http://127.0.0.1:51865/index.html');
const results=await p.evaluate(()=>{
 const y=(GT+GB)/2, setup=(id,lv,pvp)=>{toTitle();startTraining(id,pvp);G.training.collapsed=true;G.training.level=lv;
 const a=G.players[0],e=G.training.target;Object.assign(a,{x:220,y,z:0,face:1});Object.assign(e,{x:762,y,z:0,hp:999,maxHp:999});return [a,e];};
 const stepN=n=>{for(let i=0;i<n;i++)step();};
 const press=action=>{DEV.solo.pressed[action]=true;step();};
 const original=hkFx;let drops=[];
 hkFx=o=>{const fx=original(o);if(o.kind==='drop')drops.push(fx);return fx;};
 function run(key,early,lv,pvp){
   const [a]=setup('musk',lv,pvp);drops=[];const first=G.frame;
   press(key==='jet'?'gale':'root');
   if(key==='jet'){stepN(9);if(!early)for(let i=0;i<105 && a.jetX===undefined;i++)step();}
   else {stepN(18);if(!early)while(G.hk.some(o=>o.kind==='rocket'))step();}
   const before=[a.z,G.hk.some(o=>o.kind==='rocket')];
   press(key==='jet'?'gale':'root');
   const immediate=drops.length, recallState=a.state;
   if(key==='jet')DEV.solo.held.right=true;
   stepN(145);DEV.solo.held.right=false;
   const impact=key==='jet'?[a.jetX,a.jetY]:[a.falX,a.falY];
   return {key,early,lv,pvp,before,impact,immediate,recallState,drops:drops.map(o=>[o.x,o.y,o._src?.slot??null,o._src?.f??null]),frame:first};
 }
 const cases=[];for(const key of ['jet','falcon'])for(const early of [true,false])for(const [lv,pvp] of [[1,false],[3,false],[1,true]])cases.push(run(key,early,lv,pvp));
 hkFx=original;
 const [a]=setup('mendeleev',1,true);stepN(4);const icons=[],originalIco=drawIco;
 const badge=()=>G.hk.find(o=>o.kind==='mdbadge');
 const sample=o=>{icons.length=0;drawIco=(key,x,y,n,...rest)=>{icons.push([key,n]);return originalIco(key,x,y,n,...rest);};try{HKD.mdbadge.draw(o)}finally{drawIco=originalIco};return icons.slice();};
 const current=sample(badge()), remote=sample(unpackSkillFx(packSkillFx(badge())));
 a.mdI=4;a.mdT=470;stepN(1);const wrap=sample(badge());stepN(10);const rotate=sample(badge());
 return {cases,current,remote,wrap,rotate};
});
console.log(JSON.stringify(results));
for(const r of results.cases){
 assert.ok(r.early?(r.key==='jet'?r.before[0]>0:r.before[1]):(r.key==='jet'?r.before[0]===0:!r.before[1]));
 if(r.early){assert.equal(r.immediate,0,'no early explosion before the primary impact');if(r.key==='jet')assert.equal(r.recallState,'jump','queued recall must not freeze the jump');}
 assert.equal(r.drops.length,r.lv>=3?2:1,'recovery count '+r.key+' '+r.early+' '+r.lv+' '+r.pvp);
 for(const d of r.drops){assert.deepEqual(d.slice(0,2),r.impact,'recovery must use the actual landing or impact');if(r.pvp){assert.equal(d[2],r.key==='jet'?'gale':'root');assert.ok(d[3]>r.frame);}}
}
const ks=x=>x.map(x=>x[0]);
assert.deepEqual(ks(results.current),['volt','atom']);assert.ok(results.current[0][1]>results.current[1][1]);assert.deepEqual(results.remote,results.current);
assert.deepEqual(ks(results.wrap),['smogball','volt']);assert.deepEqual(ks(results.rotate),['volt','atom']);
assert.deepEqual(errs,[]);console.log('PASS early/late Musk Q/E across levels and PvP, actual impact coordinates, cast source, current and next element on guest');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
