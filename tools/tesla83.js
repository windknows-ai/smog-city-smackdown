const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: (process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: 'new' });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto((process.argv[2]||'http://localhost:8765/index.html')+'?v=t83'+Math.random()); await new Promise(r => setTimeout(r, 1500));
  const r = await p.evaluate(() => {
    const out = {};
    for(const sk of ['tpcoil','tpcage']){
      MODE = 'pvp'; RULES.mode = 1; RULES.fmt = 1; RULES.time = 0; syncPVP(); newGame('play'); G.players[0].line = ['tesla']; G.players[1].line = ['ranger']; newGame('play', G.players);
      for(let i = 0; i < 400 && G.pvp.st !== 'fight'; i++) step();
      const a = G.players[0], d = G.players[1]; a.x = 300; a.y = d.y; d.x = sk==='tpcoil' ? 330 : 340; a.face = 1; ME = a; G.hk = [];
      let hits = 0, last = d.hp, log = []; HK[sk].fn(a, 3);
      for(let i = 0; i < 260; i++){ for(const q of G.players) q.buf = Object.fromEntries(Object.keys(q.buf).map(k => [k, 0]));
        if(i===0){ if(sk==='tpcoil'){ d.x = 400; d.y = a.y; } else { d.x = a.x + 40; d.y = a.y; } }
        step(); if(d.hp < last - 0.01){ hits++; log.push(i+':'+(last-d.hp).toFixed(1)+':'+d.state); } else if(i % 15 === 0) log.push(i+' x'+Math.round(d.x)+' '+d.state+' inv'+d.inv+' brk'+d.brk+' z'+Math.round(d.z)); last = d.hp; }
      out[sk] = {hits, hp: d.hp.toFixed(1), max: d.maxHp, log: log.join(' | ')};
    }
    return out;
  });
  console.log(JSON.stringify(r, null, 1), errs); await b.close();
})();
