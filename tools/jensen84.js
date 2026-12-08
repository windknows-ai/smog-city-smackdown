const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: (process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: 'new' });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto((process.argv[2]||'http://localhost:8765/index.html')+'?v=j84'+Math.random()); await new Promise(r => setTimeout(r, 1500));
  const r = await p.evaluate(() => {
    MODE = 'pvp'; RULES.mode = 1; RULES.fmt = 1; RULES.time = 0; syncPVP(); newGame('play'); G.players[0].line = ['jensen']; G.players[1].line = ['ranger']; newGame('play', G.players);
    for(let i = 0; i < 400 && G.pvp.st !== 'fight'; i++) step();
    const a = G.players[0], d = G.players[1]; a.x = 300; d.x = 600; ME = a; G.hk = []; d.hp = d.maxHp = 999;
    HULT.jensen.tick(a, 1, true); let zaps = 0, last = d.hp, alive = 0;
    for(let i = 0; i < 600; i++){ for(const q of G.players) q.buf = Object.fromEntries(Object.keys(q.buf).map(k => [k, 0])); d.x = 600; step();
      if(d.hp < last - 0.01) zaps++; last = d.hp; if((G.hk||[]).some(o => o.kind === 'racks')) alive = i; }
    return {zaps, dmg: Math.round(999 - d.hp), racksGoneAfter: alive, ud: (typeof tr === 'function') ? 1 : 0};
  });
  console.log(JSON.stringify(r), errs); await b.close();
})();
