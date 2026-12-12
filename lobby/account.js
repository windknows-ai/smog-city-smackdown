/* Player account UI for the HQ lobby (Claude, 2026-12-12).
 * Badge in the HQ corner, a full "Player Dossier" screen, and auth/profile sheets.
 * Talks only to window.SmogAccount (lobby/account-api.js). Never renders user text as HTML.
 * Device (guest) data is always labelled as this device; server features that do not exist yet
 * show an honest "coming soon" state. */
(function(){
'use strict';
const A=window.SmogAccount;if(!A)return;
let H=null;           // hooks from the lobby: {root, language, route, audio}
let gate=null,gateDone=false,root,badge,frame,body,nav,sheetHost,toastEl,banner,tab='overview',sheet=null,lastFocus=null,sheetFocus=null,unsub=null;

// ---------------- text ----------------
const T={
 dossier:['Player Dossier','玩家档案'],close:['Close','关闭'],guest:['Guest','游客'],
 guestNote:['Progress is saved on this device only.','进度只保存在这台设备上。'],
 svcUnconfigured:['Accounts are not open yet','账号服务尚未开放'],svcOffline:['Account service unreachable','暂时连不上账号服务'],svcChecking:['Checking account service…','正在连接账号服务…'],
 cloudOff:['Device only','仅本机保存'],cloudSynced:['Cloud synced','已云端同步'],cloudSyncing:['Syncing…','同步中…'],cloudError:['Sync failed','同步失败'],cloudConflict:['Needs your choice','需要你确认'],cloudSetup:['Profile not set up','档案未建立'],
 signIn:['Sign in','登录'],register:['Create account','注册'],signInOrRegister:['Sign in / Create account','登录 / 注册'],playAsGuest:['Keep playing as guest','以游客身份继续'],
 email:['Email','邮箱'],password:['Password','密码'],password2:['Confirm password','再次输入密码'],show:['Show','显示'],hide:['Hide','隐藏'],
 forgot:['Forgot password?','忘记密码？'],pwHint:['At least 8 characters.','至少 8 个字符。'],
 tabOverview:['Overview','总览'],tabRecords:['Records','战绩'],tabCollection:['Collection','收藏'],tabGrowth:['Growth','成长'],tabSettings:['Account','账号'],
 continueRun:['Continue last Solo run','继续上一次 Solo'],newGame:['New game','新游戏'],newGameSub:['Pick a fighter and enter the portal','选择英雄，穿过净化传送门'],
 runNoneGuest:['Cloud saves need an account. The solo dungeon does not keep mid-run progress on this device.','云端存档需要登录账号。单人地下城目前不会在本机保存中途进度。'],
runNoneLocal:['No unfinished solo run on this device. New runs save automatically on this browser.','这台设备上没有未完成的单人地下城。开新局后会在本浏览器自动保存。'],runBroken:['The save on this device is damaged or from another version and cannot be continued.','本机存档已损坏或版本不兼容，无法继续。'],
 runSoon:['Cloud saves open soon. You will be able to continue a run on any device.','云端存档即将开放，届时可在任何设备继续。'],
 runFrom:['Chapter {0} · Stage {1} · {2}','第 {0} 章 · 第 {1} 关 · {2}'],savedAt:['Saved {0}','保存于 {0}'],
 joined:['Joined {0}','注册于 {0}'],
 pveTitle:['PvE clears','PvE 通关记录'],pvpTitle:['PvP history','PvP 历史战绩'],heroTitle:['Hero usage','角色使用统计'],
 monstersTitle:['Monsters & Bosses','怪物及 Boss'],gearTitle:['Equipment & Relics','装备及遗物'],seedsTitle:['Seeds','种子'],growthTitle:['Permanent growth','永久成长'],
 deviceRecord:['This device','本机记录'],cloudRecord:['Cloud','云端记录'],sample:['Sample','示例'],
 soonGuest:['Recorded once you sign in and cloud records open.','登录并在云端记录开放后开始记录。'],
 soonSigned:['Cloud records open soon. Nothing is recorded yet.','云端记录即将开放，目前还没有记录。'],
 notTracked:['Not tracked on this device.','本机不记录这一项。'],
 chapter:['Chapter {0}','第 {0} 章'],cleared:['Cleared','已通关'],notCleared:['Not cleared','未通关'],best:['Best {0}','最快 {0}'],
 win:['Win','胜'],loss:['Loss','负'],kills:['{0} KOs','击倒 {0}'],pveRuns:['PvE {0}','PvE {0} 次'],pvpRuns:['PvP {0}','PvP {0} 场'],
 discovered:['Discovered {0} / {1}','已发现 {0} / {1}'],unknownMonster:['Unknown','未知'],encounters:['Met {0} · Defeated {1}','遭遇 {0} · 击败 {1}'],boss:['Boss','Boss'],
 noItems:['Nothing acquired yet.','还没有获得物品。'],seedsBalance:['Current balance','当前余额'],seedsNone:['No seeds on this device.','本机没有种子。'],
 lv:['Lv {0} / {1}','等级 {0} / {1}'],
 profile:['Profile','个人资料'],nickname:['Nickname','昵称'],avatar:['Avatar','头像'],save:['Save','保存'],saved:['Saved','已保存'],
 nickRule:['2–24 characters, no < or >.','2–24 个字符，不能包含 < 或 >。'],
 security:['Sign-in & security','登录与安全'],resetPw:['Reset password','重置密码'],resetPwSub:['We email you a reset link.','我们会发送重置链接到你的邮箱。'],
 signOut:['Sign out','退出登录'],signOutSub:['On this device only. Guest data stays.','只退出这台设备，游客数据会保留。'],
 danger:['Danger zone','危险操作'],deleteAcc:['Delete account','删除账号'],deleteSoon:['Not available yet: account deletion opens after the privacy and backup policy is approved.','暂未开放：账号删除要等隐私和备份政策确认后才能开放。'],
 guestCard:['You are playing as a guest','你正在以游客身份游玩'],guestCardSub:['Sign in to keep permanent progress and continue on other devices. Playing never requires an account.','登录后可以保存永久进度，并在其他设备继续。不登录也可以照常游玩。'],
 svcCardSub:['Everything is saved on this device for now. You can keep playing as a guest.','目前所有进度都保存在本机，以游客身份照常游玩即可。'],
 verifyTitle:['Check your email','请查收验证邮件'],verifySub:['We sent a confirmation link to {0}. Open it on this device to finish signing up.','我们已把验证链接发送到 {0}，请在这台设备上打开链接完成注册。'],resend:['Resend email','重新发送'],resent:['Sent again.','已重新发送。'],
 forgotTitle:['Reset your password','重置密码'],forgotSub:['Enter your account email.','输入账号邮箱。'],sendLink:['Send reset link','发送重置链接'],
 forgotDone:['If that email has an account, a reset link is on its way.','如果这个邮箱注册过账号，重置链接已经发出。'],
 recoveryTitle:['Choose a new password','设置新密码'],recoverySave:['Save new password','保存新密码'],
 setupTitle:['Create your HQ profile','建立你的基地档案'],setupSub:['Pick a nickname and avatar. You can change them later.','起一个昵称、选一个头像，之后可以随时修改。'],setupGo:['Enter HQ','进入基地'],
 importTitle:['Bring your settings along?','要带上本机设置吗？'],importSub:['Only language, volume, screen shake and damage numbers can move to your account. Seeds, runs and records stay on this device.','只有语言、音量、屏幕震动和伤害数字能导入账号。种子、冒险进度和记录仍留在本机。'],
 importNow:['Import','导入'],importSkip:['Not now','暂不导入'],current:['Account','账号现有'],incoming:['This device','本机'],
 conflictTitle:['Changed on another device','另一台设备改过了'],conflictSub:['Your account was updated elsewhere. Keep the newer version, or apply your change on top of it.','你的账号在别处更新过。可以保留那边的新版本，或者在它的基础上再保存你的修改。'],
 keepServer:['Keep the newer version','保留新版本'],applyMine:['Apply my change','保存我的修改'],
 signOutTitle:['Sign out of this device?','退出这台设备的登录？'],signOutConfirm:['Sign out','退出登录'],cancel:['Cancel','取消'],
 lang:['Language','语言'],volume:['Volume','音量'],shake:['Screen shake','屏幕震动'],nums:['Damage numbers','伤害数字'],on:['On','开'],off:['Off','关'],
 demoBanner:['Sample data for design review — not a real account','演示数据（仅供设计预览）· 不是真实账号'],
 err_network:['Can\'t reach the account service. Check your connection and try again.','连不上账号服务，请检查网络后重试。'],
 err_rate:['Too many attempts. Please wait a minute and try again.','操作太频繁，请稍等一分钟再试。'],
 err_credentials:['Email or password is incorrect.','邮箱或密码不正确。'],
 err_unverified:['Please confirm your email first.','请先完成邮箱验证。'],
 err_weakPassword:['That password is too weak. Use at least 8 characters.','密码太简单，请至少使用 8 个字符。'],
 err_pending:['Check your email to continue.','请查收邮件继续。'],
 err_session:['Your session expired. Please sign in again.','登录已过期，请重新登录。'],
 err_denied:['Not allowed. Please sign in again.','没有权限，请重新登录。'],
 err_invalid:['Please check what you entered.','请检查输入的内容。'],
 err_unavailable:['Accounts are not open yet. You can keep playing as a guest.','账号服务尚未开放，可以先以游客身份游玩。'],
 err_demo:['This is sample data; nothing is saved.','这是演示数据，不会保存。'],
 err_mismatch:['The passwords do not match.','两次输入的密码不一致。'],err_short:['Use at least 8 characters.','请至少使用 8 个字符。'],err_email:['Enter a valid email.','请输入有效的邮箱。'],
 err_nick:['Nickname must be 2–24 characters without < or >.','昵称需要 2–24 个字符，不能包含 < 或 >。'],
 err_unknown:['Something went wrong. Please try again.','出了点问题，请重试。'],
 err_not_initialized:['Set up your profile first.','请先建立档案。'],
 gateKicker:['Smog City · Purification HQ','雾霾城 · 净化总部'],gateTitle:['HQ Check-in','入场登记'],gateSub:['Sign in to keep your progress in the cloud and pick it up on any device.','登录后进度会存到云端，换设备也能接着玩。'],
 gateB1:['Continue your Solo run anywhere','单人冒险随时随地继续'],gateB2:['PvE clears, PvP history and hero stats','PvE 通关、PvP 战绩、角色统计'],gateB3:['Bestiary, relics and permanent growth','怪物图鉴、遗物收藏、永久成长'],
 gateRegister:['Create a new account','注册新账号'],gateGuest:['Enter as guest','以游客身份进入'],gateGuestNote:['Guest progress stays on this device only.','游客进度只保存在这台设备上。'],
 gateClosed:['Accounts open soon — enter as a guest for now.','账号服务即将开放，现在请先以游客身份进入。'],badgeCta:['Sign in','登录']
};
const zh=()=>H?.language?.()==='zh';
const t=(k,...a)=>{const v=T[k];let s=v?v[zh()?1:0]:k;a.forEach((x,i)=>{s=s.replace('{'+i+'}',String(x));});return s;};
const date=iso=>{const d=new Date(iso);return isNaN(d)?'':d.toLocaleDateString(zh()?'zh-CN':'en-US',{year:'numeric',month:'short',day:'numeric'});};
const when=iso=>{const d=new Date(iso);return isNaN(d)?'':d.toLocaleString(zh()?'zh-CN':'en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});};

// ---------------- small DOM helpers (text only) ----------------
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
function btn(text,cls,fn,attrs){const b=el('button',cls,text);b.type='button';if(fn)b.onclick=fn;if(attrs)for(const k in attrs)b.setAttribute(k,attrs[k]);return b;}
const ICON={
 overview:'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z',
 records:'M7 4h10v3a5 5 0 0 1-10 0zM5 5H3v2a4 4 0 0 0 4 4M19 5h2v2a4 4 0 0 1-4 4M12 12v4M8 20h8M9 16h6v4H9z',
 collection:'M4 5a2 2 0 0 1 2-2h5v17H6a2 2 0 0 0-2 2zM20 5a2 2 0 0 0-2-2h-5v17h5a2 2 0 0 1 2 2z',
 growth:'M12 21v-9M12 12C12 7 8 5 4 5c0 5 3 7 8 7zM12 12c0-4 3-7 8-7 0 4-3 7-8 7z',
 settings:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.6 14H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 3.6V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5.9z',
 cloud:'M7 18a4 4 0 0 1-.6-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z',device:'M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
 lock:'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3',play:'M8 5v14l11-7z',plus:'M12 5v14M5 12h14',x:'M6 6l12 12M18 6L6 18',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
 out:'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11',mail:'M3 6h18v12H3zM3 7l9 6 9-6',key:'M14 3a5 5 0 1 0 2.5 9.3L19 15v3h3v-3l-5.5-5.5A5 5 0 0 0 14 3z'
};
function icon(name,cls){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.classList.add('acct-ico');if(cls)s.classList.add(cls);
 const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',ICON[name]||'');s.append(p);return s;}
const AV_ICON={default:'sun',leaf:'leaf',bolt:'volt',flask:'flask',star:'star'};
const AV_HUE={default:'#ffcf6b',leaf:'#7ee08f',bolt:'#ffd45c',flask:'#7fd8ff',star:'#ffb86b'};
function avatar(id,size='md'){
 const a=el('span','acct-avatar acct-avatar-'+size);const key=A.AVATARS.includes(id)?id:'default';
 a.style.setProperty('--av',AV_HUE[key]);
 const i=new Image();i.alt='';i.decoding='async';i.src='ico/'+AV_ICON[key]+'.webp';a.append(i);return a;
}
const tr=s=>{try{return typeof L==='function'?L(s):s;}catch{return s;}};   // the game's own en->zh dictionary
function heroName(id){try{return tr((typeof CLASSES!=='undefined'&&CLASSES[id]?.name)||id);}catch{return id;}}
function heroArt(id){const i=new Image();i.alt='';i.decoding='async';i.loading='lazy';i.src='spr/'+id+'.webp';i.onerror=()=>{i.remove();};return i;}
function isBoss(id){try{return typeof ET!=='undefined'&&!!ET[id]?.boss;}catch{return false;}}
function monsterName(id){try{return tr((typeof ET!=='undefined'&&ET[id]?.name)||id);}catch{return id;}}

// ---------------- derived status ----------------
function who(){
 const s=A.state();
 if(s.mode==='signedIn'&&s.account)return {name:s.account.nickname,avatar:s.account.avatarId,signed:true};
 return {name:t('guest'),avatar:'default',signed:false};
}
function chip(){
 const s=A.state();
 if(s.mode==='signedIn'){const m={synced:'cloudSynced',syncing:'cloudSyncing',error:'cloudError',conflict:'cloudConflict',setup:'cloudSetup'}[s.cloud]||'cloudSynced';
  return {key:m,tone:{cloudSynced:'ok',cloudSyncing:'busy',cloudError:'bad',cloudConflict:'warn',cloudSetup:'warn'}[m]};}
 if(s.service==='checking')return {key:'svcChecking',tone:'busy'};
 if(s.service==='unconfigured')return {key:'svcUnconfigured',tone:'off'};
 if(s.service==='offline')return {key:'svcOffline',tone:'bad'};
 return {key:'cloudOff',tone:'local'};
}
function statusChip(){const c=chip(),e=el('span','acct-chip',t(c.key));e.dataset.tone=c.tone;e.prepend(icon(A.state().mode==='signedIn'?'cloud':'device'));return e;}
function sourceTag(kind){const e=el('span','acct-src',t(kind==='device'?'deviceRecord':kind==='demo'?'sample':'cloudRecord'));e.dataset.src=kind;return e;}

// ---------------- badge ----------------
function renderBadge(){
 if(!badge)return;const w=who();badge.replaceChildren();
 badge.append(avatar(w.avatar,'sm'));
 const txt=el('span','acct-badge-text');txt.append(el('strong',null,w.name),statusChip());badge.append(txt);
 if(!w.signed&&A.state().mode!=='pendingVerify'){badge.append(el('span','acct-badge-cta',t('badgeCta')));badge.dataset.guest='1';}else delete badge.dataset.guest;
 badge.setAttribute('aria-label',t('dossier')+': '+w.name);

}

// ---------------- dossier screen ----------------
const TABS=[['overview','tabOverview'],['records','tabRecords'],['collection','tabCollection'],['growth','tabGrowth'],['settings','tabSettings']];
function build(){
 root=el('div','acct-root');root.id='acct';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
 root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();sheet?closeSheet():close();}if(e.key==='Tab')trap(e);});
 root.addEventListener('keyup',e=>e.stopPropagation());
 frame=el('div','acct-frame');
 const head=el('header','acct-head');
 const title=el('h2','acct-title');title.id='acct-title';root.setAttribute('aria-labelledby','acct-title');
 head.append(title,btn('','acct-close',close,{'aria-label':'close'}));head.lastChild.append(icon('x'));
 banner=el('p','acct-demo');banner.hidden=!A.state().demo;
 nav=el('nav','acct-nav');nav.setAttribute('role','tablist');
 body=el('main','acct-body');body.tabIndex=-1;
 sheetHost=el('div','acct-sheet-host');sheetHost.hidden=true;
 toastEl=el('p','acct-toast');toastEl.setAttribute('role','status');
 frame.append(head,banner,nav,body);root.append(frame,sheetHost,toastEl);
 root.addEventListener('pointerdown',e=>{if(e.target===root)close();});
 document.body.append(root);
}
function renderNav(){
 nav.replaceChildren();
 for(const [id,key] of TABS){const b=btn('','acct-tab',()=>{tab=id;renderAll();body.focus({preventScroll:true});},{role:'tab','aria-selected':String(tab===id),'data-tab':id});
  b.append(icon(id),el('span',null,t(key)));nav.append(b);}
}
function renderAll(){
 if(!root||root.hidden)return;
 root.querySelector('#acct-title').textContent=t('dossier');
 root.querySelector('.acct-close').setAttribute('aria-label',t('close'));
 banner.hidden=!A.state().demo;banner.textContent=t('demoBanner');
 renderNav();body.replaceChildren();body.dataset.tab=tab;
 ({overview,records,collection,growth,settings})[tab]();
 if(sheet)renderSheet();
}
function section(title,src){const s=el('section','acct-card');const h=el('h3','acct-card-title',title);if(src)h.append(sourceTag(src));s.append(h);return s;}
function empty(text,ico='lock'){const e=el('div','acct-empty');e.append(icon(ico),el('p',null,text));return e;}

function profileHero(){
 const s=A.state(),w=who(),card=el('section','acct-hero');
 card.append(avatar(w.avatar,'lg'));
 const info=el('div','acct-hero-info');
 info.append(el('h3','acct-hero-name',w.name),statusChip());
 if(w.signed&&s.account?.registeredAt)info.append(el('small','acct-muted',t('joined',date(s.account.registeredAt))));
 if(!w.signed)info.append(el('small','acct-muted',t('guestNote')));
 card.append(info);
 if(!w.signed&&s.mode!=='pendingVerify'){const b=btn(t('signInOrRegister'),'acct-btn acct-primary',()=>openAuth('signIn'));card.append(b);}
 if(s.mode==='pendingVerify'){const b=btn(t('verifyTitle'),'acct-btn',()=>openSheet('verify'));b.prepend(icon('mail'));card.append(b);}
 return card;
}
function runCard(){
 const s=A.state(),c=el('section','acct-card acct-run');
 c.append(el('h3','acct-card-title',t('continueRun')));
 const row=el('div','acct-run-row');
 const cont=btn('','acct-run-btn acct-run-continue',null);cont.append(icon('play'));const ct=el('span');cont.append(ct);
 const nw=btn('','acct-run-btn acct-run-new',()=>{close();H?.soloNew?H.soloNew():H?.route?.('dungeon');});
 const local=H?.soloSave?.();nw.append(icon('plus'));
 const ns=el('span');ns.append(el('strong',null,t('newGame')),el('small',null,t('newGameSub')));nw.append(ns);
 if(local?.status==='ok'){   // local Solo save on this device (no account needed)
  ct.append(el('strong',null,t('continueRun')),el('small',null,H.soloSaveText(local.save)));c.querySelector('.acct-card-title').append(sourceTag('device'));
  cont.onclick=()=>{close();H.soloContinue();};
 }else if(s.demo){
  A.activeRun().then(r=>{if(!r.ok||!r.data)return;const d=r.data;ct.replaceChildren(el('strong',null,t('continueRun')),el('small',null,t('runFrom',d.chapter,d.stage,heroName(d.hero))+' · '+t('savedAt',when(d.savedAt))));});
  cont.onclick=()=>toast(t('err_demo'));ct.append(el('strong',null,t('continueRun')));
 }else{
  cont.disabled=true;cont.setAttribute('aria-disabled','true');
  ct.append(el('strong',null,t('continueRun')),el('small',null,local?.status==='corrupt'||local?.status==='incompatible'?t('runBroken'):t('runNoneLocal')));
 }
 row.append(cont,nw);c.append(row);return c;
}
function quickTiles(){
 const demo=A.state().demo,d=demo?{monsters:{gob:{seen:40,kills:38},blob:{seen:22,kills:22},bot:{seen:12,kills:9},baron:{seen:1,kills:1}},items:[1,2,3],seeds:1240}:A.device(),c=el('section','acct-card acct-wide');
 const h=el('h3','acct-card-title',t('tabCollection'));h.append(sourceTag(A.state().demo?'demo':'device'));c.append(h);
 const g=el('div','acct-tiles');
 const mons=Object.values(d.monsters).filter(m=>m&&(m.seen||m.kills)).length,kills=Object.values(d.monsters).reduce((a,m)=>a+(Number(m?.kills)||0),0);
 const tile=(n,l)=>{const e=el('div','acct-tile');e.append(el('strong',null,String(n)),el('small',null,l));g.append(e);};
 tile(mons,zh()?'已发现怪物':'Monsters found');tile(kills,zh()?'累计击败':'Defeats');tile(d.items.length,zh()?'获得物品':'Items acquired');tile(d.seeds??'—',zh()?'种子':'Seeds');
 c.append(g);return c;
}
function overview(){
 const s=A.state();
 body.append(profileHero(),runCard());
 if(s.mode!=='signedIn'){const g=el('section','acct-card acct-guest');g.append(el('h3','acct-card-title',t('guestCard')),el('p','acct-muted',s.service==='unconfigured'||s.service==='offline'?t('svcCardSub'):t('guestCardSub')));body.append(g);}
 body.append(quickTiles());
}
async function cloudList(fetcher,render,host){
 const s=A.state();
 if(s.demo){const r=await fetcher();if(r.ok&&r.data)render(r.data);return;}
 host.append(empty(s.mode==='signedIn'?t('soonSigned'):t('soonGuest'),'cloud'));
}
function records(){
 const s=A.state(),src=s.demo?'demo':s.mode==='signedIn'?'cloud':null;
 const pve=section(t('pveTitle'),src),pvp=section(t('pvpTitle'),src),hero=section(t('heroTitle'),src);
 body.append(pve,pvp,hero);
 cloudList(()=>A.progress(),data=>{const l=el('ul','acct-list');for(const c of data.chapters){const li=el('li');li.dataset.ok=String(c.cleared);
   li.append(el('strong',null,t('chapter',c.ch)),el('span','acct-pill',t(c.cleared?'cleared':'notCleared')));if(c.best)li.append(el('small',null,t('best',c.best)+' · '+heroName(c.hero)));l.append(li);}pve.append(l);},pve);
 cloudList(()=>A.matches(),data=>{
  const l=el('ul','acct-list');for(const m of data.pvp){const li=el('li');li.dataset.ok=String(m.result==='win');
   li.append(el('strong',null,m.mode+' · '+heroName(m.hero)),el('span','acct-pill',t(m.result==='win'?'win':'loss')),el('small',null,t('kills',m.kills)+' · '+when(m.at)));l.append(li);}pvp.append(l);
  const g=el('div','acct-heroes');const max=Math.max(1,...data.heroes.map(h=>h.pve+h.pvp));
  for(const h of data.heroes){const r=el('div','acct-hero-row');const pic=el('span','acct-hero-pic');pic.append(heroArt(h.hero));
   const bar=el('span','acct-bar');const fill=el('i');fill.style.width=Math.round((h.pve+h.pvp)/max*100)+'%';bar.append(fill);
   const meta=el('span','acct-hero-meta');meta.append(el('strong',null,heroName(h.hero)),el('small',null,t('pveRuns',h.pve)+' · '+t('pvpRuns',h.pvp)));
   r.append(pic,meta,bar);g.append(r);}hero.append(g);
 },pvp);
 if(!s.demo&&!pvp.querySelector('.acct-empty'))0;
 if(!s.demo)hero.append(empty(s.mode==='signedIn'?t('soonSigned'):t('soonGuest'),'cloud'));
}
function collection(){
 const s=A.state(),d=A.device();
 const demo=s.demo?{monsters:{gob:{seen:40,kills:38},blob:{seen:22,kills:22},bot:{seen:12,kills:9},baron:{seen:1,kills:1}}}:null;
 const mons=demo?demo.monsters:d.monsters;
 const catalog=window.HqDungeonCatalog?.()||Object.keys(mons).map(id=>({id,name:monsterName(id)}));
 const ms=section(t('monstersTitle'),s.demo?'demo':'device');
 const found=catalog.filter(m=>mons[m.id]?.seen||mons[m.id]?.kills).length;
 ms.append(el('p','acct-muted',t('discovered',found,catalog.length)));
 const grid=el('div','acct-bestiary');
 const list=catalog.slice().sort((a,b)=>Number(isBoss(a.id))-Number(isBoss(b.id)));
 for(const m of list){const r=mons[m.id],known=!!(r?.seen||r?.kills);const card=el('div','acct-beast');card.dataset.known=String(known);if(isBoss(m.id))card.dataset.boss='true';
  const pic=el('span','acct-beast-pic');const im=new Image();im.alt='';im.loading='lazy';im.src='mon/'+m.id+'.webp';im.onerror=()=>im.remove();pic.append(im);
  card.append(pic,el('strong',null,known?monsterName(m.id):t('unknownMonster')));
  if(isBoss(m.id))card.append(el('span','acct-pill acct-boss',t('boss')));
  card.append(el('small',null,known?t('encounters',r.seen||0,r.kills||0):'???'));grid.append(card);}
 if(!catalog.length)ms.append(empty(t('notTracked'),'device'));else ms.append(grid);
 body.append(ms);
 const gs=section(t('gearTitle'),s.demo?'demo':'device');
 const items=s.demo?[{name:'回弹齿轮',count:1,kind:'relic'},{name:'静电斗篷',count:1,kind:'relic'},{name:'Solar Vest',count:3,kind:'gear'}]:d.items;
 if(!items.length)gs.append(empty(t('noItems'),'collection'));
 else{const g=el('div','acct-items');for(const it of items.slice().reverse()){const c=el('div','acct-item');c.dataset.kind=it.kind||'';c.append(el('strong',null,it.name),el('small',null,'×'+(it.count||1)));g.append(c);}gs.append(g);}
 body.append(gs);
}
function growth(){
 const s=A.state(),d=A.device();
 const seeds=section(t('seedsTitle'),s.demo?'demo':'device');
 const n=s.demo?1240:d.seeds;
 const big=el('div','acct-seeds');big.append(el('strong',null,n==null?'—':String(n)),el('small',null,n==null?t('seedsNone'):t('seedsBalance')));seeds.append(big);
 body.append(seeds);
 const g=section(t('growthTitle'),s.demo?'demo':s.mode==='signedIn'?'cloud':null);
 if(s.demo){A.progress().then(r=>{if(!r.ok)return;const l=el('div','acct-growth');for(const x of r.data.growth){const row=el('div','acct-grow');const pips=el('span','acct-pips');
   for(let i=0;i<x.max;i++){const p=el('i');if(i<x.lv)p.dataset.on='1';pips.append(p);}row.append(el('strong',null,x.name),pips,el('small',null,t('lv',x.lv,x.max)));l.append(row);}g.append(l);});}
 else g.append(empty(s.mode==='signedIn'?t('soonSigned'):t('soonGuest'),'growth'));
 body.append(g);
}
function settings(){
 const s=A.state();
 if(s.mode!=='signedIn'){
  body.append(profileHero());
  const c=section(t('security'));c.append(empty(s.service==='unconfigured'?t('err_unavailable'):t('guestCardSub'),'lock'));body.append(c);return;
 }
 const a=s.account||{};
 // profile editor
 const p=section(t('profile'));
 const form=el('form','acct-form');form.noValidate=true;
 const nickId='acct-nick-edit';const lab=el('label',null,t('nickname'));lab.htmlFor=nickId;
 const nick=el('input','acct-input');nick.id=nickId;nick.maxLength=24;nick.value=a.nickname||'';nick.autocomplete='nickname';
 const pick=avatarPicker(a.avatarId||'default');
 const err=el('p','acct-error');err.setAttribute('role','alert');
 const save=btn(t('save'),'acct-btn acct-primary');save.type='submit';
 form.append(lab,nick,el('small','acct-muted',t('nickRule')),el('span','acct-label',t('avatar')),pick.el,err,save);
 form.onsubmit=async e=>{e.preventDefault();err.textContent='';
  if(!A.validNickname(nick.value)){err.textContent=t('err_nick');nick.focus();return;}
  save.disabled=true;const r=await A.updateProfile({nickname:nick.value,avatarId:pick.value()});save.disabled=false;
  if(!r.ok){err.textContent=t('err_'+r.code);return;}
  if(r.status==='conflict')openSheet('conflict',{mine:{nickname:nick.value,avatarId:pick.value()},server:r.server});
  else toast(t('saved'));
 };
 p.append(form);body.append(p);
 // synced preferences (read only view of what the server holds)
 const pr=section(zh()?'已同步的偏好':'Synced preferences',s.demo?'demo':'cloud');const st=a.settings||{};
 const dl=el('dl','acct-prefs');const row=(k,v)=>{dl.append(el('dt',null,t(k)),el('dd',null,v));};
 row('lang',st.language==='zh'?'中文':'English');row('volume',String(st.volume??'—'));row('shake',t(st.screenShake?'on':'off'));row('nums',t(st.damageNumbers?'on':'off'));
 pr.append(dl);body.append(pr);
 // security
 const sec=section(t('security'));
 const rs=btn('','acct-row-btn',()=>openSheet('forgot',{email:s.email}));rs.append(icon('key'));const rt=el('span');rt.append(el('strong',null,t('resetPw')),el('small',null,t('resetPwSub')));rs.append(rt);
 const so=btn('','acct-row-btn',()=>openSheet('signOut'));so.append(icon('out'));const st2=el('span');st2.append(el('strong',null,t('signOut')),el('small',null,t('signOutSub')));so.append(st2);
 sec.append(rs,so);body.append(sec);
 const dz=section(t('danger'));dz.classList.add('acct-danger');
 const del=btn(t('deleteAcc'),'acct-btn acct-danger-btn');del.disabled=true;del.setAttribute('aria-describedby','acct-del-note');
 const note=el('small','acct-muted',t('deleteSoon'));note.id='acct-del-note';dz.append(del,note);body.append(dz);
}
function avatarPicker(current){
 let v=current;const g=el('div','acct-avatars');g.setAttribute('role','radiogroup');g.setAttribute('aria-label',t('avatar'));
 const paint=()=>{for(const b of g.children){const on=b.dataset.id===v;b.setAttribute('aria-checked',String(on));b.tabIndex=on?0:-1;}};
 A.AVATARS.forEach(id=>{const b=btn('','acct-av-opt',()=>{v=id;paint();},{role:'radio','data-id':id,'aria-label':id});b.append(avatar(id,'md'));
  b.onkeydown=e=>{const i=A.AVATARS.indexOf(v);if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();v=A.AVATARS[(i+1)%A.AVATARS.length];paint();g.querySelector('[aria-checked=true]').focus();}
   if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();v=A.AVATARS[(i+A.AVATARS.length-1)%A.AVATARS.length];paint();g.querySelector('[aria-checked=true]').focus();}};
  g.append(b);});
 paint();return {el:g,value:()=>v};
}

