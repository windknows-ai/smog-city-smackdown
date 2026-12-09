'use strict';
const assert=require('node:assert/strict');
const {createPilot,options}=require('../dungeon-world/hero-augment-sample');
const {createRun}=require('../dungeon-world/progression');
const tuning={echoDamage:4,echoDelay:6,guard:3,guardFrames:36,refundQ:18,arcDamage:2,arcDelay:1,slowFrames:12,refundF:16,range:100};
const unit=(name,x=10,y=10)=>({name,x,y,hp:100,room:'a'});
const wu={cls:'wukong',hp:50,room:'a'},ts={cls:'tesla',hp:50,room:'a'};
const e=unit('e'), n=unit('n',30), remote={...unit('remote'),room:'b'};
const candidates=[e,n,remote], applied=[];
let active=true, t=0, own={};
let obstructed=false;
const pilot=createPilot({tuning,active:()=>active,clock:()=>t,room:x=>x.room,foes:()=>candidates,selected:p=>own[p.cls],resolve:x=>applied.push(x),clearLine:()=>!obstructed});
const source=(by,kind)=>({by,kind});
const hit=(by,target,object,loss=10,attack={})=>pilot.contact({by,target,source:object,loss,attack});
const ws=source(wu,'wuReach'), cs=source(ts,'coil');
own.wukong={'wu-afterstrike':1,'wu-stone-thread':1,'wu-cloud-return':1,'ts-coil-bridge':1};
own.tesla={'ts-coil-bridge':1,'ts-coil-drag':1,'ts-ray-recovery':1,'wu-afterstrike':1};
assert.equal(hit(wu,e,source(wu,'wuRide')),0);
assert.equal(hit(wu,e,source(ts,'wuReach')),0);
assert.equal(hit(wu,e,ws,0),0);
assert.equal(hit(ts,e,cs,5,{dungeonAugment:true}),0);
assert.equal(hit(ts,e,cs,5,{react:true}),0,'an elemental chain is not its own native coil contact');
assert.equal(hit(wu,remote,ws),0);
assert.equal(hit(wu,e,ws),3);
assert.equal(hit(wu,n,ws),0);
assert.deepEqual(applied.map(v=>[v.type,v.amount,v.slot]),[['guard',3,undefined],['refund',18,'Q']]);
assert.equal(hit(ts,e,cs),3);
assert.equal(hit(ts,n,cs),0);
assert.deepEqual(applied.slice(2).map(v=>[v.type,v.amount,v.slot]),[['slow',12,undefined],['refund',16,'F']]);
t=1;pilot.tick();
assert.equal(applied.at(-1).target,n);
assert.equal(applied.at(-1).amount,2);
assert.equal(applied.at(-1).type,'arc');
t=6;pilot.tick();pilot.tick();
assert.equal(applied.at(-1).type,'echo');
assert.equal(applied.at(-1).target,e);
assert.equal(applied.length,6);
active=false;assert.equal(hit(wu,e,source(wu,'wuReach')),0);t=20;pilot.tick();assert.equal(applied.length,6);
active=true;t=21;assert.equal(hit(wu,e,source(wu,'wuReach')),3);e.room='b';t=27;pilot.tick();
assert.equal(applied.length,8,'queued echo must not pass between rooms');
e.room='a';t=29;assert.equal(hit(ts,e,source(ts,'coil')),3);obstructed=true;t=30;pilot.tick();obstructed=false;
assert.equal(applied.length,10,'pending arc must not cross blocked line');
assert.throws(()=>createPilot({tuning:{...tuning,echoDamage:Infinity}}),/invalid tuning/i);
const run=createRun({id:'demo',mode:'solo-roguelike',rules:{augmentations:options},players:[{id:'w',hero:'wukong',skills:{E:1}},{id:'t',hero:'tesla',skills:{E:1}}]});
const pool=Object.keys(options);
for(const [id,hero] of [['w','wukong'],['t','tesla']]){
  run.issue({id:'offer-'+id,kind:'offer',pool,seed:7,owner:id});
  const result=run.dispatch(id,{id:'open-'+id,type:'claim',rewardId:'offer-'+id});
  assert.equal(result.status,'selection-required');
  assert.equal(result.options.length,3);
  assert.ok(result.options.every(x=>options[x.id].hero===hero&&x.skill==='E'));
  const picked=result.options[0].id;
  assert.equal(run.dispatch(id,{id:'pick-'+id,type:'choose',rewardId:'offer-'+id,optionId:picked}).status,'applied');
  assert.equal(run.snapshot(id).augmentations[picked],1);
}
console.log('PASS Solo augment pilot: native-source guard, actual settled hit, per-instance limit, no recursion, same room, hero-only choices and opt-out');

