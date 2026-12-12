/* Optional hero-base world. Reuses native title/selection destinations, never owns a fight. */
(function(){
'use strict';
const params=new URLSearchParams(location.search);
if(params.get('interactiveLobby')==='0'||params.has('preview')||params.get('soloDungeon')==='1'||params.get('soloConnected')==='1')return;
const artHQ=params.get('hqArt')!=='old'&&params.get('hqArchitecture')!=='0'&&window.HqV3?window.HqV3:params.get('hqArchitecture')==='0'?null:window.HqArchitecture;
const v3=!!artHQ?.v3;
const LOBBY_KEY='ssm_interactive_hero', POS_KEY=artHQ?.v4?'ssm_hq_v4_position':v3?'ssm_hq_v3_position':artHQ?'ssm_hq_architecture_position':'ssm_interactive_position', vw=v3?artHQ.floor.w:1480,vh=v3?artHQ.floor.h:860,radius=15;
const floor=artHQ?.floor||{w:vw,h:vh,floorRects:[{x:74,y:74,w:1332,h:704}]};
const legacyStations=[
 {id:'heroes',x:746,y:342,r:44,w:146,a:'hero-terminal',old:'kiosk',en:'Hero archive',zh:'英雄殿堂',enSub:'Browse and select a fighter',zhSub:'查看档案并选择出战英雄'},
 {id:'solo',x:746,y:156,r:51,w:176,a:'pve-portal',old:'portal',en:'Purification portal',zh:'净化传送门',enSub:'Solo dungeon and settings',zhSub:'单人地下城和设置'},
 {id:'relay',x:443,y:355,r:45,w:150,a:'relay-console',old:'kiosk',en:'Communications',zh:'联机通讯台',enSub:'Join by code or host legacy co-op',zhSub:'输入房间码或创建旧版合作房'},
 {id:'pvp',x:1058,y:217,r:55,w:184,a:'pvp-gate',old:'gate',en:'Arena access',zh:'竞技场入口',enSub:'Create or join a PvP room',zhSub:'创建或加入 PvP 房间'},
 {id:'training',x:1119,y:590,r:42,w:105,a:'training-dummy',old:'valve',en:'Training wing',zh:'训练区域',enSub:'Open the full training camp',zhSub:'进入现有完整训练营'},
 {id:'vault',x:421,y:167,r:52,w:164,a:'seed-chamber',old:'filtration',en:'Seed institute',zh:'种子研究中心',enSub:'Access the existing Seed Vault',zhSub:'进入原有种子仓库'},
 {id:'archive',x:1148,y:385,r:43,w:143,a:'archive-terminal',old:'kiosk',en:'Monster records',zh:'怪物档案馆',enSub:'Encounter and defeat records from the connected dungeon',zhSub:'查看连通地下城里的遭遇及击败记录'},
 {id:'relics',x:460,y:590,r:40,w:129,a:null,old:'chest',en:'Relic collection',zh:'遗物收藏室',enSub:'Equipment and supplies actually acquired',zhSub:'查看实际取得的装备及补给'},
 {id:'settings',x:725,y:680,r:41,w:140,a:'service-desk',old:'kiosk',en:'Service desk',zh:'大厅服务台',enSub:'Settings and controls',zhSub:'设置及操作指引'}
];
const stations=artHQ?legacyStations.filter(o=>artHQ.stations[o.id]).map(o=>({...o,...artHQ.stations[o.id]})):legacyStations;
const portal=stations.find(o=>o.id==='solo');
const furnishings=artHQ?[]:[{x:207,y:531,r:33,a:'bench',w:138},{x:1257,y:459,r:34,a:'bench',w:126},{x:883,y:573,r:42,a:'holo-map',w:139}];
const staticProps=artHQ?artHQ.research.concat(artHQ.arenaFixtures,artHQ.civicFixtures):[{x:190,y:245,r:42,a:'pipes',w:132},{x:1280,y:136,r:40,a:'pipes',w:124},{x:205,y:640,r:43,a:'reactor',w:130},{x:1260,y:655,r:37,a:'filtration',w:132},{x:948,y:453,r:31,a:'lamp',w:68},{x:565,y:481,r:31,a:'lamp',w:68}];
const interactiveStation=o=>!!o.id&&o.id!=='relay';
const obstacles=artHQ?stations.concat(artHQ.command,staticProps.filter(o=>o.solid),artHQ.solids||[]):stations.concat(staticProps,furnishings,{x:801,y:648,r:21});
const dividers=artHQ?artHQ.walls:[{x:229,y:500,w:215,h:32},{x:224,y:272,w:166,h:28},{x:1038,y:507,w:195,h:32},{x:1228,y:273,w:168,h:29}];
const labels={menu:['Shortcuts','快捷菜单'],legacy:['Classic menu','旧版菜单'],vault:['Open Seed Vault','打开种子仓库'],return:['Back','返回'],use:['Use this fighter','使用当前英雄'],interact:['Interact','交互'],move:['Move','移动'],dash:['Dash','冲刺'],title:['Smog City · Purification HQ','雾霾城 · 净化总部'],keys:['WASD / arrows · move   L / Shift · dash   E · interact   H · guide','WASD / 方向键移动　L / Shift 冲刺　E 交互　H 教学'],host:['Host classic co-op','创建经典合作房'],pvpHost:['Host PvP · FFA','创建 PvP · 自由混战'],pvpTeam:['Host PvP · 2v2','创建 PvP · 双人组队'],join:['Join by code','输入房间码'],settings:['Settings','设置'],coopJoin:['Join classic co-op by code','用房间码加入经典合作'],pvpJoin:['Join PvP by code','用房间码加入 PvP'],quickJoin:['Quick join by code','快捷加入房间'],solo:['Classic solo (separate mode)','经典单人（独立模式）'],guide:['Guide','教学'],linked:['Play solo dungeon','开始单人地下城'],account:['Player dossier','玩家档案'],continue:['Continue last Solo','继续上次 Solo'],continueNone:['No unfinished solo run on this device. New runs save automatically.','这台设备上没有未完成的单人地下城。开新局后会自动保存。'],continueCorrupt:['The save on this device is damaged and cannot be continued. A new run replaces it.','本机存档已损坏，无法继续。开新局会替换它。'],continueOld:['The save is from an incompatible version and cannot be continued.','本机存档来自不兼容的版本，无法继续。'],continueBackup:['Main save was damaged; continuing from the previous autosave.','主存档损坏，将从上一份自动存档继续。'],replaceTitle:['Start a new run?','要开新局吗？'],replaceText:['A new run replaces this save. It cannot be undone.','开新局会替换这份存档，无法恢复。'],replaceGo:['Start new run (replace save)','开新局（替换存档）'],locked:['Not connected yet','尚未接入']};
const baseSpawn=artHQ?.spawn||{x:747,y:474}, held=new Set(), assets=new Map(), sprites=new Map();
const pos={...baseSpawn};let stepDistance=0,stepSurface='';let approach=false,adapter,root,c,ctx,popup,notice,name,menu,head,control,toggle,apply,modal,touch,hero='',lastDir=[1,0],dash=0,dashCool=0,progress=0,vx=0,vy=0,walking=false,shown=false,nearest=null,returning=false,rosterPick=false,joystick=null,joy=null,cam=null,stepTime=0,fade=0,lang='',redirected=false;
const tr=k=>labels[k][adapter.language()==='zh'?1:0], loc=(o,sub=false)=>adapter.language()==='zh'?(sub?o.zhSub:o.zh):(sub?o.enSub:o.en);
const can=(x,y)=>window.DungeonMap.canStand(floor,x,y,radius,dividers,obstacles)&&!(artHQ?.blocked&&artHQ.blocked(x,y,radius));
function get(key){try{return localStorage.getItem(key);}catch{return null;}}
function put(key,val){try{localStorage.setItem(key,val);}catch{}}
function session(key,val){try{if(val!=null)sessionStorage.setItem(key,val);return sessionStorage.getItem(key);}catch{return null;}}
function img(path){if(!assets.has(path)){const i=new Image();i.decoding='async';i.onerror=()=>{};i.src=path;assets.set(path,i);}return assets.get(path);}
const valid=i=>i?.complete&&i.naturalWidth>0;
function piece(key,old){if(!key)return img('dungeon-world/art/'+old+'.webp');const candidate=img('lobby/art/'+key+'.webp');return valid(candidate)?candidate:img('dungeon-world/art/'+old+'.webp');}
function dir(x,y){const n=Math.hypot(x,y);return n>0?[x/n,y/n]:null;}
function loadHero(){
 const h=adapter.validHero(get(LOBBY_KEY))?get(LOBBY_KEY):adapter.defaultHero();
 if(!hero)hero=h;
 if(!adapter.validHero(hero))hero=h;
 const s=session(POS_KEY);
 if(s&&!returning){returning=true;try{const q=JSON.parse(s);if(Number.isFinite(q.x)&&Number.isFinite(q.y)&&can(q.x,q.y))Object.assign(pos,q);}catch{}}
}
function applyHero(){
 const v=adapter.selectedHero();
 if(!adapter.validHero(v))return;
 if(hero!==v){hero=v;fade=1;}
 put(LOBBY_KEY,v);adapter.exitRoster();
}
function save(){session(POS_KEY,JSON.stringify({x:pos.x,y:pos.y}));}
function button(label,field,val,action){const b=document.createElement('button');b.type='button';b.textContent=label;if(field)b.dataset[field]=val;b.onclick=action;return b;}
function recordsPanel(which){
 const zh=adapter.language()==='zh',data=window.HqFieldRecords.read(),isArchive=which==='archive';
 const summary=document.createElement('p'),list=document.createElement('ul');list.className='lobby-records';
 const catalog=isArchive?(window.HqDungeonCatalog?.()||[]):[];
 const seen=catalog.filter(m=>data.monsters[m.id]?.seen>0||data.monsters[m.id]?.kills>0).length;
 const items=Object.values(data.items).filter(x=>x&&typeof x.name==='string').reverse();
 if(isArchive&&!catalog.length)summary.textContent=zh?'新版地下城开放后，这里会显示怪物图鉴。':'Monster discoveries will appear when the new dungeon opens.';
 else summary.textContent=isArchive?(zh?'已发现 '+seen+' / '+catalog.length+' 种。仅统计从大厅进入的连通地下城。':'Discovered '+seen+' / '+catalog.length+' in your earlier HQ dungeon records.'):(zh?'只记录实际获得的物品；不会在下次冒险装备或继承。':'Only settled acquisitions. Nothing equips or carries into the next run.');
 const names={heal:'Health kit',energy:'Energy cell',gear:'Equipment',scroll:'Skill upgrade',bless:'Blessing'};
 const row=(title,detail,discovered)=>{const el=document.createElement('li'),strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=title;small.textContent=detail;el.dataset.discovered=String(discovered);el.append(strong,small);list.append(el);};
 if(isArchive)for(const m of catalog){const d=data.monsters[m.id],found=!!(d?.seen||d?.kills);row(found?m.name:(zh?'未知怪物':'Unknown monster'),found?(zh?'遭遇 '+(d.seen||0)+' · 击败 '+(d.kills||0):'Encounters '+(d.seen||0)+' · Defeats '+(d.kills||0)):(zh?'实际遇到后解锁':'Revealed upon encounter'),found);}
 else for(const d of items){const label=zh?d.name:(d.kind==='gear'&&d.stat==='hp'?'Solar Vest':names[d.kind]||d.name);row(label, (d.source==='shop'?(zh?'购买':'Purchased'):(zh?'拾取':'Picked up'))+' ×'+d.count+' · '+(zh?'累计':'Total')+' +'+Number(d.amount.toFixed(2))+((d.kind==='heal'||d.stat==='hp')?' HP':d.kind==='energy'?' EN':d.kind==='scroll'?(zh?' 级':' levels'):'')+(d.tier?(zh?' · 等级 ':' · Tier ') +d.tier:''),true);}
 if(!isArchive&&!items.length)row(zh?'尚无物品记录':'No acquisitions yet',zh?'实际拾取或购买后才会显示。':'A pickup or purchase must settle first.',false);
 modal.append(summary,list);
}
function showModal(which){
 modal.dataset.kind=which;modal.replaceChildren();
 const s=stations.find(o=>o.id===which);
 const title=document.createElement('strong');title.textContent=loc(s);modal.append(title);
 const zh=adapter.language()==='zh';
 const hints={
  solo:zh?'进入单人地下城：三章十五关。先选英雄，再穿过传送门。':'Enter the solo dungeon: 3 chapters, 15 stages. Pick a fighter, then step through the portal.',
  settings:zh?'玩家档案、设置和操作指引。登录不是必须的，游客也能完整游玩。':'Player dossier, settings and controls. Signing in is optional; guests can play everything.',
  pvp:zh?'创建自由混战或 2v2，也可以直接输入房间码。阵容、准备及房间设置沿用原有规则。':'Create an FFA or 2v2 room, or join by code. The native room handles settings and lineups.',
 };
 if(hints[which]){const hint=document.createElement('p');hint.textContent=hints[which];modal.append(hint);}
 if(which==='archive'||which==='relics')recordsPanel(which);
 if(which==='vault'){
  const balance=adapter.seedBalance();
  const amount=document.createElement('p'),scope=document.createElement('p');
  amount.dataset.lobbySeedBalance=String(balance);
  amount.textContent=zh?'现有种子：'+balance:'Available seeds: '+balance;
  scope.dataset.lobbyVaultScope='';
  scope.textContent=zh?'种子仓的余额和强化适用于经典冒险。':'The Seed Vault balance and upgrades apply to classic runs.';
  modal.append(amount,scope);
 }
 const opts=which==='archive'||which==='relics'?[]:which==='solo'?[['linked','lobbyConnected',()=>launch('dungeon')],['settings','lobbySettings',()=>launch('settings')]]:   // 2026-12-10: classic solo / co-op host / join removed from the portal
 which==='vault'?[['vault','lobbyVault',()=>launch('vault')]]:which==='settings'?[...(window.SmogAccountUI?[['account','lobbyAccount',()=>{modal.hidden=true;syncPrompt();window.SmogAccountUI.open('overview');}]]:[]),['settings','lobbySettings',()=>launch('settings')],['guide','lobbyGuide',()=>launch('guide')]]:
 which==='pvp'?[['pvpHost','lobbyHost',()=>launch('pvpHost')],['pvpTeam','lobbyTeam',()=>launch('pvpTeamHost')],['pvpJoin','lobbyJoin',()=>launch('join')]]:[];
 for(const [label,field,action] of opts)modal.append(button(labels[label]?tr(label):loc(s),field,'true',action));
 if(which==='solo'){   // 2026-12-12: local Solo save (dungeon-world/solo-save.js): continue, or confirm before a new run replaces it
  const pk=soloSave(),ok=pk.status==='ok'&&adapter.validHero(pk.summary.hero);
  const c=button(tr('continue'),'lobbyContinue','true',()=>{if(ok)resumeDungeon(pk.summary.hero);});c.disabled=!ok;
  const why=document.createElement('p');why.dataset.lobbyContinueNote='';
  why.textContent=ok?(pk.fromBackup?tr('continueBackup')+' ':'')+soloSaveText(pk.save):tr(pk.status==='incompatible'?'continueOld':pk.status==='corrupt'?'continueCorrupt':'continueNone');
  const fresh=modal.querySelector('[data-lobby-connected]');
  if(fresh&&ok)fresh.onclick=()=>confirmReplace(pk);
  modal.insertBefore(c,ok?fresh:fresh?.nextSibling||null);c.after(why);
 }
 modal.append(button(tr('return'),null,null,()=>{modal.hidden=true;}));modal.hidden=false;menu.hidden=true;syncPrompt();
 if(which==='solo'||which==='pvp')modal.querySelector('button')?.focus({preventScroll:true});
}
const toneHQ=(name,power)=>artHQ&&shown&&adapter.audio(name,power);
function activate(id){
 if(!shown||progress||id==='relay')return;
 if(stations.some(o=>o.id===id&&!o.blocked))toneHQ('cf_tablet',.25);
 if(['solo','pvp','settings','archive','relics','vault'].includes(id))return showModal(id);
 if(stations.find(x=>x.id===id)?.blocked)return;
 launch(id);
}
function launch(id){
 held.clear();dash=0;save();menu.hidden=true;modal.hidden=true;
 if(id==='heroes')rosterPick=true;
 const error=adapter.route(id,hero);
 notice.textContent=typeof error==='string'?error:'';
 sync();
}
function openDungeon(){
 toneHQ('cf_bell',.20);
 save();held.clear();dash=0;modal.hidden=true;approach=Math.hypot(pos.x-portal.x,pos.y-portal.y)<190;progress=0.001;
}
// Called by the native roster once a fighter is picked for the dungeon: walk into the portal with that fighter.
function enterDungeon(id){
 if(!adapter||!adapter.validHero(id)||progress)return false;
 if(hero!==id){hero=id;fade=1;}put(LOBBY_KEY,id);dungeonHero=id;openDungeon();return true;
}
let dungeonHero='',resumeRun=false,replaceRun=false;
function soloSave(){try{return window.SoloSave?.peek()||{status:'none'};}catch{return {status:'none'};}}
function soloSaveText(d){
 const s=d.summary,zh=adapter.language()==='zh',at=new Date(d.savedAt),t=isNaN(at)?'':at.toLocaleString(zh?'zh-CN':'en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
 const name=typeof L==='function'&&typeof CLASSES!=='undefined'&&CLASSES[s.hero]?L(CLASSES[s.hero].name):s.hero;
 const fight=s.fighting?(zh?' · 战斗中 第 '+s.wave+'/'+s.waves+' 波':' · in combat, wave '+s.wave+'/'+s.waves):'';
 return (zh?'将恢复到：':'Resumes at: ')+s.stage+' '+s.room+fight+' · '+name+' · HP '+s.hp+'/'+s.maxHp+' · '+s.cr+' CR · '+(s.kind==='manual'?(zh?'手动保存 ':'saved '):(zh?'自动保存 ':'autosaved '))+t;
}
function resumeDungeon(id){
 if(!adapter||!adapter.validHero(id)||progress)return false;
 modal.hidden=true;if(hero!==id){hero=id;fade=1;}put(LOBBY_KEY,id);dungeonHero=id;resumeRun=true;replaceRun=false;openDungeon();return true;
}
function confirmReplace(pk){
 modal.dataset.kind='solo-replace';modal.replaceChildren();
 const title=document.createElement('strong');title.textContent=tr('replaceTitle');
 const p=document.createElement('p');p.textContent=tr('replaceText');const info=document.createElement('p');info.dataset.lobbyContinueNote='';info.textContent=soloSaveText(pk.save);
 const go=button(tr('replaceGo'),'lobbyReplace','true',()=>{replaceRun=true;resumeRun=false;launch('dungeon');});
 const cont=button(tr('continue'),'lobbyContinue','true',()=>resumeDungeon(pk.summary.hero));
 modal.append(title,p,info,cont,go,button(tr('return'),null,null,()=>showModal('solo')));modal.hidden=false;cont.focus({preventScroll:true});
}
function soloContinue(){const pk=soloSave();if(pk.status==='ok')return resumeDungeon(pk.summary.hero);showModal('solo');return false;}
function soloNew(){const pk=soloSave();if(pk.status==='ok'){showModal('solo');confirmReplace(pk);return;}launch('dungeon');}
function donePortal(){
 const u=new URL(location.href);
 if(dungeonHero)u.searchParams.set('dungeonHero',dungeonHero);
 u.searchParams.delete('interactiveLobby');
 u.searchParams.set('soloDungeon','1');
 u.searchParams.set('fromInteractiveLobby','1');
 u.searchParams.set('soloDungeonPurification','1');
 u.searchParams.set('soloDungeonCampaign','1');
 u.searchParams.delete('dungeonResume');u.searchParams.delete('dungeonReplace');
 if(resumeRun)u.searchParams.set('dungeonResume','1');else if(replaceRun)u.searchParams.set('dungeonReplace','1');
 location.assign(u);
}
function resetInputs(){stepDistance=0;stepSurface='';held.clear();joy=null;joystick=null;dash=0;walking=false;if(control)control.firstElementChild.style.transform='';}
function sync(){
 if(!adapter)return false;
 const active=adapter.title();
 const heroChoice=rosterPick&&adapter.heroView();
 if(heroChoice&&!apply){const bottom=document.querySelector('#smog-roster .roster-bottom');if(bottom){apply=button(tr('use'),null,null,applyHero);apply.id='lobby-apply-hero';bottom.append(apply);}}
 if(apply){apply.hidden=!heroChoice;if(heroChoice)apply.textContent=tr('use');}
 if(!active){
  if(shown){shown=false;root.hidden=true;resetInputs();}
  return false;
 }
 if(!shown){shown=true;loadHero();root.hidden=false;menu.hidden=true;modal.hidden=true;rosterPick=false;resetInputs();}
 if(lang!==adapter.language()){lang=adapter.language();refreshLanguage();}
 return true;
}
function refreshLanguage(){
 head.textContent=tr('title');name.textContent=tr('keys');toggle.textContent=tr('menu');
 menu.replaceChildren();
 for(const item of stations.filter(interactiveStation)){
  const b=button(loc(item),'lobbyRoute',item.id,()=>activate(item.id));b.disabled=!!item.blocked;menu.append(b);
 }
 if(window.SmogAccountUI)menu.append(button(tr('account'),'lobbyRoute','account',()=>{menu.hidden=true;syncPrompt();window.SmogAccountUI.open('overview');}));
 menu.append(button(tr('quickJoin'),'lobbyRoute','join',()=>launch('join')));
 menu.append(button(tr('guide'),'lobbyRoute','guide',()=>activate('guide')));
 menu.append(button(tr('legacy'),'lobbyRoute','legacy',()=>{
   save();const u=new URL(location.href);u.searchParams.set('interactiveLobby','0');location.assign(u);
 }));
 const dashBtn=touch.querySelector('[data-lobby-dash]'),useBtn=touch.querySelector('[data-lobby-use]');
 dashBtn.textContent=tr('dash');useBtn.textContent=tr('interact');control.setAttribute('aria-label',tr('move'));
 if(!modal.hidden)showModal(modal.dataset.kind);
 window.SmogAccountUI?.refresh();
}
function syncPrompt(){
 if(!shown)return;
 const s=obstacles.filter(o=>interactiveStation(o)&&Math.hypot(o.x-pos.x,o.y-pos.y)<=145&&!o.blocked).sort((a,b)=>Math.hypot(a.x-pos.x,a.y-pos.y)-Math.hypot(b.x-pos.x,b.y-pos.y))[0]||null;
 const disabled=obstacles.filter(o=>interactiveStation(o)&&o.blocked&&Math.hypot(o.x-pos.x,o.y-pos.y)<=124).sort((a,b)=>Math.hypot(a.x-pos.x,a.y-pos.y)-Math.hypot(b.x-pos.x,b.y-pos.y))[0];
 const newS=s||disabled||null;const use=touch.querySelector('[data-lobby-use]');use.disabled=!newS||!!newS.blocked;
 popup.hidden=!newS||!modal.hidden||!menu.hidden||!!progress;
 if(newS!==nearest||popup.dataset.lang!==lang){
  nearest=newS;popup.dataset.lang=lang||'';popup.replaceChildren();
  if(newS){
   const stack=document.createElement('span'),strong=document.createElement('strong'),secondary=document.createElement('small'),key=document.createElement('kbd');
   strong.textContent=loc(newS);secondary.textContent=loc(newS,true);key.textContent=newS.blocked?tr('locked'):'E';
   stack.append(strong,secondary);popup.append(stack,key);popup.disabled=!!newS.blocked;
  }
 }
}
const dirKeys={KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0],KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1]};
const known=new Set([...Object.keys(dirKeys),'KeyL','ShiftLeft','ShiftRight','KeyE','KeyH','Escape']);
function direction(){
 let x=0,y=0;if(joy)return joy;
 for(const k of held){x+=dirKeys[k]?.[0]||0;y+=dirKeys[k]?.[1]||0;}
 return dir(Math.sign(x),Math.sign(y));
}
function dodge(){if(dashCool||!modal.hidden||!menu.hidden||progress)return;toneHQ('cf_cloth',.30);[vx,vy]=direction()||lastDir;dash=9;dashCool=30;}
function handle(e){
 if(window.SmogAccountUI?.isOpen())return;   // account screens own the keyboard while open (typing, Esc)
 // The native game handler prevents default Enter/Space activation on all menus.
 if(shown&&e.type==='keydown'&&(e.code==='Enter'||e.code==='Space')&&e.target instanceof HTMLButtonElement&&
    ((!modal.hidden&&modal.contains(e.target))||(!menu.hidden&&menu.contains(e.target)))){
  e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)e.target.click();return;
 }
 if(e.type==='keydown'&&e.code==='Enter'&&rosterPick&&adapter.heroView()&&e.target===document.body){applyHero();e.preventDefault();e.stopImmediatePropagation();return;}
 if(!known.has(e.code))return;
 // Let native keyup clear a key that originally went down in a destination screen.
 if(e.type==='keyup'){held.delete(e.code);return;}
 if(!shown)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(dirKeys[e.code])held.add(e.code);
 if(e.repeat)return;
 if(e.code==='KeyL'||e.code==='ShiftLeft'||e.code==='ShiftRight')dodge();
 else if(e.code==='KeyH'&&!progress)launch('guide');
 else if(e.code==='KeyE'&&nearest&&!nearest.blocked&&modal.hidden&&menu.hidden)activate(nearest.id);
 else if(e.code==='Escape'&&!progress){
  if(!modal.hidden)modal.hidden=true;else menu.hidden=!menu.hidden;syncPrompt();
 }
}
function slide(dx,dy){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/5));dx/=n;dy/=n;
 for(let i=0;i<n;i++){
  if(can(pos.x+dx,pos.y+dy)){pos.x+=dx;pos.y+=dy;}
  else {
   const ox=pos.x,oy=pos.y;
   if(dx&&can(pos.x+dx,pos.y))pos.x+=dx;if(dy&&can(pos.x,pos.y+dy))pos.y+=dy;
   if(pos.x===ox&&pos.y===oy){
    const l=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
    for(const t of [.45,-.45,.9,-.9,1.3,-1.3]){const nx=Math.cos(a+t)*l,ny=Math.sin(a+t)*l;if(can(pos.x+nx,pos.y+ny)){pos.x+=nx;pos.y+=ny;break;}}
   }
  }
 }
}
function tick(){
 if(!shown)return;
 stepTime++;if(dashCool>0)dashCool--;if(fade>0)fade=Math.max(0,fade-.06);
 if(progress){progress+=.045;if(progress>=1&&!redirected){redirected=true;donePortal();}return;}
 if(!modal.hidden||!menu.hidden)return;
 let d=direction();
 if(d){lastDir=d;}
 walking=!!d||!!dash;
 const x=pos.x,y=pos.y,dashing=dash>0;
 if(dashing){slide(vx*14,vy*14);dash--;}else if(d)slide(d[0]*(v3?5.4:3.8),d[1]*(v3?5.4:3.8));
 if(artHQ&&d&&!dashing){
  const distance=Math.hypot(pos.x-x,pos.y-y);
  if(distance>0)stepDistance+=distance;
  if(distance>0&&stepDistance>=33){
   stepDistance%=33;
   stepSurface=v3?artHQ.materialAt(pos.x,pos.y):window.HqFinishes.materialAt(artHQ,pos.x,pos.y);
   toneHQ(stepSurface==='felt'||stepSurface==='rubber'?'cf_cloth':'cf_roll',stepSurface==='walnut' ? .24 : .19);
  }
 }
 syncPrompt();
}
function actor(){
 if(!sprites.has(hero))sprites.set(hero,{idle:img('spr/'+hero+'.webp'),walk:new Map()});
 const s=sprites.get(hero),f=(stepTime/7|0)%4;
 if(walking&&!s.walk.has(f))s.walk.set(f,img('spr/'+hero+'_k'+f+'.webp'));
 return walking&&valid(s.walk.get(f))?s.walk.get(f):s.idle;
}
function thing(im,x,y,w,maxH=Infinity){
 if(!valid(im))return;
 let dw=w,dh=w*im.naturalHeight/im.naturalWidth;
 if(dh>maxH){dw*=maxH/dh;dh=maxH;}
 ctx.drawImage(im,x-dw/2,y-dh,dw,dh);
}
function toScreen(x,y){const r=c.getBoundingClientRect();return [r.left+(x-cam.x)*cam.scale/cam.dpr,r.top+(y-cam.y)*cam.scale/cam.dpr];}
function plates(){
 const L=artHQ.labels||{};ctx.save();ctx.setTransform(1,0,0,1,0,0);
 if(!modal.hidden||!menu.hidden){ctx.fillStyle='rgba(3,10,12,.5)';ctx.fillRect(0,0,c.width,c.height);ctx.restore();return;}
 const k=cam.dpr,fs=Math.round(Math.max(11,Math.min(14,cam.scale/cam.dpr*17))*k);
 ctx.font='700 '+fs+'px "Segoe UI",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 for(const st of stations.filter(interactiveStation)){
  const at=L[st.id];if(!at||(nearest&&nearest.id===st.id&&!popup.hidden))continue;
  const x=(at[0]-cam.x)*cam.scale,y=(at[1]-cam.y)*cam.scale,text=loc(st),w=ctx.measureText(text).width+fs*1.1,h=fs*1.75,on=nearest&&nearest.id===st.id;
  ctx.globalAlpha=st.blocked?.6:1;
  ctx.fillStyle=on?'rgba(16,58,54,.94)':'rgba(10,22,24,.80)';ctx.strokeStyle=on?'#8ff0cf':'rgba(222,183,104,.85)';ctx.lineWidth=Math.max(1,k*1.2);
  ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,h/2);ctx.fill();ctx.stroke();
  ctx.fillStyle=on?'#dcfff2':'#f4e7c4';ctx.fillText(text,x,y+k*.5);
 }
 ctx.restore();
 if(!popup.hidden&&nearest){
  const at=L[nearest.id]||[nearest.x,nearest.y],[sx,sy]=toScreen(nearest.x,at[1]-70),W=innerWidth,pw=popup.offsetWidth||260,ph=popup.offsetHeight||70;
  // never cover the player: try right of the station, then left, then above it
  const [qx0,qy0]=toScreen(pos.x-40,pos.y-120),[qx1,qy1]=toScreen(pos.x+40,pos.y+8);
  const hits=(l,t)=>l<qx1&&l+pw>qx0&&t<qy1&&t+ph>qy0;
  const top0=Math.min(innerHeight-ph-12,Math.max(12,sy-ph/2));
  let side='right',left=sx+70,top=top0;
  if(left+pw>W-12||hits(left,top)){side='left';left=sx-70-pw;}
  if(left<12||hits(left,top)){side='up';left=Math.min(W-pw-12,Math.max(12,sx-pw/2));top=Math.max(12,Math.min(sy,qy0)-ph-26);}
  popup.classList.add('lobby-float');popup.dataset.side=side;
  popup.style.left=Math.round(left)+'px';popup.style.top=Math.round(top)+'px';
 }
}
function updateCamera(){
 const r=c.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),wi=Math.max(1,Math.round(r.width*dpr)),he=Math.max(1,Math.round(r.height*dpr));
 if(c.width!==wi||c.height!==he){c.width=wi;c.height=he;}
 const scale=v3?(wi/he>=1.18?Math.min(wi/vw,he/vh):Math.max(wi/900,he/1150)):wi/he>=1.18?Math.min(wi/vw,he/vh):Math.max(wi/880,he/1120);
 const cw=wi/scale,ch=he/scale;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const tx=cw>=vw?(vw-cw)*.5:clamp(pos.x-cw*.5,0,vw-cw);
 const ty=ch>=vh?(vh-ch)*.5:clamp(pos.y-ch*.50,0,vh-ch);
 if(!cam||Math.abs(scale-cam.scale)>0.08)cam={x:tx,y:ty,scale,dpr};
 Object.assign(cam,{x:cam.x+(tx-cam.x)*.16,y:cam.y+(ty-cam.y)*.16,scale,dpr});
}
let hqSurfaces=null,hqEdges=null;
function archFloor(){
 const layers=window.HqFinishes;
 if(!hqSurfaces){hqSurfaces=layers.surface(artHQ);hqEdges=layers.edges(floor.floorRects);const back=hqSurfaces.getContext('2d');layers.groundShadows(back,stations.concat(staticProps.filter(o=>o.solid),artHQ.command));layers.boundaryBack(back,hqEdges);}
 ctx.drawImage(hqSurfaces,0,0);
}
function hqLayer(im,left,top,width,height,alpha=1){
 if(!valid(im))return;ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(im,left,top,width,height);ctx.restore();
}
function paint(){
 if(!shown)return;
 updateCamera();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#081617';ctx.fillRect(0,0,c.width,c.height);
 ctx.setTransform(cam.scale,0,0,cam.scale,-cam.x*cam.scale,-cam.y*cam.scale);
 if(v3){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const py=progress&&approach?pos.y+(portal.y-pos.y)*Math.min(1,progress*1.4):pos.y,px=progress&&approach?pos.x+(portal.x-pos.x)*Math.min(1,progress*1.4):pos.x;
  const body=()=>{const im=actor();ctx.save();ctx.translate(px,py);if(lastDir[0]<0)ctx.scale(-1,1);thing(im,0,-Math.sin(stepTime*.1)*(walking?2.4:.8),72,112);ctx.restore();};
  const actors=[{y:py,box:[px-44,py-124,px+44,py+10],ghost:body,draw(){
   ctx.fillStyle='rgba(0,10,12,.42)';ctx.beginPath();ctx.ellipse(px,py,22,8,0,0,2*Math.PI);ctx.fill();body();
  }}];
  const N=artHQ.v4?artHQ.npc:{x:905,y:578};
  if(N)actors.push({y:N.y,box:[N.x-32,N.y-104,N.x+32,N.y+8],draw(){
   const near=Math.hypot(N.x-pos.x,N.y-pos.y)<190,pose=reduce?'idle':near&&stepTime%180>143?'wave':stepTime%76>38?'breathe':'idle';
   ctx.fillStyle='rgba(0,10,12,.38)';ctx.beginPath();ctx.ellipse(N.x,N.y,17,6,0,0,2*Math.PI);ctx.fill();
   thing(piece("staff-"+pose,"merchant"),N.x,N.y,52,96);
  }});
  artHQ.paint(ctx,stepTime,actors,nearest,reduce);
  plates();
  if(progress){ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(4,14,15,'+Math.max(0,progress-.15)+')';ctx.fillRect(0,0,c.width,c.height);}
  return;
 }
 const f=piece('floor','floor'),wall=piece('wall','wall');
 if(artHQ)archFloor();
 if(!artHQ&&valid(f)){
  ctx.save();ctx.beginPath();ctx.rect(74,74,1332,704);ctx.clip();
  for(let y=74;y<778;y+=96)for(let x=74;x<1406;x+=96)ctx.drawImage(f,x,y,96,96);
  ctx.restore();
 }
 if(!artHQ&&valid(wall)){
  for(let x=26;x<1454;x+=56){ctx.drawImage(wall,x,19,56,65);ctx.drawImage(wall,x,774,56,62);}
  for(let y=75;y<777;y+=56){ctx.drawImage(wall,26,y,56,56);ctx.drawImage(wall,1398,y,56,56);}
  for(const d of dividers)for(let x=d.x;x<d.x+d.w;x+=64)ctx.drawImage(wall,x,d.y-22,Math.min(64,d.x+d.w-x),d.h+22);
 }
 const glow=(x,y,r,color,alpha)=>{
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'rgba(70,214,198,0)');ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
 };
 if(artHQ){glow(740,173,135,'rgba(63,237,216,.28)',1);glow(744,438,163,'rgba(35,166,246,.27)',1);
  glow(340,216,147,'rgba(103,211,166,.32)',1);
  glow(226,169,100,'rgba(255,199,119,.31)',1);
  glow(473,175,97,'rgba(255,187,114,.28)',1);
  glow(1236,242,147,'rgba(242,144,74,.36)',1);
  glow(1100,191,113,'rgba(255,175,92,.19)',1);
  glow(1242,533,133,'rgba(121,200,232,.26)',1);
  glow(741,739,146,'rgba(255,186,104,.33)',1);
  glow(220,496,112,'rgba(250,179,101,.24)',1);
  glow(426,665,98,'rgba(137,218,196,.21)',1);
 }
 else {glow(746,240,285,'rgba(88,209,185,.22)',1);glow(470,615,190,'rgba(255,193,96,.12)',1);}
 const reduceMotion=artHQ&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(artHQ)window.HqFinishes.groundShadows(ctx,stations.concat(staticProps.filter(o=>o.solid),artHQ.command));
 const extras=artHQ?[{command:true,x:artHQ.command.x,y:artHQ.command.y+142*300/768},...window.HqFinishes.occluders(artHQ),...hqEdges.filter(e=>e.kind==='south').map(e=>({frontEdge:e,y:e.y+2}))]:[{npc:true,x:801,y:648}];
 const py=progress&&approach?pos.y+((artHQ?portal.y:152)-pos.y)*Math.min(1,progress*1.4):pos.y,px=progress&&approach?pos.x+(portal.x-pos.x)*Math.min(1,progress*1.4):pos.x;
 for(const o of stations.concat(staticProps,furnishings,extras,{player:true,x:px,y:py}).sort((a,b)=>a.y-b.y)){
  if(o.frontEdge){window.HqFinishes.frontEdge(ctx,o.frontEdge);continue;}
  if(o.wall){window.HqFinishes.divider(ctx,o.wall);continue;}
  if(o.command){
   const w=300,h=w*640/768,top=artHQ.command.y-406*w/768,left=o.x-w/2;
   hqLayer(img('lobby/art/hq-command-table.webp'),left,top,w,h);
   hqLayer(img('lobby/art/hq-command-city.webp'),left,top,w,h,reduceMotion ? .88 : .88+.07*Math.sin(stepTime*.043));
   continue;
  }
  if(artHQ&&o.id==='solo'){
   const w=195,h=w*512/768,top=o.y-493*w/768,left=o.x-w/2;
   const aperture=img('lobby/art/hq-north-aperture.webp');
   hqLayer(aperture,left,top,w,h,reduceMotion ? .9 : .9+.09*Math.sin(stepTime*.048));
   if(!reduceMotion&&valid(aperture)){
    ctx.save();ctx.beginPath();ctx.rect(left+w*.27,top+h*.19,w*.47,h*.63);ctx.clip();
    ctx.globalCompositeOperation='screen';
    hqLayer(aperture,left+Math.sin(stepTime*.027)*3,top+Math.cos(stepTime*.051)*5,w,h,.14);
    ctx.restore();
   }
   hqLayer(img('lobby/art/hq-north-arch.webp'),left,top,w,h);
   continue;
  }
  if(o.npc){
   const nearby=Math.hypot(o.x-pos.x,o.y-pos.y)<167;
   const pose=nearby&&stepTime%180>143?'wave':stepTime%76>38?'breathe':'idle';
   thing(piece('staff-'+(reduceMotion?'idle':pose),'merchant'),o.x,o.y,artHQ?(o.clerk?45:41):59,artHQ?(o.clerk?85:72):98);
   continue;
  }
  if(o.player){
   const im=actor();
   ctx.save();ctx.fillStyle='rgba(0,10,12,.45)';ctx.beginPath();ctx.ellipse(o.x,o.y,19,7,0,0,2*Math.PI);ctx.fill();
   if(fade)glow(o.x,o.y-35,60,'rgba(91,247,218,.74)',fade);
   ctx.translate(o.x,o.y);if(lastDir[0]<0)ctx.scale(-1,1);thing(im,0,-Math.sin(stepTime*.1)*(walking?2.4:.8),59,94);ctx.restore();
   continue;
  }
  if(artHQ&&staticProps.includes(o)){
   const pulse=o.dynamic&&!reduceMotion?Math.sin(stepTime*.055)*.11:0;
   if(o.dynamic)glow(o.x,o.y-25,51,'rgba(111,206,198,.28)',.73+pulse);
   thing(o.shared?img('dungeon-world/art/'+o.a+'.webp'):img('lobby/art/'+o.a+'.webp'),o.x,o.y,o.w);
   continue;
  }
  if(artHQ&&['archive','relics','settings'].includes(o.id)){
   const copy={archive:['MONSTER RECORDS','\u602a\u7269\u6863\u6848\u9986',228,546],relics:['RELIC GALLERY','\u9057\u7269\u6536\u85cf\u5ba4',281,713],settings:['RECEPTION','\u5927\u5385\u670d\u52a1\u53f0',743,786]}[o.id];
   const [en,zh,x,y]=copy;ctx.save();ctx.fillStyle='#3e352a';ctx.fillRect(x-57,y,114,15);
   ctx.fillStyle='#b38f63';ctx.fillRect(x-57,y,114,2);
   ctx.font='600 10px Segoe UI';ctx.textAlign='center';ctx.fillStyle='#e6d1ab';
   ctx.fillText(adapter.language()==='zh'?zh:en,x,y+11);ctx.restore();
  }
  if(artHQ&&(o.id==='pvp'||o.id==='training')){
   const arena=o.id==='pvp',x=arena?1198:1164,y=arena?305:611,w=120;
   ctx.save();ctx.fillStyle=arena?'#40352e':'#324c59';ctx.fillRect(x,y,w,17);
   ctx.fillStyle=arena?'#c39d63':'#8eafaf';ctx.fillRect(x,y,w,2);
   ctx.font='600 11px Segoe UI';ctx.textAlign='center';ctx.fillStyle='#e1dbc7';
   const zh=adapter.language()==='zh';
   ctx.fillText(arena?(zh?'\u7ade\u6280\u573a':'ARENA ENTRY'):(zh?'\u5b9e\u6218\u8bad\u7ec3':'TRAINING FLOOR'),x+w/2,y+13);
   ctx.restore();
  }
  if(artHQ&&o.id==='vault'){
   ctx.save();
   ctx.fillStyle='#3a4c43';ctx.fillRect(285,269,111,16);
   ctx.fillStyle='#af9c72';ctx.fillRect(285,269,111,2);
   ctx.font='600 11px Segoe UI';ctx.textAlign='center';ctx.fillStyle='#e0d8b9';
   ctx.fillText(adapter.language()==='zh'?'\u79cd\u5b50\u7814\u7a76\u4e2d\u5fc3':'SEED INSTITUTE',340,281);
   ctx.restore();
   glow(o.x,o.y-34,90,'rgba(119,226,160,.38)',reduceMotion ? .73 :.73+.1*Math.sin(stepTime*.03));
  }
  const isFurnishing=furnishings.includes(o);
  const im=o.old?piece(o.a,o.old):isFurnishing?piece(o.a,o.a==='holo-map'?'reactor':'crate'):img('dungeon-world/art/'+o.a+'.webp');
  if(o===nearest||o.id==='solo')glow(o.x,o.y-26,o===nearest?105:90,o===nearest?'rgba(106,255,206,.42)':'rgba(106,255,206,.24)',.67+.25*Math.sin(stepTime*.045));
  if(o.a==='holo-map')glow(o.x,o.y-35,89,'rgba(93,223,212,.36)',.78+.11*Math.sin(stepTime*.059));
  thing(im,o.x,o.y+11+(o.a==='holo-map'?Math.sin(stepTime*.043)*2.8:0),o.w,o.id==='solo'?192:150);
  if(!artHQ&&interactiveStation(o)){
   ctx.save();ctx.font='600 16px Segoe UI';ctx.textAlign='center';ctx.strokeStyle='rgba(4,16,17,.9)';ctx.lineWidth=5;
   const s=loc(o);ctx.strokeText(s,o.x,o.y+28);ctx.fillStyle=o.blocked?'#9aada9':o===nearest?'#dffff0':'#e2ebe7';ctx.fillText(s,o.x,o.y+28);ctx.restore();
  }
 }
 if(progress){glow(portal.x,portal.y-27,210,'rgba(101,255,217,.95)',progress);ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(4,14,15,'+Math.max(0,progress-.15)+')';ctx.fillRect(0,0,c.width,c.height);}
}
function mount(api){
 if(adapter)return;
 adapter=api;
 const css=document.createElement('link');css.rel='stylesheet';css.href='lobby/hub.css';document.head.append(css);
 root=document.createElement('section');root.id='interactive-hero-lobby';root.hidden=true;root.setAttribute('aria-label','Hero headquarters');
 root.innerHTML='<canvas id="lobby-world" aria-label="Walkable hero base"></canvas><header><h1></h1><p></p></header><button id="lobby-shortcut-toggle" type="button"></button><nav id="lobby-shortcuts" hidden></nav><section id="lobby-actions" hidden></section><button id="lobby-nearby" type="button" hidden></button><p id="lobby-notice" role="status"></p><div id="lobby-touch"><button id="lobby-joystick" type="button"><i></i></button><div><button type="button" data-lobby-dash></button><button type="button" data-lobby-use></button></div></div>';
 c=root.querySelector('canvas');ctx=c.getContext('2d',{alpha:false});head=root.querySelector('h1');name=root.querySelector('header p');toggle=root.querySelector('#lobby-shortcut-toggle');menu=root.querySelector('nav');modal=root.querySelector('#lobby-actions');popup=root.querySelector('#lobby-nearby');notice=root.querySelector('#lobby-notice');touch=root.querySelector('#lobby-touch');control=root.querySelector('#lobby-joystick');
 document.body.append(root);
 window.SmogAccountUI?.attach({root,language:()=>adapter.language(),route:id=>launch(id),audio:(n,p)=>toneHQ(n,p),soloSave,soloSaveText,soloContinue,soloNew});
 toggle.onclick=()=>{if(progress)return;modal.hidden=true;menu.hidden=!menu.hidden;syncPrompt();};
 popup.onclick=()=>{if(nearest&&!nearest.blocked)activate(nearest.id);};
 touch.querySelector('[data-lobby-dash]').onclick=dodge;
 touch.querySelector('[data-lobby-use]').onclick=popup.onclick;
 c.onclick=e=>{
  if(!nearest||nearest.blocked||!modal.hidden||!menu.hidden||!cam)return;
  const r=c.getBoundingClientRect(),x=cam.x+(e.clientX-r.left)*cam.dpr/cam.scale,y=cam.y+(e.clientY-r.top)*cam.dpr/cam.scale;
  if(Math.hypot(nearest.x-x,nearest.y-25-y)<85)activate(nearest.id);
 };
 function move(e){
  if(e.pointerId!==joystick)return;
  const r=control.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  joy=Math.hypot(x,y)>7?dir(x,y):null;
  control.firstElementChild.style.transform=joy?'translate('+joy[0]*17+'px,'+joy[1]*17+'px)':'';
 }
 control.onpointerdown=e=>{e.preventDefault();joystick=e.pointerId;control.setPointerCapture(e.pointerId);move(e);};
 control.onpointermove=move;
 control.onpointercancel=control.onpointerup=control.onlostpointercapture=e=>{if(e.pointerId===joystick){joystick=null;joy=null;control.firstElementChild.style.transform='';}};
 addEventListener('keydown',handle,true);addEventListener('keyup',handle,true);addEventListener('blur',resetInputs);
}
window.InteractiveHeroLobby=Object.freeze({mount,sync,tick,paint,enterDungeon,snapshot:()=>({visible:shown,x:pos.x,y:pos.y,hero,near:nearest?.id||null,legal:can(pos.x,pos.y),architecture:!!artHQ,v3})});
})();
