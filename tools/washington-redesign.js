/* Washington redesign: deterministic per-slot traces + live canvas checks. Usage:
 * node tools/washington-redesign.js <URL> [--baseline|--compare FILE] [--shots DIRECTORY] [--online]
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const pw = require('puppeteer-core');
const args=process.argv.slice(2), url=args[0]||'http://127.0.0.1:8765/index.html';
const baseline=args.includes('--baseline'), arg=k=>args.includes(k)?args[args.indexOf(k)+1]:null;
const traceKeys=['boat','swave','forge','cannon','ball','soldier','army-order','army-strike'];
const shotTicks={gale:13,root:13,vac:19,beam:53,ult:105};
const visual={gale:'boat',root:'saber',vac:'frost,forge',beam:'cannon',ult:'army'};
(async()=>{
 const browser=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try {
  const page=await browser.newPage(), errs=[];
  page.on('pageerror',e=>errs.push(e.message));
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;let seed=123456789;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);});
  await page.setViewport({width:1280,height:720});
  await page.goto(url,{waitUntil:"domcontentloaded",timeout:12000});
  await page.waitForFunction(()=>SPR.washington?.complete,{polling:50,timeout:10000});
  if(!baseline) await page.waitForFunction(()=>typeof GW_ART!=='undefined'&&Object.values(GW_ART).every(im=>im.complete&&im.naturalWidth),{polling:50,timeout:8000});
  assert(!baseline||!arg('--compare'));
  const out={};
  if(arg('--shots'))fs.mkdirSync(arg('--shots'),{recursive:true});
  for(const mode of ['pve','pvp'])for(const slot of Object.keys(shotTicks)){
    const line=await page.evaluate(({mode,slot,ticks,traceKeys,baseline})=>{
      const pvp=mode==='pvp',y=(GT+GB)/2, x0=310;
      toTitle(); startTraining('washington',pvp);
      Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,invincible:false,freeEnergy:false});
      G.truck=null;
      const [p,other]=G.players, target=pvp?other:G.training.target;
      if(!target)throw Error('Missing target '+mode);
      const place=(q,pos)=>Object.assign(q,{x:pos,y,z:0,hp:650,maxHp:650,face:pos>x0?-1:1,inv:0,meter:300,state:q.isP?'idle':'move'});
      place(p,x0);place(target,446);ME=p;
      if(slot==='ult')startUlt(1);else p.buf[slot]=5; G.wipe=0; G.flash=0;
      const events=[],timing={},pt=ctx.drawImage,draws=new Set();let imgCount=0,shot=null;
      ctx.drawImage=function(im,...args){const src=im?.getAttribute?.('src')||'';if(src.startsWith('fx/washington-')){draws.add(src);imgCount++;}return pt.call(this,im,...args);};
      try {
       for(let i=0;i<ticks;i++){
        target.x=446;target.y=y;target.z=0;
        if(slot==='vac'&&i===22){
         if(pvp)hitPvP(p,{by:target,dmg:20,id:'L1',chip:true},-1);
         else hurtPlayer(p,20,-1,false,'none',target);
        }
        if(slot==='ult'&&i===135){ p.state='idle';p.t=0;p.buf.root=5; }
        let s=(0xa7c9+i*33979)>>>0;Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);const hp=target.hp, ph=p.hp;
        step();
        p.buf[slot]=0;
        const fx={};for(const o of G.hk||[]){if(o.by!==p||!traceKeys.includes(o.kind)||o.dead)continue;
          (fx[o.kind]||=[]).push([(o.x||0).toFixed(2),(o.y||0).toFixed(2),o.r||0,o.b||0,+((o.px||0).toFixed(2)),+((o.py||0).toFixed(2))]);
          timing[o.kind]??=i;
          if(pvp&&!baseline){const u=unpackSkillFx(packSkillFx(o));if(!u||u.kind!==o.kind||Math.abs((u.px||0)-(o.px||0))>.51||Math.abs((u.py||0)-(o.py||0))>.51)throw Error('Snapshot round trip '+o.kind);}
        }
        if(p.hp!==ph||target.hp!==hp)events.push([i,+p.hp.toFixed(3),+target.hp.toFixed(3)]);
        if(i<=38&&slot==='gale')events.push(['x',i,+p.x.toFixed(2)]);
        if(i===12||i===52||i===90||i===125||i===160||i===300)events.push(['fx',i,fx]);
        if(i===({gale:13,root:13,vac:19,beam:53,ult:105}[slot])){
          G.wipe=0;G.flash=0;render();shot=document.querySelector('canvas').toDataURL('image/png');
        } else if(!baseline&&(i%3===0||i===159||i===160)){G.wipe=0;G.flash=0;render();}
       }
      } finally {ctx.drawImage=pt;}
      return {mechanics:{timing,events,meter:p.meter,cd:p.cds[slot]??p.ultCool??0,barrier:p.barrier,hp:p.hp,target:target.hp},
        draws:[...draws],imgCount,shot};
    },{mode,slot,ticks:slot==='ult'?540:slot==='vac'?342:122,traceKeys,baseline});
    const key=mode+'/'+slot;
    out[key]=line.mechanics;
    if(arg('--shots')&&line.shot)fs.writeFileSync(path.join(arg('--shots'),key.replace('/','-')+'.png'),Buffer.from(line.shot.split(',')[1],'base64'));
    if(!baseline) {
      assert(line.draws.some(key=>visual[slot].split(',').some(mark=>key.includes(mark))),key+' did not draw its distinct asset');
      if(slot==='ult'){
       assert(line.draws.some(key=>key.includes('army-scout')),key+' never drew scouts');
       assert(line.draws.some(key=>key.includes('army-support')),key+' never drew support');
       assert(line.mechanics.timing['army-order'],key+' never applied sword focus');
      }
    }
  }
  assert.deepEqual(errs,[]);
  if(baseline) { console.log(JSON.stringify(out));return; }
  if(arg('--compare'))assert.deepEqual(out,JSON.parse(fs.readFileSync(arg('--compare'),'utf8')));
  console.log('PASS 10 PvE/PvP casts, distinct draw calls, snapshots, and matching damage/position/energy traces');
  if(args.includes('--online')){
   const a=await (await browser.createBrowserContext()).newPage(),b=await (await browser.createBrowserContext()).newPage();
   for(const p of [a,b]){p.on('pageerror',e=>errs.push(e.message));await p.goto(url);}
   await a.evaluate(()=>netHost());await a.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:15000});
   await b.evaluate(c=>netJoin(c),await a.evaluate(()=>NET.code));await b.waitForFunction(()=>!!NET.hostPeer,{timeout:18000});
   await b.evaluate(()=>{MYLINE=['washington'];sendLine();}); await a.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
   await new Promise(r=>setTimeout(r,850));await a.evaluate(()=>startRoom());
   for(const p of [a,b])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1].cls==='washington',{timeout:14000});
   for(const [slot,kind] of [['gale','boat'],['root','swave'],['vac','forge'],['beam','cannon']]){
    await a.waitForFunction(()=>!['cast','ult'].includes(G.players[1].state)&&G.frame>=(G.cineNext||0),{timeout:8000});
    await a.evaluate(slot=>{
     const [e,p]=G.players,y=(GT+GB)/2;
     Object.assign(e,{x:slot==='beam'?485:435,y,z:0,vx:0,vy:0,vz:0,face:-1,hp:650,maxHp:650,inv:0,state:'idle',stun:0,hardStun:0,ncombo:0});
     Object.assign(p,{x:315,y,z:0,vx:0,vy:0,vz:0,face:1,hp:650,maxHp:650,meter:170,inv:0,state:'idle',vfT:0});
    },slot);
    await b.evaluate(slot=>{for(const k of ['gale','root','vac','beam'])devRelease(DEV.solo,k);devPress(DEV.solo,slot);},slot);
    if(slot==='beam'){
     const [hostId,guestId]=await Promise.all([a,b].map(p=>p.waitForFunction(()=>pvpCinematicView()?.slot==='beam'&&pvpCinematicView().id,{timeout:8000}).then(h=>h.jsonValue())));
     assert.equal(hostId,guestId,'F hold ID differed by peer');
    }
    await Promise.all([a,b].map(p=>p.waitForFunction(k=>G.hk.some(o=>o.kind===k&&o.by?.cls==='washington'),{timeout:8000},kind)));
    if(slot==='vac'){
     const received=await a.evaluate(()=>{
      const [e,p]=G.players;
      const probe=()=>{p.hp=650;p.inv=0;p.ncombo=0;p.state='idle';hitPvP(p,{by:e,dmg:20,id:'L1',chip:true},-1);return 650-p.hp;};
      const end=p.vfT,mitigated=probe();p.vfT=0;const baseline=probe();p.vfT=end;
      return {mitigated,baseline};
     });
     assert.ok(received.baseline>0&&Math.abs(received.mitigated*2-received.baseline)<.25,JSON.stringify(received));
     await b.waitForFunction(h=>Math.abs(G.players[1].hp-h)<.11,{timeout:8000},650-received.baseline);
    }else await Promise.all([a,b].map(p=>p.waitForFunction(()=>G.players[0].hp<650,{timeout:9000})));
    console.log('PASS live guest '+slot+' same '+kind+' event on both peers and '+(slot==='vac'?'active 50% reduction':'authoritative HP change'));
    // Don't let an earlier artillery shell claim the next fixture target.
    if(slot==='beam')await a.waitForFunction(()=>!G.hk.some(o=>['cannon','ball'].includes(o.kind)&&o.by?.cls==='washington'),{timeout:8000});
    await new Promise(r=>setTimeout(r,450));
   }
   await a.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:8000});
   await b.evaluate(()=>{const f=ctx.drawImage;globalThis.__gwProof=new Set();ctx.drawImage=function(i,...v){const src=i?.getAttribute?.('src')||'';if(src.startsWith('fx/washington-'))__gwProof.add(src);return f.call(this,i,...v);};});
   await a.evaluate(()=>{const [e,p]=G.players,y=(GT+GB)/2;Object.assign(e,{x:435,y,face:-1,hp:650,maxHp:650,inv:0,state:'idle'});Object.assign(p,{x:315,y,face:1,hp:650,maxHp:650,meter:300,inv:0,state:'idle',ultCool:0});});
   await b.evaluate(()=>devPress(DEV.solo,'ult'));
   const ids=await Promise.all([a,b].map(p=>p.waitForFunction(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id,{timeout:8000}).then(h=>h.jsonValue())));
   assert.equal(ids[0],ids[1],'U hold ID differed by peer');
   await b.waitForFunction(()=>G.hk.filter(o=>o.kind==='soldier'&&o.by?.cls==='washington').length===6,{timeout:7000});
   await b.waitForFunction(()=>[...__gwProof].some(s=>s.includes('army-scout'))&&[...__gwProof].some(s=>s.includes('army-support')),{timeout:7000});
   await b.waitForFunction(()=>G.players[0].hp<650,{timeout:9000});
   const hp=await b.evaluate(()=>G.players[0].hp);
   assert(hp<650);assert.deepEqual(errs,[]);
   console.log('PASS live-host/guest cast: six synced units; both rank paintings; authoritative opponent damage delivered');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
