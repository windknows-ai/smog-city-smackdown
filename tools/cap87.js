// PvP per-cast damage for every hero: Q/E/R/F through buffered skill input (intro isolated from this cap probe), ult via startUlt(1); opponent pinned 150 px in front
const assert = require('node:assert/strict');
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
        newGame('play'); G.players[0].line = [id]; G.players[1].line = ['ranger']; newGame('play', G.players); G.cineNext=Infinity;
        for(let i = 0; i < 400 && G.pvp.st !== 'fight'; i++) step();
        G.pvp.chaos = false; G.truck = null; const a = G.players[0], d = G.players[1], Y = (GT + GB)/2;
        a.x = 360; a.y = d.y = Y; a.face = 1; d.x = 510; d.face = -1; a.meter = 300; d.hp = d.maxHp = 999; d.inv = 0; G.hk = [];
        for(const s of Object.keys(a.cds)) a.cds[s] = 0;
        const clr = () => { for(const q of G.players) q.buf = Object.fromEntries(Object.keys(q.buf).map(x => [x, 0])); };
        clr();
        if(k === 'ult'){ ME = a; startUlt(1); } else a.buf[k] = 5;
        const cap=pvpMaxCastDamage(id,k);
        const budgets=new Map(), record=recordPvpDamage;
        // Separate a cast from independent character passives (e.g. Newton?s timed apples).
        recordPvpDamage=(target,before,by)=>{
          if(target===d&&SRC?.p===a&&SRC.slot===k){
            const n=Math.max(0,before-pvpHealth(d));
            budgets.set(SRC,(budgets.get(SRC)||0)+n);
          }
          return record(target,before,by);
        };
        let tot = 0, last = d.hp;
        for(let i = 0; i < (k === 'ult' ? 600 : 480); i++){
          if(i) clr(); step();
          if(d.hp < last) tot += last - d.hp; d.hp = d.maxHp; last = d.hp;
          d.x = 510; d.y = Y; d.brk = false; d.cbD = 0; if(i > 0 && a.state !== 'cast' && a.state !== 'ult' && k !== 'ult'){ a.x = 360; a.y = Y; }
        }
        recordPvpDamage=record;
        const tagged=[...budgets.values()].reduce((sum,n)=>sum+n,0);
        row.push({total:Math.round(tot*10)/10,tagged,cap,tokens:budgets.size});
      }
      res.push(row);
    }
    return res;
  });
  console.log('hero | Q | E | R | F | ULT');
  for(const x of r) console.log([x[0],...x.slice(1).map(z=>z.total)].join(' | '));
  console.log('errs', errs.slice(0, 5)); await b.close();
  assert.deepEqual(errs,[]); assert.ok(r.length>=51);
  assert.ok(r.filter(x=>x[4].tagged>0).length>=5,'The F inputs must land for representative roles');
  for(const [hero,...skills] of r) for(const [i,v] of skills.entries()) assert.ok(Number.isFinite(v.tagged)&&v.tagged<=v.cap+1e-5,hero+' skill '+(i+1)+': '+JSON.stringify(v));
  const nearCap=r.flatMap(x=>x.slice(1)).filter(x=>x.tagged>0&&Math.abs(x.tagged-x.cap)<1e-6);
  assert.ok(nearCap.length>=5,'Must exercise actual clamping'); console.log('At cap:',nearCap.length);
  console.log('PASS exact roster cap: '+r.length*5+' casts');
})();
