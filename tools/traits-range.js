const assert = require('node:assert/strict');
const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: 'new',
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.argv[2] || 'http://localhost:8765/index.html');
    const results = await page.evaluate(() => {
      const checks = [], y = (GT+GB)/2;
      const basic = {id:'L1',dmg:10,kb:0,chip:true,noMeter:true};
      const skill = {dmg:10,kb:0,chip:true,noMeter:true};
      const close = (a,b) => Math.abs(a-b)<1e-5;
      const set = (e,x=405,py=y) => Object.assign(e,{x,y:py,z:0,face:1,inv:0,state:e.isP?'idle':'move',vx:0,vy:0});
      const once = (p,e,a=basic) => { const hp=e.hp; hkHit(p,e,a); return hp-e.hp; };
      function scene(id,pvp=false,foe='ronaldo'){
        MODE=pvp?'pvp':'solo'; RUNON=false;
        Object.assign(RULES,{mode:pvp?1:0,fmt:1,haz:0,can:0,time:0,dmg:100,hp:100});
        syncPVP();
        newGame('play',[mkPlayer(0,[],'solo',null,id),...(pvp?[mkPlayer(1,[],'solo',null,foe)]:[])]);
        if(pvp) G.pvp.st='fight';
        G.queue=[]; G.between=2000; G.props=[]; G.frame=120; G.combo=0;
        const p=set(G.players[0],350), e=set(pvp?G.players[1]:spawn('gob'));
        e.hp=e.maxHp=500; p.meter=100; return [p,e];
      }
      const check = (name, fn) => {
        try { checks.push({name,pass:!!fn()}); } catch(e){ checks.push({name,pass:false,error:e.message}); }
      };
      const sharedTraits = new Set(['musk','carney','leijun','ronaldo','jackma','ponyma','newton','einstein',
        'davinci','picasso','mozart','brucelee','mendeleev','edison','vangogh','turing','jobs','washington','buffett','naiwa']);
      const trait = (id, test, pvp=false, foe) => {
        const modes = sharedTraits.has(id) ? [false,true] : [pvp];
        for(const mode of modes) check(id+' '+(mode?'PvP':'PvE'),()=>test(...scene(id,mode,foe)));
      };
      trait('ranger',(p,e)=>{ e.hp=1; once(p,e); return e.dead&&G.hk.some(o=>o.kind==='sapling'&&o.by===p); });
      trait('musk',(p)=>{ p.buf.root=5; updatePlayer(p); const cd=p.cds.root;
        for(let i=0;i<25;i++) updatePlayer(p);
        p.buf.root=5; updatePlayer(p);
        return HERO_JUMPS.musk===3&&p.cast==='recall'&&p.cds.root===Math.round(cd*0.6); });
      trait('mrbeast',(p,e)=>{ const base=sigDmg(p,e,basic); p.pc=10;p.pcT=G.frame;
        const boosted=sigDmg(p,e,basic); once(e,p); return close(boosted,base*1.1)&&p.pc===0; },true);
      trait('greta',(p,e)=>{ for(let i=0;i<300;i++) sigTick(p); const boosted=sigDmg(p,e,basic);
        sigHit(p,e,basic,10); hkHit(e,p,{dmg:4,kb:10,stun:12,noMeter:true}); return boosted===2&&p.sigS===0&&p.vx===0; },true);
      trait('carney',(p)=>{p.anim=119; sigTick(p); return close(p.meter,102);});
      trait('leijun',(p)=>{p.meter=200;p.buf.root=5;updatePlayer(p);return sigUnit(p)===80&&p.cds.root===Math.round(classOf(p).sk[1][2]*(hasPerk('turbine',p)?0.65:1)*0.8);});
      trait('ronaldo',(p,e)=>{p.sigN=6;ME=p;doJump(0);return sigDmg(p,e,basic)===2&&p.vz===13.75&&sigOf(p).dashK===1.3;});
      trait('jackma',(p,e)=>{p.sigN=10;p.cds.root=120;sigHit(p,e,basic,10);return p.cds.root===54&&p.meter===111;});
      trait('ponyma',(p,e)=>{const effective=sigDmg(p,e,skill);once(p,e,skill);return close(effective,1.06)&&e.friendBy===p;},true);
      trait('trump',(p,e)=>{const base=once(e,p);once(p,e);const taxed=once(e,p);return e.tariffT>G.frame&&close(taxed,base*0.85);},true);
      trait('biden',(p,e)=>{p.hp=p.maxHp*0.3;const boost=sigDmg(p,e,basic);hurtPlayer(p,2000,-1,true,'energy');
        return close(boost,1.3)&&p.hp===Math.round(p.maxHp*0.25);});
      trait('newton',(p,e)=>{p.anim=299;const hp=e.hp;sigTick(p);return e.hp<hp&&G.parts.some(o=>o.sub==='apple');});
      trait('einstein',(p,e)=>{p.meter=250;ME=p;startDash(1);return pinned(e)&&close(sigDmg(p,e,basic),1.2);});
      trait('darwin',(p,e)=>{once(e,p,{...basic,el:'flow'});once(e,p,{...basic,el:'energy'});return p.adapt.flow===1&&p.adapt.energy===1;},true);
      trait('davinci',(p,e)=>{G.frame=600;const boost=sigDmg(p,e,basic);G.frame=1200;p.anim=30;p.hp-=7;const hp=p.hp;sigTick(p);return boost===1.25&&close(p.hp,hp+1.3);});
      trait('picasso',(p,e)=>{p.hp-=30;const hp=p.hp;sigHit(p,e,basic,10);const rooted=pinned(e);G.frame=480;sigHit(p,e,basic,10);return rooted&&close(p.hp,hp+1.56);});
      trait('curie',(p,e)=>{for(let i=0;i<7;i++)sigHit(p,e,basic,10);const other=set(spawn('gob'),470); const hp=e.hp;
        sigTick(p);sigKill(p,e);return e.rad===5&&e.hp===hp-5&&other.rad===5;});
      trait('tesla',(p,e)=>{p.sigN=2; const o=set(spawn('gob'),440),hp=o.hp;sigHit(p,e,basic,10);return o.hp<hp;});
      trait('mozart',(p,e)=>{for(let i=0;i<8;i++){G.frame=160+i*40;sigHit(p,e,basic,10);}return p.cadT===300&&close(sigDmg(p,e,basic),1.62);});
      trait('shakespeare',(p,e)=>{p.cds.root=100;p.sigK=4;sigKill(p,e);return p.cds.root===0&&p.meter===125;});
      trait('brucelee',(p,e)=>{ME=p;perfectDodge(p);const boost=sigDmg(p,e,basic); for(let i=0;i<3;i++)sigHit(p,e,basic,10);return HERO_JUMPS.brucelee===3&&boost===1.5&&p.sigBuff===0;});
      trait('confucius',()=>{SOLO_CLS='confucius';MODE='solo';PVP=null;RUN={v:1,hero:SOLO_CLS,world:0,stage:0,loop:0,cr:0,gas:0,sk:{gale:1,root:1,vac:1,beam:1},ult:true,perks:[],hp:1,meter:125};RUNON=true;newGame('play');let p=G.players[0]; p.sigK=7;sigKill(p,spawn('gob'));runCapture(p);newGame('play');p=G.players[0];
        return p.sigLv===1&&p.sigK===8&&p.maxHp>=CLASSES.confucius.hp+5&&close(sigDmg(p,spawn('gob'),basic),1.03);});
      trait('mendeleev',(p)=>{for(let i=0;i<480;i++)sigTick(p);return p.mdI===1&&p.el===MD_EL[1];});
      trait('edison',(p,e)=>{for(let i=0;i<33;i++)sigHit(p,e,basic,10);p.buf.root=5;updatePlayer(p);updatePlayer(p);
        const charged=srcRun(p.srcTok,()=>sigDmg(p,e,skill));const separate=srcRun(mkSrc(p,'beam'),()=>sigDmg(p,e,skill));return charged===2&&separate===1&&!p.sweatArm;});
      trait('bolt',(p,e)=>{p.vx=4;set(e,380);const hp=e.hp;for(let i=0;i<120;i++)sigTick(p);return HERO_JUMPS.bolt===3&&close(p.spdK,1.3)&&e.hp<hp;});
      trait('lincoln',(p,e)=>{const a=set(spawn('brute'),400);a.shield=50;a.face=-1;hkHit(p,a,{...basic,dmg:4},1);
        return sigOf(p).reachK===1.15&&close(a.shield,47.6);});
      trait('earhart',(p,e)=>{set(spawn('gob'),435);set(spawn('gob'),450);const random=Math.random;Math.random=()=>0.1;
        try{return sigOf(p).dashK===1.15&&sigOf(p).preHurt(p,20)==='miss';}finally{Math.random=random;}});
      trait('vangogh',(p,e)=>{once(p,e);return G.hk.some(o=>o.kind==='swirl'&&o.by===p);});
      trait('turing',(p,e)=>{const base=sigDmg(p,e,skill);once(p,e,skill);return close(sigDmg(p,e,skill),base*1.15)&&close(sigHurt(p,20,e),17);},true);
      trait('jobs',(p,e)=>{p.meter=300;p.buf.beam=5;const random=Math.random;Math.random=()=>0.01;
        try{for(let i=0;i<35;i++)updatePlayer(p);return G.texts.some(t=>t.str==='ONE MORE THING…');}finally{Math.random=random;}});
      trait('gates',(p,e)=>{e.hp=1;once(p,e);sigTick(p);return p.barrier===1;});
      trait('jensen',(p,e)=>{const other=set(spawn('gob'),435), token=mkSrc(p,'root');
        return srcRun(token,()=>{sigHit(p,e,skill,10);sigHit(p,e,skill,10); const next=sigDmg(p,other,skill);sigHit(p,other,skill,10);
          return token.jensenTargets.size===2&&close(next,1.1)&&sigDmg(p,e,skill)===1.1;});});
      trait('churchill',(p)=>{p.hp=10;const reduced=sigHurt(p,100);
        hurtPlayer(p,2000,1,true,'energy');return reduced<70&&p.hp===1&&p.furyT>G.frame;});
      trait('yuan',(p)=>{const ally=set(mkPlayer(1,[],'solo',null,'ronaldo'),350);G.players.push(ally);ally.hp-=30;
        for(let i=0;i<60;i++)sigTick(p);const hp=ally.hp;sigTick(ally);return close(ally.hp-hp,ally.maxHp*0.0065)&&close(sigHurt(ally,20),17);});
      trait('washington',(p,e)=>{p.sigN=2;return sigDmg(p,e,basic)===2;});
      trait('buffett',(p,e)=>{for(let i=0;i<27;i++)sigHit(p,e,basic,10);const total=sigDmg(p,e,basic);sigHurt(p,10);return total===1.25&&p.bfI===12;});
      trait('naiwa',(p)=>{p.hp=p.maxHp*0.3;const hp=p.hp;sigTick(p);const healed=p.hp;sigTick(p);return healed>hp&&p.hp===healed&&HERO_JUMPS.naiwa===3;});

      trait('ranger',(p,e)=>{
        for(let i=0;i<5;i++) once(p,e);
        if(G.hk.some(o=>o.kind==='sapling')) return false;
        once(p,e);
        return G.hk.some(o=>o.kind==='sapling'&&o.by===p&&o.x===p.x);
      },true);
      trait('mrbeast',(p,e)=>{G.combo=20;return close(sigDmg(p,e,basic),1.1);});
      trait('greta',(p,e)=>{for(let i=0;i<300;i++) sigTick(p); const boosted=sigDmg(p,e,basic);
        sigHit(p,e,basic,10); hurtPlayer(p,4,-1,false);return boosted===2&&p.sigS===0&&p.vx===0;});
      trait('trump',(p,e)=>{const before=eDmg(e,10);once(p,e);return close(eDmg(e,10),before*0.85);});
      trait('biden',(p,e)=>{p.hp=p.maxHp*0.3; gainMeter(p,10,true);return close(sigDmg(p,e,basic),1.3)&&p.meter===115;},true);
      trait('darwin',(p)=>{hurtPlayer(p,4,-1,false,'flow');p.inv=0;p.state='idle';hurtPlayer(p,4,-1,false,'energy');
        return p.adapt.flow===1&&p.adapt.energy===1;});
      trait('curie',(p,e)=>{for(let i=0;i<5;i++) sigHit(p,e,basic,10);const hp=e.hp;sigTick(p);
        return e.rad===5&&close(hp-e.hp,5*PVP_DMG*pvpRoleDamage(p));},true);
      trait('tesla',(p,e)=>{p.sigN=2;const hit=once(p,e); return hit>once(p,e)&&p.sigN===4;},true);
      trait('shakespeare',(p,e)=>{
        p.cds.root=100;
        for(let i=0;i<5;i++) once(p,e);
        if(p.cds.root!==40||p.meter!==110) return false;
        for(let i=5;i<25;i++) once(p,e);
        skAct(p);
        return sigDmg(p,e,skill)===2&&!p.actBuf;
      },true);
      trait('confucius',(p,e)=>{const max=p.maxHp;for(let i=0;i<8;i++) once(p,e);
        return p.sigLv===1&&p.maxHp===max+5&&close(sigDmg(p,e,basic),1.03);},true);
      trait('bolt',(p,e)=>{p.vx=4;const hp=e.hp;for(let i=0;i<120;i++) sigTick(p);
        return close(p.spdK,1.3)&&e.hp===hp;},true);
      trait('lincoln',(p)=>sigOf(p).reachK===1.15,true);
      trait('earhart',(p,e)=>{
        const random=Math.random;Math.random=()=>0;
        try { if(sigOf(p).preHurt(p)!==null) return false; p.running=true;
          return sigOf(p).preHurt(p)==='miss'&&sigOf(p).preHurt(p)===null;
        } finally { Math.random=random; }
      },true);
      trait('gates',(p,e)=>{for(let i=0;i<6;i++) once(p,e);sigTick(p);return p.barrier===3;},true);
      trait('jensen',(p,e)=>srcRun(mkSrc(p,'root'),()=>{
        sigHit(p,e,skill,10);sigHit(p,e,skill,10,true);const next=sigDmg(p,e,skill);
        for(let i=0;i<5;i++) sigHit(p,e,skill,10);
        return close(next,1.1)&&close(sigDmg(p,e,skill),1.3);
      }),true);
      trait('churchill',(p)=>{p.hp=p.maxHp*0.25;return close(sigHurt(p,100),70);},true);
      trait('yuan',(p)=>{
        G.pvp.teams=true; const ally=set(mkPlayer(2,[],'solo',null,'ronaldo'),p.x);G.players.push(ally);
        ally.hp-=30;for(let i=0;i<60;i++) sigTick(p);const hp=ally.hp;sigTick(ally);
        return close(ally.hp-hp,ally.maxHp*0.00325)&&close(sigHurt(ally,20),17);
      },true);
      check('All roster passives have a description in both modes',()=>CLASS_ORDER.every(id=>passiveModeText(id,false)&&passiveModeText(id,true)));

      for(const pvp of [false,true]){
        const mode=pvp?'PvP':'PvE';
        for(const [hero,kind,first] of [['jensen','racks',20],['tesla','tower',48],['newton','tree',24]]){
          check(mode+' '+kind+' only locks within range',()=>{
            const [p,e]=scene(hero,pvp);set(p,110);set(e,930);
            srcRun(mkSrc(p,'ult'),()=>HULT[hero].tick(p,1,true));
            // Tesla has an immediate strike in addition to its tower. Measure the tower separately.
            const o=G.hk.find(t=>t.kind===kind), hp=e.hp;
            o.t=first-1;hkTick();const missed=e.hp===hp&&!G.hk.some(t=>t.kind==='apple');
            set(e,o.x+AUTO_TARGET_RANGE-1,o.y);o.t=first-1;hkTick();
            return missed&&(e.hp<hp||G.hk.some(t=>t.kind==='apple'&&t.tg===e));
          });
        }
        check(mode+' timed global hit respects the caster range',()=>{
          const [p,e]=scene('jobs',pvp);set(p,150);set(e,850);const hp=e.hp;
          ultHitAll(p,{dmg:12});const outside=e.hp===hp;set(e,790);ultHitAll(p,{dmg:12});
          return outside&&e.hp<hp;
        });
      }
      return checks;
    });
    for(const r of results) console.log(r.pass?'PASS':'FAIL',r.name,r.error||'');
    console.log('checks',results.length,'errors',errors.length);
    assert.deepEqual(errors,[]);
    assert.equal(results.filter(r=>!r.pass).length,0,'passive or auto-target regression');
  } finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });

