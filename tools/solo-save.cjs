'use strict';
// Solo dungeon local save: mid-combat manual save, autosave after close-tab, shop / chest / boss rewards not duplicated,
// death and campaign clear end the run, damaged / incompatible saves, two tabs, write failure, 1-5 boss mid-fight.
// Usage: node tools/solo-save.cjs [base url]   (prints PASS / FAIL with per-check details)
const pp=require('puppeteer-core');
const base=(process.argv[2]||'http://127.0.0.1:8778/').replace(/index\.html.*$/,'').replace(/\/?$/,'/');
const expose='window.SaveAudit=()=>({S,room,resetFloor,finish,shopStand,takeShop,center,enemies});\n';
const url=(hero,extra='')=>base+'index.html?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&fromInteractiveLobby=1&dungeonHero='+hero+'&seed=777'+(extra.includes('dungeonResume')?extra:extra+'&dungeonReplace=1');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const checks={},fail=[];
function check(name,ok,detail){checks[name]=ok?'ok':('FAIL '+JSON.stringify(detail));if(!ok)fail.push(name);console.error((ok?'  ok   ':'  FAIL ')+name+(ok?'':' '+JSON.stringify(detail).slice(0,600)));}
async function open(b,u){
 const page=await b.newPage();page.errs=[];
 await page.setViewport({width:1280,height:720});
 await page.setRequestInterception(true);
 page.on('request',async r=>{const x=new URL(r.url());if(x.pathname.endsWith('/dungeon-world/runtime.js')){const js=await fetch(x).then(s=>s.text());const key="document.addEventListener('DOMContentLoaded',boot,{once:true});";return r.respond({status:200,contentType:'application/javascript',body:js.replace(key,expose+key)});}return r.continue();});
 page.on('pageerror',e=>page.errs.push(e.message));page.on('dialog',d=>d.accept());
 if(u){await page.goto(u);await ready(page);}
 return page;
}
const ready=page=>page.waitForFunction(()=>window.DungeonWorld?.active?.()&&G.state==='play'&&window.SaveAudit,{timeout:40000}).then(()=>wait(300));
// in-page helpers (string so they can be re-injected after reloads)
const H=`
window.T={
 A:()=>SaveAudit(),
 go(type,i=0){const A=T.A(),S=A.S,r=S.map.rooms.filter(r=>r.type===type)[i];const [x,y]=A.center(r);const p=G.players[0];p.x=x;p.y=y;S.legal.set(p,[x,y]);return r.id;},
 killAll(){for(const e of G.enemies)if(e.hp>0&&!e.dead&&!e._puriPart){e.hp=0;kill(e,1,{by:G.players[0]});}},
 state(){const S=T.A().S,p=G.players[0];return {floor:S.floor,fighting:S.fighting,waves:S.waves.length,closed:S.closed.length,cr:RUN.cr,hp:Math.round(p.hp),maxHp:p.maxHp,meter:Math.round(p.meter),x:Math.round(p.x),y:Math.round(p.y),
  enemies:G.enemies.filter(e=>e.hp>0&&!e.dead&&!e.remove).map(e=>e.type+':'+Math.round(e.hp)+'/'+e.maxHp+(e.elite?'*':'')).sort(),
  cleared:Object.keys(S.rooms).filter(k=>S.rooms[k].clear).sort(),sk:{...RUN.sk},gear:{...(RUN.gear||{})},revive:RUN.revive|0,drops:S.drops.reduce((a,d)=>a+(d.kind==='coin'?d.v:0),0),
  sold:(S.shopItems||[]).filter(i=>i.sold).map(i=>i.k),chest:S.props.filter(o=>o.kind==='chest').map(o=>!!o.dropped),save:SoloSave.peek().summary||null};}
};`;
async function h(page){await page.evaluate(H);}
async function run(page,frames){await page.evaluate(n=>new Promise(r=>{const end=G.frame+n;const f=()=>G.frame>=end||G.state!=='play'?r():requestAnimationFrame(f);f();}),frames);}
async function fightUntil(page,pred,maxLoops=80){for(let i=0;i<maxLoops;i++){if(await page.evaluate(pred))return true;await run(page,20);}return false;}

