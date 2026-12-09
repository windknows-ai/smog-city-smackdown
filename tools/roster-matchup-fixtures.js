'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:53054/';
(async()=>{
 const browser=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.setViewport({width:1440,height:810});
  await page.goto(url);
  const sample=await page.evaluate(()=>{
    const pairs=[
      ['newton','jensen','vac','beam',145],
      ['newton','leijun','vac','root',140],
      ['newton','davinci','vac','root',155],
      ['newton','edison','vac','root',195],
      ['davinci','jensen','vac','beam',145],
      ['davinci','mendeleev','vac','root',205],
      ['davinci','edison','vac','root',195],
      ['davinci','bolt','vac','root',140],
      ['bolt','jensen','vac','beam',100],
      ['lincoln','tesla','vac','beam',125],
      ['lincoln','buffett','vac','root',95],
      ['lincoln','jobs','vac','beam',140],
      ['brucelee','zeus','vac','root',135],
      ['brucelee','gates','vac','root',135],
      ['turing','musk','vac','root',155],
      ['turing','confucius','vac','root',120],
      ['greta','lubu','vac','beam',170],
      ['greta','mbappe','vac','root',135],
      ['gojo','naruto','vac','root',140],
      ['odin','wukong','vac','root',145],
      ['qin','hawking','vac','root',145],
      ['carney','oppenheimer','vac','beam',150],
      ['davinci','curie','vac','root',145],
      ['churchill','washington','vac','gale',115],
      ['lincoln','shakespeare','vac','root',170],
      ['picasso','vangogh','vac','root',145],
      ['darwin','ronaldo','beam','root',145,70],
      ['qin','ranger','vac','gale',105],
      ['odin','mrbeast','vac','gale',75],
      ['lincoln','jackma','vac','root',170],
      ['turing','ponyma','vac','root',135],
      ['greta','trump','vac','root',150],
      ['gojo','biden','vac','beam',140],
      ['davinci','einstein','vac','root',130],
      ['lincoln','mozart','vac','root',140],
      ['turing','earhart','vac','root',120],
      ['gojo','yuan','vac','root',90],
      ['qin','naiwa','vac','root',145],
      ['odin','yuanzhang','vac','gale',118],
      ['greta','guanyu','vac','root',145],
      ['turing','wright','vac','gale',90],
      ['carney','altman','vac','gale',123],
    ];
    const run=n=>{while(n--)step();};
    function cast(player,key){const saved=ME;ME=player;player.buf[key]=5;trySkills();ME=saved;return player.cast;}
    return pairs.map(([win,lose,def,attack,dist,lead=6])=>{
      function measure(enabled, face=1, doAttack=true){
        toTitle();startTraining(win,true);
        Object.assign(G.training,{level:1,sparring:false,invincible:false,noCooldown:false,unlimitedEnergy:false,collapsed:true});
        const [a,dummy]=G.players;
        const b=mkPlayer(dummy.idx,[],'solo',null,lose);
        b.trainingDummy=true;b.trainingOpponent=true;
        placeTrainingFighter(b);G.training.target=b;
        const y=(GT+GB)/2;
        for(const [p,x,d] of [[a,340,face],[b,340+dist,-1]])Object.assign(p,{x,y,z:0,face:d,inv:0,hp:800,maxHp:800,barrier:0,state:'idle',t:0,meter:200});
        ME=a;
        const prepared=enabled?cast(a,def):null;
        run(lead);
        const launched=doAttack?cast(b,attack):null;
        let longest=0,peakBarrier=a.barrier||0;
        const hits=[];
        for(let i=0;i<80;i++){
          const before=a.hp;step();
          if(before>a.hp)hits.push(before-a.hp);
          longest=Math.max(longest,b.hardStun-G.frame||0);
          peakBarrier=Math.max(peakBarrier,a.barrier||0);
        }
        return {prepared,launched,hpLost:800-a.hp,hits,returned:800-b.hp,refl:a.reflN||0,longest,peakBarrier,barrier:a.barrier||0};
      }
      return {win,lose,def,attack,dist,bare:measure(false),ready:measure(true),reverse:measure(true,-1),unanswered:measure(true,1,false)};
    });
  });
  if(process.env.MATCHUP_PROBE)fs.writeFileSync(process.env.MATCHUP_PROBE,JSON.stringify(sample,null,2));
  const edges=await page.evaluate(()=>ROSTER_MATCHUPS);
  const seen=new Set();
  for(const [win,lose,def,attack,style] of edges){
    const key=win+':'+lose;assert.ok(!seen.has(key),key+' duplicated');seen.add(key);
    if(style==='rear'){
      const proof=sample.find(p=>p.win===lose&&p.lose===win&&p.def===attack&&p.attack===def);
      assert.ok(proof?.ready.prepared&&proof.ready.hpLost>1&&proof.reverse.hpLost<.01,key+' must bypass only the front guard');
      continue;
    }
    const proof=sample.find(p=>p.win===win&&p.lose===lose&&p.def===def&&p.attack===attack);
    assert.ok(proof&&proof.bare.launched&&proof.ready.prepared,key+' is missing a live-skill fixture');
    if(style==='half-front'){
      assert.ok(proof.bare.hpLost>1&&Math.abs(proof.ready.hpLost-proof.bare.hpLost*.5)<.02&&Math.abs(proof.reverse.hpLost-proof.bare.hpLost)<.02,key+' must halve just the frontal hit');
      continue;
    }
    if(style==='first-front'){
      assert.ok(proof.bare.hits.length>1&&proof.ready.hits.length===proof.bare.hits.length&&Math.abs(proof.ready.hits[0]-proof.bare.hits[0]*.5)<.02,key+' must halve the first of several impacts');
      assert.ok(proof.ready.hits.slice(1).every((v,i)=>Math.abs(v-proof.bare.hits[i+1])<.02)&&Math.abs(proof.reverse.hpLost-proof.bare.hpLost)<.02,key+' must keep all later and rear impacts unchanged');
      continue;
    }
    if(style==='mitigate'){
      assert.ok(proof.bare.hpLost>1&&proof.ready.hpLost>0&&proof.ready.hpLost<proof.bare.hpLost*.82,key+' must reduce but not erase a real hit');
      continue;
    }
    if(style==='shield'){
      assert.ok(proof.bare.hpLost>1&&proof.ready.hpLost<.01&&proof.ready.peakBarrier>0&&proof.unanswered.barrier>proof.ready.barrier,key+' must spend a real shield to stop damage');
      continue;
    }
    assert.ok(proof.bare.hpLost>1&&proof.ready.hpLost<.01,key+' must prevent real damage');
    if(style==='front')assert.ok(proof.reverse.hpLost>1,key+' must preserve rear counterplay');
    if(style==='stun')assert.ok(proof.ready.longest>=30&&proof.bare.longest===0,key+' must stun the actual attacker');
    if(['reflect','timed-reflect','parry','near'].includes(style))assert.ok(proof.ready.returned>0,key+' must deliver actual counter damage');
  }
  await page.evaluate(()=>{setLang('en');openSelect('heroes');});
  await page.waitForSelector('#smog-roster:not([hidden]) .roster-matchups');
  const select=id=>page.evaluate(id=>ROSTER_PICKER.choose(id),id);
  const details=()=>page.evaluate(()=>({
    selected:document.querySelector('#smog-roster').dataset.hero,
    strong:document.querySelector('.matchup-group.strong [data-element]')?.dataset.element,
    weak:document.querySelector('.matchup-group.weak [data-element]')?.dataset.element,
    factors:[...document.querySelectorAll('.matchup-factor')].map(el=>el.textContent),
    strongHeroes:[...document.querySelectorAll('.matchup-group.strong [data-matchup]')].map(e=>e.dataset.matchup),
    weakHeroes:[...document.querySelectorAll('.matchup-group.weak [data-matchup]')].map(e=>e.dataset.matchup),
  }));
  const ids=await page.evaluate(()=>CLASS_ORDER);assert.equal(ids.length,51);
  assert.deepEqual([...new Set(edges.flatMap(e=>e.slice(0,2)))].sort(),ids.slice().sort(),'every roster fighter is represented in the independent combat regression');
  const cycle={flow:'energy',energy:'nature',nature:'smog',smog:'steel',steel:'flow'};
  const affinities=await page.evaluate(()=>Object.fromEntries(CLASS_ORDER.map(id=>[id,heroMatchElement(id)])));
  const order=await page.evaluate(()=>PICK_ORDER.map(i=>CLASS_ORDER[i]));
  for(const id of ids){
    await select(id);
    const d=await details(), own=affinities[id];
    assert.equal(d.selected,id);
    assert.equal(d.strong,cycle[own],id+' advantage');
    assert.equal(d.weak,Object.keys(cycle).find(k=>cycle[k]===own),id+' weakness');
    assert.deepEqual(d.factors,own?['Damage dealt ×1.3','Damage dealt ×0.7']:[],id+' modifiers');
    assert.deepEqual(d.strongHeroes,order.filter(id=>affinities[id]===d.strong),id+' must list all fighters of the weaker element');
    assert.deepEqual(d.weakHeroes,order.filter(id=>affinities[id]===d.weak),id+' must list all fighters of the stronger element');
  }
  await select('newton');
  await page.waitForFunction(()=>document.querySelector('.roster-portrait').src.endsWith('/newton.webp'));
  const newton=await details();
  assert.equal(newton.strong,'smog');
  assert.equal(newton.weak,'energy');
  await page.evaluate(()=>setLang('zh'));
  await page.waitForFunction(()=>document.querySelector('#roster-matchups-title').textContent==='属性克制');
  assert.equal(await page.$eval('.matchup-group.strong h4',e=>e.textContent),'克制的角色');
  assert.equal(await page.$eval('.matchup-group.weak h4',e=>e.textContent),'被克制的角色');
  assert.match(await page.$eval('.matchup-group.strong .matchup-element',e=>e.textContent),/雾霾.*×1\.3/);
  assert.match(await page.$eval('.matchup-group.weak .matchup-element',e=>e.textContent),/能量.*×0\.7/);
  if(!newton.strongHeroes.length)assert.match(await page.$eval('.matchup-group.strong .matchup-empty',e=>e.textContent),/暂无此属性/);
  const other=newton.weakHeroes[0];
  assert.ok(other,'Newton should list at least one energy hero');
  await page.click('.matchup-group.weak [data-matchup="'+other+'"]');
  assert.equal(await page.$eval('#smog-roster',e=>e.dataset.details),other);
  assert.equal(await page.$eval('#smog-roster',e=>e.dataset.hero),'newton','inspect cannot silently change selected fighter');
  assert.ok((await details()).strongHeroes.includes('newton'));
  if(process.argv[3]){
   await page.$eval('.roster-panel',e=>{e.scrollTop=e.querySelector('.roster-matchups').offsetTop;});
   await new Promise(r=>setTimeout(r,440));
   await page.screenshot({path:process.argv[3]});
  }
  await page.click('.roster-matchup-back');
  assert.equal(await page.$eval('#smog-roster',e=>e.dataset.details),'newton');
  await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2});
  await page.waitForFunction(()=>typeof openSelect==='function');
  await page.evaluate(()=>{setLang('zh');openSelect('heroes');});
  await page.waitForFunction(()=>document.querySelector('.roster-matchup-grid').offsetWidth>0);
  assert.ok(await page.evaluate(()=>{const e=document.querySelector('.roster-panel');return e.scrollWidth===e.clientWidth;}),'mobile panel cannot horizontally overflow');
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(sample.map(p=>[p.win,p.lose,p.bare.hpLost,p.ready.hpLost,p.ready.returned,p.reverse.hpLost])));
  console.log('PASS '+edges.length+' independent real combat regressions and full elemental hero lists for all 51 fighters, both languages, reversible inspection, and mobile layout');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
