/* Optional hero-base world. Reuses native title/selection destinations, never owns a fight. */
(function(){
'use strict';
const params=new URLSearchParams(location.search);
if(params.get('interactiveLobby')!=='1'||params.get('soloDungeon')==='1'||params.get('soloConnected')==='1'||params.get('soloRooms')==='1'||params.get('soloRoutes')==='1')return;
const LOBBY_KEY='ssm_interactive_hero', POS_KEY='ssm_interactive_position', vw=1480,vh=860,radius=15;
const floor={w:vw,h:vh,floorRects:[{x:74,y:74,w:1332,h:704}]};
const stations=[
 {id:'heroes',x:746,y:342,r:44,w:146,a:'hero-terminal',old:'kiosk',en:'Hero archive',zh:'英雄殿堂',enSub:'Browse and select a fighter',zhSub:'查看档案并选择出战英雄'},
 {id:'solo',x:746,y:156,r:51,w:176,a:'pve-portal',old:'portal',en:'Purification portal',zh:'净化任务传送门',enSub:'Start a solo dungeon run',zhSub:'进入单人地下城'},
 {id:'relay',x:443,y:355,r:45,w:150,a:'relay-console',old:'kiosk',en:'Communications',zh:'联机通讯台',enSub:'Join by code or host legacy co-op',zhSub:'输入房间码或创建旧版合作房'},
 {id:'pvp',x:1058,y:217,r:55,w:184,a:'pvp-gate',old:'gate',en:'Arena access',zh:'竞技场入口',enSub:'Host a PvP room',zhSub:'创建 PvP 竞技房间'},
 {id:'training',x:1119,y:590,r:42,w:105,a:'training-dummy',old:'valve',en:'Training wing',zh:'训练区域',enSub:'Open the full training camp',zhSub:'进入现有完整训练营'},
 {id:'vault',x:421,y:167,r:52,w:164,a:'seed-chamber',old:'filtration',en:'Seed institute',zh:'种子研究中心',enSub:'Access the existing Seed Vault',zhSub:'进入原有种子仓库'},
 {id:'archive',x:1148,y:385,r:43,w:143,a:'archive-terminal',old:'kiosk',en:'Monster records',zh:'怪物档案馆',enSub:'Encounter and defeat records from the connected dungeon',zhSub:'查看连通地下城里的遭遇及击败记录'},
 {id:'relics',x:460,y:590,r:40,w:129,a:null,old:'chest',en:'Relic collection',zh:'遗物收藏室',enSub:'Equipment and supplies actually acquired',zhSub:'查看实际取得的装备及补给'},
 {id:'settings',x:725,y:680,r:41,w:140,a:'service-desk',old:'kiosk',en:'Service desk',zh:'大厅服务台',enSub:'Settings and controls',zhSub:'设置及操作指引'}
];
const furnishings=[{x:207,y:531,r:33,a:'bench',w:138},{x:1257,y:459,r:34,a:'bench',w:126},{x:883,y:573,r:42,a:'holo-map',w:139}];
const staticProps=[{x:190,y:245,r:42,a:'pipes',w:132},{x:1280,y:136,r:40,a:'pipes',w:124},{x:205,y:640,r:43,a:'reactor',w:130},{x:1260,y:655,r:37,a:'filtration',w:132},{x:948,y:453,r:31,a:'lamp',w:68},{x:565,y:481,r:31,a:'lamp',w:68}];
const obstacles=stations.concat(staticProps,furnishings,{x:801,y:648,r:21});
const dividers=[{x:229,y:500,w:215,h:32},{x:224,y:272,w:166,h:28},{x:1038,y:507,w:195,h:32},{x:1228,y:273,w:168,h:29}];
const labels={menu:['Shortcuts','快捷菜单'],legacy:['Classic menu','旧版菜单'],vault:['Open Seed Vault','打开种子仓库'],return:['Back','返回'],use:['Use this fighter','使用当前英雄'],interact:['Interact','交互'],move:['Move','移动'],dash:['Dash','冲刺'],title:['Smog City · Purification HQ','雾霾城 · 净化总部'],keys:['WASD / arrows · move   L · dash   X · interact   H · guide','WASD / 方向键移动　L 冲刺　X 交互　H 教学'],host:['Host legacy co-op','创建旧版合作房'],pvpHost:['Host PvP','创建 PvP 房'],join:['Join by code','输入房间码'],solo:['Classic solo (separate)','经典单人（独立模式）'],guide:['Guide','教学'],linked:['Play solo dungeon','开始单人地下城'],locked:['Not connected yet','尚未接入']};
const baseSpawn={x:747,y:474}, held=new Set(), assets=new Map(), sprites=new Map();
const pos={...baseSpawn};let approach=false,adapter,root,c,ctx,popup,notice,name,menu,head,control,toggle,apply,modal,touch,hero='',lastDir=[1,0],dash=0,dashCool=0,progress=0,vx=0,vy=0,walking=false,shown=false,nearest=null,returning=false,rosterPick=false,joystick=null,joy=null,cam=null,stepTime=0,fade=0,lang='',redirected=false;
const tr=k=>labels[k][adapter.language()==='zh'?1:0], loc=(o,sub=false)=>adapter.language()==='zh'?(sub?o.zhSub:o.zh):(sub?o.enSub:o.en);
const can=(x,y)=>window.DungeonMap.canStand(floor,x,y,radius,dividers,obstacles);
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
 summary.textContent=isArchive?(zh?'已发现 '+seen+' / '+catalog.length+' 种。仅统计从大厅进入的连通地下城。':'Discovered '+seen+' / '+catalog.length+' in the connected dungeon entered from HQ.'):(zh?'只记录实际获得的物品；不会在下次冒险装备或继承。':'Only settled acquisitions. Nothing equips or carries into the next run.');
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
  solo:zh?'这个传送门只进入单人地下城，不需要建房。':'This portal is for solo dungeon runs. No room is required.',
  pvp:zh?'这里创建 PvP 房。要加入朋友的房间，请去联机通讯台输入房间码。':'Host a PvP match here. Use Communications to join a friend by room code.',
  relay:zh?'可以输入房间码加入，或创建旧版合作房。新地下城本版仅支持单人。':'Join a room by code or host legacy co-op here. The new dungeon is solo only.'
 };
 if(hints[which]){const hint=document.createElement('p');hint.textContent=hints[which];modal.append(hint);}
 if(which==='archive'||which==='relics')recordsPanel(which);
 if(which==='vault'){
  const balance=adapter.seedBalance();
  const amount=document.createElement('p'),scope=document.createElement('p');
  amount.dataset.lobbySeedBalance=String(balance);
  amount.textContent=zh?'现有种子：'+balance:'Available seeds: '+balance;
  scope.dataset.lobbyVaultScope='';
  scope.textContent=zh?'使用原种子仓库的真实余额和升级。仓库升级适用于经典冒险，不带入独立的连通地下城预览。':'The original vault balance and upgrades apply to classic runs, not the connected dungeon preview.';
  modal.append(amount,scope);
 }
 const opts=which==='archive'||which==='relics'?[]:which==='solo'?[['linked','lobbyConnected',()=>openDungeon()],['solo','lobbySolo',()=>launch('solo')]]:
 which==='vault'?[['vault','lobbyVault',()=>launch('vault')]]:which==='settings'?[['settings','lobbySettings',()=>launch('settings')],['guide','lobbyGuide',()=>launch('guide')]]:
 which==='pvp'?[['pvpHost','lobbyHost',()=>launch('pvpHost')],['join','lobbyJoin',()=>showModal('relay')]]:
 [['join','lobbyJoin',()=>launch('join')],['host','lobbyHost',()=>launch('coHost')]];
 for(const [label,field,action] of opts)modal.append(button(labels[label]?tr(label):loc(s),field,'true',action));
 modal.append(button(tr('return'),null,null,()=>{modal.hidden=true;}));modal.hidden=false;menu.hidden=true;syncPrompt();
 if(which==='solo')modal.querySelector('[data-lobby-connected]').focus({preventScroll:true});
}
function activate(id){
 if(!shown||progress)return;
 if(['solo','relay','pvp','settings','archive','relics','vault'].includes(id))return id==='settings'?launch(id):showModal(id);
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
 save();held.clear();dash=0;modal.hidden=true;approach=Math.hypot(pos.x-746,pos.y-156)<190;progress=0.001;
}
function donePortal(){
 const u=new URL(location.href);
 u.searchParams.delete('interactiveLobby');
 u.searchParams.set('soloDungeon','1');
 u.searchParams.set('fromInteractiveLobby','1');
 if(u.searchParams.get('hqCampaignPreview')==='1'){
  u.searchParams.set('soloDungeonPurification','1');
  u.searchParams.set('soloDungeonCampaign','1');
 }
 location.assign(u);
}
function resetInputs(){held.clear();joy=null;joystick=null;dash=0;walking=false;if(control)control.firstElementChild.style.transform='';}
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
 for(const item of stations){
  const b=button(loc(item),'lobbyRoute',item.id,()=>activate(item.id));b.disabled=!!item.blocked;menu.append(b);
 }
 menu.append(button(tr('guide'),'lobbyRoute','guide',()=>activate('guide')));
 menu.append(button(tr('legacy'),'lobbyRoute','legacy',()=>{
   save();const u=new URL(location.href);u.searchParams.delete('interactiveLobby');location.assign(u);
 }));
 const dashBtn=touch.querySelector('[data-lobby-dash]'),useBtn=touch.querySelector('[data-lobby-use]');
 dashBtn.textContent=tr('dash');useBtn.textContent=tr('interact');control.setAttribute('aria-label',tr('move'));
 if(!modal.hidden)showModal(modal.dataset.kind);
}
function syncPrompt(){
 if(!shown)return;
 const s=obstacles.filter(o=>o.id&&Math.hypot(o.x-pos.x,o.y-pos.y)<=145&&!o.blocked).sort((a,b)=>Math.hypot(a.x-pos.x,a.y-pos.y)-Math.hypot(b.x-pos.x,b.y-pos.y))[0]||null;
 const disabled=obstacles.filter(o=>o.blocked&&Math.hypot(o.x-pos.x,o.y-pos.y)<=124).sort((a,b)=>Math.hypot(a.x-pos.x,a.y-pos.y)-Math.hypot(b.x-pos.x,b.y-pos.y))[0];
 const newS=s||disabled||null;const use=touch.querySelector('[data-lobby-use]');use.disabled=!newS||!!newS.blocked;
 popup.hidden=!newS||!modal.hidden||!menu.hidden||!!progress;
 if(newS!==nearest||popup.dataset.lang!==lang){
  nearest=newS;popup.dataset.lang=lang||'';popup.replaceChildren();
  if(newS){
   const stack=document.createElement('span'),strong=document.createElement('strong'),secondary=document.createElement('small'),key=document.createElement('kbd');
   strong.textContent=loc(newS);secondary.textContent=loc(newS,true);key.textContent=newS.blocked?tr('locked'):'X';
   stack.append(strong,secondary);popup.append(stack,key);popup.disabled=!!newS.blocked;
  }
 }
}
const dirKeys={KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0],KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1]};
const known=new Set([...Object.keys(dirKeys),'KeyL','KeyX','KeyH','Escape']);
function direction(){
 let x=0,y=0;if(joy)return joy;
 for(const k of held){x+=dirKeys[k]?.[0]||0;y+=dirKeys[k]?.[1]||0;}
 return dir(Math.sign(x),Math.sign(y));
}
function dodge(){if(dashCool||!modal.hidden||!menu.hidden||progress)return;[vx,vy]=direction()||lastDir;dash=9;dashCool=30;}
function handle(e){
 // The native game handler prevents default Enter/Space activation on all menus.
 if(shown&&e.type==='keydown'&&(e.code==='Enter'||e.code==='Space')&&!modal.hidden&&
    e.target instanceof HTMLButtonElement&&modal.contains(e.target)){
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
 if(e.code==='KeyL')dodge();
 else if(e.code==='KeyH'&&!progress)launch('guide');
 else if(e.code==='KeyX'&&nearest&&!nearest.blocked&&modal.hidden&&menu.hidden)activate(nearest.id);
 else if(e.code==='Escape'&&!progress){
  if(!modal.hidden)modal.hidden=true;else menu.hidden=!menu.hidden;syncPrompt();
 }
}
function slide(dx,dy){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/5));dx/=n;dy/=n;
 for(let i=0;i<n;i++){
  if(can(pos.x+dx,pos.y+dy)){pos.x+=dx;pos.y+=dy;}
  else {if(dx&&can(pos.x+dx,pos.y))pos.x+=dx;if(dy&&can(pos.x,pos.y+dy))pos.y+=dy;}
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
 if(dash>0){slide(vx*14,vy*14);dash--;}else if(d)slide(d[0]*3.8,d[1]*3.8);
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
function updateCamera(){
 const r=c.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),wi=Math.max(1,Math.round(r.width*dpr)),he=Math.max(1,Math.round(r.height*dpr));
 if(c.width!==wi||c.height!==he){c.width=wi;c.height=he;}
 const scale=wi/he>=1.18?Math.min(wi/vw,he/vh):Math.max(wi/880,he/1120);
 const cw=wi/scale,ch=he/scale;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const tx=cw>=vw?(vw-cw)*.5:clamp(pos.x-cw*.5,0,vw-cw);
 const ty=ch>=vh?(vh-ch)*.5:clamp(pos.y-ch*.50,0,vh-ch);
 if(!cam||Math.abs(scale-cam.scale)>0.08)cam={x:tx,y:ty,scale,dpr};
 Object.assign(cam,{x:cam.x+(tx-cam.x)*.16,y:cam.y+(ty-cam.y)*.16,scale,dpr});
}
function paint(){
 if(!shown)return;
 updateCamera();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#081617';ctx.fillRect(0,0,c.width,c.height);
 ctx.setTransform(cam.scale,0,0,cam.scale,-cam.x*cam.scale,-cam.y*cam.scale);
 const f=piece('floor','floor'),wall=piece('wall','wall');
 if(valid(f)){
  ctx.save();ctx.beginPath();ctx.rect(74,74,1332,704);ctx.clip();
  for(let y=74;y<778;y+=96)for(let x=74;x<1406;x+=96)ctx.drawImage(f,x,y,96,96);
  ctx.restore();
 }
 if(valid(wall)){
  for(let x=26;x<1454;x+=56){ctx.drawImage(wall,x,19,56,65);ctx.drawImage(wall,x,774,56,62);}
  for(let y=75;y<777;y+=56){ctx.drawImage(wall,26,y,56,56);ctx.drawImage(wall,1398,y,56,56);}
  for(const d of dividers)for(let x=d.x;x<d.x+d.w;x+=64)ctx.drawImage(wall,x,d.y-22,Math.min(64,d.x+d.w-x),d.h+22);
 }
 const glow=(x,y,r,color,alpha)=>{
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'rgba(70,214,198,0)');ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
 };
 glow(746,240,285,'rgba(88,209,185,.22)',1);
 glow(470,615,190,'rgba(255,193,96,.12)',1);
 const py=progress&&approach?pos.y+(152-pos.y)*Math.min(1,progress*1.4):pos.y,px=progress&&approach?pos.x+(746-pos.x)*Math.min(1,progress*1.4):pos.x;
 for(const o of stations.concat(staticProps,furnishings,{npc:true,x:801,y:648},{player:true,x:px,y:py}).sort((a,b)=>a.y-b.y)){
  if(o.npc){
   const nearby=Math.hypot(o.x-pos.x,o.y-pos.y)<167;
   const pose=nearby&&stepTime%180>143?'wave':stepTime%76>38?'breathe':'idle';
   thing(piece('staff-'+pose,'merchant'),o.x,o.y,59,98);
   continue;
  }
  if(o.player){
   const im=actor();
   ctx.save();ctx.fillStyle='rgba(0,10,12,.45)';ctx.beginPath();ctx.ellipse(o.x,o.y,19,7,0,0,2*Math.PI);ctx.fill();
   if(fade)glow(o.x,o.y-35,60,'rgba(91,247,218,.74)',fade);
   ctx.translate(o.x,o.y);if(lastDir[0]<0)ctx.scale(-1,1);thing(im,0,-Math.sin(stepTime*.1)*(walking?2.4:.8),59,94);ctx.restore();
   continue;
  }
  const isFurnishing=furnishings.includes(o);
  const im=o.old?piece(o.a,o.old):isFurnishing?piece(o.a,o.a==='holo-map'?'reactor':'crate'):img('dungeon-world/art/'+o.a+'.webp');
  if(o===nearest||o.id==='solo')glow(o.x,o.y-26,o===nearest?105:90,o===nearest?'rgba(106,255,206,.42)':'rgba(106,255,206,.24)',.67+.25*Math.sin(stepTime*.045));
  if(o.a==='holo-map')glow(o.x,o.y-35,89,'rgba(93,223,212,.36)',.78+.11*Math.sin(stepTime*.059));
  thing(im,o.x,o.y+11+(o.a==='holo-map'?Math.sin(stepTime*.043)*2.8:0),o.w,o.id==='solo'?192:150);
  if(o.id){
   ctx.save();ctx.font='600 16px Segoe UI';ctx.textAlign='center';ctx.strokeStyle='rgba(4,16,17,.9)';ctx.lineWidth=5;
   const s=loc(o);ctx.strokeText(s,o.x,o.y+28);ctx.fillStyle=o.blocked?'#9aada9':o===nearest?'#dffff0':'#e2ebe7';ctx.fillText(s,o.x,o.y+28);ctx.restore();
  }
 }
 if(progress){glow(746,129,210,'rgba(101,255,217,.95)',progress);ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(4,14,15,'+Math.max(0,progress-.15)+')';ctx.fillRect(0,0,c.width,c.height);}
}
function mount(api){
 if(adapter)return;
 adapter=api;
 const css=document.createElement('link');css.rel='stylesheet';css.href='lobby/hub.css';document.head.append(css);
 root=document.createElement('section');root.id='interactive-hero-lobby';root.hidden=true;root.setAttribute('aria-label','Hero headquarters');
 root.innerHTML='<canvas id="lobby-world" aria-label="Walkable hero base"></canvas><header><h1></h1><p></p></header><button id="lobby-shortcut-toggle" type="button"></button><nav id="lobby-shortcuts" hidden></nav><section id="lobby-actions" hidden></section><button id="lobby-nearby" type="button" hidden></button><p id="lobby-notice" role="status"></p><div id="lobby-touch"><button id="lobby-joystick" type="button"><i></i></button><div><button type="button" data-lobby-dash></button><button type="button" data-lobby-use></button></div></div>';
 c=root.querySelector('canvas');ctx=c.getContext('2d',{alpha:false});head=root.querySelector('h1');name=root.querySelector('header p');toggle=root.querySelector('#lobby-shortcut-toggle');menu=root.querySelector('nav');modal=root.querySelector('#lobby-actions');popup=root.querySelector('#lobby-nearby');notice=root.querySelector('#lobby-notice');touch=root.querySelector('#lobby-touch');control=root.querySelector('#lobby-joystick');
 document.body.append(root);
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
window.InteractiveHeroLobby=Object.freeze({mount,sync,tick,paint,snapshot:()=>({visible:shown,x:pos.x,y:pos.y,hero,near:nearest?.id||null,legal:can(pos.x,pos.y)})});
})();
