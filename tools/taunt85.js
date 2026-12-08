const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: (process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: 'new' });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto((process.argv[2]||'http://localhost:8765/index.html')+'?v=t85'+Math.random()); await new Promise(r => setTimeout(r, 1500));
  const r = await p.evaluate(() => {
    const out = {};
    const run = () => { const a = G.players[0]; a.z = 120; a.vz = 0; a.state = 'cast'; a.cast = 'taunt'; a.t = 0;
      const zs = []; for(let i = 0; i < 48; i++){ for(const q of G.players) q.buf = Object.fromEntries(Object.keys(q.buf).map(k => [k, 0])); step(); if(i % 8 === 0) zs.push(Math.round(a.z)); }
      return zs.join(',') + ' ' + a.state + '/' + a.cast; };
    MODE = 'pvp'; RULES.mode = 1; RULES.fmt = 1; RULES.time = 0; syncPVP(); newGame('play'); for(let i = 0; i < 400 && G.pvp.st !== 'fight'; i++) step();
    out.pvp = run();
    MODE = 'solo'; G.state = 'title'; openSelect('solo'); startSolo(); for(let i = 0; i < 60; i++) step(); G.enemies = [];
    out.pve = run();
    return out;
  });
  console.log(JSON.stringify(r), errs); await b.close();
})();
