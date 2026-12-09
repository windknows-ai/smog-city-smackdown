'use strict';
const assert=require('node:assert/strict');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const base=process.argv[2]||'http://127.0.0.1:54390',out=process.argv[3];
(async()=>{const browser=await pp.launch({headless:true,executablePath:process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const page=await browser.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.setViewport({width:1360,height:800});
 await page.evaluateOnNewDocument(()=>localStorage.setItem('ssm_lang','en'));
 await page.goto(base+'/?soloDungeon=1&seed=2');
 await page.click('[data-dungeon-hero=wukong]:enabled');
 await page.keyboard.press('c');
 assert.equal(await page.$('#dngCharacterSheet [data-growth]'),null,'legacy C must not show placeholder slots');
 await page.keyboard.press('Escape');
 await page.evaluate(()=>{
  window.testCommands=[];
  window.testGrowth={deferred:[],id:'p1',points:2,relics:{normal:Array.from({length:6},(_,i)=>({id:'r'+i,name:'普通遗物 '+i,effect:'效果 '+i,tier:i===0?'rare':'common'})),boss:[{id:'b0',name:'源头Boss遗物',source:'净化中枢'},{id:'b1',name:'Boss遗物 2'},{id:'b2',name:'Boss遗物 3'}]},stats:{lightDamage:{label:'普攻伤害',base:8,gear:2,skill:1,buff:3,final:14}},buffs:[{stat:'lightDamage',name:'短时增益',source:'测试钢瓶',remaining:90,value:3}],augmentations:{},pending:[{rewardId:'pick1',kind:'offer',options:[{id:'arc',name:'测试弧光',skill:'Q',effect:'弧光特效',tier:'rare',prerequisites:'技能已解锁'},{id:'wave',name:'测试波纹',skill:'E',effect:'次级波纹',tier:'common'},{id:'charge',name:'测试聚合',skill:'I',effect:'回收余波',tier:'legendary'}]},{rewardId:'pick2',kind:'replace',relic:{id:'next',kind:'normal',name:'测试新遗物',effect:'新效果',tier:'epic'}},{rewardId:'pick3',kind:'replace',relic:{id:'boss-next',kind:'boss',name:'测试新Boss遗物',source:'第一层首领'}}]};
  const level={Q:1,E:2,R:2,F:2,I:1};
  const adapter={
   snapshot:()=>structuredClone(testGrowth),
   preview:slot=>slot==='I'?{level:1,max:1,cost:null,current:{damage:43,cooldownSeconds:33,energy:100},next:null}:{level:level[slot],max:3,cost:1,current:{damage:17,cooldownSeconds:22,energy:24,controlSeconds:1.25},next:{damage:28,cooldownSeconds:20,energy:24,controlSeconds:1.5}},
   dispatch:async cmd=>{
    testCommands.push(cmd);
    if(cmd.type==='upgrade'){testGrowth.points--;level[cmd.skill]++;}
    else if(cmd.type==='choose'){testGrowth.augmentations[cmd.optionId]=1;testGrowth.pending=testGrowth.pending.filter(x=>x.rewardId!==cmd.rewardId);}
    else if(cmd.type==='replace'){const pending=testGrowth.pending.find(x=>x.rewardId===cmd.rewardId);testGrowth.relics[pending.relic.kind][cmd.slot]=pending.relic;testGrowth.pending=testGrowth.pending.filter(x=>x.rewardId!==cmd.rewardId);}
    else if(cmd.type==='cancel'){testGrowth.deferred.push(testGrowth.pending.find(x=>x.rewardId===cmd.rewardId));testGrowth.pending=testGrowth.pending.filter(x=>x.rewardId!==cmd.rewardId);return {status:'cancelled'};}
    else if(cmd.type==='claim'){testGrowth.pending.push(testGrowth.deferred.find(x=>x.rewardId===cmd.rewardId));testGrowth.deferred=testGrowth.deferred.filter(x=>x.rewardId!==cmd.rewardId);return {status:'replacement-required'};}
    else if(cmd.type==='decline'){testGrowth.pending=testGrowth.pending.filter(x=>x.rewardId!==cmd.rewardId);return {status:'declined'};}
    return {status:'applied'};
   }};
  SoloCharacterPanel.mount(document.querySelector('#dngControls'),adapter);
 });
 assert.equal(await page.$$eval('#dngCharacter',a=>a.length),1,'mount is idempotent');
 await page.keyboard.press('c');await page.waitForSelector('[data-growth=inventory]',{timeout:1500});
 assert.equal(await page.$$eval('[data-slot-kind=normal]',a=>a.length),6);
 assert.equal(await page.$$eval('[data-slot-kind=boss]',a=>a.length),3);
 const read=sel=>page.$eval(sel,x=>x.innerText);
 assert.match(await read('[data-growth=stats]'),/普攻伤害/);
 assert.match(await read('[data-growth=stats]'),/14/);
 assert.match(await read('[data-growth=inventory]'),/净化中枢/);
 assert.match(await read('[data-growth=buffs]'),/测试钢瓶/);
 assert.equal(await page.$$eval('[data-growth-offer=pick1] [data-growth-option]',a=>a.length),3);
 assert.match(await read('[data-growth-option=arc]'),/选择/);
 assert.match(await read('[data-growth-offer=pick1]'),/技能已解锁/);
 assert.equal(await page.$$eval('[data-growth-replace=pick2] [data-growth-replace-slot]',a=>a.length),6);
 assert.equal(await page.$$eval('[data-growth-replace=pick3] [data-growth-replace-slot]',a=>a.length),3);
 const frame=await page.evaluate(()=>G.frame);
 await page.click('[data-open-skill=gale]');
 assert.match(await read('[data-growth-skill=Q]'),/17[\s\S]*28/);
 assert.match(await read('[data-growth-skill=Q]'),/1\.25[\s\S]*1\.5/);
 await page.click('[data-growth-upgrade=Q]');
 await page.waitForFunction(()=>document.querySelector('[data-growth-points]')?.dataset.growthPoints==='1');
 assert.equal(await page.$eval('[data-skill=gale]',x=>x.open),true);
 assert.equal(await page.$eval('[data-growth-upgrade=I]',x=>x.disabled),true);
 assert.equal(await page.evaluate(()=>G.frame),frame,'solo paused during all authoritative UI actions');
 await page.click('[data-growth-option=arc]');
 await page.waitForSelector('[data-growth-offer=pick1]',{hidden:true});
 await page.click('[data-growth-replace=pick2] [data-growth-replace-slot="0"]');
 await page.waitForSelector('[data-growth-confirm-replace=pick2]');
 assert.equal((await page.evaluate(()=>testCommands)).length,2,'selecting a slot must not replace yet');
 await page.click('[data-growth-confirm-replace=pick2]');
 await page.waitForSelector('[data-growth-replace=pick2]',{hidden:true});
 await page.click('[data-growth-cancel=pick3]');
 await page.waitForSelector('[data-growth-replace=pick3]',{hidden:true});
 await page.click('[data-growth-resume=pick3]');
 await page.waitForSelector('[data-growth-replace=pick3]');
 await page.click('[data-growth-decline=pick3]');
 await page.waitForSelector('[data-growth-replace=pick3]',{hidden:true});
 const commands=await page.evaluate(()=>testCommands);
 assert.deepEqual(commands.map(({id,...request})=>request),[
  {type:'upgrade',skill:'Q'},{type:'choose',rewardId:'pick1',optionId:'arc'},
  {type:'replace',rewardId:'pick2',slot:0,expectedRelicId:'r0'},
  {type:'cancel',rewardId:'pick3'},{type:'claim',rewardId:'pick3'},{type:'decline',rewardId:'pick3'}]);
 assert.equal(new Set(commands.map(c=>c.id)).size,6);
 assert.equal(await page.evaluate(()=>testGrowth.relics.boss[0].id),'b0');
 assert.equal(await page.evaluate(()=>localStorage.getItem('ssm_lang')),'en');
 await page.setViewport({width:390,height:844});
 assert.ok(await page.$eval('#dngCharacterSheet',x=>x.getBoundingClientRect().width<=innerWidth&&x.querySelector('.overview-body').scrollWidth<=x.querySelector('.overview-body').clientWidth+1));
 if(out)await page.screenshot({path:out+'/overview-growth-narrow.png'});
 await page.setViewport({width:1360,height:800});
 if(out)await page.screenshot({path:out+'/overview-growth.png'});
 await page.keyboard.press('Escape');
 await page.waitForFunction(n=>G.frame>n,{},frame);
 assert.deepEqual(errors,[]);
 console.log('PASS growth C with authority adapter fixture: 6+3 distinct slots, owner offer selection, exact stat labels, current/next skill values, explicit replace/cancel, solo pause and legacy isolation (not gameplay reward or multiplayer proof).');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
