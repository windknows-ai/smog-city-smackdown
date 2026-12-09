'use strict';
// Reproduce the historical three-seed, 30-second local PvP DPS fixture.
// This is a fixed policy against a stationary default target, not max DPS or a live matchup.
const fs=require('node:fs'),assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
const [url,prefix,revision]=process.argv.slice(2);
if(!url||!prefix||!revision)throw Error('Usage: node tools/roster-pvp-dps.js URL OUTPUT_PREFIX REVISION');
(async()=>{
const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
const page=await b.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));
await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
await page.goto(url,{waitUntil:'domcontentloaded'});
const out=await page.evaluate(()=>{
 const original=Math.random, gather=gatherInputs; let held={}; gatherInputs=()=>{gather(); if(G.players[0])G.players[0].inp.held=held;}; let seed;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
 try{
   MODE='pvp';RUNON=false;Object.assign(RULES,{mode:1,fmt:1,time:0,haz:0,can:0,hp:100,dmg:100});syncPVP();
   const rounds=[51,575,12123], duration=30;
   function run(id,roll){
     seed=roll;newGame('play');G.players[0].line=[id];G.players[1].line=['ranger'];newGame('play',G.players);
     for(let i=0;i<400&&G.pvp.st!=='fight';i++)step();
     if(G.pvp.st!=='fight')throw Error('round did not start');
     G.pvp.chaos=false;G.truck=null;G.hk=[];
     const [p,d]=G.players,y=(GT+GB)/2;
     Object.assign(p,{x:376,y,inv:0,face:1,meter:120});
     Object.assign(d,{x:440,y,inv:0,face:-1,hp:9999,maxHp:9999});
     const attackStart=G.frame; let damage=0;
     for(let frame=0;frame<duration*60;frame++){
       held={}; for(const q of G.players)for(const k in q.buf)q.buf[k]=0;
       const dx=d.x-p.x, dy=d.y-p.y;
       if(['idle','walk'].includes(p.state)){
         if(Math.abs(dx)>82||Math.abs(dy)>14){
           if(Math.abs(dx)>82) held[dx<0?'left':'right']=true;
           if(Math.abs(dy)>14) held[dy<0?'up':'down']=true;
         }else{
           p.face=Math.sign(dx)||p.face;
           const sDirs=['gale','root','vac','beam'];
           if(!(p.ultCool>0)&&p.meter>=ultCost(1,p)){p.buf.ult=5;}
           else{
             // Choose the first available cast; spend real meter and retain normal cooldowns.
             const slot=sDirs.find((k,i)=>(p.meter>=(classOf(p).sk[i][3]||0))&&(
               (p.recall?.k===k && G.frame-p.recall.t>35 && G.frame-p.recall.t<180) ||
               (sigChg(p,k)>0 ? (p.chg?.[k]??sigChg(p,k))>0 : !(p.cds[k]>1))
             ));
             p.buf[slot||'light']=5;
           }
         }
       }else if(p.state==='atk'){p.buf.light=5;}
       const before=d.hp; step(); damage+=Math.max(0,before-d.hp);
       d.x=440;d.y=y;  // stationary training target; retain normal hit reactions.
       if(G.pvp.st!=='fight'||p.hp<=0||d.hp<=0)throw Error('unexpected end for '+id);
     }
     const stats=pst(p);
     if(!Number.isFinite(damage)||damage<=0)throw Error('Invalid measured damage '+id);
     return {dmg:damage,casts:stats.casts.slice(),sim:G.frame-attackStart};
   }
   return {duration,rounds,rows:CLASS_ORDER.map(id=>{const tests=rounds.map(r=>run(id,r));return {id,name:ROSTER.find(h=>h.id===id)?.name||id,tests,dps:tests.reduce((v,t)=>v+t.dmg,0)/(duration*rounds.length)};})};
 } finally {Math.random=original;gatherInputs=gather;}
});
assert.equal(out.rows.length,51);
assert.equal(new Set(out.rows.map(r=>r.id)).size,51);
assert.deepEqual(errs,[]);
assert.ok(out.rows.every(r=>Number.isFinite(r.dps)&&r.dps>0&&r.tests.length===3));
const round=n=>n.toFixed(4);
const body=out.rows.map(r=>[revision,r.id,r.name,round(r.dps),...r.tests.map(t=>round(t.dmg)),
 ...r.tests.map(t=>t.sim),...r.tests.map(t=>t.casts.join('/'))]);
const label=['revision','hero_id','hero_name','damage_per_script_second','damage_seed_51','damage_seed_575','damage_seed_12123',
 'combat_frames_51','combat_frames_575','combat_frames_12123','cast_counts_51','cast_counts_575','cast_counts_12123'];
const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
fs.writeFileSync(prefix+'.json',JSON.stringify({revision,url,scope:'local PvP no-hazards static Ranger target, fixed input, includes cinematic and hit pauses; not live PvP ranking',...out},null,2));
fs.writeFileSync(prefix+'.csv','\uFEFF'+[label,...body].map(row=>row.map(quote).join(',')).join('\n')+'\n');
console.log('Measured '+out.rows.length+' heroes × '+out.rounds.length+' seeds × '+out.duration+' script seconds; revision '+revision);
console.log(out.rows.map(r=>r.id+' '+r.dps.toFixed(2)+' '+r.tests[0].casts.join('/')+' combat frames '+r.tests[0].sim).join('\n'));
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
