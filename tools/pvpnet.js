const assert = require('node:assert/strict');
const puppeteer = require('puppeteer-core');
const URL = process.argv[2];
(async () => {
  const browser = await puppeteer.launch({ executablePath: (process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: 'new',
    args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--window-size=1280,720'] });
  const ctxH = await browser.createBrowserContext(), ctxG = await browser.createBrowserContext();
  const host = await ctxH.newPage(), guest = await ctxG.newPage(); const errs = []; if(process.env.ZH) for(const q of [host, guest]) await q.evaluateOnNewDocument(() => localStorage.setItem('ssm_lang', 'zh'));
  for (const p of [host, guest]) { await p.setViewport({ width: 1280, height: 720 }); p.on('pageerror', e => errs.push(e.message)); }
  await host.goto(URL, {timeout:90000}); await guest.goto(URL, {timeout:90000}); await new Promise(r => setTimeout(r, 1500));
  await host.evaluate(() => netHost());
  let code = ''; for (let i = 0; i < 50 && !code; i++) { code = await host.evaluate(() => NET.room ? NET.code : ''); await new Promise(r => setTimeout(r, 200)); }
  await guest.evaluate(c => netJoin(c), code);
  for (let i = 0; i < 60; i++) { if (await guest.evaluate(() => !!NET.hostPeer)) break; await new Promise(r => setTimeout(r, 200)); }
  // host presses M in the lobby: co-op -> PvP
  await guest.evaluate(() => { MYLINE = ['picasso']; sendLine(); }); await new Promise(r => setTimeout(r, 600)); await host.evaluate(() => { MYLINE = ['trump']; sendLine(); RULES.mode = 1; RULES.fmt = 1; syncPVP(); });
  await new Promise(r => setTimeout(r, 600));
  const lobby = await guest.evaluate(() => ({ st: G.state, pm: NET.pm, n: G.players.length }));
  await guest.screenshot({ path: 'shots/' + (process.env.ZH ? 'zh_' : '') + 'net_lobby.png' });
  await host.evaluate(() => startRoom()); await new Promise(r => setTimeout(r, 1500));
  await host.waitForFunction(() => G.pvp?.st === 'fight');
  const savedHealth = await host.evaluate(() => {
    G.pvp.chaos = false;
    G.truck = null;
    const hp = G.players.map(p => p.hp), barrier = G.players[0].barrier;
    G.players[0].hp = 53.44;
    G.players[0].barrier = 0.04;
    G.players[1].hp = 0.04;
    return {hp,barrier};
  });
  await guest.waitForFunction(() => G.players[0]?.hp===53.4 && G.players[1]?.hp===0.1 && G.players[0]?.barrier===0.1, {timeout:8000});
  await host.evaluate(({hp,barrier}) => {
    if(G.players[0].hp!==53.44 || G.players[1].hp!==0.04 || G.players[0].barrier!==0.04) throw new Error('The host lost simulation precision');
    G.players.forEach((p,i) => { p.hp = hp[i]; });
    G.players[0].barrier = barrier;
  }, savedHealth);
  console.log('PASS guest health and shield snapshots preserve small positive amounts');
  const affected = await host.evaluate(() => {
    const p = G.players.find(p => p.peer);
    if(!pinE(p, null, 110)) throw new Error('Could not root the guest fighter');
    return p.idx;
  });
  const rootIsVisible = (idx, expected) => {
    const p = G.players.find(p => p.idx===idx);
    return !!p && !!(p.netStatus & STATUS_FX.root)===expected;
  };
  await guest.waitForFunction(rootIsVisible, {timeout:8000}, affected, true);
  await guest.waitForFunction(rootIsVisible, {timeout:8000}, affected, false);
  await host.evaluate(() => {
    const [by, target] = G.players;
    hitPvP(target, {by,id:'L1',dmg:8}, 1);
  });
  await guest.waitForFunction(idx => {
    const p = G.players.find(fighter => fighter.idx===idx);
    return p && (p.netStatus & STATUS_FX.damageDown) && !(p.netStatus & STATUS_FX.weak) && fxOk('status-debuffs');
  }, {timeout:8000}, affected);
  console.log('PASS the guest receives the damage-down status after a real hit');
  await host.evaluate(() => {
    const [by, target] = G.players;
    hkFx({kind:'chains',by,x:by.x,y:by.y,life:150,tgs:[target]});
    hkFx({kind:'rays',by,life:150,pts:[[by.x,by.y],[target.x,target.y]]});
    hkFx({kind:'ptable-cell',by,x:target.x,y:target.y,r:62,a:2,life:100});
  });
  await guest.waitForFunction(() => {
    const chain = G.hk.find(o => o.kind==='chains'), ray = G.hk.find(o => o.kind==='rays');
    return chain?.tgs?.[0]===G.players[1] && ray?.pts?.length===2 &&
      G.hk.some(o => o.kind==='ptable-cell' && o.a===2) &&
      fxOk('skill-movers') && fxOk('skill-energy') && fxOk('mendeleev-ultimate');
  }, {timeout:8000});
  console.log('PASS the guest receives painted effect targets, beam endpoints and periodic table tiles');
  // The host is authoritative for Palette; the guest can render it without seeing any floating text.
  const paletteIndex = await host.evaluate(() => G.players.find(p => p.cls==='picasso')?.idx);
  assert.ok(Number.isInteger(paletteIndex));
  for(const [form,mode] of [['blue',2],['yellow',4],['red',1]]){
    await host.evaluate(i => HK.pcpalette.fn(G.players.find(p=>p.idx===i),1), paletteIndex);
    await guest.waitForFunction((idx,mode,form) => {
      const p=G.players.find(p=>p.idx===idx);
      if(!p || ((p.netStatus>>PAL_SHIFT)&7)!==mode || !PICASSO_BATTLE.ready()) return false;
      const key={blue:'tiles',yellow:'dry',red:'arm'}[form],original=ctx.drawImage;let drew=false;
      ctx.drawImage=function(im,...args){
        if(im?.src?.endsWith('/fx/picasso-'+key+'.webp') && im.naturalWidth>0) drew=true;
        return original.call(this,im,...args);
      };
      ctx.save();try{drawStatusFx(p);}finally{ctx.restore();ctx.drawImage=original;}
      return drew;
    }, {timeout:8000}, paletteIndex,mode,form);
  }
  await host.evaluate(i=>{G.players.find(p=>p.idx===i).palT=G.frame;},paletteIndex);
  await guest.waitForFunction(i=>!(G.players.find(p=>p.idx===i)?.netStatus & (7<<PAL_SHIFT)),{timeout:8000},paletteIndex);
  console.log('PASS guest renders blue, yellow and red Palette and clears it when the host expires it');
  // the guest fights: mash light + walk at the host; host walks at guest and attacks
  const BOT = () => setInterval(() => {
    const d = NET.role === 'guest' ? DEV.solo : DEV.solo; const r = Math.random();
    d.held.right = r < 0.5; d.held.left = !d.held.right;
    if (r < 0.3) d.pressed.light = true; if (r > 0.97) d.pressed.gale = true; if (r > 0.99) d.pressed.dash = true;
  }, 16);
  await host.evaluate(BOT); await guest.evaluate(BOT);
  await new Promise(r => setTimeout(r, 9000));
  const g1 = await guest.evaluate(() => ({ st: G.state, pvp: G.pvp && { round: G.pvp.round, st: G.pvp.st, time: G.pvp.time, score: G.pvp.score }, hp: G.players.map(p => Math.round(p.hp)) }));
  const h1 = await host.evaluate(() => ({ st: G.state, pvp: G.pvp && { round: G.pvp.round, st: G.pvp.st, score: G.pvp.score, stats: G.pvp.stats }, hp: G.players.map(p => Math.round(p.hp)) }));
  await guest.screenshot({ path: 'shots/' + (process.env.ZH ? 'zh_' : '') + 'net_guest.png' });
  // fast-forward: host ends the match
  await host.evaluate(() => {
    const [a,p] = G.players;
    a.state = 'idle'; a.cds.gale = 0; a.meter = MAXM; a.buf.gale = 5;
    ME = a; trySkills();
    Object.assign(p, {x:a.x+40, y:a.y, inv:0, brk:false, state:'idle'});
    hitPvP(p, {dmg:999, kb:5, by:a}, 1);
  });
  await host.waitForFunction(() => G.state==='win', {timeout:12000});
  await guest.waitForFunction(() => G.state==='win' && G.pvp.stats[0]?.casts[0]>0 && G.pvp.stats[1]?.taken>0, {timeout:8000});
  const hostResults = await host.evaluate(() => Object.fromEntries(Object.entries(G.pvp.stats).map(([id, row]) => [
    id, {...row,dmg:Number(row.dmg.toFixed(1)),taken:Number(row.taken.toFixed(1))},
  ])));
  const g2 = await guest.evaluate(() => ({ st: G.state, champ: G.pvp && G.pvp.champ, stats: G.pvp && G.pvp.stats }));
  assert.deepEqual(g2.stats, hostResults);
  assert.deepEqual(errs, []);
  console.log('PASS the guest receives the same match totals and skill casts as the host');
  await guest.screenshot({ path: 'shots/' + (process.env.ZH ? 'zh_' : '') + 'net_end.png' });
  console.log(JSON.stringify({ errs, lobby, g1, h1, g2 }, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
