const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: (process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: 'new' });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?v=pk82'); await new Promise(r => setTimeout(r, 1500));
  const r = await p.evaluate(() => {
    const out = {};
    MODE = 'pvp'; RULES.mode = 1; RULES.fmt = 1; RULES.time = 0; syncPVP(); newGame('play'); G.players[0].line = ['ponyma']; G.players[1].line = ['ranger']; newGame('play', G.players);
    for(let i = 0; i < 400 && G.pvp.st !== 'fight'; i++) step();
    const a = G.players[0], d = G.players[1]; a.x = 300; d.x = 520; a.face = 1; d.hp = d.maxHp = 999; ME = a; G.hk = [];
    let hits = 0, last = d.hp, maxVis = 0; const seenFall = new Set();
    HK.pmpacket.fn(a, 1);
    for(let i = 0; i < 90; i++){ for(const q of G.players) q.buf = Object.fromEntries(Object.keys(q.buf).map(k => [k, 0])); if(i === 10) d.x += 60; step();
      if(d.hp < last - 0.01) hits++; last = d.hp; const falling = (G.hk||[]).filter(o => o.kind === 'packet' && o.t >= o.a && o.t < o.a + 18).length; maxVis = Math.max(maxVis, falling); }
    out.pvp = {hits, dmg: Math.round(999 - d.hp), maxFallingAtOnce: maxVis};
    return out;
  });
  console.log(JSON.stringify(r), errs); await b.close();
})();
