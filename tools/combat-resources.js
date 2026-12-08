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
      underfunded.meter = 79; ME = underfunded; startUlt(5);
      const ultBlocked = [underfunded.state, underfunded.meter];
      const pve = training('leijun', false);
      pve.meter = 440; press('KeyI');
      return {trainingDash, pvpDash, jump, triple, ultTraining, ultBattle, ultDirect, ultBlocked, pveQte:pve.state};
    });

    assert.deepEqual(result.trainingDash, [true, true, true, true], 'training allows two consecutive dashes then restores them');
    assert.deepEqual(result.pvpDash, [true, true, true, true], 'actual PvP uses the same dash limit');
    assert.deepEqual(result.jump, [true, true, true, true], 'extra jumps cool down without blocking a first jump');
    assert.equal(result.triple, true, 'a natural triple jump still works during the same airborne chain');
    for(const cast of [result.ultTraining, result.ultBattle, result.ultDirect]){
      assert.deepEqual(cast, ['ult', 1, 360, 80], 'PvP spends a single hero-specific energy cost');
    }
    assert.deepEqual(result.ultBlocked, ['idle', 79], 'an underfunded PvP fighter keeps their energy');
    assert.equal(result.pveQte, 'qte', 'PvE still enters its multi-tier ultimate flow');
    assert.deepEqual(errors, []);
    console.log('PASS training and PvP movement recovery, hero jump chains, and tier-I PvP ultimates');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
