// Automatic UI check: visits every screen, records every text box drawn, reports text-on-text overlaps and text off the canvas.
// usage: node uicheck.js <url> <lang en|zh> [outprefix]
const puppeteer = require('puppeteer-core'), fs = require('fs');
(async () => {
  const url = process.argv[2], lang = process.argv[3] || 'en', pre = process.argv[4] || ('uc_' + lang);
  require('fs').mkdirSync(__dirname + '/../shots', {recursive: true});
  const b = await puppeteer.launch({ executablePath: (process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: 'new' });
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 720 }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.evaluateOnNewDocument(l => { try{ localStorage.clear(); localStorage.setItem('ssm_lang', l); }catch(e){}
    window.__fr = 0; const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = cb => raf(t => { window.__fr++; cb(t); });
  }, lang);
  await p.goto(url, {timeout: 90000}); const wait = ms => new Promise(r => setTimeout(r, ms));
  await wait(1500);
  await p.evaluate(() => {
    window.__rec = []; window.__ov = 0; const dO = window.drawOverlay; window.drawOverlay = function(...a){ __ov = 1; try { return dO.apply(this, a); } finally { __ov = 0; } }; const P = CanvasRenderingContext2D.prototype, f = P.fillText;
    P.fillText = function(s, x, y, ...a){
      try{ if(this.canvas && this.canvas.id && this.canvas === document.querySelector('canvas')){
        const t = (typeof L === 'function') ? L(String(s)) : String(s);
        if(t.trim() && this.globalAlpha > 0.2){
          const m = this.measureText(s), T = this.getTransform();
          const mw = a[0], sx = (mw && m.width > mw) ? mw/m.width : 1;
          // Canvas fits maxWidth around the text alignment anchor, not the old left edge.
          const x0 = x - m.actualBoundingBoxLeft*sx, x1 = x + m.actualBoundingBoxRight*sx, y0 = y - m.actualBoundingBoxAscent, y1 = y + m.actualBoundingBoxDescent;
          __rec.push({fr: __fr, t, a: this.globalAlpha, b: [T.a*x0 + T.e, T.d*y0 + T.f, T.a*x1 + T.e, T.d*y1 + T.f], st: G.state, ov: __ov, rot: Math.abs(T.b) > 0.01 || Math.abs(T.c) > 0.01});
          if(__rec.length > 20000) __rec.splice(0, 10000);
        } } }catch(e){}
      return f.call(this, s, x, y, ...a);
    };
  });
  const cv = await p.evaluate(() => { const c = document.querySelector('canvas'); return {w: c.width, h: c.height, id: c.id}; });
  const report = [];
  const LANG = lang;
  const check = async (name, setup, ms = 400, arg) => {
    try { await p.evaluate(setup, arg); } catch(e){ report.push({name, err: String(e.message).slice(0, 150)}); return; }
    await wait(ms);
    const r = await p.evaluate(() => { const fr = __fr - 1; const list = __rec.filter(q => q.fr === fr); __rec = []; return list; });
    const bad = [];
    const area = q => (q.b[2]-q.b[0])*(q.b[3]-q.b[1]);
    for(const q of r){ if(q.b[0] < -1 || q.b[2] > cv.w + 1 || q.b[1] < -1 || q.b[3] > cv.h + 1) bad.push({kind: 'offscreen', t: q.t, b: q.b.map(Math.round)}); }
    for(let i = 0; i < r.length; i++) for(let j = i+1; j < r.length; j++){
      const A = r[i], B = r[j]; if(A.rot || B.rot) continue; if(A.st !== 'play' && (!A.ov || !B.ov)) continue;
      const ix = Math.min(A.b[2], B.b[2]) - Math.max(A.b[0], B.b[0]), iy = Math.min(A.b[3], B.b[3]) - Math.max(A.b[1], B.b[1]);
      if(ix <= 2 || iy <= 2) continue;
      if(A.t === B.t && Math.abs(A.b[0]-B.b[0]) < 5 && Math.abs(A.b[1]-B.b[1]) < 5) continue;   // shadow / outline pass
      const hA = A.b[3]-A.b[1], hB = B.b[3]-B.b[1];
      if(iy < 0.25*Math.min(hA, hB)) continue;
      bad.push({kind: 'overlap', a: A.t, b: B.t, ab: A.b.map(Math.round), bb: B.b.map(Math.round)});
    }
    if(LANG === 'zh') for(const q of r){ if(!q.ov) continue; const t = q.t.replace(/\b(Enter|Esc|Backspace|Space|Shift|Tab|Ctrl|Alt|Are you OK)\b/g, ''); const han = /[\u2e80-\u9fff]/.test(t); if(han ? /[A-Za-z]+ [a-z]{2,}/.test(t) : /\b[a-z]{3,}\b/.test(t)) bad.push({kind: 'english', t: q.t}); }
    const seen = new Set(), uniq = bad.filter(x => { const k = JSON.stringify([x.kind, x.a || x.t, x.b]); if(seen.has(k)) return false; seen.add(k); return true; });
    if(uniq.length){ report.push({name, n: r.length, bad: uniq}); await p.screenshot({path: `${__dirname}/../shots/${pre}_${name}.png`}); }
    else report.push({name, n: r.length});
  };
  const ids = await p.evaluate(() => CLASS_ORDER);
  await check('title', () => { G.state = 'title'; });
  const nMenu = await p.evaluate(() => MENU.length);
  for(let i = 0; i < nMenu; i++) await check('menu' + i, i => { G.state = 'title'; G.menuOpen = true; G.menuSel = i; }, 500, i);
  await p.evaluate(() => toTitle()); await wait(300); await p.keyboard.press('Enter'); await wait(400);
  for(let i = 0; i < nMenu; i++) await check('menuE' + i, i => { G.menuSel = i; }, 350, i);
  for(const id of ids) await check('sel_' + id, id => { openSelect('training'); SEL.i = CLASS_ORDER.indexOf(id); }, 300, id);
  for(const m of ['coop', 'pvp', 'host', 'local']) await check('selmode_' + m, m => { openSelect(m); }, 300, m);
  await check('training_select', () => { openSelect('training'); SEL.i = CLASS_ORDER.indexOf('brucelee'); }, 300);
  await check('training_dummy', () => { startTraining(); }, 400);
  await check('training_sparring', () => { trainingInput({pick1:true,pick2:true}); }, 400);
  await check('training_toggles_on', () => { trainingInput({pick6:true,pick7:true}); }, 400);
  await check('training_ally', () => { trainingInput({trainAlly:true,trainUnlimited:true}); }, 350);
  await check('training_pvp', () => { trainingInput({trainPvp:true}); }, 350);
  await check('training_pvp_pause', () => { G.state = 'pause'; }, 350);
  await p.evaluate(() => { G.state = 'play'; });
  await check('training_collapsed', () => { trainingInput({mode:true}); }, 350);
  await check('training_pause', () => { G.state = 'pause'; }, 300);
  await p.evaluate(() => toTitle());
  await check('heroes', () => { G.state = 'heroes'; }, 300);
  for(const versus of [false,true]) for(const id of ids) for(const tab of [0,1,2,3]){
    await check(`dex_${versus ? 'pvp' : 'pve'}_${id}_${tab}`, ([id,tab,versus]) => {
      openDex(); DEX.i = DEX.y = CLASS_ORDER.indexOf(id); DEX.tab = tab; DEX.versus = versus; DEX.sk = 3;
    }, 170, [id,tab,versus]);
  }
  await check('dex_ultimate_pve', () => { DEX.versus = false; DEX.tab = 1; DEX.sk = DEX.tier = 4; }, 250);
  await check('dex_ultimate_pvp', () => { DEX.versus = true; }, 250);
  for(let i = 0; i < 10; i++) await check('settings' + i, i => { G.state = 'settings'; G.setI = i; }, 250, i);
  await check('vault', () => { G.state = 'vault'; }, 300);
  await check('joincode', () => { G.state = 'joincode'; }, 300);
  await check('guestwait', () => { G.state = 'guestwait'; NET.status = 'The host stopped responding…'; }, 300);
    await check('lobbypick', () => { G.state = 'lobby'; LOBBY.sub = 'pick'; }, 300);
  await check('lobbyroom', () => { G.state = 'lobby'; LOBBY.sub = 'room'; }, 300);
  await check('pvp_results_2v2', () => {
    MODE = 'pvp'; PVP = {teams:true};
    const format = RULES.fmt;
    RULES.fmt = 5;
    const lineup = ['shakespeare','mendeleev','washington','vangogh','mrbeast'];
    newGame('play', [0,1,2,3].map(i => {
      const p = mkPlayer(i, [], 'solo', null, lineup[i]);
      p.line = lineup.slice();
      return p;
    }));
    RULES.fmt = format;
    G.pvp.champ = 0; G.pvp.score = [3,2,0,0];
    G.players.forEach(p => Object.assign(pst(p), {dmg:320.6+p.idx,taken:184.2+p.idx,ko:2,combo:16,casts:[12,17,8,11,4]}));
    G.state = 'win';
  }, 300);
  for(const id of ['ranger', 'earhart', 'jensen', 'shakespeare', 'mendeleev', 'washington', ids[ids.length-1]]){
    await check('play_' + id, id => { G.state = 'title'; NET.role = null; openSelect('training'); SEL.i = CLASS_ORDER.indexOf(id); SOLO_CLS = CLASS_ORDER[SEL.i]; MODE = 'solo'; PVP = null; runNew(SOLO_CLS); }, 2200, id);
    await check('pause_' + id, () => { G.state = 'pause'; }, 300);
    await check('shop_' + id, () => { G.state = 'play'; RUN.cr = 400; runOpenShop(); }, 400);
    await check('shop2_' + id, () => { G.shop.node = true; }, 300);
    await check('rclear_' + id, () => { runStageClear(); }, 400);
    await check('perk_' + id, () => { openPerks(); }, 400);
    await check('rfinal_' + id, () => { G.state = 'rfinal'; }, 300);
    await check('win_' + id, () => { G.state = 'win'; }, 300);
    await check('over_' + id, () => { G.state = 'over'; }, 300);
  }
  fs.writeFileSync(`${__dirname}/../shots/${pre}.json`, JSON.stringify({errs: [...new Set(errs)].slice(0, 20), report}, null, 1));
  const badN = report.filter(r => r.bad || r.err);
  console.log(lang, 'screens', report.length, 'with problems', badN.length, 'errs', [...new Set(errs)].length);
  for(const r of badN) console.log(' -', r.name, r.err || r.bad.slice(0, 6).map(x => x.kind === 'overlap' ? `[${x.a}] x [${x.b}]` : x.kind === 'english' ? `EN[${x.t}]` : `OFF[${x.t}]`).join(' | '));
  await b.close();
})();
