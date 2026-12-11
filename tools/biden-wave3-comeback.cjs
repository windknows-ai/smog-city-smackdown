const assert=require('node:assert/strict'),P=require('puppeteer-core'),fs=require('fs');
const url=process.argv[2];assert.equal(new URL(url).hostname,'127.0.0.1');
(async()=>{const b=await P.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:')?r.continue():r.abort());
await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
const rows=await p.evaluate(()=>{
 const all=[];
 for(const versus of [true,false]){
   toTitle();startTraining('biden',versus);Object.assign(G.training,{invincible:false,noCooldown:false,sparring:false,collapsed:true});
   const q=ME=G.players[0],e=G.training.target;
   const fire=()=>{
      Object.assign(q,{hp:5,maxHp:150,z:0,face:1,state:'idle',inv:0,downT:0,ko:false,cbD:0,barrier:0,ward:0,vaccineT:0,againT:0,hardStun:0,stun:0});
      if(versus)hkHit(e,q,{dmg:100,kb:0},-1);
      else hurtPlayer(q,100,-1,false,{},e);
      return [q.hp,q.inv,q.comeback??null,q.state];
   }
   const first=fire(),second=fire(),third=fire();G.wave++;const nextWave=fire();all.push({versus,first,second,third,nextWave});
 }return all;
});
assert.deepEqual(errors,[]);
const pv=rows[0],pe=rows[1];
assert.ok(pv.first[0]<=0&&pv.second[0]<=0,JSON.stringify(rows));
assert.equal(pe.first[0],38,JSON.stringify(rows));assert.equal(pe.first[1],120,JSON.stringify(rows));assert.equal(pe.second[0],1,JSON.stringify(rows));assert.equal(pe.second[2],pe.first[2],JSON.stringify(rows));assert.ok(pe.third[0]<=0,JSON.stringify(rows));assert.equal(pe.nextWave[0],38,JSON.stringify(rows));assert.notEqual(pe.nextWave[2],pe.first[2],JSON.stringify(rows));
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(rows,null,2));
console.log(JSON.stringify(rows));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