// ---------------- sheets (auth, verify, reset, setup, import, conflict, sign out) ----------------
let sheetData={};
function openAuth(mode){const s=A.state();if(s.service!=='ready'&&!s.demo){openSheet('unavailable');return;}openSheet('auth',{mode});}
function openSheet(name,data={}){sheet=name;sheetData=data;renderSheet();}
function closeSheet(){if(!sheet&&sheetHost?.hidden)return;sheet=null;sheetHost.hidden=true;sheetHost.replaceChildren();frame.inert=false;const f=sheetFocus&&root.contains(sheetFocus)?sheetFocus:body;sheetFocus=null;f.focus?.({preventScroll:true});}
function field(label,type,attrs={}){
 const id='acct-f-'+Math.random().toString(36).slice(2,8);const w=el('div','acct-field');const l=el('label',null,label);l.htmlFor=id;
 const i=el('input','acct-input');i.id=id;i.type=type;for(const k in attrs)i.setAttribute(k,attrs[k]);w.append(l);
 if(type==='password'){const box=el('div','acct-pw');const tg=btn(t('show'),'acct-pw-toggle',()=>{const on=i.type==='password';i.type=on?'text':'password';tg.textContent=t(on?'hide':'show');});box.append(i,tg);w.append(box);}else w.append(i);
 return {w,i};
}
function renderSheet(){
 if(!sheet)return;
 if(!sheetHost.hidden&&sheetHost.dataset.sheet===sheet&&sheetHost.dataset.lang===String(zh()))return;   // keep typed input
 if(sheetHost.hidden)sheetFocus=document.activeElement;
 sheetHost.replaceChildren();sheetHost.hidden=false;sheetHost.dataset.sheet=sheet;sheetHost.dataset.lang=String(zh());frame.inert=true;
 const card=el('div','acct-sheet');card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');
 const x=btn('','acct-close acct-sheet-close',closeSheet,{'aria-label':t('close')});x.append(icon('x'));card.append(x);
 const err=el('p','acct-error');err.setAttribute('role','alert');
 const show=code=>{err.textContent=t('err_'+code);};
 const head=(title,sub,ico)=>{const h=el('div','acct-sheet-head');if(ico){const b=el('span','acct-sheet-ico');b.append(icon(ico));h.append(b);}h.append(el('h3',null,title));if(sub)h.append(el('p','acct-muted',sub));card.append(h);};
 const busy=async(b,fn)=>{b.disabled=true;b.dataset.busy='1';try{return await fn();}finally{b.disabled=false;delete b.dataset.busy;}};
 const valid=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
 if(sheet==='unavailable'){
  head(t('svcUnconfigured'),t('svcCardSub'),'device');
  card.append(btn(t('playAsGuest'),'acct-btn acct-primary',closeSheet));
 }else if(sheet==='auth'){
  const mode=sheetData.mode||'signIn';
  const seg=el('div','acct-seg');seg.setAttribute('role','tablist');
  for(const m of ['signIn','register']){const b=btn(t(m),'acct-seg-btn',()=>{sheetData.mode=m;sheetHost.dataset.sheet='';renderSheet();},{role:'tab','aria-selected':String(m===mode)});seg.append(b);}
  card.append(seg);
  const form=el('form','acct-form');form.noValidate=true;
  const em=field(t('email'),'email',{autocomplete:'email',inputmode:'email',autocapitalize:'off',spellcheck:'false'});
  const pw=field(t('password'),'password',{autocomplete:mode==='signIn'?'current-password':'new-password'});
  form.append(em.w,pw.w);let pw2;
  if(mode==='register'){pw2=field(t('password2'),'password',{autocomplete:'new-password'});form.append(el('small','acct-muted',t('pwHint')),pw2.w);}
  const go=btn(t(mode==='signIn'?'signIn':'register'),'acct-btn acct-primary');go.type='submit';form.append(err,go);
  if(mode==='signIn')form.append(btn(t('forgot'),'acct-link',()=>openSheet('forgot',{email:em.i.value})));
  form.onsubmit=async e=>{e.preventDefault();err.textContent='';
   const email=em.i.value.trim(),pass=pw.i.value;
   if(!valid(email)){show('email');em.i.focus();return;}
   if(mode==='register'){if(pass.length<8){show('short');pw.i.focus();return;}if(pass!==pw2.i.value){show('mismatch');pw2.i.focus();return;}}
   const r=await busy(go,()=>mode==='signIn'?A.signIn(email,pass):A.signUp(email,pass));
   if(!r.ok){if(r.code==='pending'||r.code==='unverified'){openSheet('verify');return;}show(r.code);return;}
   afterAuth();
  };
  card.append(form,btn(t('playAsGuest'),'acct-link acct-guest-link',closeSheet));
  requestAnimationFrame(()=>em.i.focus());
 }else if(sheet==='verify'){
  head(t('verifyTitle'),t('verifySub',A.state().email||'—'),'mail');
  const rb=btn(t('resend'),'acct-btn');rb.onclick=async()=>{const r=await busy(rb,()=>A.resendVerification());if(r.ok)toast(t('resent'));else show(r.code);};
  card.append(err,rb,btn(t('playAsGuest'),'acct-link acct-guest-link',closeSheet));
 }else if(sheet==='forgot'){
  head(t('forgotTitle'),t('forgotSub'),'key');
  const form=el('form','acct-form');form.noValidate=true;const em=field(t('email'),'email',{autocomplete:'email',inputmode:'email'});em.i.value=sheetData.email||'';
  const go=btn(t('sendLink'),'acct-btn acct-primary');go.type='submit';const done=el('p','acct-ok');done.setAttribute('role','status');
  form.append(em.w,err,done,go);
  form.onsubmit=async e=>{e.preventDefault();err.textContent='';done.textContent='';const v=em.i.value.trim();if(!valid(v)){show('email');return;}
   const r=await busy(go,()=>A.requestReset(v));if(r.ok)done.textContent=t('forgotDone');else show(r.code);};
  card.append(form);
 }else if(sheet==='recovery'){
  head(t('recoveryTitle'),t('pwHint'),'lock');
  const form=el('form','acct-form');form.noValidate=true;const p1=field(t('password'),'password',{autocomplete:'new-password'}),p2=field(t('password2'),'password',{autocomplete:'new-password'});
  const go=btn(t('recoverySave'),'acct-btn acct-primary');go.type='submit';form.append(p1.w,p2.w,err,go);
  form.onsubmit=async e=>{e.preventDefault();err.textContent='';if(p1.i.value.length<8){show('short');return;}if(p1.i.value!==p2.i.value){show('mismatch');return;}
   const r=await busy(go,()=>A.updatePassword(p1.i.value));if(r.ok){closeSheet();toast(t('saved'));}else show(r.code);};
  card.append(form);
 }else if(sheet==='setup'){
  head(t('setupTitle'),t('setupSub'),'overview');
  const form=el('form','acct-form');form.noValidate=true;const nk=field(t('nickname'),'text',{maxlength:'24',autocomplete:'nickname'});
  const pick=avatarPicker('leaf');const go=btn(t('setupGo'),'acct-btn acct-primary');go.type='submit';
  form.append(nk.w,el('small','acct-muted',t('nickRule')),el('span','acct-label',t('avatar')),pick.el,err,go);
  form.onsubmit=async e=>{e.preventDefault();err.textContent='';if(!A.validNickname(nk.i.value)){show('nick');return;}
   const r=await busy(go,()=>A.setupProfile(nk.i.value,pick.value()));if(!r.ok){show(r.code);return;}openSheet('import');};
  card.append(form);
 }else if(sheet==='import'){
  head(t('importTitle'),t('importSub'),'device');
  const table=el('div','acct-compare');card.append(table,err);
  const go=btn(t('importNow'),'acct-btn acct-primary'),skip=btn(t('importSkip'),'acct-btn',closeSheet);go.disabled=true;card.append(go,skip);
  A.guestPreview().then(r=>{
   if(!r.ok){show(r.code);return;}const res=r.result||{};
   if(res.status==='already_imported'){closeSheet();return;}
   const rows=[['lang','language',v=>v==='zh'?'中文':'English'],['volume','volume',String],['shake','screenShake',v=>t(v?'on':'off')],['nums','damageNumbers',v=>t(v?'on':'off')]];
   table.append(el('span'),el('strong',null,t('current')),el('strong',null,t('incoming')));
   for(const [k,f,fmt] of rows){const a=res.current?.[f],b=res.incoming?.[f];table.append(el('span',null,t(k)),el('span',null,fmt(a)),el('span',a!==b?'acct-diff':null,fmt(b)));}
   go.disabled=false;go.onclick=async()=>{const x=await busy(go,()=>A.guestApply(res.revision));if(!x.ok){show(x.code);return;}
    if(x.result?.status==='conflict'){show('unknown');return;}closeSheet();toast(t('saved'));};
  });
 }else if(sheet==='conflict'){
  head(t('conflictTitle'),t('conflictSub'),'cloud');
  const srv=sheetData.server||{},mine=sheetData.mine||{};const cmp=el('div','acct-compare');
  cmp.append(el('span'),el('strong',null,zh()?'另一台设备':'Other device'),el('strong',null,zh()?'你的修改':'Your change'));
  cmp.append(el('span',null,t('nickname')),el('span',null,srv.nickname||''),el('span','acct-diff',mine.nickname||''));
  const a1=el('span');a1.append(avatar(srv.avatarId,'sm'));const a2=el('span','acct-diff');a2.append(avatar(mine.avatarId,'sm'));cmp.append(el('span',null,t('avatar')),a1,a2);
  card.append(cmp,err);
  card.append(btn(t('keepServer'),'acct-btn',()=>{A.acceptServer(srv);closeSheet();}));
  const ap=btn(t('applyMine'),'acct-btn acct-primary');ap.onclick=async()=>{A.acceptServer(srv);const r=await busy(ap,()=>A.updateProfile(mine));if(!r.ok){show(r.code);return;}if(r.status==='conflict'){sheetData.server=r.server;sheetHost.dataset.sheet='';renderSheet();return;}closeSheet();toast(t('saved'));};
  card.append(ap);
 }else if(sheet==='signOut'){
  head(t('signOutTitle'),t('signOutSub'),'out');
  const go=btn(t('signOutConfirm'),'acct-btn acct-primary');go.onclick=async()=>{await busy(go,()=>A.signOut());closeSheet();tab='overview';renderAll();};
  card.append(go,btn(t('cancel'),'acct-btn',closeSheet));
 }
 sheetHost.append(card);
 requestAnimationFrame(()=>{if(!card.contains(document.activeElement))(card.querySelector('input,button.acct-primary')||card.querySelector('button'))?.focus({preventScroll:true});});
}
function afterAuth(){const s=A.state();if(s.mode==='pendingVerify'){openSheet('verify');return;}if(s.mode==='signedIn'&&!s.account){openSheet('setup');return;}closeSheet();renderAll();}

