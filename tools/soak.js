const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: (process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: 'new' });
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 720 }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const url=new URL(process.argv[2]||'http://127.0.0.1:54233/');url.searchParams.set('v',Date.now());await p.goto(url.href, {timeout:90000}); await new Promise(r => setTimeout(r, 2500));
  const out = [];
  for(const lv of [1, 2]){
    out.push(await p.evaluate((lv) => {
      LEVEL = lv; SEL.i = CLASS_ORDER.indexOf('tesla'); SOLO_CLS = CLASS_ORDER[SEL.i]; MODE = 'solo'; PVP = null; RUNON=false; RUN=null;newGame('play'); const seen = {}, moves = {}, hz = {};let kills=0;const counted=new WeakSet();
      for(let f=0; f<9000; f++){
        const q = G.players[0]; if(q){ q.hp = q.maxHp; const e = G.enemies.find(e => !e.dead);
          if(e && f % 9 === 0){ q.x = e.x - 42*(Math.sign(e.x-q.x)||1); q.y = e.y; q.face = Math.sign(e.x-q.x)||1; if(q.state==='idle' || q.state==='walk'){ME=q;startAtk('L1');} } }
        step(); if(G.state === 'perk'){ G.players.forEach(p => p.perkPick = 'none'); finishPerks(); }
        for(const e of G.enemies){ seen[e.type] = 1; if(e.dead&&!counted.has(e)){counted.add(e);kills++;} if(e.move) moves[e.move] = 1; }
        for(const h of G.bhz) hz[h.k] = 1;
      }
      return {lv, state:G.state, wave:G.wave, kills, seen:Object.keys(seen).join(','), moves:Object.keys(moves).join(','), hz:Object.keys(hz).join(',')};
    }, lv));
  }
  console.log(JSON.stringify(out, null, 1), errs.slice(0, 5));
  await b.close();if(errs.length||out.some(x=>!(x.kills>0&&x.wave>=0)))process.exitCode=1;
})();
