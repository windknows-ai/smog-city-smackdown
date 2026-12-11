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
 const elementRosters=new Map();
 for(const i of PICK_ORDER){
  const id=CLASS_ORDER[i],el=heroMatchElement(id);
  if(!elementRosters.has(el))elementRosters.set(el,[]);
  elementRosters.get(el).push(id);
 }
 const byMode=new Map(),cards=new Map(),groups=[],skills=[];
 let mode=null, current=null, lastHero=null, lastSig='', epoch=0, selectedPlayer=0, drag=null, inertia=0, suppress=0, openGame=null;
 const tr=(en,zh)=>LANG==='zh'?zh:en, activate=k=>{initAudio();menuPress(k);};
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 let lineupDrag=null,lastLineupSig=null;
 function moveLineup(hero,to){
  if(getMode()!=='lobby')return false;
  const order=myLine(),from=order.indexOf(hero);
  if(from<0||to<0||to>=order.length||to===from)return false;
  order.splice(from,1);order.splice(to,0,hero);
  MYLINE=order;sendLine();sfx('swing');invalidate();
  return true;
 }
 function markLineup(){
  const d=lineupDrag;if(!d)return;
  const chips=[...players.querySelectorAll('.roster-line-chip')],box=players.getBoundingClientRect();
  const on=d.x>=box.left-6&&d.x<=box.right+6&&d.y>=box.top-16&&d.y<=box.bottom+16;
  let next=-1;
  if(on&&chips.length){
   next=chips.findIndex(chip=>{const r=chip.getBoundingClientRect();return d.x<r.left+r.width*.5;});
   if(next<0)next=chips.length;
   if(next>d.from)next--;
   next=Math.min(chips.length-1,next);
  }
  d.to=next;
  chips.forEach((chip,i)=>{
   if(i===next&&i!==d.from)chip.dataset.drop=i<d.from?'before':'after';
   else delete chip.dataset.drop;
  });
 }
 function scrollLineup(){
  const d=lineupDrag;if(!d||!d.active)return;
  const r=players.getBoundingClientRect();
  if(d.y>=r.top-16&&d.y<=r.bottom+16){
   const delta=d.x<r.left+22?-Math.min(10,r.left+22-d.x):d.x>r.right-22?Math.min(10,d.x-r.right+22):0;
   if(delta){players.scrollLeft+=delta;markLineup();}
  }
  d.raf=requestAnimationFrame(scrollLineup);
 }
 function stopLineup(ev,commit=false){
  const d=lineupDrag;
  if(!d||(ev&&ev.pointerId!==d.id))return;
  lineupDrag=null;cancelAnimationFrame(d.raf);delete d.chip.dataset.dragging;
  for(const el of players.querySelectorAll('[data-drop]'))delete el.dataset.drop;
  if(commit&&d.active)moveLineup(d.hero,d.to);
 }
 function drawLineup(order){
  const sig=LANG+'|'+order.join(',');
  if(sig===lastLineupSig)return;
  lastLineupSig=sig;
  const scroll=players.scrollLeft;
  stopLineup();players.replaceChildren();

  for(const [i,hero] of order.entries()){
   const name=L(CLASSES[hero].name);
   const chip=document.createElement('div');chip.className='roster-line-chip';chip.dataset.lineHero=hero;
   const grip=button(chip,(i+1)+' '+name,()=>{});grip.classList.add('roster-line-grip');
   const help=tr('Drag or use Left/Right to move '+name,'拖动或用左右方向键调整 '+name+' 的顺序');
   grip.setAttribute('aria-label',help);grip.title=help;
   grip.onkeydown=ev=>{
    const offset=ev.key==='ArrowLeft'?-1:ev.key==='ArrowRight'?1:0;if(!offset)return;
    ev.preventDefault();ev.stopPropagation();
    if(moveLineup(hero,myLine().indexOf(hero)+offset))players.querySelector('[data-line-hero="'+hero+'"] .roster-line-grip')?.focus();
   };
   const remove=button(chip,'×',()=>{
    if(getMode()!=='lobby')return;
    MYLINE=myLine().filter(id=>id!==hero);sendLine();invalidate();
   });remove.classList.add('roster-line-remove');remove.setAttribute('aria-label',tr('Remove '+name,'移除 '+name));
   grip.onpointerdown=ev=>{
    if(ev.button!==0||order.length<2)return;
    stopLineup();lineupDrag={id:ev.pointerId,hero,chip,from:i,to:i,x:ev.clientX,y:ev.clientY,x0:ev.clientX,y0:ev.clientY,active:false,raf:0};
    grip.setPointerCapture(ev.pointerId);
   };
   grip.onpointermove=ev=>{
    const d=lineupDrag;if(!d||ev.pointerId!==d.id)return;
    d.x=ev.clientX;d.y=ev.clientY;
    if(!d.active&&Math.hypot(d.x-d.x0,d.y-d.y0)>=5){d.active=true;chip.dataset.dragging='true';scrollLineup();}
    if(d.active){markLineup();ev.preventDefault();}
   };
   grip.onpointerup=ev=>{if(lineupDrag?.active){lineupDrag.x=ev.clientX;lineupDrag.y=ev.clientY;markLineup();}stopLineup(ev,true);};
   grip.onpointercancel=grip.onlostpointercapture=ev=>stopLineup(ev);
   players.append(chip);
  }
  players.scrollLeft=scroll;
 }
 function button(parent,label,fn){const b=document.createElement('button');b.type='button';b.className='roster-pill';b.textContent=label;b.onclick=fn;parent.append(b);return b;}
 const showcaseFits=()=>cv.clientWidth>=780&&cv.clientHeight>=420;
 function placeShowcase(){
  const r=cv.getBoundingClientRect();
  root.style.setProperty('--show-x',(r.left+r.width*392/W)+'px');
  root.style.setProperty('--show-y',(r.top+r.height*156/H)+'px');
  root.style.setProperty('--show-w',(r.width*528/W)+'px');
  root.style.setProperty('--show-h',(r.height*276/H)+'px');
 }
 new ResizeObserver(()=>{if(mode==='showcase')placeShowcase();}).observe(cv);
 window.addEventListener('resize',()=>{if(mode==='showcase')placeShowcase();});
 function getMode(){
  if(G.state==='title'&&G.menuSel===3&&showcaseFits())return 'showcase';
  if(G.state==='select'&&['solo','training','heroes','dungeon'].includes(G.selMode))return G.selMode;
  if(G.state==='lobby'&&LOBBY.sub==='pick')return 'lobby';
  if(G.state==='classpick')return 'local';
  return null;
 }
 function isPvP(){return mode==='dungeon'?false:mode==='showcase'?!!current.pvp:mode==='local'?!!PVP:selectPreviewPvP(mode);}
 function localPlayer(){return G.players.find(p=>p.idx===selectedPlayer)||G.players[0];}
 function selected(){return mode==='showcase'?current?.last||CLASS_ORDER[SEL.i]||CLASS_ORDER[0]:mode==='local'?localPlayer()?.cls:CLASS_ORDER[SEL.i];}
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
  return current&&mode!=='showcase'&&mode===getMode()&&current.filter!==-1?roleOrders[current.filter]:null;
 }
 function close(){
  if(!mode)return;stopLineup();persist();mode=null;current=null;openGame=null;root.hidden=true;lastSig='';drag=null;win.classList.remove('dragging');cancelAnimationFrame(inertia);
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
  if(mode==='showcase'){if(current.last!==id)sfx('swing');current.last=id;}
  else if(mode==='local'){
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
  else if(mode!=='showcase'){
   // Training's real current fighter takes priority over stored preview when it changes in-game.
   const trainInProgress=mode==='training'&&G.training&&!same;
   if(current.last&&CLASSES[current.last]&&!trainInProgress)SEL.i=CLASS_ORDER.indexOf(current.last);
   if(current.pvp!==null&&(mode==='training'||mode==='solo'))SEL.previewPvp=current.pvp;
   current.last=selected();
  }
  build();root.dataset.mode=mode;root.hidden=false;
  if(mode==='showcase')placeShowcase();
  applyFilter();
  if(!current.tops.has(current.filter))reveal(selected(),false);
 }
 // Dungeon roster: monsters of the campaign instead of heroes (2026-12-10). Hero element = its real PvE element.
 const DUNGEON_MONSTERS=['gob','bot','bomber','blob','brute','golem'];
 const pveElement=id=>CLASSES[id]?.el||HERO_EL[id]||heroMatchElement(id)||null;
 function paintDungeonMatchups(id){
  matchupTitle.textContent=tr('Monster matchups','怪物克制');
  matchupHint.textContent=tr('Your damage against dungeon monsters by element.','按属性看你打地下城怪物的伤害倍率。');
  matchupGrid.replaceChildren();
  const own=pveElement(id),advantage=own&&BEATS[own],weakness=own&&elWeak(own);
  for(const [element,title,zh,cls] of [[advantage,'Strong Against','克制的怪物','strong'],[weakness,'Weak Against','被克制的怪物','weak']]){
   const block=document.createElement('section');block.className='matchup-group '+cls;
   const h=document.createElement('h4');h.textContent=tr(title,zh);block.append(h);
   if(!element){const none=document.createElement('p');none.className='matchup-empty';none.textContent=tr('No elemental modifier.','无属性倍率变化。');block.append(none);matchupGrid.append(block);continue;}
   const row=document.createElement('div');row.className='matchup-element';row.dataset.element=element;row.style.setProperty('--matchup-element',ELC[element]);
   const icon=document.createElement('span');icon.textContent=ELI[element];icon.setAttribute('aria-hidden','true');
   const label=document.createElement('strong');label.textContent=L(ELN[element]);
   const factor=document.createElement('span');factor.className='matchup-factor';const multiplier='×'+elMul(own,element);factor.textContent=tr('Damage dealt '+multiplier,'打对方 '+multiplier);
   row.append(icon,label,factor);block.append(row);
   const members=DUNGEON_MONSTERS.filter(t=>MON_EL[t]===element);
   if(!members.length){const none=document.createElement('p');none.className='matchup-empty';none.textContent=tr('No dungeon monsters of this element.','地下城里没有这个属性的怪物。');block.append(none);}
   else{const list=document.createElement('ul');list.className='matchup-hero-list';
    for(const t of members){const item=document.createElement('li'),name=L(ET[t].name)+(t==='golem'?tr(' (boss 3-5)','（3-5 首领）'):t==='blob'?tr(' + Smoglets',' + 小软泥'):'');
     const card=document.createElement('span');card.className='matchup-hero matchup-monster';card.dataset.monster=t;
     const avatar=document.createElement('img');avatar.src='mon/'+t+'.webp';avatar.alt='';avatar.loading='lazy';avatar.decoding='async';
     const text=document.createElement('span');text.textContent=name;card.append(avatar,text);card.title=name;item.append(card);list.append(item);}
    block.append(list);}
   matchupGrid.append(block);
  }
 }
 function paintMatchups(id){
  if(mode==='dungeon')return paintDungeonMatchups(id);
  matchupTitle.textContent=tr('Element matchups','属性克制');
  matchupHint.textContent=tr('Elemental damage modifiers, not a prediction of who wins.','只看属性伤害倍率，不代表对局胜负。');
  matchupGrid.replaceChildren();
  const own=heroMatchElement(id),advantage=BEATS[own],weakness=elWeak(own);
  for(const [element,title,zh,cls] of [[advantage,'Strong Against','克制的角色','strong'],[weakness,'Weak Against','被克制的角色','weak']]){
   const block=document.createElement('section');block.className='matchup-group '+cls;
   const h=document.createElement('h4');h.textContent=tr(title,zh);block.append(h);
   if(!element){
    const none=document.createElement('p');none.className='matchup-empty';
    none.textContent=tr('No elemental modifier.','无属性倍率变化。');block.append(none);
   }else{
    const row=document.createElement('div');row.className='matchup-element';row.dataset.element=element;
    row.style.setProperty('--matchup-element',ELC[element]);
    const icon=document.createElement('span');icon.textContent=ELI[element];icon.setAttribute('aria-hidden','true');
    const label=document.createElement('strong');label.textContent=L(ELN[element]);
    const factor=document.createElement('span');factor.className='matchup-factor';
    const multiplier='×'+elMul(own,element);
    factor.textContent=tr('Damage dealt '+multiplier,'打对方 '+multiplier);
    row.append(icon,label,factor);block.append(row);
   }
   if(element){
    const members=elementRosters.get(element)||[];
    if(!members.length){
     const none=document.createElement('p');none.className='matchup-empty';none.textContent=tr('No playable heroes of this element.','暂无此属性的可选英雄。');block.append(none);
    }else{
     const list=document.createElement('ul');list.className='matchup-hero-list';
     for(const key of members){
      const item=document.createElement('li'), name=L(CLASSES[key].name);
      const control=button(item,'',()=>inspect(key));control.classList.add('matchup-hero');control.dataset.matchup=key;
      const avatar=document.createElement('img');avatar.src='art/'+key+'.webp';avatar.alt='';avatar.loading='lazy';avatar.decoding='async';
      const label=document.createElement('span');label.textContent=name;
      control.append(avatar,label);control.title=name;list.append(item);
     }
     block.append(list);
    }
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
  heading.textContent=mode==='training'?tr('TRAINING ROSTER','训练场选人'):mode==='solo'?tr('SOLO ROSTER','单人选人'):mode==='lobby'?tr('SQUAD ROSTER','联机阵容'):mode==='local'?tr('LOCAL ROSTER','本地选人'):mode==='dungeon'?tr('DUNGEON ROSTER','地下城选人'):tr('HERO ROSTER','英雄名单');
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
  stats.textContent=mode==='dungeon'?tr('HP','生命')+' '+hp+'  ·  '+tr('Element','属性')+' '+L(ELN[pveElement(id)]||''):(versus?'PvP ':'')+'HP '+hp+'  ·  '+tr('PvP element','PvP 属性')+' '+L(ELN[heroMatchElement(id)]||'');
  railHead.setAttribute('role','group');railHead.setAttribute('aria-label',tr('Filter by role','按定位筛选'));groups.forEach((el,i)=>{const label=i?L(PICK_ROLES[i-1].label):tr('All','全部');el.textContent=label;el.title=label;el.setAttribute('aria-pressed',String(i-1===current.filter));});
  const keys=KEYLAB.solo;
  for(let i=0;i<5;i++){
   const name=L(i===4?c.ult:c.sk[i][1]), k=i===4?keys[6]:keys[i];
   skills[i].textContent=k;skills[i].title=name;skills[i].setAttribute('aria-label',k+' '+name);skills[i].setAttribute('aria-pressed',String(skill===i));
  }
  skills[4].setAttribute('aria-label',keys[6]+' '+L(c.ult));
  const ultNote=document.createElement('span');ultNote.className='roster-ult-note';ultNote.setAttribute('aria-hidden','true');ultNote.textContent=' · '+tr('ULT','大招');
  skills[4].replaceChildren(document.createTextNode(keys[6]),ultNote);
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
  if(mode!=='local'&&mode!=='dungeon')for(const v of [false,true]){const b=button(previews,v?'PvP':'PvE',()=>{if(mode!=='showcase')SEL.previewPvp=v;current.pvp=v;invalidate();});b.setAttribute('aria-pressed',String(v===versus));}
  else if(PVP)button(previews,PVP.teams?'2v2':'FFA',()=>activate('mode'));
  options.replaceChildren();summary.textContent='';
  if(mode!=='lobby'){stopLineup();players.replaceChildren();lastLineupSig=null;}
  if(mode==='solo'){
   button(options,'−',()=>activate('z1'));const difficulty=button(options,L(DIFFS[DIFF].id),()=>activate('z2'));difficulty.title=L(DIFFS[DIFF].d);button(options,'+',()=>activate('z2'));
   const sv=runLoad();if(sv)button(options,tr('Continue','继续'),()=>activate('cont'));
  } else if(mode==='heroes')button(options,tr('Full codex','完整图鉴'),()=>openDex(selected()));
  else if(mode==='training')summary.textContent=versus?tr('Fighter dummy','对战假人'):tr('Monster dummy','怪物假人');
  else if(mode==='lobby'){
   drawLineup(ln);
   summary.textContent=ln.length+' / '+lineN();
  } else if(mode==='local'){
   G.players.forEach(p=>{const b=button(players,'P'+(p.idx+1)+(p.locked?' ✓':''),()=>{selectedPlayer=p.idx;current.inspect=null;reveal(selected());invalidate();});b.setAttribute('aria-pressed',String(who===p));});
   if(!PVP){button(options,'‹',()=>activate('mup'));summary.textContent=RULES.run?tr('Co-op run','合作闯关'):L(LEVELS[LEVEL]?.name||'');button(options,'›',()=>activate('mdown'));}
   if(who){button(options,who.locked?tr('Unlock','解锁'):tr('Lock P'+(who.idx+1),'锁定 P'+(who.idx+1)),()=>{who.locked=!who.locked;sfx(who.locked?'pickup':'warn');invalidate();});}
  }
  if(mode==='showcase'){cta.textContent=tr('Open hero roster','查看完整英雄库');summary.textContent=tr('Browse by role','按定位浏览');return;}
  cta.textContent=mode==='dungeon'?tr('Enter dungeon','进入地下城'):mode==='solo'?tr('New run','开始闯关'):mode==='training'?tr('Start training','开始训练'):mode==='lobby'?(ln.length>=lineN()?tr('Ready · room','就绪 · 房间'):tr('Add fighter','确认加入')):mode==='local'?tr('Start match','开始比赛'):tr('Back','返回');
 }
 function confirm(){
  if(mode==='showcase'){
   const id=selected();openSelect('heroes');
   if(G.state==='select'&&G.selMode==='heroes'){
    const state=byMode.get('heroes');if(state){state.last=id;if(state.filter!==pickRole(id))state.filter=-1;}
    SEL.i=CLASS_ORDER.indexOf(id);
   }
  }else if(mode==='heroes')activate('pause');else activate('start');
 }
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
  mount(next);paint();
  return next!=='showcase';
 }
 return {sync,reveal,choose,activeOrder,focusPlayer,showcaseFits};
})();
