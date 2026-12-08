const assert = require('node:assert/strict');
const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: 'new',
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewport({width:1280,height:720});
    await page.goto(process.argv[2] || 'http://localhost:8765/index.html');
    const click = async (x,y) => {
      const pos = await page.evaluate(([x,y]) => {
        const r = cv.getBoundingClientRect();
        return [r.x+x*r.width/W,r.y+y*r.height/H];
      }, [x,y]);
      await page.mouse.click(...pos);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    };
    await page.evaluate(() => {
      setLang('en'); toTitle();
      window.dexWords = [];
      const fill = ctx.fillText;
      let recordedMode;
      ctx.fillText = function(text, ...args){
        if(G.state==='dex'){
          if(recordedMode!==DEX.versus){ dexWords.length = 0; recordedMode = DEX.versus; }
          dexWords.push(String(text));
        }
        return fill.call(this, text, ...args);
      };
    });
    await page.keyboard.press('4');
    await page.waitForFunction(() => G.state==='dex');
    await page.evaluate(() => { DEX.i = DEX.y = CLASS_ORDER.indexOf('ponyma'); });
    await page.keyboard.press('4');
    await page.waitForFunction(() => /up to 30/.test(dexWords.join(' ')));
    await page.evaluate(() => { dexWords.length = 0; });
    await click(726,27);
    await page.waitForFunction(() => DEX.versus && /at most one mark/.test(dexWords.join(' ')), {timeout:3000});
    assert.match(await page.evaluate(() => dexWords.join(' ')), /at most one mark/);
    assert.doesNotMatch(await page.evaluate(() => dexWords.join(' ')), /up to 30/);
    await page.keyboard.press('5');
    await page.waitForFunction(() => DEX.sk===4 && dexWords.includes('Ⅴ'));
    await click(802,233);
    await page.waitForFunction(() => DEX.tier===4 && /PvP uses only tier I/.test(dexWords.join(' ')), {timeout:3000});
    await page.evaluate(() => {
      DEX.i = DEX.y = CLASS_ORDER.indexOf('shakespeare'); DEX.tab = 2; dexWords.length = 0;
    });
    await page.waitForFunction(() => {
      const line = passiveModeText('shakespeare', true);
      return dexWords.join(' ').includes(line.slice(0, 45));
    });
    await click(658,27);
    await page.waitForFunction(() => !DEX.versus, {timeout:3000});
    await page.keyboard.press('m');
    await page.waitForFunction(() => DEX.versus, {timeout:3000});
    console.log('PASS Heroes opens the codex, and PvE/PvP buttons switch skill text, ultimate tiers and passives');

    await page.evaluate(() => { setLang('en'); openSelect('training'); selectHero(CLASS_ORDER.indexOf('ponyma')); });
    await page.waitForFunction(() => UIR_PREV.some(r => r.x===776 && r.y===14));

    const center = await page.evaluate(() => {
      const bounds = cv.getBoundingClientRect();
      return [bounds.x + 808*bounds.width/W, bounds.y + 27*bounds.height/H];
    });
    await page.mouse.click(...center);
    await page.waitForFunction(() => SEL.previewPvp);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => G.state==='play' && G.training?.versus);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => G.state==='pause');
    const cards = await page.evaluate(() => {
      const player = G.players[0], row = skRows(player)[3];
      return {body:row.body, lv:row.lv, tiers:skRows(player).at(-1).tiers, pve:matchSkillText('ponyma',3,false).body};
    });
    assert.equal(cards.lv, 1);
    assert.match(cards.body, /at most one mark/);
    assert.doesNotMatch(cards.body, /up to 30/);
    assert.match(cards.pve, /up to 30/);
    assert.equal(cards.tiers.length, 5);
    assert.deepEqual(cards.tiers.map(t => t.lock), [false, true, true, true, true]);
    assert.equal(cards.tiers[0].cost, 120);
    console.log('PASS hero select previews and enters Training PvP, ESC shows PvP-only skill data and five tier controls');

    const shakespeare = await page.evaluate(() => {
      startTraining('shakespeare', true);
      const p = G.players[0], q = G.training.target;
      q.cls = 'brucelee'; applyClass(q); q.x = p.x+120; q.y = p.y;
      const random = Math.random;
      const cast = () => srcRun(mkSrc(p,'beam'), () => HK.skbe.fn(p,1));
      let heads, tails;
      try {
        Math.random = () => 0;
        const hp = q.hp; cast(); heads = hp - q.hp;
        Object.assign(q, {state:'idle', inv:0, brk:false, cbD:0, rooted:0, hp:q.maxHp});
        Math.random = () => 0.75;
        const freshHp = q.hp; cast(); tails = freshHp - q.hp;
      } finally { Math.random = random; }
      return {heads, tails, neutral:neutralPvpHit(p.cls,3,30,1), description:skRows(p)[3].body};
    });
    assert.ok(Math.abs(shakespeare.heads-shakespeare.neutral)<0.001);
    assert.equal(shakespeare.tails, 0);
    assert.match(shakespeare.description, new RegExp(previewNumberForTest(shakespeare.neutral)));
    assert.doesNotMatch(shakespeare.description, /30 damage/);
    console.log('PASS Shakespeare heads damage matches the same-element neutral preview and tails deals no damage');

    const rewind = await page.evaluate(() => {
      function testCase(versus, level, healthLoss, maxHp){
        startTraining('einstein', versus); G.training.invincible = false;
        const p = G.players[0], q = G.training.target;
        p.meter = 0;
        if(versus){ q.cls = 'tesla'; applyClass(q); }
        Object.assign(q, {hp:maxHp,maxHp,x:p.x+120,y:p.y});
        srcRun(mkSrc(p,'beam'), () => HK.esrewind.fn(p,level));
        const field = G.hk.find(effect => effect.kind==='rewind');
        field.tick(field);
        q.hp -= healthLoss;
        const hp = q.hp;
        srcRun(field._src, () => field.end(field));
        return hp - q.hp;
      }
      return {
        pvp:testCase(true,1,50,300), cap:pvpSlotCap('einstein',3),
        pve:testCase(false,2,120,500),
        pveBody:matchSkillText('einstein',3,false).body,
        pvpBody:matchSkillText('einstein',3,true).body,
      };
    });
    assert.ok(Math.abs(rewind.pvp-rewind.cap)<0.001);
    assert.ok(rewind.pve>0);
    assert.match(rewind.pveBody, /120%.*108 base damage/);
    assert.match(rewind.pvpBody, /Damage absorbed by shields does not count/);
    assert.deepEqual(errors, []);
    console.log('PASS Einstein replays net HP loss as a new capped PvP hit, with higher raw PvE replay at II/III');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

function previewNumberForTest(n){
  return String(Math.round(n*100)/100).replace('.', '\\.');
}
