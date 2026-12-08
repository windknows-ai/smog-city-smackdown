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
  await guest.evaluate(() => { MYLINE = ['musk']; sendLine(); }); await new Promise(r => setTimeout(r, 600)); await host.evaluate(() => { MYLINE = ['brucelee']; sendLine(); RULES.mode = 1; syncPVP(); });
  await new Promise(r => setTimeout(r, 600));
  const lobby = await guest.evaluate(() => ({ st: G.state, pm: NET.pm, n: G.players.length }));
  await guest.screenshot({ path: 'shots/' + (process.env.ZH ? 'zh_' : '') + 'net_lobby.png' });
  await host.evaluate(() => startRoom()); await new Promise(r => setTimeout(r, 1500));
  await host.waitForFunction(() => G.pvp?.st === 'fight');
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
    hkFx({kind:'chains',by,x:by.x,y:by.y,life:150,tgs:[target]});
    hkFx({kind:'rays',by,life:150,pts:[[by.x,by.y],[target.x,target.y]]});
  });
  await guest.waitForFunction(() => {
    const chain = G.hk.find(o => o.kind==='chains'), ray = G.hk.find(o => o.kind==='rays');
    return chain?.tgs?.[0]===G.players[1] && ray?.pts?.length===2 &&
      fxOk('skill-movers') && fxOk('skill-energy');
  }, {timeout:8000});
  console.log('PASS the guest receives painted effect targets and beam endpoints');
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
  await host.evaluate(() => { G.pvp.score[0] = 2; const a = G.players[0]; for (const p of G.players) if (p.idx !== 0){ p.x = a.x + 40; p.y = a.y; p.inv = 0; p.state = 'idle'; hitPvP(p, {dmg:999, kb:5, by:a}, 1); } });
  await new Promise(r => setTimeout(r, 9000));
  const g2 = await guest.evaluate(() => ({ st: G.state, champ: G.pvp && G.pvp.champ, stats: G.pvp && G.pvp.stats }));
  await guest.screenshot({ path: 'shots/' + (process.env.ZH ? 'zh_' : '') + 'net_end.png' });
  console.log(JSON.stringify({ errs, lobby, g1, h1, g2 }, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
