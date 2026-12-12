'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52131/',baseline=process.argv.find(a=>a.startsWith('--base='))?.slice(7),shots=process.env.LEIJUN_SHOTS;
(async()=>{
 const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
  const errors=[];
  const open=async u=>{
   const p=await b.newPage();await p.setViewport({width:1280,height:720});
   p.on('pageerror',e=>errors.push(e.message));
   await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.601;});
   await p.goto(u);await p.evaluate(()=>{if(typeof SmogFXAssets!=='undefined'){SmogFXAssets.warm('common');SmogFXAssets.warm('leijun');}});await p.waitForFunction(()=>SPR.leijun&&HKSPR.su7,{polling:50});
   await p.evaluate(()=>{window.prepareLei=(slot,pvp,level,x=130,ex=257,offset=0,face=1)=>{
    toTitle();startTraining('leijun',pvp);Object.assign(G.training,{collapsed:true,level,noCooldown:false,invincible:false,unlimitedEnergy:false});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x,y,z:0,face,hp:56,maxHp:110,meter:slot==='ult'?ultCost(1,p):245,inv:0,state:'idle',vx:0,vy:0});
    Object.assign(e,{x:ex,y:y+offset,z:0,face:-face,hp:850,maxHp:850,inv:0,state:e.isP?'idle':'move'});
    if(slot==='vac'){p.cds.gale=220;p.cds.root=180;}
    if(slot)p.buf[slot]=5;
    return {p,e};
   };});
   return p;
  };
  const p=await open(url);await p.waitForFunction(()=>typeof LEI_ART!=='undefined'&&LEI_ART.loaded(),{polling:50});
  const keynotePhone=await p.evaluate(()=>{
    const old=ctx.drawImage,frames=[];
    try{
      const {p}=prepareLei(null,true,1);
      for(const progress of [.55,.82]){
        let asset=false;
        ctx.drawImage=function(im,...args){
          if(im.src?.endsWith('/fx/lei-keynote-phone.png'))asset=true;
          return old.call(this,im,...args);
        };
        CINE_ART.leijun(p,{slot:'ult',progress},ctx);
        frames.push(asset);
      }
    }finally{ctx.drawImage=old;}
    return frames;
  });
  assert.deepEqual(keynotePhone,[true,true],'Ultimate keynote must paint its detailed phone asset during the reveal and payoff');
  const go=p=>p.evaluate(()=>{
   const a=CINE_PROFILE.leijun,out=[],round=f=>Math.round(f*1000)/1000;delete CINE_PROFILE.leijun;
   try{
    const slots=['gale','root','vac','beam','ult'];
    const specs=[[false,1],[false,2],[false,3],[true,1]];
    for(const [pvp,lv] of specs)for(const slot of slots){
     const {p,e}=prepareLei(slot,pvp,lv),st=p.meter,points=[], kinds=new Set();let maxX=p.x,lastRoot=0;
     for(let t=1;t<=160;t++){
      const hp=e.hp;step();maxX=Math.max(maxX,p.x);lastRoot=Math.max(lastRoot,e.rooted||0);
      if(!pvp&&G.cine)throw Error('PvE paused');
      if(e.hp!==hp)points.push([t,round(hp-e.hp)]);
      for(const o of G.hk||[])if(o.by===p&&['car','chip','robovac','mifan','speaker'].includes(o.kind))kinds.add(o.kind);
      if(typeof LEI_ART!=='undefined'&&(t%8===0))render();
     }
     out.push({pvp,lv,slot,points,maxX:round(maxX),pX:round(p.x),eX:round(e.x),self:round(p.hp),cds:p.cds,spent:round(st-p.meter),lastRoot,kinds:[...kinds]});
    }
    for(const [x,face] of [[130,1],[850,-1],[611,1],[341,-1]]){
     const {p}=prepareLei('gale',true,1,x,480,78,face);
     for(let t=0;t<65;t++)step();
     out.push({pvp:true,slot:'drive-limit',x,face,actual:round(p.x)});
    }
   }finally{if(a)CINE_PROFILE.leijun=a;}
   return out;
  });
  const result=await go(p);
  assert.deepEqual(result.slice(-4).map(x=>x.actual),[770,210,930,30]);
  assert.ok(result.some(v=>v.pvp&&v.slot==='beam'&&v.kinds.length===3));
  assert.ok(result.filter(v=>v.slot==='ult').every(v=>v.lastRoot>100&&v.points.length>0));
  if(baseline){
   const old=await open(baseline);assert.deepEqual(result.filter(v=>v.slot!=='beam'),(await go(old)).filter(v=>v.slot!=='beam'));await old.close();
   console.log('PASS '+result.length+' exact combat/vehicle-drive baseline checks across PvP and PvE I–III');
  }
  const features=await p.evaluate(()=>{
   const profile=CINE_PROFILE.leijun;delete CINE_PROFILE.leijun;
   const {p,e}=prepareLei('gale',true,1),ds=[],guide=[];
   const old=ctx.drawImage,rect=vfxRangeRect;
   try{
    for(let i=0;i<5;i++)step();
    ctx.drawImage=function(img,...a){if(img===HKSPR.su7)ds.push(a);return old.call(this,img,...a);};
    vfxRangeRect=(...a)=>{guide.push(a);return rect(...a);};render();
   }finally{ctx.drawImage=old;vfxRangeRect=rect;}
   const car=G.hk.find(o=>o.kind==='car');
   const notes=[];
   for(const [slot,t] of [['root',13],['vac',112],['beam',26],['ult',56]]){
    const {p,e}=prepareLei(slot,true,1);
    const seen=new Map();for(let i=0;i<t;i++){step();for(const o of G.hk.filter(o=>o.by===p)){const packet=unpackSkillFx(packSkillFx(o)), row=[packet.kind,packet.a,packet.r,Boolean(packet.tg)];seen.set(JSON.stringify(row),row);}}render();
    notes.push([slot,[...seen.values()]]);
   }
   CINE_PROFILE.leijun=profile;
   return {profile,car:[ds[0]?.[2],ds[0]?.[3],guide.some(a=>a[1]-a[0]===120&&a[3]-a[2]===80)],notes,cx:car?.x};
  });
  assert.deepEqual(features.profile,{beam:.82,ult:1.65});assert.equal(features.car[0],120);assert.ok(features.car[1]>25&&features.car[1]<50&&features.car[2]);
  assert.ok(features.notes[0][1].some(([k,i,r,t])=>k==='chip'&&i===1&&r===60&&t));
  assert.ok(features.notes[1][1].some(([k,i,r,t])=>k==='lj-scene'&&i===2&&t));
  assert.ok(['robovac','mifan','speaker'].every(k=>features.notes[2][1].some(a=>a[0]===k)));
  assert.ok(features.notes[3][1].some(([k,i,r,t])=>k==='lj-scene'&&i===4&&t));
  if(shots){
   fs.mkdirSync(shots,{recursive:true});
   const save=async n=>fs.writeFileSync(path.join(shots,n+'.png'),Buffer.from(await p.evaluate(()=>cv.toDataURL().split(',')[1]),'base64'));
   for(const [slot,t] of [['gale',8],['root',13],['vac',28],['beam',38],['ult',57],['ult',98]]){
    await p.evaluate(([slot,t])=>{prepareLei(slot,false,slot==='root'?3:1,195,413);for(let i=0;i<t;i++)step();G.flash=0;G.shake=0;render();},[slot,t]);await save('world-'+slot+'-'+t);
   }
   for(const [slot,k] of [['beam',.58],['ult',.37],['ult',.82]]){
    await p.evaluate(([slot,k])=>{const {p}=prepareLei(null,true,1);render();ctx.save();ctx.setTransform(RS,0,0,RS,0,0);(slot==='beam'?CINE_F_LOCAL:CINE_ART).leijun(p,{slot,progress:k},ctx);ctx.restore();},[slot,k]);await save('film-'+slot+'-'+k);
   }
  }
  console.log('PASS crisp 120px SU7 matches x hit/80px depth, actual linked timed chips/charge, three distinct summons and launch spot cue packet');
  const freeze=await p.evaluate(()=>['beam','ult'].map(slot=>{
   const {p,e}=prepareLei(slot,true,1),measure=()=>[G.frame,G.pvp.time,p.state,p.meter,p.cds.beam,e.hp,pst(p).casts[slot==='beam'?3:4]];
   const pre=measure();step();const c=pvpCinematicView(),first=measure();
   const trace=[],registry=slot==='beam'?CINE_F_LOCAL:CINE_ART,draw=registry.leijun;
   const wrap=(p,c,ctx)=>{trace.push(c.progress);draw(p,c,ctx);};wrap.sound=draw.sound;
   try{registry.leijun=wrap;for(let n=0;n<12;n++){step();render();}}finally{registry.leijun=draw;}
   const still=measure();let n=0;while(G.cine&&n++<130)step();
   return {slot,c:c&&[c.slot,c.duration],advances:trace.at(-1)>trace[0],pre,first,still,released:measure()};
  }));
  for(const r of freeze){assert.deepEqual(r.c,[r.slot,r.slot==='beam'?73:99]);assert.deepEqual(r.pre,r.first);assert.deepEqual(r.pre,r.still);assert.ok(r.advances&&r.released[0]===r.pre[0]+1&&r.released[6]===1);}
  assert.deepEqual(errors,[]);
  console.log('PASS actual local PvP 73/99-tick F/U film, sound callback path, frozen world and original cast release once');
  if(process.argv.includes('--online'))await online(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b){
 const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),errs=[];
 for(const p of [host,guest]){
  p.on('pageerror',e=>errs.push(e.message));await p.setViewport({width:1280,height:720});await p.goto(url);
  await p.evaluate(()=>{
   window.leiFilms={};const base=CINE_ART.leijun;
   const mark=c=>window.leiFilms[c.id]||={n:0,s:0,p:0,phone:0};
   const fn=(p,c,g)=>{
    const a=mark(c);a.n++;a.p=c.progress;
    if(c.slot!=='ult')return base(p,c,g);
    const draw=g.drawImage;
    g.drawImage=function(im,...args){
     if(im.src?.endsWith('/fx/lei-keynote-phone.png'))a.phone++;
     return draw.call(this,im,...args);
    };
    try{return base(p,c,g);}finally{g.drawImage=draw;}
   };fn.sound=(c,p)=>{mark(c).s++;base.sound(c,p);};
   CINE_ART.leijun=fn;
   const local=CINE_F_LOCAL.leijun;CINE_F_LOCAL.leijun=(p,c,g)=>{const a=mark(c);a.n++;a.p=c.progress;return local(p,c,g);};
  });
 }
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:15000});
 await guest.evaluate(()=>{MYLINE=['leijun'];sendLine();});
 await host.evaluate(()=>{MYLINE=['ronaldo'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
 await new Promise(r=>setTimeout(r,730));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='leijun',{timeout:16000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:5000});
 for(const slot of ['gale','root','vac','beam','ult']){
  const cinema=slot==='beam'||slot==='ult';
  if(cinema)await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:9000});
  await host.evaluate(slot=>{
   const [e,p]=G.players,y=(GT+GB)/2;
   G.hk=[];G.truck=null;G.pvp.chaos=false;
   Object.assign(e,{x:433,y,z:0,vx:0,vy:0,vz:0,face:1,inv:0,state:'idle',hp:800,maxHp:800,stun:0,rooted:0,hardStun:0});
   Object.assign(p,{x:597,y,z:0,vx:0,vy:0,vz:0,face:-1,inv:0,hp:55,maxHp:120,meter:slot==='ult'?ultCost(1,p):190,state:'idle',stun:0,rooted:0,hardStun:0});
  },slot);
  await guest.evaluate(slot=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},slot);
  let cue=0;
  if(cinema){
   for(const p of [host,guest])await p.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,{timeout:7100},slot);
   const h=()=>host.evaluate(()=>[pvpCinematicView().id,G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter]);
   const g=()=>guest.evaluate(()=>[pvpCinematicView().id,G.frame,G.players[0].hp]);
   const H=await h(),G=await g();cue=H[0];await new Promise(r=>setTimeout(r,131));assert.deepEqual(H,await h());assert.deepEqual(G,await g());assert.equal(H[0],G[0]);
   if(shots)fs.writeFileSync(path.join(shots,'online-'+slot+'.png'),Buffer.from(await guest.evaluate(()=>cv.toDataURL().split(',')[1]),'base64'));
  }
  await guest.waitForFunction(slot=>{
    const [e,p]=G.players,L=G.hk.filter(o=>o.by===p);
    if(pvpCinematicView())return false;
    if(slot==='gale')return p.cast==='ljsu7'&&L.some(o=>o.kind==='car'&&o.x<565);
    if(slot==='root')return p.cast==='ljchip'&&L.some(o=>o.kind==='chip'&&o.r===60&&o.tg===e);
    if(slot==='vac')return p.cast==='ljcharge'&&L.some(o=>o.kind==='lj-scene'&&o.a===2&&o.tg===p)&&p.hp>55;
    if(slot==='beam')return ['robovac','mifan','speaker'].every(k=>L.some(o=>o.kind===k));
    return e.hp<800&&L.some(o=>o.kind==='lj-scene'&&o.a===5);
  },{timeout:8500},slot);
  if(cinema)for(const p of [host,guest]){
   const a=await p.evaluate(id=>window.leiFilms[id],cue);assert.ok(a?.n>5&&a?.s===1&&a?.p>.66);
   if(slot==='ult')assert.ok(a.phone>=3,'keynote phone was not drawn in live Ultimate on both peers');
  }
  assert.equal(await host.evaluate(k=>pst(G.players[1]).casts[['gale','root','vac','beam','ult'].indexOf(k)],slot),1);
  console.log('PASS true guest '+slot+' actor linkage, original cast'+(cinema?', authored hold and cue once on both':''));
 }
 assert.deepEqual(errs,[]);
}