// ---------------- open / close / focus ----------------
function trap(e){
 const scope=sheet?sheetHost:frame;const f=[...scope.querySelectorAll('button:not([disabled]),input,[tabindex="0"]')].filter(x=>x.offsetParent!==null);
 if(!f.length)return;const first=f[0],last=f[f.length-1];
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
}
function open(which){
 if(!root)build();
 lastFocus=document.activeElement;tab=which&&TABS.some(x=>x[0]===which)?which:tab;
 root.hidden=false;document.documentElement.dataset.acctOpen='1';H?.audio?.('cf_tablet',.25);renderAll();
 requestAnimationFrame(()=>root.querySelector('.acct-tab[aria-selected=true]')?.focus({preventScroll:true}));
 const s=A.state();if(s.mode==='recovery')openSheet('recovery');else if(s.mode==='signedIn'&&!s.account&&s.cloud==='setup')openSheet('setup');
}
function close(){if(!root)return;closeSheet();root.hidden=true;delete document.documentElement.dataset.acctOpen;if(!maybeGate())(badge||document.body).focus?.({preventScroll:true});}

// ---------------- check-in gate ----------------
// Shown once per page load when the HQ appears and the player is not signed in. It has no close button and ignores Esc:
// the player must sign in, create an account, or explicitly choose guest. Automated browsers skip it unless ?accountGate=1.
const GATE_ON=/[?&]accountGate=1/.test(location.search)||(!navigator.webdriver&&!/[?&]accountGate=0/.test(location.search));
function needGate(){const s=A.state();return GATE_ON&&!gateDone&&!s.demo&&s.mode!=='signedIn'&&s.mode!=='recovery'&&s.service!=='checking';}
function lobbyVisible(){try{return !!window.InteractiveHeroLobby?.snapshot?.().visible;}catch{return false;}}
function maybeGate(){if(!needGate()||!lobbyVisible()||(root&&!root.hidden)){if(gate&&!gate.hidden&&!needGate())hideGate();return false;}showGate();return true;}
function hideGate(){if(gate){gate.hidden=true;delete document.documentElement.dataset.acctGate;}}
function showGate(){
 if(!gate){gate=el('div','acct-gate');gate.id='acct-gate';gate.setAttribute('role','dialog');gate.setAttribute('aria-modal','true');gate.setAttribute('aria-labelledby','acct-gate-title');
  gate.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')e.preventDefault();if(e.key==='Tab'){const f=[...gate.querySelectorAll('button:not([disabled])')];if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});
  gate.addEventListener('keyup',e=>e.stopPropagation());document.body.append(gate);}
 const s=A.state(),open_=s.service==='ready';
 const card=el('section','acct-gate-card');
 const crest=el('div','acct-gate-crest');crest.append(avatar('default','xl'));
 const head=el('div','acct-gate-head');head.append(el('p','acct-gate-kicker',t('gateKicker')),el('h2','acct-gate-title',t('gateTitle')),el('p','acct-gate-sub',t('gateSub')));head.querySelector('h2').id='acct-gate-title';
 const perks=el('ul','acct-gate-perks');for(const [k,i] of [['gateB1','play'],['gateB2','records'],['gateB3','collection']]){const li=el('li');li.append(icon(i),el('span',null,t(k)));perks.append(li);}
 const acts=el('div','acct-gate-acts');
 const go=m=>{gateDone=true;hideGate();H?.audio?.('cf_tablet',.3);open('overview');openAuth(m);};
 const bIn=btn(t('signIn'),'acct-btn acct-primary acct-gate-main',()=>go('signIn')),bReg=btn(t('gateRegister'),'acct-btn acct-gate-reg',()=>go('register'));
 if(!open_){bIn.disabled=true;bReg.disabled=true;}
 const bGuest=btn(t('gateGuest'),'acct-gate-guest',()=>{gateDone=true;hideGate();H?.audio?.('cf_tablet',.25);badge?.focus?.({preventScroll:true});});
 acts.append(bIn,bReg);
 if(!open_){const n=el('p','acct-chip acct-gate-closed',t('gateClosed'));n.dataset.tone='off';n.prepend(icon('lock'));acts.append(n);}
 acts.append(bGuest,el('small','acct-gate-note',t('gateGuestNote')));
 card.append(crest,head,perks,acts);gate.replaceChildren(card);
 gate.hidden=false;document.documentElement.dataset.acctGate='1';
 requestAnimationFrame(()=>(open_?bIn:bGuest).focus({preventScroll:true}));
}
let toastTimer=0;function toast(m){if(!toastEl)return;toastEl.textContent=m;toastEl.dataset.on='1';clearTimeout(toastTimer);toastTimer=setTimeout(()=>{delete toastEl.dataset.on;},2600);}

