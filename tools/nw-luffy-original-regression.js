const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{const B=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
const p=await B.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
const results=[];
const url=new URL(process.env.NW_LUFFY_URL||'http://127.0.0.1:53190/?newKits=luffy');
for(const q of ['',url.search]){
 await p.goto(url.origin+'/'+q);
 results.push(await p.evaluate(()=>{
  const out={};const foes=['ranger','greta','darwin','tesla','wukong'];
  for(const id of foes){
   toTitle();startTraining(id,true);
   const [a,e]=G.players;const s={x:300,y:420,hp:250,maxHp:250,barrier:0,inv:0,state:'idle',t:0,z:0,face:1};
   Object.assign(a,s);Object.assign(e,s,{x:365,face:-1});
   const k=mkSrc(a,'beam');k.cast=classOf(a).sk[3][0];
   const rows={cost:ultCost(1,a),cool:classOf(a).sk.map(r=>r[2]),cap:k.cap};
   for(const mode of ['dash','down','ordinary','independent']){
     Object.assign(e,{...s,x:365,face:-1,state:mode==='dash'?'dash':mode==='down'?'down':'idle',t:1,inv:mode==='independent'?16:0});
     const t=mkSrc(a,'beam');t.cast=k.cast;srcRun(t,()=>hkHit(a,e,{id:k.cast,dmg:30,hs:0}));
     rows[mode]=250-e.hp;
   }
   out[id]=rows;
  }return out;
 }));
}
assert.deepEqual(results[1],results[0]);for(const r of Object.values(results[0]))assert(r.dash===0&&r.down===0&&r.independent===0&&r.ordinary>0);
console.log('PASS base-51 same costs, caps, settle and established protections in five sampled original heroes with private feature on/off');
}finally{await B.close();}})().catch(e=>{console.error(e);process.exitCode=1});
