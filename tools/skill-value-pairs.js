'use strict';
// Reproduce the paired checks in the real game loop, without editing damage or bypassing caps.
const fs=require('node:fs'),assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try {
 const page=await b.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await page.goto(process.argv[2]||'http://127.0.0.1:53054/',{waitUntil:'load'});
 const report=await page.evaluate(()=>{
 const rd=n=>Math.round(n*100)/100;
 const advance=(n)=>{for(let i=0;i<n;i++)step();};
 const keys=['gale','root','vac','beam','ult'];
 function boot(hero,pvp,lv,element){
   toTitle();startTraining(hero,pvp);
   Object.assign(G.training,{collapsed:true,noCooldown:false,unlimitedEnergy:false,invincible:false,level:lv});
   const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(p,{x:255,y,z:0,vx:0,vy:0,face:1,inv:0,state:'idle',meter:260,mdI:element,mdT:0,el:MD_EL[element],ultCool:0,ultRecovery:0});
   Object.assign(e,{x:475,y,z:0,vx:0,vy:0,inv:0,state:pvp?'idle':'move',hp:5000,maxHp:5000});
   return [p,e];
 }
 function use(p,k){
   const start=p.meter;
   p.buf[k]=6;
   if(k==='ult'){p.meter=ultCost(1,p); const budget=p.meter; step();return rd(budget-p.meter);}
   trySkills();return rd(start-p.meter);
 }
 function hold(e,p,x){e.x=x;e.y=p.y;e.vx=0;e.vy=0;}
 let rows=[],timers=[];
 for(const pvp of [true,false])for(const lv of pvp?[1]:[1,3]){
   const cfg=[['Q',0,'gale',400],...MD_EL.map((el,i)=>['E '+el,i,'root',475]),['F fewer elements',3,'beam',475],['F 3 elements',3,'beam',475],['Ultimate',3,'ult',475]];
   for(const [move,i,k,x] of cfg){
     const pair=[];
     for(const buff of [false,true]){
       let rng=413313;const origRandom=Math.random;Math.random=()=>((rng=(Math.imul(1664525,rng)+1013904223)>>>0)/4294967296);
       try {
         const [p,e]=boot('mendeleev',pvp,lv,i);
         hold(e,p,x);
         let r=null,boostFrames=null;
         if(buff){r=use(p,'vac');advance(18);boostFrames=p.catT-G.frame;}
         else advance(18);
         hold(e,p,x);p.mdMix=move==='F fewer elements'?{}:{steel:G.frame,flow:G.frame,nature:G.frame};
         let spent=use(p,k), cooldown=k==='ult'?p.ultCool:p.cds[k], hit=[], root=[], before=e.hp;
         for(let f=0;f<340;f++){
           hold(e,p,x);const hp=e.hp,m=p.meter;step();
           if(k==="ult"){if(m>p.meter&&!spent)spent=rd(m-p.meter);cooldown=Math.max(cooldown,p.ultCool);}
           if(hp-e.hp>0.001)hit.push({damage:rd(hp-e.hp),buff:p.catT>G.frame});
           if(e.rooted>0)root.push(f);
         }
         pair.push({damage:rd(before-e.hp),hit,spent,cooldown,rootFrames:root.length,r,boostFrames});
       }finally{Math.random=origRandom;}
     }
     rows.push({mode:pvp?'PvP':'PvE',lv,move,cap:pvp?pvpMaxCastDamage('mendeleev',k):null,without:pair[0],with:pair[1]});
   }
   for(const castR of [false,true]){
     const [p,e]=boot('mendeleev',pvp,lv,3);
     p.cds.gale=200;p.cds.root=200;p.cds.beam=200;p.ultCool=200;
     const spent=castR?use(p,'vac'):0;
     const rd0=p.cds.vac, meter0=p.meter;
     advance(5);
     timers.push({mode:pvp?'PvP':'PvE',lv,castR,spent,rCooldown:rd0,buffRemaining:p.catT? p.catT-G.frame:0,
        fixedEnergyDelta:rd(p.meter-meter0),other:[p.cds.gale,p.cds.root,p.cds.beam,p.ultCool]});
   }
 }
 const edison=[];
 for(const mode of [true,false])for(const [slot,x] of [['gale',380],['root',455],['vac',310],['beam',455]]){
   const pair=[];
   for(const armed of [false,true]){
     const original=Math.random; let seed=470023;
     Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
     try{
     const [p,e]=boot('edison',mode,1,0);
     hold(e,p,x);
     advance(12); hold(e,p,x); p.sweatArm=armed;p.sweat=0;
     const used=use(p,slot),cd=p.cds[slot], hp=e.hp;
     let tokenWasEmpowered=false, gridActive=false;
     for(let f=0;f<270;f++){
       hold(e,p,x);step();tokenWasEmpowered ||= !!p.srcTok?.perspiration;
       gridActive ||= p.gridT>G.frame;
     }
     pair.push({damage:rd(hp-e.hp),used,cd,tokenWasEmpowered,gridActive,stillArmed:!!p.sweatArm});
     }finally{Math.random=original;}
   }
   edison.push({mode:mode?'PvP':'PvE',slot,without:pair[0],with:pair[1]});
 }
 const inventory=CLASS_ORDER.flatMap(hero=>{
   const c=classOf({cls:hero});
   return keys.map((slot,i)=>({hero,slot,id:i===4?(c.ult||'Ultimate'):c.sk[i][0],
      kind:i===4?'ULT':c.sk[i][5],cap:pvpMaxCastDamage(hero,slot),
      baseEnergy:i===4?null:(c.sk[i][3]||0),baseCooldown:i===4?360:c.sk[i][2]}));
 });
 const copy={};
 for(const lang of ['zh','en']){
   setLang(lang);
   copy[lang]=[matchSkillText('mendeleev',2,true).intro,matchSkillText('mendeleev',2,false).body,L(classOf({cls:'mendeleev'}).tips[2])];
 }
 return {rows,timers,inventory,edison,copy};
 });
 assert.deepEqual(errors,[]);
 if(process.argv.includes('--verify-copy')){
   for(const text of report.copy.zh)assert.match(text,/大招.*(不变|不受影响)/);
   for(const text of report.copy.en)assert.match(text,/not Ultimate|Ultimate (cooldown is )?unchanged|does not shorten the Ultimate cooldown/);
 }
 for(const row of report.edison){
   if(row.slot==='gale'||row.slot==='vac'){
     assert.equal(row.with.damage,0);
     assert.equal(row.with.tokenWasEmpowered,false);
     assert.equal(row.with.stillArmed,true,'rank-I utility should keep Sweat for a damaging cast');
   } else {
     assert.equal(row.with.tokenWasEmpowered,true,'armed state reached the real damaging source');
     if(row.slot==='root')assert.ok(row.with.damage>row.without.damage);
   }
 }
 assert.equal(report.inventory.length,255);
 assert.equal(report.rows.length,27);
 assert.ok(report.rows.filter(r=>r.move==="Ultimate").every(r=>r.without.spent>0&&r.without.cooldown>0),"ultimate cost and cooldown captured after PvP commit");
 assert.equal(report.timers.length,6);
 for(const r of report.rows.filter(r=>r.mode==='PvP'))for(const result of [r.without,r.with])
   assert.ok(result.damage<=r.cap+.02,JSON.stringify(r));
 assert.ok(report.rows.filter(r=>r.mode==='PvE').some(r=>r.with.damage>r.without.damage),'PvE positive control');
 assert.ok(report.timers.find(t=>t.mode==='PvP'&&t.castR).other[0]<report.timers.find(t=>t.mode==='PvP'&&!t.castR).other[0],'PvP R cooldown effect');
 for(const r of report.rows)console.log(r.mode,r.lv,r.move,'cap',r.cap,'HP',r.without.damage,'=>',r.with.damage,'cost/cd',r.with.spent,r.with.cooldown,'root',r.without.rootFrames,r.with.rootFrames);
 console.log('Edison',JSON.stringify(report.edison));
 console.log('Cooldown pairs',JSON.stringify(report.timers));
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(report,null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