if(process.argv.includes('--native'))native().catch(error=>{console.error(error);process.exitCode=1;});
async function native(){
  const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
  const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
  const root=path.resolve(__dirname,'..'),arena=require('../dungeon-world/map').make(2).rooms.find(r=>r.id==='fight-a');
  const kinds={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://127.0.0.1'), f=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
    if(!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile()){res.writeHead(404).end();return;}
    res.writeHead(200,{'Content-Type':kinds[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
  });
  await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).on('error',reject));
  let b;
  try{
    b=await pp.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
    const base='http://127.0.0.1:'+server.address().port, results={};
    const cases=[['wukong',null],['wukong','wu-afterstrike'],['wukong','wu-stone-thread'],['wukong','wu-cloud-return'],['tesla',null],['tesla','ts-coil-bridge'],['tesla','ts-coil-drag'],['tesla','ts-ray-recovery']];
    for(const [hero,chosen] of cases.filter(([h,c])=>!process.env.AUGMENT_CASE||(c||h+'-baseline').includes(process.env.AUGMENT_CASE))){
      const page=await b.newPage(),errors=[];
      try{
        page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:1260,height:760});
        await page.evaluateOnNewDocument(t=>{window.__DUNGEON_GROWTH_FIXTURE_RULES__={heroAugmentSample:t};},tuning);
        await page.goto(base+'/?soloDungeon=1&soloDungeonGrowth=1&seed=2');
        await page.waitForSelector('[data-dungeon-hero='+hero+']:enabled');await page.click('[data-dungeon-hero='+hero+']:enabled');
        const wait=(fn,...args)=>page.waitForFunction(fn,{timeout:10000},...args);
        if(chosen){
          const pool=Object.keys(options);
          assert.equal(await page.evaluate(pool=>window.__DUNGEON_GROWTH_TEST__.queue({id:'a',kind:'offer',pool,seed:7}),pool),true);
          await page.waitForSelector('[data-growth-option='+chosen+']');
          assert.equal(await page.$$eval('[data-growth-option]',xs=>xs.length),3);
          await page.click('[data-growth-option='+chosen+']');
          await wait(id=>DungeonWorld.growthSnapshot().augmentations[id]===1,chosen);
          await page.keyboard.press('Escape');
        }
        await page.evaluate(({x,y})=>{const p=G.players[0];Object.assign(p,{x,y,z:0,vx:0,vy:0,state:'idle',t:0,face:1});DungeonWorld.bound(p,[x,y]);},{x:arena.x+arena.w/2-100,y:arena.y+arena.h/2});
        await wait(()=>G.enemies.filter(x=>!x.dead&&!x.remove).length>=2);
        const before=await page.evaluate(hero=>{
          const p=G.players[0], [a,b]=G.enemies.filter(x=>!x.dead&&!x.remove);
          window.augmentFixtureTargets=[a,b];window.augmentFixtureExtras=[];G.combo=0;
          const engineHit=hitEnemy;
          hitEnemy=(target,attack,dir)=>{
            if(!attack.dungeonAugment)return engineHit(target,attack,dir);
            const entry={before:p.meter,hp:target.hp};
            const result=engineHit(target,attack,dir);
            window.augmentFixtureExtras.push({...entry,after:p.meter,loss:entry.hp-target.hp});
            return result;
          };
          Object.assign(p,{face:1,barrier:0,meter:0});p.cds.gale=160;p.cds.beam=160;
          Object.assign(a,{x:p.x+(hero==='tesla'?42:78),y:p.y,z:0,hp:150,maxHp:150,state:'hurt',stun:900,vx:0,vy:0,slowZ:0});
          Object.assign(b,{x:p.x+(hero==='tesla'?58:90),y:p.y+57,z:0,hp:150,maxHp:150,state:'hurt',stun:900,vx:0,vy:0,slowZ:0});
          return {clock:DungeonWorld.snapshot().clock,x:p.x};
        },hero);
        await page.keyboard.press('e');
        await wait(hero=>G.players[0].lastSkT>0&&window.augmentFixtureTargets[0].hp<150,hero);
        if(chosen)try{await wait(id=>window.__DUNGEON_GROWTH_TEST__.augmentationEvents().some(e=>e.id===id),chosen);}catch(e){
          console.error(chosen,await page.evaluate(()=>{
            const p=G.players[0],[a,b]=window.augmentFixtureTargets;
            return {errors:window.__DUNGEON_GROWTH_TEST__.augmentationEvents(),caster:[p.x,p.y],primary:[a.x,a.y,a.hp],adjacent:[b.x,b.y,b.hp],blockArc:DungeonWorld.blockShot(a.x,a.y,b.x,b.y),blockCaster:DungeonWorld.blockShot(p.x,p.y,b.x,b.y),room:[a._dungeonRoom,b._dungeonRoom],owned:DungeonWorld.growthSnapshot()?.augmentations};
          }),errors);throw e;
        }
        if(!chosen)await wait(clock=>DungeonWorld.snapshot().clock>=clock+12, before.clock);
        const got=await page.evaluate(()=>{
          const p=G.players[0], [a,b]=window.augmentFixtureTargets, events=window.__DUNGEON_GROWTH_TEST__.augmentationEvents();
          return {hp:a.hp,extra:b.hp,meter:p.meter,guard:p.barrier,slow:a.slowZ,cdQ:p.cds.gale,cdF:p.cds.beam,events,hits:window.augmentFixtureExtras};
        });
        const tag=chosen||hero+'-baseline';results[tag]=got;
        assert.deepEqual(errors,[]);assert.equal(got.events.length,chosen?1:0,tag);
        if(!chosen)assert.equal(got.extra,150,'adjacent target is outside native E');
        if(chosen==='wu-afterstrike'){
          assert.ok(got.hp<(results['wukong-baseline']?.hp??130.05),'native Wukong E gains one extra settled strike');
        }
        if(chosen==='wu-stone-thread')assert.equal(got.guard,tuning.guard);
        if(chosen==='wu-cloud-return')assert.ok(got.cdQ<got.cdF&&got.cdF-got.cdQ===tuning.refundQ);
        if(chosen==='ts-coil-bridge'){
          assert.ok(got.extra<150,'coil arcs to a different real enemy');
        }
        if(chosen==='ts-coil-drag')assert.ok(got.slow>0);
        if(chosen==='ts-ray-recovery')assert.ok(got.cdF<got.cdQ&&got.cdQ-got.cdF===tuning.refundF);
        if(chosen==='wu-afterstrike'||chosen==='ts-coil-bridge'){
          assert.equal(got.hits.length,1,'one real derived contact');
          assert.equal(got.hits[0].after,got.hits[0].before,'derived contact cannot grant energy');
          assert.ok(got.hits[0].loss>0);
        }else assert.equal(got.hits.length,0);
        console.log(tag,JSON.stringify(got));
      }finally{await page.close();}
    }
    const plain=await b.newPage();
    await plain.evaluateOnNewDocument(t=>{window.__DUNGEON_GROWTH_FIXTURE_RULES__={heroAugmentSample:t};},tuning);
    await plain.goto(base+'/?soloDungeonGrowth=1');
    assert.equal(await plain.evaluate(()=>!!window.__DUNGEON_GROWTH_TEST__),false,'non-Solo entry cannot activate growth or augmentations');
    console.log('PASS real native Solo E key: Wukong and Tesla baseline plus all six configured choices; no non-Solo activation');
  }finally{await b?.close();await new Promise(r=>server.close(r));}
}
