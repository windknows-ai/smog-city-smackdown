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
      const nearly = (x, y) => Math.abs(x-y) < 0.0001;
      const check = (name, pass, detail = {}) => checks.push({name, pass, detail});
      const advance = n => { for(let i=0; i<n; i++) step(); };
      const put = (p,x,dy=0) => Object.assign(p,{x,y:y+dy,z:0,vx:0,vy:0,vz:0,inv:0,state:'idle',face:1});
      const fighters = (hero, team) => [hero, 'ronaldo', ...(team ? ['brucelee', 'musk'] : [])]
        .map((id, i) => mkPlayer(i, [], 'solo', null, id));
      function pvp(hero, team=false){
        MODE='pvp'; Object.assign(RULES,{mode:team?2:1, fmt:1, haz:0, can:0, time:0, hp:100, dmg:100});
        syncPVP(); newGame('play',fighters(hero,team)); G.pvp.st='fight';
        G.players.forEach((p,i) => { put(p, [350, 505, 405, 580][i]); p.meter=100; });
        return G.players;
      }
      function pve(hero, level){
        MODE='coop'; PVP=null;
        RUNON=false; RUN=null; newGame('play',fighters(hero, false));
        // Fixture: enable shared rank-aware effects for ordinary cooperative fighters.
        RUN={sk:{gale:1,root:1,vac:1,beam:1},ult:true,perks:[],hp:1,cr:0,world:0,stage:0}; RUNON=true; G.run=true;
        G.queue=[]; G.enemies=[]; G.between=1200;
        G.players.forEach((p,i) => { put(p, 350+i*60); p.meter=100; p.hp=p.maxHp-35; });
        for(const k of SLOTS) runSk(G.players[0])[k]=level;
        return G.players;
      }
      function use(p, slot){
        const id = classOf(p).sk[SLOTS.indexOf(slot)][0];
        p.buf[slot]=5; advance(HK[id].at+1);
      }
      const hit = (from,to,settings={}) => hkHit(from,to,{dmg:10,kb:0,stun:18,...settings},-1);
      {
        const [p, enemy, ally] = pvp('gates',true);
        p.hp-=35; const hp=p.hp;
        use(p,'vac');
        hit(enemy,ally); const protectedAfterLight=ally.vaccineT>G.frame;
        const before=ally.hp;
        hit(enemy,ally,{launch:8});
        const first=ally.state, after=ally.hp, used=!(ally.vaccineT>G.frame);
        hit(enemy,ally,{knockdown:true});
        check('Gates 2v2: heal self, ally resists exactly one knockdown',p.hp>hp && protectedAfterLight &&
          after<before && first==='hurt' && used && ally.state==='down',{first,second:ally.state});
      }
      {
        const [p, enemy, ally] = pvp('gates',true);
        put(ally,750);
        use(p,'vac'); hit(enemy,p,{knockdown:true});
        check('Gates protects self if no ally is in range',p.state==='hurt' && !(ally.vaccineT>G.frame));
      }
      {
        const [p, enemy, ally] = pvp('gates',true);
        use(p,'vac'); pvpRound(); G.pvp.st='fight';
        hit(enemy,ally,{knockdown:true});
        check('Gates protection expires across rounds',ally.state==='down');
      }
      {
        const [p, enemy] = pvp('gates');
        use(p,'vac'); advance(301);
        hit(enemy,p,{knockdown:true});
        check('Gates protection expires after five seconds',p.state==='down');
      }
      {
        const [p, ally] = pve('gates',3);
        const hp=ally.hp; use(p,'vac');
        const healed=ally.hp>hp;
        hurtPlayer(ally,22,-1,true,'energy');
        check('Gates PvE III: ally heal and one knockdown resisted',healed && ally.state==='hurt' && !(ally.vaccineT>G.frame));
      }
      {
        const [p,enemy,ally] = pvp('biden',true);
        use(p,'vac'); ally.state='cast'; ally.cast='parry'; ally.t=PARRY.on;
        const before=ally.hp;
        hit(enemy,ally);
        const parried=ally.hp===before && ally.coverT>G.frame;
        ally.inv=0; ally.state='idle';
        hit(enemy,ally); const first=before-ally.hp, next=ally.hp;
        hit(enemy,ally); const second=next-ally.hp;
        check('Biden 2v2: guard survives a parry, reduces one allied hit',parried && second>0 &&
          nearly(first,second*0.65) && p.againT>G.frame && !(ally.coverT>G.frame),{first,second});
      }
      {
        const [p, enemy] = pvp('biden');
        const hp=p.hp; hit(enemy,p); const base=hp-p.hp;
        G.hitstop=0; p.hp=hp-20; put(p,350); use(p,'vac');
        const before=p.hp; hit(enemy,p); const after=p.hp;
        advance(55);
        check('Biden solo retains healing and existing 40% damage reduction',
          nearly(before-after,base*0.6) && p.hp>after && !(p.coverT>G.frame));
      }
      {
        const [p, ally] = pve('biden',1);
        const hp=ally.hp; use(p,'vac'); hurtPlayer(ally,12,-1,false,'energy');
        const first=hp-ally.hp, next=ally.hp; ally.inv=0;
        hurtPlayer(ally,12,-1,false,'energy');
        check('Biden PvE: ally reduces the first monster hit only',nearly(first,(next-ally.hp)*0.65));
      }
      {
        const [p, enemy, ally] = pvp('biden',true);
        use(p,'vac'); pvpRound(); G.pvp.st='fight';
        const hp=ally.hp; hit(enemy,ally);
        check('Biden protection expires across rounds',ally.hp<hp && !(ally.coverT>G.frame));
      }
      for(const mode of ['PvP','PvE']){
        const p = mode==='PvP' ? pvp('edison')[0] : pve('edison',3)[0];
        const enemy = mode==='PvP' ? G.players[1] : spawn('gob');
        Object.assign(enemy,{x:550,y,z:0,hp:500,maxHp:500,state:mode==='PvP'?'idle':'hurt',stun:999});
        const original= Math.random; Math.random=()=>0.99;
        try {
          use(p,'beam');
          const marker=G.hk.find(o=>o.kind==='protoaim');
          const hp=enemy.hp;
          advance(26);
          const before=enemy.hp;
          advance(8);
          check('Edison '+mode+': aimed first prototype is telegraphed and detonates',marker?.x===550 && marker.y===y &&
            before===hp && enemy.hp<hp,{damage:hp-enemy.hp});
        } finally { Math.random=original; }
      }
      {
        const [p,enemy] = pvp('edison');
        put(enemy,550,105);
        use(p,'beam');
        const hp=enemy.hp;
        advance(34);
        check('Edison aimed explosion can be sidestepped',enemy.hp===hp);
      }
      for(const mode of ['PvP','PvE']){
        const p = mode==='PvP' ? pvp('carney')[0] : pve('carney',1)[0];
        const enemy = mode==='PvP' ? G.players[1] : spawn('gob');
        Object.assign(enemy,{x:500,y,z:0,hp:300,maxHp:300,state:mode==='PvP'?'idle':'hurt',stun:999});
        const hp=enemy.hp, x=enemy.x;
        use(p,'beam');
        const area=G.hk.find(o=>o.kind==='carbon');
        const noInstant=enemy.hp===hp;
        advance(20);
        const triggered=enemy.hp<hp && pinned(enemy) && (mode!=='PvP' || enemy.state==='idle');
        const first=enemy.hp;
        advance(50);
        check('Carney '+mode+': delayed area roots and chips once per enemy',area?.x===x && noInstant &&
          triggered && !pinned(enemy) && nearly(first,enemy.hp),{damage:hp-enemy.hp});
      }
      {
        const [p,enemy,,enemy2]=pvp('carney',true);
        put(enemy,500,94); put(enemy2,500,0);
        const hp1=enemy.hp, hp2=enemy2.hp;
        use(p,'beam'); advance(21);
        const token=p.srcTok;
        check('Carney 2v2: side lane stays safe and damage is attributed to F',
          enemy.hp===hp1 && enemy2.hp<hp2 && token?.used.get(enemy2)>0);
        pvpRound(); advance(3);
        check('Carney zone does not survive the round',!G.hk.some(o=>o.kind==='carbon'));
      }
      return checks;
    });
    for(const r of results) console.log(r.pass ? 'PASS' : 'FAIL',r.name,JSON.stringify(r.detail));
    assert.deepEqual(errors,[]);
    assert.equal(results.filter(r=>!r.pass).length,0,'failed role skill checks');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
