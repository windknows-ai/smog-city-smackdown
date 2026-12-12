/* Isolated Solo floor: native actors, native skills, independent map and run state. */
(function(){
'use strict';
const A=window.DungeonMap, V=window.DungeonScene;
const PLAYER_RADIUS=11;
const RANKS=['gale','root','vac','beam'];
const growthOwner='local', growthKeys={Q:'gale',E:'root',R:'vac',F:'beam'}, growthSlots=Object.keys(growthKeys);
// No approved reward schedule yet. Loopback-only developer fixtures are not
// available on preview/production hosts, even if a query parameter is supplied.
const growthFixture=new URLSearchParams(location.search).get('soloDungeonGrowth')==='1' &&
 ['localhost','127.0.0.1','[::1]'].includes(location.hostname)?window.__DUNGEON_GROWTH_FIXTURE_RULES__:null;
let growthSerial=0;
const encounters={
 'fight-a':[['gob','bot'],['gob','blob']],
 'fight-b':[['bot','brute'],['gob','gob']],
 'fight-c':[['gob','bomber','bot']],
 elite:[['bot','gob'],['brute','bot']],
 boss:[['golem']]
};
if(window.HqFieldRecords&&!SOLO_DUNGEON)window.HqDungeonCatalog=()=>[...new Set(Object.values(encounters).flat(2))].map(id=>({id,name:ET[id].name}));
if(!SOLO_DUNGEON)return;
const records=window.HqFieldRecords;
const labels={start:'检修入口','fight-a':'废气回收间','fight-b':'净化泵房','fight-c':'污染实验室',shop:'维修商店',chest:'封存仓库',elite:'高压反应室',boss:'污染核心',exit:'升降梯'};
// Fixed composition for geometry validation, not a release spawn/reward table.
const puriComposition={fight:3,elite:1,shop:1,chest:1};
const puriTypes={fight:encounters['fight-a'],elite:encounters.elite,boss:encounters.boss};
const puriNames={fight:'净化作业间',elite:'高压反应室'};
function makePreview(seed){
 const F=window.DungeonBiomeFloor;
 const run=F.makeRun(seed,[['C1-T01'],['C2-T01'],['C3-T01']]);
 const options={composition:puriComposition};
 if(!SOLO_PURIFICATION_B01)return F.make(run,1,1,options);
 // Fixed B01 sandbox: do not alter the chapter lottery or the Stage 1 geometry preview.
 const [c,...rest]=run.chapters;
 return F.make({...run,chapters:[{...c,boss:'C1-T01-B01'},...rest]},1,5,options);
}
// Bounded first-release routing. Existing native monster packs, no new
// economy/power curve. Keep their balance configuration identical to the
// existing dungeon sample; map chapter/stage are not legacy RUN multipliers.
const campaignCatalog=[['C1-T01'],['C2-T01'],['C3-T01']];
const campaignRooms=[
 {fight:encounters['fight-a'],elite:encounters.elite,minis:['gob','blob','bot','brute'],boss:'puri-siphon-body'},
 {fight:encounters['fight-c'],elite:encounters.elite,minis:['bot','gob','blob','brute'],boss:'baron'},
 {fight:encounters['fight-b'],elite:encounters.elite,minis:['brute','bot','gob','blob'],boss:'golem'}
];
function campaignFloor(seed,floor){
 const chapter=1+Math.floor((floor-1)/5),stage=1+(floor-1)%5;
 return window.DungeonBiomeFloor.make(window.DungeonBiomeFloor.makeRun(seed,campaignCatalog),chapter,stage,{composition:window.DungeonBiomeFloor.campaignComposition(seed,floor)});
}
// First-release room sizes: every fight/elite room holds 7-14 monsters (rising
// with the floor, rolled per room from the run seed). Monster stats are untouched;
// the room's credit budget is fixed (see lootScale) so more bodies != more gold.
const ROOM_CR_K=1.6;    // each room pays 60% more than the old 4-monster room did (funds the extra med kits)
function roomRoll(r){let h=2166136261>>>0;for(const ch of S.seed+'|'+S.floor+'|'+r.id)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;return h/4294967296;}
// Monsters per room by chapter (2026-12-10): ch1 4-7, ch2 5-9, ch3 7-11, random per room (a blob counts as 3: it splits in two).
const ROOM_SIZE=[[4,7],[5,9],[7,11]];
function roomSize(r){const [lo,hi]=ROOM_SIZE[Math.min(2,S.map.chapter-1)];return lo+Math.floor(roomRoll(r)*(hi-lo+1));}
const ELITE_HP_K=2;
const ELITES_PER_ROOM=4;   // elite rooms keep the old 4 glowing elites; the rest are ordinary escorts
const CAMPAIGN_ALIVE_LIMIT=3;
const campaignBodyCost=type=>type==='blob'?3:1; // parent and its two native split children
function campaignWaves(base,n,r){
 const pool=base.flat(),primary=[],waves=[];let i=Math.floor(roomRoll(r)*pool.length);
 const cheapest=Math.min(...pool.map(campaignBodyCost));let guard=pool.length*20;
 while(n>=cheapest&&guard-->0){const type=pool[i++%pool.length],cost=campaignBodyCost(type);if(cost>n)continue;primary.push(type);n-=cost;}   // bounded: a pool of only blobs can never spin forever
 for(let j=0;j<primary.length;j+=CAMPAIGN_ALIVE_LIMIT)waves.push(primary.slice(j,j+CAMPAIGN_ALIVE_LIMIT));
 return waves;
}
function campaignEncounter(r){
 const {chapter,stage}=S.map,pack=campaignRooms[chapter-1];
 if(r.type==='boss')return stage===5?[[pack.boss]]:[['mini:'+pack.minis[stage-1]]];
 const base=pack[r.type];if(!base)return base;
 return campaignWaves(base,roomSize(r),r);
}
const dropOf=(t,elite)=>(RDROP[t]||2)+(elite?3:0);
function roomLootK(r){
 if(!SOLO_DUNGEON_CAMPAIGN||!r||r.type==='boss')return 1;
 const pack=campaignRooms[S.map.chapter-1],old=(pack[r.type]||[]).flat(),now=(S.encounters[r.id]||[]).flat(),el=r.type==='elite';
 const sum=(a,cap)=>a.reduce((t,x,i)=>t+dropOf(x,el&&i<cap),0);
 const splitCredits=now.filter(t=>t==='blob').length*2*dropOf('blobling',false);
 return now.length?ROOM_CR_K*sum(old,old.length)/(sum(now,Math.min(ELITES_PER_ROOM,Math.ceil(now.length/2)))+splitCredits):1;
}
// Called by runLoot before the "+N CR" text so the number shown is the number paid.
// Campaign economy (2026-12-10): credits dropped grow 5% per floor, shop prices 6.5% per floor (compounding from 1-1).
const coinK=()=>SOLO_DUNGEON_CAMPAIGN?Math.pow(1.05,S.floor-1):1,priceK=()=>SOLO_DUNGEON_CAMPAIGN?Math.pow(1.065,S.floor-1):1;
function lootScale(e,base,economy){
 if(!active()||!SOLO_DUNGEON_CAMPAIGN)return null;
 if(e.T?.boss||e.mini)return Math.round(base*economy*coinK());
 const r=room(e._dungeonRoom||S.fighting);if(!r||r.type==='boss')return Math.round(base*economy*coinK());
 // Authored split children carry their room tag. Unbudgeted adds cannot inflate the pool.
 if(e.isAdd&&e._dungeonRoom!==r.id)return 0;
 // Scale the unrounded base payout before the economy multiplier; carry fractional credits across room kills.
 const c=S.lootCarry||(S.lootCarry={});const x=base*roomLootK(r)*economy*coinK()+(c[r.id]||0),out=Math.floor(x+1e-9);c[r.id]=Math.max(0,x-out);return out;
}
function pressureFloor(){
 return SOLO_DUNGEON_CAMPAIGN?S.map.chapter===1&&S.map.stage===5:SOLO_PURIFICATION_B01;
}
function campaignStage(){
 return S.done?'3-6':S.map.chapter+'-'+S.map.stage;
}
function campaignEquipment(p){
 return SOLO_DUNGEON_CAMPAIGN&&active()&&!G.pvp&&G.players[0]===p?S.campaignEquipment??null:null;
}
function syncCampaignEquipmentHp(p){
 const kit=campaignEquipment(p);if(!kit)return 0;
 const hpWithoutKit=p.maxHp-kit.hpApplied,extra=Math.max(0,kit.hpFloor-hpWithoutKit);
 p.maxHp=hpWithoutKit+extra;p.hp=Math.min(p.hp,p.maxHp);kit.hpApplied=extra;return extra;
}
// Max HP never exceeds 2.2x the hero's own base HP in the dungeon (2026-12-10); gear, life boosts and the final-floor kit all respect it.
const MAXHP_CAP_K=2.2;
function maxHpCap(p){const role=classOf(p);return Math.round((role.hp+(role.perks?.includes('hedge')?25:0))*MAXHP_CAP_K);}
function capMaxHp(p){const cap=maxHpCap(p);if(p.maxHp>cap){p.maxHp=cap;if(p.hp>cap)p.hp=cap;}}
function grantCampaignEquipment(p){
 if(!SOLO_DUNGEON_CAMPAIGN||S.floor!==15||S.campaignEquipment)return;
 const role=classOf(p),baseHp=role.hp+(role.perks.includes('hedge')?25:0);
 const damageFloor=2.3,hpFloor=Math.min(maxHpCap(p),Math.ceil(baseHp*2.5));
 const damageBefore=runEquipmentDamage(p);
 S.campaignEquipment={damageFloor,hpFloor,hpApplied:0};
 const hp=syncCampaignEquipmentHp(p);
 const name=LANG==='zh'?'终关保障装备':'Final-floor guaranteed equipment';
 receive('gear',name,hp,0,'hp');
 receive('gear',LANG==='zh'?'终关伤害保障':'Final-floor damage guarantee',Math.max(0,Math.round((damageFloor-damageBefore)*100)),0,'damage-percent');
 say(name);cue('open');emit('upgrade',p.x,p.y,{good:'gear'});
}
const puriArt={};
const puriArtReady=(SOLO_PURIFICATION_B01||SOLO_DUNGEON_CAMPAIGN)?Promise.all(['body','valve-left','valve-right'].map(async part=>{
 const img=new Image();img.src='dungeon-world/art/purification-enemies/c1-t01-b01-'+part+'.webp';
 await img.decode();puriArt[part]=img;
})):null;
// Candidate only: reuse the native melee actor in ordinary rooms while the
// authored mud-lane behavior remains a design item. Feet are registered
// across the three differently cropped original art poses.
const scraperPoses={};
if(SOLO_PURIFICATION)for(const [key,anchorX,footY] of [['idle',88,205],['windup',150,243],['active',131,229]]){
 const im=new Image();im.decoding='async';
 im.src='dungeon-world/art/purification-enemies/c1-t01-n01-'+key+'.webp';
 scraperPoses[key]={im,anchorX,footY,k:.26};
}
function purificationPose(o){
 if(!active()||!SOLO_PURIFICATION||S.map.theme!=='C1-T01'||o.type!=='gob'||room(o._dungeonRoom)?.type!=='fight')return null;
 const k=o.dead?'idle':o.state==='attack'?'active':o.state==='windup'?'windup':'idle';
 const pose=scraperPoses[k];return pose?.im.naturalWidth?pose:null;
}
let S=null, overlay=null, shell=null;
function active(){return !!(S&&typeof G!=='undefined'&&G===S.game);}
function growthActive(){return !!(active()&&S.progression&&MODE==='solo'&&G.run&&!G.pvp&&!G.training&&!NET.role&&!RUN?.co&&G.players.length===1);}
function startGrowth(p){
 if(!growthFixture||!window.DungeonProgression||MODE!=='solo'||!G.run||G.pvp||G.training||NET.role||RUN?.co||G.players.length!==1)return;
 const hero=p.cls,configured=growthFixture.upgrades?.[hero]??{}, skills=runSk(p),upgrades={};
 const cls=classOf(p);
 for(const [slot,key] of Object.entries(growthKeys)){
  const def=configured[slot],i=SLOTS.indexOf(key),sk=cls.sk[i];
  // Native ordinary ranks cap at III; use their actual entries, not a second multiplier.
  upgrades[slot]={max:3,cost:typeof def?.cost==='function'?def.cost:()=>0,
   preview:lv=>({cooldownSeconds:skillCdFrames(sk,hero,lv,p,pvePolicy())/60,energy:sk[3]||0,description:Lx(skillLevels(hero,i)[lv-1],0)})};
 }
 const maxHpRule=growthFixture.stats?.maxHp;
 const pilot=window.DungeonHeroAugmentSample;
 if(growthFixture.heroAugmentSample&&pilot){
  const roomId=o=>G.players.includes(o)?at(o)?.id:o?._dungeonRoom;
  try{
   S.growthPilot=pilot.createPilot({tuning:growthFixture.heroAugmentSample,active:growthActive,clock:()=>S.clock,room:roomId,foes,
    selected:by=>by===G.players[0]?S.progression.snapshot(growthOwner).augmentations:null,
    clearLine:(a,b)=>!blockShot(a.x,a.y,b.x,b.y),resolve:resolveAugment});
  }catch(_){S.growthPilot=null;}
 }
 const augmentations=S.growthPilot?{...(growthFixture.augmentations??{}),...pilot.options}:growthFixture.augmentations;
 const rules={...growthFixture,augmentations,stats:maxHpRule?{maxHp:maxHpRule}:{},upgrades:{[hero]:upgrades}};
 S.growthId='solo-growth-'+(++growthSerial);S.growthNative={applied:0,nextExpire:Infinity};S.growthDeferred=new Map();S.growthAugmentations=rules.augmentations;
 S.progression=DungeonProgression.createRun({id:S.growthId,mode:'solo-roguelike',rules,
  players:[{id:growthOwner,hero,skills:Object.fromEntries(growthSlots.map(k=>[k,skills[growthKeys[k]]])),stats:{maxHp:p.maxHp}}]});
}
function augmentContact(by,target,source,attack,loss){
 if(S?.growthPilot&&growthActive()&&by===G.players[0])S.growthPilot.contact({by,target,source,loss,attack});
}
function resolveAugment(d){
 const {by,target,type}=d;
 if(type==='guard'){
  if(by.barrier>0)return;
  by.barrier=d.amount;by.barrierT=d.duration;shieldHitFx(by);
 }else if(type==='refund'){
  const k=growthKeys[d.slot];if(!k||!(by.cds[k]>0))return;
  by.cds[k]=Math.max(0,by.cds[k]-d.amount);
 }else if(type==='slow'){
  if(target.hp<=0||target.slowZ>=d.amount)return;
  target.slowZ=d.amount;
 }else{
  const hp=target.hp;
  hkHit(by,target,{dmg:d.amount,noMeter:true,keepHeld:true,hs:1,shake:1,kb:0,dungeonAugment:true,react:true,el:type==='arc'?'energy':'steel'});
  if(target.hp>=hp)return;
  if(type==='arc')tsPath(by,2,[[d.source.x,d.source.y-30],[target.x,target.y-(target.z||0)-40]],17);
  else hkFx({kind:'wuStaffHit',by,x:target.x,y:target.y-(target.z||0)-fh(target)*.5,a:by.face,life:12});
 }
 emit('skill-augmentation',target.x,target.y,{id:d.id,amount:d.amount});
}
function growthSnapshot(){
 if(!growthActive())return null;
 const data=S.progression.snapshot(growthOwner);
 if(!data)return null;
 const p=G.players[0],hp=data.stats.maxHp;
 if(hp)data.stats.maxHp={...hp,label:'最大生命',gear:p.maxHp-hp.final,final:p.maxHp};
 const buffs=data.buffs.map(b=>b.stat==='maxHp'?{...b,name:'临时最大生命强化'}:b);
 const augmentationDetails=Object.fromEntries(Object.keys(data.augmentations).flatMap(id=>{
  const a=Object.hasOwn(S.growthAugmentations??{},id)&&S.growthAugmentations[id];
  return a?[[id,{name:a.name,skill:a.skill,effect:a.effect,description:a.description,tier:a.tier}]]:[];
 }));
 return {...data,buffs,augmentationDetails,runId:S.growthId,deferred:[...S.growthDeferred.values()].map(x=>({...x}))};
}
function growthPreview(skill){
 if(!growthActive())return null;
 const p=G.players[0],value=S.progression.preview(growthOwner,skill);
 if(skill==='I')return value&&{...value,available:false,current:{cooldownSeconds:PVE_CD_EXTRA/60,energy:ultCost(1,p),description:'大招的能量档位不是技能等级；尚未接入可分配的独立成长效果。'}};
 return value;
}
function refreshGrowthStats(p){
 if(!growthActive())return;
 const values=S.progression.snapshot(growthOwner);if(!values)return;
 const n=S.growthNative,d=values.stats.maxHp;
 n.nextExpire=values.buffs.reduce((f,b)=>b.stat==='maxHp'?Math.min(f,S.clock+b.remaining):f,Infinity);
 if(d){
  // Preserve existing vest/native max-HP contributions separately. Repeating a
  // receipt, rendering, and floor transitions do not compound the grant.
  const extra=d.final-d.base,base=p.maxHp-n.applied;
  if(extra!==n.applied){p.maxHp=Math.max(1,base+extra);n.applied=p.maxHp-base;syncCampaignEquipmentHp(p);p.hp=Math.min(p.hp,p.maxHp);}
 }
}
function growthDispatch(cmd){
 if(!growthActive()||!cmd)return {status:'inactive'};
 const p=G.players[0],key=growthKeys[cmd.skill];
 if(cmd.type==='upgrade'){
  if(!growthSlots.includes(cmd.skill))return {status:'unavailable-skill'};
  const lv=runSk(p)[key];S.progression.syncSkillLevel(growthOwner,cmd.skill,lv);
  if(lv!==S.progression.snapshot(growthOwner).skills[cmd.skill])return {status:'native-level-mismatch'};
 }
 const pending=cmd.type==='cancel'?S.progression.snapshot(growthOwner).pending.find(x=>x.rewardId===cmd.rewardId):null;
 const result=S.progression.dispatch(growthOwner,cmd);
 if(result.replayed)return result;
 if(result.status==='cancelled'&&pending)S.growthDeferred.set(cmd.rewardId,pending);
 if(result.status==='replacement-required'||result.status==='selection-required'||result.status==='applied'||result.status==='declined')S.growthDeferred.delete(cmd.rewardId);
 if(result.status==='applied'){
  if(key&&cmd.type==='upgrade')runSk(p)[key]=result.level;
  refreshGrowthStats(p);
  if(result.amount)receive('bless','技能点 +'+result.amount,1);
  if(result.delta)receive('bless','最大生命 '+(result.delta>0?'+':'')+result.delta,1);
  if(result.relic)receive('gear',result.relic.name,1,Number(result.relic.tier)||0);
  if(result.augmentation)receive('bless',result.augmentation.name,1);
 }
 return result;
}
function queueGrowthReward(d){
 if(!growthActive()||!d||!Number.isFinite(d.x??G.players[0].x)||!Number.isFinite(d.y??G.players[0].y))return false;
 const p=G.players[0],x=d.x??p.x,y=d.y??p.y;
 if(!A.isFloor(S.map,x,y)||S.progression.issue({...d,owner:growthOwner}).status!=='issued')return false;
 // Reuse the existing reward arc and pickup animation; stop before grants until
 // the magnet intersects the player. Fixture art is not new relic art.
 scatter(x,y,d.id,1,'reward');return true;
}
function scope(){W=S.map.w;GT=0;GB=S.map.h;}
function unscope(){W=960;GT=335;GB=505;}
const center=r=>[r.x+r.w/2,r.y+r.h/2];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function at(o){return A.roomAt(S.map,o.x,o.y);}
function room(id){return S.map.rooms.find(r=>r.id===id);}
function enemies(){return G.enemies.filter(x=>x.hp>0&&!x.dead&&!x.remove);}
// Walkable footprint = the visible base of each sprite (half its drawn width, flattened for the top-down view), so feet
// neither sink into a reactor's sides nor hit an invisible wall around the thin pipe stack (2026-12-10).
const PROP_FOOT={crate:[27,13],column:[36,15],tank:[54,19],console:[21,12],counter:[56,20],chest:[46,16]};
function propFoot(o){const f=PROP_FOOT[o.kind];return f?{rx:f[0],ry:f[1],fy:o.y-f[1]*.45}:{};}
function obstructions(){return S.props.filter(p=>!p.broken&&p.kind!=='portal');}
function entryDoors(){return S.map.corridors.flatMap(c=>c.doors);}
function locked(){const pending=[];for(const [d,m] of S.gates??[]){if(m.open&&m.from>.35&&S.clock-m.f<8)pending.push(d);}return pending.length?S.closed.concat(pending):S.closed;}
function bodyOK(x,y,r){return A.canStand(S.map,x,y,r,locked(),obstructions());}
// Every dungeon body shares this planar solver, regardless of native animation height.
function solver(r,bounds){
 const doors=locked(),props=obstructions();
 return (x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&
  (!bounds||x>=bounds.x+r&&y>=bounds.y+r&&x<=bounds.x+bounds.w-r&&y<=bounds.y+bounds.h-r)&&A.canStand(S.map,x,y,r,doors,props);
}
function recover(allow,anchors){
 for(const q of anchors)if(q&&allow(...q))return q;
 for(const q of anchors){
  if(!q||!q.every(Number.isFinite))continue;
  for(let d=12;d<=384;d+=12)for(let i=0;i<16;i++){
   const a=i*Math.PI/8,x=q[0]+d*Math.cos(a),y=q[1]+d*Math.sin(a);
   if(allow(x,y))return [x,y];
  }
 }
 return null;
}
function slide(o,prev,r,bounds,anchor,watchEntry=false){
 const tx=o.x,ty=o.y,allow=solver(r,bounds);
 let origin=prev&&allow(...prev)?prev:null;
 if(!origin)origin=recover(allow,[S.legal.get(o),anchor,bounds&&center(bounds),!bounds&&center(room('start'))]);
 if(!origin)return false;
 let [x,y]=origin;
 const d=Math.hypot(tx-x,ty-y);
 if(Number.isFinite(d)&&d>0){
  // Cap malformed displacements, but preserve their direction. Six units is smaller
  // than the thinnest blocker and the minimum body diameter.
  const k=Math.min(1,(S.map.w+S.map.h)/d),n=Math.ceil(d*k/6),dx=(tx-x)*k/n,dy=(ty-y)*k/n;
  for(let j=0;j<n;j++){
   let moved=false;
   if(allow(x+dx,y+dy)){x+=dx;y+=dy;moved=true;}
   else{
    if(dx&&allow(x+dx,y)){x+=dx;moved=true;}
    if(dy&&allow(x,y+dy)){y+=dy;moved=true;}
    // Head-on into a rounded prop: glance off along its edge instead of stopping dead.
    if(!moved)for(const a of [.45,-.45,.9,-.9,1.25,-1.25]){const c=Math.cos(a),s=Math.sin(a),ax=dx*c-dy*s,ay=dx*s+dy*c;if(allow(x+ax,y+ay)){x+=ax;y+=ay;moved=true;break;}}
   }
   if(!moved)break;
   // Arm an encounter at the first legal interior sample, not just the final
   // endpoint. The rest of this displacement cannot use the old open-door state.
   if(watchEntry&&enterAt(x,y))break;
  }
 }
 if(!Number.isFinite(o.z)){o.z=0;if('vz' in o)o.vz=0;}
 if('vx' in o&&(!Number.isFinite(o.vx)||!Number.isFinite(tx)||Math.abs(tx-x)>.1))o.vx=0;
 if('vy' in o&&(!Number.isFinite(o.vy)||!Number.isFinite(ty)||Math.abs(ty-y)>.1))o.vy=0;
 o.x=x;o.y=y;S.legal.set(o,[x,y]);return true;
}
function bound(p,prev){
 const ok=slide(p,prev,PLAYER_RADIUS,room(S.fighting),null,true);
 if(ok&&p.state==='dash'&&p.t>0&&!(p.t%2)&&prev){
  const dx=p.x-prev[0],dy=p.y-prev[1],n=Math.hypot(dx,dy);
  if(n>1){
   // Use actual movement, so an oblique wall slide never throws trails through the wall.
   const x=dx/n,y=dy/n;
   for(const k of [-1,0,1])G.parts.push({type:'spark',x:p.x-x*9-y*k*7,y:p.y-p.z-8-y*9+x*k*7,
    vx:-x*(2.8+Math.abs(k)*.5),vy:-y*(2.8+Math.abs(k)*.5),life:9,max:9,w:1.4,color:'rgba(173,238,211,.8)'});
  }
 }
 return ok;
}
function direction(x,y,dead=0){
 const n=Math.hypot(x,y);return Number.isFinite(n)&&n>dead?[x/n,y/n]:null;
}
function dashInput(p){
 const held=p.inp.held,keys=DEV.solo.held;
 // gatherInputs may also include the pad's legacy axis-to-arrow conversion;
 // distinguish physical keyboard directions before choosing true analog axes.
 const digital=direction((keys.right?1:0)-(keys.left?1:0),(keys.down?1:0)-(keys.up?1:0));
 let padVector=null, buttonVector=null;
 const pads=navigator.getGamepads?.()??[];
 for(let i=0;i<Math.min(4,pads.length);i++){
  const gp=pads[i];if(!gp?.connected)continue;
  const buttons=gp.buttons,pushed=(k)=>!!(buttons?.[k]?.pressed||buttons?.[k]?.value>.5);
  if(DEV['pad'+i]?.pressed.dash)p.buf.dash=9;
  padVector=direction(gp.axes[0]||0,gp.axes[1]||0,.20);
  buttonVector=direction(+pushed(15)-pushed(14),+pushed(13)-pushed(12));
  break; // Single local Solo player, first connected gamepad.
 }
 const analog=S.stick??buttonVector??padVector;
 if(analog&&!digital){
  const [x,y]=analog;
  held.left=x<-.25;held.right=x>.25;
  held.up=y<-.25;held.down=y>.25;
 }
 const chosen=digital??analog;
 if(chosen)p._dngLastMove=chosen;
}
function startDash(p){
 const [x,y]=p._dngLastMove??[p.face||1,0];
 p.dashDir=x;p.dashY=y;
 if(Math.abs(x)>.075)p.face=Math.sign(x);
}
function dashVelocity(p,speed){p.vx=p.dashDir*speed;p.vy=p.dashY*speed;}
function move(p,x,y){
 const prior=[p.x,p.y];p.x=x;p.y=y;
 return p.isP?bound(p,prior):enemyBound(p,prior);
}
function enemyBound(e,prev,steer=false){
 const r=room(e._dungeonRoom||S.fighting);if(!r)return;
 // Boss and valve art share an anchored chassis; never steer the added sub-targets.
 if(e._puriAnchor&&!e.dead){[e.x,e.y]=e._puriAnchor;e.z=e.vx=e.vy=e.vz=0;return;}
 const fresh=!S.legal.has(e),rad=Math.min(16,(e.T.w||24)*.35);
 if(!e._dungeonRoom)e._dungeonRoom=r.id;
 if(fresh&&!solver(rad,r)(e.x,e.y)){
  // Native boss/add creation often requests the original arena edge.
  const allow=solver(rad,r),hint=[clamp(e.x,r.x+32,r.x+r.w-32),clamp(e.y,r.y+32,r.y+r.h-32)];
  const spot=recover(allow,[hint,center(r)]);if(!spot){e.remove=true;return;}
  [e.x,e.y]=spot;prev=spot;
 }
 slide(e,prev||S.legal.get(e)||[e.x,e.y],rad,r);
 // Rooted and training foes stand still intentionally; do not steer them out of walls.
 if(steer&&prev&&!e.dead&&e.state==='move'&&!(e.rooted>0)&&!e.trainingDummy&&Math.hypot(e.x-prev[0],e.y-prev[1])<.2){
  const p=G.players[0],a=Math.atan2(p.y-e.y,p.x-e.x),order=(e.id%2)?[1,-1]:[-1,1];
  for(const side of order){const t=a+side*1.13,x=e.x+Math.cos(t)*2.0,y=e.y+Math.sin(t)*2.0;
   if(solver(rad,r)(x,y)){e.x=x;e.y=y;S.legal.set(e,[x,y]);break;}
  }
 }
}
function settle(){
 const changed=o=>{const q=S.legal.get(o);return !q||q[0]!==o.x||q[1]!==o.y||!Number.isFinite(o.z);};
 for(const p of G.players)if(changed(p))bound(p,S.legal.get(p));
 for(const e of G.enemies)if(changed(e))enemyBound(e);
}
// Keep actual world actors in bounds; purely visual effects still use their authored offsets.
const HK_BODIES=new Set(['decoy','robovac','mifan','speaker','train','car','coil','tower','tank','tree','sapling','pal']);
function effect(o,x,y){
 if(!o.by||!HK_BODIES.has(o.kind))return;
 const anchor=[o.by.x,o.by.y],prior=S.legal.get(o)||anchor;
 if(x!==undefined){o.x=x;o.y=y;}
 slide(o,prior,8,null,anchor);
}
function deployable(o){
 if(o.kind!==5||!o.by)return;
 const anchor=[o.by.x,o.by.y];
 slide(o,S.legal.get(o)||anchor,8,null,anchor);
}
function sprintLane(p){
 const r=at(p);return r?[r.x+14,r.x+r.w-14]:[p.x-140,p.x+140];
}
function foes(by){
 const p=G.players.includes(by)?by:G.players[0],r=p&&at(p);
 return r?G.enemies.filter(e=>e._dungeonRoom===r.id):[];
}
// Skill lane aim (2026-12-12). Most skills were authored for the side-on arena: they reach along the caster's row only,
// so in the top-down dungeon a foe above or below was never hit. When a damaging skill starts, the hero turns to the
// nearest foe in auto-target range and side-steps onto its row (at most AIM_STEP px; walls still block). Shield skills,
// movement skills while a direction is held, and skills that already reach every direction (AIM_FREE) are left alone.
const AIM_STEP=170,AIM_GAP=90,AIM_FREE=new Set(["rgvine","mklink","cnflight","cncoin","ljchip","crbicycle","pmpacket","pmall","nwgrav","dwflock","dwselect","pcguernica","crburst","tpwire","mzrequiem","blstep","blfury","mdreact","msdribble","jbcut","gtbsod","gtupdate","grstrike","nwthird"]);
function aimCast(p,id){
 if(!S||G.pvp||!p?.isP||p.hp<=0)return null;
 const kind=typeof SKTYPE!=='undefined'?SKTYPE[id]:null;
 const held=p.inp?.held||{};
 // a movement skill follows the direction the player is holding; with no direction held it goes for the nearest foe
 if(kind==='SHIELD'||AIM_FREE.has(id)||(kind==='MOVE'&&(held.left||held.right||held.up||held.down)))return null;
 const e=hkNear(p,p.x,p.y);if(!e)return null;
 const dx=e.x-p.x,dy=e.y-p.y,f=Math.abs(dx)>6?Math.sign(dx):(p.face||1);p.face=f;
 // a foe straight above/below: also back off a little so it ends up in front, not inside the hero
 const nx=Math.abs(dx)<AIM_GAP?e.x-f*AIM_GAP:p.x;
 const want=Math.abs(dy)<=18?0:Math.sign(dy)*Math.min(Math.abs(dy)-6,AIM_STEP);
 if(!want&&nx===p.x)return {e,step:0};
 const x0=p.x,y0=p.y;
 p.ghosts?.push({x:p.x,y:p.y,z:p.z,face:p.face,life:12,lean:.2,cyc:p.cyc});
 move(p,nx,p.y+want);
 return {e,step:Math.hypot(p.x-x0,p.y-y0)};
}
function clipProjectile(pr){
 const r=pr.kind==='clone'?7:2;
 if(!Number.isFinite(pr.x)||!Number.isFinite(pr.y)||!Number.isFinite(pr.vx))return true;
 const from=pr.by||pr.from;
 if(!S.projectiles.has(pr)){
  S.projectiles.add(pr);
  if(from&&blockShot(from.x,from.y,pr.x,pr.y,r))return true;
 }
 return blockShot(pr.x,pr.y,pr.x+pr.vx,pr.y,r);
}
function blockShot(x,y,tx,ty,r=2){
 if(![x,y,tx,ty].every(Number.isFinite))return true;
 const allow=solver(r,null);
 const d=Math.hypot(tx-x,ty-y);if(d>Math.hypot(S.map.w,S.map.h))return true;
 const steps=Math.max(1,Math.ceil(d/7));
 for(let n=1;n<=steps;n++){const a=x+(tx-x)*n/steps,b=y+(ty-y)*n/steps;if(!allow(a,b))return true;}
 return false;
}
function blockHit(e,a){const p=a?.by||ME;if(!p||!G.players.includes(p)||!e._dungeonRoom)return false;return at(p)?.id!==e._dungeonRoom;}
function emit(kind,x,y,more={}){S.events.push({kind,x,y,f:S.clock,...more});if(S.events.length>64)S.events.shift();}
function cue(kind){if(!AC)return; if(kind==='lock'){tone('triangle',125,56,.16,.13);noise(.16,.15,600,1,'lowpass');} else if(kind==='open'){tone('triangle',80,178,.16,.11);tone('sine',388,453,.12,.10,0,.09);} else if(kind==='coin'){tone('triangle',790,1170,.08,.14);tone('sine',1180,1600,.09,.08,0,.042);} else if(kind==='land'){tone('triangle',520,315,.05,.07);} else if(kind==='chest'){tone('triangle',166,95,.12,.11);tone('triangle',450,560,.13,.10,0,.08);} else if(kind==='portal'){tone('sine',111,470,.38,.13);noise(.4,.08,720,1,'bandpass');}}
function scatter(x,y,v,n=1,kind='coin'){
 for(let i=0;i<n;i++){if(S.drops.length>=72 && kind==='coin'){const existing=S.drops.find(d=>d.kind==='coin'&&Math.hypot(d.x-x,d.y-y)<180);if(existing){existing.v+=v;continue;}}const a=-Math.PI/2+(i-(n-1)/2)*.69+.18*(S.clock%3-1),mag=1.6+.5*(i%3);S.drops.push({x,y,z:18+(i%2)*9,v,kind,vx:Math.cos(a)*mag,vy:Math.sin(a)*mag+2.0,vz:5.9+i%3*.55,rot:0,spin:i*.4,size:kind==='coin'?20:31,mode:'air',bounces:0,f:S.clock});}
}
const pickupLife=245, pickupRepeat=60, pickupLimit=5;
function receive(kind,name,amount,tier=0,stat=null,source){
 if(!(amount>0))return;
 records?.receipt(kind,name,amount,tier,stat,source);
 const list=S.pickups??(S.pickups=[]),now=S.clock;
 const i=list.findIndex(r=>r.kind===kind&&r.name===name&&r.tier===tier&&now-r.last<=pickupRepeat);
 if(i>=0){
  const [r]=list.splice(i,1);
  r.amount+=amount;r.count++;r.last=now;list.unshift(r);
 } else list.unshift({kind,name,amount,tier,count:1,start:now,last:now,stat});
 if(list.length>pickupLimit)list.length=pickupLimit;
}
function settleDrop(d,p){
 if(d.kind==='reward'){
  const id='pickup:'+d.v;
  const r=growthDispatch({id,type:'claim',rewardId:d.v});
  if(!r.replayed&&(r.status==='replacement-required'||r.status==='selection-required'))
   queueMicrotask(()=>{if(growthActive())window.SoloCharacterPanel?.open?.();});
  if(r.status!=='applied'&&r.status!=='replacement-required'&&r.status!=='selection-required'){d.mode='done';return;}
 } else if(d.kind==='energy'){
  const before=p.meter;p.meter=Math.min(MAXM,p.meter+d.v);
  receive('energy','能量芯',p.meter-before);
 } else if(d.kind==='gear'){
  const own=gearOf(p),was=gearV(p,'vest');
  if((own.vest||0)<d.v){
   own.vest=d.v;const before=p.maxHp; p.maxHp+=Math.round(gearV(p,'vest')-was);syncCampaignEquipmentHp(p);const hp=p.maxHp-before;
   receive('gear','太阳能护甲 '+GR[d.v],hp,d.v,'hp');
  }
  say('装备拾取 · '+GEAR.vest.n+' '+GR[d.v]);autosave('gear');sfx('perk');emit('upgrade',p.x,p.y,{good:'gear'});
 } else {
  const before=RUN.cr;RUN.cr+=d.v;
  receive('coin','金币',RUN.cr-before);
 }
 d.mode='done';cue('coin');emit('pickup',p.x,p.y,{good:d.kind});
}
function dropStep(p){for(const d of S.drops){
 if(d.mode==='air'){
  const nx=d.x+d.vx,ny=d.y+d.vy;if(A.isFloor(S.map,nx,ny)){d.x=nx;d.y=ny;}else{d.vx*=-.55;d.vy*=-.55;}
  d.z+=d.vz;d.vz-=.55;d.rot+=.16;d.spin+=.27;
  if(d.z<=0){d.z=0;d.bounces++;if(d.bounces===1){d.vz=Math.max(1.15,-d.vz*.36);d.vx*=.38;d.vy*=.38;cue('land');}else{d.mode='floor';d.rot=0;d.f=S.clock;}}
 }else if(d.mode==='floor'){
  d.spin+=.074;if(S.clock-d.f>8&&distance(d,p)<86){d.mode='magnet';d.f=S.clock;d.ox=d.x;d.oy=d.y;}
 }else if(d.mode==='magnet'){
  const q=Math.min(1,(S.clock-d.f)/14),h=q*q;d.x=d.ox+(p.x-d.ox)*h;d.y=d.oy+(p.y-d.oy)*h;d.z=28*Math.sin(q*Math.PI);d.spin+=.41;
  if(q>=1)settleDrop(d,p);
 }}S.drops=S.drops.filter(d=>d.mode!=='done');}
function loot(e,v){if(v<=0)return true;const r=room(e._dungeonRoom||S.fighting)||at(e);if(!r)return false;const x=clamp(e.x,r.x+18,r.x+r.w-18),y=clamp(e.y,r.y+18,r.y+r.h-18);scatter(x,y,v);return true;}
function onDeath(e){
 if(S.puri&&['left','right'].includes(e._puriPart)){
  const {body,cycle}=S.puri;
  const n=cycle.breakValve(e._puriPart,S.clock);e.remove=true;
  if(SOLO_DUNGEON_CAMPAIGN){const c=S.puri.camp||(S.puri.camp={});(c.repair||(c.repair={}))[e._puriPart]=S.clock+(c.p2?540:720);}
  sparks(e.x,e.y-40,1,14,false);sfx('clang');say('阀门破裂 · 机体过热');
  if(n&&!body.dead){body.hp=Math.max(0,body.hp-n);body.flash=14;if(body.hp<=0)kill(body,1,{kb:8,by:G.players[0]});}
  return;
 }
 if(e._puriPart==='body'&&S.puri)for(const valve of [S.puri.left,S.puri.right]){valve.dead=true;valve.remove=true;}
 if(e._dungeonRoom)records?.enemy(e.type,'kills');
 e._worldDeathF=S.clock;emit('death',e.x,e.y,{boss:!!e.T.boss,enemy:e.type});if(e.T.boss){S.bossEndF=S.clock;sfx('boom',.8);}
 if((e.T.boss||e._puriPart==='body')&&!RUN.ult&&ultEarned()){RUN.ult=true;say('1-5 大 Boss 击败 · 大招 I 已解锁');popText(e.x,e.y-e.T.h-40,'ULT UNLOCKED','#ffd84a',24,90);}}
// Campaign: the ultimate (I) unlocks only after the chapter-1 final boss (1-5). Other dungeon samples keep the old rule.
function ultEarned(){return !SOLO_DUNGEON_CAMPAIGN||S.map.chapter>1||S.map.stage===5;}
function seedSelected(){const q=new URLSearchParams(location.search).get('seed');return q&&/^\d+$/.test(q)?Number(q):q||Math.floor(Math.random()*4294967295);}
function resetFloor(seed,carry){
 // Campaign monster scaling (2026-12-10): floor 1 = 1-1 ... 15 = 3-5; read by runHpK/runDmgK in index.html.
 window.CAMPAIGN_TIER=SOLO_DUNGEON_CAMPAIGN?S.floor-1:null;
 const p=G.players[0];S.map=SOLO_DUNGEON_CAMPAIGN?campaignFloor(seed,S.floor):SOLO_PURIFICATION?makePreview(seed):A.make(seed);
 const byRoom=r=>SOLO_DUNGEON_CAMPAIGN?campaignEncounter(r):puriTypes[r.type];
 S.encounters=SOLO_PURIFICATION?Object.fromEntries(S.map.rooms.map(r=>[r.id,byRoom(r)]).filter(([,wave])=>wave)):encounters;
 S.labels=SOLO_PURIFICATION?Object.fromEntries(S.map.rooms.map(r=>[r.id,puriNames[r.type]?puriNames[r.type]+' '+r.id.split('-').at(-1):labels[r.type]])):labels;
 S.rooms=Object.fromEntries(S.map.rooms.map(r=>[r.id,{visited:r.id==='start',clear:false}]));
 S.props=S.map.rooms.flatMap(r=>r.props.map(o=>({...o,...propFoot(o),id:r.id+':'+o.kind+':'+o.x,room:r.id,hp:o.kind==='crate'?2:Infinity})));
 S.legal=new WeakMap();S.projectiles=new WeakSet();S.drops=[];S.pickups=[];S.events=[];S.gates=null;S.puri=null;S.waves=[];S.spawnAt=0;S.clearAt=0;S.fighting=null;S.done=false;S.interact=false;S.shopItems=null;S.lootCarry=null;S.splitQueue=[];S.bossEndF=null;S.portalReadyF=null;S.transition=carry?{start:S.clock,kind:'enter'}:null;
 G.enemies=[];G.boss=null;G.queue=[];G.proj=[];G.roots=[];G.hk=[];G.zones=[];G.bhz=[];G.parts=[];G.texts=[];G.props=[];G.mols=[];G.pickups=[];G.winT=0;G.between=0;G.tstop=0;G.banner=0;G.aq=G.aqFloor=100;G.truckT=9999999;
 const [x,y]=center(room('start'));Object.assign(p,{x,y,z:0,vx:0,vy:0,vz:0,state:'idle',t:0,face:1});if(carry){RUN.ult=RUN.ult||!SOLO_DUNGEON_CAMPAIGN||S.floor>5;G.state='play';}
 S.legal.set(p,[x,y]);S.cam={x:x-480,y:y-270,at:performance.now()};refreshDoors();say(carry?'进入下一层试跑':'沿走廊探索；小地图已标出首领、精英、商店和宝箱');
 if(carry)grantCampaignEquipment(p);
}
function begin(hero){
 window.SoloCharacterPanel?.close(false);
 S?.progression?.end();
 initAudio();MODE='solo';PVP=null;RUNON=true;LEVEL=0;SOLO_CLS=hero;
 RUN={v:1,hero,world:0,stage:0,loop:0,cr:0,gas:0,sk:Object.fromEntries(RANKS.map(k=>[k,1])),ult:false,perks:[],hp:1,meter:125,seed:93711,rr:0,diff:DIFF};
 newGame('play');
 G.wave=0;G.waves=[{name:'DUNGEON',spawns:[],max:1,d:0}];if(overlay){overlay.remove();overlay=null;}if(shell){shell.remove();shell=null;}
 S={game:G,map:null,floor:1,seed:seedSelected(),current:'start',msg:'',until:0,clock:0};
 startGrowth(G.players[0]);
 resetFloor(S.seed,false);mount();
 if(SOLO_DUNGEON_CAMPAIGN&&SAVE){S.runId=SAVE.newRunId();S.createdAt=new Date().toISOString();writeSave('stage',true);markResumeUrl();}
}
function exit(){savePanel?.remove();savePanel=null;window.SoloCharacterPanel?.close(false);S?.progression?.end();if(shell)shell.remove();shell=null;if(overlay)overlay.remove();overlay=null;S=null;unscope();}
function refreshDoors(){
 S.closed=entryDoors().filter(d=>d.room===S.fighting||d.room==='exit'&&!S.rooms.boss.clear);
 const set=new Set(S.closed);if(!S.gates)S.gates=new Map();
 const updated=new Map();let opened=false,closed=false;
 for(const d of entryDoors()){
  const old=S.gates.get(d),open=!set.has(d),changed=!!old&&old.open!==open;
  if(changed){emit('gate',d.x+d.w/2,d.y+d.h/2,{open});if(open)opened=true;else closed=true;}
  updated.set(d,{open,amt:old?.amt??(open?0:1),f:changed?S.clock:(old?.f??S.clock),from:changed?old.amt:(old?.from??(open?0:1))});
 }
 S.gates=updated;if(opened)cue('open');if(closed)cue('lock');
}
function say(msg){S.msg=msg;S.until=G.frame+125;}
function spawnPressureBoss(r){
 const [x,y]=center(r);
 const make=(kind,x,y,hp,w,h)=>{
  const core=kind==='body',e=mkEnemy(core?'golem':'bot');
  Object.assign(e,{x,y,z:0,hp,maxHp:hp,shield:0,trainingDummy:true,_puriPart:kind,
   _dungeonRoom:r.id,_worldSpawnF:S.clock,face:1,type:'puri-siphon-'+kind,
   T:{...e.T,w,h,fly:false,poise:99}});
  e.poise=poiseMax(e);
  G.enemies.push(e);enemyBound(e,[x,y]);e._puriAnchor=[e.x,e.y];return e;
 };
 const body=make('body',x,y+38,502,86,150);
 body._puriName='虹吸总站 · 双铜阀';G.boss=body;
 const left=make('left',x-73,y+49,28,40,38),right=make('right',x+86,y+49,28,40,38);
 S.puri={body,left,right,cycle:window.DungeonPurificationB01.create(r,body,S.clock),phase:null,
  makeValve:side=>make(side,body.x+VALVE_OFF[side][0],body.y+VALVE_OFF[side][1],28,40,38)};
 emit('boss',body.x,body.y,{boss:true});sfx('roar');
}
// ---- Campaign 1-5 rework (2026-12-10): the siphon station can no longer be beaten from one safe spot.
// 1) it relocates every attack and charges at the player; 2) while a copper valve stands the body takes 20% damage,
// broken valves are re-sealed after 12 s (9 s in phase 2); 3) below 50% HP: faster charges plus toxic pools under the
// player; 4) only the vent window takes full (+25%) damage, otherwise 60% once both valves are down.
const VALVE_OFF={left:[-73,11],right:[86,11]},BOSS_SPOTS=[[0,38],[-120,-10],[120,-10],[-120,80],[120,80],[0,-60]];
function campaignBossTick(p){
 const b=S.puri,body=b.body,r=room(body._dungeonRoom),ph=b.phase,[cx,cy]=center(r);
 const c=b.camp||(b.camp={});c.repair??={};c.pools??=[];c.nextCharge??=S.clock+200;c.nextPool??=0;
 if(!c.p2&&body.hp<=body.maxHp*.5){c.p2=true;say('二阶段 · 机体失控');sfx('roar');G.shake=Math.max(G.shake,14);popText(body.x,body.y-190,'PHASE 2','#ff8a5c',26,80);}
 const valves=[b.left,b.right].filter(v=>v&&!v.dead&&!v.remove).length;
 body.dmgTakenK=ph?.kind==='vent'?1.25:valves?.2:.6;
 // re-seal broken valves
 for(const side of ['left','right'])if(c.repair[side]&&S.clock>=c.repair[side]){c.repair[side]=0;b.cycle.repairValve(side);b[side]=b.makeValve(side);say('阀门修复 · 本体重新减伤');sfx('clang');popText(body.x,body.y-170,'VALVE SEALED','#9fe0ff',20,60);}
 // pick a new spot whenever the attack cycle changes
 if(ph&&ph.kind!==c.kind){c.kind=ph.kind;if(ph.kind!=='vent'&&!c.charge){const opts=BOSS_SPOTS.map(([dx,dy])=>[cx+dx,cy+dy]).filter(q=>Math.hypot(q[0]-body.x,q[1]-body.y)>60);c.spot=opts[Math.floor(Math.random()*opts.length)];}}
 const place=(x,y)=>{x=clamp(x,r.x+110,r.x+r.w-110);y=clamp(y,r.y+150,r.y+r.h-70);body.x=x;body.y=y;body._puriAnchor=[x,y];
  for(const side of ['left','right']){const v=b[side];if(v&&!v.dead){v.x=x+VALVE_OFF[side][0];v.y=y+VALVE_OFF[side][1];v._puriAnchor=[v.x,v.y];}}};
 if(c.charge){const ch=c.charge;
  if(S.clock>=ch.fire){const dx=ch.to[0]-body.x,dy=ch.to[1]-body.y,d=Math.hypot(dx,dy),sp=c.p2?13:11;
   if(d<=sp||S.clock>ch.fire+50){place(ch.to[0],ch.to[1]);c.charge=null;c.nextCharge=S.clock+(c.p2?140:230);G.shake=Math.max(G.shake,9);sfx('boom');dust(body.x,body.y,14);}
   else{place(body.x+dx/d*sp,body.y+dy/d*sp);
    if(!ch.hit&&p.hp>0&&p.z<30&&Math.hypot(p.x-body.x,(p.y-body.y)*1.4)<78&&at(p)?.id===body._dungeonRoom){ch.hit=true;const dir=Math.sign(dx)||1;if(hurtPlayer(p,16,dir,false,'smog',body)==='hit')move(p,p.x+dir*80,p.y);}}}
 } else if(ph?.kind!=='vent'&&S.clock>=c.nextCharge&&at(p)?.id===body._dungeonRoom){
  const to=[clamp(p.x,r.x+110,r.x+r.w-110),clamp(p.y,r.y+150,r.y+r.h-70)];
  c.charge={from:[body.x,body.y],to,fire:S.clock+(c.p2?40:55)};c.spot=null;say('机体冲撞 · 离开冲撞线');sfx('warn');
 } else if(c.spot&&ph?.kind!=='vent'){const dx=c.spot[0]-body.x,dy=c.spot[1]-body.y,d=Math.hypot(dx,dy),sp=c.p2?2.8:2;if(d<=sp){place(...c.spot);c.spot=null;}else place(body.x+dx/d*sp,body.y+dy/d*sp);}
 // phase 2: toxic pools dropped under the player
 if(c.p2&&S.clock>=c.nextPool&&at(p)?.id===body._dungeonRoom){c.nextPool=S.clock+150;c.pools.push({x:p.x,y:p.y,r:68,arm:S.clock+60,end:S.clock+240,tick:0});sfx('warn');}
 for(const o of c.pools)if(S.clock>=o.arm&&S.clock<o.end&&S.clock>=o.tick&&p.hp>0&&p.z<10&&Math.hypot(p.x-o.x,(p.y-o.y)*1.5)<o.r){o.tick=S.clock+30;hurtPlayer(p,6,Math.sign(p.x-o.x)||1,false,'smog',body);}
 c.pools=c.pools.filter(o=>S.clock<o.end);
}
function drawCampaignBossFx(){
 const c=S.puri?.camp;if(!c||S.puri.body.dead)return;
 ctx.save();
 for(const o of c.pools){const on=S.clock>=o.arm,a=on?Math.min(1,(o.end-S.clock)/40):.5+.3*Math.sin(S.clock*.3);
  ctx.globalAlpha=a;ctx.fillStyle=on?'rgba(120,230,90,.32)':'rgba(170,240,120,.12)';ctx.strokeStyle=on?'#8dff6a':'#d8ff9a';ctx.lineWidth=on?3:2;ctx.setLineDash(on?[]:[8,6]);
  ctx.beginPath();ctx.ellipse(o.x,o.y,o.r,o.r/1.5,0,0,Math.PI*2);ctx.fill();ctx.stroke();}
 if(c.charge&&S.clock<c.charge.fire){const {from,to}=c.charge,k=1-(c.charge.fire-S.clock)/55;
  ctx.globalAlpha=.35+.4*k;ctx.setLineDash([12,8]);ctx.strokeStyle='#ff7a4a';ctx.lineWidth=104;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(from[0],from[1]);ctx.lineTo(to[0],to[1]);ctx.globalAlpha=.16+.2*k;ctx.stroke();
  ctx.globalAlpha=.9;ctx.lineWidth=3;ctx.setLineDash([]);ctx.strokeStyle='#ffb07a';ctx.stroke();}
 ctx.restore();
}
function stepPressureBoss(p){
 const b=S.puri;if(!b||b.body.dead)return;
 const {body,cycle}=b;const phase=b.phase=cycle.tick(S.clock,body.hp/body.maxHp);
 if(SOLO_DUNGEON_CAMPAIGN)campaignBossTick(p);
 if(phase.start===S.clock){
  const messages={intro:'左阀排压 · 右阀虹吸',push:'左侧排压 · 离开浅水区',pull:'右侧虹吸 · 离开浅水区',sweep:'机颈横扫 · 离开警示带',vent:'排汽泄压 · 输出窗口'};
  say(messages[phase.kind]);if(phase.area)sfx('warn');
 }
 if(phase.fire&&window.DungeonPurificationB01.inside(phase.area,p.x,p.y)&&at(p)?.id===body._dungeonRoom){
  const dir=(phase.kind==='push'?-1:Math.sign(body.x-p.x))||1;
  const result=hurtPlayer(p,18,dir,false,'smog',body);
  if(result==='hit'&&phase.kind!=='sweep')move(p,p.x+dir*92,p.y+(phase.kind==='pull'?Math.sign(body.y-p.y)*38:0));
  sfx('boom');
 }
}
function drawPressureBoss(o){
 if(o._puriPart!=='body')return;
 const x=o.x-202*.82,y=o.y-(o.z||0)-415*.82,d=.82;
 const draw=(part,dx,dy)=>{
  const art=puriArt[part];ctx.drawImage(art,x+dx*d,y+dy*d,art.naturalWidth*d,art.naturalHeight*d);
 };
 draw('body',0,0);
 if(!S.puri.left.dead)draw('valve-left',55,101);
 if(!S.puri.right.dead)draw('valve-right',274,108);
}
function drawPressureWarning(){
 const b=S.puri,p=b?.phase;
 if(!p?.area||b.body.dead)return;
 const a=p.area,active=S.clock>=p.activeAt;
 ctx.save();ctx.fillStyle=active?'rgba(240,145,72,.25)':'rgba(218,139,57,.12)';ctx.strokeStyle=active?'#f7a253':'#e4bd74';
 ctx.lineWidth=active?3:2;ctx.setLineDash(active?[]:[10,7]);ctx.fillRect(a.x,a.y,a.w,a.h);ctx.strokeRect(a.x,a.y,a.w,a.h);ctx.restore();
}
function pressureSnapshot(){
 const b=S.puri;if(!b)return null;
 return {hp:b.body.hp,valves:{left:Math.max(0,b.left.hp),right:Math.max(0,b.right.hp)},kind:b.phase?.kind,area:b.phase?.area,phase2:!!b.phase?.phase2};
}
function spawnWave(){
 const r=room(S.fighting);const wave=S.waves.shift()||[];
 if(pressureFloor()&&r.type==='boss'){spawnPressureBoss(r);S.spawnAt=0;return;}
 const [cx,cy]=center(r);
 const managed=SOLO_DUNGEON_CAMPAIGN&&['fight','elite'].includes(r.type);
 // spread the room's elites over its waves (1-2 per wave) instead of opening with three at once
 let eliteNow=managed&&r.type==='elite'?Math.min(wave.length,Math.ceil(S.eliteBudget/(S.waves.length+1))):0;
 wave.forEach((type,j)=>{const e=spawn(type,false,!managed);let q={x:cx+(j%2?-1:1)*(105+j*42),y:cy+(j%3-1)*95};
  if(distance(G.players[0],q)<128||!bodyOK(q.x,q.y,17))q={x:cx-95+j*95,y:cy+110};
  Object.assign(e,{x:clamp(q.x,r.x+34,r.x+r.w-34),y:clamp(q.y,r.y+32,r.y+r.h-32),_dungeonRoom:r.id,_worldSpawnF:S.clock,cd:Math.max(e.cd,35),elite:managed ? eliteNow-->0&&S.eliteBudget-->0 : r.type==='elite'||e.elite});
  if(e.elite&&SOLO_DUNGEON_CAMPAIGN){e.maxHp=Math.round(e.maxHp*ELITE_HP_K);e.hp=e.maxHp;}   // real elites: 2x HP (damage unchanged)
  enemyBound(e,[e.x,e.y]);records?.enemy(e.type,'seen');emit('spawn',e.x,e.y,{boss:!!e.T.boss,enemy:e.type});if(e.T.boss)emit('boss',e.x,e.y,{boss:true});
 });
 S.spawnAt=0;
}
function queueCampaignBloblings(e){
 if(!active()||!SOLO_DUNGEON_CAMPAIGN||e.type!=='blob'||e.mini||e.isAdd||e._dungeonRoom!==S.fighting)return false;
 const r=room(S.fighting);if(!r||!['fight','elite'].includes(r.type))return false;
 for(const d of [-1,1])S.splitQueue.push({room:r.id,x:e.x+d*22,y:e.y+d*8,d});
 return true;
}
function flushCampaignBloblings(){
 if(!S.splitQueue.length)return;
 let available=CAMPAIGN_ALIVE_LIMIT-enemies().length;
 while(available-->0&&S.splitQueue.length){
  const q=S.splitQueue.shift(),r=room(q.room);if(!r||r.id!==S.fighting)continue;
  const b=spawn('blobling',true,false);
  Object.assign(b,{x:clamp(q.x,r.x+26,r.x+r.w-26),y:clamp(q.y,r.y+26,r.y+r.h-26),_dungeonRoom:r.id,_worldSpawnF:S.clock,face:q.d,state:'air',vz:5,vx:q.d*2.5,z:10});
  enemyBound(b,[b.x,b.y]);records?.enemy(b.type,'seen');emit('spawn',b.x,b.y,{boss:false,enemy:b.type});
 }
}
function trigger(r){S.fighting=r.id;S.waves=S.encounters[r.id].map(a=>a.slice());S.eliteBudget=SOLO_DUNGEON_CAMPAIGN?Math.min(ELITES_PER_ROOM,Math.ceil(S.waves.flat().length/2)):ELITES_PER_ROOM;/* smaller rooms: about half are elites, max 4 */const ultNow=!RUN.ult&&r.type==='boss'&&!SOLO_DUNGEON_CAMPAIGN;RUN.ult=RUN.ult||ultNow;refreshDoors();say(r.type==='boss'?(ultNow?'污染核心启动 · I 已解锁':'污染核心启动'):'入口封闭 · 清理房内敌人');sfx('warn');S.spawnAt=G.frame+22;}
function enterAt(x,y){
 const r=A.roomAt(S.map,x,y);
 if(!r)return false;
 S.rooms[r.id].visited=true;
 if(S.fighting||S.rooms[r.id].clear||!S.encounters[r.id])return false;
 // Lock only once the entire player is inside and clear of every closing
 // doorway. A blanket wall inset leaves a passable strip around the room.
 const radius=PLAYER_RADIUS;
 if(x<r.x+radius||x>r.x+r.w-radius||y<r.y+radius||y>r.y+r.h-radius)return false;
 const doors=entryDoors().filter(d=>d.room===r.id);
 if(!A.canStand(S.map,x,y,radius,doors))return false;
 S.current=r.id;trigger(r);return true;
}
function input(){const p=G.players[0];if(!p)return;p.buf.jump=0;delete p.inp.held.jump;
 if(S.transition?.kind==='exit'){p.inp.held={};for(const k in p.buf)p.buf[k]=0;}
 else dashInput(p);
 if(p.buf.light>0||p.buf.heavy>0){
  const obj=S.props.find(o=>o.kind==='crate'&&!o.broken&&distance(p,o)<60&&Math.sign(o.x-p.x)===p.face);
  if(obj&&G.frame-(obj.last||-999)>24){obj.last=G.frame;obj.hitF=S.clock;obj.hp-=p.buf.heavy>0?2:1;if(obj.hp<=0){obj.broken=true;obj.brokenF=S.clock;scatter(obj.x,obj.y,2);emit('crate',obj.x,obj.y);sfx('break');}}
 }
}
function takeShop(i,p){
 const item=S.shopItems[i];if(item.sold||RUN.cr<item.price){say('余额不足或商品已售出');return;}
 if(item.k==='heal'&&p.hp>=p.maxHp||item.k==='energy'&&p.meter>=MAXM){say('当前已满');return;}
 if(item.k==='maxhp'&&p.maxHp>=maxHpCap(p)){say('生命上限已满（基础 2.2 倍）');return;}
 if(item.k==='scroll'&&item.lv!=null&&(runSk(p)[item.slot]|0)!==item.lv){say((runSk(p)[item.slot]|0)<item.lv?'先买前一张同技能卷轴':'该技能已升过这一级');return;}
 const before={hp:p.hp,en:p.meter,level:item.slot?runSk(p)[item.slot]|0:0,gear:item.g?gearOf(p)[item.g]|0:0,perks:new Set(RUN.perks)};
 shopBuy(i,p);
 if(item.sold){
  autosave('shop');
  if(item.k==='heal')receive('heal','急救包',p.hp-before.hp,0,null,'shop');
  // No restocking (2026-12-10): every item, med kit included, sells once.
  if(item.k==='energy')receive('energy','能量芯',p.meter-before.en,0,null,'shop');
  else if(item.k==='scroll'){
   const j=SLOTS.indexOf(item.slot),lv=runSk(p)[item.slot]|0;
   if(growthActive())S.progression.syncSkillLevel(growthOwner,growthSlots[j],lv);
   receive('scroll',KEYLAB.solo[j]+' · '+L(classOf(p).sk[j][1])+' '+ROMAN[lv],Math.max(0,lv-before.level),lv,null,'shop');
  } else if(item.k==='maxhp')receive('gear','生命强化',item.v,0,'hp','shop');
  else if(item.k==='revive')receive('bless','复活币',1,0,null,'shop');
  else if(item.k==='gear'){
   const lvl=gearOf(p)[item.g]|0;
   if(lvl>before.gear)receive('gear',GEAR[item.g].n+' '+GR[lvl],item.g==='vest'?p.hp-before.hp:GEAR[item.g].v*GTM[lvl],lvl,item.g==='vest'?'hp':null,'shop');
  }
  for(const perk of RUN.perks)if(!before.perks.has(perk))receive('bless',PERKS.find(x=>x.id===perk)?.name??'祝福',1,0,null,'shop');
 }
 const counter=S.props.find(o=>o.kind==='counter');const dx=shopDX(i,S.shopItems.length);
 if(item.sold){emit(item.k==='scroll'?'upgrade':'shop',counter.x+dx,counter.y+72,{toX:p.x,toY:p.y,good:item.k,price:item.price});if(item.k==='scroll'){emit('upgrade',p.x,p.y,{toX:p.x,toY:p.y,good:item.k});say('技能强化 '+KEYLAB.solo[SLOTS.indexOf(item.slot)]);}else say({heal:'已使用急救包',energy:'已使用能量电芯',gear:'已装备 '+(GEAR[item.g]?.n??''),maxhp:'最大生命 +'+item.v,revive:'获得复活币（倒下时自动复活一次）'}[item.k]||'已购买');}
}
// Shop stock (2026-12-10, rev 2): 3-6 goods in one centred row; always a med kit and an energy cell. Prices follow each
// item's own value (scroll by the level it buys, gear by tier). A skill can show up twice: the second scroll is the
// next level (II -> III) at that level's price and unlocks once the first one is bought.
const SHOP_GAP=96,shopDX=(i,n)=>(i-(n-1)/2)*SHOP_GAP;
const SHOP_ORDER=['heal','energy','maxhp','revive','gear','scroll'],MAXHP_PCT=.08;   // life boost: +8% max HP (2026-12-10)
function rollShop(p){
 const ch=1+Math.floor((S.floor-1)/5),off=p.cls==='jackma'?.9:1,pk=priceK(),price=b=>Math.round(b*off*pk),rnd=Math.random;
 const sk=runSk(p),pool=p.maxHp<maxHpCap(p)?[{k:'maxhp',pct:MAXHP_PCT,price:price(80),w:1.4}]:[];
 for(const slot of SLOTS){const lv=sk[slot]|0;if(lv>0&&lv<3)pool.push({k:'scroll',slot,lv,price:price(RPRICE[lv]),w:1.6});}
 const own=gearOf(p),t=Math.min(3,ch);for(const g of ['vest','mask','battery'])if((own[g]|0)<t)pool.push({k:'gear',g,t,price:price(GPRICE[t]),w:1.1});
 if(!(RUN.revive>0))pool.push({k:'revive',price:price(220),w:.8});
 const out=[{k:'heal',price:price(30)},{k:'energy',price:price(25)}],n=3+Math.floor(rnd()*4);
 while(out.length<n&&pool.length){let x=rnd()*pool.reduce((a,b)=>a+b.w,0),i=0;while(i<pool.length-1&&(x-=pool[i].w)>0)i++;
  const [it]=pool.splice(i,1);delete it.w;out.push(it);
  if(it.k==='scroll'&&it.lv+1<3)pool.push({k:'scroll',slot:it.slot,lv:it.lv+1,price:price(RPRICE[it.lv+1]),w:.9});}
 return out.sort((a,b)=>SHOP_ORDER.indexOf(a.k)-SHOP_ORDER.indexOf(b.k)||(a.slot===b.slot?a.lv-b.lv:0));
}
// Chest loot (2026-12-10): 15-35 CR in 3-5 piles plus one random bonus; better odds once an elite room on this floor is cleared.
function chestLoot(o){
 const p=G.players[0],ch=1+Math.floor((S.floor-1)/5),good=S.map.rooms.some(x=>x.type==='elite'&&S.rooms[x.id]?.clear);
 const coins=Math.round((15+Math.floor(Math.random()*21))*coinK()),piles=3+Math.floor(Math.random()*3);scatter(o.x,o.y+23,Math.max(1,Math.round(coins/piles)),piles);
 const table=good?[['scroll',3],['gear',3],['maxhp',1.5],['heal',1],['energy',1]]:[['scroll',1.5],['gear',1.5],['maxhp',1.2],['heal',2.5],['energy',2.5]];
 let x=Math.random()*table.reduce((a,b)=>a+b[1],0),kind=table.find(t=>(x-=t[1])<=0)?.[0]||'energy';
 const sk=runSk(p),open=SLOTS.filter(k=>(sk[k]|0)>0&&(sk[k]|0)<3),t=Math.min(5,Math.min(3,ch)+(good&&Math.random()<.35?1:0));
 if(kind==='gear'&&(gearOf(p).vest|0)>=t)kind=open.length?'scroll':'energy';
 if(kind==='scroll'&&!open.length)kind='energy';
 if(kind==='maxhp'&&p.maxHp>=maxHpCap(p))kind='heal';
 if(kind==='scroll'){const k=open[Math.floor(Math.random()*open.length)],j=SLOTS.indexOf(k);sk[k]=(sk[k]|0)+1;
  if(growthActive())S.progression.syncSkillLevel(growthOwner,growthSlots[j],sk[k]);
  receive('scroll',KEYLAB.solo[j]+' · '+L(classOf(p).sk[j][1])+' '+ROMAN[sk[k]],1,sk[k],null,'chest');emit('upgrade',o.x,o.y,{toX:p.x,toY:p.y,good:'scroll'});say('宝箱 · 技能强化 '+KEYLAB.solo[j]+' → '+ROMAN[sk[k]]);}
 else if(kind==='gear'){scatter(o.x+16,o.y+17,t,1,'gear');say('宝箱 · 掉出装备');}
 else if(kind==='maxhp'){const v=Math.min(maxHpCap(p)-p.maxHp,Math.max(1,Math.round(p.maxHp*MAXHP_PCT)));p.maxHp+=v;p.hp+=v;receive('gear','生命强化',v,0,'hp','chest');emit('upgrade',o.x,o.y,{toX:p.x,toY:p.y,good:'gear'});say('宝箱 · 生命强化 +'+v);sfx('perk');}
 else if(kind==='heal'){const before=p.hp;restoreHp(p,p.maxHp*.3,p.maxHp,'shop-kit');receive('heal','急救包',p.hp-before,0,null,'chest');say('宝箱 · 急救包');}
 else {scatter(o.x+16,o.y+17,45,1,'energy');say('宝箱 · 大能量芯');}
}
function shopStand(r,p){
 if(!S.shopItems){S.shopItems=rollShop(p);G.shop={items:S.shopItems,sel:0};}
 const counter=S.props.find(o=>o.room===r.id&&o.kind==='counter');
 return S.shopItems.map((it,i)=>({x:counter.x+shopDX(i,S.shopItems.length),y:counter.y+72,it,i}));}
const INTERACT_RANGE=86;
const popupNumber=n=>String(Math.round(n*10)/10);
function shopPopup(it,p){
 const missing=Math.max(0,it.price-RUN.cr),base={price:it.price,missing,action:'buy'};
 if(it.k==='heal'){
  const heal=Math.max(0,Math.min(p.maxHp-p.hp,p.maxHp*.35*HEAL_BOOST));
  return {...base,name:'急救包',category:'消耗品 · 标准',icon:'aid',effect:'恢复 45.5% 最大生命 · 本次 +'+popupNumber(heal)+' HP',duration:'立即生效 · 每件限购 1 次',blocked:heal<=0?'生命已满':null};
 }
 if(it.k==='energy'){
  const en=Math.max(0,Math.min(60,MAXM-p.meter));
  return {...base,name:'能量芯',category:'消耗品 · 标准',icon:'cell',effect:'恢复 60 能量 · 本次 +'+popupNumber(en),duration:'立即生效 · 每件限购 1 次',blocked:en<=0?'能量已满':null};
 }
 if(it.k==='scroll'){
  const i=SLOTS.indexOf(it.slot),cur=runSk(p)[it.slot]|0,lv=it.lv??cur,next=Math.min(3,lv+1);
  return {...base,name:L(classOf(p).sk[i][1])+' 强化卷轴',category:'技能强化 · '+KEYLAB.solo[i]+' · '+ROMAN[lv]+' → '+ROMAN[next],icon:'scroll',
   // Only damage skills show a damage multiplier; shields / movement / control show what the next level does (2026-12-10).
   effect:['DAMAGE','ZONE'].includes(SKTYPE[classOf(p).sk[i][0]])?'基础伤害倍率 '+(100+30*Math.max(0,lv-1))+'% → '+(100+30*Math.max(0,next-1))+'%':(L((SKLV_TXT[classOf(p).sk[i][0]]||[])[next-1]||'')||'等级提升，冷却缩短'),duration:'技能冷却 '+fmtCd(skillCdFrames(classOf(p).sk[i],p.cls,lv,p,true))+' → '+fmtCd(skillCdFrames(classOf(p).sk[i],p.cls,next,p,true))+' · 本局有效',
   blocked:lv>=3?'技能已满级':cur<lv?'先买前一张同技能卷轴':cur>lv?'该技能已升过这一级':null};
 }
 if(it.k==='gear'&&GEAR[it.g]){
  const gear=GEAR[it.g],lv=gearOf(p)[it.g]|0;
  return {...base,name:gear.n+' '+GR[it.t],category:'装备 · '+GR[it.t]+' 阶',icon:'gear',
   effect:gear.d(gear.v*GTM[it.t]),duration:'本局有效 · 覆盖低阶同款，不叠加',blocked:lv>=it.t?'已拥有同阶或更高装备':null};
 }
 if(it.k==='maxhp'){const v=Math.min(maxHpCap(p)-p.maxHp,it.pct?Math.max(1,Math.round(p.maxHp*it.pct)):it.v);return {...base,blocked:v<=0?'生命上限已满（基础 2.2 倍）':null,name:'生命强化',category:'强化 · 永久',icon:'apple',effect:'最大生命 +'+Math.round((it.pct||0)*100)+'%（本次 +'+v+'），并立即回复 '+v+' HP',duration:'本局有效 · 限购 1 次'};}
 if(it.k==='revive')return {...base,name:'复活币',category:'道具 · 一次性',icon:'sun',effect:'倒下时自动以 50% 生命复活一次',duration:'本局有效 · 同时只能持有 1 枚',blocked:RUN.revive>0?'已持有复活币':null};
 return {...base,name:'补给',category:'商店',icon:'cell',effect:'',duration:'每件限购 1 次'};
}
function interactables(r,p){
 if(!r||S.transition)return [];
 const objects=[];
 if(r.type==='shop')for(const o of shopStand(r,p))if(!o.it.sold){
  const popup=shopPopup(o.it,p);
  objects.push({...o,id:'shop:'+o.i,popup,name:popup.name+' · '+o.it.price+' CR',do:()=>takeShop(o.i,p)});
 }
 if(r.type==='chest'&&!S.rooms[r.id].clear){
  const o=S.props.find(o=>o.room===r.id&&o.kind==='chest');
  if(o&&o.openF==null)objects.push({...o,name:'开启补给宝箱',popup:{name:'补给宝箱',category:'房间互动 · 宝箱',icon:'chest',effect:'打开后掉落补给。',duration:'只能开启一次 · 内容开启后揭晓',action:'open'},
   do(){o.openF=S.clock;emit('chest',o.x,o.y);cue('chest');say('正在开启补给宝箱');}});
 }
 if(r.type===(SOLO_PURIFICATION?'boss':'exit')&&S.rooms.boss.clear){
  const o=S.props.find(o=>o.room===r.id&&o.kind==='portal');
  if(o)objects.push({...o,name:'净化传送门 → 通关',popup:{name:'净化传送门',category:'房间互动 · 出口',icon:'portal',effect:'离开本层并结算探索。',duration:'离开后无法返回本层',action:'travel'},
   do(){S.transition={start:S.clock,kind:'exit'};emit('portal',o.x,o.y);cue('portal');}});
 }
 for(const o of S.props)if(o.room===r.id&&o.kind==='crate'&&!o.broken&&distance(o,p)<80){
  objects.push({...o,name:'可破坏木箱',popup:{name:'可破坏木箱',category:'环境互动 · 障碍物',icon:'crate',effect:'用近身轻击或重击打碎。',duration:'内含物品未知',action:'break'}});
 }
 for(const d of S.drops)if(d.kind==='gear'&&d.mode==='floor'&&A.roomAt(S.map,d.x,d.y)?.id===r.id&&distance(d,p)<125){
  const lv=gearOf(p).vest|0,tier=GR[d.v],bonus=Math.round(Math.max(0,GEAR.vest.v*GTM[d.v]-gearV(p,'vest')));
  // Preview only; actual magnetic pickup retains its original 86px rule.
  objects.push({...d,id:'gear:'+d.f+':'+d.x,name:GEAR.vest.n+' '+tier,
   popup:{name:'太阳能护甲 '+tier,category:'掉落装备 · '+tier+' 阶',icon:'gear',effect:bonus?'最大生命与当前生命 +'+bonus:'已拥有同阶或更高护甲',duration:'本局有效 · 覆盖低阶同款，不叠加',action:'approach'},range:125});
 }
 return objects;
}
function nearestPopup(r,p){
 let best=null,bestD=Infinity;
 for(const o of interactables(r,p)){
  const d=distance(o,p);
  if(d<(o.range??INTERACT_RANGE)&&d<bestD){best=o;bestD=d;}
 }
 return best;
}
function finish(){
 if(S.done)return;
 if(SOLO_DUNGEON_CAMPAIGN&&S.floor<15){
  ++S.floor;S.current='start';G.tokens=0;resetFloor(S.seed,true);cue('portal');autosave('stage');return;
 }
 S.done=true;G.state='pause';showEnd();
}
function tick(){
 const p=G.players[0];if(p)capMaxHp(p);if(!p||p.hp<=0||G.state!=='play')return;
 S.clock++;S.pickups=S.pickups.filter(r=>S.clock-r.last<pickupLife);S.events=S.events.filter(e=>S.clock-e.f<145);
 if(growthActive()){S.progression.advance(S.clock);S.growthPilot?.tick();if(S.clock>=S.growthNative.nextExpire)refreshGrowthStats(p);}
 if(S.transition){const age=S.clock-S.transition.start;if(S.transition.kind==='exit'){const o=S.props.find(v=>v.kind==='portal');if(o&&age>=5&&age<=31){move(p,p.x+(o.x-p.x)*.075,p.y+(o.y+23-p.y)*.075);}if(age>=40){finish();return;}}if(S.transition.kind==='enter'&&age>=36)S.transition=null;}
 for(const o of S.props)if(o.kind==='chest'&&o.openF!=null&&!o.dropped&&S.clock-o.openF>=23){o.dropped=true;S.rooms[o.room].clear=true;chestLoot(o);sfx('perk');autosave('chest');}
 const r=at(p);S.current=r?.id??'corridor';
 if(r)enterAt(p.x,p.y);
 if(S.fighting){
  const target=room(S.fighting);
  if(S.spawnAt&&G.frame>=S.spawnAt)spawnWave();
  flushCampaignBloblings();
  stepPressureBoss(p);
  if(!S.spawnAt&&!S.splitQueue.length&&!G.enemies.some(e=>!e.remove)){
   if(S.waves.length){say('下一波来袭');S.spawnAt=G.frame+35;}
   else if(target.type==='boss'&&S.bossEndF!=null&&S.clock-S.bossEndF<44){/* leave room sealed while the native death + collapse settles */}
   else{S.rooms[target.id].clear=true;S.fighting=null;const [x,y]=center(target);scatter(x,y,10);if(target.type==='elite'&&!(gearOf(p).vest>=1))scatter(x+28,y,1,1,'gear');if(target.type==='boss'){const po=S.props.find(o=>o.kind==='portal');S.portalReadyF=S.clock;emit('portal',po.x,po.y,{birth:true});scatter(x+23,y+13,4,3);scatter(x-15,y+10,50,1,'energy');cue('portal');}G.boss=null;G.bhz=[];sfx('clear');say(target.type==='boss'?'核心已清除 · 升降梯开放':'净化完成 · 门已开启');refreshDoors();autosave('clear');}
  }
 }
 dropStep(p);
 S.prompt=nearestPopup(r,p);
 if(S.interact){S.interact=false;const o=S.prompt;o?.do?.();if(o?.do)S.prompt=nearestPopup(r,p);}
 if(S.saveDue){const k=S.saveDue;S.saveDue=null;writeSave(k);}
}
function snapshot(){const p=G.players[0];return active()?{x:p.x,y:p.y,z:p.z,hero:p.cls,floor:S.floor,current:S.current,seed:S.map.seed,runSeed:S.seed,...(SOLO_PURIFICATION?{biome:S.map.theme,plannedBossId:S.map.bossId,...(pressureFloor()?{puriBoss:pressureSnapshot()}:{}),...(SOLO_DUNGEON_CAMPAIGN?{campaignStage:campaignStage(),campaignChapter:S.map.chapter,campaignCombatStage:S.map.stage,campaignBoss:campaignEncounter({type:'boss'})[0][0]}:{})}:{}),w:S.map.w,h:S.map.h,visited:Object.keys(S.rooms).filter(k=>S.rooms[k].visited),cleared:Object.keys(S.rooms).filter(k=>S.rooms[k].clear),fighting:S.fighting,doors:S.closed.length,cam:{x:S.cam.x,y:S.cam.y},credits:RUN.cr,pickupFeed:S.pickups.map(x=>({...x})),ult:RUN.ult,done:S.done,enemy:enemies().length,cd:{...p.cds},prompt:S.prompt?.name??'',popup:S.prompt?.popup?{...S.prompt.popup}:null,state:G.state,clock:S.clock,drop:S.drops.map(({x,y,z,mode,kind})=>({x,y,z,mode,kind})),closed:S.closed.map(d=>({...d})),chest:S.props.filter(o=>o.kind==='chest').map(o=>({x:o.x,y:o.y,openF:o.openF,dropped:!!o.dropped})),transition:S.transition?{...S.transition}:null,scale:scale(p)}:null;}
// ---------------- local save & continue (Claude, 2026-12-12) ----------------
// One campaign run per browser, in localStorage via window.SoloSave (dungeon-world/solo-save.js).
// Saved: hero, RUN (credits, skill levels, gear, perks, revive token, ult unlock), floor + run seed (the map is rebuilt
// from them), room visited/cleared flags, broken crates, opened chests, shop stock with sold flags, coins/items still on
// the floor, the room being fought with its remaining waves and the living enemies (type, HP, elite, affixes, position),
// the 1-5 siphon boss (HP, broken valves, repair timers, phase 2), player position/HP/max HP/energy/cooldowns/barrier.
// Not saved (documented limits): projectiles and skill objects in flight, enemy wind-ups/stuns and other per-frame
// states, short hero buffs; restored enemies get a short attack delay instead.
const SAVE=window.SoloSave;
function saveable(){const p=G.players[0];return !!(SAVE&&active()&&SOLO_DUNGEON_CAMPAIGN&&S.runId&&!S.done&&!S.ended&&p&&p.hp>0&&!G.overT&&G.state!=='over'&&!growthActive()&&S.transition?.kind!=='exit'&&!NET.role);}
function roomLabel(id){return S.labels?.[id]||(LANG==='zh'?'走廊':'Corridor');}
function snapshotForSave(kind){
 const p=G.players[0],run=JSON.parse(JSON.stringify(RUN));if(typeof saveRunLessons==='function')saveRunLessons(p,run);
 const live=G.enemies.filter(e=>e.hp>0&&!e.dead&&!e.remove&&!e._puriPart&&e._dungeonRoom);
 const b=S.puri,c=b?.camp||{};
 const puri=b&&!b.body.dead?{hp:b.body.hp,valves:Object.fromEntries(['left','right'].map(s=>{const v=b[s];const gone=!v||v.dead||v.remove;return [s,{gone,hp:gone?0:v.hp,repairIn:gone&&c.repair?.[s]?Math.max(60,c.repair[s]-S.clock):0}];})),p2:!!c.p2}:null;
 const where=S.fighting||S.current,total=S.fighting?(S.encounters[S.fighting]||[]).length:0;
 return {runId:S.runId,createdAt:S.createdAt,kind,
  summary:{hero:p.cls,floor:S.floor,stage:campaignStage(),chapter:S.map.chapter,combatStage:S.map.stage,roomId:where,room:roomLabel(where),
   fighting:!!S.fighting,wave:S.fighting?Math.max(1,total-S.waves.length):0,waves:total,enemies:live.length+(puri?1:0),hp:Math.ceil(p.hp),maxHp:Math.round(p.maxHp),cr:RUN.cr,kind},
  run,
  dng:{floor:S.floor,seed:S.seed,clock:S.clock,rooms:S.rooms,
   props:S.props.filter(o=>o.kind==='crate'||o.kind==='chest').map(o=>({id:o.id,broken:!!o.broken,hp:Number.isFinite(o.hp)?o.hp:null,openF:o.openF??null,dropped:!!o.dropped})),
   fighting:S.fighting,waves:S.waves,eliteBudget:S.eliteBudget??0,spawnIn:S.spawnAt?Math.max(1,S.spawnAt-G.frame):0,splitQueue:S.splitQueue||[],
   shopItems:S.shopItems,drops:S.drops.filter(d=>d.kind!=='reward').map(d=>({x:Math.round(d.x),y:Math.round(d.y),v:d.v,kind:d.kind,size:d.size})),
   bossEndF:S.bossEndF,portalReadyF:S.portalReadyF,campaignEquipment:S.campaignEquipment||null,seenM:G.seenM||{}},
  player:{x:p.x,y:p.y,face:p.face,hp:p.hp,maxHp:p.maxHp,meter:p.meter,cds:{...p.cds},pveUltCD:p.pveUltCD||0,barrier:p.barrier||0,barrierT:p.barrierT||0},
  enemies:live.map(e=>({type:e.type,mini:!!e.mini,add:!!e.isAdd,x:e.x,y:e.y,face:e.face||1,hp:e.hp,maxHp:e.maxHp,shield:e.shield||0,elite:!!e.elite,dmgK:e.dmgK||1,affix:e.affix||null,room:e._dungeonRoom})),
  puri};
}
// result: {status:'ok'|'failed'|'conflict'|'unavailable'}
function writeSave(kind,claim=false){
 if(!saveable())return {status:'unavailable'};
 if(S.saveLost&&!claim)return {status:'conflict'};
 let data;try{data=snapshotForSave(kind);}catch(err){console.error('solo save snapshot',err);return {status:'failed',reason:'snapshot'};}
 const r=SAVE.write(data,{claim});
 if(r.status==='ok'){S.lastSave={kind,at:r.savedAt,summary:data.summary};S.saveError=null;}
 else if(r.status==='failed'){S.saveError=r.reason;say(LANG==='zh'?'保存失败 · 已保留上一份存档':'Save failed · previous save kept');}
 else if(r.status==='conflict')loseSave();
 refreshSaveUi();return r;
}
function autosave(reason){if(saveable())S.saveDue=reason;}
function endRunSave(){if(!S||S.ended||!SAVE||!SOLO_DUNGEON_CAMPAIGN)return;S.ended=true;try{const u=new URL(location.href);if(u.searchParams.has("dungeonResume")){u.searchParams.delete("dungeonResume");history.replaceState(history.state,"",u);}}catch{}if(S.runId&&!S.saveLost)SAVE.remove(S.runId);refreshSaveUi();}
function loseSave(){if(!S||S.saveLost)return;S.saveLost=true;say(LANG==='zh'?'这局已在另一个标签页继续 · 本页不再保存':'This run continued in another tab · this tab no longer saves');refreshSaveUi();}
SAVE?.on(e=>{if(active()&&e.runId===S.runId&&e.type==='conflict')loseSave();});
function markResumeUrl(){try{const u=new URL(location.href);u.searchParams.delete('dungeonReplace');u.searchParams.set('dungeonResume','1');history.replaceState(history.state,'',u);}catch{}}
function restoreRun(d){
 const hero=d.summary?.hero,g=d.dng;
 if(!CLASSES[hero]||!Number.isFinite(g?.floor)||g.floor<1||g.floor>15)throw new Error('bad-save');
 window.SoloCharacterPanel?.close(false);S?.progression?.end();
 initAudio();MODE='solo';PVP=null;RUNON=true;LEVEL=0;SOLO_CLS=hero;
 RUN=JSON.parse(JSON.stringify(d.run));
 newGame('play');
 G.wave=0;G.waves=[{name:'DUNGEON',spawns:[],max:1,d:0}];if(overlay){overlay.remove();overlay=null;}if(shell){shell.remove();shell=null;}
 G.seenM={...(g.seenM||{})};
 S={game:G,map:null,floor:g.floor,seed:g.seed,current:'start',msg:'',until:0,clock:g.clock|0,runId:d.runId,createdAt:d.createdAt};
 if(g.campaignEquipment)S.campaignEquipment={...g.campaignEquipment};
 resetFloor(S.seed,false);
 for(const id of Object.keys(S.rooms))if(g.rooms?.[id])S.rooms[id]={visited:!!g.rooms[id].visited,clear:!!g.rooms[id].clear};
 const byId=new Map(S.props.map(o=>[o.id,o]));
 for(const s of g.props||[]){const o=byId.get(s.id);if(!o)continue;o.broken=s.broken;if(s.hp!=null)o.hp=s.hp;if(s.broken)o.brokenF=S.clock-200;if(s.openF!=null){o.openF=s.openF;o.dropped=s.dropped;}}
 if(g.shopItems){S.shopItems=g.shopItems;G.shop={items:S.shopItems,sel:0};}
 S.drops=(g.drops||[]).filter(x=>A.isFloor(S.map,x.x,x.y)).map(x=>({...x,z:0,vx:0,vy:0,vz:0,rot:0,spin:0,size:x.size||(x.kind==='coin'?20:31),mode:'floor',bounces:2,f:S.clock-20}));
 S.bossEndF=g.bossEndF??null;S.portalReadyF=g.portalReadyF??null;
 const p=G.players[0],q=d.player;
 Object.assign(p,{x:q.x,y:q.y,z:0,vx:0,vy:0,vz:0,face:q.face||1,state:'idle',t:0,maxHp:q.maxHp,hp:Math.min(q.hp,q.maxHp),meter:q.meter});
 p.cds={...p.cds,...q.cds};p.pveUltCD=q.pveUltCD||0;if(q.barrier>0){p.barrier=q.barrier;p.barrierT=q.barrierT;}
 S.legal.set(p,[p.x,p.y]);S.cam={x:clamp(p.x-480,0,S.map.w-960),y:clamp(p.y-280,0,S.map.h-540),at:performance.now()};
 S.current=at(p)?.id??'corridor';
 if(g.fighting&&room(g.fighting)){
  S.fighting=g.fighting;S.waves=(g.waves||[]).map(w=>w.slice());S.eliteBudget=g.eliteBudget||0;S.splitQueue=(g.splitQueue||[]).map(x=>({...x}));
  for(const s of d.enemies||[]){
   if(!ET[s.type])continue;
   const e=spawn((s.mini?'mini:':'')+s.type,!!s.add,false);
   Object.assign(e,{x:s.x,y:s.y,face:s.face,hp:s.hp,maxHp:s.maxHp,shield:s.shield,elite:s.elite,dmgK:s.dmgK,_dungeonRoom:s.room,_worldSpawnF:S.clock,cd:Math.max(e.cd||0,50)});
   if(s.affix)e.affix=s.affix.slice();else delete e.affix;
   enemyBound(e,[e.x,e.y]);
  }
  if(d.puri&&pressureFloor()&&room(S.fighting).type==='boss'){
   spawnPressureBoss(room(S.fighting));const b=S.puri,c=b.camp={repair:{},pools:[]};
   b.body.hp=Math.min(b.body.maxHp,d.puri.hp);c.p2=!!d.puri.p2;c.nextCharge=S.clock+200;
   for(const side of ['left','right']){const v=d.puri.valves?.[side];if(!v)continue;
    if(v.gone){b.cycle.breakValve(side,S.clock);b[side].dead=true;b[side].remove=true;c.repair[side]=S.clock+(v.repairIn||600);}
    else b[side].hp=v.hp;}
  }
  S.spawnAt=g.spawnIn?G.frame+g.spawnIn:0;
 }
 G.shake=0;G.tipQ=[];
 refreshDoors();G.state='play';mount();
 const zh=LANG==='zh';say((zh?'已读取存档 · ':'Save loaded · ')+campaignStage()+' '+roomLabel(S.fighting||S.current));
 {const w=SAVE.write(snapshotForSave('resume'),{claim:true});if(w.status==='ok')S.lastSave={kind:'resume',at:w.savedAt,summary:d.summary};else S.saveError='write';}
 markResumeUrl();refreshSaveUi();
}
// --- in-run save UI: "Save & quit" on the pause screen, status line, other-tab warning ---
let savePanel=null;
function exitToHq(){if(window.returnToInteractiveLobby?.())return;const u=new URL(location.href);for(const k of ['soloDungeon','soloDungeonCampaign','soloDungeonPurification','fromInteractiveLobby','dungeonHero','dungeonResume','dungeonReplace'])u.searchParams.delete(k);u.searchParams.set('interactiveLobby','1');location.assign(u);}
function saveAndExit(){
 const r=writeSave('manual');
 if(r.status==='ok'){S.ended=true;exitToHq();return true;}
 const zh=LANG==='zh',msg=r.status==='conflict'?(zh?'这局已在另一个标签页继续，本页无法保存。':'This run continued in another tab; this tab cannot save.'):r.status==='unavailable'?(zh?'现在无法保存（正在传送或已结束）。':'Cannot save right now.'):(zh?'保存失败，已保留上一份存档。请检查浏览器存储空间后重试。':'Save failed; the previous save is kept. Check browser storage and retry.');
 if(savePanel){savePanel.querySelector('.dng-save-msg').textContent=msg;savePanel.dataset.error='1';}
 return false;
}
function abandonRun(){endRunSave();exitToHq();}
function saveStatusText(){
 const zh=LANG==='zh';if(S.saveLost)return zh?'这局已在另一个标签页继续，本页不再保存。':'Continued in another tab; this tab no longer saves.';
 if(S.saveError)return zh?'上次保存失败，已保留上一份存档。':'Last save failed; the previous save is kept.';
 const ls=S.lastSave;if(!ls)return zh?'尚未保存':'Not saved yet';
 const t=new Date(ls.at).toLocaleTimeString(zh?'zh-CN':'en-US',{hour:'2-digit',minute:'2-digit'});
 const what={stage:zh?'进关':'stage start',clear:zh?'清房':'room cleared',shop:zh?'购买':'purchase',chest:zh?'开宝箱':'chest',gear:zh?'拾取装备':'gear pickup',manual:zh?'手动保存':'manual save',resume:zh?'读取存档':'loaded'}[ls.kind]||ls.kind;
 return (zh?'自动保存：':'Autosaved: ')+ls.summary.stage+' '+ls.summary.room+' · '+what+' · '+t;
}
function refreshSaveUi(){
 if(!savePanel||!S)return;
 savePanel.querySelector('.dng-save-status').textContent=saveStatusText();
 const b=savePanel.querySelector('#dngSaveQuit');b.disabled=!!S.saveLost||!saveable();
}
function mountSaveUi(){
 if(!SOLO_DUNGEON_CAMPAIGN||!SAVE)return;
 savePanel?.remove();const zh=LANG==='zh';
 savePanel=document.createElement('section');savePanel.id='dngSavePanel';savePanel.hidden=true;savePanel.setAttribute('aria-label',zh?'保存':'Save');
 savePanel.innerHTML='<button type="button" id="dngSaveQuit"></button><p class="dng-save-status"></p><p class="dng-save-msg" role="status"></p>';
 savePanel.querySelector('#dngSaveQuit').textContent=zh?'保存并退出':'Save & quit';
 savePanel.querySelector('#dngSaveQuit').onclick=saveAndExit;
 savePanel.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation();});
 document.body.append(savePanel);refreshSaveUi();
}
setInterval(()=>{
 if(!savePanel)return;const show=!!(active()&&G.state==='pause'&&!S.done&&!S.ended&&!document.querySelector('#lobby-return-confirm[open]'));
 if(show!==!savePanel.hidden){savePanel.hidden=!show;if(show){delete savePanel.dataset.error;savePanel.querySelector('.dng-save-msg').textContent='';refreshSaveUi();}}
},120);
// Boot: decide between resuming, asking, and starting fresh.
async function bootStart(autoHero){
 if(SAVE)await Promise.race([SAVE.ready,new Promise(r=>setTimeout(r,1500))]);
 const q=new URLSearchParams(location.search),r=SAVE?SAVE.read():{status:'none'};
 if(q.get('dungeonResume')==='1'){
  if(r.status==='ok'){try{restoreRun(r.save);return;}catch(err){console.error('solo resume',err);return savePrompt('broken',autoHero,r);}}
  return savePrompt(r.status==='none'?'missing':r.status,autoHero,r);
 }
 if(r.status==='ok'&&q.get('dungeonReplace')!=='1')return savePrompt('found',autoHero,r);
 if(autoHero)begin(autoHero);
}
function savePrompt(kind,autoHero,r){
 const zh=LANG==='zh',art=overlay?.querySelector('article');if(!art){if(autoHero)begin(autoHero);return;}
 art.querySelector('.dngRoles')?.remove();art.querySelector('.dngHeroes')?.remove();art.querySelector('#dngLoading')?.remove();
 const T={found:zh?'发现未完成的 Solo':'Unfinished Solo run found',missing:zh?'没有可继续的存档':'No save to continue',corrupt:zh?'存档已损坏':'Save is damaged',incompatible:zh?'存档版本不兼容':'Save is from another version',broken:zh?'存档无法恢复':'Save could not be restored'};
 const D={found:zh?'可以继续这一局，或开新局（会替换这份存档）。':'Continue it, or start over (this replaces the save).',missing:zh?'这台设备上没有未完成的单人地下城，可能已通关、战败或被另一个标签页结束。':'No unfinished solo dungeon on this device. It may have ended or been replaced in another tab.',
  corrupt:zh?'存档内容校验失败，无法安全读取。可以开新局（会删除损坏的存档）。':'The save failed its integrity check and cannot be loaded safely. Starting over deletes it.',
  incompatible:zh?'这份存档来自不兼容的游戏版本，无法继续。可以开新局（会删除旧存档）。':'This save is from an incompatible version and cannot be continued. Starting over deletes it.',
  broken:zh?'读取时出错，存档保持原样未删除。可以返回总部稍后重试，或开新局替换它。':'Loading failed; the save was left untouched. Return to HQ and retry later, or start over to replace it.'};
 art.querySelector('h2').textContent=T[kind]||T.broken;art.querySelector('p').textContent=D[kind]||D.broken;
 const box=document.createElement('div');box.className='dngSaveChoices';
 const add=(text,fn,primary)=>{const b=document.createElement('button');b.type='button';b.textContent=text;if(primary)b.dataset.primary='';b.onclick=fn;box.append(b);return b;};
 if(kind==='found'){
  const s=r.save.summary,info=document.createElement('p');info.className='dngSaveInfo';info.textContent=saveSummaryText(s,r.save.savedAt);art.append(info);
  add(zh?'继续上次 Solo':'Continue last Solo',()=>{try{restoreRun(r.save);}catch(err){console.error(err);savePrompt('broken',autoHero,r);}},true);
 }
 const hero=autoHero||(r.save?.summary?.hero&&CLASSES[r.save.summary.hero]?r.save.summary.hero:null);
 if(hero)add(kind==='found'?(zh?'开新局（替换存档）':'Start over (replace save)'):(zh?'开新局':'Start a new run'),()=>{if(kind==='corrupt'||kind==='incompatible')SAVE.discardBroken();begin(hero);});
 add(zh?'返回总部':'Return to HQ',exitToHq);
 art.append(box);box.querySelector('button')?.focus();
}
function saveSummaryText(s,at){
 const zh=LANG==='zh',t=at?new Date(at).toLocaleString(zh?'zh-CN':'en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
 const fight=s.fighting?(zh?` · 战斗中 第 ${s.wave}/${s.waves} 波`:` · in combat, wave ${s.wave}/${s.waves}`):'';
 return `${s.stage} ${s.room}${fight} · ${L(CLASSES[s.hero]?.name||s.hero)} · HP ${s.hp}/${s.maxHp} · ${s.cr} CR · ${(s.kind==='manual'?(zh?'手动保存 ':'saved '):(zh?'自动保存 ':'autosaved '))+t}`;
}
function scale(o){return o.isP ? .616 : o.T?.boss||o.mini ? .90 : .88;}
// Visual-only world transform, around the painted contact/attachment point.
// Reach-bearing art may retain one axis; collider coordinates are never transformed.
function skillArtScale(owner,x,y,draw,axis='both'){
 if(!active()||!owner?.isP||!Number.isFinite(x)||!Number.isFinite(y))return draw();
 const s=scale(owner);
 ctx.save();ctx.translate(x,y);ctx.scale(axis==='height'?1:s,axis==='width'?1:s);ctx.translate(-x,-y);
 try{return draw();}finally{ctx.restore();}
}
function actor(o,draw,ghost=false){
 const x=o.x,y=o.y-(o.z||0),sz=scale(o),f=S.clock-(o._worldSpawnF??-1000),dead=S.clock-(o._worldDeathF??-1000);
 ctx.save();ctx.translate(x,y);ctx.scale(sz,sz);ctx.translate(-x,-y);
 if(o.T&&!ghost){
  const mech=['bot','drone','golem','titan','gridlock','shaman'].includes(o.type),total=o.T.boss?36:22;
  if(f>=0&&f<total){
   const a=Math.min(1,(f+2)/total),ease=a*a*(3-2*a),wide=o.T.boss?150:80;ctx.globalAlpha*=Math.min(1,a*2.4);
   ctx.translate(x,y);
   if(mech){const lift=Math.sin(Math.PI*a)*(o.T.boss?14:9);ctx.translate(0,-lift);const hh=(o.T.boss?236:124)*ease;ctx.beginPath();ctx.rect(-wide,-hh,wide*2,hh+23);ctx.clip();}
   else{const spring=Math.sin(Math.PI*a);ctx.scale(1+.16*spring,.42+.58*ease+.14*spring);}
   ctx.translate(-x,-y);
  }
 }
 if(o.T&&o.dead&&dead>=0){const max=o.T.boss?80:44;ctx.globalAlpha*=1-Math.min(.78,Math.max(0,(dead-12)/max));}
 try{o._puriPart?drawPressureBoss(o):draw();}finally{ctx.restore();}
}
function paint(){
 scope();const p=G.players[0],now=performance.now(),dt=Math.min(.05,(now-S.cam.at)/1000),alpha=1-Math.exp(-dt*10);S.cam.at=now;
 S.cam.x+=(clamp(p.x-480,0,S.map.w-960)-S.cam.x)*alpha;S.cam.y+=(clamp(p.y-280,0,S.map.h-540)-S.cam.y)*alpha;
 ctx.fillStyle='#0a1116';ctx.fillRect(-26,-26,1012,592);ctx.translate(-S.cam.x,-S.cam.y);
 V.paint(ctx,S,S.labels);drawPressureWarning();if(SOLO_DUNGEON_CAMPAIGN)drawCampaignBossFx();
}
function unpaint(){unscope();}
function depth(ents){V.depth(ctx,S,ents);}
function hud(){
 const p=G.players[0];V.hud(ctx,S,S.labels,p);
 if(!matchMedia('(pointer:coarse)').matches){
  drawSkillRow(p,375,491,38,5,true);   // 5 buttons (Q E R F I) centred: taunt removed in the dungeon
  // Energy cost is drawn inside each skill button by drawSkillRow (dungeon layout, 2026-12-10).
 }
 if(shell&&G.frame%7===0){
  for(const [i,k] of RANKS.entries()){const btn=shell.querySelector('[data-action='+k+']');if(btn){const n=p.cds[k]||0;btn.dataset.sub=n>0?(n/60).toFixed(1)+'s':(classOf(p).sk[i][3]||0)+' EN';}}
  const ult=shell.querySelector('[data-action=ult]');if(ult)ult.dataset.sub=!RUN.ult?(LANG==='zh'?'锁定':'Locked'):p.pveUltCD>0?(p.pveUltCD/60).toFixed(1)+'s':ultCost(1,p)+' EN';
 }
 if(G.overT>0&&!(RUN?.revive>0))endRunSave();
 if(G.state==='over'&&!overlay)showEnd(true);
}
function showEnd(failed=false){
 endRunSave();
 if(failed)S.progression?.end();
 const zh=LANG==='zh',visited=Object.values(S.rooms).filter(r=>r.visited).length;
 const summary=zh?`探索 ${visited} / ${S.map.rooms.length} 间 · ${RUN.cr} CR`:`Explored ${visited} / ${S.map.rooms.length} rooms · ${RUN.cr} CR`;
 const heading=failed?(zh?'撤离失败':'Extraction failed'):SOLO_DUNGEON_CAMPAIGN?(zh?'3-6 · 净化结算':'3-6 · Purification results'):(zh?'本层净化完成':'Floor cleared');
 overlay=document.createElement('section');overlay.className='dng-overlay';overlay.innerHTML='<article><small></small><h2></h2><p></p><button id="dngAgain"></button>'+(failed||SOLO_PURIFICATION?'':'<button id="dngNext"></button>')+'</article>';
 overlay.querySelector('small').textContent=zh?'地铁地下城':'METRO UNDERWORLD';
 overlay.querySelector('h2').textContent=heading;overlay.querySelector('p').textContent=summary;
 overlay.querySelector('#dngAgain').textContent=zh?'重新开始':'Restart';
 const nextButton=overlay.querySelector('#dngNext');if(nextButton)nextButton.textContent=zh?'乘升降梯 · 下一层试跑':'Take the lift to the next floor';
 document.body.append(overlay);overlay.querySelector('#dngAgain').onclick=()=>begin(G.players[0].cls);
 if(SOLO_DUNGEON_CAMPAIGN){
  overlay.dataset.campaignSettlement=failed?'failed':'complete';
  overlay.querySelector('small').textContent=failed?campaignStage():(zh?'单人地下城':'SOLO DUNGEON');
  const cleared=failed?S.floor-1:S.floor;
  overlay.querySelector('p').textContent=zh?`${cleared} / 15 层净化完成 · ${RUN.cr} CR`:`${cleared} / 15 floors cleared · ${RUN.cr} CR`;
  const back=document.createElement('button');back.id='dngCampaignBack';back.textContent=window.returnToInteractiveLobby?(LANG==='zh'?'返回英雄基地':'Return to HQ'):(zh?'返回选人':'Back to roster');
  overlay.querySelector('article').append(back);back.onclick=()=>window.returnToInteractiveLobby?.()??location.reload();
 }
 if(!failed&&!SOLO_PURIFICATION)overlay.querySelector('#dngNext').onclick=()=>{overlay.remove();overlay=null;S.floor++;S.seed=(S.map.seed+9973)>>>0;S.current='start';resetFloor(S.seed,true);cue('portal');};
}
function mount(){
 const zh=LANG==='zh';
 shell=document.createElement('aside');shell.id='dngControls';shell.innerHTML='<button id="dngReset">重开</button><div class="dng-mobile"><div id="dngStick"><i></i></div><div id="dngActions"></div></div>';
 shell.querySelector('#dngReset').textContent=zh?'重开':'Restart';
 document.body.append(shell);window.SoloCharacterPanel?.mount(shell,growthActive()?{snapshot:growthSnapshot,preview:growthPreview,dispatch:growthDispatch}:undefined);shell.querySelector('#dngReset').onclick=()=>{if(SOLO_DUNGEON_CAMPAIGN&&S?.runId&&!S.ended&&!S.saveLost&&!confirm(LANG==='zh'?'重开会放弃当前这一局，存档会被新的一局替换。确定吗？':'Restarting abandons this run and replaces its save. Continue?'))return;begin(G.players[0].cls);};mountSaveUi();
 for(const [key,act] of [['J','light'],['K','heavy'],['L','dash'],[zh?'交互':'Use',null],['Q','gale'],['E','root'],['R','vac'],['F','beam'],['I','ult']]){
  const b=document.createElement('button');b.textContent=key;b.dataset.action=act||'interact';shell.querySelector('#dngActions').append(b);
  b.onpointerdown=e=>{e.preventDefault();if(!act){S.interact=true;return;}b.setPointerCapture(e.pointerId);devPress(DEV.solo,act);};b.onpointerup=b.onpointercancel=()=>{if(act)devRelease(DEV.solo,act);};
 }
 const stick=shell.querySelector('#dngStick'),dot=stick.firstChild;let id=null;
 function joy(e){
  if(e.pointerId!==id)return;
  const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width*.5,y=e.clientY-r.top-r.height*.5;
  const n=Math.max(r.width*.35,Math.hypot(x,y));
  dot.style.transform='translate('+x/n*14+'px,'+y/n*14+'px)';
  S.stick=direction(x,y,r.width*.11);
 }
 function release(e){if(e.pointerId!==id)return;id=null;if(S)S.stick=null;dot.style.transform='';}
 stick.onpointerdown=e=>{id=e.pointerId;stick.setPointerCapture(id);joy(e);};
 stick.onpointermove=joy;stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=release;
}
function boot(){
 const css=document.createElement('link');css.rel='stylesheet';css.href='dungeon-world/ui.css';document.head.append(css);
 overlay=document.createElement('section');overlay.className='dng-overlay';
 const zh=LANG==='zh',campaign=SOLO_DUNGEON_CAMPAIGN;
 if(campaign)overlay.classList.add('dng-campaign-picker');
 const title=campaign?(zh?'选择出战英雄':'Choose your fighter'):(zh?'地下净化站':'Underground Purification Station');
 const desc=campaign?(zh?'单人净化行动 · 三章十五关':'Solo Purification · 3 chapters, 15 stages')
  :SOLO_PURIFICATION_B01?'双铜阀 Boss 专项预览 · 非 Boss 房仍使用原版敌人。':SOLO_PURIFICATION?'单层地图验证 · 临时使用原版敌人。':'沿连续走廊探索。保留原版招式，无普通跳跃。';
 overlay.innerHTML='<article><small>SMOG CITY SMACKDOWN / SOLO</small><h2></h2><p></p>'+(campaign?'<div class="dngRoles" role="group"></div>':'')+'<div class="dngHeroes"></div><p id="dngLoading">准备场景素材…</p></article>';
 overlay.querySelector('h2').textContent=title;overlay.querySelector('p').textContent=desc;
 overlay.querySelector('small').textContent=zh?'雾霾城乱斗 / 单人':'SMOG CITY SMACKDOWN / SOLO';
 overlay.querySelector('#dngLoading').textContent=zh?'准备场景素材…':'Loading the dungeon…';
 const list=overlay.querySelector('.dngHeroes'),choices=[];
 list.setAttribute('aria-label',zh?'可选英雄':'Available fighters');
 // Campaign picker follows the Solo Roster rules (2026-12-10): heroes grouped by role in PICK_ORDER, role filter tabs, role glyph + colour, face-centred crop.
 const ROLE_GLYPH=['✚','✦','⌘','⬟'];
 for(const id of campaign?PICK_ORDER.map(i=>CLASS_ORDER[i]):['wukong','tesla']){
  const b=document.createElement('button'),im=document.createElement('img'),label=document.createElement('span');
  b.type='button';b.dataset.dungeonHero=id;b.disabled=true;b.onclick=()=>begin(id);
  im.src='art/'+id+'.webp';im.alt='';im.draggable=false;
  if(campaign){
   const role=pickRole(id),[fx,fy]=FACE[id]||(id==='washington'?[.51,.09]:[.5,.16]);
   im.loading='lazy';im.style.objectPosition=(fx*100).toFixed(0)+'% '+Math.max(1,Math.min(38,(fy-.10)*160)).toFixed(1)+'%';
   b.dataset.role=role;b.style.setProperty('--role',PICK_ROLES[role].color);b.title=L(CLASSES[id].name)+' · '+L(PICK_ROLES[role].label);
   const glyph=document.createElement('i');glyph.textContent=ROLE_GLYPH[role];glyph.setAttribute('aria-hidden','true');label.append(glyph,L(CLASSES[id].name));
  }else label.textContent=L(CLASSES[id].name);
  b.append(im,label);list.append(b);choices.push(b);
 }
 if(campaign){
  const bar=overlay.querySelector('.dngRoles');bar.setAttribute('aria-label',zh?'按定位筛选':'Filter by role');
  const tabs=[-1,0,1,2,3].map(r=>{const t=document.createElement('button');t.type='button';t.dataset.filter=r;t.textContent=r<0?(zh?'全部':'All'):(ROLE_GLYPH[r]+' '+L(PICK_ROLES[r].label));if(r>=0)t.style.setProperty('--role',PICK_ROLES[r].color);bar.append(t);return t;});
  const setFilter=r=>{for(const t of tabs)t.setAttribute('aria-pressed',String(+t.dataset.filter===r));for(const b of choices)b.hidden=r>=0&&+b.dataset.role!==r;list.scrollTop=0;};
  for(const t of tabs)t.onclick=()=>setFilter(+t.dataset.filter);setFilter(-1);
 }
 // Normal path (HQ portal → native DUNGEON ROSTER) passes the fighter in ?dungeonHero=: skip this picker and start straight away.
 const picked=campaign&&new URLSearchParams(location.search).get('dungeonHero');
 const autoHero=picked&&CLASSES[picked]?picked:null;
 if(autoHero){overlay.querySelector('.dngRoles')?.remove();list.remove();overlay.querySelector('h2').textContent=L(CLASSES[autoHero].name);}
 document.body.append(overlay);
 Promise.all([V.ready,soloPurificationReady,puriArtReady]).then(()=>{for(const b of choices)b.disabled=false;document.querySelector('#dngLoading')?.remove();bootStart(autoHero);}).catch(()=>{const t=document.querySelector('#dngLoading');if(t)t.textContent='场景资源没加载完，请刷新。';});
}
// E is both the interact key and the E skill (2026-12-10): near something interactable (shop item, chest, exit portal) E interacts
// and the skill is not cast; otherwise the key falls through to the normal skill input. Capture phase so it runs before the game's own key handler.
addEventListener('keydown',e=>{if(!active()||e.code!=='Key'+V.interactKey||G.state!=='play'||!S.prompt?.do)return;e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)S.interact=true;},true);
window.DungeonWorld=Object.freeze({saveAndExit,abandonRun,saveNow:()=>writeSave('manual'),saveStatus:()=>S?{runId:S.runId,last:S.lastSave||null,lost:!!S.saveLost,error:S.saveError||null,ended:!!S.ended}:null,setStick:(x,y,dead=0)=>{if(S)S.stick=x==null?null:direction(x,y,dead);},interactNow:()=>{if(S&&S.prompt?.do)S.interact=true;},canInteract:()=>!!(S&&S.prompt?.do),active,scope,unscope,input,startDash,dashVelocity,bound,enemyBound,move,settle,effect,deployable,foes,aimCast,sprintLane,clipProjectile,blockShot,blockHit,loot,lootScale,queueCampaignBloblings,onDeath,scale,skillArtScale,actor,exit,paint,unpaint,depth,hud,tick,snapshot,purificationPose,growthSnapshot,augmentContact,campaignEquipment:p=>{const kit=campaignEquipment(p);return kit?{...kit}:null;}});
if(growthFixture)window.__DUNGEON_GROWTH_TEST__=Object.freeze({queue:queueGrowthReward,dispatch:growthDispatch,preview:growthPreview,augmentationEvents:()=>growthActive()?S.events.filter(x=>x.kind==='skill-augmentation').map(x=>({...x})):[]});
document.addEventListener('DOMContentLoaded',boot,{once:true});
})();
