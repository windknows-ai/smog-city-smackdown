'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs');
const base=process.argv[2]||'http://127.0.0.1:8768/';
const report=process.argv[3];
assert.match(base,/^http:\/\/127\.0\.0\.1:\d+\/$/);
const kind=['fight','elite'];
const expose='window.CampaignAudit=()=>({S,begin,resetFloor,trigger,spawnWave,flushCampaignBloblings,shopStand,takeShop,shopPopup,campaignRooms});\n';
(async()=>{
 const browser=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage(),errors=[],broken=[];
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await page.setRequestInterception(true);
  page.on('request',async r=>{
    const u=new URL(r.url());
    if(u.origin!==new URL(base).origin)return r.abort();
    if(u.pathname.endsWith('/dungeon-world/runtime.js')){
      const body=await fetch(u).then(s=>s.text()).then(js=>{
        const key="document.addEventListener('DOMContentLoaded',boot,{once:true});";
        assert.equal(js.split(key).length,2);
        return js.replace(key,expose+key);
      });
      return r.respond({status:200,contentType:'application/javascript',body});
    }
    return r.continue();
  });
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))broken.push(r.url());});
  await page.goto(base+'?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51');
  await page.waitForFunction(()=>window.CampaignAudit&&document.querySelector('[data-dungeon-hero]:enabled'));
  await page.click('[data-dungeon-hero=wukong]');
  const matrix=await page.evaluate(kind=>{
    if(!SOLO_DUNGEON_CAMPAIGN||CLASS_ORDER.length!==51||!DungeonWorld.active())throw Error('wrong roster/build');
    const {S,resetFloor,trigger,spawnWave,flushCampaignBloblings,campaignRooms}=CampaignAudit(),result={rooms:0,mobs:0,elites:0,maxAlive:0,maxRoom:0,children:0,queuedUnderPressure:0,minRoom:1000,zeroPayments:0,budgets:0,roomTypes:{},branchSamples:[],chapterBosses:[]};
    const oldRandom=Math.random;
    Math.random=()=>0; // intentionally force generic native elite RNG if not bypassed
    try{
      for(const seed of [1,2,51,93,1009,90001])for(let floor=1;floor<=15;floor++){
        S.seed=seed;S.floor=floor;resetFloor(seed,false);
        const p=G.players[0],ch=S.map.chapter-1,pack=campaignRooms[ch];
        if([5,10,15].includes(floor)&&seed===51)result.chapterBosses.push(S.encounters.boss[0][0]);
        for(const r of S.map.rooms.filter(r=>kind.includes(r.type))){
          const legacy=pack[r.type].flat().reduce((v,t)=>v+(RDROP[t]||2)+(r.type==='elite'?3:0),0);
          const seen=[];
          DungeonWorld.scope();
          trigger(r);
          let count=0;
          while(S.waves.length||G.enemies.length||S.splitQueue.length){
            if(++count>30)throw Error('room body sequence did not terminate');
            const old=new Set(G.enemies);
            if(!G.enemies.length&&!S.splitQueue.length)spawnWave();
            flushCampaignBloblings();
            const next=G.enemies.filter(e=>!e.dead&&!e.remove);
            result.maxAlive=Math.max(next.length,result.maxAlive);
            result.maxEliteAlive=Math.max(next.filter(e=>e.elite).length,result.maxEliteAlive||0);
            if(next.filter(e=>e.elite).length>2)throw Error("more than two elites alive at once");
            if(next.length>3||!next.length)throw Error('invalid simultaneous pack');
            seen.push(...next.filter(e=>!old.has(e)));
            // Run the unmodified native poof trigger from a deliberately staged combat outcome.
            const e=next.find(e=>e.type==='blob')||next[0];
            e.dead=true;e.hp=0;poof(e);
            G.enemies=G.enemies.filter(q=>!q.remove);
            flushCampaignBloblings();
            const remaining=G.enemies.filter(e=>!e.dead&&!e.remove);
            if(remaining.length>3)throw Error('split exceeded live cap');
            result.maxAlive=Math.max(remaining.length,result.maxAlive);
            seen.push(...remaining.filter(e=>!next.includes(e)));
            if(S.splitQueue.length)result.queuedUnderPressure++;
          }
          const children=seen.filter(e=>e.type==='blobling');
          if(children.length!==2*seen.filter(e=>e.type==='blob').length)throw Error('native split lost one of its children');
          result.children+=children.length;
          DungeonWorld.unscope();
          const [szLo,szHi]=[[4,7],[5,9],[7,11]][Math.min(2,Math.floor((floor-1)/5))];   // 2026-12-10 per-chapter room sizes
          if(seen.length<szLo||seen.length>szHi||seen.filter(e=>e.elite).length!==(r.type==='elite'?Math.min(4,Math.ceil(S.encounters[r.id].flat().length/2)):0))throw Error('room count '+seed+'/'+floor+'/'+r.id+'/'+seen.length+'/'+seen.filter(e=>e.elite).length);
          if(seen.some(e=>e.dmgK===1.3))throw Error('Unplanned native elite scaling in authored campaign pack');
          result.rooms++;result.mobs+=seen.length;result.elites+=seen.filter(e=>e.elite).length;result.maxRoom=Math.max(result.maxRoom,seen.length);result.minRoom=Math.min(result.minRoom,seen.length);result.roomTypes[r.type]=(result.roomTypes[r.type]||0)+1;
          for(const [world,magnet] of [[0,0],[1,1],[2,3]]){
            RUN.world=world;RUN.gear={magnet};S.lootCarry={};S.drops=[];RUN.cr=0;G.runCr=0;G.texts=[];
            const economy=RWK[world]*(1+gearV(p,'magnet')), expected=Math.floor(legacy*1.6*economy*Math.pow(1.05,floor-1)+1e-9);   // +5% credits per floor (2026-12-10)
            // Deliberately reverse defeat order in one arm. Pool total may not depend on order.
            const unexpected=mkEnemy('blobling',1);unexpected.isAdd=true;
            for(const e of (world===1?seen.slice().reverse():seen).concat(unexpected)){
              const before=G.runCr, drops=S.drops.length,texts=G.texts.length;
              runLoot(e);
              if(G.runCr===before){result.zeroPayments++;if(S.drops.length!==drops||G.texts.length!==texts)throw Error('Zero award presented as real reward');}
            }
            if(G.runCr!==expected||RUN.cr!==0||S.drops.reduce((n,o)=>n+o.v,0)!==expected)throw Error('payout '+[floor,r.id,legacy,economy,expected,G.runCr]);
            if(seed===51&&[1,6,11,15].includes(floor)&&r.type==='elite')result.branchSamples.push({floor,world,magnet,legacy,expected,actual:G.runCr});
            result.budgets++;
          }
          RUN.world=0;RUN.gear={};
        }
      }
      return result;
    }finally{Math.random=oldRandom;}
  },kind);
  assert.deepEqual(matrix.chapterBosses,['puri-siphon-body','baron','golem']);
  const shop=await page.evaluate(async()=>{
    const A=CampaignAudit(),{S}=A,out=[];
    async function tryFloor(floor){
      S.floor=floor;A.resetFloor(S.seed,false);
      const p=G.players[0],r=S.map.rooms.find(r=>r.type==='shop');
      const entry=A.shopStand(r,p).find(o=>o.it.k==='heal'),it=entry.it;
      RUN.cr=500;const costs=[], labels=[], healing=[];
      for(let i=0;i<4;i++){
        p.hp=p.maxHp/5;const h=p.hp,credits=RUN.cr;
        labels.push(A.shopPopup(it,p).duration);
        A.takeShop(entry.i,p);costs.push(credits-RUN.cr);healing.push(Math.round((p.hp-h)*1000)/1000);
        await new Promise(r=>setTimeout(r,430));
      }
      return {floor,costs,labels,healing,sold:it.sold,purchases:it.bought};
    }
    out.push(await tryFloor(1));out.push(await tryFloor(2));return out;
  });
  for(const t of shop){
    // 2026-12-10: no restocking, the med kit sells once per floor.
    assert.deepEqual(t.costs,[t.costs[0],0,0,0]);assert.ok(t.costs[0]>0);assert.equal(t.sold,true);
    assert.ok(t.healing[0]>0&&t.healing[1]===0&&t.healing[2]===0&&t.healing[3]===0);
    assert.ok(t.labels.every(s=>s.includes('限购 1 次')));
  }
  assert.deepEqual(errors,[]);assert.deepEqual(broken,[]);
  const evidence={matrix,shop,errors,broken,scope:'Native browser with authored runtime and instrumented local room/stage fixtures; not a natural victory.'};
  console.log(JSON.stringify(evidence));if(report)fs.writeFileSync(report,JSON.stringify(evidence,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
