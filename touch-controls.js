/* Touch controls for phones and tablets (2026-12-11).
   Layout follows the usual mobile action-game convention (floating joystick on the left, a big attack button
   bottom-right with the skills on an arc around it, ultimate on top of the arc).
   It only presses the same actions as the keyboard (DEV.solo / DEV.menu), so LAYOUTS / KEYLAB / MENUMAP are untouched.
   On by default for touch-first devices ((pointer:coarse) or (hover:none)); ?touch=1 forces it on, ?touch=0 off. */
(function(){
'use strict';
const q=new URLSearchParams(location.search);
const forced=q.get('touch');
const touchFirst=()=>matchMedia('(pointer:coarse)').matches||matchMedia('(hover:none)').matches;
let on=forced==='1'||(forced!=='0'&&touchFirst());
const zh=()=>typeof LANG!=='undefined'&&LANG==='zh';
const T=(en,cn)=>zh()?cn:en;

// ---------- layout: positions around the attack button, in "u" units (u = 1 on a 390 px tall phone) ----------
const RING=100, OUTER=172;
const pol=(deg,r)=>[Math.cos(deg*Math.PI/180)*r,-Math.sin(deg*Math.PI/180)*r];
const SLOTS_UI=[ // id, action, angle, radius, size
 ['light','light',0,0,80],
 ['heavy','heavy',196,RING,50],
 ['gale','gale',162,RING,50],
 ['root','root',128,RING,50],
 ['vac','vac',94,RING,50],
 ['beam','beam',60,RING,50],
 ['dash','dash',186,OUTER,56],
 ['jump','jump',152,OUTER,48],
 ['ult','ult',114,OUTER,60],
 ['interact',null,72,OUTER,54],
];
const KEYS={light:'J',heavy:'K',gale:'Q',root:'E',vac:'R',beam:'F',dash:'L',jump:'␣',ult:'I',grab:'U',taunt:'T',parry:'O'};

let root,stickZone,stickBase,stickKnob,cluster,btn={},mini,pauseBtn,pauseMenu,qte,join,rotate,u=1;
const css=`
#tc{position:fixed;inset:0;z-index:900;pointer-events:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font-family:system-ui,"PingFang SC","Microsoft YaHei",sans-serif}
#tc[hidden],#tc [hidden]{display:none!important}
#tc .zone{position:absolute;left:0;bottom:0;width:44%;height:72%;pointer-events:auto;touch-action:none}
#tc .base{position:absolute;width:calc(124px*var(--u));height:calc(124px*var(--u));margin:calc(-62px*var(--u)) 0 0 calc(-62px*var(--u));border-radius:50%;
 background:radial-gradient(circle,#0f2a30aa 0,#0f2a3066 60%,#0f2a3022 100%);border:2px solid #b9ece066;transition:opacity .15s;opacity:.55}
#tc .base.live{opacity:1;transition:none}
#tc .knob{position:absolute;left:50%;top:50%;width:calc(54px*var(--u));height:calc(54px*var(--u));margin:calc(-27px*var(--u));border-radius:50%;
 background:radial-gradient(circle at 40% 35%,#e9fff7,#9fdccb 60%,#5fa898);box-shadow:0 2px 8px #0008}
#tc .cl{position:absolute;right:calc(92px*var(--u));bottom:calc(82px*var(--u));width:0;height:0}
#tc .b{position:absolute;border-radius:50%;pointer-events:auto;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;text-align:center;line-height:1.05;
 color:#f2fffa;background:radial-gradient(circle at 50% 30%,#2b5560ee,#14303aee 70%);border:2px solid #9fd6c6aa;box-shadow:0 3px 10px #0009;overflow:hidden}
#tc .b .k{font-weight:900;font-size:calc(15px*var(--u));pointer-events:none}
#tc .b .n{font-weight:700;font-size:calc(8.5px*var(--u));opacity:.92;max-width:88%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none}
#tc .b .c{font:800 calc(7px*var(--u)) system-ui;color:#bfe9da;pointer-events:none;min-height:1em}
#tc .b .c.low{color:#ff9a8a}
#tc .b .cd{position:absolute;inset:0;border-radius:50%;pointer-events:none;background:conic-gradient(#000a calc(var(--f)*1turn),transparent 0)}
#tc .b .s{position:absolute;inset:0;display:grid;place-items:center;font:900 calc(17px*var(--u)) system-ui;color:#fff;pointer-events:none;text-shadow:0 1px 3px #000}#tc .b .s:empty{display:none}#tc .b.cool .k,#tc .b.cool .n,#tc .b.cool .c{opacity:.35}
#tc .b.down{filter:brightness(1.45);transform:scale(.93)}
#tc .b.lock{filter:grayscale(1) brightness(.55)}
#tc .b.light{background:radial-gradient(circle at 50% 30%,#d7863a,#8c3f12 75%);border-color:#ffd59b}
#tc .b.light .k{font-size:calc(24px*var(--u))}#tc .b.light .c,#tc .b.heavy .c,#tc .b.dash .c,#tc .b.jump .c,#tc .b.interact .c{display:none}
#tc .b.ult{border-color:#ffd84a;background:radial-gradient(circle at 50% 30%,#6c5513,#2c2208 75%)}
#tc .b.ult.ready{box-shadow:0 0 calc(14px*var(--u)) #ffd84acc,0 3px 10px #0009}
#tc .b.dash{background:radial-gradient(circle at 50% 30%,#3c6d92,#17324a 75%)}
#tc .b.interact{background:radial-gradient(circle at 50% 30%,#4aa36f,#1d5034 75%);border-color:#bff5c9;animation:tcpulse 1s infinite alternate}
@keyframes tcpulse{to{box-shadow:0 0 calc(16px*var(--u)) #9ff0b0}}
#tc .top{position:absolute;right:calc(10px*var(--u));top:calc(8px*var(--u));display:flex;gap:calc(6px*var(--u));pointer-events:none}
#tc .mini{position:absolute;right:calc(12px*var(--u));top:calc(56px*var(--u));display:flex;gap:calc(6px*var(--u))}
#tc .sq{pointer-events:auto;touch-action:none;min-width:calc(40px*var(--u));height:calc(40px*var(--u));border-radius:calc(10px*var(--u));border:1.5px solid #9fd6c6aa;
 background:#14303add;color:#f2fffa;font:800 calc(12px*var(--u)) system-ui;display:grid;place-items:center;padding:0 calc(6px*var(--u))}
#tc .menu{position:absolute;inset:0;display:grid;place-content:center;gap:calc(12px*var(--u));pointer-events:auto;background:#0008}
#tc .menu button,#tc .join button{pointer-events:auto;font:800 calc(17px*var(--u)) system-ui;color:#f2fffa;background:#1d4450;border:2px solid #9fd6c6;border-radius:calc(12px*var(--u));padding:calc(10px*var(--u)) calc(34px*var(--u))}
#tc .qte{position:absolute;left:50%;bottom:calc(16px*var(--u));transform:translateX(-50%);display:flex;gap:calc(8px*var(--u));pointer-events:none}
#tc .qte .sq{width:calc(54px*var(--u));height:calc(54px*var(--u));font-size:calc(20px*var(--u));border-radius:50%}
#tc .join{position:absolute;left:50%;top:58%;transform:translateX(-50%);display:flex;gap:calc(8px*var(--u));pointer-events:auto}
#tc .join input{font:900 calc(22px*var(--u)) monospace;letter-spacing:.3em;width:calc(170px*var(--u));text-transform:uppercase;text-align:center;border-radius:calc(10px*var(--u));border:2px solid #9fd6c6;background:#0e242b;color:#fff;padding:calc(6px*var(--u))}
#tcRotate{position:fixed;inset:0;z-index:2147483600;display:none;place-content:center;text-align:center;gap:14px;background:#0b171c;color:#e9fff7;font:800 18px system-ui,"PingFang SC","Microsoft YaHei",sans-serif}
#tcRotate i{font-style:normal;font-size:54px;display:block;animation:tcrot 1.6s infinite}
@keyframes tcrot{50%{transform:rotate(90deg)}}
@media (orientation:portrait){body.tc-on #tcRotate{display:grid}}
body.tc-on .dng-mobile{display:none!important}
body.tc-on #interactive-hero-lobby header p{display:none}
body.tc-on{overscroll-behavior:none;touch-action:none}
`;

function el(tag,cls,parent,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;parent&&parent.append(e);return e;}
const press=a=>{if(typeof DEV!=='undefined')devPress(DEV.solo,a);};
const release=a=>{if(typeof DEV!=='undefined')devRelease(DEV.solo,a);};
function menuTap(a){if(typeof DEV==='undefined')return;devPress(DEV.menu,a);setTimeout(()=>devRelease(DEV.menu,a),90);}
function holdButton(b,a,onDown){
 b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();b.setPointerCapture?.(e.pointerId);b.classList.add('down');if(typeof initAudio==='function')initAudio();if(onDown)onDown();else press(a);});
 const up=e=>{b.classList.remove('down');if(!onDown)release(a);};
 b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);
 b.addEventListener('contextmenu',e=>e.preventDefault());
}

