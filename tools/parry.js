// Trigger defensive skills through the input buffer, then check actual HP and hit reactions.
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
    const results = await page.evaluate(() => {
      const results = [];
      const check = (name, passed, values = {}) => results.push({name, passed, values});
      const y = (GT + GB)/2;
      const place = (p, x, face) => Object.assign(p, {x, y, z:0, face, inv:0, state:'idle', vx:0, vy:0});
      function solo(level){
        SOLO_CLS='brucelee';MODE='solo';PVP=null;RUN={v:1,hero:SOLO_CLS,world:0,stage:0,loop:0,cr:0,gas:0,sk:{gale:1,root:1,vac:1,beam:1},ult:true,perks:[],hp:1,meter:125};RUNON=true;newGame('play');
        G.enemies = []; G.queue = []; G.between = 999;
        const p = G.players[0];
        place(p, 400, -1);
        runSk(p).vac = level;
        return p;
      }
      function fight(hero, foes = ['ronaldo']){
        MODE = 'pvp'; RULES.mode = 1; RULES.fmt = 1; RULES.haz = 0; RULES.dmg = 100;
        syncPVP();
        const fighters = [hero, ...foes].map((id, idx) => mkPlayer(idx, [], 'solo', null, id));
        newGame('play', fighters);
        G.pvp.st = 'fight'; G.truck = null; G.props = [];
        G.players.forEach((p, i) => place(p, 400 + i*45, i ? -1 : 1));
        return G.players;
      }
      function cast(p, id){
        p.buf[SLOTS[classOf(p).sk.findIndex(s => s[0] === id)]] = 5;
        for(let i = 0; i < HK[id].at + 1; i++) step();
        if(p.cast !== id || p.t !== HK[id].at) throw new Error('Skill did not fire: ' + id);
        return p.srcTok;
      }
      function attack(by, target, dmg = 12, extras = {}){
        hkHit(by, target, {dmg, ...extras});
      }
      function gobAttack(p){
        const e = spawn('gob');
        Object.assign(e, {x:p.x - 32, y, z:0, face:1, state:'attack', t:0, vx:0});
        const hp = e.hp;
        step();
        return [e, hp];
      }

      for(const level of [1, 2, 3]){
        const p = solo(level);
        cast(p, 'blparry');
        const hp = p.hp, window = p.parryT;
        const other = level === 3 ? spawn('gob') : null;
        if(other) Object.assign(other, {x:p.x + 110, y, state:'idle'});
        const otherHp = other?.hp;
        const [e, enemyHp] = gobAttack(p);
        check('PvE Bruce R level ' + level, p.hp === hp && p.parryT === 0 && e.hp < enemyHp &&
          window === (level >= 2 ? 48 : 36) && (!other || other.hp < otherHp),
          {blocked:p.hp === hp, enemyDamage:enemyHp - e.hp, window});
      }
      {
        const p = solo(1);
        cast(p, 'blparry');
        for(let i = 0; i < 36; i++) step();
        const hp = p.hp;
        gobAttack(p);
        check('PvE Bruce R expiry', p.parryT === 0 && p.hp < hp);
      }

      {
        const [p, near, by] = fight('brucelee', ['ronaldo', 'musk']);
        RULES.dmg = 200;
        const counter = cast(p, 'blparry');
        const hp = p.hp, nearHp = near.hp, attackerHp = by.hp;
        const incoming = mkSrc(by, 'root');
        TICKOBJ = {life:100};
        try { srcRun(incoming, () => attack(by, p)); } finally { TICKOBJ = null; }
        const dealt = attackerHp - by.hp;
        check('PvP Bruce R counters the attacker under its own skill cap',
          p.hp === hp && p.parryT === 0 && near.hp === nearHp && dealt > 0 &&
          dealt <= 10 && counter.used.get(by) > 0 && !incoming.used.has(p) && by.state === 'down',
          {damageTaken:hp - p.hp, counterDamage:dealt, bystanderDamage:nearHp - near.hp, attackerState:by.state});
      }
      {
        const [p, by] = fight('brucelee');
        cast(p, 'blparry');
        for(let i = 0; i < 36; i++) step();
        const hp = p.hp, attackerHp = by.hp;
        attack(by, p);
        check('PvP Bruce R expiry', p.parryT === 0 && p.hp < hp && by.hp === attackerHp);
      }

      for(const [hero, skill] of [
        ['newton','nwthird'], ['ranger','rgbark'], ['jackma','jmescrow'], ['davinci','dvtank'],
        ['bolt','btpose'], ['lincoln','lnhonest'], ['turing','tubombe'], ['churchill','ccnever'],
      ]){
        const [p, by] = fight(hero);
        cast(p, skill);
        if(hero === 'churchill') p.hp = 2;
        const hp = p.hp, attackerHp = by.hp;
        attack(by, p, 20);
        const damage = hp - p.hp, counter = attackerHp - by.hp;
        let passed = damage === 0;
        switch(hero){
          case 'newton': passed &&= p.reflN === 2 && counter > 0; break;
          case 'ranger': passed = damage > 0 && counter > 0; break;
          case 'jackma': passed &&= p.escD > 0; break;
          case 'davinci': {
            place(by, p.x - 60, 1);
            attack(by, p);
            passed &&= p.hp < hp;
            break;
          }
          case 'bolt': case 'lincoln': passed &&= counter > 0; break;
          case 'turing': passed &&= p.bombeT === 0 && by.state === 'hurt' && by.stun === 90; break;
          case 'churchill': passed = p.hp === 1 && p.state === 'cast' && pst(by).dmg === 1; break;
        }
        check('PvP ' + hero + ' ' + skill, passed, {damage, counter, hp:p.hp, attackerState:by.state});
      }
      {
        const [p, by] = fight('churchill');
        cast(p, 'ccnever');
        const hp = p.hp, incoming = mkSrc(by, 'vac');
        for(let i = 0; i < 3; i++){
          p.inv = 0;
          srcRun(incoming, () => attack(by, p, 100));
        }
        const lost = hp - p.hp;
        check('PvP Churchill stance respects incoming skill cap',
          lost > 0 && lost <= 10 && lost === incoming.used.get(p) && p.state === 'cast', {damage:lost});
      }
      {
        const [p, by] = fight('brucelee');
        for(const extras of [{}, {ult:true}, {toss:true}]){
          place(p, 400, 1);
          p.state = 'cast'; p.cast = 'parry'; p.t = PARRY.on;
          const hp = p.hp;
          attack(by, p, 10, extras);
          check('PvP universal parry vs ' + (extras.ult ? 'ultimate' : extras.toss ? 'throw' : 'normal attack'),
            extras.ult || extras.toss ? p.hp < hp : p.hp === hp);
        }
      }
      {
        const [p, by, , far] = fight('earhart', ['ronaldo', 'musk', 'einstein']);
        place(far, p.x + 110, -1);
        const hp = p.hp;
        const random = Math.random;
        Math.random = () => 0;
        try {
          attack(by, p);
          const dodged = p.hp === hp && p.inv > 0;
          place(far, p.x + 200, -1);
          p.inv = 0;
          attack(by, p);
          check('PvP Earhart evades with three nearby foes, then waits for cooldown', dodged && p.hp < hp);
        } finally { Math.random = random; }
      }
      {
        const [p, by] = fight('ranger', ['ranger']);
        cast(p, 'rgbark'); cast(by, 'rgbark');
        const hp = p.hp, attackerHp = by.hp;
        attack(by, p);
        check('PvP two Bark Armour stances resolve without a counter loop', p.hp < hp && by.hp < attackerHp);
      }
      return results;
    });
    for(const {name, passed, values} of results) console.log(passed ? 'PASS' : 'FAIL', name, JSON.stringify(values));
    assert.deepEqual(errors, [], 'browser errors');
    assert.equal(results.filter(r => !r.passed).length, 0, 'failed defensive skill checks');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
