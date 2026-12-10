/* Run-local PvE progression authority. No engine, player globals, or production balance defaults. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.DungeonProgression=api;
})(typeof globalThis==='object'?globalThis:window,function(){
  'use strict';
  const SKILLS=Object.freeze(['Q','E','R','F','I']);
  const SLOTS=Object.freeze({normal:6,boss:3});
  const get=(o,k)=>o&&Object.prototype.hasOwnProperty.call(o,k)?o[k]:undefined;
  const id=v=>typeof v==='string'&&v.length>0&&v.length<=160&&!['__proto__','prototype','constructor'].includes(v);
  const int=(v,min=0)=>Number.isSafeInteger(v)&&v>=min;
  const finite=Number.isFinite;
  const out=(status,extra={})=>({status,...extra});
  const copy=v=>v==null?v:JSON.parse(JSON.stringify(v));
  function pickOrder(options,seed,key){
    let x=seed>>>0;
    for(const c of key)x=Math.imul(x^c.charCodeAt(0),16777619)>>>0;
    if(!x)x=0x9e3779b9;
    for(let i=options.length-1;i>0;i--){
      x^=x<<13;x^=x>>>17;x^=x<<5;
      const j=(x>>>0)%(i+1);
      [options[i],options[j]]=[options[j],options[i]];
    }
    return options;
  }
  function createRun({id:runId,mode,rules={},players=[]}={}){
    if(mode!=='solo-roguelike'&&mode!=='coop-roguelike')throw new TypeError('Unsupported progression mode');
    if(!id(runId)||!Array.isArray(players))throw new TypeError('Invalid run or players');
    const roster=new Map(), rewards=new Map();
    let tick=0, ended=false;
    for(const p of players){
      if(!p||!id(p.id)||!id(p.hero))throw new TypeError('Invalid player identity');
      if(roster.has(p.id))throw new TypeError('Duplicate player identity');
      const base={}, skills={};
      for(const [stat,x] of Object.entries(p.stats||{})){
        if(id(stat)&&finite(x))base[stat]=x;
      }
      for(const skill of SKILLS)skills[skill]=int(get(p.skills,skill),1)?p.skills[skill]:1;
      roster.set(p.id,{id:p.id,hero:p.hero,base,skills,points:0,stats:[],buffs:[],relics:{normal:Array(SLOTS.normal).fill(null),boss:Array(SLOTS.boss).fill(null)},augmentations:new Map(),pending:new Map(),receipts:new Map(),events:new Set(),proc:new Map()});
    }
    const statRule=name=>get(rules.stats,name);
    function statValue(p,name,permanent,temporary){
      const base=p.base[name], r=statRule(name);
      const resolve=entries=>{
        if(!r||typeof r.combine!=='function'||!finite(r.min)||!finite(r.max)||r.min>r.max||entries.length===0)return base;
        const x=r.combine(base,entries.map(e=>({...e})));
        return finite(x)?Math.min(r.max,Math.max(r.min,x)):base;
      };
      const before=resolve(permanent), final=resolve([...permanent,...temporary]);
      return {base,permanent:before-base,temporary:final-before,final};
    }
    function snapshot(playerId){
      const p=roster.get(playerId);
      if(!p||ended)return null;
      const stats=Object.fromEntries(Object.keys(p.base).map(s=>[s,statValue(p,s,p.stats.filter(e=>e.stat===s),p.buffs.filter(e=>e.stat===s))]));
      return {id:p.id,hero:p.hero,skills:{...p.skills},points:p.points,stats,
        buffs:p.buffs.map(b=>({...b,remaining:b.until-tick})),
        relics:Object.fromEntries(Object.entries(p.relics).map(([k,slots])=>[k,slots.map(copy)])),
        augmentations:Object.fromEntries(p.augmentations),
        pending:[...p.pending.values()].map(copy)};
    }
    function upgradeRule(p,skill){
      return SKILLS.includes(skill)?get(get(rules.upgrades,p.hero),skill):null;
    }
    function validUpgrade(p,skill){
      const r=upgradeRule(p,skill),level=p.skills[skill];
      return r&&int(r.max,1)&&level<r.max&&typeof r.cost==='function'&&int(r.cost(level),1);
    }
    function preview(playerId,skill){
      const p=roster.get(playerId);
      if(!p||ended||!SKILLS.includes(skill))return null;
      const r=upgradeRule(p,skill),level=p.skills[skill],can=validUpgrade(p,skill);
      const stats=r?.preview?copy(r.preview(level,snapshot(playerId))):null;
      return {level,max:int(r?.max,1)?r.max:level,cost:can?r.cost(level):null,current:stats,next:can&&r.preview?copy(r.preview(level+1,snapshot(playerId))):null};
    }
    function relicInfo(relicId){
      const r=get(rules.relics,relicId);
      if(!r||!get(SLOTS,r.kind)||(r.kind==='boss'&&!id(r.boss))||!id(r.effect))return null;
      return {id:relicId,kind:r.kind,boss:r.boss??null,name:r.name??relicId,tier:r.tier??null,effect:r.effect,description:r.description??null};
    }
    function issue(d){
      if(ended)return out('ended');
      if(!d||!id(d.id)||!roster.has(d.owner))return out('invalid-reward');
      if(rewards.has(d.id))return out('already-issued');
      const p=roster.get(d.owner);
      const item={id:d.id,owner:d.owner,kind:d.kind,source:id(d.source)?d.source:null,settled:false};
      switch(d.kind){
        case 'stat':
        case 'buff': {
          const r=statRule(d.stat);
          if(!id(d.stat)||!Object.hasOwn(p.base,d.stat)||!r||typeof r.combine!=='function'||!finite(r.min)||!finite(r.max)||r.min>r.max||!finite(d.value)
            ||(r.accept&&!r.accept(d.value))||(d.kind==='buff'&&!int(d.duration,1)))return out('invalid-reward');
          item.stat=d.stat;item.value=d.value;
          if(d.kind==='buff')item.duration=d.duration;
          break;
        }
        case 'points':
          if(!int(d.amount,1))return out('invalid-reward');
          if(!SKILLS.some(s=>validUpgrade(p,s)))return out('no-upgrade-available');
          item.amount=d.amount;break;
        case 'relic':
          if(!id(d.relicId)||!relicInfo(d.relicId))return out('invalid-reward');
          item.relicId=d.relicId;break;
        case 'offer':
          if(!Array.isArray(d.pool)||!d.pool.length||!d.pool.every(id)||!int(d.seed))return out('invalid-reward');
          item.pool=[...new Set(d.pool)];item.seed=d.seed;break;
        default:return out('invalid-reward');
      }
      rewards.set(d.id,item);
      return out('issued',{rewardId:d.id});
    }
    function eligible(p,a){
      if(!a||a.hero!==p.hero||!SKILLS.includes(a.skill)||!id(a.effect)||!int(a.maxStacks,1)||
        (a.modes&&!a.modes.includes(mode))||(p.augmentations.get(a.id)??0)>=a.maxStacks)return false;
      for(const known of p.augmentations.keys()){
        const current=get(rules.augmentations,known);
        if(a.conflicts?.includes(known)||current?.conflicts?.includes(a.id)||
          (known!==a.id&&current?.effect===a.effect))return false;
      }
      return !a.requires||a.requires(snapshot(p.id))===true;
    }
    function option(p,key){
      const a=get(rules.augmentations,key);
      return a&&eligible(p,{...a,id:key})?{id:key,skill:a.skill,effect:a.effect,name:a.name??key,tier:a.tier??null,description:a.description??null,prerequisites:a.prerequisites??null}:null;
    }
    function finish(p,r,fields={}){
      r.settled=true;p.pending.delete(r.id);return out('applied',{rewardId:r.id,...fields});
    }
    function grantRelic(p,r,info,slot){
      p.relics[info.kind][slot]=info;
      return finish(p,r,{relic:copy(info),slot});
    }
    function claim(p,r){
      if(r.kind==='stat'||r.kind==='buff'){
        const s={stat:r.stat,value:r.value,source:r.source,rewardId:r.id};
        if(r.kind==='buff'&&!int(tick+r.duration))return out('invalid-reward');
        const value=()=>statValue(p,r.stat,p.stats.filter(e=>e.stat===r.stat),p.buffs.filter(e=>e.stat===r.stat)).final;
        const before=value();
        if(r.kind==='buff')p.buffs.push({...s,until:tick+r.duration});else p.stats.push(s);
        return finish(p,r,{stat:r.stat,value:r.value,delta:value()-before});
      }
      if(r.kind==='points'){
        if(!SKILLS.some(s=>validUpgrade(p,s)))return out('no-upgrade-available');
        if(!int(p.points+r.amount))return out('invalid-reward');
        p.points+=r.amount;return finish(p,r,{amount:r.amount});
      }
      if(p.pending.has(r.id)){const v=p.pending.get(r.id);return out(v.kind==='replace'?'replacement-required':'selection-required',copy(v));}
      if(r.kind==='relic'){
        const info=relicInfo(r.relicId);
        if(!info)return out('invalid-reward');
        const slots=p.relics[info.kind];
        if(slots.some(x=>x?.id===info.id))return out('already-equipped');
        const i=slots.indexOf(null);
        if(i>=0)return grantRelic(p,r,info,i);
        const prompt={rewardId:r.id,kind:'replace',relic:info};
        p.pending.set(r.id,prompt);return out('replacement-required',copy(prompt));
      }
      const used=new Set(), options=[];
      for(const a of pickOrder(r.pool.map(k=>option(p,k)).filter(Boolean),r.seed,runId+'|'+p.id+'|'+r.id)){
        if(used.has(a.effect))continue;
        used.add(a.effect);options.push(a);
        if(options.length===3)break;
      }
      if(options.length!==3)return out('insufficient-options');
      const prompt={rewardId:r.id,kind:'offer',options};
      p.pending.set(r.id,prompt);return out('selection-required',copy(prompt));
    }
    function apply(p,c){
      if(c.type==='upgrade'){
        if(!SKILLS.includes(c.skill))return out('invalid-command');
        if(!validUpgrade(p,c.skill))return out('max-level');
        const cost=upgradeRule(p,c.skill).cost(p.skills[c.skill]);
        if(p.points<cost)return out('insufficient-points');
        p.points-=cost;p.skills[c.skill]++;return out('applied',{skill:c.skill,level:p.skills[c.skill],points:p.points});
      }
      const r=rewards.get(c.rewardId);
      if(!r||p.id!==r.owner)return out('not-owned');
      if(r.settled)return out('already-settled');
      const pending=p.pending.get(r.id);
      if(c.type==='claim')return claim(p,r);
      if(!pending)return out('no-pending-choice');
      if(c.type==='cancel'){p.pending.delete(r.id);return out('cancelled',{rewardId:r.id});}
      if(c.type==='decline'){r.settled=true;p.pending.delete(r.id);return out('declined',{rewardId:r.id});}
      if(c.type==='replace'&&pending.kind==='replace'){
        const info=pending.relic, slots=p.relics[info.kind];
        if(!int(c.slot)||!id(c.expectedRelicId)||slots[c.slot]?.id!==c.expectedRelicId)return out('stale-slot');
        if(slots.some(x=>x?.id===info.id))return out('already-equipped');
        return grantRelic(p,r,info,c.slot);
      }
      if(c.type==='choose'&&pending.kind==='offer'){
        if(!pending.options.some(a=>a.id===c.optionId))return out('not-offered');
        const a=option(p,c.optionId);
        if(!a){p.pending.delete(r.id);return out('stale-option');}
        p.augmentations.set(a.id,(p.augmentations.get(a.id)??0)+1);
        return finish(p,r,{augmentation:a,stacks:p.augmentations.get(a.id)});
      }
      return out('invalid-command');
    }
    function dispatch(playerId,c){
      if(ended)return out('ended');
      const p=roster.get(playerId);
      if(!p||!c||!id(c.id)||!id(c.type)||!['upgrade','claim','cancel','decline','replace','choose'].includes(c.type)||
        (c.type==='upgrade'?!id(c.skill):!id(c.rewardId)))return out('invalid-command');
      const fields=c.type==='upgrade'?[c.skill]:[c.rewardId,c.type==='choose'&&id(c.optionId)?c.optionId:null,c.type==='replace'&&int(c.slot)?c.slot:null,c.type==='replace'&&id(c.expectedRelicId)?c.expectedRelicId:null];
      const key=JSON.stringify([c.type,...fields]);
      if(p.receipts.has(c.id)){
        const seen=p.receipts.get(c.id);
        return key===seen.key?{...copy(seen.result),replayed:true}:out('command-id-reused');
      }
      const result=apply(p,c);
      p.receipts.set(c.id,{key,result:copy(result)});
      return result;
    }
    // Synchronizes an existing native reward (e.g. a legacy shop scroll), not a player command.
    function syncSkillLevel(playerId,skill,level){
      const p=roster.get(playerId);
      if(ended)return out('ended');
      if(!p||!SKILLS.includes(skill)||!int(level,1))return out('invalid-level');
      if(level===p.skills[skill])return out('unchanged');
      const r=upgradeRule(p,skill);
      if(!int(r?.max,1)||level>r.max||level<p.skills[skill])return out('invalid-level');
      p.skills[skill]=level;
      return out('synced',{skill,level});
    }
    function advance(t){
      if(!ended&&int(t)&&t>tick){
        tick=t;
        for(const p of roster.values())p.buffs=p.buffs.filter(b=>b.until>tick);
      }
      return tick;
    }
    // Called by the combat authority only, never a client command. A proc's own effects have depth > 0.
    function trigger(playerId,event){
      const p=roster.get(playerId);
      if(ended||!p||!event||!id(event.id)||!id(event.source)||event.depth!==0||p.events.has(event.id))return [];
      p.events.add(event.id);
      const result=[];
      for(const item of Object.values(p.relics).flat()){
        if(!item)continue;
        const t=get(rules.relics,item.id)?.trigger;
        if(!t||!Array.isArray(t.sources)||!t.sources.includes(event.source)||!int(t.cooldown,1)||!int(t.maxActivations,1))continue;
        const old=p.proc.get(item.id)||{time:-Infinity,count:0};
        if(old.count>=t.maxActivations||tick-old.time<t.cooldown||(t.when&&t.when({...event},snapshot(playerId))!==true))continue;
        p.proc.set(item.id,{time:tick,count:old.count+1});
        result.push({relicId:item.id,effect:item.effect,source:'progression-proc',depth:1,origin:event.id});
      }
      return result;
    }
    function end(){ended=true;rewards.clear();roster.clear();}
    return Object.freeze({snapshot,preview,issue,dispatch,syncSkillLevel,advance,trigger,end});
  }
  return Object.freeze({createRun,SKILLS,SLOTS});
});
