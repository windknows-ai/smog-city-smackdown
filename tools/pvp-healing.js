const assert = require('node:assert/strict');
const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: 'new',
  });
  try {
    const page = await browser.newPage(), errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.goto(process.argv[2] || 'http://localhost:53931/index.html');
    const results = await page.evaluate(() => {
      const y = (GT + GB)/2, results = {};
      function start(versus, first='confucius', team=false) {
        MODE = versus ? 'pvp' : 'coop';
        if(versus){
          Object.assign(RULES,{mode:team?2:1,fmt:1,time:0,haz:0,can:0,hp:100,dmg:100});syncPVP();
          newGame('play',[first,'ronaldo',...(team?['ranger','musk']:[])].map((id,i)=>mkPlayer(i,[],'solo',null,id)));
          G.pvp.st='fight'; G.pvp.chaos=false;
        } else {
          PVP=null; RUNON=false;
          RUNON=false; RUN=null; newGame('play',[first,'ronaldo'].map((id,i)=>mkPlayer(i,[],'solo',null,id)));
        // Fixture: enable shared rank-aware effects for ordinary cooperative fighters.
        RUN={sk:{gale:1,root:1,vac:1,beam:1},ult:true,perks:[],hp:1,cr:0,world:0,stage:0}; RUNON=true; G.run=true;
          G.queue=[]; G.between=1200;
          Object.assign(runSk(G.players[0]),{gale:1,root:1,vac:1,beam:1});
        }
        G.truck=null;
        for(const [i,q] of G.players.entries()) Object.assign(q,{x:[350,740,410,850][i],y,z:0,state:'idle',hp:q.maxHp-30,inv:0,meter:200});
        ME=G.players[0]; LANG='en';
        return ME;
      }
      let p=start(true), hp=p.hp;
      results.direct=restoreHp(p,10);
      results.skill=healP(p,10);
      results.directHpDelta=p.hp-hp;
      results.maxHp=p.maxHp;
      results.deadSkill=healP({...p,hp:0},10);
      p.hp=p.maxHp-0.5;
      results.cap=restoreHp(p,10);
      results.shieldBefore=p.barrier;
      p.barrier=8; restoreHp(p,10);
      results.shieldAfter=p.barrier;
      results.shieldLabel=PVP_SKILL_COPY.rgvine;
      p=start(true); hp=p.hp;
      p.buf.vac=5; for(let i=0;i<14;i++)step();
      results.confuciusR=p.hp-hp;
      results.confuciusWard=p.renT>G.frame;
      p=start(true);hp=p.hp;startUlt(1); for(let i=0;i<130;i++)step();
      results.confuciusUlt=(p.hp-hp)/p.maxHp;
      p=start(true,'naiwa');p.hp=p.maxHp*0.25;hp=p.hp;SIG.naiwa.tick(p);
      results.milk=(p.hp-hp)/p.maxHp;
      p=start(true,'davinci'); G.frame=1215; p.anim=30; hp=p.hp;SIG.davinci.tick(p);
      results.davinciPassive=p.hp-hp;
      p=start(true,'picasso');G.frame=500;hp=p.hp;SIG.picasso.hit(p,G.players[1],{},10,false);
      results.picassoPassive=p.hp-hp;
      p=start(true,'confucius',true);const teammate=G.players[2];hp=teammate.hp;
      sapling(p,teammate.x,teammate.y,180);
      for(let i=0;i<63;i++)step();
      results.sapling=teammate.hp-hp;
      p=start(false);
      results.pveDirect=restoreHp(p,10);
      results.pveSkill=healP(p,10);
      results.previewR=matchSkillText('confucius',2,true).body;
      results.previewUlt=matchUltimateTiers('confucius',true)[0];
      LANG='zh';
      results.previewZh=matchSkillText('confucius',2,true).body;
      p=start(true); const beforeLesson=[p.hp,p.maxHp]; for(let i=0;i<8;i++)earnLesson(p,5);
      results.lessonHp=p.hp-beforeLesson[0]; results.lessonMax=p.maxHp-beforeLesson[1];
      return results;
    });
    assert.deepEqual(errors,[]);
    const expected={direct:10.4,skill:2.6,directHpDelta:13,deadSkill:0,cap:0.5,shieldAfter:8,confuciusR:3.9,confuciusUlt:0.104,milk:0.052,davinciPassive:1.04,picassoPassive:1.248,sapling:0.52,pveDirect:13,pveSkill:6.5,lessonHp:5,lessonMax:5};
    const failures=Object.entries(expected).filter(([k,v])=>Math.abs(results[k]-v)>1e-8 || !Number.isFinite(results[k]));
    assert.equal(results.confuciusWard,true);
    assert.match(results.shieldLabel,/8 HP shield/);
    assert.match(results.previewZh,/3\.9/);
    assert.match(results.previewR,/3\.9 HP/);
    assert.match(JSON.stringify(results.previewUlt),/10\.4%/);
    assert.deepEqual(failures,[],JSON.stringify(results));
    console.log('PASS PvP direct, skill, self/ally, passive, ultimate, caps; PvE and shield unchanged',JSON.stringify(results));
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e);process.exitCode=1; });
