const puppeteer = require('puppeteer-core');
const URL = process.argv[2];
(async () => {
  const browser = await puppeteer.launch({ executablePath: (process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: 'new',
    args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--window-size=1280,720'] });
  const ctxH = await browser.createBrowserContext(), ctxG = await browser.createBrowserContext();
  const host = await ctxH.newPage(), guest = await ctxG.newPage(); const errs = [];
  for (const p of [host, guest]) { await p.setViewport({ width: 1280, height: 720 }); p.on('pageerror', e => errs.push(e.message)); }
  await host.goto(URL, {timeout:90000}); await guest.goto(URL, {timeout:90000}); await new Promise(r => setTimeout(r, 1500));
  await host.evaluate(() => netHost());
  let code = ''; for (let i = 0; i < 50 && !code; i++) { code = await host.evaluate(() => NET.room ? NET.code : ''); await new Promise(r => setTimeout(r, 200)); }
  await guest.evaluate(c => netJoin(c), code);
  for (let i = 0; i < 60; i++) { if (await guest.evaluate(() => !!NET.hostPeer)) break; await new Promise(r => setTimeout(r, 200)); }
  await guest.evaluate(() => { MYLINE = ['musk']; sendLine(); }); await new Promise(r => setTimeout(r, 600));
  await host.evaluate(() => { MYLINE = ['brucelee']; sendLine(); RULES.mode = 1; RULES.fmt = 3; syncPVP(); });
  await new Promise(r => setTimeout(r, 600));
  await guest.evaluate(() => { window.__rx = 0; const o = replayFx; window.replayFx = function(q){ window.__rx++; return o(q); }; });
  await host.evaluate(() => startRoom()); await new Promise(r => setTimeout(r, 1500));
  const BOT = () => setInterval(() => { const d = DEV.solo, r = Math.random(); d.held.right = r < 0.5; d.held.left = !d.held.right; if (r < 0.3) d.pressed.light = true; if (r > 0.97) d.pressed.gale = true; }, 16);
  await host.evaluate(BOT); await guest.evaluate(BOT);
  const sample = async tag => { const g = await guest.evaluate(() => ({ round: G.pvp && G.pvp.round, rx: window.__rx, seen: NET.seen })); const h = await host.evaluate(() => ({ round: G.pvp && G.pvp.round, fxSeq: G.fxSeq, top: NET.fxTop, mark: NET.fxMark[2] })); return {tag, g, h}; };
  const out = [];
  await new Promise(r => setTimeout(r, 6000)); out.push(await sample('round1'));
  // host KOs the guest once (round 1 ends, match goes on)
  await host.evaluate(() => { const a = G.players[0]; for (const p of G.players) if (p.idx !== 0){ p.x = a.x + 40; p.y = a.y; p.inv = 0; p.state = 'idle'; p.brk = false; hitPvP(p, {dmg:999, kb:5, by:a}, 1); } });
  await new Promise(r => setTimeout(r, 7000)); out.push(await sample('round2 start'));
  await new Promise(r => setTimeout(r, 6000)); out.push(await sample('round2 +6s'));
  // next stage / rematch: the host rebuilds the game the way those do
  await host.evaluate(() => newGame('play', G.players)); await new Promise(r => setTimeout(r, 4000)); out.push(await sample('next stage +4s'));
  await new Promise(r => setTimeout(r, 6000)); out.push(await sample('next stage +10s'));
  console.log(JSON.stringify({ errs: errs.slice(0, 4), out }));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