// ---------------- lobby integration ----------------
function attach(hooks){
 H=hooks;A.ready();
 addEventListener('keydown',e=>{if(root&&!root.hidden&&e.key==='Escape'&&!root.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();sheet?closeSheet():close();}},true);
 if(!document.querySelector('link[data-acct-css]')){const l=document.createElement('link');l.rel='stylesheet';l.href='lobby/account.css';l.dataset.acctCss='';document.head.append(l);}
 badge=document.createElement('button');badge.type='button';badge.id='acct-badge';badge.onclick=()=>open('overview');
 hooks.root.append(badge);
 // A late web font or language change can resize the shortcut after the first paint.
 const shortcut=hooks.root.querySelector('#lobby-shortcut-toggle');
 if(shortcut){
  const align=()=>{const w=shortcut.getBoundingClientRect().width;if(w>0)badge.style.setProperty('--acct-toggle-w',(Math.ceil(w)+10)+'px');};
  align();new ResizeObserver(align).observe(shortcut);
 }
setInterval(()=>{if(!gateDone&&(!gate||gate.hidden))maybeGate();else if(gate&&!gate.hidden&&!lobbyVisible())hideGate();},400);
 unsub=A.on(s=>{renderBadge();if(gate&&!gate.hidden){needGate()?showGate():hideGate();}if(root&&!root.hidden){renderAll();if(s.mode==='recovery'&&sheet!=='recovery')openSheet('recovery');}});
 // Arriving from an email link (verify or password recovery): open the dossier so the player lands on the right sheet.
 if(/[#&?](access_token|code|type=recovery|token_hash)=/.test(location.href))A.ready().then(()=>open('overview'));
}
// Buttons the lobby places in its own station popups.
function stationButtons(which){
 const s=A.state(),out=[];
 if(which==='settings')out.push([s.mode==='signedIn'?t('dossier'):t('signInOrRegister'),()=>open(s.mode==='signedIn'?'overview':'overview')]);
 return out;
}
window.SmogAccountUI=Object.freeze({attach,open,close,previewSheet:name=>{if(A.state().demo){open('overview');openSheet(name,{mode:name==='register'?'register':'signIn'});}},isOpen:()=>(!!root&&!root.hidden)||(!!gate&&!gate.hidden),gateOpen:()=>!!gate&&!gate.hidden,refresh:()=>{renderBadge();renderAll();},stationButtons,
 runSummary:()=>{const s=A.state(),l=H?.soloSave?.();return l?.status==='ok'?'local':s.demo?'demo':s.mode==='signedIn'?'soon':'guest';},t});
})();
