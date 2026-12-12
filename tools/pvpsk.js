// every hero, every skill (level I, as in PvP) cast at an opponent 110 px in front: what reaches the opponent?
const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: (process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: 'new' });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || 'http://localhost:8765/index.html?v=pk'); await new Promise(r => setTimeout(r, 1500));
  const r = await p.evaluate(() => {
    const res = [];
    MODE = 'pvp'; RULES.mode = 1; RULES.fmt = 1; RULES.time = 0; syncPVP();
    for(const id of CLASS_ORDER){
      for(let k = 0; k < 4; k++){
        newGame('play'); G.players[0].line = [id]; G.players[1].line = ['ranger']; newGame('play', G.players);
        for(let i = 0; i < 400 && G.pvp.st !== 'fight'; i++) step();
        const a = G.players[0], d = G.players[1], sk = CLASSES[id].sk[k];
        a.x = 380; a.y = d.y = (GT + GB)/2; a.face = 1; d.x = 490; d.face = -1; a.meter = 300; d.hp = d.maxHp = 999; d.inv = 0; G.hk = [];
        const h0 = d.hp, x0 = d.x, y0 = d.y; let hurt = 0, rooted = 0, slow = 0, moved = 0;
        ME = a; a.state = 'cast'; a.cast = sk[0]; a.t = 0;
        for(let i = 0; i < 240; i++){
          for(const q of G.players) q.buf = Object.fromEntries(Object.keys(q.buf).map(k => [k, 0]));
          if(i === 0 && HK[sk[0]] && HK[sk[0]].recall){} 
          step(); d.hp = Math.max(d.hp, 1);
          if(d.state === 'hurt' || d.state === 'down') hurt++; if(d.rooted > 0) rooted++; if(d.slowZ > 0) slow++;
          moved = Math.max(moved, Math.hypot(d.x - x0, d.y - y0));
        }
        res.push([id, k + 1, sk[1], SKTYPE[sk[0]] || sk[5], Math.round(h0 - d.hp), hurt, rooted, slow, Math.round(moved), (sk[4] || '').slice(0, 70)]);
      }
    }
    return res;
  });
  for(const x of r) console.log(x.join(' | '));
  console.log('errs', errs.slice(0, 5)); await b.close();if(errs.length)process.exitCode=1;
})();
