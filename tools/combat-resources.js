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
    await page.goto(process.argv[2] || 'http://localhost:8765/index.html');
    const result = await page.evaluate(() => {
      function advance(frames = 1){
        for(let i = 0; i < frames; i++) step();
      }
      function press(code){
        window.dispatchEvent(new KeyboardEvent('keydown', {code}));
        step();
        window.dispatchEvent(new KeyboardEvent('keyup', {code}));
      }
      function idle(p){
        for(let i = 0; i < 120 && p.state !== 'idle'; i++) step();
        if(p.state !== 'idle') throw new Error('Fighter did not return to ground');
      }
      function training(hero, versus){
        toTitle();
        startTraining(hero);
        if(versus) trainingInput({trainPvp:true});
        return G.players[0];
      }
      function battle(hero){
        toTitle();
        MODE = 'pvp'; PVP = {teams:false};
        const fighter = mkPlayer(0, ['solo'], 'solo', null, hero);
        newGame('play', [fighter, mkPlayer(1, [], 'solo', null, 'ranger')]);
        G.pvp.chaos = false;
        advance(100);
        return G.players[0];
      }
      function dashSequence(p){
        const start = p.x;
        press('ShiftLeft');
        const first = p.state === 'dash';
        advance(12);
        press('ShiftLeft');
        const second = p.state === 'dash' && p.t === 0 && p.x > start;
        idle(p);
        press('ShiftLeft');
        const blocked = p.state !== 'dash';
        advance(95);
        idle(p);
        press('ShiftLeft');
        return [first, second, blocked, p.state === 'dash'];
      }
      const trainingDash = dashSequence(training('ranger', false));
      const pvpDash = dashSequence(battle('ranger'));

      const jumper = training('ranger', true);
      press('Space'); advance(8); press('Space');
      const firstExtra = jumper.jumps === 2;
      idle(jumper); press('Space');
      const groundAllowed = jumper.state === 'jump' && jumper.jumps === 1;
      advance(6); press('Space');
      const cooldown = jumper.jumps === 1;
      advance(95); idle(jumper);
      press('Space'); advance(6); press('Space');
      const jump = [firstExtra, groundAllowed, cooldown, jumper.jumps === 2];

      const tripleJumper = training('musk', true);
      press('Space'); advance(6); press('Space'); advance(6); press('Space');
      const triple = tripleJumper.jumps === 3;

      const cast = p => {
        p.meter = 440;
        const cost = ultCost(1, p);
        press('KeyI');
        return [p.state, p.ultTier, p.meter, cost];
      };
      const ultTraining = cast(training('leijun', true));
      const ultBattle = cast(battle('leijun'));
      const direct = battle('leijun');
      direct.meter = 440; ME = direct; startUlt(5);
      const ultDirect = [direct.state, direct.ultTier, direct.meter, ultCost(1, direct)];
      const underfunded = battle('leijun');
      underfunded.meter = 99; ME = underfunded; startUlt(5);
      const ultBlocked = [underfunded.state, underfunded.meter];
      const pve = training('leijun', false);
      pve.meter = 440; press('KeyI');
      const pveQte = pve.state;
      const roster = CLASS_ORDER.map(hero => {
        const actor = training(hero, true), base = ultCost(1, actor, false);
        const preview = matchUltimateTiers(hero, true)[0].cost, expected = base + 20;
        const initial = actor.meter, hud = skillBar(actor).at(-1)[2];
        actor.meter = expected - 1; press('KeyI');
        const blocked = actor.state==='idle' && actor.meter===expected-1;
        actor.meter = expected;
        press('KeyI');
        const refund = sigOf(actor).refund || 0;
        const cast = actor.state==='ult' && actor.ultTier===1 && Math.abs(actor.meter-expected*refund)<0.001;
        return {hero, expected, preview, initial, hud, blocked, cast};
      });
      const recovery = [false,true].map(versus => {
        const actor = training('ranger',versus);
        G.training.withAlly = true; G.training.allyHp = 70;
        spawnTrainingAlly();
        const ally = G.training.ally;
        ally.x = actor.x + 45; ally.y = actor.y;
        const before = ally.hp;
        HK.rgbark.fn(actor,1);
        const allySkill = ally.hp-before, shield = ally.barrier;
        actor.hp = 50; perfectDodge(actor);
        const dodge = actor.hp-50;
        actor.hp = actor.maxHp - 1; healP(actor, 12);
        const capped = actor.hp===actor.maxHp;
        actor.hp = 0; healP(actor,12);
        return {allySkill, shield, dodge, capped, down:actor.hp===0};
      });
      toTitle();
      runNew('ranger'); RUN.cr = 100; runOpenShop();
      const shopper = G.players[0], items = shopOf(shopper).items;
      const shopHealing = ['heal','rest'].map(kind => {
        const index = items.findIndex(item => item.k===kind);
        shopper.hp = shopper.maxHp*0.1;
        const before = shopper.hp;
        shopBuy(index, shopper);
        return {amount:(shopper.hp-before)/shopper.maxHp, text:shopInfo(items[index], shopper).join(' ')};
      });
      return {trainingDash, pvpDash, jump, triple, ultTraining, ultBattle, ultDirect, ultBlocked, pveQte, roster, recovery, shopHealing};
    });

    assert.deepEqual(result.trainingDash, [true, true, true, true], 'training allows two consecutive dashes then restores them');
    assert.deepEqual(result.pvpDash, [true, true, true, true], 'actual PvP uses the same dash limit');
    assert.deepEqual(result.jump, [true, true, true, true], 'extra jumps cool down without blocking a first jump');
    assert.equal(result.triple, true, 'a natural triple jump still works during the same airborne chain');
    for(const cast of [result.ultTraining, result.ultBattle, result.ultDirect]){
      assert.deepEqual(cast, ['ult', 1, 340, 100], 'PvP spends the hero-specific cost plus 20');
    }
    assert.deepEqual(result.ultBlocked, ['idle', 99], 'an underfunded PvP fighter keeps their energy');
    assert.equal(result.pveQte, 'qte', 'PvE still enters its multi-tier ultimate flow');
    assert.equal(result.roster.length,37);
    for(const {hero,expected,preview,initial,hud,blocked,cast} of result.roster){
      assert.deepEqual([preview,initial,hud,blocked,cast], [expected,expected,expected,true,true], hero);
    }
    for(const [index,{allySkill,shield,dodge,capped,down}] of result.recovery.entries()){
      const factor = index ? 0.5 : 1;
      assert.ok(Math.abs(allySkill - 7.8*factor)<0.001);
      assert.ok(Math.abs(dodge - 10.4*factor)<0.001);
      assert.deepEqual([shield,capped,down], [0,true,true]);
    }
    assert.ok(Math.abs(result.shopHealing[0].amount - 0.455)<0.001);
    assert.match(result.shopHealing[0].text, /45.5%/);
    assert.ok(Math.abs(result.shopHealing[1].amount - 0.39)<0.001);
    assert.match(result.shopHealing[1].text, /39%/);
    assert.deepEqual(errors, []);
    console.log('PASS training and PvP movement recovery, hero jump chains, and tier-I PvP ultimates');
    console.log('PASS all 37 PvP costs match the preview and HUD, reject one point below cost, and cast at the threshold');
    console.log('PASS boosted ally healing and perfect dodges in both modes, with max HP and downed states respected');
    console.log('PASS Solo health pack and rest match the new shop descriptions');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
