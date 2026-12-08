// PvP per-cast damage for every hero: Q/E/R/F through a real key press, ult via startUlt(1); opponent pinned 150 px in front
const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: (process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: 'new' });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto((process.argv[2] || 'http://localhost:8765/index.html') + '?v=c87' + Math.random()); await new Promise(r => setTimeout(r, 1500));
  const r = await p.evaluate(() => {
    const res = [], SL = ['gale','root','vac','beam','ult'];
    MODE = 'pvp'; RULES.mode = 1; RULES.fmt = 1; RULES.time = 0; syncPVP();
    for(const id of CLASS_ORDER){
      const row = [id];
      for(const k of SL){
        newGame('play'); G.players[0].line = [id]; G.players[1].line = ['ranger']; newGame('play', G.players);
        for(let i = 0; i < 400 && G.pvp.st !== 'fight'; i++) step();
        G.pvp.chaos = false; G.truck = null; const a = G.players[0], d = G.players[1], Y = (GT + GB)/2;
        a.x = 360; a.y = d.y = Y; a.face = 1; d.x = 510; d.face = -1; a.meter = 300; d.hp = d.maxHp = 999; d.inv = 0; G.hk = [];
        for(const s of Object.keys(a.cds)) a.cds[s] = 0;
        const clr = () => { for(const q of G.players) q.buf = Object.fromEntries(Object.keys(q.buf).map(x => [x, 0])); };
        clr();
        if(k === 'ult'){ ME = a; startUlt(1); } else a.buf[k] = 5;
        let tot = 0, last = d.hp;
        for(let i = 0; i < (k === 'ult' ? 600 : 480); i++){
          if(i) clr(); step();
          if(d.hp < last) tot += last - d.hp; d.hp = d.maxHp; last = d.hp;
          d.x = 510; d.y = Y; d.brk = false; d.cbD = 0; if(i > 0 && a.state !== 'cast' && a.state !== 'ult' && k !== 'ult'){ a.x = 360; a.y = Y; }
        }
        row.push(Math.round(tot*10)/10);
      }
      res.push(row);
    }
    return res;
  });
  console.log('hero | Q | E | R | F | ULT');
  for(const x of r) console.log(x.join(' | '));
  console.log('errs', errs.slice(0, 5)); await b.close();
})();
