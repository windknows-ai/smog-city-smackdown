const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1});
async function run(url,expect){await p.goto(url);
if(expect){await p.evaluate(()=>warmCombatFighter('wukong'));await p.waitForFunction(()=>SPR.wukong?.naturalWidth&&SPRK.wukong?.[2]?.naturalWidth&&['wu-hair-cast','wu-double-rush','wu-heaven-raise','wu-heaven-slam'].every(fxOk),{polling:65,timeout:12000});}
return await p.evaluate(expect=>{
const out={};const check=(x,m)=>{if(!x)throw Error(m)};
const body=(pvp,dx,dy=0,E=300,dir=1)=>{
 toTitle();startTraining('wukong',pvp);Object.assign(G.training,{level:1,invincible:false,freeEnergy:false,noCooldown:false});
 const me=G.players[0],foe=G.training.target,x=480,y=(GT+GB)/2;
 Object.assign(me,{x,y,z:0,vx:0,vy:0,vz:0,state:'idle',face:dir,meter:E,inv:0});
 Object.assign(foe,{x:x+dir*dx,y:y+dy,z:0,hp:900,maxHp:900,inv:0});ME=me;return {me,foe,x,y};
};
for(const pvp of [false,true]){
  for(const k of ['beam','ult'])for(const [dx,dy,dir] of [[85,0,1],[135,0,-1],[230,55,1],[420,0,1],[400,130,1]]){
    const {me,foe,x,y}=body(pvp,dx,dy,k==='ult'?1000:300,dir);
    if(k==='ult') me.meter=ultCost(1,me);
    const energy=me.meter;me.buf[k]=5;let seen=new Set(),h=[],deduct,cd,rendered=new Set;
    for(let j=0;j<160;j++){
      foe.x=x+dir*dx;foe.y=y+dy;const before=foe.hp;step();
      const authored=expect&&typeof CINE_PROFILE!=='undefined'&&CINE_PROFILE.wukong;
      if(authored&&j===0)check(!!G.cine===pvp, pvp?'PvP cut-in did not start':'PvE entered PvP cut-in');
      if(G.cine){
        const frozen={frame:G.frame,hp:foe.hp,meter:me.meter,cd:me.cds[k]||0};
        const n=G.cine.duration;
        for(let fr=1;fr<n;fr++){
          step();check(G.cine&&G.frame===frozen.frame&&foe.hp===frozen.hp&&me.meter===frozen.meter&&(me.cds[k]||0)===frozen.cd,'battle progressed before cut-in ended');
        }
        step();check(!G.cine,'cut-in did not resume');
      }
      if(j===0){me.buf[k]=0;deduct=+(energy-me.meter).toFixed(2);cd=me.cds[k]||0;}
      if(foe.hp<before)h.push([j,+(before-foe.hp).toFixed(4)]);
      for(const o of G.hk){if(/^(wuDouble|wuHeaven|wuImages|wuPole|wuCloud)/.test(o.kind)){
        seen.add(o.kind);
        if(expect){const rx=unpackSkillFx(packSkillFx(o));check(rx.kind===o.kind&&rx.by===o.by,'Invalid FX packet');if(o.kind==='wuDoubleFeint')check(rx.px===o.px,'Missing clone launch anchor');}
      }}
      if(expect&&j%3===0){const old=ctx.drawImage;ctx.drawImage=function(im,...args){for(const a of ['wu-hair-cast','wu-double-rush','wu-heaven-raise','wu-heaven-slam'])if(im===FXI[a])rendered.add(a);return old.call(this,im,...args);};try{render();}finally{ctx.drawImage=old;}}
    }
    if(expect&&k==='beam')check(seen.has('wuDoubleFeint')&&rendered.has('wu-hair-cast')&&rendered.has('wu-double-rush'),('F lacks distinct authored pose/clone '+JSON.stringify({pvp,dx,dy,dir,seen:[...seen],rendered:[...rendered]})));
    if(expect&&k==='ult')check(seen.has('wuHeavenSweep')&&seen.has('wuHeavenCrater')&&rendered.has('wu-heaven-raise')&&rendered.has('wu-heaven-slam'),'Ultimate lacks authored raise/sweep/slam');
    out[[pvp,k,dx,dy,dir].join(',')]={deduct,cd,h};
  }
  if(expect){
    for(const E of [0,49.9]){const {me}=body(pvp,100,0,E);me.buf.beam=5;step();check(me.cast!=='debutWuChange'&&me.meter===E,'F energy bypass');}
    const {me}=body(pvp,100);me.cds.beam=19;me.buf.beam=5;step();check(me.cast!=='debutWuChange','F cooldown bypass');
  }
}
return out;
},expect);}
const target=process.argv[2]||'http://127.0.0.1:51929/', baseline=process.argv[3];
const out=await run(target,true);
if(baseline)assert.deepEqual(out,await run(baseline,false),'F/U hit ticks, damage, resource/cooldown do not match the unchanged baseline');
assert.deepEqual(errs,[]);console.log(JSON.stringify({cases:Object.keys(out).length,...out},null,0));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});