(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 const allErrs=[];
 try{
  for(const hero of ['tesla','wukong']){
   // ---- 1. mid-combat manual save -> reload continues in the same room and wave
   let page=await open(b,url(hero));await h(page);
   check(hero+':run-start-autosaved',await page.evaluate(()=>SoloSave.peek().summary?.kind==='stage'),await page.evaluate(()=>SoloSave.peek()));
   await page.evaluate(()=>T.go('fight'));
   await fightUntil(page,()=>T.A().S.fighting&&G.enemies.some(e=>e.hp>0&&!e.dead));
   await page.evaluate(()=>{const e=G.enemies.find(e=>e.hp>0&&!e.dead);e.hp=Math.round(e.maxHp*.4);G.players[0].hp=G.players[0].maxHp*.55;RUN.cr=60;});
   // let one wave go so remaining waves < total
   await page.evaluate(()=>T.killAll());await fightUntil(page,()=>T.A().S.waves.length<(T.A().S.encounters[T.A().S.fighting]||[]).length&&G.enemies.some(e=>e.hp>0&&!e.dead));
   await page.evaluate(()=>{const e=G.enemies.find(e=>e.hp>0&&!e.dead);if(e)e.hp=Math.max(1,Math.round(e.maxHp*.3));});
   const before=await page.evaluate(()=>{G.state='pause';return T.state();});
   await wait(300);
   const panel=await page.evaluate(()=>{const p=document.querySelector('#dngSavePanel');return p&&!p.hidden?p.textContent:null;});
   check(hero+':pause-shows-save-quit',!!panel&&/保存并退出|Save & quit/.test(panel),panel);
   const nav=page.waitForNavigation({timeout:20000}).catch(()=>null);
   await page.click('#dngSaveQuit');await nav;
   check(hero+':save-quit-returns-to-hq',await page.evaluate(()=>location.search.includes('interactiveLobby=1')),await page.evaluate(()=>location.search));
   const sum=await page.evaluate(()=>SoloSave.peek().summary);
   check(hero+':save-summary-in-combat',sum?.fighting===true&&sum.kind==='manual',sum);
   await page.goto(url(hero,'&dungeonResume=1'));await ready(page);await h(page);
   const after=await page.evaluate(()=>T.state());
   const same=['floor','fighting','waves','hp','maxHp'].every(k=>after[k]===before[k])&&after.cr+after.drops===before.cr+before.drops&&(after.meter===before.meter||before.meter>=125)&&JSON.stringify(after.enemies)===JSON.stringify(before.enemies)&&after.closed>0&&Math.abs(after.x-before.x)<3;
   check(hero+':mid-combat-restore-exact',same,{before,after});
   // fight on: the room can still be cleared after the restore
   const cleared=await fightUntil(page,()=>{T.killAll();return !T.A().S.fighting;});
   check(hero+':restored-room-clears',cleared,await page.evaluate(()=>T.state()));
   await run(page,10);
   const clearSave=await page.evaluate(()=>SoloSave.peek().summary);
   check(hero+':autosave-after-clear',clearSave?.kind==='clear'&&!clearSave.fighting,clearSave);
   // ---- 2. close the tab mid-fight without saving -> resume from the last autosave
   const atClear=await page.evaluate(()=>T.state());
   await page.evaluate(()=>T.go('fight',1));await fightUntil(page,()=>T.A().S.fighting&&G.enemies.some(e=>e.hp>0));
   await page.evaluate(()=>{RUN.cr+=999;});   // un-saved change must not survive
   await page.close();
   page=await open(b,url(hero,'&dungeonResume=1'));await h(page);
   const resumed=await page.evaluate(()=>T.state());
   check(hero+':close-tab-resumes-last-autosave',!resumed.fighting&&resumed.cr+resumed.drops===atClear.cr+atClear.drops&&JSON.stringify(resumed.cleared)===JSON.stringify(atClear.cleared),{atClear,resumed});
   // ---- 3. shop purchase is saved once
   await page.evaluate(()=>{RUN.cr=900;const A=T.A(),S=A.S,r=S.map.rooms.find(r=>r.type==='shop');T.go('shop');const st=A.shopStand(r,G.players[0]);G.players[0].hp=G.players[0].maxHp*.5;const heal=st.find(o=>o.it.k==='heal');A.takeShop(heal.i,G.players[0]);});
   await run(page,5);
   const shop1=await page.evaluate(()=>T.state());
   await page.reload();await ready(page);await h(page);
   const shop2=await page.evaluate(()=>T.state());
   check(hero+':shop-purchase-kept-once',shop2.cr+shop2.drops===shop1.cr+shop1.drops&&shop2.sold.includes('heal')&&shop2.sold.length===shop1.sold.length&&shop1.save?.kind==='shop',{shop1,shop2});
   // ---- 4. chest: opened once, loot on the floor once, cannot be reopened
   await page.evaluate(()=>{const A=T.A(),S=A.S;if(!S.map.rooms.some(r=>r.type==='chest'))for(let f=S.floor+1;f<=15;f++){S.floor=f;A.resetFloor(S.seed,true);if(S.map.rooms.some(r=>r.type==='chest'))break;}});
   await run(page,40);
   await page.evaluate(()=>{T.go('chest');const S=T.A().S,o=S.props.find(o=>o.kind==='chest');o.openF=S.clock;});
   await run(page,40);
   const ch1=await page.evaluate(()=>T.state());
   await page.reload();await ready(page);await h(page);
   const ch2=await page.evaluate(()=>T.state());
   const canReopen=await page.evaluate(()=>{const S=T.A().S,o=S.props.find(o=>o.kind==='chest');return o.openF==null||!o.dropped;});
   check(hero+':chest-not-duplicated',ch1.save?.kind==='chest'&&ch2.chest.every(Boolean)&&!canReopen&&ch2.cr+ch2.drops===ch1.cr+ch1.drops&&JSON.stringify(ch2.sk)===JSON.stringify(ch1.sk),{ch1,ch2,canReopen});
   allErrs.push(...page.errs.map(e=>hero+': '+e));await page.close();
  }

  // ---- 5. boss reward and 1-5 siphon boss mid-fight (wukong, floor 5)
  {let page=await open(b,url('brucelee'));await h(page);
   await page.evaluate(()=>{const A=T.A(),S=A.S;S.floor=5;A.resetFloor(S.seed,true);});await run(page,40);
   await page.evaluate(()=>T.go('boss'));await fightUntil(page,()=>!!T.A().S.puri);
   await page.evaluate(()=>{const b=T.A().S.puri;b.body.hp=Math.round(b.body.maxHp*.45);b.left.hp=0;kill(b.left,1,{by:G.players[0]});});
   await run(page,30);
   const pb=await page.evaluate(()=>{const b=T.A().S.puri;return {hp:b.body.hp,left:!!(b.left.dead||b.left.remove),right:b.right.hp,p2:!!b.camp?.p2};});
   await page.evaluate(()=>DungeonWorld.saveNow());
   await page.reload();await ready(page);await h(page);
   const pa=await page.evaluate(()=>{const b=T.A().S.puri;return b?{hp:b.body.hp,left:!!(b.left.dead||b.left.remove),right:b.right.hp,p2:!!b.camp?.p2,fighting:T.A().S.fighting}:null;});
   check('boss15:mid-fight-restore',pa&&pa.hp===pb.hp&&pa.left===pb.left&&pa.right===pb.right&&pa.p2===pb.p2,{pb,pa});
   await page.evaluate(()=>{const b=T.A().S.puri;b.body.hp=0;kill(b.body,1,{by:G.players[0]});});
   await fightUntil(page,()=>T.A().S.rooms.boss.clear);await run(page,10);
   const br1=await page.evaluate(()=>T.state());
   await page.reload();await ready(page);await h(page);
   const br2=await page.evaluate(()=>({...T.state(),puri:!!T.A().S.puri,bossClear:T.A().S.rooms.boss.clear,ult:RUN.ult}));
   check('boss15:reward-not-duplicated',br1.save?.kind==='clear'&&br2.bossClear&&!br2.puri&&br2.cr+br2.drops===br1.cr+br1.drops&&br2.ult===true,{br1,br2});
   // ---- 6. death ends the run
   await page.evaluate(()=>{RUN.revive=0;const p=G.players[0];hurtPlayer(p,99999,1,true);});
   await page.waitForFunction(()=>G.state==='over'||document.querySelector('.dng-overlay[data-campaign-settlement=failed]'),{timeout:20000}).catch(()=>{});
   await wait(300);
   check('death-removes-save',await page.evaluate(()=>SoloSave.peek().status==='none'),await page.evaluate(()=>SoloSave.peek()));
   await page.goto(url('brucelee','&dungeonResume=1'));await page.waitForSelector('.dngSaveChoices',{timeout:30000});
   check('death-cannot-continue',await page.evaluate(()=>!/继续上次|Continue last/.test(document.querySelector('.dngSaveChoices').textContent)),null);
   allErrs.push(...page.errs);await page.close();}

  // ---- 7. campaign clear ends the run
  {let page=await open(b,url('tesla'));await h(page);
   await page.evaluate(()=>{const A=T.A(),S=A.S;S.floor=15;A.resetFloor(S.seed,true);});await run(page,40);
   await page.evaluate(()=>{const A=T.A(),S=A.S;for(const k in S.rooms)S.rooms[k].clear=true;A.finish();});await wait(400);
   check('campaign-clear-removes-save',await page.evaluate(()=>SoloSave.peek().status==='none'),await page.evaluate(()=>SoloSave.peek()));
   allErrs.push(...page.errs);await page.close();}

  // ---- 8. damaged / incompatible saves, backup slot, long-term data untouched
  {let page=await open(b,url('tesla'));await h(page);
   await page.evaluate(()=>{localStorage.setItem('ssm_meta',JSON.stringify({seeds:321}));localStorage.setItem('ssm_set',JSON.stringify({vol:5,shake:true,nums:true}));RUN.cr=11;DungeonWorld.saveNow();RUN.cr=22;DungeonWorld.saveNow();});
   // damaged localStorage copy -> the crash-safe IndexedDB copy is used
   await page.evaluate(()=>{const r=JSON.parse(localStorage.getItem(SoloSave.KEY));r.data.run.cr=999999;localStorage.setItem(SoloSave.KEY,JSON.stringify(r));});
   const mi=await page.evaluate(()=>SoloSave.read());
   check('damaged-local-copy-uses-idb-copy',mi.status==='ok'&&!mi.fromBackup&&mi.save.run.cr===22,mi);
   // both copies of the main record damaged -> previous good save of the same run (backup) is used
   await page.evaluate(async bad=>{const idbPut=(m,p)=>new Promise(res=>{const rq=indexedDB.open('smog-solo-save',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('slot');rq.onsuccess=()=>{const tx=rq.result.transaction('slot','readwrite'),st=tx.objectStore('slot');m==null?st.delete('main'):st.put(m,'main');p===undefined?0:p==null?st.delete('prev'):st.put(p,'prev');tx.oncomplete=()=>{rq.result.close();res();};};});await idbPut(bad);},'{"fmt":"smog-solo-save","v":1,"compat":"campaign-1","sum":"0","data":{}}');
   await page.goto(base+'index.html');await page.waitForFunction(()=>window.SoloSave);await page.evaluate(()=>SoloSave.ready);
   const bk=await page.evaluate(()=>SoloSave.read());
   check('damaged-main-falls-back-to-backup',bk.status==='ok'&&bk.fromBackup&&bk.save.run.cr===11,bk);
   await page.evaluate(async bad=>{const idbPut=(m,p)=>new Promise(res=>{const rq=indexedDB.open('smog-solo-save',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('slot');rq.onsuccess=()=>{const tx=rq.result.transaction('slot','readwrite'),st=tx.objectStore('slot');m==null?st.delete('main'):st.put(m,'main');p===undefined?0:p==null?st.delete('prev'):st.put(p,'prev');tx.oncomplete=()=>{rq.result.close();res();};};});localStorage.setItem(SoloSave.KEY,bad);localStorage.removeItem(SoloSave.KEY+'_prev');await idbPut(bad,null);},'{"fmt":"smog-solo-save","v":1,"compat":"campaign-1","sum":"0","data":{}}');
   await page.goto(url('tesla','&dungeonResume=1'));await page.waitForSelector('.dngSaveChoices',{timeout:30000});
   const cor=await page.evaluate(()=>document.querySelector('.dng-overlay h2').textContent);
   check('damaged-save-explained',/损坏|damaged/.test(cor),cor);
   await page.evaluate(async()=>{const idbPut=(m,p)=>new Promise(res=>{const rq=indexedDB.open('smog-solo-save',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('slot');rq.onsuccess=()=>{const tx=rq.result.transaction('slot','readwrite'),st=tx.objectStore('slot');m==null?st.delete('main'):st.put(m,'main');p===undefined?0:p==null?st.delete('prev'):st.put(p,'prev');tx.oncomplete=()=>{rq.result.close();res();};};});const bad=JSON.stringify({fmt:'smog-solo-save',v:99,compat:'x',sum:'0',data:{}});localStorage.setItem(SoloSave.KEY,bad);await idbPut(bad,null);});
   await page.goto(url('tesla','&dungeonResume=1'));await page.waitForSelector('.dngSaveChoices',{timeout:30000});
   const inc=await page.evaluate(()=>document.querySelector('.dng-overlay h2').textContent);
   check('incompatible-save-explained',/不兼容|another version/.test(inc),inc);
   check('long-term-data-untouched',await page.evaluate(()=>JSON.parse(localStorage.getItem('ssm_meta')).seeds===321&&!!localStorage.getItem('ssm_set')),null);
   allErrs.push(...page.errs);await page.close();}

  // ---- 9. two tabs: the older tab can never overwrite the newer save
  {const A=await open(b,url('tesla'));await h(A);
   await A.evaluate(()=>{RUN.cr=40;DungeonWorld.saveNow();});
   const B=await open(b,url('tesla','&dungeonResume=1'));await h(B);
   await B.evaluate(()=>{RUN.cr=77;DungeonWorld.saveNow();});
   await A.bringToFront();const ra=await A.evaluate(()=>{RUN.cr=5;return DungeonWorld.saveNow();});
   const st=await B.evaluate(()=>SoloSave.read().save.run.cr);
   const lostA=await A.evaluate(()=>DungeonWorld.saveStatus().lost);
   check('old-tab-cannot-overwrite',ra.status==='conflict'&&st===77&&lostA,{ra,st,lostA});
   allErrs.push(...A.errs,...B.errs);await A.close();await B.close();}

  // ---- 10. write failure keeps the previous save and tells the player
  {let page=await open(b,url('wukong'));await h(page);
   await page.evaluate(()=>{RUN.cr=31;DungeonWorld.saveNow();});
   const r=await page.evaluate(()=>{const orig=Storage.prototype.setItem;Storage.prototype.setItem=function(){const e=new Error('full');e.name='QuotaExceededError';throw e;};RUN.cr=32;const r=DungeonWorld.saveNow();Storage.prototype.setItem=orig;return {r,kept:SoloSave.read().save.run.cr,msg:T.A().S.msg,status:DungeonWorld.saveStatus()};});
   check('write-failure-keeps-previous',r.r.status==='failed'&&r.kept===31&&/保存失败|Save failed/.test(r.msg),r);
   allErrs.push(...page.errs);await page.close();}
 }finally{await b.close();}
 const errs=allErrs.filter(e=>!/favicon/i.test(e));
 console.log(JSON.stringify(checks,null,1));console.log('errors',errs.slice(0,10));
 console.log(fail.length||errs.length?'FAIL '+fail.join(', '):'PASS solo local save: mid-combat, autosave, shop/chest/boss, death/clear, damaged, tabs, write failure');
 process.exitCode=fail.length||errs.length?1:0;
})();