function build(){
 if(root)return;
 el('style',null,document.head).textContent=css;
 root=el('div',null,document.body);root.id='tc';root.hidden=true;
 rotate=el('div',null,document.body,'<i>📱</i><span></span>');rotate.id='tcRotate';
 // joystick
 stickZone=el('div','zone',root);stickBase=el('div','base',stickZone);stickKnob=el('div','knob',stickBase);
 let sid=null,ox=0,oy=0;
 const home=()=>{if(!stickZone.clientHeight)return false;stickBase.style.left=(104*u)+'px';stickBase.style.top=(stickZone.clientHeight-96*u)+'px';return true;};
 const setDir=(x,y)=>{
  const max=46*u,m=Math.hypot(x,y),k=m>max?max/m:1;stickKnob.style.transform=`translate(${x*k}px,${y*k}px)`;
  const nx=x/max,ny=y/max,dz=.28;
  if(window.DungeonWorld?.active?.()){window.DungeonWorld.setStick?.(m<max*dz?null:x,m<max*dz?null:y,0);for(const d of ['left','right','up','down'])release(d);return;}
  const want={left:nx<-dz*1.25,right:nx>dz*1.25,up:ny<-dz*1.6,down:ny>dz*1.6};
  for(const d in want){if(want[d]&&!(DEV.solo.held[d]))press(d);else if(!want[d]&&DEV.solo.held[d])release(d);}
 };
 stickZone.addEventListener('pointerdown',e=>{
  if(sid!==null)return;e.preventDefault();sid=e.pointerId;stickZone.setPointerCapture(e.pointerId);if(typeof initAudio==='function')initAudio();
  const r=stickZone.getBoundingClientRect();ox=Math.max(62*u,Math.min(r.width-62*u,e.clientX-r.left));oy=Math.max(62*u,Math.min(r.height-62*u,e.clientY-r.top));
  stickBase.style.left=ox+'px';stickBase.style.top=oy+'px';stickBase.classList.add('live');setDir(e.clientX-r.left-ox,e.clientY-r.top-oy);
 });
 stickZone.addEventListener('pointermove',e=>{if(e.pointerId!==sid)return;const r=stickZone.getBoundingClientRect();setDir(e.clientX-r.left-ox,e.clientY-r.top-oy);});
 const end=e=>{if(e.pointerId!==sid)return;sid=null;stickBase.classList.remove('live');stickKnob.style.transform='';setDir(0,0);home();};
 stickZone.addEventListener('pointerup',end);stickZone.addEventListener('pointercancel',end);stickZone.addEventListener('lostpointercapture',end);
 TC.home=home;
 // action cluster
 cluster=el('div','cl',root);
 for(const [id,act,deg,r,size] of SLOTS_UI){
  const b=el('div','b '+id,cluster,'<div class="cd"></div><span class="c"></span><span class="k"></span><span class="n"></span><span class="s"></span>');
  b.dataset.size=size;b.dataset.deg=deg;b.dataset.r=r;b.dataset.act=id;
  b.querySelector('.k').textContent=KEYS[id]||'';
  if(id==='interact')holdButton(b,null,()=>window.DungeonWorld?.interactNow?.());else holdButton(b,act);
  btn[id]=b;
 }
 // top-right: pause; small extra actions (PvP only)
 const top=el('div','top',root);
 pauseBtn=el('div','sq',top,'II');holdButton(pauseBtn,null,()=>menuTap('pause'));
 mini=el('div','mini',root);
 for(const a of ['grab','taunt','parry']){const b=el('div','sq',mini);b.dataset.act=a;holdButton(b,a);btn[a]=b;}
 pauseMenu=el('div','menu',root);pauseMenu.hidden=true;
 const resume=el('button',null,pauseMenu),quit=el('button',null,pauseMenu);
 resume.onclick=()=>menuTap('pause');quit.onclick=()=>menuTap('back');pauseMenu.resume=resume;pauseMenu.quit=quit;
 // QTE: tap the shown key instead of typing it
 qte=el('div','qte',root);qte.hidden=true;
 for(const a of ['up','down','left','right','light','heavy']){const b=el('div','sq',qte);b.dataset.act=a;holdButton(b,a);}
 // join code entry: a real text field so the phone keyboard opens
 join=el('div','join',root);join.hidden=true;
 const inp=el('input',null,join);inp.maxLength=5;inp.autocapitalize='characters';inp.autocomplete='off';inp.spellcheck=false;inp.enterKeyHint='go';
 const go=el('button',null,join);
 inp.addEventListener('input',()=>{const v=inp.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);inp.value=v;try{typing=v;}catch(e){}});
 inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();menuTap('start');}});
 go.onclick=()=>menuTap('start');join.inp=inp;join.go=go;
 layout();addEventListener('resize',layout);
}
function layout(){
 if(!root)return;
 u=Math.max(.72,Math.min(1.25,Math.min(innerHeight/390,innerWidth/844)*.85));   // 2026-12-11: 15% smaller
 root.style.setProperty('--u',u);
 for(const b of Object.values(btn)){if(!b.dataset.deg)continue;const s=b.dataset.size*u,[x,y]=pol(+b.dataset.deg,b.dataset.r*u);
  Object.assign(b.style,{width:s+'px',height:s+'px',left:(x-s/2)+'px',top:(y-s/2)+'px'});}
 TC.home?.();
}

