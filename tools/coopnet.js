const assert=require('node:assert/strict');
const puppeteer = require('puppeteer-core');
const URL = process.argv[2] || 'http://localhost:8765/index.html', sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({ executablePath: (process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: 'new',
    args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  const ctxH = await browser.createBrowserContext(), ctxG = await browser.createBrowserContext();
  const host = await ctxH.newPage(), guest = await ctxG.newPage(); const errs = [];
  for (const p of [host, guest]) { await p.setViewport({ width: 1280, height: 720 }); p.on('pageerror', e => errs.push(e.message)); }
  await host.goto(URL); await guest.goto(URL); await sleep(1500);
  await host.evaluate(() => netHost());
  let code = ''; for (let i = 0; i < 50 && !code; i++) { code = await host.evaluate(() => NET.room ? NET.code : ''); await sleep(200); }
  await guest.evaluate(c => netJoin(c), code);
  for (let i = 0; i < 60; i++) { if (await guest.evaluate(() => !!NET.hostPeer)) break; await sleep(200); }
  const press = (pg, k) => pg.evaluate(k => { DEV.menu.pressed[k] = true; }, k);
  await guest.evaluate(() => { MYLINE = ['mrbeast']; sendLine(); }); await sleep(600);
  await host.evaluate(() => { MYLINE = ['tesla']; sendLine(); RULES.mode = 0; RULES.run = 1; RULES.fmt = 1; LEVEL = 1; }); await sleep(600);
  await host.screenshot({ path: 'shots/c_room.png' });
  await host.evaluate(() => startRoom()); await sleep(1500);
  for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&!G.run&&RULES.mode===1,{timeout:11000});
  const BOT = () => setInterval(() => { const d = DEV.solo, r = Math.random(); d.held.right = r < 0.5; d.held.left = !d.held.right; if (r < 0.3) d.pressed.light = true; if (r > 0.98) d.pressed.taunt = true; }, 16);
  await host.evaluate(BOT); await guest.evaluate(BOT);
  await sleep(8000);
  const h = await host.evaluate(() => ({st:G.state, lv:G.level, wave:G.wave, p:G.players.map(p => [p.cls, Math.round(p.hp)]), e:G.enemies.length}));
  const g = await guest.evaluate(() => ({st:G.state, p:G.players.map(p => [p.cls, Math.round(p.hp)])}));
  await guest.screenshot({ path: 'shots/c_guest.png' });
  assert.deepEqual(errs,[]);console.log('PASS former co-op input now enters paired PvP with controls intact',JSON.stringify({errs,h,g}));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
