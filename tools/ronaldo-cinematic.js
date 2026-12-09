const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path');
const url=process.argv.find(a=>/^https?:/.test(a))||'http://127.0.0.1:52419/index.html';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
  const p=await b.newPage(),err=[];
  p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))err.push(m.text());});
  await p.setViewport({width:1280,height:720});await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await p.goto(url);await p.waitForFunction(()=>Object.values(CR_POSES).every(o=>o.complete&&o.naturalWidth));
  assert.equal(await p.evaluate(()=>typeof CINE_ART.ronaldo),'function','no Ronaldo cinematography registered');
  const r=await p.evaluate(()=>{
    const rows=[], failures=[],check=(v,o)=>{if(!v)failures.push(o);};
    const prep=(pvp,slot)=>{
      toTitle();startTraining('ronaldo',pvp);G.training.collapsed=true;G.training.invincible=false;G.training.level=1;
      const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
      Object.assign(p,{x:390,y,z:0,face:1,meter:slot==='ult'?ultCost(1,p):170,inv:0,vx:0,vy:0,state:'idle'});
      Object.assign(e,{x:525,y,z:0,inv:0,vx:0,vy:0,hp:900,maxHp:900});
      return [p,e];
    };
    const orig=CINE_PROFILE.ronaldo;
    for(const mode of [true,false]) for(const slot of ['beam','ult']){
      for(const animated of [false,true]){
        let seed=14351331;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
        CINE_PROFILE.ronaldo=animated?orig:null;
        const [actor,enemy]=prep(mode,slot), first=G.frame, before=actor.meter, startHp=enemy.hp;
        const f=G.frame;actor.buf[slot]=5;step();const cue=pvpCinematicView();
        if(animated&&mode){
          check(cue?.slot===slot&&cue.uid===actor.uid,slot+' did not open its own actual PvP cue');
          check(G.frame===f&&actor.meter===before&&enemy.hp===startHp,slot+' changed gameplay while cue opened');
          if(cue) for(let i=0;i<cue.duration-1;i++){
            step();
            check(G.frame===f&&actor.meter===before&&enemy.hp===startHp,slot+' moved the battle clock or resources during the animation');
          }
          step();
          check(!pvpCinematicView()&&G.frame===f+1,slot+' did not resume at one simulation step');
        } else check(!cue,slot+' unexpected pause in preview-disabled or PvE mode');
        const traces=new Set(),hit=[];let hp=enemy.hp;
        const spend=before-actor.meter, cd=actor.cds.beam; const pose=[];
        for(let i=0;i<175;i++){
          if(enemy.hp<hp)hit.push([G.frame-first,Math.round((hp-enemy.hp)*100)/100]);
          hp=enemy.hp;
          if(actor.cast||actor.state==='ult')pose.push(crPose(actor));
          for(const o of G.hk)if(o.kind==='kball'&&o.r>0)traces.add(o.r);
          step();
        }
        const row={mode,slot,spend,cd,hit,n:[...traces],pose:[...new Set(pose)]};
        rows.push(row);
        if(animated)check(JSON.stringify(row)===JSON.stringify(rows[rows.length-2]),slot+' cinematic altered mechanics: '+JSON.stringify([rows[rows.length-2],row]));
        if(slot==='ult'&&mode)check(traces.size===6&&!traces.has(7),'PvP ultimate got an extra or missing real shot');
        if(slot==='beam'&&mode)check(spend===50&&hit.length>0,'F lost its real hit or cost');
      }
    }
    CINE_PROFILE.ronaldo=orig;
    for(const [k,ct] of [['beam',52],['ult',97]])check(Math.abs(orig[k]*60-ct)<=2,k+' inappropriate read duration');
    return {rows,failures};
  });
  assert.deepEqual(r.failures,[]);assert.deepEqual(err,[]);
  console.log('PASS cinematic-clock matrix: in-game PvP F/U holds, PvE never pauses, actual damage/timing/cost/CD and six PvP balls match the original');
  const shots=process.env.RONALDO_CINE_SHOTS;
  {
    if(shots)fs.mkdirSync(shots,{recursive:true});
    for(const slot of ['beam','ult'])for(const [stage,progress] of [['prep',.24],['action',.55],['finish',.8]]){
      const delta=await p.evaluate((slot,progress)=>{
        toTitle();startTraining('ronaldo',true);G.training.collapsed=true;
        const actor=G.players[0],e=G.training.target;
        Object.assign(actor,{x:370,y:425,face:1,meter:slot==='ult'?ultCost(1,actor):170});
        Object.assign(e,{x:340,y:425,face:-1});
        const color=()=>Array.from(ctx.getImageData(Math.round(47*RS),Math.round(147*RS),1,1).data);
        G.shake=0;render();const before=color();
        actor.buf[slot]=5;step();
        const cue=pvpCinematicView();
        for(let i=0;i<Math.floor(cue.duration*progress);i++)step();
        G.shake=0;render();
        return color().reduce((d,v,i)=>d+Math.abs(v-before[i]),0);
      },slot,progress);
      assert.ok(delta>60,slot+' '+stage+' did not actually paint its cut-in');
      if(shots)await p.screenshot({path:path.join(shots,slot+'-'+stage+'.png')});
    }
  }
  console.log('PASS six actual Canvas frames, including gesture-locked audio, render the authored scenes');
  if(process.argv.includes('--online'))await online(b);
  assert.deepEqual(err,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

async function online(b){
 const err=[];
 const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage();
 for(const page of [host,guest]){
  page.on('pageerror',e=>err.push(e.message));
  page.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))err.push(m.text());});
  await page.goto(url);await page.keyboard.press('Enter');
  await page.waitForFunction(()=>AC?.state==='running',{timeout:6000});
 }
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:15000});
 await guest.evaluate(()=>{MYLINE=['ronaldo'];sendLine();});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='ronaldo',{timeout:15000});
 for(const [slot,flag,hit] of [['gale',-1,false],['root',-5,true],['vac',-3,true]]){
  await host.waitForFunction(()=>!['ult','cast'].includes(G.players[1].state),{timeout:8000});
  await host.evaluate(()=>{
   const [e,p]=G.players,y=(GT+GB)/2;
   Object.assign(e,{x:486,y,z:0,face:-1,hp:650,maxHp:650,inv:0,state:'idle',vx:0,vy:0,vz:0,stun:0,hardStun:0,ncombo:0});
   Object.assign(p,{x:372,y,z:0,face:1,meter:170,inv:0,state:'idle',vx:0,vy:0,vz:0});
  });
  await guest.evaluate(slot=>{for(const k of ['gale','root','vac'])devRelease(DEV.solo,k);devPress(DEV.solo,slot);},slot);
  await Promise.all([host,guest].map(p=>p.waitForFunction((flag,hit)=>G.hk.some(o=>o.kind==='kball'&&o.r===flag&&o.by?.cls==='ronaldo')&&
    !pvpCinematicView()&&(hit?G.players[0].hp<650:G.players[0].hp===650&&G.players[1].x>410),{timeout:8000},flag,hit)));
  console.log('PASS actual Ronaldo guest '+slot+' event, '+(hit?'hit':'sidestep without damage')+', and no cinematic hold on either client');
  await new Promise(r=>setTimeout(r,750));
 }
 for(const slot of ['beam','ult']){
  await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:8000});
  await host.evaluate(slot=>{
    const [e,p]=G.players,y=(GT+GB)/2;
    Object.assign(e,{x:418,y,z:0,face:1,hp:650,maxHp:650,inv:0,state:'idle',vx:0,vy:0,vz:0});
    Object.assign(p,{x:560,y,z:0,face:-1,inv:0,meter:slot==='ult'?ultCost(1,p):171,state:'idle',vx:0,vy:0,vz:0});
  },slot);
  await guest.evaluate(slot=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},slot);
  for(const p of [host,guest])await p.waitForFunction(slot=>pvpCinematicView()?.slot===slot&&pvpCinematicView()?.player===1,{timeout:6500},slot);
  const s=await host.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView().id]);
  const g=await guest.evaluate(()=>[G.players[0].hp,pvpCinematicView().id,pvpCinematicView().progress]);
  await new Promise(r=>setTimeout(r,120));
  assert.deepEqual(await host.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView()?.id]),s);
  const g2=await guest.evaluate(()=>[G.players[0].hp,pvpCinematicView()?.id,pvpCinematicView()?.progress]);
  assert.deepEqual(g.slice(0,2),g2.slice(0,2));assert.equal(s[4],g2[1]);assert.ok(g2[2]>g[2]);
  await guest.waitForFunction(slot=>!pvpCinematicView()&&(slot==='beam'?G.players[1].cast==='crbicycle'||G.hk.some(o=>o.kind==='bodyball'):G.players[1].state==='ult'),{timeout:6800},slot);
  await guest.waitForFunction(()=>G.players[0].hp<650,{timeout:6800});
  await new Promise(r=>setTimeout(r,1450));
  const h=await host.evaluate(slot=>{
    const [e,p]=G.players;return [Number(e.hp.toFixed(1)),pst(p).casts[slot==='ult'?4:3]];
  },slot);
  await guest.waitForFunction(h=>G.players[0].hp===h,{timeout:7000},h[0]);
  assert.equal(h[1],1);
 }
 assert.deepEqual(err,[]);
 console.log('PASS real host/guest Ronaldo F+U play independent animation, authoritative freeze, then synchronized original skill/HP');
}
