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
    await page.waitForFunction(() => Object.keys(PAINTED_FX).every(fxOk));
    await page.evaluate(() => {
      window.paintedFrames = new Map();
      const drawImage = ctx.drawImage;
      ctx.drawImage = function(image, ...args){
        if(image.src?.includes('/fx/') && args.length===8){
          const key = image.src.split('/').pop();
          if(!paintedFrames.has(key)) paintedFrames.set(key, new Set());
          paintedFrames.get(key).add(args[0] + ':' + args[1]);
        }
        return drawImage.call(this, image, ...args);
      };
    });
    const seen = (sheet, frames=1) => page.waitForFunction((key,count) =>
      paintedFrames.get(key)?.size>=count, {timeout:6000}, sheet + '.webp', frames);

    const focused = await page.evaluate(() => {
      MODE='pvp'; PVP={teams:true};
      newGame('play', ['ranger','tesla','biden','shakespeare'].map((cls,i) => mkPlayer(i,['p1'],'p1',null,cls)));
      const [p,far,ally,near] = G.players;
      [p.x,far.x,ally.x,near.x] = [300,530,310,370];
      for(const q of G.players) q.y=410;
      const ranked = autoFoes(p).map(q=>q.idx);
      const priority = hkNear(p,far.x,far.y,300).idx;
      near.inv = 60;
      const fallback = autoFoes(p)[0]?.idx;
      toTitle();
      return {ranked,priority,fallback};
    });
    assert.deepEqual(focused,{ranked:[3,1], priority:3, fallback:1});
    console.log('PASS auto-lock prefers the closest targetable opponent and skips teammates');

    const heroes = await page.evaluate(() => new Set([...Object.keys(HERO_PAINT), ...Object.keys(HERO_MOTIF_ART)]).size);
    assert.equal(heroes,37);
    const atlas = await page.evaluate(() => {
      const cells = Object.values(SKILL_ART).map(([sheet,frame]) => sheet + ':' + frame);
      const missing = Object.values(HERO_MOTIF_ART).filter(key => !SKILL_ART[key]);
      const checks = [];
      for(const versus of [false,true]){
        startTraining('ranger',versus);
        const by = G.players[0], tg = G.training.target, {x,y} = by;
        const effects = Object.entries(HKD);
        const errors = [];
        for(const [kind, effect] of effects){
          ctx.save();
          try {
            effect.draw({kind,x,y,z:25,r:100,a:1,b:1,t:20,life:80,by,tg,tgs:[tg],
              ico:'gear',pts:[[x,y],[tg.x,tg.y]],px:x-24,py:y});
          } catch(error) {
            errors.push(kind + ' ' + error.message);
          } finally {
            ctx.restore();
          }
        }
        checks.push({count:effects.length,errors});
      }
      toTitle();
      return {total:cells.length,unique:new Set(cells).size,missing,checks};
    });
    assert.ok(atlas.total>=81);
    assert.equal(atlas.total,atlas.unique);
    assert.deepEqual(atlas.missing, []);
    for(const {count,errors} of atlas.checks){
      assert.ok(count>=144);
      assert.deepEqual(errors, []);
    }
    console.log(`PASS ${atlas.unique} new atlas cells load, and ${atlas.checks[0].count} effect renderers run under both rulesets`);
    const absentCastArt = await page.evaluate(() => {
      const missing = [];
      for(const versus of [false,true]) for(const hero of CLASS_ORDER){
        startTraining(hero,versus);
        const p = G.players[0];
        p.meter = MAXM;
        p.buf.gale = 5;
        for(let i=0; i<8; i++) step();
        if(!G.parts.some(fx => fx.type==='heropaint' && fx.cls===hero)) missing.push([hero,versus]);
      }
      toTitle();
      return missing;
    });
    assert.deepEqual(absentCastArt, []);
    console.log('PASS all 37 heroes emit their own artwork from a real cast in both training modes');
    await page.evaluate(() => {
      startTraining('ranger',true); G.training.collapsed = true;
      supportBarrier(G.players[0], 35);
      pinE(G.training.target, null, 120);
    });
    await seen('status-control');
    await seen('status-protection');
    const shield = await page.evaluate(() => {
      const pixel = x => Array.from(ctx.getImageData(Math.round(x*RS), Math.round(42*RS), 1, 1).data).slice(0,3);
      const p = G.players[0];
      return {white:pixel(25).every(channel=>channel>230), empty:pixel(240).some(channel=>channel<80),
        hp:p.hp===p.maxHp && p.barrier===35};
    });
    assert.deepEqual(shield, {white:true, empty:true, hp:true});
    await page.keyboard.press('q');
    await seen('hero-motifs-a');
    console.log('PASS painted status artwork, hero cast art and a separate white shield bar render in play');

    await page.evaluate(() => { startTraining('shakespeare',false); });
    await page.keyboard.press('q');
    await seen('shakespeare-bear', 5);
    await page.waitForFunction(() => G.players[0].state==='idle');
    await page.keyboard.press('e');
    await seen('shakespeare-effects');
    await page.waitForFunction(() => G.players[0].state==='idle');
    await page.keyboard.press('r');
    await seen('shakespeare-effects', 4);
    await page.waitForFunction(() => G.players[0].state==='idle');
    await page.evaluate(() => { G.players[0].meter=ultCost(1, G.players[0]); });
    await page.keyboard.press('i');
    await seen('shakespeare-stage', 3);
    assert.deepEqual(errors, []);
    console.log('PASS Shakespeare draws the running bear frames, quill, animated Tempest and theatre ultimate');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