// ---------- per-frame state ----------
function meP(){if(typeof G==='undefined'||!G||!G.players||!G.players.length)return null;try{if(NET.role)return G.players.find(p=>isMe(p))||null;}catch(e){}return G.players.find(p=>p.keys==='solo')||G.players[0];}
function lobbyOpen(){const l=document.getElementById('interactive-hero-lobby');return !!(l&&!l.hidden);}
let last='';
function frame(){
 requestAnimationFrame(frame);
 if(!on||!root)return;
 rotate.querySelector('span').textContent=T('Turn your device sideways to play','请把手机横过来玩');
 const st=typeof G!=='undefined'&&G?G.state:'';
 const p=meP(),dng=!!window.DungeonWorld?.active?.();
 const overlayUp=!!document.querySelector('.dng-overlay:not([hidden]),.con-overlay:not([hidden])')&&dng&&st!=='play';
 const fight=(st==='play'||st==='pause')&&p&&!lobbyOpen()&&!overlayUp;
 root.hidden=!(fight||st==='joincode');
 const showPad=!!(fight&&st==='play');if(showPad&&stickZone.hidden){stickZone.hidden=false;TC.home?.();}stickZone.hidden=cluster.hidden=mini.hidden=!showPad;
 pauseBtn.hidden=!(fight&&st==='play')||dng;
 pauseMenu.hidden=!(fight&&st==='pause');
 if(!pauseMenu.hidden){pauseMenu.resume.textContent=T('Resume','继续');pauseMenu.quit.textContent=T('Quit to menu','返回主菜单');}
 // join code
 join.hidden=st!=='joincode';
 if(!join.hidden){join.go.textContent=T('Join','加入');if(last!=='joincode'){join.inp.value=typeof typing==='string'?typing:'';join.inp.placeholder='CODE';}}
 last=st;
 if(!fight||st!=='play'){qte.hidden=true;return;}
 // QTE combo prompt
 const qq=p.qte;qte.hidden=!(qq&&!qq.codes);
 if(!qte.hidden){const lab=(typeof QLAB!=='undefined'&&QLAB.solo)||['↑','↓','←','→','J','K'];[...qte.children].forEach((b,i)=>b.textContent=lab[i]);}
 // skill buttons: label, energy, cooldown, lock
 let bar=[];try{bar=skillBar(p);}catch(e){}
 const byId=Object.fromEntries(bar.map(b=>[b[0],b]));
 const runLv=k=>{try{if(G.run&&typeof RUN!=='undefined'&&RUN&&(RUN.co||p===G.players[0]))return k==='ult'?(RUN.ult?1:0):(runSk(p)[k]|0);}catch(e){}return 1;};
 for(const id of ['gale','root','vac','beam','ult']){
  const b=btn[id],s=byId[id];if(!b)continue;b.hidden=!s;if(!s)continue;
  const frac=(()=>{try{return skillFrac(p,s);}catch(e){return 0;}})(),lv=runLv(id),locked=lv===0;
  b.querySelector('.n').textContent=id==='ult'?T('Ult','大招'):s[1];
  const c=b.querySelector('.c'),cost=s[2]||0;c.textContent=locked?'':cost+' EN';c.classList.toggle('low',cost>p.meter);
  b.querySelector('.cd').style.setProperty('--f',locked?0:Math.max(0,Math.min(1,frac)));
  const t=id==='ult'?(pvePolicy?.()?p.pveUltCD:0):(p.netPvECd?.[['gale','root','vac','beam'].indexOf(id)]??p.cds?.[id]);
  b.querySelector('.s').textContent=!locked&&t>0?Math.ceil(t/60)+'s':locked?'🔒':'';
  b.classList.toggle('lock',locked);b.classList.toggle('cool',!locked&&t>0);if(id==='ult')b.classList.toggle('ready',!locked&&frac<=0);
 }
 btn.light.querySelector('.n').textContent=T('Attack','攻击');
 btn.heavy.querySelector('.n').textContent=T('Heavy','重击');
 btn.dash.querySelector('.n').textContent=T('Dash','冲刺');
 btn.jump.querySelector('.n').textContent=T('Jump','跳跃');
 btn.jump.hidden=dng;
 btn.interact.hidden=!(dng&&window.DungeonWorld?.canInteract?.());
 btn.interact.querySelector('.k').textContent=T('Use','交互');
 const pvp=!!G.pvp;
 for(const [a,en,cn] of [['grab','Grab','投技'],['taunt','Taunt','嘲讽'],['parry','Parry','格挡']]){btn[a].textContent=T(en,cn);btn[a].hidden=!pvp;}
}

function enable(){
 if(on&&root)return;on=true;build();document.body.classList.add('tc-on');
}
// hybrid devices: the first real touch turns the controls on (unless ?touch=0)
addEventListener('touchstart',()=>{if(forced!=='0'&&!on)enable();},{passive:true,capture:true});
// first touch: try fullscreen + landscape (ignored where unsupported, e.g. iPhone Safari)
let fsTried=false;
addEventListener('pointerdown',e=>{if(!on||fsTried||e.pointerType!=='touch')return;fsTried=true;
 const d=document.documentElement;if(document.fullscreenElement||!d.requestFullscreen)return;
 d.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{});},{capture:true});

const TC=window.TouchControls={get on(){return on;},enable};
function start(){if(on){build();document.body.classList.add('tc-on');}requestAnimationFrame(frame);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
