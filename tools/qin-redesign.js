const assert = require('node:assert/strict');
const path = require('node:path');
const pw = require('puppeteer-core');

(async () => {
  const browser = await pw.launch({
    executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true,
    args: ['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']
  });
  const errors = [], base = process.argv[2] || 'http://127.0.0.1:51947/index.html';
  async function open(stepped) {
    const page = await (await browser.createBrowserContext()).newPage();
    page.on('pageerror', e => errors.push(e.message));
    if (stepped) await page.evaluateOnNewDocument(() => { requestAnimationFrame = () => 1; });
    await page.setViewport({width:1280,height:720});
    await page.goto(base);
    return page;
  }
  try {
    const page = await open(true);
    const result = await page.evaluate(() => {
      const out = [];
      function check(ok, msg) { if (!ok) throw Error(msg); }
      function init(pvp, face=1, offset=145, depth=0, lv=1) {
        toTitle(); startTraining('qin', pvp); G.wipe=0; G.flash=0;
        Object.assign(G.training,{collapsed:true,level:lv,invincible:false,freeEnergy:false,noCooldown:false});
        const p=G.players[0], q=G.training.target, y=(GT+GB)/2, x=face===1?280:680;
        Object.assign(p,{x,y,z:0,vx:0,vy:0,vz:0,meter:300,inv:0,state:'idle',face});
        Object.assign(q,{x:x+face*offset,y:y+depth,z:0,inv:0,hp:900,maxHp:900}); ME=p;
        function resetDummy() {
          Object.assign(q,{x:x+face*offset,y:y+depth,z:0,vx:0,vy:0,vz:0,inv:0,guard:0,stun:0,state:'idle'});
        }
        function advance(n) { for(let i=0;i<n;i++){ resetDummy(); step(); } }
        function cast(key) {
          if(pvp&&(key==='beam'||key==='ult')){
            devRelease(DEV.solo,key);devPress(DEV.solo,key);advance(1);devRelease(DEV.solo,key);
          }else{p.buf[key]=5;advance(1);p.buf[key]=0;}
          for(let guard=0;pvpCinematicView()&&guard<200;guard++)advance(1);
          check(!pvpCinematicView(),'presentation did not end');
        }
        return {p,q,cast,advance,resetDummy};
      }
      const effect = (kind, mode=0) => G.hk.find(o=>o.kind===kind&&o.z===mode);
      const packet = o => {
        const x = unpackSkillFx(packSkillFx(o));
        check(x.kind===o.kind && x.a===Math.round(o.a*10)/10 && x.b===Math.round(o.b*10)/10
          && x.life===o.life && x.z===o.z && x.r===o.r, 'Effect phase/geometry not preserved by guest packet: '+JSON.stringify(packSkillFx(o)));
      };
      for (const pvp of [false,true]) for (const face of [1,-1]) {
        let {p,q,cast,advance,resetDummy} = init(pvp,face);
        cast('gale'); advance(3);
        let o=effect('qi-lane');
        check(o&&q.hp===900, 'Q must create a telegraph before damage');
        packet(o);
        advance(12);
        check(q.hp<900&&effect('qi-lane',1), 'Q must stamp on its real hit');
        const qDamage = +(900-q.hp).toFixed(3);
        packet(effect('qi-lane',1));
        check(p.cds.gale>0,'Q cooldown should be charged');
        ({p,q,cast,advance}=init(pvp,face,231));
        cast('gale'); advance(18);
        check(q.hp===900,'Q hit beyond I tier endpoint');

        ({p,q,cast,advance,resetDummy}=init(pvp,face,166));
        cast('root'); advance(14);
        o=effect('qi-sentinel');
        check(o&&q.hp===900,'E must stand up/cock before the first strike');
        packet(o);
        const phases=[];
        for (let i=0;i<120;i++) {
          resetDummy(); const hp=q.hp; step();
          if(q.hp<hp) phases.push(o.t);
        }
        check(phases.join(',')==='28,78','E actual strikes must remain at 28 and 78: '+phases);

        ({p,q,cast,advance}=init(pvp,face));
        p.barrier=36; p.barrierT=250;
        cast('vac'); advance(6);
        check(p.barrier===36&&!effect('qi-sentinel',2),'R must not display jade when a stronger barrier refuses it');
        ({p,q,cast,advance}=init(pvp,face));
        cast('vac'); advance(6);
        const shield=pvp?13:16;
        o=effect('qi-sentinel',2);
        check(p.barrier===shield&&o&&o.a===1,'R amount/initial plate');
        packet(o);
        p.barrier=shield/2; advance(1);
        check(o.a===.5,'R plate must follow actual HP absorption');
        p.barrier=0; advance(1);
        check(!effect('qi-sentinel',2)&&effect('qi-sentinel',3),'R needs shatter on depletion while timer is alive');
        packet(effect('qi-sentinel',3));
        ({p,q,cast,advance}=init(pvp,face));
        cast('vac'); advance(6); p.barrierT=1; advance(1);
        check(!effect('qi-sentinel',2)&&!effect('qi-sentinel',3),'Expired jade must fade, never shatter');

        ({p,q,cast,advance}=init(pvp,face,145));
        p.meter=49; cast('beam'); advance(14);
        check(!effect('qi-lane',2)&&p.cds.beam===0&&p.meter===49,'F must reject energy 49');
        p.meter=50; cast('beam'); advance(14);
        o=effect('qi-lane',2);
        check(o&&q.hp===900&&p.barrier===(pvp?10:15)&&p.cds.beam>0&&p.meter===0,'F must deploy flags, shield, cost 50 and not deal damage: '+JSON.stringify({pvp,fx:!!o,hp:q.hp,shield:p.barrier,cd:p.cds.beam,meter:p.meter}));
        packet(o);
        check(q.pinUntil>G.frame,'F must pin real enemies in its volume');
        const pin=q.pinUntil;
        advance(40);
        check(q.pinUntil===pin,'F pinned the same target twice');
        ({p,q,cast,advance}=init(pvp,face,145,49));
        cast('beam'); advance(22);
        check(!(q.pinUntil>G.frame),'F pinned outside its lane');

        ({p,q,cast,advance,resetDummy}=init(pvp,face,145));
        const cost = ultCost(1,p); p.meter=cost;
        cast('ult'); advance(50);
        check(p.meter===0,'Ultimate cost changed');
        o=effect('qi-circle');
        check(o&&q.hp===900&&p.barrier===(pvp?12:20),'Ultimate must raise actual shield and mark the court before damage');
        packet(o);
        const phasesU=[];
        for(let i=0;i<130;i++){
          resetDummy(); const hp=q.hp; step();
          if(q.hp<hp) phasesU.push(o.t);
        }
        check(phasesU.length>0&&phasesU.every(t=>[28,62,96].includes(t)), 'Ultimate must strike at only 28,62,96: '+phasesU);
        if(!pvp) check(phasesU.join(',')==='28,62,96','PvE missed a court stage');
        out.push({pvp,face,qDamage,phases,phasesU});
      }
      return out;
    });
    await page.waitForFunction(() => ['qin-seal','qin-sentinel','qin-jade','qin-banner','qin-court'].every(fxOk),{timeout:15000});
    const artwork = await page.evaluate(() => {
      const stages = [
        ['Q approach','gale',3,'qin-seal'], ['Q stamp','gale',9,'qin-seal'],
        ['E summon','root',16,'qin-sentinel'], ['E strike','root',38,'qin-sentinel'],
        ['R jade','vac',13,'body-material'], ['F ready','beam',7,'qin-banner'], ['F banner','beam',20,'qin-banner'],
        ['U shield','ult',72,'qin-court'], ['U halberd','ult',105,'qin-court'], ['U hammer','ult',142,'qin-court']
      ];
      globalThis.qinShot = k => {
        const [name,key,frames,asset]=stages[k];
        toTitle(); startTraining('qin',false); G.wipe=0; G.flash=0;
        Object.assign(G.training,{collapsed:true,level:1,invincible:false,freeEnergy:false,noCooldown:false});
        const p=G.players[0],q=G.training.target,y=(GT+GB)/2;
        Object.assign(p,{x:260,y,z:0,vx:0,vy:0,meter:300,inv:0,state:'idle',face:1});
        Object.assign(q,{x:420,y,z:0,inv:0,hp:900,maxHp:900}); ME=p;
        if(key==='ult')p.meter=ultCost(1,p); p.buf[key]=5; step(); p.buf[key]=0;
        for(let i=0;i<frames;i++){
          Object.assign(q,{x:420,y,z:0,vx:0,vy:0,vz:0,inv:0,guard:0,stun:0,state:'idle'});
          step();
        }
        const used = [],draw = ctx.drawImage;let qinBody=false;
        ctx.drawImage = function(im,...args){
          if(im.src?.includes(asset+'.webp')||(asset==='body-material'&&qinBody&&im instanceof HTMLCanvasElement))used.push(args);
          qinBody=!!im.src?.includes('/qin');
          return draw.call(this,im,...args);
        };
        try { render(); } finally { ctx.drawImage=draw; }
        if(!used.length)throw Error(name+' not drawn at '+frames+' steps: '+JSON.stringify(G.hk.map(o=>[o.kind,o.t,o.z])));
        return name;
      };
      return stages.map((_,i)=>globalThis.qinShot(i));
    });
    if(process.env.QIN_SHOTS){
      for(let i=0;i<artwork.length;i++){
        await page.evaluate(k=>globalThis.qinShot(k),i);
        await page.screenshot({path:path.join(process.env.QIN_SHOTS,'qin-'+String(i+1).padStart(2,'0')+'.png')});
      }
    }
    await page.waitForFunction(() => ['qin-acts-a','qin-acts-b'].every(fxOk)&&typeof HERO_ACT_POSE.qin==='function',{timeout:15000});
    const poses=await page.evaluate(() => {
      const cases=[
        ['gale',4,'qin-acts-a',0],['gale',11,'qin-acts-a',3],
        ['root',4,'qin-acts-a',1],['root',11,'qin-acts-a',4],
        ['vac',3,'qin-acts-a',2],['vac',8,'qin-acts-a',5],
        ['beam',7,'qin-acts-b',0],['beam',15,'qin-acts-b',1],
        ['ult',10,'qin-acts-b',2],['ult',51,'qin-acts-b',3],
      ];
      globalThis.qinBodyShot=(i,face=1)=>{
        const [key,frames,atlas,tile]=cases[i];
        toTitle(); startTraining('qin',false); G.wipe=0; G.flash=0;
        Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false});
        const p=G.players[0],q=G.training.target,y=(GT+GB)/2,x=face>0?260:700;
        Object.assign(p,{x,y,z:0,vx:0,vy:0,meter:key==='ult'?ultCost(1,p):300,inv:0,state:'idle',face});
        Object.assign(q,{x:x+face*160,y,z:0,inv:0,hp:900,maxHp:900}); ME=p;
        p.buf[key]=5;step();p.buf[key]=0;
        for(let j=0;j<frames;j++){
          Object.assign(q,{x:x+face*160,y,z:0,vx:0,vy:0,vz:0,inv:0,guard:0,stun:0,state:'idle'});
          step();
        }
        const fn=ctx.drawImage,seen=[];
        ctx.drawImage=function(im,...args){
          if(im.src?.includes('qin-acts-'))seen.push([im.src.split('/').at(-1),args[0]/args[2],Math.sign(ctx.getTransform().a)]);
          return fn.call(this,im,...args);
        };
        try{render();}finally{ctx.drawImage=fn;}
        if(!seen.some(([file,n,sign])=>file===atlas+'.webp'&&n===tile&&sign===face))
          throw Error('authored Qin body was not rendered for '+key+'/'+frames+'/'+face+': '+JSON.stringify(seen)+' p.t='+p.t);
        return key+'/'+tile;
      };
      return cases.map((_,i)=>[globalThis.qinBodyShot(i,1),globalThis.qinBodyShot(i,-1)]);
    });
    if(process.env.QIN_SHOTS)for(let i=0;i<poses.length;i++){
      await page.evaluate(k=>globalThis.qinBodyShot(k),i);
      await page.screenshot({path:path.join(process.env.QIN_SHOTS,'qin-body-'+String(i+1).padStart(2,'0')+'.png')});
    }
    if(process.env.QIN_NET==='yes'){
      const host=await open(false),guest=await open(false);
      await host.evaluate(()=>netHost()); await host.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:15000});
      await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));
      await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:18000});
      await guest.evaluate(()=>{MYLINE=['qin'];sendLine();});
      await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
      await new Promise(r=>setTimeout(r,850)); await host.evaluate(()=>startRoom());
      for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1].cls==='qin',{timeout:15000});
      for(const page of [host,guest]){
        await page.waitForFunction(()=>['qin-acts-a','qin-acts-b'].every(fxOk),{timeout:15000});
        await page.evaluate(()=>{
          const orig=ctx.drawImage;
          globalThis.qinRemotePoses=new Set();
          ctx.drawImage=function(im,...args){
            if(im.src?.includes('qin-acts-'))qinRemotePoses.add(im.src.split('/').at(-1)+'#'+args[0]/args[2]);
            return orig.call(this,im,...args);
          };
        });
      }
      await host.evaluate(()=>{
        const [e,q]=G.players,y=(GT+GB)/2;
        Object.assign(e,{x:420,y,z:0,face:-1,inv:0,state:'idle',hp:650,maxHp:650});
        Object.assign(q,{x:275,y,z:0,face:1,meter:300,inv:0,state:'idle'});
      });
      for(const page of [host,guest])await page.evaluate(()=>{
        window.qinFadeProof={painted:0,hadShield:false,expiredFrames:0,oldRings:0,lateArmor:0};
        const status=drawStatusFx,paint=paintFx,player=drawPlayer,art=ctx.drawImage;
        let onQin=false,body=false;
        drawStatusFx=function(p){
          onQin=p?.cls==='qin';
          try{return status.call(this,p);}finally{onQin=false;}
        };
        paintFx=function(id,n,...args){
          if(onQin&&id==='status-protection'&&n===0)qinFadeProof.oldRings++;
          return paint.call(this,id,n,...args);
        };
        drawPlayer=function(p){
          const on=p?.cls==='qin';
          try{
            body=false;
            if(on){
              if(p.barrier>0)qinFadeProof.hadShield=true;
              if(p.barrier<=0&&qinFadeProof.hadShield)qinFadeProof.expiredFrames++;
            }
            return player.call(this,p);
          }finally{body=false;}
        };
        ctx.drawImage=function(im,...args){
          if(im instanceof HTMLCanvasElement&&body){
            if(G.players[1]?.barrier>0)qinFadeProof.painted++;
            else if(qinFadeProof.hadShield)qinFadeProof.lateArmor++;
          }
          body=!!im?.src?.includes('/qin');
          return art.call(this,im,...args);
        };
      });
      await guest.evaluate(()=>{devPress(DEV.solo,'beam');});
      for(const p of [host,guest])await p.waitForFunction(()=>G.hk.some(o=>o.kind==='qi-lane'&&o.z===2&&o.by?.cls==='qin')&&G.players[1].barrier===10,{timeout:8000});
      await guest.waitForFunction(()=>(G.players[0].netStatus&STATUS_FX.root)!==0,{timeout:8000});
      for(const p of [host,guest])await p.waitForFunction(()=>G.players[1].state==='idle',{timeout:8000});
      for(const p of [host,guest]){
        await p.waitForFunction(()=>qinFadeProof.expiredFrames>10,{timeout:12000});
        const fade=await p.evaluate(()=>{
          // Read before the next shield is cast; the previous shield must age out naturally.
          const proof={...qinFadeProof};
          return proof;
        });
        assert.ok(fade.hadShield&&fade.painted>0,JSON.stringify(fade));
        assert.equal(fade.oldRings+fade.lateArmor,0,JSON.stringify(fade));
        console.log('PASS real Qin F barrier naturally expires, no legacy shield ring or repaint leak '+JSON.stringify(fade));
      }
      await guest.evaluate(()=>{devPress(DEV.solo,'vac');});
      for(const p of [host,guest])await p.waitForFunction(()=>G.hk.some(o=>o.kind==='qi-sentinel'&&o.z===2&&o.by?.cls==='qin')&&G.players[1].barrier===13,{timeout:8000});
      async function placeGuestAndOpponent() {
        await host.waitForFunction(()=>G.players[1].state==='idle'&&
          !G.hk.some(o=>['qi-lane','qi-circle','qi-sentinel'].includes(o.kind)&&
            (o.kind!=='qi-sentinel'||o.z===0)),{timeout:8000});
        await host.evaluate(()=>{
          const [e,q]=G.players,y=(GT+GB)/2;
          Object.assign(e,{x:420,y,z:0,vx:0,vy:0,vz:0,face:-1,inv:0,state:'idle',hp:650,maxHp:650});
          Object.assign(q,{x:275,y,z:0,vx:0,vy:0,vz:0,face:1,meter:300,inv:0,state:'idle',barrier:0,barrierT:0});
        });
        await guest.waitForFunction(()=>G.players[0].hp===650&&G.players[1].meter===300,{timeout:6000});
      }
      function waitOnBoth(predicate,...args) {
        return Promise.all([host,guest].map(p=>p.waitForFunction(predicate,{timeout:9000},...args)));
      }
      for(const [key,kind,mode] of [['gale','qi-lane',1],['root','qi-sentinel',0],['ult','qi-circle',0]]) {
        await placeGuestAndOpponent();
        const hit=waitOnBoth((kind,z)=>G.players[0].hp<650&&
          G.hk.some(o=>o.kind===kind&&o.z===z&&o.by?.cls==='qin'),kind,mode);
        const ready=key==='gale'
          ? waitOnBoth(()=>G.players[0].hp===650&&G.hk.some(o=>o.kind==='qi-lane'&&o.z===0&&o.by?.cls==='qin'))
          : waitOnBoth((kind,z)=>G.players[0].hp===650&&
            G.hk.some(o=>o.kind===kind&&o.z===z&&o.by?.cls==='qin'),kind,mode);
        await guest.evaluate(key=>{devPress(DEV.solo,key);}, key);
        await Promise.all([ready,hit]);
        if(key==='ult')await waitOnBoth(()=>G.players[1].barrier===12);
      }
      for(const p of [host,guest])await p.waitForFunction(()=>
        ['qin-acts-a.webp#3','qin-acts-a.webp#4','qin-acts-a.webp#5','qin-acts-b.webp#1','qin-acts-b.webp#3']
          .every(k=>qinRemotePoses.has(k)),{timeout:8000});
      console.log('PASS live online PvP: guest cast all five inputs; Q/E/U windups and actual opponent HP loss were synced, F/R synchronized flags, root and true shield, and both rendered all five authored release poses');
    }
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({result,artwork,poses}));
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
