'use strict';
// Join the sustained DPS benchmark with the real single-cast HP loss screen.
// Both samples must be collected from the same pinned gameplay build.
const assert=require('node:assert/strict'),fs=require('node:fs');
const [dpsPath,castsPath,output]=process.argv.slice(2);
if(!dpsPath||!castsPath||!output)throw Error('Usage: node tools/roster-damage-table.js DPS_JSON CASTS_JSON CSV');
const dps=JSON.parse(fs.readFileSync(dpsPath,'utf8')), casts=JSON.parse(fs.readFileSync(castsPath,'utf8'));
assert.equal(dps.rows.length,51);assert.equal(casts.length,1020);
const fixtures=new Map(),key=r=>[r.hero,r.pvp,r.slot,r.distance].join('/');
for(const r of casts){
 assert.ok(!fixtures.has(key(r)),'duplicate '+key(r));
 fixtures.set(key(r),r);
}
const keys=['gale','root','vac','beam','ult'];
const columns=[false,true].flatMap(pvp=>keys.flatMap((slot,i)=>[90,220].map(distance=>({
 pvp,slot,distance,title:(pvp?'pvp':'pve')+'_'+['Q','E','R','F','Ult'][i]+'_hp_loss_'+distance}))));
const title=['revision','hero_id','hero_name','pvp_dps_fixed_policy_per_script_second',...columns.map(x=>x.title)];
const rows=dps.rows.map(({id,name,dps:rate})=>[dps.revision,id,name,rate.toFixed(4),...columns.map(col=>{
 const fixture=fixtures.get(key({hero:id,...col}));
 assert.ok(fixture,'missing fixture '+key({hero:id,...col}));
 return fixture.accepted?fixture.targetLoss.toFixed(3):'NA (cast not observed)';
})]);
const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
fs.writeFileSync(output,'\uFEFF'+[title,...rows].map(row=>row.map(quote).join(',')).join('\n')+'\n');
console.log(JSON.stringify({revision:dps.revision,heroes:rows.length,damageFixtures:columns.length*rows.length,dpsRuns:rows.length*dps.rounds.length,missing:rows.flat().filter(x=>String(x).startsWith('NA (')).length,output}));
