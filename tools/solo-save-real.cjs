'use strict';
// End-to-end, normal entry, real keyboard, real browser restarts, normal speed, recorded.
//  A) Tesla: HQ -> portal -> roster -> dungeon, fight into wave 2, Esc -> "Save & quit" -> HQ, close the browser completely,
//     start it again on the same profile, HQ -> portal -> "Continue last Solo" -> same room/wave, keep fighting.
//  B) Wukong: start a run, clear a room (autosave), walk into the next fight, then kill the browser process (crash,
//     no save) -> restart -> continue from the autosave.
// Usage: node tools/solo-save-real.cjs <base url> <out dir>   -> out/solo-save-real.mp4 + screenshots + PASS/FAIL
const pp=require('puppeteer-core'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const base=(process.argv[2]||'http://127.0.0.1:8778/').replace(/index\.html.*$/,'').replace(/\/?$/,'/');
const out=path.resolve(process.argv[3]||'shots/solo-save-real');fs.mkdirSync(out,{recursive:true});
const FF=process.env.FFMPEG||'ffmpeg',CHROME=process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const expose='window.BotView=()=>({S,center});\n';   // read-only view for the bot's path finding; all input is real keyboard
const results={},segs=[],pageErrors=[];let segN=0;const manualOnly=process.env.SOLO_REAL_CASE==='A';
function check(n,ok,d){results[n]=ok?'ok':'FAIL '+JSON.stringify(d).slice(0,500);console.error((ok?'  ok   ':'  FAIL ')+n+(ok?'':' '+JSON.stringify(d).slice(0,500)));}
async function launch(profile){
 const b=await pp.launch({headless:true,executablePath:CHROME,userDataDir:profile,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--autoplay-policy=no-user-gesture-required']});
 const page=(await b.pages())[0]||await b.newPage();page.errs=[];
 await page.setViewport({width:1280,height:720});
 await page.setRequestInterception(true);
 page.on('request',async r=>{const x=new URL(r.url());if(x.pathname.endsWith('/dungeon-world/runtime.js')){const js=await fetch(x).then(s=>s.text());const key="document.addEventListener('DOMContentLoaded',boot,{once:true});";return r.respond({status:200,contentType:'application/javascript',body:js.replace(key,expose+key)});}return r.continue();});
 page.on('pageerror',e=>{page.errs.push(e.message);pageErrors.push(e.message);});
 const file=path.join(out,'seg'+(++segN)+'.webm');segs.push(file);
 const rec=await page.screencast({path:file,ffmpegPath:FF});
 return {b,page,rec};
}
async function caption(page,text,ms=1800){
 await page.evaluate(t=>{let c=document.getElementById('rec-caption');if(!c){c=document.createElement('div');c.id='rec-caption';c.style.cssText='position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:2147483647;padding:8px 18px;border-radius:10px;background:rgba(0,0,0,.72);color:#fbe7b5;font:700 18px "Microsoft YaHei",sans-serif;pointer-events:none';document.documentElement.append(c);}c.textContent=t;c.hidden=!t;},text);
 if(ms)await sleep(ms);
}
async function toHq(page,go=true){
 if(go)await page.goto(base+'index.html');
 await page.waitForFunction(()=>typeof G!=='undefined'&&['splash','title'].includes(G.state),{timeout:30000});
 if(await page.evaluate(()=>G.state==='splash'))await page.keyboard.press('Enter');
 await page.waitForSelector('#interactive-hero-lobby:not([hidden])',{timeout:30000});await sleep(900);
}
async function openPortal(page){
 await page.click('#lobby-shortcut-toggle');await sleep(250);
 await page.click('[data-lobby-route=solo]');await page.waitForSelector('#lobby-actions[data-kind=solo]:not([hidden])');await sleep(500);
}
async function startNew(page,hero){
 await openPortal(page);await page.click('#lobby-actions button[data-lobby-connected]');await sleep(700);
 if(await page.$('#lobby-actions[data-kind=solo-replace]:not([hidden])')){await page.click('[data-lobby-replace]');await sleep(700);}
 await page.waitForSelector('#smog-roster .roster-card[data-hero="'+hero+'"]',{timeout:15000});
 await page.click('#smog-roster .roster-card[data-hero="'+hero+'"]');await sleep(600);
 const nav=page.waitForNavigation({timeout:30000});await page.keyboard.press('Enter');await sleep(400);
 if(await page.evaluate(()=>G.state!=='play'||!location.search.includes('soloDungeon'))&&!(await Promise.race([nav.then(()=>1),sleep(2500).then(()=>0)])))await page.evaluate(()=>menuPress('start'));
 await nav.catch(()=>{});await waitPlay(page);
}
const waitPlay=page=>page.waitForFunction(()=>window.DungeonWorld?.active?.()&&G.state==='play'&&window.BotView,{timeout:40000}).then(()=>sleep(500));
// ---- keyboard bot ----
const held=new Set();
async function hold(page,keys){for(const k of [...held])if(!keys.includes(k)){await page.keyboard.up(k);held.delete(k);}for(const k of keys)if(!held.has(k)){await page.keyboard.down(k);held.add(k);}}
async function view(page){return page.evaluate(()=>{const {S,center}=BotView(),p=G.players[0];
 const rooms=S.map.rooms.map(r=>({id:r.id,type:r.type,c:center(r),clear:S.rooms[r.id].clear,x:r.x,y:r.y,w:r.w,h:r.h}));
 const cor=S.map.corridors.map(c=>({a:c.a,b:c.b,r:c.rects[0]}));
 const foes=G.enemies.filter(e=>e.hp>0&&!e.dead&&!e.remove).map(e=>({x:e.x,y:e.y}));
 return {p:{x:p.x,y:p.y,hp:p.hp},cur:S.current,fighting:S.fighting,waves:S.waves.length,total:S.fighting?(S.encounters[S.fighting]||[]).length:0,rooms,cor,foes,state:G.state,clear:Object.keys(S.rooms).filter(k=>S.rooms[k].clear)};});}
function route(v,goal){
 const start=v.cur in Object.fromEntries(v.rooms.map(r=>[r.id,1]))?v.cur:null;if(!start)return null;
 const prev={[start]:null},q=[start];
 while(q.length){const a=q.shift();if(a===goal)break;for(const c of v.cor){const n=c.a===a?c.b:c.b===a?c.a:null;if(n&&!(n in prev)){prev[n]={from:a,c};q.push(n);}}}
 if(!(goal in prev))return null;const steps=[];let n=goal;while(prev[n]){steps.unshift({to:n,...prev[n]});n=prev[n].from;}
 const pts=[];const R=Object.fromEntries(v.rooms.map(r=>[r.id,r]));
 for(const s of steps){const r=s.c.r,A=R[s.from].c,B=R[s.to].c,hz=r.w>r.h;
  if(hz){const y=r.y+r.h/2,[x1,x2]=A[0]<B[0]?[r.x-30,r.x+r.w+30]:[r.x+r.w+30,r.x-30];pts.push([A[0],y],[x1,y],[x2,y]);}
  else{const x=r.x+r.w/2,[y1,y2]=A[1]<B[1]?[r.y-30,r.y+r.h+30]:[r.y+r.h+30,r.y-30];pts.push([x,A[1]],[x,y1],[x,y2]);}
  pts.push(B);}
 return pts;
}
async function walkTo(page,goal,ms=40000){
 const t0=Date.now();let pts=null,last=null,stuck=0;
 while(Date.now()-t0<ms){
  const v=await view(page);if(v.state!=='play'){await hold(page,[]);await sleep(150);continue;}
  if(v.fighting)return v;
  if(v.cur===goal&&!pts?.length){await hold(page,[]);return v;}
  if(!pts)pts=route(v,goal)||[];
  while(pts.length&&Math.hypot(pts[0][0]-v.p.x,pts[0][1]-v.p.y)<22)pts.shift();
  if(!pts.length){if(v.cur===goal){await hold(page,[]);return v;}pts=route(v,goal)||[];if(!pts.length){await hold(page,[]);return v;}}
  const [tx,ty]=pts[0],dx=tx-v.p.x,dy=ty-v.p.y,keys=[];
  if(Math.abs(dx)>8)keys.push(dx>0?'KeyD':'KeyA');if(Math.abs(dy)>8)keys.push(dy>0?'KeyS':'KeyW');
  if(last&&Math.hypot(last.x-v.p.x,last.y-v.p.y)<1.5){if(++stuck>6){keys.push(Math.random()<.5?'KeyW':'KeyS');stuck=0;}}else stuck=0;
  last=v.p;await hold(page,keys);await sleep(90);
 }
 await hold(page,[]);return view(page);
}
async function fight(page,{until,ms=60000}){
 const t0=Date.now();let n=0;
 while(Date.now()-t0<ms){
  const v=await view(page);if(until(v))break;
  if(v.state!=='play'||!v.foes.length){await hold(page,[]);await sleep(150);continue;}
  const f=v.foes.reduce((a,e)=>Math.hypot(e.x-v.p.x,e.y-v.p.y)<Math.hypot(a.x-v.p.x,a.y-v.p.y)?e:a);
  const dx=f.x-v.p.x,dy=f.y-v.p.y,keys=[];
  if(Math.abs(dx)>62)keys.push(dx>0?'KeyD':'KeyA');else if(Math.abs(dx)<30)keys.push(dx>0?'KeyA':'KeyD');
  if(Math.abs(dy)>16)keys.push(dy>0?'KeyS':'KeyW');
  await hold(page,keys);
  if(Math.abs(dx)<120&&Math.abs(dy)<40){if(Math.abs(dx)<=62&&!keys.some(k=>k==='KeyA'||k==='KeyD')){await page.keyboard.down(dx>0?'KeyD':'KeyA');await sleep(30);await page.keyboard.up(dx>0?'KeyD':'KeyA');}
   const k=++n%9===0?['KeyQ','KeyE','KeyR','KeyF'][(n/9|0)%4]:n%4===0?'KeyK':'KeyJ';await page.keyboard.press(k);}
  await sleep(110);
 }
 await hold(page,[]);
}
const nextFight=v=>v.rooms.find(r=>(r.type==='fight'||r.type==='elite')&&!r.clear&&r.id!==v.cur)?.id;
async function state(page){return page.evaluate(()=>{const {S}=BotView(),p=G.players[0];return {floor:S.floor,fighting:S.fighting,waves:S.waves.length,hp:Math.round(p.hp),cr:RUN.cr,clear:Object.keys(S.rooms).filter(k=>S.rooms[k].clear).sort(),enemies:G.enemies.filter(e=>e.hp>0&&!e.dead&&!e.remove).length,save:SoloSave.peek().summary};});}

(async()=>{
 const stamp=Date.now().toString(36);
 // ---------- A: Tesla, manual save mid-combat, full browser close ----------
 const profA=path.join(out,'profile-a-'+stamp);
 let {b,page,rec}=await launch(profA);
 await caption(page,'① 从总部正常进入单人地下城（特斯拉）',0);
 await toHq(page);await sleep(600);await startNew(page,'tesla');
 await caption(page,'① 第 1 个战斗房：打到第 2 波',0);
 let v=await view(page);await walkTo(page,nextFight(v));
 await fight(page,{until:v=>v.fighting&&v.foes.length>0&&(v.total<2||v.total-v.waves>=2),ms:90000});
 await fight(page,{until:v=>!v.fighting||v.foes.length<=1,ms:1500});
 const beforeA=await state(page);
 check('A:in-wave-2-before-save',!!beforeA.fighting&&beforeA.enemies>0,beforeA);
 await caption(page,'① 按 Esc 暂停 → 保存并退出',600);
 await page.keyboard.press('Escape');await sleep(900);
 await page.screenshot({path:path.join(out,'A1-pause-save.png')});
 const nav=page.waitForNavigation({timeout:20000});await page.click('#dngSaveQuit');await nav;
 await toHq(page,false);await caption(page,'① 已保存并回到总部，接下来完全关闭浏览器',1800);
 const savedA=await page.evaluate(()=>SoloSave.peek().summary);
 check('A:manual-save-in-combat',savedA?.kind==='manual'&&savedA.fighting,savedA);
 await rec.stop();await b.close();
 ({b,page,rec}=await launch(profA));
 await caption(page,'② 重新启动浏览器 → 打开游戏 → 净化传送门',0);
 await toHq(page);await openPortal(page);await sleep(900);
 const portal=await page.evaluate(()=>({btn:document.querySelector('[data-lobby-continue]')?.disabled===false,note:document.querySelector('[data-lobby-continue-note]')?.textContent}));
 await page.screenshot({path:path.join(out,'A2-portal-continue.png')});
 check('A:portal-shows-continue-with-target',portal.btn&&/战斗中|in combat/.test(portal.note||''),portal);
 await caption(page,'② 继续上次 Solo',900);
 await page.click('[data-lobby-continue]');
 await page.waitForNavigation({timeout:30000});await waitPlay(page);
 const afterA=await state(page);
 await page.screenshot({path:path.join(out,'A3-resumed.png')});
 check('A:resumed-same-room-and-wave',afterA.fighting===beforeA.fighting&&afterA.waves===beforeA.waves&&afterA.enemies>0,{beforeA,savedA,afterA});
 await caption(page,'② 接着打',0);
 await fight(page,{until:v=>!v.fighting,ms:60000});
 const doneA=await state(page);
 check('A:room-cleared-after-resume',!doneA.fighting&&doneA.clear.includes(beforeA.fighting),doneA);
 await caption(page,'',0);await sleep(1500);
 await rec.stop();await b.close();

 // ---------- B: Wukong, autosave after a clear, browser crash mid-fight ----------
 const profB=path.join(out,'profile-b-'+stamp);
 if(!manualOnly){
 ({b,page,rec}=await launch(profB));
 await caption(page,'③ 孙悟空：清掉一个房间（自动保存）',0);
 await toHq(page);await startNew(page,'wukong');
 v=await view(page);await walkTo(page,nextFight(v));
 await fight(page,{until:v=>!v.fighting&&v.clear.length>0,ms:120000});await sleep(1200);
 const autoB=await state(page);
 check('B:autosave-after-clear',autoB.save?.kind==='clear',autoB);
 await caption(page,'③ 进入下一个房间开打，然后浏览器直接崩溃（不保存）',0);
 v=await view(page);await walkTo(page,nextFight(v));await fight(page,{until:()=>false,ms:3000});
 await rec.stop();b.process().kill('SIGKILL');await sleep(1500);
 ({b,page,rec}=await launch(profB));
 await caption(page,'④ 重启浏览器 → 继续上次 Solo（回到最近一次自动保存）',0);
 await toHq(page);await openPortal(page);await sleep(900);
 const noteB=await page.evaluate(()=>document.querySelector('[data-lobby-continue-note]')?.textContent);
 await page.screenshot({path:path.join(out,'B1-portal-after-crash.png')});
 await page.click('[data-lobby-continue]');await page.waitForNavigation({timeout:30000});await waitPlay(page);
 const afterB=await state(page);
 check('B:crash-resumes-last-autosave',!afterB.fighting&&JSON.stringify(afterB.clear)===JSON.stringify(autoB.clear)&&/清房|room cleared|自动保存/.test(noteB||'x'),{autoB,afterB,noteB});
 await caption(page,'④ 接着打',0);v=await view(page);await walkTo(page,nextFight(v));await fight(page,{until:()=>false,ms:6000});
 await page.screenshot({path:path.join(out,'B2-fighting-on.png')});
 await caption(page,'',0);await sleep(800);
 await rec.stop();await b.close();
 }
 const errs=[...pageErrors];
 // ---------- video ----------
 const list=path.join(out,'segs.txt');fs.writeFileSync(list,segs.map(f=>"file '"+f.replace(/\\/g,'/')+"'").join('\n'));
 const mp4=path.join(out,'solo-save-real.mp4');
 try{execFileSync(FF,['-y','-loglevel','error','-f','concat','-safe','0','-i',list,'-c:v','libx264','-pix_fmt','yuv420p','-r','30',mp4]);}catch(e){console.error('ffmpeg concat failed',e.message);}
 for(const dir of [profA,...(manualOnly?[]:[profB])]){
   const rel=path.relative(out,path.resolve(dir));
   if(!/^profile-[ab]-[\w-]+$/.test(rel))throw Error('unexpected temporary profile path');
   fs.rmSync(dir,{recursive:true,force:true});
 }
 const bad=Object.entries(results).filter(([,v])=>v!=='ok');
 console.log(JSON.stringify(results,null,1),'errors',errs.slice(0,5));
 console.log(bad.length||errs.length?'FAIL '+bad.map(x=>x[0]).join(', '):'PASS real entry: save & quit, full browser restart, crash -> autosave, continue and fight on · '+mp4);
 process.exitCode=bad.length||errs.length?1:0;
})().catch(e=>{console.error(e);process.exit(1);});
