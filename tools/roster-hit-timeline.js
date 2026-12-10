'use strict';
// Roster-wide first pass: capture actual hit attempts and protection windows.
// Zero damage is not automatically a defect (utility, spacing, deliberate evasion, etc.).
const pp=require('puppeteer-core'), fs=require('node:fs'), assert=require('node:assert/strict');
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await browser.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0});
 const [url,out]=process.argv.slice(2);await p.goto(url||'http://127.0.0.1:53054/');
 const heroes=await p.evaluate(()=>CLASS_ORDER.slice());assert.equal(heroes.length,51);
 const dump=[];
 for(const hero of heroes){
 const rows=await p.evaluate(hero=>{
   const rows=[],keys=['gale','root','vac','beam','ult'], round=x=>Math.round(x*1000)/1000;
   for(const pvp of [false,true])for(const slot of keys)for(const distance of [90,220]){
    let seed=416521;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    toTitle();startTraining(hero,pvp);
    const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(G.training,{invincible:false,noCooldown:false,level:1,unlimitedEnergy:false,collapsed:true});
    Object.assign(p,{x:350,y,z:0,vx:0,vy:0,face:1,state:'idle',hp:p.maxHp*.6,meter:slot==='ult'?ultCost(1,p):175});
    Object.assign(e,{x:p.x+distance,y,z:0,vx:0,vy:0,inv:0,state:pvp?'idle':'move',maxHp:1000,hp:1000});
    const startHP=e.hp,startSelf=p.hp,attempts=[],windows=[];
    const hit0=hitEnemy;
    let accepted=false,spent=null,cd=0,filmed=0,was='',castId=null;
    let cueOpened=null,cueReleased=null,acceptedFrame=null,firstMotion=null,recovered=null,firstEffect=null,trackedCue=false;
    const emitted=new Set(),states=[];
    hitEnemy=function(q,a,dir){
      const track=q===e&&a.by===p, before=track?{hp:q.hp,guard:q.guard||0,inv:q.inv||0,state:q.state,z:round(q.z),valid:pvp?pvpHittable(q):live(q),
        used:SRC?.used?.get(q)||0,cap:SRC?.cap??null}:null;
      const by=SRC?.cast||SRC?.slot||a.id||null, fx=TICKOBJ?.kind||null;
      const r=hit0(q,a,dir);
      if(track)attempts.push({f:G.frame,action:p.t,by,fx,dmg:round(before.hp-q.hp),raw:a.dmg,...before});
      return r;
    };
    try{
      p.buf[slot]=5;
      for(let outer=0;outer<440;outer++){
        const prev=G.frame,m0=p.meter;step();
        const activeCd=slot==='ult'?p.ultCool:p.cds[slot];
        const cue=pvpCinematicView();
        if(cue?.slot===slot&&cue.player===p.idx&&G.frame===prev){
         filmed++;if(cueOpened===null){cueOpened=G.frame;trackedCue=true;}
        }else if(trackedCue&&cueReleased===null)cueReleased=G.frame;
        if(activeCd>0&&!accepted){accepted=true;acceptedFrame=G.frame;spent=round(m0-p.meter);castId=p.cast||slot;}
        if(accepted){
         const prevState=states.at(-1);
         if(!prevState||prevState[1]!==p.state||prevState[2]!==p.cast)states.push([G.frame,p.state,p.cast??null]);
         if(firstMotion===null&&(p.x!==350||p.y!==y||p.z!==0))firstMotion=G.frame;
         for(const o of [...G.hk,...G.proj]){
          if(o._src?.p!==p||o._src.slot!==slot||emitted.has(o))continue;
          emitted.add(o);if(firstEffect===null)firstEffect=G.frame;
         }
         if(recovered===null&&G.frame>acceptedFrame&&['idle','walk','jump','land'].includes(p.state))recovered=G.frame;
        }
        cd=Math.max(cd,activeCd||0);
        const tag=[e.state,e.inv>0,pvp?!pvpHittable(e):!live(e)].join('/');
        if(was!==tag){windows.push({frame:G.frame,tag,x:round(e.x),y:round(e.y),z:round(e.z),inv:e.inv||0});was=tag;}
      }
    } finally { hitEnemy=hit0; }
    const hits=attempts.filter(a=>a.dmg>0);
    rows.push({hero,pvp,slot,distance,accepted,castId,cd,spent,filmed,targetLoss:round(startHP-e.hp),selfGain:round(p.hp-startSelf),attempts,windows,
     phase:{cueOpened,cueReleased,acceptedFrame,firstMotion,firstEffect,firstHit:hits[0]?.f??null,lastHit:hits.at(-1)?.f??null,recovered,states}});
   }
   return rows;
 },hero);dump.push(...rows);
 console.log(hero,rows.length,'cases',rows.filter(r=>r.attempts.filter(a=>a.dmg>0).length>=2).length,'with >=2 net hit events');
 }
 assert.deepEqual(err,[]);assert.equal(dump.length,1020);
 if(out)fs.writeFileSync(out,JSON.stringify(dump,null,2));
 console.log('Screened',dump.length,'cases;',dump.filter(r=>!r.accepted).length,'no cooldown observed (requires targeted context).');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
