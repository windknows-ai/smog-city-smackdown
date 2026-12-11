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
function skillCard(box,p,c,index,key,data){
 const ult=key==='ult',sk=ult?null:c.sk[index],level=ult?Math.max(1,p.ultTier||1):Number(runSk(p)[key]||0);
 const locked=ult?!RUN.ult:!level, cd=ult?(p.pveUltCD||0):(p.cds[key]||0);
 const base=ult?PVE_CD_EXTRA:skillCdFrames(sk,p.cls,Math.max(level,1),p,pvePolicy());
 const cost=ult?ultCost(1,p):(sk[3]||0);
 const charges=ult?0:sigChg(p,key);
 const count=charges?(p.chg[key]??charges):0;
 const name=copy(ult?c.ult:sk[1]), label=ult?'I':books[index];
 const view=data?adapter.preview?.(label):null, shownRank=view?.available===false?level:view?.level??level;
 const shownCost=view?.current?.energy??cost;
 const card=add(box,'details','','overview-skill');
 Object.assign(card.dataset,{skill:key,locked:String(locked),cooldown:cd,nominal:base});
 const lastTier=ult?(p.dungeonLastUltTier||0):0;
 if(ult)card.dataset.lastCastTier=lastTier;
 const summary=add(card,'summary');summary.dataset.openSkill=key;
 add(summary,'kbd',label);
 const intro=add(summary,'span','','overview-skill-name');
 add(intro,'strong',name);
 add(intro,'small',locked?tr('未解锁','LOCKED'):ult?tr('可蓄力至 V 阶','Charge tiers I–V'):tr('等级 ','Rank ')+(marks[shownRank]??display(shownRank)));
 const values=add(summary,'span','','overview-skill-values');
 add(values,'span',display(shownCost)+' EN'+(ult?' · I':''));
 add(values,'span',locked?'—':charges?tr('次数 ','Charges ')+count+'/'+charges:cd?seconds(cd):tr('就绪','Ready'));
 const more=add(card,'div','','overview-skill-details');more.dataset.skillDetails=key;
 if(locked&&ult)add(more,'p',tr('进入首领战后解锁。本页列出解锁后的能耗。','Unlocks on entering the boss fight. Listed costs apply after unlock.'));
 else if(locked&&!data)add(more,'p',tr('需要先取得对应技能卷。','Obtain this ability’s scroll to unlock it.'));
 add(more,'p',copy(ult?c.ud:sk[4]));
 const parts=[[tr('剩余冷却','Remaining cooldown'),seconds(cd)]];
 if(!view?.current||view.current.cooldownSeconds==null)parts.unshift([tr('标准冷却','Standard cooldown'),seconds(base)]);
 if(charges)parts.push([tr('充能','Charges'),count+'/'+charges]);
 if(ult)parts.push([tr('最近施放档位','Last cast tier'),lastTier?marks[lastTier]:tr('尚未施放','Not cast yet')]);
 kv(more,parts);
 if(data)growthSkill(more,label,data,view);
 if(ult){
  add(more,'p',tr('大招档位由能量与按键挑战决定，不是技能点等级。','Ultimate charge tiers depend on energy and the input sequence, not skill points.'),'overview-note');
  for(const [index,tier] of matchUltimateTiers(p.cls,false,p,1,'zh').entries()){
   const row=group(more,tier.label+' · '+tier.cost+' EN',tier.effect.replaceAll('\n',' · '));
   row.dataset.ultChargeTier=index+1;row.dataset.ultChargeCost=tier.cost;
  }
 }else if(!data){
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
function statCard(box,p,c,data){
 if(!data){
 const root=add(box,'div','','overview-core');
 const overdrive=p.odT>0?1.25:1;
 const baseDmg=p.dmgK||1, factor=baseDmg*runEquipmentDamage(p)*overdrive*(p.cls==='jackma'?.9:1);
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
 }
 const skills=add(box,'div','','overview-skills');
 SLOTS.forEach((k,i)=>skillCard(skills,p,c,i,k,data));
 skillCard(skills,p,c,4,'ult',data);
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
 const kit=window.DungeonWorld?.campaignEquipment?.(p);
 if(!gear.length&&!kit)add(box,'p',tr('暂无装备。','No equipment yet.'),'overview-note');
 if(kit){
  const row=group(box,tr('终关保障装备','Final-floor guaranteed equipment'),tr('伤害至少 ×','Damage at least ×')+number(kit.damageFloor)+tr(' · 生命上限至少 ',' · Max HP at least ')+number(kit.hpFloor));
  row.dataset.gear='campaign-final-floor';
  add(row,'small',tr('来源：完成 3-4；仅在本局生效，不恢复当前生命','Earned by clearing 3-4; this run only; does not heal.'));
 }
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

const quality={common:'普通',uncommon:'精良',rare:'稀有',epic:'史诗',legendary:'传说',boss:'首领专属'};
const labels={hp:'生命上限',maxHp:'生命上限',lightDamage:'普攻伤害',heavyDamage:'重击伤害',skillDamage:'技能伤害',attackSpeed:'攻击速度',moveSpeed:'移动速度',mitigation:'伤害减免',cooldown:'冷却缩减',energyGain:'能量获取',healing:'治疗效果',goldGain:'金币获取',dash:'冲刺能力',damage:'伤害',heal:'治疗',shield:'护盾',controlSeconds:'控制（秒）',cooldownSeconds:'冷却（秒）',durationSeconds:'持续（秒）',energy:'能耗',range:'范围',hits:'命中段数',description:'效果'};
let adapter=null, request=0;
const replacement=new Map();
const display=v=>v==null?'—':typeof v==='number'?number(v):typeof v==='string'?copy(v):'—';
function readGrowth(){
 const value=adapter?.snapshot?.();
 return value&&typeof value==='object'?value:null;
}
function action(element,title,fn){
 const b=add(element,'button',title,'overview-growth-action');
 b.type='button';b.onclick=fn;return b;
}
function itemCard(root,item){
 const card=add(root,'div','','overview-growth-item');
 const tier=Object.hasOwn(quality,item.tier)?item.tier:'';
 if(tier)card.dataset.quality=tier;
 if(typeof item.icon==='string'){
  try{
   const url=new URL(item.icon,location.href);
   if(url.origin===location.origin&&/\.(png|webp|jpg|jpeg|svg)$/i.test(url.pathname)){
    const icon=add(card,'img','','overview-growth-icon');
    icon.src=url.href;icon.alt='';icon.onerror=()=>icon.remove();
   }
  }catch{}
 }
 add(card,'strong',copy(item.name||item.id));
 if(tier||item.kind==='boss')add(card,'small',[quality[tier],item.kind==='boss'&&tier!=='boss'&&quality.boss].filter(Boolean).join(' · '));
 for(const value of [item.effect,item.description])if(typeof value==='string'&&value)add(card,'p',copy(value));
 for(const [key,label] of [['skill','技能'],['source','来源'],['boss','来源 Boss'],['trigger','触发'],['requirements','前置'],['prerequisites','前置'],['state','状态'],['stack','层数']]){
  if(typeof item[key]==='string'||Number.isFinite(item[key]))add(card,'small',label+'：'+display(item[key]));
 }
 return card;
}
function growthStats(box,p,data){
 kv(box,[['生命',number(p.hp)+' / '+number(p.maxHp)],['护盾',number(p.barrier)],['能量',number(p.meter)+' / '+number(MAXM)],['金币',number(RUN.cr)]]);
 const attributes=add(box,'div');attributes.dataset.growth='stats';
 const breakdown=[['gear','装备'],['skill','技能强化'],['buff','临时状态'],['permanent','本局强化'],['temporary','临时强化']];
 const matched=Object.entries(data.stats||{}).filter(([,s])=>s&&typeof s==='object'&&(s.base!=null||s.final!=null||s.current!=null));
 if(!matched.length)add(attributes,'p','当前没有可用的属性明细。','overview-note');
 for(const [id,s] of matched){
  const detail=add(attributes,'details','','overview-growth-stat'),summary=add(detail,'summary');detail.dataset.growthStat=id;
  add(summary,'span',copy(s.label||labels[id]||id));add(summary,'strong',display(s.final??s.current));
  kv(detail,[['基础',display(s.base)],...breakdown.filter(([key])=>s[key]!=null).map(([key,label])=>[label,display(s[key])]),['最终',display(s.final??s.current)]]);
 }
}
function growthSkill(box,slot,data,book){
 if(!book)return;
 const lane=add(box,'div','','overview-growth-skill');lane.dataset.growthSkill=slot;
 if(book.available!==false&&(book.level!=null||book.max!=null))kv(lane,[['当前等级 / 上限',display(book.level)+' / '+display(book.max)]]);
 const keys=new Set([...Object.keys(book.current||{}),...Object.keys(book.next||{})]);
 const fields=[...keys].filter(key=>book.current?.[key]!=null||book.next?.[key]!=null);
 if(fields.length){
  add(lane,'p',book.next?'当前 → 升级后预览':'当前实际效果','overview-note');
  kv(lane,fields.map(key=>[labels[key]||key,display(book.current?.[key])+(book.next?' → '+display(book.next?.[key]):'')]));
 }
 if(typeof book.note==='string')add(lane,'p',copy(book.note),'overview-note');
 const maxed=Number.isFinite(book.level)&&Number.isFinite(book.max)&&book.level>=book.max;
 const affordable=book.available!==false&&book.canUpgrade!==false&&Number.isFinite(book.cost)&&book.cost>=0&&Number.isFinite(data.points)&&data.points>=book.cost&&!maxed;
 const upgrade=action(lane,book.available===false?'暂无可用升级':maxed?'已达最高等级':Number.isFinite(book.cost)?'升级 · '+number(book.cost)+' 技能点':'暂无可用升级',()=>submit({type:'upgrade',skill:slot}));
 upgrade.dataset.growthUpgrade=slot;upgrade.disabled=!affordable;
}
function growthEffects(box,data){
 const grid=add(box,'div');grid.dataset.growth='inventory';
 for(const [kind,title] of [['normal','特殊遗物'],['boss','Boss 专属遗物']]){
  const list=data.relics?.[kind];
  if(!Array.isArray(list))continue;
  add(grid,'h4',title+' · '+list.filter(Boolean).length+'/'+list.length);
  const slots=add(grid,'div','','overview-growth-slots');
  list.forEach((item,i)=>{
   const entry=add(slots,'div','','overview-growth-slot');
   entry.dataset.slotKind=kind;entry.dataset.slotIndex=i;
   if(item)itemCard(entry,kind==='boss'?{...item,kind}:item);
   else add(entry,'small',(i+1)+' · 空槽');
  });
 }
 const buffs=add(box,'div');buffs.dataset.growth='buffs';
 add(buffs,'h4','成长增益／减益');
 if(!data.buffs?.length)add(buffs,'p','暂无局内成长状态。','overview-note');
 for(const item of data.buffs||[]){
  const key=item.stat||'';
  group(buffs,copy(item.name||labels[key]||key||'临时效果'),
   [typeof item.value==='number'?display(item.value):'',item.source?'来源：'+copy(item.source):'',
   Number.isFinite(item.remaining)?'剩余 '+seconds(item.remaining):''].filter(Boolean).join(' · '));
 }
 const mods=add(box,'div');mods.dataset.growth='augmentations';
 add(mods,'h4','已选技能机制强化');
 const details=Array.isArray(data.augmentationDetails)?data.augmentationDetails:Object.entries(data.augmentations||{}).map(([id,stack])=>({id,stack}));
 if(!details.length)add(mods,'p','暂无已选强化。','overview-note');
 for(const item of details)itemCard(mods,item);
}

function growthRewards(box,data){
 for(const pending of data.pending||[]){
  if(pending.kind!=='offer'&&pending.kind!=='replace')continue;
  const rid=pending.rewardId, set=add(box,'section','','overview-growth-reward');
  if(pending.kind==='offer'){
   set.dataset.growthOffer=rid;
   add(set,'h4','选择一项技能强化');
   const grid=add(set,'div','','overview-growth-offer');
   for(const item of pending.options||[]){
    const card=itemCard(grid,item);
    const b=action(card,'选择此强化',()=>submit({type:'choose',rewardId:rid,optionId:item.id}));
    b.dataset.growthOption=item.id;
    if(typeof (item.requirements??item.prerequisites)==='string')b.setAttribute('aria-description',copy(item.requirements??item.prerequisites));
   }
  }else{
   const item=pending.relic,kind=item?.kind;
   if(!item||!['normal','boss'].includes(kind)){set.remove();continue;}
   set.dataset.growthReplace=rid;
   add(set,'h4',kind==='boss'?'替换一件 Boss 专属遗物':'替换一件特殊遗物');
   itemCard(set,item);
   const selected=replacement.get(rid);
   (data.relics?.[kind]||[]).forEach((current,i)=>{
    if(!current)return;
    const card=itemCard(set,current);
    const pick=action(card,'对比此槽位',()=>{
     replacement.set(rid,{slot:i,expectedRelicId:current.id});
     refresh();
     [...dialog.querySelectorAll('[data-growth-confirm-replace]')].find(x=>x.dataset.growthConfirmReplace===String(rid))?.focus();
    });
    pick.dataset.growthReplaceSlot=i;
    pick.setAttribute('aria-pressed',String(selected?.slot===i&&selected.expectedRelicId===current.id));
   });
   if(selected&&data.relics?.[kind]?.[selected.slot]?.id===selected.expectedRelicId){
    const previous=data.relics[kind][selected.slot];
    group(set,'即将替换：'+copy(previous.name||previous.id)+' → '+copy(item.name||item.id),'确认前不会移除旧遗物。');
    const b=action(set,'确认替换',()=>submit({type:'replace',rewardId:rid,...selected}));
    b.dataset.growthConfirmReplace=rid;
   }
   const decline=action(set,'放弃新遗物',()=>submit({type:'decline',rewardId:rid}));
   decline.dataset.growthDecline=rid;
  }
  const cancel=action(set,'暂不处理',()=>submit({type:'cancel',rewardId:rid}));
  cancel.dataset.growthCancel=rid;
 }
 for(const pending of data.deferred||[]){
  const set=add(box,'section','','overview-growth-reward');
  add(set,'h4',pending.kind==='replace'?copy(pending.relic?.name||'待替换遗物'):'待选技能强化');
  const b=action(set,'继续选择',()=>submit({type:'claim',rewardId:pending.rewardId}));
  b.dataset.growthResume=pending.rewardId;
 }
}
const statuses={'stale-slot':'遗物槽状态已变化，请重新选择。','stale-option':'强化已不适用，请重新打开。','insufficient-options':'此奖励没有三项可用强化。','insufficient-points':'技能点不足。','max-level':'已达到最高等级。','no-pending-choice':'奖励不再等待选择。','already-settled':'奖励已结算。','not-owned':'奖励当前不可领取。'};
const success=new Set(['applied','cancelled','declined','replacement-required','selection-required']);
async function submit(command){
 const view=dialog,auth=adapter;
 if(!view?.open||typeof auth?.dispatch!=='function'||view.dataset.submitting)return;
 view.dataset.submitting='true';
 view.querySelectorAll('.overview-growth-action:enabled').forEach(el=>{el.disabled=true;});
 let message='';
 try{
  const id=window.crypto?.randomUUID?.()||'growth-ui-'+Date.now().toString(36)+'-'+(++request).toString(36);
  const result=await auth.dispatch({id,...command});
  if(!success.has(result?.status))message=statuses[result?.status]||'成长操作未被确认。';
  if(command.rewardId)replacement.delete(command.rewardId);
 }catch{message='无法提交成长操作，请重试。';}
 if(dialog!==view||adapter!==auth)return;
 delete view.dataset.submitting;refresh(message);
 if(document.activeElement===document.body)view.querySelector('[data-sheet-close]')?.focus();
}
function refresh(message=''){
 if(!isOpen()||!canOpen())return;
 const body=dialog.querySelector('.overview-body'),pos=body.scrollTop;
 const expanded=new Set([...body.querySelectorAll('[data-skill][open]')].map(x=>x.dataset.skill));
 const expandedStats=new Set([...body.querySelectorAll('[data-growth-stat][open]')].map(x=>x.dataset.growthStat));
 const p=G.players[0],c=classOf(p),data=readGrowth();
 body.replaceChildren();
 baseCard(section(body,'identity','角色档案'),p,c);
 const combat=section(body,'combat','实时数值与技能');
 if(data){
  const points=add(combat,'p',Number.isFinite(data.points)?'可用技能点：'+number(data.points):'技能点尚不可用','overview-growth-points');
  points.dataset.growthPoints=data.points??'';
  growthStats(combat,p,data);
 }
 statCard(combat,p,c,data);
 const effects=section(body,'effects','装备与状态');
 activeCard(effects,p);
 if(data){
  growthEffects(effects,data);
  if(data.pending?.length||data.deferred?.length){
   const rewards=section(body,'rewards','待确认奖励');
   rewards.dataset.growth='rewards';
   growthRewards(rewards,data);
  }
 }
 body.querySelectorAll('[data-skill]').forEach(x=>{if(expanded.has(x.dataset.skill))x.open=true;});
 body.querySelectorAll('[data-growth-stat]').forEach(x=>{if(expandedStats.has(x.dataset.growthStat))x.open=true;});
 body.scrollTop=pos;
 dialog.querySelector('[data-growth-status]').textContent=message;
}
function close(restore=true){
 if(!dialog)return;
 const view=dialog;dialog=null;
 if(view.open)view.close();
 view.remove();
 replacement.clear();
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
 { const p=G.players[0],c=p&&classOf(p); if(c?.col)dialog.style.setProperty('--hero',c.col); }   // hero accent colour (2026-12-10 restyle)
 dialog.lang='zh-Hans';
 dialog.setAttribute('aria-labelledby','dngOverviewTitle');
 const top=add(dialog,'header','','overview-top');
 const h=add(top,'div');
 add(h,'small',tr('地下旧城站 · 单人冒险','METRO UNDERWORLD / SOLO'));
 const title=add(h,'h2',tr('角色总览','Character overview'));title.id='dngOverviewTitle';
 const closeB=add(top,'button',tr('返回战斗','Resume')+' · Esc','overview-close');closeB.type='button';closeB.dataset.sheetClose='';
 closeB.addEventListener('click',()=>close());
 const status=add(dialog,'p','','overview-growth-message');status.dataset.growthStatus='';status.setAttribute('role','status');
 add(dialog,'div','','overview-body');
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 document.body.append(dialog);dialog.showModal();refresh();
 closeB.focus();
}
function mount(shell,supplier=null){
 adapter=supplier;
 if(shell.querySelector('#dngCharacter')){if(isOpen())refresh();return;}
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
window.SoloCharacterPanel=Object.freeze({isOpen,mount,close,refresh,open:()=>show(document.getElementById('dngCharacter'))});
})();
