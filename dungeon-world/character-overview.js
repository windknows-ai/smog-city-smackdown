/* Solo dungeon character overview. Reads the current game; never edits its balance. */
(function(){
'use strict';
if(!SOLO_DUNGEON)return;
let dialog, opener, stylesheet;
const books=['Q','E','R','F'], marks=['','I','II','III','IV','V'];
const canOpen=()=>window.DungeonWorld?.active() && MODE==='solo' && !G.pvp && !NET.role && !RUN?.co && G.state==='play' && G.players[0]?.hp>0;
const isOpen=()=>!!dialog?.open;
const zh=()=>true;
const copy=s=>typeof s==='string'&&s?Lx(s,0):s;
const tr=(a,b)=>zh()?a:b;
const number=n=>Number(n||0).toLocaleString(zh()?'zh-CN':'en-CA',{maximumFractionDigits:2});
const seconds=n=>number(Math.max(0,n)/60)+' '+tr('秒','s');
function add(target,tag,text='',cls=''){
 const el=document.createElement(tag);
 if(text)el.textContent=text;
 if(cls)el.className=cls;
 target.append(el);
 return el;
}
function section(container,n,title){
 const box=add(container,'section','','overview-card');
 box.dataset.overviewSection=n;
 add(box,'h3',title);
 return box;
}
function kv(box,items){
 const dl=add(box,'dl','','overview-values');
 for(const [k,v] of items){
  const row=add(dl,'div');
  add(row,'dt',k);add(row,'dd',v);
 }
 return dl;
}
function group(box,label,description){
 const row=add(box,'div','','overview-lookup');
 add(row,'strong',label);
 if(description)add(row,'p',description);
 return row;
}
function clearInput(){
 for(const device of Object.values(DEV)){
  for(const key of Object.keys(device.held))devRelease(device,key);
  device.runReq=0;
  if(device.lastTap)device.lastTap={};
 }
 clearDevPresses();
 MOUSE.click=false;
}
function baseCard(box,p,c){
 const name=copy(c.name);
 const img=add(box,'img','','overview-portrait');
 img.src='art/'+p.cls+'.webp';img.alt=name;
 img.addEventListener('error',()=>{img.hidden=true;},{once:true});
 add(box,'h4',name);
 const element=elOf(p);
 const names={flow:tr('流动','Flow'),energy:tr('能量','Energy'),nature:tr('自然','Nature'),smog:tr('雾霾','Smog'),steel:tr('钢铁','Steel')};
 kv(box,[[tr('角色定位','Role'),copy(c.role||c.arch)],[tr('当前属性','Current element'),names[element]||tr('无','None')],
  [tr('基础生命','Base HP'),number(c.hp)],[tr('当前层数','Floor'),String(window.DungeonWorld.snapshot().floor)]]);
 if(c.passive?.[0])group(box,tr('被动','Passive')+' · '+copy(c.passive[0]),copy(c.passive[1]||''));
}
function skillCard(box,p,c,index,key){
 const ult=key==='ult',sk=ult?null:c.sk[index],level=ult?Math.max(1,p.ultTier||1):Number(runSk(p)[key]||0);
 const locked=ult?!RUN.ult:!level, cd=ult?(p.pveUltCD||0):(p.cds[key]||0);
 const base=ult?PVE_CD_EXTRA:skillCdFrames(sk,p.cls,Math.max(level,1),p,pvePolicy());
 const cost=ult?ultCost(1,p):(sk[3]||0);
 const charges=ult?0:sigChg(p,key);
 const count=charges?(p.chg[key]??charges):0;
 const name=copy(ult?c.ult:sk[1]), label=ult?'I':books[index];
 const card=add(box,'details','','overview-skill');
 Object.assign(card.dataset,{skill:key,locked:String(locked),cooldown:cd,nominal:base});
 const summary=add(card,'summary');summary.dataset.openSkill=key;
 add(summary,'kbd',label);
 const intro=add(summary,'span','','overview-skill-name');
 add(intro,'strong',name);
 add(intro,'small',locked?tr('未解锁','LOCKED'):ult?tr('可蓄力至 V 阶','Charge tiers I–V'):tr('等级 ','Rank ')+marks[level]);
 const values=add(summary,'span','','overview-skill-values');
 add(values,'span',cost+' EN'+(ult?' · I':''));
 add(values,'span',locked?'—':charges?tr('次数 ','Charges ')+count+'/'+charges:cd?seconds(cd):tr('就绪','Ready'));
 const more=add(card,'div','','overview-skill-details');more.dataset.skillDetails=key;
 if(locked&&ult)add(more,'p',tr('进入首领战后解锁。本页列出解锁后的能耗。','Unlocks on entering the boss fight. Listed costs apply after unlock.'));
 else if(locked)add(more,'p',tr('需要先取得对应技能卷。','Obtain this ability’s scroll to unlock it.'));
 add(more,'p',copy(ult?c.ud:sk[4]));
 const parts=[[tr('标准冷却','Standard cooldown'),seconds(base)],[tr('剩余冷却','Remaining cooldown'),seconds(cd)]];
 if(charges)parts.push([tr('充能','Charges'),count+'/'+charges]);
 if(ult)parts.push([tr('最近施放档位','Last cast tier'),p.ultTier&&p.ultTier>1?marks[level]:tr('I / 初始','I / initial')]);
 kv(more,parts);
 if(ult){
  for(const tier of matchUltimateTiers(p.cls,false,p,1,'zh'))group(more,tier.label+' · '+tier.cost+' EN',tier.effect.replaceAll('\n',' · '));
 }else{
  const descriptions=SKLV_TXT[sk[0]];
  if(level)group(more,tr('普通技能等级倍率','Normal skill rank multiplier'),'×'+number(1+0.3*(level-1))+' · '+tr('限施放后 6 秒内符合条件的非普攻、非投掷、非大招及可产能命中；额外成长由技能自身决定。','Applies within 6 s to eligible hits that are not basic, throws, Ultimate, or marked as no-meter; the move can also have specific growth.'));
  for(let i=1;i<=3;i++){
   const entry=group(more,tr('等级 ','Rank ')+marks[i]+(i===level?' · '+tr('当前','CURRENT'):''),
     (descriptions?.[i-1]?copy(descriptions[i-1]):tr('无单独数值说明；以实际机制为准。','No standalone numeric breakdown; resolved by the skill.'))+
     ' · '+tr('标准冷却 ','Standard CD ')+seconds(skillCdFrames(sk,p.cls,i,p,pvePolicy())));
   if(i===level)entry.classList.add('overview-current');
  }
 }
 add(more,'p',tr('条件数值是技能说明，不是保证扣血。实际伤害取决于距离、命中段、目标防御及当前装备／状态。','Conditional numbers describe the move, not guaranteed HP loss. Actual damage depends on range, landed hits, defense, gear and states.'),'overview-note');
}
function statCard(box,p,c){
 const root=add(box,'div','','overview-core');
 const gearDamage=1+gearV(p,'gloves'),metaDamage=1+.03*(mtOf().dmg|0),overdrive=p.odT>0?1.25:1;
 const baseDmg=p.dmgK||1, factor=baseDmg*gearDamage*metaDamage*overdrive*(p.cls==='jackma'?.9:1);
 const listed=(ids)=>ids.map(id=>number(ATK[id].dmg)).join(' / ')+' → '+ids.map(id=>number(ATK[id].dmg*factor)).join(' / ');
 const moveK=(p.spdK||1)*(hasPerk('bike',p)?1.15:1)*(p.odT>0?1.2:1)*(p.slipT>0?.58:1);
 const mask=Math.min(.45,gearV(p,'mask')), incoming=(p.armorK||1)*(1-mask)*(hasPerk('bark',p)?.75:1)*(p.guard>0?.3:1);
 const energyFactor=(pvePolicy()?PVE_METER_FACTOR:1)*(sigOf(p).meterK?.(p)||1)*(1+gearV(p,'battery'));
 kv(root,[
  [tr('生命','Health'),number(p.hp)+' / '+number(p.maxHp)],
  [tr('能量','Energy'),number(p.meter)+' / '+number(MAXM)],
  [tr('当前护盾','Current shield'),number(p.barrier)],
  [tr('角色伤害系数','Character damage factor'),'×'+number(p.dmgK||1)],
  [tr('角色承伤系数','Character incoming factor'),'×'+number(p.armorK||1)],
  [tr('装备伤害增益','Gear damage bonus'),'+'+number(100*gearV(p,'gloves'))+'%'],
  [tr('普攻三段：基础 → 中性估计','Light combo: base → neutral estimate'),listed(['L1','L2','L3'])],
  [tr('重击 / 蓄满：基础 → 中性估计','Heavy / charged: base → neutral estimate'),listed(['H','HC'])],
  [tr('通用伤害倍率（不含条件）','Shared damage multiplier (before conditions)'),'×'+number(factor)],
  [tr('地面步行 X / Y（每刻）','Ground walk X / Y per tick'),'3.7 / 2.5 → '+number(3.7*moveK)+' / 2.5'],
  [tr('冲刺距离（无遮挡）','Dash travel (no obstacle)'),'155.25 → '+number(155.25*(sigOf(p).dashK||1))],
  [tr('基础动作时长：普攻 / 重击','Native action length: light / heavy'),number(ATK.L1.dur/60)+'s / '+number(ATK.H.dur/60)+'s'],
  [tr('有效常规防御层（不含护盾、克制）','Active shared mitigation (before shield / elements)'),number((1-incoming)*100)+'%'],
  [tr('装备冷却减免（上限 30%）','Cooldown gear reduction (30% cap)'),number(Math.min(.3,gearV(p,'watch'))*100)+'%'],
  [tr('当前常规能量倍率（无大招后衰减）','Regular energy factor (before post-Ult penalty)'),'×'+number(energyFactor)],
  [tr('通用治疗系数（技能另有公式）','Shared healing factor (individual skills vary)'),'×'+number(HEAL_BOOST)]
 ]);
 const skills=add(box,'div','','overview-skills');
 SLOTS.forEach((k,i)=>skillCard(skills,p,c,i,k));
 skillCard(skills,p,c,4,'ult');
 add(box,'p',tr('本页显示当下快照。冷却及状态计时随玩法暂停；秒数为模拟时钟估计。','Snapshot at pause. Cooldowns and statuses remain frozen; seconds refer to simulation time.'),'overview-note');
}
function statEntries(p){
 const f=G.frame, s=[];
 const positive=(key,title,left,source,note)=>{if(left>0)s.push({key,title,left,source,note,kind:'buff'});};
 const negative=(key,title,left,source,note)=>{if(left>0)s.push({key,title,left,source,note,kind:'debuff'});};
 if(p.barrier>0)s.push({key:'shield',title:tr('吸收护盾','Absorb shield'),left:p.barrierT>0?p.barrierT:null,source:tr('技能／队友效果','Skill or ally effect'),note:tr('剩余吸收 ','Absorb remaining ')+number(p.barrier)+tr('；不是额外最大生命。','; not added to max HP.'),kind:'buff'});
 positive('guard',tr('防御姿态','Guard'),p.guard,tr('技能／共用防御','Skill or shared defense'),tr('护盾吸收前，防御使该层伤害降至 30%。','This defense layer keeps 30% of incoming damage before absorption.'));
 positive('overdrive',tr('超载','Overdrive'),p.odT,tr('大招 IV+','Ultimate IV+'),tr('伤害 +25%，地面移速 +20%。','+25% damage, +20% ground speed.'));
 positive('awakening',tr('觉醒','Awakening'),p.awT,tr('大招 V','Ultimate V'),tr('承伤 −30%；普通技能冷却更快。','−30% damage taken; faster normal cooldowns.'));
 positive('cover',tr('一次性掩护','One-hit cover'),p.coverT-f,tr('队友支援／技能','Ally support or skill'),tr('下一次有效受击消耗。','Consumed on the next valid hit.'));
 positive('catalyst',tr('催化','Catalyst'),p.catT-f,tr('门捷列夫 R','Mendeleev R'),(p.catLv>=3?'+100%':'+50%')+' · '+tr('限符合条件的技能伤害','eligible skill damage'));
 positive('phase',tr('短暂无敌','Brief invulnerability'),p.inv,tr('闪避／受击保护／技能','Dodge, hit protection or skill'),tr('来源依触发动作而异。','Depends on the triggering action.'));
 negative('pin',tr('禁锢','Root'),Math.max((p.pinUntil||0)-f,p.rooted||0),tr('敌方技能／场地','Enemy skill or terrain'),tr('限制位移。','Restricts movement.'));
 negative('stun',tr('硬直／眩晕','Stagger / stun'),p.state==='hurt'?Math.max(p.stun||0,(p.hardStun||0)-f):0,tr('受击／敌方技能','Hit or enemy skill'),'');
 negative('frost',tr('冻结','Freeze'),p.state==='hurt'?(p.frostT||0)-f:0,tr('冰冻效果','Frost effect'),'');
 for(const area of G.zones||[])if(area.kind===9&&area.by===p)positive('domain',tr('已部署领域','Deployed domain'),area.life-area.t,tr('大招 III+','Ultimate III+'),tr('当前领域半径 ','Current field radius ')+number(area.r));
 negative('vulnerable',tr('易伤','Vulnerability'),(p.vulnT||0)-f,tr('敌方效果','Enemy effect'),tr('额外承伤系数 ','Extra incoming factor ')+'×'+number(p.vulnK||1.2));
 negative('tariff',tr('输出压制','Damage suppression'),(p.tariffT||0)-f,tr('敌方效果','Enemy effect'),'');
 return s;
}
function activeCard(box,p){
 add(box,'h4',tr('装备','Equipment'));
 const gear=Object.entries(gearOf(p)).filter(([id,l])=>GEAR[id]&&l>0);
 if(!gear.length)add(box,'p',tr('暂无装备。','No equipment yet.'),'overview-note');
 for(const [id,rank] of gear){
  const g=GEAR[id],raw=gearV(p,id);
  const percent=x=>number(100*x)+'%';
  let detail=copy(g.d(raw));
  if(id==='gloves')detail='+'+percent(raw)+' '+tr('伤害','damage');
  if(id==='battery')detail='+'+percent(raw)+' '+tr('能量获取','energy gain');
  if(id==='magnet')detail='+'+percent(raw)+' '+tr('怪物掉落信用点','monster credits');
  if(id==='watch')detail='−'+percent(Math.min(.30,raw))+' '+tr('技能冷却 · 装备减免上限 30%','skill cooldown · gear reduction cap 30%');
  if(id==='mask')detail='−'+percent(Math.min(.45,raw))+' '+tr('承受伤害 · 装备减免上限 45%','damage taken · gear mitigation cap 45%');
  const row=group(box,copy(g.n)+' '+marks[rank],detail);
  row.dataset.gear=id;
  add(row,'small',tr('来源：本局装备　·　持续：装备期间','Source: run equipment · while equipped'));
 }
 add(box,'h4',tr('加成与祝福','Upgrades and blessings'));
 const perks=(RUN.perks||[]).map(id=>PERKS.find(x=>x.id===id)).filter(Boolean);
 const meta=mtOf();
 if(!perks.length&&!meta.hp&&!meta.dmg)add(box,'p',tr('暂无已记录的祝福或基础属性加成。','No tracked blessings or baseline upgrades.'),'overview-note');
 for(const perk of perks){
  const row=group(box,copy(perk.name),copy(perk.desc));
  row.dataset.blessing=perk.id;
  add(row,'small',tr('来源：本局祝福　·　持续：本局','Source: blessing · this run'));
 }
 if(meta.hp)group(box,tr('种子库生命加成','Seed Vault health bonus'),'+'+number(5*meta.hp)+'% · '+tr('本局初始最大生命','starting max HP for this run'));
 if(meta.dmg)group(box,tr('种子库伤害加成','Seed Vault damage bonus'),'+'+number(3*meta.dmg)+'% · '+tr('本局伤害','run damage'));
 add(box,'h4',tr('增益与减益','Buffs and debuffs'));
 const status=statEntries(p);
 if(!status.length)add(box,'p',tr('当前未检测到可量化的状态。','No measurable tracked statuses active.'),'overview-note');
 for(const o of status){
  const row=group(box,o.title+' · '+(o.left==null?tr('计时未公开','Timer unavailable'):seconds(o.left)),o.note);
  row.dataset.status=o.key;row.dataset.kind=o.kind;
  add(row,'small',tr('来源：','Source: ')+o.source);
 }
 add(box,'p',tr('仅列出已接入的实时计时与来源。角色专属隐性条件见技能；本模式不套用 PvP 单招全局上限。','Shows tracked live timers and sources. Check skill conditions for hidden character-specific branches; PvP cast limits are not applied here.'),'overview-note');
}
function close(restore=true){
 if(!dialog)return;
 const view=dialog;dialog=null;
 if(view.open)view.close();
 view.remove();
 clearInput();
 if(restore&&opener?.isConnected)opener.focus();
 opener=null;
}
function show(trigger){
 if(!canOpen()||isOpen())return;
 clearInput();
 opener=trigger;
 dialog=document.createElement('dialog');
 dialog.id='dngCharacterSheet';
 dialog.lang='zh-Hans';
 dialog.setAttribute('aria-labelledby','dngOverviewTitle');
 const top=add(dialog,'header','','overview-top');
 const h=add(top,'div');
 add(h,'small',tr('地下旧城站 · 单人冒险','METRO UNDERWORLD / SOLO'));
 const title=add(h,'h2',tr('角色总览','Character overview'));title.id='dngOverviewTitle';
 const closeB=add(top,'button',tr('返回战斗','Resume')+' · Esc','overview-close');closeB.type='button';closeB.dataset.sheetClose='';
 closeB.addEventListener('click',()=>close());
 const body=add(dialog,'div','','overview-body');
 const p=G.players[0],c=classOf(p);
 baseCard(section(body,'identity',tr('角色档案','Profile')),p,c);
 statCard(section(body,'combat',tr('实时数值与技能','Live stats and skills')),p,c);
 activeCard(section(body,'effects',tr('装备与状态','Gear and effects')),p);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 document.body.append(dialog);dialog.showModal();
 closeB.focus();
}
function mount(shell){
 if(!stylesheet){
  stylesheet=document.createElement('link');stylesheet.rel='stylesheet';stylesheet.href='dungeon-world/character-overview.css';document.head.append(stylesheet);
 }
 const b=add(shell,'button',tr('角色','Character')+' · C');b.id='dngCharacter';b.type='button';b.dataset.overviewTrigger='';
 b.addEventListener('click',()=>show(b));
}
addEventListener('keydown',e=>{
 if(e.code!=='KeyC'&&e.code!=='Escape')return;
 if(!isOpen()&&(e.code==='Escape'||!canOpen()))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.repeat)return;
 if(isOpen())close();else show(document.getElementById('dngCharacter'));
},true);
window.SoloCharacterPanel=Object.freeze({isOpen,mount,close});
})();
