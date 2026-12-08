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
      const checks = [], y = (GT + GB)/2;
      const check = (name, ok, detail={}) => checks.push({name, ok:!!ok, detail});
      const near = (a, b) => Math.abs(a-b)<0.001;
      const advance = n => { for(let i=0; i<n; i++) step(); };
      const place = (p, x, py=y) => Object.assign(p, {x,y:py,z:0,vx:0,vy:0,vz:0,inv:0,state:'idle',face:1});
      function pvp(hero, enemy='ronaldo', team=false){
        RUNON=false; MODE='pvp'; Object.assign(RULES,{mode:team?2:1,fmt:1,time:0,haz:0,can:0,hp:100,dmg:100});
        syncPVP(); newGame('play',[hero,enemy,...(team?['ronaldo','musk']:[])].map((id,i)=>mkPlayer(i,[],'solo',null,id)));
        G.pvp.st='fight'; G.players.forEach((p,i)=>{ place(p,[350,750,405,740][i]); p.meter=200; });
        return G.players;
      }
      function pve(hero){
        MODE='coop'; PVP=null; coRunStart([hero,'ronaldo'].map((id,i)=>mkPlayer(i,[],'solo',null,id)));
        G.queue=[]; G.between=1200; Object.assign(runSk(G.players[0]), {gale:1,root:1,vac:1,beam:1});
        G.players.forEach((p,i)=>{ place(p,350+55*i); p.meter=200; });
        return G.players;
      }
      function use(p, slot){
        const id=classOf(p).sk[SLOTS.indexOf(slot)][0];
        p.buf[slot]=5; advance(HK[id].at+1);
      }
      const lowOutput={ranger:1.12, biden:1.10, lincoln:1.10, darwin:1.10, einstein:1.12,
        confucius:1.15, turing:1.15, gates:1.12, yuan:1.15};
      // A chip hit avoids positional reactions. Element and hero passives are normalized to isolate the role scalar.
      for(const id of CLASS_ORDER){
        const [p,e]=pvp(id);
        const coefficient=[0.65, 1, 0.8, 0.7][pickRole(id)];
        let dmg, limited, ult, reflected;
        const saved=sigDmg; sigDmg=()=>1;
        try {
          const shot = () => hkHit(p,e,{id:'L1',dmg:5,kb:0,chip:true,sig:true,noMeter:true});
          let hp=e.hp; shot();
          const baseline=5*PVP_DMG*(archOf(p)==='warrior' ? 1 : p.dmgK)*elMul(elOf(p),elOf(e));
          dmg=hp-e.hp; hp=e.hp;
          srcRun(mkSrc(p,'gale'),()=>{ for(let i=0;i<10;i++) shot(); });
          limited=hp-e.hp;
          hp=e.hp;
          srcRun(mkSrc(p,'ult'),()=>hkHit(p,e,{id:'L1',dmg:5,kb:0,chip:true,sig:true,ult:true,noMeter:true}));
          ult=hp-e.hp; hp=e.hp;
          hkHit(p,e,{id:'L1',dmg:5,kb:0,chip:true,sig:true,reflected:true,noMeter:true});
          reflected=hp-e.hp;
          const boost=lowOutput[id] || 1;
          const basicBoost={mrbeast:2.2/1.755,mozart:3.7/3}[id]||1;
          const ultBoost={greta:1.1344,jensen:1.25}[id]||1;
          check(id+' PvP damage, unchanged cast caps and no double scaling on reflections',
            near(dmg,coefficient*baseline*boost*basicBoost) && near(limited,coefficient*10) &&
            near(ult,coefficient*baseline*boost*(ULT_PVP_K[id]||1)*ultBoost) && near(reflected,5) &&
            near(mkSrc(p,'ult').cap,35*coefficient),{dmg,expected:coefficient*baseline*boost*basicBoost,limited,ult,reflected});
        } finally { sigDmg=saved; }
      }
      for(const id of PICK_ROLES[1].ids){
        const allowed = PVP_DPS_UTILITY[id];
        const results = SLOTS.map(slot => {
          const [p,e]=pvp(id);
          srcRun(mkSrc(p,slot),()=>hkHit(p,e,{dmg:5,kb:0,stun:90,knockdown:true,pin:{}}));
          return e.state==='down' && pinned(e);
        });
        check(id+' PvP only its utility slot applies special hit control',SLOTS.every((slot,i)=>results[i]===(slot===allowed)));
      }
      for(const [hero,slot,x,frames] of [
        ['tesla','root',403,30], ['newton','gale',405,8], ['ponyma','beam',560,66],
      ]){
        const [p,e]=pvp(hero); place(e,x);
        use(p,slot); advance(frames);
        check(hero+' has short control in '+slot,pinned(e));
      }
      for(const mode of ['PvP','PvE']){
        for(const [hero,slots] of [
          ['ranger',['gale','vac']], ['mrbeast',['gale','vac']], ['vangogh',['root','vac']],
          ['gates',['gale','vac']], ['yuan',['vac','beam']], ['naiwa',['gale','vac']]
        ]){
          for(const slot of slots){
            const [p, second, third, other]=mode==='PvP'?pvp(hero,'ronaldo',true):pve(hero);
            const a=mode==='PvP'?third:second, enemy=mode==='PvP'?second:null;
            if(hero==='naiwa' && slot==='gale') place(a,610);
            else if(hero==='naiwa' && slot==='vac') place(a,420);
            else if(hero==='gates' && slot==='gale') place(a,650);
            a.hp-=30;
            if(enemy){ place(enemy,a.x,a.y); enemy.hp-=30; place(other,850); }
            const hp=a.hp, oldEnemy=enemy?.hp;
            use(p,slot);
            if(hero==='mrbeast' && slot==='gale'){
              const bill=G.hk.find(o=>o.kind==='bill'); if(bill){ a.x=bill.x; a.y=bill.y; }
            }
            if(hero==='mrbeast' && slot==='vac'){
              const tree=G.hk.find(o=>o.kind==='sapling'); if(tree){ a.x=tree.x; a.y=tree.y; }
            }
            if(hero==='gates' && slot==='vac'){
              check(mode+' gates R protects ally only',a.vaccineT>G.frame && !(enemy?.vaccineT>G.frame));
              continue;
            }
            if(hero==='yuan' && slot==='vac'){
              check(mode+' yuan R heals and empowers ally only',a.hp>hp && a.paddyStrike>G.frame && !(enemy?.paddyStrike>G.frame));
              continue;
            }
            const duration=hero==='mrbeast'?70:hero==='naiwa'?37:hero==='vangogh'&&slot==='vac'?32:12;
            advance(duration);
            check(mode+' '+hero+' '+slot+' benefits teammates only',(a.hp>hp+0.3 || a.barrier>0) &&
              (!enemy || (!enemy.barrier && enemy.hp<=oldEnemy+0.3)),{heal:a.hp-hp,shield:a.barrier});
          }
        }
      }
      {
        const [p,e]=pvp('tesla');
        place(e,394); ME=p; HK.tpcage.fn(p,1); const field=G.hk.find(o=>o.kind==='cage'), hp=e.hp;
        e.state='cast'; e.cast='parry'; e.t=PARRY.on;
        field.t=20; hkTick();
        check('Tesla R respects parry',e.hp===hp && !pinned(e));
        place(e,394); G.frame+=25; field.t=41; hkTick();
        const rooted=pinned(e), first=e.pinUntil;
        G.frame+=25; place(e,394); field.t=62; hkTick();
        check('Tesla R hits again without chaining roots',rooted && e.pinUntil===first && !pinned(e));
      }
      {
        const [p,e]=pvp('einstein'); place(e,500); use(p,'vac');
        const x=e.x; const rootAtStart=pinned(e);
        e.inp.held={right:true}; e.buf.dash=5; updatePlayer(e);
        const dashBlocked=e.x===x && e.state!=='dash';
        e.buf.dash=0; e.buf.light=5; updatePlayer(e);
        const couldAttack=e.state==='atk' && e.x===x;
        G.frame=e.pinUntil+1; place(e,500); e.inp.held={right:true}; updatePlayer(e);
        check('PvP root pins walking and dashes but allows attacks',rootAtStart && dashBlocked && couldAttack && e.x>500);
      }
      {
        const [p]=pve('einstein'), e=spawn('gob');
        Object.assign(e,{x:500,y,z:0,state:'move',cd:999}); use(p,'vac');
        const x=e.x; updateEnemy(e);
        const stopped=e.x===x && pinned(e);
        G.frame=e.pinUntil+1; updateEnemy(e);
        check('PvE root stops movement and expires',stopped && e.x!==x);
      }
      {
        const [p,e]=pvp('tesla'); place(e,400); ME=p;
        startUlt(1); advance(60);
        const oldTower=G.hk.find(o=>o.kind==='tower');
        hkFx({kind:'fwall',by:p,x:500,life:300}); srcPush(G.zones,{kind:1,x:400,y,r:90,t:0,life:200,by:p});
        G.pvp.round++; pvpRound(); G.pvp.st='fight';
        const hp=e.hp; advance(120);
        check('Next PvP round removes Tesla tower, firewall and old zones',oldTower && G.zones.length===0 &&
          !G.hk.some(o=>o.kind==='tower'||o.kind==='fwall') && e.hp===hp);
      }
      {
        RUNON=false; RUN=null; MODE='solo'; PVP=null; localStorage.removeItem('ssm_run');
        runNew('ranger');
        const opening=G.spawnT===36;
        const oldCount=G.enemies.length; advance(36); const waited=G.enemies.length===oldCount;
        advance(1); const spawned=G.enemies.length>oldCount && G.spawnT<=36;
        G.enemies=[]; G.queue=[]; G.between=0; step();
        const gap=G.between===65;
        G.wave=waveList().length-1; G.between=0; step();
        check('Solo faster openings, spawns, intermissions and stage clear',opening&&waited&&spawned&&gap&&G.winT===71);
      }
      for(const [world,loop] of [[0,0],[1,0],[2,0],[0,1]]){
        runNew('ranger'); Object.assign(RUN,{world,loop,stage:3,seed:24680,cr:100,perks:['bike']}); runEnter();
        G.wave=waveList().length-1; G.enemies=[]; G.queue=[]; G.between=0; G.winT=1; step();
        const after=RUN.cr, pending=G.state==='rclear' && runLoad()?.eliteBless;
        runClearStep({start:true});
        const first=G.players[0].perkChoices.map(o=>o.id);
        RUN=runLoad(); runEnter();
        const p=G.players[0], second=p.perkChoices.map(o=>o.id);
        perkInput({pick2:true});
        for(let i=0;i<13;i++) perkInput({});
        check('Solo '+(world+1)+'-4 loop '+(loop+1)+' offers 3 distinct saved choices, then enters x-5',
          pending && first.length===3 && new Set(first).size===3 && !first.includes('bike') &&
          first.join()===second.join() && RUN.cr===after && RUN.stage===4 && G.state==='play' &&
          RUN.perks.filter(x=>x===first[1]).length===1 && !runLoad()?.eliteBless);
      }
      return checks;
    });
    for(const r of results) console.log(r.ok?'PASS':'FAIL',r.name,JSON.stringify(r.detail));
    assert.deepEqual(errors,[]);
    assert.equal(results.filter(r=>!r.ok).length,0,'failed role and Solo checks');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
