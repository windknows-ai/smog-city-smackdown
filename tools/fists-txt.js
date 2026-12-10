'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const base=process.argv[2]||'http://127.0.0.1:53167/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const pg=await b.newPage(),errors=[];pg.on('pageerror',e=>errors.push(e.message));
 await pg.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await pg.goto(base);
 assert.equal(await pg.evaluate(()=>Object.hasOwn(CLASSES,'tyson')||Object.hasOwn(CLASSES,'saitama')),false);
 await pg.goto(base+'?debut=fists-txt');await pg.setViewport({width:1280,height:720});
 for(const id of ['tyson','saitama']){
   await pg.evaluate(()=>{openSelect('training');render();});
   await pg.$eval('button[data-hero='+id+']',e=>e.scrollIntoView({block:'center'}));
   await pg.click('button[data-hero='+id+']');await pg.evaluate(()=>render());await pg.click('.roster-cta');await pg.evaluate(()=>step());
   assert.equal(await pg.evaluate(()=>G.training&&G.players[0].cls),id);
 }
 const report=await pg.evaluate(()=>{
   const y=(GT+GB)/2,slots=['gale','root','vac','beam'];
   let inkTrace=null;const drawImage=ctx.drawImage;
   ctx.drawImage=function(im,...args){
     const key=im?.src?.match(/\/fx\/saitama-([^\/]+)\.webp$/)?.[1];
     if(inkTrace&&key)inkTrace[key]=(inkTrace[key]||0)+1;
     return drawImage.call(this,im,...args);
   };
   function make(id,pv=true,dx=57,dy=0){
      toTitle();startTraining(id,pv);
      Object.assign(G.training,{collapsed:true,noCooldown:false,invincible:false,sparring:false,unlimitedEnergy:false,level:1});
      const [p]=G.players,e=G.training.target;
      for(const f of [p,e])Object.assign(f,{x:f===p?330:330+dx,y:f===p?y:y+dy,z:0,hp:700,maxHp:700,inv:0,stun:0,guard:0,barrier:0,vx:0,vy:0,vz:0,face:f===p?1:-1,t:0,state:'idle',meter:f===p?(pv?250:100):0,el:'steel'});
      G.enemies=G.enemies.filter(o=>o===e);G.hk=[];G.proj=[];G.props=[];G.mols=[];
      return [p,e];
   }
   function loop(n,before){
    let cue=0,stop=0,loss=0,firstUse=null,prior=G.players[0].meter;
    for(let i=0;i<n;i++){before?.(i);step();if(inkTrace)render();cue+=Number(!!pvpCinematicView());stop+=Number(G.tstop>0);
     const now=G.players[0].meter;if(now<prior&&firstUse===null)firstUse=prior-now;prior=now;
    }
    return {cue,stop,cost:firstUse};
   }
   const rnd=v=>+(v||0).toFixed(4);
   function normal(id,k,pv=true,variant='normal'){
    const dx=k==='beam'&&id==='saitama'?148:k==='gale'?48:54;
    const [p,e]=make(id,pv,dx,0);
    if(variant==='guard')e.guard=100;
    p.buf[k]=5;
    const meta=loop(109,()=>{
      if(!(pvpCinematicView())&&p.state==='cast'&&p.t<16){
       if(variant==='dash'||variant==='guard'||variant==='escaped'||variant==='independent')Object.assign(e,{state:variant==='guard'?'idle':'dash',dashDir:0,dashY:0,vx:0,vy:0,t:2});
       if(variant==='escaped')e.y=p.y-74;
       if(variant==='independent')e.inv=30;
      }
    });
    return {...meta,loss:rnd(700-e.hp),cd:p.cdMax[k],endY:p.y};
   }
   function tyson(pv,variant){
    const [p,e]=make('tyson',pv,61,0);
    if(!pv)p.meter=370;
    p.buf.ult=5;const prep=loop(24),open=!!p.fistStance;let hurt=0;
    if(['read','fake','projectile'].includes(variant)){
      if(pv)hkHit(e,p,{id:variant==='fake'?'beam':'L1',authoredProjectile:variant==='projectile',dmg:4,stun:1,kb:0,el:'steel'},-1);
      else {
        if(variant==='read')G.hurtBy=e;
        try{hurtPlayer(p,4,-1,false,'steel',e);}finally{G.hurtBy=null;}
      }
      hurt=700-p.hp;
      loop(26);
    }
    const eligible=!!p.fistStance?.eligible;
    if(!pv){e.x=p.x+58;e.y=p.y;e.inv=0;}
    if(variant==='out')e.y=p.y+80;
    if(variant==='protected')e.inv=40;
    if(variant!=='expiry'){
      p.buf.ult=5;
      loop(28);
    }else loop(90);
    return {prep,open,eligible,hurt:rnd(hurt),loss:rnd(700-e.hp),cleared:!p.fistStance};
   }
   function sa(pv,variant){
    const [p,e]=make('saitama',pv,variant==='long'||variant==='shortFar'?223:82,variant==='wide'?48:0);
    if(!pv)p.meter=370;
    p.buf.ult=5;
    if(variant==='long')devPress(DEV.solo,'ult');
    const path=[];let prior=700,capture=null;
    const meta=loop(105,i=>{
      if(variant==='late'){
       if(i<16)e.y=p.y+99;
       else e.y=p.y;
      }
      if(variant==='protected')e.inv=28;
      if(G.hk.some(o=>o.kind==='fists-txt'&&o.r===3)&&capture===null)capture=G.frame;
      if(e.hp!==prior)path.push([i,rnd(prior-e.hp),e.x,e.y]);
      prior=e.hp;
    });
    devRelease(DEV.solo,'ult');
    return {...meta,loss:rnd(700-e.hp),capture,path};
   }
   function gasLine(){
    const [p]=make('saitama',false,215);
    const y=p.y,positions=[[p.x+130,y],[p.x+130,y+46]];
    const tags=positions.map(([x,y])=>{pushMol('CO2',x,y);return G.mols.at(-1).id;});
    p.buf.ult=5;devPress(DEV.solo,'ult');
    const meta=loop(100,()=>{
      for(const m of G.mols){
        const i=tags.indexOf(m.id);if(i<0)continue;
        [m.x,m.y]=positions[i];m.vx=m.vy=0;
      }
    });
    devRelease(DEV.solo,'ult');
    return {...meta,cleared:!G.mols.some(m=>m.id===tags[0]),outsideIntact:G.mols.some(m=>m.id===tags[1])};
   }
   function passives(){
    let [p,e]=make('tyson',true,50);
    p.buf.vac=5;loop(29);const tagged=!!p.txTag;
    p.buf.gale=5;loop(29);const readPaid=p.fistNext>G.frame&&!p.txTag;
    [p,e]=make('saitama',true,51);
    hkHit(p,e,{id:'L1',dmg:3,stun:1,kb:0,el:'steel'},1);const basic=!!p.saBasic;
    loop(24);e.x=p.x+145;e.y=p.y;e.inv=0;e.state='idle';
    p.buf.beam=5;loop(95);
    return {tagged,readPaid,basic,windReward:p.fistNext>G.frame&&!p.saBasic};
   }
   function enemyScene(id,type,z){
    const [p]=make(id,false,54);
    G.enemies=[];
    const e=spawn(type);G.training.target=e;
    Object.assign(e,{x:p.x+87,y:p.y,z,seed:0,el:'steel',face:-1,cd:1500,hp:700,maxHp:700});
    const before=e.hp;
    p.buf.beam=5;
    let at=null;const frames=loop(100,i=>{if(e.hp<before&&at===null)at=i;});
    return {id,type,z,loss:rnd(before-e.hp),at,armor:!!e.T.armor,poise:e.poise,...frames};
   }
   const all={};
   for(const id of ['tyson','saitama']){
      all[id]={ordinary:{},pve:{}};
      for(const k of slots){all[id].ordinary[k]=normal(id,k);all[id].pve[k]=normal(id,k,false);}
      for(const variant of ['dash','escaped','independent'])all[id][variant]=normal(id,'beam',true,variant);
   }
   const pveInk={};
   for(const [slot,key] of [['gale','jab'],['root','combo'],['vac','pivot'],['beam','air'],['ult','long']]){
      inkTrace={};
      const r=slot==='ult'?sa(false,'long'):normal('saitama',slot,false);
      pveInk[key]={count:inkTrace[key]||0,plaque:inkTrace.plaque||0,loss:r.loss,cue:r.cue,stop:r.stop};
      inkTrace=null;
   }
   return {...all,pveInk,tysonI:Object.fromEntries(['read','fake','projectile','out','protected','expiry'].map(k=>[k,tyson(true,k)])),
     smoke:gasLine(),passives:passives(),spawned:['tyson','saitama'].flatMap(id=>[['gob',0],['drone',90],['golem',0]].map(([type,z])=>enemyScene(id,type,z))),
     pveTysonI:tyson(false,'read'),pveTysonRange:tyson(false,'projectile'),saitamaI:Object.fromEntries(['wide','shortFar','long','late','protected'].map(k=>[k,sa(true,k)])),pveSaI:sa(false,'long'),guard:normal('tyson','vac',true,'guard')};
 });
 console.log(JSON.stringify(report));assert.deepEqual(errors,[]);
 for(const [id,arr] of [['tyson',[8,10,6,16]],['saitama',[10,8,4,18]]]){
   const q=report[id];assert.deepEqual(Object.values(q.ordinary).map(r=>r.loss),arr);
   assert(q.ordinary.beam.cost===50&&q.ordinary.beam.cue>0);
   assert(q.dash.loss===arr[3]&&q.independent.loss===0&&q.escaped.loss===0);
   assert(Object.values(q.pve).every(r=>r.loss>0&&r.cue===0&&r.stop===0));
 }
 assert.equal(report.guard.loss,1.8);
 assert(Object.values(report.pveInk).every(r=>r.count>0&&!r.plaque&&!r.stop&&!r.cue&&r.loss>0));
 assert.deepEqual(report.passives,{tagged:true,readPaid:true,basic:true,windReward:true});
 assert(report.smoke.cleared&&report.smoke.outsideIntact&&report.smoke.cue===0);
 assert(report.spawned.every(r=>r.cue===0&&r.stop===0&&(r.type==='drone'?r.loss===0:r.loss>0)));
 assert(report.spawned.filter(r=>r.type==='golem').every(r=>r.armor&&r.poise>0));
 const t=report.tysonI,s=report.saitamaI;
 assert(t.read.open&&t.read.eligible&&t.read.loss===34&&t.read.prep.cost===120&&t.read.prep.cue===0);
 assert(!t.fake.eligible&&t.fake.loss===18&&!t.projectile.eligible&&t.projectile.loss===18&&t.out.loss===0&&t.protected.loss===0&&t.expiry.loss===0&&t.expiry.cleared);
 assert(s.wide.loss===35&&s.shortFar.loss===0&&s.long.loss===35&&s.late.loss===0&&s.protected.loss===0);
 assert(report.pveTysonI.loss===34&&report.pveTysonI.prep.cost===100&&report.pveTysonI.prep.cue===0);
 assert(!report.pveTysonRange.eligible&&report.pveTysonRange.loss===18);
 assert(report.pveSaI.loss===35&&report.pveSaI.cost===100&&report.pveSaI.cue===0&&report.pveSaI.stop===0);
 if(process.argv.includes('--evidence'))require('node:fs').writeFileSync('docs/fists-native-gameplay-evidence.json',JSON.stringify(report,null,2)+'\n');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
