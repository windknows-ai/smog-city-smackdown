'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),pp=require(process.env.SOLO_PUPPETEER);
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];
 p.on('pageerror',x=>errors.push(x.message));
 await p.goto(process.argv[2]||'http://127.0.0.1:54390/?soloDungeon=1&seed=2');
 await p.click('[data-dungeon-hero=wukong]:enabled');
 const probe=await p.evaluate(()=>{
  const a=G.players[0], old=a.meter;a.meter=0;
  gainMeter(a,.25,true);gainMeter(a,5,false);
  const total=a.meter;a.meter=old;
  const classes=Object.entries(CLASSES).map(([id,c])=>({id,name:c.name,skills:c.sk.map((s,i)=>({name:s[1],key:'QERF'[i],cooldowns:[1,2,3].map(rank=>[rank,skillCdFrames(s,id,rank,null,false),skillCdFrames(s,id,rank,null,true)]),cost:s[3]||0})),ult:c.ult,ultCosts:[1,2,3,4,5].map(t=>ultCost(t,{cls:id},false))}));
  const original=G.pvp;G.pvp=true;a.meter=0;gainMeter(a,5,true);const versus=a.meter;G.pvp=original;a.meter=old;
  return {total,versus,classes};
 });
 assert.ok(Math.abs(probe.total-1.05)<1e-8);assert.equal(probe.versus,5);assert.equal(probe.classes.length,51);
 for(const c of probe.classes) for(const s of c.skills) for(const [,original,changed] of s.cooldowns)assert.equal(changed-original,300);
 await p.keyboard.press('u');
 await new Promise(r=>setTimeout(r,250));
 assert.equal(await p.evaluate(()=>['grab','grabwhiff','throw','carry'].includes(G.players[0].state)),false);
 await p.evaluate(()=>{G.players[0].meter=200;G.players[0].state='idle';});
 await p.keyboard.press('q');await p.waitForFunction(()=>G.players[0].cds.gale>0);
 assert.equal(await p.evaluate(()=>G.players[0].cdMax.gale),await p.evaluate(()=>skillCdFrames(classOf(G.players[0]).sk[0],'wukong',1,G.players[0],true)));
 await p.evaluate(()=>{const a=G.players[0];RUN.ult=true;a.meter=ultCost(1,a);a.state='idle';a.z=0;});
 await p.keyboard.press('i');await p.waitForFunction(()=>G.players[0].pveUltCD>250);
 await p.evaluate(()=>{const a=G.players[0];a.meter=ultCost(1,a);a.state='idle';a.t=0;});
 const en=await p.evaluate(()=>G.players[0].meter);await p.keyboard.press('i');await new Promise(r=>setTimeout(r,180));
 assert.equal(await p.evaluate(()=>G.players[0].meter),en);assert.ok(await p.evaluate(()=>G.players[0].pveUltCD>0));
 assert.deepEqual(errors,[]);
 if(process.env.SOLO_CD_CSV){
  const rows=[['角色','ID','按键','技能','等级／档位','原 CD（秒）','新 CD（秒）','增加秒数','能耗（无装备／祝福）','常规能量倍率']];
  for(const c of probe.classes){
   for(const skill of c.skills)for(const [rank,oldCd,newCd] of skill.cooldowns)rows.push([c.name,c.id,skill.key,skill.name,rank,(oldCd/60).toFixed(3),(newCd/60).toFixed(3),5,skill.cost,'1.00 → 0.20']);
   for(const [n,cost] of c.ultCosts.entries())rows.push([c.name,c.id,'I',c.ult,n+1,0,5,5,cost,'1.00 → 0.20']);
  }
  fs.writeFileSync(process.env.SOLO_CD_CSV,'\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n'));
 }
 console.log('PASS 51-role PvE cooldown table, real Q/I/U input, recast blocked, fractional energy and unchanged PvP meter.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});