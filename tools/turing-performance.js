'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52141/',base=process.argv.find(a=>a.startsWith('--base='))?.slice(7),shots=process.env.TURING_SHOTS;
const slots=['gale','root','vac','beam','ult'];
const save=async(p,n)=>{if(shots){fs.mkdirSync(shots,{recursive:true});fs.writeFileSync(path.join(shots,n+'.png'),Buffer.from(await p.evaluate(()=>cv.toDataURL().split(',')[1]),'base64'));}};
function watch(p,errors){p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.text().includes('Cinematic artwork skipped'))errors.push(e.text());});}
(async()=>{
 const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
   args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
  const errs=[],open=async u=>{
   const p=await b.newPage();watch(p,errs);await p.setViewport({width:1280,height:720});
   await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.606;});await p.goto(u,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>SPR.turing,{polling:50});
   await p.evaluate(()=>{window.tuFixture=(k,versus=false,level=1)=>{
     toTitle();startTraining('turing',versus);
     Object.assign(G.training,{level,sparring:false,collapsed:true,noCooldown:false,invincible:false,unlimitedEnergy:false,freeEnergy:false});
     if(G.pvp)G.pvp.chaos=false;
     G.truck=null;G.truckT=999999;
     const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
     Object.assign(p,{x:283,y,z:0,face:1,hp:175,maxHp:175,inv:0,state:'idle',vx:0,vy:0,meter:k==='ult'?ultCost(1,p):175});
     Object.assign(e,{x:k==='gale'?560:k==='root'?467:k==='ult'?408:330,y,z:0,face:-1,hp:990,maxHp:990,inv:0,
       state:e.isP?'idle':'move',t:0,stun:0,rooted:0,hardStun:0,shield:0});
     for(const a of ['up','down','left','right'])devRelease(DEV.solo,a);
     if(k)p.buf[k]=5;
     return {p,e,y};
   };});return p;
  };
  const p=await open(url);await p.waitForFunction(()=>TU_ART.loaded(),{polling:50});
  const neutral=page=>page.evaluate(()=>{
   const old=CINE_PROFILE.turing, results=[], rnd=x=>Math.round((x||0)*1000)/1000;
   delete CINE_PROFILE.turing;
   try{
    for(const [pvp,lv] of [[false,1],[false,2],[false,3],[true,1]])for(const slot of ['gale','root','vac','beam','ult']){
     const {p,e}=tuFixture(slot,pvp,lv),events=[],fxs=new Map(),start=p.meter;
     let lossInjected=false,answer=false;
     for(let nr=0;nr<330;nr++){
      const before=e.hp;step();
      if(!pvp&&G.cine)throw Error('PvE introduced a cinematic hold');
      if(slot==='vac'&&nr===24){p.inv=0;hurtPlayer(p,16,-1,false,'steel',e);answer=!p.bombeT;}
      if(slot==='beam'&&!lossInjected&&G.hk.some(o=>o.kind==='loop')){hkHit(p,e,{dmg:24,kb:0,stun:0,el:'energy',hs:0,shake:0});lossInjected=true;}
      if(e.hp!==before)events.push([nr,rnd(before-e.hp)]);
      for(const o of G.hk)if(o.by===p&&['decoy','bombe','loop','tape'].includes(o.kind)&&!fxs.has(o.kind))fxs.set(o.kind,[nr,o.life]);
      if(typeof TU_ART!=='undefined'&&nr%14===0)render();
     }
     results.push({pvp,lv,slot,events,fxs:Array.from(fxs),copy:p.decoy?.ref?.life||0,spent:rnd(start-p.meter),hp:rnd(e.hp),self:rnd(p.hp),
      barrier:rnd(p.barrier),decoded:[...p.decoded||[]],wardUsed:answer,x:rnd(p.x),y:rnd(p.y)});
    }
   }finally{if(old)CINE_PROFILE.turing=old;}
   return {results,kinds:HKK.slice(),ids:CST.slice()};
  });
  const current=await neutral(p);
  if(base){
   const v=await open(base),old=await neutral(v);
   assert.deepEqual(current.results,old.results,'neutral timing, damage, distance or other native values changed');
   assert.deepEqual(current.kinds.slice(0,old.kinds.length),old.kinds);
   assert.deepEqual(current.ids.slice(0,old.ids.length),old.ids);
   await v.close();console.log('PASS '+current.results.length+' exact native neutral before/after cases and every released index');
  }
  const detail=await p.evaluate(()=>{
   const info={},profile=CINE_PROFILE.turing;delete CINE_PROFILE.turing;
   try{
    {
     const {p,e,y}=tuFixture('gale'),q=()=>G.hk.find(o=>o.kind==='decoy');
     // This is a non-dummy real PvE mover, allowed to follow the paper body.
     const m=mkEnemy('gob',1);Object.assign(m,{x:315,y,z:0,tgt:p,cd:6000});G.enemies=[e,m];
     for(let i=0;i<62;i++)step();info.copy=[p.x,m.x,q().x,p.decoy.x,q().life,p.hp];
    }
    {
     const {p,e,y}=tuFixture('root',false,3); e.x=332;
     const newcomer=(x,ty,type='gob')=>{
       const q=mkEnemy(type,1);Object.assign(q,{x,y:ty,z:0,trainingDummy:true,hp:990,maxHp:990});return q;
     };
     const inside=newcomer(632.99,y),edge=newcomer(633,y),boss=newcomer(488,y-30,'gobking');
     G.enemies.push(inside,edge,boss);for(let i=0;i<32;i++)step();
     info.enigma=[inside.encT>G.frame,inside.blindT>inside.encT,inside.hp<990,!!edge.encT,!!boss.encT];
    }
    for(const close of [true,false]){
     const {p,e,y}=tuFixture('vac',false,3);e.x=p.x+(close?55:201);
     for(let i=0;i<12;i++)step();
     hurtPlayer(p,15,-1,false,'steel',e);
     const o=G.hk.find(o=>o.kind==='tu-mechanism'&&o.a===TU_ART.KIND[close?'answer':'empty']);
     const was=p.hp,answer=e.stun;
     p.inv=0;hurtPlayer(p,15,-1,false,'steel',e);
     info[close?'near':'far']=[was,p.hp,answer,!!o,e.hp,p.bombeT,p.barrier||0];
    }
    for(const paid of [false,true]){
     const {p,e}=tuFixture('beam',true,1);
     for(let i=0;i<20;i++)step();
     const o=G.hk.find(o=>o.kind==='loop'), lock=o.b;
     if(paid)hkHit(p,e,{dmg:27,kb:0,stun:0,el:'energy',hs:0,shake:0});
     while(o.t<100)step();
     const ledger=o.r,unlocked=o.b===0;
     while(o.t<o.life)step();
     const result=G.hk.find(n=>n.kind==='tu-mechanism'&&n.a===TU_ART.KIND.halt);
     info[paid?'paid':'zero']=[lock,unlocked,ledger,result?.r??-1,175-p.meter];
    }
   }finally{CINE_PROFILE.turing=profile;}
   return info;
  });
  assert.ok(detail.copy[0]===123&&detail.copy[1]>330&&detail.copy[2]>370&&detail.copy[2]===detail.copy[3]&&detail.copy[4]===120);
  assert.deepEqual(detail.enigma,[true,true,true,false,false]);
  assert.ok(detail.near[0]===175&&detail.near[1]<175&&detail.near[2]>=90&&detail.near[3]&&detail.near[4]<990&&detail.near[5]===0&&detail.near[6]===0);
  assert.ok(detail.far[0]===175&&detail.far[1]<175&&detail.far[2]===0&&detail.far[3]&&detail.far[4]===990&&detail.far[5]===0);
  assert.ok(detail.zero[0]===1&&detail.zero[1]&&detail.zero[2]===0&&detail.zero[3]===0);
  assert.ok(detail.paid[0]===1&&detail.paid[1]&&detail.paid[2]>0&&detail.paid[3]>0&&detail.paid[3]<=pvpTestFMax());
  console.log('PASS moving PvE lure, exact Enigma border/boss/blind, Bombe one read with and without real return, F zero/loss/cap/early movement unlock');
  const sequences=await p.evaluate(()=>['neutral','early','late','release','dir+up'].map(mode=>{
    const {p,e,y}=tuFixture('ult',false,1),rows=[],receipts=[],seen=new Set();
    e.x=24;e.y=y;
    const others=Array.from({length:19},(_,i)=>{const q=mkEnemy(i%2?'gob':'blob',1);
      Object.assign(q,{x:24+48*(i+1),y:i%2?GT+9:GB-9,z:0,hp:990,maxHp:990,trainingDummy:true});return q;});
    G.enemies.push(...others);
    if(mode==='early'||mode==='release')devPress(DEV.solo,'down');
    for(let i=0;i<270;i++){
      if(p.state==='ult'&&p.t===17){if(mode==='late'||mode==='dir+up')devPress(DEV.solo,'down');
        if(mode==='release')devRelease(DEV.solo,'down');if(mode==='dir+up')devPress(DEV.solo,'up');}
      step();
      const o=G.hk.find(o=>o.kind==='tape');
      if(o&&o.t>=20&&o.t<=96&&(o.t-20)%4===0&&!seen.has(o.t)){
        seen.add(o.t);
        const c=TU_ART.column((o.t-20)/4,o.b),x=c*48+24;
        // Adjacent columns overlap by 9.6 px. A previously knocked-back
        // monster can honestly enter the new column; compare its central
        // marker separately and don't incorrectly require one victim/column.
        const hits=G.hk.filter(a=>a.kind==='tu-mechanism'&&[TU_ART.KIND.writeZero,TU_ART.KIND.writeOne].includes(a.a)&&a.t<=1)
          .sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x));
        if(hits.some(a=>Math.abs(a.x-x)>=48*.6))throw Error('tape hit outside active column');
        const k=hits[0];
        rows.push([o.t,o.b,k?.a,k?.x]);if(k)receipts.push(k.a);
      }
      if(G.cine)throw Error('PvE tape cut in');
    }
    return {mode,rows};
  }));
  for(const {mode,rows} of sequences){
   const rev=['early','late','dir+up'].includes(mode);
   assert.equal(rows.length,20,mode);
   for(let i=0;i<20;i++){
    const [t,side,type,x]=rows[i],c=rev?19-i:i;
    assert.equal(t,20+i*4);assert.equal(side,rev?-1:1,mode);
    assert.ok(Math.abs(x-(c*48+24))<.1,JSON.stringify({mode,t,side,type,x,c}));
    assert.equal(type,c%3?9:8);
   }
  }
  assert.deepEqual(sequences[0].rows,sequences[3].rows,'releasing down before the native start must restore neutral');
  console.log('PASS full 20-column engine sweep each way (actual per-column stuns/HP loss), 4-frame cadence, late held Down + release restores neutral');
  const english=await p.evaluate(()=>{const s=CLASSES.turing.ud;return [s,I18N.s[s]];});
  assert.match(english[0],/Hold Down/);assert.match(english[1],/按住下键/);
  const view=await p.evaluate(()=>{
   const reports=[];let ultChanged=0;
   for(const slot of ['beam','ult']){
    const {p,e}=tuFixture(slot,true),state=()=>[G.frame,G.pvp.time,p.meter,e.hp,pst(p).casts[slot==='beam'?3:4]];
    const pre=state();step();const c=pvpCinematicView();
    for(let i=0;i<26;i++){step();render();}
    const frozen=state();let limit=150;while(G.cine&&limit--){step();render();}
    reports.push([slot,c.duration,pre,frozen,state()]);
    if(slot==='ult'){
     tuFixture(slot,true);step();for(let i=0;i<60;i++)step();
     const art=CINE_ART.turing;
     try{CINE_ART.turing=()=>{};render();}finally{CINE_ART.turing=art;}
     const A=ctx.getImageData(0,0,cv.width,cv.height).data;render();
     const B=ctx.getImageData(0,0,cv.width,cv.height).data;
     for(let q=0;q<A.length;q+=16)if(A[q]!==B[q]||A[q+1]!==B[q+1]||A[q+2]!==B[q+2])ultChanged++;
    }
   }
   const {p}=tuFixture('beam',true);step();for(let i=0;i<30;i++)step();
   const local=CINE_F_LOCAL.turing;
   try{CINE_F_LOCAL.turing=()=>{};render();}finally{CINE_F_LOCAL.turing=local;}
   const A=ctx.getImageData(0,0,cv.width,cv.height).data;
   ctx.save();ctx.setTransform(RS,0,0,RS,0,0);drawPvpCinematic(true,pvpCinematicView());ctx.restore();
   const B=ctx.getImageData(0,0,cv.width,cv.height).data;let changed=0,far=0;
   for(let y=3;y<cv.height;y+=3)for(let x=3;x<cv.width;x+=3){
    const i=(y*cv.width+x)*4;if(A[i]===B[i]&&A[i+1]===B[i+1]&&A[i+2]===B[i+2])continue;changed++;
    if(x<(p.x-208)*RS-2||x>(p.x+208)*RS+2||y<(p.y-184)*RS-2||y>(p.y+106)*RS+2)far++;
   }
   return {reports,changed,far,ultChanged};
  });
  assert.equal(view.far,0);assert.ok(view.changed>90);
  assert.ok(view.ultChanged>25000,'ultimate workshop did not actually paint');
  for(const [k,len,pre,frozen,end] of view.reports){
   assert.equal(len,k==='beam'?73:104);assert.deepEqual(pre,frozen);assert.equal(end[0],pre[0]+1);assert.equal(end[4],1);
  }
  const texture=await p.evaluate(()=>{
   const profile=CINE_PROFILE.turing;delete CINE_PROFILE.turing;const data=[];
   try{for(const [slot,t] of [['gale',10],['root',17],['vac',19],['beam',15],['ult',79]]){
    tuFixture(slot);for(let i=0;i<t;i++)step();const draw=ctx.drawImage,x=[];
    ctx.drawImage=function(im,...a){
     const n=im?.src?.match(/\/fx\/(turing-poses|turing-props|turing-tape-wide|turing-code-column)\.webp/);
     if(n)x.push([n[1],a[0],a[1],a[2],a[3],a[6],a[7]]);return draw.call(this,im,...a);
    };
    try{render();}finally{ctx.drawImage=draw;}
    data.push({slot,x});
   }}finally{CINE_PROFILE.turing=profile;}
   return data;
  });
  for(const {slot,x} of texture){assert.ok(x.length,slot);
   assert.ok(!x.some(a=>/code-column|tape-wide/.test(a[0])),slot+' projected a legacy texture');
   for(const [name,sx,sy,sw,sh,dw,dh] of x)assert.ok(Math.abs(sw/sh-dw/dh)<.002,slot+' stretched '+name);
  }
  console.log('PASS F local pixels, synchronized-capable hold length and one resume, native art ratios for all five');
  for(const [slot,t] of [['gale',12],['gale',52],['root',18],['root',31],['vac',13],['vac',26],['beam',19],['beam',111],['ult',35],['ult',90],['ult',116]]){
   if(!shots)break;
   await p.evaluate(([slot,t])=>{tuFixture(slot,false,3);for(let i=0;i<t;i++)step();G.flash=0;G.shake=0;render();},[slot,t]);await save(p,'world-'+slot+'-'+t);
  }
  for(const [slot,t] of [['beam',31],['ult',26],['ult',69],['ult',93]]){
   if(!shots)break;
   await p.evaluate(([slot,t])=>{tuFixture(slot,true);step();for(let i=0;i<t;i++)step();G.flash=0;G.shake=0;render();},[slot,t]);await save(p,'film-'+slot+'-'+t);
  }
  assert.deepEqual(errs,[]);if(process.argv.includes('--online'))await online(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
function pvpTestFMax(){return 16;}
async function online(b){
 const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),errors=[];
 for(const p of [host,guest]){
  watch(p,errors);await p.setViewport({width:1280,height:720});await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>TU_ART.loaded());
  await p.evaluate(()=>{
   window.tuMovies={};
   const F=CINE_F_LOCAL.turing,U=CINE_ART.turing,v=c=>window.tuMovies[c.id]||={f:0,u:0,s:0,k:0};
   CINE_F_LOCAL.turing=(p,c,g)=>{const d=v(c);d.f++;d.k=c.progress;F(p,c,g);};
   CINE_ART.turing=(p,c,g)=>{const d=v(c);d.u++;d.k=c.progress;U(p,c,g);};
   CINE_ART.turing.sound=(c,p)=>{v(c).s++;U.sound(c,p);};
  });
 }
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));
 await guest.waitForFunction(()=>NET.hostPeer,{timeout:16000});
 await guest.evaluate(()=>{MYLINE=['turing'];sendLine();});
 await host.evaluate(()=>{MYLINE=['ronaldo'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
 await new Promise(r=>setTimeout(r,760));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='turing',{timeout:17000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:5300});
 for(const slot of slots){
  const cinematic=slot==='beam'||slot==='ult';
  if(cinematic)await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:12000});
  await host.evaluate(k=>{
   const [e,p]=G.players,y=(GT+GB)/2;G.hk=[];G.truck=null;G.pvp.chaos=false;
   Object.assign(e,{x:k==='ult'?936:k==='root'?414:553,y,z:0,face:1,vx:0,vy:0,vz:0,hp:810,maxHp:810,state:'idle',t:0,inv:0,stun:0,rooted:0,hardStun:0,guard:0});
   Object.assign(p,{x:599,y,z:0,face:-1,vx:0,vy:0,vz:0,hp:720,maxHp:720,state:'idle',t:0,inv:0,stun:0,rooted:0,hardStun:0,
     guard:0,meter:k==='ult'?ultCost(1,p):175});
  },slot);
  await guest.evaluate(k=>{for(const j of ['up','down','left','right',k])devRelease(DEV.solo,j);devPress(DEV.solo,k);},slot);
  let cue=0;
  if(cinematic){
   for(const p of [host,guest])await p.waitForFunction(k=>pvpCinematicView()?.slot===k&&pvpCinematicView()?.player===1,{timeout:8000},slot);
   const H=()=>host.evaluate(()=>[pvpCinematicView()?.id,G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter]);
   const D=()=>guest.evaluate(()=>[pvpCinematicView()?.id,G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter]);
   const s=await H(),g=await D();cue=s[0];
   if(slot==='ult')await guest.evaluate(()=>devPress(DEV.solo,'up'));
   await new Promise(r=>setTimeout(r,117));assert.deepEqual(await H(),s);assert.deepEqual(await D(),g);assert.equal(g[0],cue);
   await save(guest,'online-film-'+slot);
   if(slot==='ult'){
    await guest.waitForFunction(()=>!pvpCinematicView()&&G.players[1].state==='ult'&&G.players[1].t>=9,{timeout:4500});
    await guest.evaluate(()=>{devRelease(DEV.solo,'up');devPress(DEV.solo,'down');});
   }
  }
  if(slot==='vac'){
   await host.waitForFunction(()=>G.hk.some(o=>o.kind==='bombe'&&o.by?.idx===1),{timeout:5000});
   await host.evaluate(()=>{const [e,p]=G.players;e.x=p.x-39;e.y=p.y;e.face=1;devRelease(DEV.solo,'light');devPress(DEV.solo,'light');});
  }
  if(slot==='beam'){
   await guest.waitForFunction(()=>G.players[1]?.state!=='cast'&&G.hk.some(o=>o.kind==='loop'&&o.by?.idx===1&&o.b===1),{timeout:5500});
   await guest.evaluate(()=>{devRelease(DEV.solo,'light');devPress(DEV.solo,'light');});
   await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='loop'&&o.by?.idx===1&&o.r>0),{timeout:5000}).catch(async error=>{
     const q=await host.evaluate(()=>({a:G.players.map(p=>[p.state,p.t,p.x,p.y,p.atk?.id,p.hp,p.inv,p.face,p.inp?.held]),
       f:G.hk.map(o=>[o.kind,o.b,o.a,o.r]),n:NET.inSeq[G.players[1].peer]?.n}));
     throw Error('guest basic failed during loop: '+error.message+' '+JSON.stringify(q));
   });
  }
  const match=async page=>page.waitForFunction(k=>{
   const [e,p]=G.players,L=G.hk,A=TU_ART.KIND;
   if(pvpCinematicView())return false;
   if(k==='gale')return p.cast==='tudecoy'&&p.x>=759&&e.x===553&&L.some(o=>o.by===p&&o.kind==='decoy'&&o.x<599);
   if(k==='root')return L.some(o=>o.by===p&&o.kind==='tag'&&o.a===1&&o.tg===e)&&e.state==='hurt';
   if(k==='vac')return p.hp===720&&e.state==='hurt'&&L.some(o=>o.by===p&&o.kind==='tu-mechanism'&&o.a===A.answer);
   if(k==='beam')return e.hp<810&&L.some(o=>o.by===p&&o.kind==='tu-mechanism'&&o.a===A.halt&&o.r>0);
   return e.hp<810&&L.some(o=>o.by===p&&o.kind==='tape'&&o.b===-1&&o.t>=20&&o.t<=30)
     &&L.some(o=>o.by===p&&o.kind==='tu-mechanism'&&o.a===A.writeOne);
  },{timeout:10000},slot).catch(async error=>{
    const debug=await host.evaluate(()=>({frame:G.frame,players:G.players.map(q=>[q.cls,q.idx,q.x,q.y,q.t,q.cast,q.hp,q.state,q.inp?.held]),fx:G.hk.map(o=>[o.kind,o.t,o.b,o.a,o.r])}));
    throw Error(slot+' '+error.message+' '+JSON.stringify(debug));
  });
  if(slot==='ult')await Promise.all([match(guest),match(host)]);else await match(guest);
  if(slot==='ult')await guest.evaluate(()=>devRelease(DEV.solo,'down'));
  if(cinematic)for(const p of [host,guest]){
   const o=await p.evaluate(id=>window.tuMovies[id],cue);
   assert.ok(o?.s===1&&o.k>.6&&(slot==='beam'?o.f>6&&o.u===0:o.u>6&&o.f===0));
  }
  assert.equal(await host.evaluate(k=>pst(G.players[1]).casts[['gale','root','vac','beam','ult'].indexOf(k)],slot),1);
  await save(guest,'online-action-'+slot);
  console.log('PASS actual Internet-relay guest '+slot+(slot==='ult'?': Down only after thaw, native rightmost write first':slot==='beam'?': measured light hit and copied HP loss':slot==='vac'?': blocked actual host basic instead of adding shield':''));
 }
 assert.deepEqual(errors,[]);
}
