'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),puppeteer=require('puppeteer-core');
const URL=process.argv[2]||'http://127.0.0.1:51932/';
(async()=>{
  const browser=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.setViewport({width:1260,height:720});
    await page.evaluateOnNewDocument(()=>{window.requestAnimationFrame=()=>1;});
    await page.goto(URL);
    const expect=await page.evaluate(()=>{
      const keys=['nwglide','nwprism','nwthird','nwgrav'];
      return {cast:keys.every(k=>CST.includes(k)), pose:Function.name==='Function'&&typeof HERO_ACT_POSE.newton==='function',
        fx:['nwInertia','nwPrismHead','nwReaction','nwGravityPull','nwNewtonImpact'].every(k=>HKK.includes(k))};
    });
    assert.deepEqual(expect,{cast:true,pose:true,fx:true});
    await page.waitForFunction(()=>['newton-sprung-car','newton-glass-prism','newton-lever','newton-bob','newton-orchard','newton-fruit',
      'newton-pose-sled','newton-pose-optic','newton-pose-brace','newton-pose-pull','newton-pose-plant'].every(fxOk),{timeout:15000});
    const report=await page.evaluate(()=>{
      const y=(GT+GB)/2, snapshot=()=>buildSnap();
      const reset=(pvp,lv=1)=>{toTitle();startTraining('newton',pvp);Object.assign(G.training,{level:lv,noCooldown:false,unlimitedEnergy:false,invincible:false, collapsed:true});const p=G.players[0],e=G.training.target;
        Object.assign(p,{x:285,y,face:1,z:0,vx:0,vy:0,inv:0,hp:105,meter:300,anim:0, state:'idle'});Object.assign(e,{x:390,y,z:0,vx:0,vy:0,inv:0,hp:820,maxHp:820,state:pvp?'idle':'move'});ME=p;return [p,e];};
      const cast=(p,slot)=>{ME=p;p.buf[slot]=5; trySkills();};
      const pick=(name)=>G.hk.find(o=>o.kind===name);
      const run=(n)=>{for(let k=0;k<n;k++)step();};
      const visible=(p,kind)=>{const req=FXI[kind];const d=ctx.drawImage;let result=false;
        ctx.drawImage=function(im,...args){if(im===req)result=true;return d.call(this,im,...args)};
        try{drawPlayer(p);}finally{ctx.drawImage=d;}
        return result;};
      const a=[];
      for(const pvp of [false,true]){
        let [p,e]=reset(pvp);cast(p,'gale');run(9);
        const q=[p.x>285,e.hp<820,!!pick('nwInertia'),visible(p,'newton-pose-sled'),p.meter, p.cast];
        [p,e]=reset(pvp);cast(p,'root');run(11);let ray=G.hk.filter(o=>o.kind==='prism');
        const opt=[e.hp<820,ray.length,!!pick('nwPrismHead'),visible(p,'newton-pose-optic'),p.meter, p.cast];
        [p,e]=reset(pvp);cast(p,'vac');run(7);
        if(pvp)hitPvP(p,{by:e,dmg:5,id:'L1',el:'none',chip:true},-1);
        else hurtPlayer(p,5,-1,false,'none',e);
        const r=[p.reflN,p.hp,e.hp<820,!!pick('nwReaction'),visible(p,'newton-pose-brace'),p.meter];
        [p,e]=reset(pvp);cast(p,'beam');run(12);const preview=pick('nwGravityPull');
        const before=[p.meter,!!preview,visible(p,'newton-pose-pull'),preview?.tgs?.includes(e),preview?.x];
        run(30);const f=[before,e.hp<820,e.x];
        [p,e]=reset(pvp);p.meter=ultCost(1,p);p.buf.ult=5;startUlt();const pose=visible(p,'newton-pose-plant');p.buf.ult=0;
        for(let k=0;k<150&&!pick('apple');k++)step();
        let apple=pick('apple'); let hasMoved=false, hp=e.hp;
        if(apple){const expected={x:e.x+85,y:e.y+26};Object.assign(e,expected);const t0=nwFruitDestination(apple);const p0=unpackSkillFx(packSkillFx(apple));hasMoved=Math.abs(t0.x-expected.x)<1&&Math.abs(p0.tg.x-expected.x)<1; for(let k=0;k<37;k++){e.x=expected.x;e.y=expected.y;step();}}
        let u=[pose,!!apple,hasMoved,e.hp<hp,!!pick('tree')];
        a.push({pvp,q,opt,r,f,u});
      }
      return a;
    });
    console.log(JSON.stringify(report));
    for(const m of report){
      assert.deepEqual(m.q.slice(0,4),[true,true,true,true]);assert.equal(m.q[5],'nwglide');
      assert.deepEqual(m.opt.slice(0,4),[true,7,true,true]);assert.equal(m.opt[5],'nwprism');
      assert.deepEqual(m.r.slice(0,5),[2,105,true,true,true]);
      assert.equal(m.f[0][0],250);assert.deepEqual(m.f[0].slice(1,4),[true,true,true]);assert.ok(m.f[1]);
      assert.deepEqual(m.u,[true,true,true,true,true]);
    }
    assert.deepEqual(errors,[]);
    if(process.env.NEWTON_SHOTS){
      for(const [slot,frames] of [['gale',16],['root',11],['vac',11],['beam',17],['ult',89]]){
        await page.evaluate(({slot,frames})=>{toTitle();startTraining('newton',true);G.training.collapsed=true;
          const p=G.players[0],e=G.training.target,y=(GT+GB)/2;Object.assign(p,{x:275,y,z:0,face:1,inv:0,meter:300});Object.assign(e,{x:537,y,z:0,face:-1,inv:0});ME=p;
          if(slot==='ult'){p.meter=ultCost(1,p);startUlt();}else{p.buf[slot]=5;trySkills();}
          for(let k=0;k<frames;k++)step();G.wipe=0;G.flash=0;render();},{slot,frames});
        await page.screenshot({path:path.join(process.env.NEWTON_SHOTS,slot+'.png')});
      }
    }
    if(process.env.NEWTON_NET==='1') await net(browser,errors);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

async function net(browser,errors){
  const host=await (await browser.createBrowserContext()).newPage(),guest=await (await browser.createBrowserContext()).newPage();
  for(const p of [host,guest]){p.on('pageerror',e=>errors.push(e.message));await p.goto(URL);}
  await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:18000});
  await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:18000});
  await guest.evaluate(()=>{MYLINE=['newton'];sendLine();});
  await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
  await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
  for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='newton',{timeout:15000});
  const hasNewClock=await host.evaluate(()=>typeof CINE_PROFILE!=='undefined'&&!!CINE_PROFILE.newton);
  if(hasNewClock)for(const p of [host,guest])await p.evaluate(()=>{
    const draw=CINE_ART.newton,local=CINE_F_LOCAL.newton;
    window.newtonDraws=[];
    const record=(render,pl,cue,g)=>{
      const old=g.drawImage,pics=[];g.drawImage=function(img,...a){if(/newton-/.test(img?.src||''))pics.push(img.src.split('/').at(-1));return old.call(this,img,...a);};
      try{const result=render(pl,cue,g);newtonDraws.push({id:cue.id,slot:cue.slot,phase:cue.progress,frame:G.frame,pics});return result;}finally{g.drawImage=old;}
    };
    CINE_ART.newton=(pl,cue,g)=>record(draw,pl,cue,g);
    CINE_F_LOCAL.newton=(pl,cue,g)=>record(local,pl,cue,g);
    CINE_ART.newton.sound=draw.sound;
  });
  const prep=slot=>{const [a,p]=G.players,y=(GT+GB)/2;G.hk=[];G.hitstop=0;Object.assign(a,{x:450,y,z:0,vz:0,vx:0,vy:0,face:1,inv:0,state:'idle',hp:650,maxHp:650});Object.assign(p,{x:550,y,z:0,vz:0,vx:0,vy:0,face:-1,meter:slot==='ult'?ultCost(1,p):180,inv:0,state:'idle',ultCool:0,ultRecovery:0});p.cds[slot]=0;p.buf[slot]=0;};
  for(const [slot,key,kind] of [['gale','nwglide','nwInertia'],['root','nwprism','nwPrismHead'],['vac','nwthird','third'],['beam','nwgrav','nwGravityPull'],['ult','ult','tree']]){
    if(hasNewClock)await host.waitForFunction(()=>G.frame>=(G.cineNext||0));
    await host.evaluate(prep,slot);await guest.evaluate(k=>devPress(DEV.solo,k),slot);
    if(hasNewClock&&(slot==='beam'||slot==='ult')){
      const id=await host.waitForFunction(slot=>G.cine?.slot===slot&&G.cine.id,{timeout:10000},slot).then(j=>j.jsonValue());
      for(const client of [host,guest])await client.waitForFunction(id=>{
        const d=window.newtonDraws.filter(x=>x.id===id);
        return d.some(r=>r.phase<.65&&r.pics.length)&&d.some(r=>r.phase>.73&&r.pics.length)&&d.every(r=>r.frame===d[0].frame);
      },{timeout:10000},id);
    }
    await guest.waitForFunction((k,t)=>G.hk.some(o=>o.kind===t&&o.by?.cls==='newton') && (k==='ult'||G.players[1].cast===k),{timeout:10000},key,kind);
    if(slot==='vac'){
      await host.evaluate(()=>{const [a,p]=G.players;a.inv=p.inv=0;hitPvP(p,{by:a,dmg:6,id:'L1',el:'none',chip:true},1);});
      await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='nwReaction'&&o.tg===G.players[0])&&G.players[0].hp<650,{timeout:8000});
    }else{
      if(slot==='ult') await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='apple'&&o.tg===G.players[0]),{timeout:10000});
      await guest.waitForFunction(()=>G.players[0].hp<650,{timeout:10000});
    }
  }
  assert.deepEqual(errors,[]);
  console.log('Actual host & guest verified for all five casts, hit, and target-linked visual packets.');
}
