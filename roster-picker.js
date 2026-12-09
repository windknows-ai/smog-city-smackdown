/* The roster presents existing game state; it does not own battle or lineup rules. */
'use strict';
// Each edge records one verified PvP interaction from tools/roster-matchup-fixtures.js.
// Derive both directions from a single edge. These are tactical openings, not win rates.
const ROSTER_MATCHUPS=Object.freeze([
 ['newton','jensen','vac','beam','reflect'],
 ['newton','leijun','vac','root','reflect'],
 ['newton','davinci','vac','root','reflect'],
 ['newton','edison','vac','root','reflect'],
 ['davinci','jensen','vac','beam','front'],
 ['davinci','edison','vac','root','front'],
 ['davinci','bolt','vac','root','front'],
 ['bolt','jensen','vac','beam','near'],
 ['mendeleev','davinci','root','vac','rear'],
 ['lincoln','tesla','vac','beam','timed-reflect'],
 ['lincoln','buffett','vac','root','timed-reflect'],
 ['lincoln','jobs','vac','beam','timed-reflect'],
 ['brucelee','zeus','vac','root','parry'],
 ['brucelee','gates','vac','root','parry'],
 ['turing','musk','vac','root','stun'],
 ['turing','confucius','vac','root','stun'],
 ['greta','lubu','vac','beam','half-front'],
 ['greta','mbappe','vac','root','half-front'],
 ['gojo','naruto','vac','root','mitigate'],
 ['odin','wukong','vac','root','shield'],
 ['qin','hawking','vac','root','shield'],
 ['carney','oppenheimer','vac','beam','shield'],
 ['davinci','curie','vac','root','front'],
 ['churchill','washington','vac','gale','mitigate'],
 ['lincoln','shakespeare','vac','root','timed-reflect'],
 ['picasso','vangogh','vac','root','mitigate'],
 ['darwin','ronaldo','beam','root','shield'],
 ['qin','ranger','vac','gale','shield'],
 ['odin','mrbeast','vac','gale','shield'],
 ['lincoln','jackma','vac','root','timed-reflect'],
 ['turing','ponyma','vac','root','stun'],
 ['greta','trump','vac','root','first-front'],
 ['gojo','biden','vac','beam','mitigate'],
 ['davinci','einstein','vac','root','front'],
 ['lincoln','mozart','vac','root','timed-reflect'],
 ['turing','earhart','vac','root','stun'],
 ['gojo','yuan','vac','root','mitigate'],
 ['qin','naiwa','vac','root','shield'],
 ['odin','yuanzhang','vac','gale','shield'],
 ['greta','guanyu','vac','root','half-front'],
 ['turing','wright','vac','gale','stun'],
 ['carney','altman','vac','gale','shield'],
].map(Object.freeze));
const ROSTER_PICKER=(()=>{
 const root=document.createElement('section');root.id='smog-roster';root.hidden=true;root.setAttribute('aria-label','Fighter selection');
 root.innerHTML='<div class="roster-backdrop"></div><header class="roster-top"><button type="button" class="roster-pill" data-back></button><h1 class="roster-heading"></h1><div class="roster-options" data-preview></div><span class="roster-counter"></span></header><section class="roster-spotlight"><span class="roster-idmark" aria-hidden="true"></span><img class="roster-portrait" alt="" draggable="false"></section><div class="roster-panel"><button type="button" class="roster-pill roster-matchup-back" hidden></button><div class="roster-type"></div><h2 class="roster-hero-name"></h2><div class="roster-hero-title"></div><div class="roster-stats"></div><p class="roster-bio"></p><div class="roster-skillbar"></div><div class="roster-skill-text"></div><section class="roster-matchups" aria-labelledby="roster-matchups-title"><h3 id="roster-matchups-title"></h3><p class="roster-matchup-hint"></p><div class="roster-matchup-grid"></div></section></div><section class="roster-rail"><div class="roster-rail-head"></div><div class="roster-window" tabindex="0" aria-label="Scrollable roster"><div class="roster-grid"></div></div></section><footer class="roster-bottom"><div class="roster-options" data-options></div><div class="roster-players"></div><div class="roster-summary"></div><button type="button" class="roster-cta"></button></footer>';
 document.body.append(root);
 const find=s=>root.querySelector(s), back=find('[data-back]'), heading=find('h1'), previews=find('[data-preview]'), counter=find('.roster-counter'), portrait=find('.roster-portrait'), idmark=find('.roster-idmark'), type=find('.roster-type'), heroName=find('h2'), subtitle=find('.roster-hero-title'), stats=find('.roster-stats'), bio=find('.roster-bio'), skillbar=find('.roster-skillbar'), detail=find('.roster-panel'), copy=find('.roster-skill-text'), matchupTitle=find('#roster-matchups-title'), matchupHint=find('.roster-matchup-hint'), matchupGrid=find('.roster-matchup-grid'), inspectBack=find('.roster-matchup-back'), railHead=find('.roster-rail-head'), win=find('.roster-window'), grid=find('.roster-grid'), options=find('[data-options]'), players=find('.roster-players'), summary=find('.roster-summary'), cta=find('.roster-cta');
 const roles=['✚','✦','⌘','⬟'];
 const roleOrders=PICK_ROLES.map((_,role)=>PICK_ORDER.filter(i=>pickRole(CLASS_ORDER[i])===role));
 const byMode=new Map(),cards=new Map(),groups=[],skills=[];
 let mode=null, current=null, lastHero=null, lastSig='', epoch=0, selectedPlayer=0, drag=null, inertia=0, suppress=0, openGame=null;
 const tr=(en,zh)=>LANG==='zh'?zh:en, activate=k=>{initAudio();menuPress(k);};
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function button(parent,label,fn){const b=document.createElement('button');b.type='button';b.className='roster-pill';b.textContent=label;b.onclick=fn;parent.append(b);return b;}
 function getMode(){
  if(G.state==='select'&&['solo','training','heroes'].includes(G.selMode))return G.selMode;
  if(G.state==='lobby'&&LOBBY.sub==='pick')return 'lobby';
  if(G.state==='classpick')return 'local';
  return null;
 }
 function isPvP(){return mode==='local'?!!PVP:selectPreviewPvP(mode);}
 function localPlayer(){return G.players.find(p=>p.idx===selectedPlayer)||G.players[0];}
 function selected(){return mode==='local'?localPlayer()?.cls:CLASS_ORDER[SEL.i];}
 function persist(){if(!current)return;saveScroll();current.last=selected();}
 function saveScroll(){if(current)current.tops.set(current.filter,win.scrollTop);}
 function applyFilter(){
  for(const {el,role} of cards.values())el.hidden=current.filter!==-1&&role!==current.filter;
  win.scrollTop=current.tops.get(current.filter)??0;
 }
 function setFilter(filter){
  if(!current||filter===current.filter)return;
  cancelAnimationFrame(inertia);saveScroll();current.filter=filter;applyFilter();invalidate();
 }
 function focusPlayer(idx){
  if(mode!=='local')return;
  selectedPlayer=idx;current.inspect=null;reveal(selected());invalidate();
 }
 function activeOrder(){
  return current&&mode===getMode()&&current.filter!==-1?roleOrders[current.filter]:null;
 }
 function close(){
  if(!mode)return;persist();mode=null;current=null;openGame=null;root.hidden=true;lastSig='';drag=null;win.classList.remove('dragging');cancelAnimationFrame(inertia);
 }
 function reveal(id,smooth=true){
  const card=cards.get(id)?.el;if(!card||card.hidden||!mode)return;
  const a=card.getBoundingClientRect(),v=win.getBoundingClientRect();
  if(a.top<v.top+3)win.scrollTo({top:win.scrollTop+a.top-v.top-8,behavior:smooth&&!reduced()?'smooth':'instant'});
  else if(a.bottom>v.bottom-4)win.scrollTo({top:win.scrollTop+a.bottom-v.bottom+9,behavior:smooth&&!reduced()?'smooth':'instant'});
 }
 function choose(id){
  if(!mode||!CLASSES[id])return;
  initAudio();
  if(mode==='local'){
   const a=localPlayer();
   if(!a||a.locked){sfx('warn');return;}
   if(!PVP&&G.players.some(p=>p!==a&&p.cls===id)){sfx('warn');return;}
   if(a.cls!==id){a.cls=id;applyClass(a);sfx('swing');}
  }else selectHero(CLASS_ORDER.indexOf(id));
  current.last=selected();
  current.inspect=null;
  invalidate();
 }
 function inspect(id){
  if(!current||!CLASSES[id])return;
  current.inspect=id===selected()?null:id;
  current.inspectSkill=-1;
  invalidate();
  detail.scrollTop=0;
  heroName.focus({preventScroll:true});
 }
 inspectBack.onclick=()=>inspect(selected());
 heroName.tabIndex=-1;
 function showSkill(i){
  if(!current)return;
  const key=current.inspect?'inspectSkill':'skill';
  current[key]=current[key]===i?-1:i;invalidate();
  const label=copy.firstElementChild;
  if(label){
   const panelBox=detail.getBoundingClientRect(), titleBox=label.getBoundingClientRect();
   if(titleBox.top<panelBox.top+6||titleBox.bottom>panelBox.bottom-32)detail.scrollTop+=titleBox.top-panelBox.top-8;
  }
 }
 function invalidate(){lastSig='';if(mode)paint();}
 function build(){
  if(cards.size)return;
  for(const i of PICK_ORDER){
   const id=CLASS_ORDER[i],role=pickRole(id),c=CLASSES[id],el=document.createElement('button');
   el.type='button';el.className='roster-card';el.dataset.hero=id;el.setAttribute('aria-pressed','false');el.style.setProperty('--accent',c.col);el.style.setProperty('--role',PICK_ROLES[role].color);
   const im=document.createElement('img');im.alt='';im.src='art/'+id+'.webp';im.loading='lazy';im.decoding='async';im.draggable=false;
   const [fx,fy]=FACE[id]||(id==='washington'?[.51,.09]:[.5,.16]);im.style.objectPosition=(fx*100).toFixed(0)+'% '+Math.max(1,Math.min(38,(fy-.10)*160)).toFixed(1)+'%';
   const caption=document.createElement('span');caption.className='caption';
   const glyph=document.createElement('span');glyph.className='role-glyph';glyph.textContent=roles[role];glyph.setAttribute('aria-hidden','true');
   const name=document.createElement('strong');caption.append(glyph,name);
   const flag=document.createElement('span');flag.className='picked';flag.hidden=true;
   const edge=document.createElementNS('http://www.w3.org/2000/svg','svg');edge.setAttribute('viewBox','0 0 100 100');edge.setAttribute('preserveAspectRatio','none');edge.setAttribute('aria-hidden','true');edge.classList.add('roster-edge');
   const outline=document.createElementNS(edge.namespaceURI,'path');outline.setAttribute('d','M11 2 L98 2 L89 98 L2 98 Z');outline.setAttribute('vector-effect','non-scaling-stroke');edge.append(outline);
   el.append(im,caption,flag,edge);el.addEventListener('click',ev=>{if(performance.now()<suppress){ev.preventDefault();return;}choose(id);});
   el.addEventListener('dblclick',ev=>{if(mode==='lobby'&&selected()===id&&performance.now()>=suppress){ev.preventDefault();confirm();}});
   cards.set(id,{el,name,flag,role});grid.append(el);
  }
  for(let i=-1;i<PICK_ROLES.length;i++){
   const tab=button(railHead,'',()=>setFilter(i));
   tab.dataset.filter=i===-1?'all':String(i);groups.push(tab);
  }
  for(let i=0;i<6;i++)skills.push(button(skillbar,'',()=>showSkill(i)));
 }
 function mount(next){
  const same=next===mode, exact=same&&openGame===G;
  if(exact)return;
  if(mode)persist();mode=next;openGame=G;lastSig='';lastHero=null;
  current=byMode.get(mode)||{filter:-1,tops:new Map(),last:null,skill:-1,pvp:null};byMode.set(mode,current);
  current.inspect=null;current.inspectSkill=-1;
  if(mode==='local'){selectedPlayer=G.players.find(p=>p.idx===selectedPlayer)?.idx??0;}
  else {
   // Training's real current fighter takes priority over stored preview when it changes in-game.
   const trainInProgress=mode==='training'&&G.training&&!same;
   if(current.last&&CLASSES[current.last]&&!trainInProgress)SEL.i=CLASS_ORDER.indexOf(current.last);
   if(current.pvp!==null&&(mode==='training'||mode==='solo'))SEL.previewPvp=current.pvp;
   current.last=selected();
  }
  build();root.hidden=false;applyFilter();
  if(!current.tops.has(current.filter))reveal(selected(),false);
 }
 function moveTitle(id,slot){
  return L(CLASSES[id].sk[['gale','root','vac','beam'].indexOf(slot)][1]);
 }
 function matchupReason([strong,weak,defense,attack,style]){
  const a=moveTitle(strong,defense),b=moveTitle(weak,attack);
  if(style==='reflect')return tr(a+' reflects '+b+' while a charge remains.',a+'有剩余次数时，可反弹'+b+'。');
  if(style==='half-front'||style==='first-front')return tr(a+' halves one frontal hit from '+b+' while its charge is active. Rear hits bypass it.',a+'的防守仍有效时，可将'+b+'的一次正面伤害减半；背后攻击不被减免。');
  if(style==='mitigate')return tr(a+' reduces damage from '+b+' during its active window; the hit still connects.',a+'生效期间可减轻'+b+'的伤害，但不会阻止命中。');
  if(style==='shield')return tr(a+' can absorb '+b+' with an unused shield. Its absorb pool is finite.',a+'可用尚未消耗的护盾吸收'+b+'；护盾吸收量有限。');
  if(style==='front')return tr(a+' stops '+b+' from the front. Rear hits bypass it.',a+'可挡住正面'+b+'；背后命中仍有效。');
  if(style==='rear')return tr(a+' can land behind '+b+' and bypass its front guard.',a+'落在'+b+'背后时，可绕过正面防护。');
  if(style==='timed-reflect')return tr(a+' can return '+b+' during its short active window.',a+'在短暂生效期间可以挡住并反弹'+b+'。');
  if(style==='parry')return tr(a+' can parry '+b+' on timing and counter from close range.',a+'及时出招可挡住'+b+'，近距离还能反击。');
  if(style==='stun')return tr(a+' can stop '+b+' and stun its source at close range.',a+'可挡住'+b+'；施放者在近处时会被晕住。');
  return tr(a+' evades '+b+' and counters within reach.',a+'可闪避'+b+'并反击近处对手。');
 }
 function paintMatchups(id){
  matchupTitle.textContent=tr('PvP matchups','PvP 对战关系');
  matchupHint.textContent=tr('Tested move interactions, not win predictions.','基于已实测的招式交互，不代表胜负。');
  matchupGrid.replaceChildren();
  for(const [i,title,zh,cls] of [[0,'Strong Against','克制的角色','strong'],[1,'Weak Against','被克制的角色','weak']]){
   const block=document.createElement('section');block.className='matchup-group '+cls;
   const h=document.createElement('h4');h.textContent=tr(title,zh);block.append(h);
   const entries=ROSTER_MATCHUPS.filter(edge=>edge[i]===id);
   if(!entries.length){
    const none=document.createElement('p');none.className='matchup-empty';
    none.textContent=tr('No confirmed matchup yet.','尚无经实测确认的关系。');block.append(none);
   }
   for(const edge of entries){
    const other=edge[1-i],name=L(CLASSES[other].name);
    const chip=button(block,'',()=>inspect(other));chip.className='matchup-chip';chip.dataset.matchup=other;
    const img=document.createElement('img');img.src='art/'+other+'.webp';img.alt='';img.loading='lazy';img.decoding='async';
    const [fx,fy]=FACE[other]||[.5,.16];img.style.objectPosition=(fx*100)+'% '+Math.max(1,Math.min(36,(fy-.10)*160))+'%';
    const line=document.createElement('span'),label=document.createElement('strong'),why=document.createElement('span');
    label.textContent=name;why.textContent=matchupReason(edge);line.append(label,why);chip.append(img,line);
    chip.setAttribute('aria-label',tr('Inspect '+name+' — ','查看'+name+'：')+why.textContent);
   }
   matchupGrid.append(block);
  }
 }
 function paint(){
  const pick=selected();if(!pick)return;
  if(current.inspect&&current.last&&current.last!==pick)current.inspect=null;
  const id=current.inspect||pick;
  const skill=current.inspect?current.inspectSkill:current.skill;
  const versus=isPvP(), c=CLASSES[id], idx=pickRole(id), role=PICK_ROLES[idx];
  const ln=mode==='lobby'?myLine():[];
  const who=mode==='local'?localPlayer():null;
  const gameSig=[mode,id,pick,LANG,versus,skill,current.filter,NET.code,DIFF,LEVEL,RULES.run,lineN(),ln.join(','),G.players.map(p=>p.cls+Number(p.locked)).join(','),selectedPlayer].join('|');
  if(lastSig===gameSig)return;
  lastSig=gameSig;root.dataset.mode=mode;root.dataset.hero=pick;root.dataset.details=id;
  inspectBack.hidden=!current.inspect;
  inspectBack.textContent=tr('← Back to '+L(CLASSES[pick].name),'← 返回 '+L(CLASSES[pick].name));
  root.style.setProperty('--hero',c.col);
  heading.textContent=mode==='training'?tr('TRAINING ROSTER','训练场选人'):mode==='solo'?tr('SOLO ROSTER','单人选人'):mode==='lobby'?tr('SQUAD ROSTER','联机阵容'):mode==='local'?tr('LOCAL ROSTER','本地选人'):tr('HERO ROSTER','英雄名单');
  back.textContent=mode==='lobby'?tr('‹ Room','‹ 房间'):tr('‹ Back','‹ 返回');
  counter.textContent=(mode==='lobby'&&NET.code?NET.code+' · ':'')+String(PICK_ORDER.indexOf(CLASS_ORDER.indexOf(pick))+1).padStart(2,'0')+' / '+CLASS_ORDER.length;
  if(lastHero!==id){
   if(mode==='local'&&!current.inspect&&lastHero&&byMode.get(mode)?.last!==pick)reveal(pick);
   lastHero=id;current.last=pick;detail.scrollTop=0;
   const i=++epoch,img=new Image();img.src='art/'+id+'.webp';
   const ready=()=>{if(i!==epoch)return;portrait.src=img.src;portrait.classList.remove('arrive');void portrait.offsetWidth;portrait.classList.add('arrive');};
   if(img.complete&&img.naturalWidth)ready();else img.onload=ready;
  }
  idmark.textContent=String(CLASS_ORDER.indexOf(id)+1).padStart(2,'0');
  type.textContent=roles[idx]+'  '+L(role.label);heroName.textContent=L(c.name);subtitle.textContent=L(c.title);bio.textContent=L(c.bio);
  const hp=versus?Math.round(PVP_HP[id]*(mode==='lobby'?RULES.hp/100:1)):c.hp;
  stats.textContent=(versus?'PvP ':'')+'HP '+hp+'  ·  '+L(ELN[HERO_EL[id]]||'');
  railHead.setAttribute('role','group');railHead.setAttribute('aria-label',tr('Filter by role','按定位筛选'));groups.forEach((el,i)=>{const label=i?L(PICK_ROLES[i-1].label):tr('All','全部');el.textContent=label;el.title=label;el.setAttribute('aria-pressed',String(i-1===current.filter));});
  const keys=KEYLAB.solo;
  for(let i=0;i<5;i++){
   const name=L(i===4?c.ult:c.sk[i][1]), k=i===4?keys[6]:keys[i];
   skills[i].textContent=i===4?'ULT':k;skills[i].title=name;skills[i].setAttribute('aria-label',k+' '+name);skills[i].setAttribute('aria-pressed',String(skill===i));
  }
  skills[4].setAttribute('aria-label',keys[6]+' '+L(c.ult));skills[4].textContent=keys[6]+' · ULT';
  const passiveName=L(SIG[id]?.name||c.passive?.[0]||'');
  skills[5].classList.add('roster-passive');
  skills[5].textContent=tr('Passive','被动');
  skills[5].title=passiveName;
  skills[5].setAttribute('aria-label',tr('Passive','被动')+' '+passiveName);
  skills[5].setAttribute('aria-pressed',String(skill===5));
  copy.replaceChildren();
  if(skill<0)copy.textContent=tr('Select a skill for details.','点技能键查看说明。');
  else if(skill===5){
   copy.append(Object.assign(document.createElement('b'),{textContent:passiveName}),document.createTextNode(L(passiveModeText(id,versus))));
  }else{
   const k=skill,d=Object.assign(document.createElement('b'),{textContent:L(k===4?c.ult:c.sk[k][1])});
   const scale=mode==='lobby'&&versus?RULES.dmg/100:1;
   const body=k===4?matchUltimateBody(matchUltimateTiers(id,versus,null,scale)):matchSkillText(id,k,versus,scale).body;
   copy.append(d,document.createTextNode(L(body)));
  }
  paintMatchups(id);
  // Use the owning fighter's full translation key: surnames can be shared (e.g. HUANG).
  for(const [key,v] of cards){
   v.name.textContent=L(CLASSES[key].name);v.el.title=L(CLASSES[key].name)+' · '+L(PICK_ROLES[pickRole(key)].label);
   v.el.setAttribute('aria-pressed',String(pick===key));
   const owner=mode==='local'?G.players.filter(p=>p.cls===key):[];
   const on=ln.indexOf(key);
   v.flag.hidden=!(on>=0||owner.length);
   if(!v.flag.hidden)v.flag.textContent=on>=0?String(on+1):owner.map(p=>'P'+(p.idx+1)).join('/');
  }
  previews.replaceChildren();
  if(mode!=='local')for(const v of [false,true]){const b=button(previews,v?'PvP':'PvE',()=>{SEL.previewPvp=v;current.pvp=v;invalidate();});b.setAttribute('aria-pressed',String(v===versus));}
  else if(PVP)button(previews,PVP.teams?'2v2':'FFA',()=>activate('mode'));
  options.replaceChildren();players.replaceChildren();summary.textContent='';
  if(mode==='solo'){
   button(options,'−',()=>activate('z1'));const difficulty=button(options,L(DIFFS[DIFF].id),()=>activate('z2'));difficulty.title=L(DIFFS[DIFF].d);button(options,'+',()=>activate('z2'));
   const sv=runLoad();if(sv)button(options,tr('Continue','继续'),()=>activate('cont'));
  } else if(mode==='training')summary.textContent=versus?tr('Fighter dummy','对战假人'):tr('Monster dummy','怪物假人');
  else if(mode==='lobby'){
   ln.forEach((key,i)=>button(players,(i+1)+' '+L(CLASSES[key].name)+' ×',()=>{MYLINE=myLine().filter((_,j)=>j!==i);sendLine();invalidate();}));
   summary.textContent=ln.length+' / '+lineN();
  } else if(mode==='local'){
   G.players.forEach(p=>{const b=button(players,'P'+(p.idx+1)+(p.locked?' ✓':''),()=>{selectedPlayer=p.idx;current.inspect=null;reveal(selected());invalidate();});b.setAttribute('aria-pressed',String(who===p));});
   if(!PVP){button(options,'‹',()=>activate('mup'));summary.textContent=RULES.run?tr('Co-op run','合作闯关'):L(LEVELS[LEVEL]?.name||'');button(options,'›',()=>activate('mdown'));}
   if(who){button(options,who.locked?tr('Unlock','解锁'):tr('Lock P'+(who.idx+1),'锁定 P'+(who.idx+1)),()=>{who.locked=!who.locked;sfx(who.locked?'pickup':'warn');invalidate();});}
  }
  cta.textContent=mode==='solo'?tr('New run','开始闯关'):mode==='training'?tr('Start training','开始训练'):mode==='lobby'?(ln.length>=lineN()?tr('Ready · room','就绪 · 房间'):tr('Add fighter','确认加入')):mode==='local'?tr('Start match','开始比赛'):tr('Back','返回');
 }
 function confirm(){if(mode==='heroes')activate('pause');else activate('start');}
 back.onclick=()=>activate('pause');cta.onclick=confirm;
 root.addEventListener('keydown',ev=>{
  if((ev.key==='Enter'||ev.key===' ')&&ev.target instanceof HTMLButtonElement){ev.stopPropagation();return;}
  if(ev.target===win&&(ev.key==='Home'||ev.key==='End')){
   ev.preventDefault();win.scrollTo({top:ev.key==='Home'?0:win.scrollHeight,behavior:reduced()?'instant':'smooth'});
  }
 });
 win.addEventListener('scroll',saveScroll,{passive:true});
 win.addEventListener('wheel',()=>cancelAnimationFrame(inertia),{passive:true});
 win.addEventListener('pointerdown',ev=>{
  if(ev.pointerType!=='mouse'||ev.button!==0)return;
  cancelAnimationFrame(inertia);drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,lastY:ev.clientY,t:ev.timeStamp,v:0,moved:false};
 });
 win.addEventListener('pointermove',ev=>{
  if(!drag||drag.id!==ev.pointerId)return;
  if(!drag.moved&&Math.abs(ev.clientY-drag.y)>5){
   drag.moved=true;win.setPointerCapture(ev.pointerId);win.classList.add('dragging');
  }
  if(drag.moved){const d=drag.lastY-ev.clientY,m=Math.max(5,ev.timeStamp-drag.t);win.scrollTop+=d;drag.v=.40*drag.v+.60*d/m;ev.preventDefault();}
  drag.lastY=ev.clientY;drag.t=ev.timeStamp;
 });
 function endDrag(ev){
  if(!drag||drag.id!==ev.pointerId)return;
  const w=drag;drag=null;win.classList.remove('dragging');
  if(!w.moved)return;
  suppress=performance.now()+280;
  if(reduced()||ev.type==='pointercancel')return;
  let v=Math.max(-2,Math.min(2,w.v)),time=performance.now();
  function glide(now){
   if(!mode)return;
   const dt=Math.min(28,now-time),before=win.scrollTop;time=now;win.scrollTop+=v*dt;v*=Math.pow(.90,dt/16.7);
   if(Math.abs(v)>.025&&Math.abs(win.scrollTop-before)>.1)inertia=requestAnimationFrame(glide);
  }
  inertia=requestAnimationFrame(glide);
 }
 win.addEventListener('pointerup',endDrag);win.addEventListener('pointercancel',endDrag);win.addEventListener('lostpointercapture',endDrag);
 window.addEventListener('pointerup',endDrag);
 function sync(){
  const next=getMode();
  if(!next){close();return false;}
  mount(next);paint();return true;
 }
 return {sync,reveal,choose,activeOrder,focusPlayer};
})();
