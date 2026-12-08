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
    page.on('pageerror', e => errors.push(e.message));
    await page.setViewport({width:1280,height:720});
    await page.goto(process.argv[2] || 'http://localhost:8765/index.html');
    const save = await page.evaluate(() => {
      runNew('tesla');
      const saved = localStorage.getItem('ssm_run');
      toTitle();
      return saved;
    });
    const wait = (fn, ...args) => page.waitForFunction(fn, {timeout:8000}, ...args);
    async function press(key, condition, ...args){
      await page.keyboard.press(key);
      await wait(condition, ...args);
    }

    await press('7', () => G.state==='select' && G.selMode==='training');
    await page.evaluate(() => selectHero(CLASS_ORDER.indexOf('ranger')));
    await press('Enter', () => G.state==='play' && G.training?.target?.trainingDummy);
    assert.ok(await page.evaluate(() => !G.run && !G.pvp && !G.waves && !G.queue.length &&
      !G.training.noCooldown && !G.training.invincible &&
      G.players[0].cls==='ranger' && G.players[0].meter===ultCost(1, G.players[0])));
    const targetX = await page.evaluate(() => G.training.target.x);
    await wait(() => G.frame >= 90);
    assert.equal(await page.evaluate(() => G.training.target.x), targetX);
    console.log('PASS main menu starts a save-independent session, with a stationary target');

    await press('q', () => G.training.damage>0);
    const cdI = await page.evaluate(() => G.players[0].cdMax.gale);
    assert.ok(cdI>0 && await page.evaluate(() => G.maxCombo>0));
    await press('2', () => G.training.level===2);
    await press('2', () => G.training.level===3);
    await press('q', () => G.training.damage>0);
    assert.equal(await page.evaluate(() => G.players[0].cdMax.gale), Math.round(cdI*0.76));
    await page.evaluate(() => { G.players[0].meter = 0; });
    await press('3', () => G.players[0].cds.gale===0 && G.players[0].meter===ultCost(1, G.players[0]));
    await wait(() => G.players[0].state==='idle');
    await press('i', () => G.players[0].state==='ult' && G.players[0].ultTier===1);
    console.log('PASS skill levels change real cooldowns, damage is tracked, and refill enables an ultimate');

    await wait(() => G.players[0].state==='idle');
    await press('q', () => G.players[0].cds.gale>0);
    const beforeToggle = await page.evaluate(() => G.frame);
    await page.keyboard.press('6');
    await wait(frame => G.frame>frame+1, beforeToggle);
    assert.equal(await page.evaluate(() => G.training.noCooldown===true), true,
      '6 enables no cooldown in the training HUD');
    await wait(() => G.players[0].state==='idle');
    for(let i=0; i<3; i++){
      const lastCast = await page.evaluate(() => G.players[0].castF);
      await press('q', frame => G.players[0].cast===CLASSES.ranger.sk[0][0] && G.players[0].castF>frame, lastCast);
      assert.equal(await page.evaluate(() => G.players[0].cds.gale), 0);
      await wait(() => G.players[0].state==='idle');
    }
    await page.evaluate(() => { G.players[0].meter = ultCost(1, G.players[0]); });
    await press('i', () => G.players[0].state==='ult');
    assert.equal(await page.evaluate(() => G.players[0].ultCool), 0);
    assert.equal(await page.evaluate(() => G.players[0].meter), 0);
    const noCooldown = await page.evaluate(() => {
      const c = document.querySelector('canvas').getBoundingClientRect();
      return [c.x+843*c.width/W,c.y+100*c.height/H];
    });
    await page.mouse.click(...noCooldown);
    await wait(() => G.training.noCooldown===false);
    await wait(() => G.players[0].state==='idle');
    await press('q', () => G.players[0].cds.gale>0);
    console.log('PASS no cooldown allows consecutive skill casts and switching it off restores cooldowns');

    await press('1', () => G.training.sparring && !G.training.target.trainingDummy);
    await press('7', () => G.training.invincible);
    const protectedHit = await page.evaluate(() => {
      const t = G.training.target, p = G.players[0], damage = G.training.damage;
      hitEnemy(t, {dmg:5000,kb:4,by:p}, 1);
      return {id:t.id, damage, living:!t.dead && t.hp===t.maxHp, reacted:t.state==='hurt'};
    });
    assert.ok(protectedHit.living && protectedHit.reacted);
    await wait(({id, damage}) => G.training.target.id===id && G.training.damage>damage && G.maxCombo>0,
      protectedHit);
    const hp = await page.evaluate(() => {
      const p = G.players[0];
      p.x = G.training.target.x-42;
      return p.hp;
    });
    await wait(hp => G.players[0].hp < hp, hp);
    await press('7', () => !G.training.invincible);
    const targetId = await page.evaluate(() => {
      const p = G.players[0], t = G.training.target;
      Object.assign(p,{state:'idle',inv:0,z:0});
      hurtPlayer(p,1000,1,true,'steel');
      hkHit(p,t,{dmg:500,dmgK:1,kb:4,el:'nature'});
      return t.id;
    });
    await wait(id => G.training.target.id!==id && G.players[0].hp===G.players[0].maxHp && G.overT===0, targetId);
    console.log('PASS invincible targets keep hit reactions and damage stats, and K.O. recovery works when disabled');

    await press('6', () => G.training.noCooldown);
    await press('7', () => G.training.invincible);
    const reset = await page.evaluate(() => {
      const c = document.querySelector('canvas').getBoundingClientRect();
      return [c.x+843*c.width/W,c.y+66*c.height/H];
    });
    await page.mouse.click(...reset);
    await wait(() => G.training.damage===0 && G.training.level===3 && G.training.sparring &&
      G.players[0].x===300 && !G.hk.length);
    await press('5', () => G.state==='select' && G.selMode==='training');
    await page.evaluate(() => selectHero(CLASS_ORDER.indexOf('brucelee')));
    await press('Enter', () => G.state==='play' && G.players[0].cls==='brucelee');
    assert.ok(await page.evaluate(() => G.training.level===3 && G.training.sparring &&
      G.training.noCooldown && G.training.invincible));
    await press('Escape', () => G.state==='pause');
    await press('Backspace', () => G.state==='title' && !G.training);
    assert.equal(await page.evaluate(() => localStorage.getItem('ssm_run')), save);
    await press('1', () => G.state==='select' && G.selMode==='solo');
    await press('c', () => G.state==='play' && G.run && G.players[0].cls==='tesla');
    assert.deepEqual(errors, []);
    console.log('PASS click to reset, swap heroes, leave training, and resume the original Solo save');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
