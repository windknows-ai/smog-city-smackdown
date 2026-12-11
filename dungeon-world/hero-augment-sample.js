(function(root, factory){
  const value=factory();
  if(typeof module==='object'&&module.exports)module.exports=value;
  else root.DungeonHeroAugmentSample=value;
})(globalThis,function(){
  'use strict';
  const choices=[
    ['wu-afterstrike','wukong','回锋余劲','金箍棒首次造成实际伤害后，在同一目标附近补一次延迟回击。目标离开或被阻挡时取消。'],
    ['wu-stone-thread','wukong','护身毫光','金箍棒的首次有效命中提供一层短暂护盾，不叠加现有护盾。'],
    ['wu-cloud-return','wukong','借势回云','金箍棒的首次有效命中返还部分筋斗云冷却。'],
    ['ts-coil-bridge','tesla','邻接传导','线圈首次有效命中后，向同房最近、可达的另一个目标发出一次电弧。'],
    ['ts-coil-drag','tesla','磁滞尾流','线圈首次有效命中后，使该普通敌人短暂减速。'],
    ['ts-ray-recovery','tesla','回收余电','线圈首次有效命中返还部分死亡射线冷却。']
  ];
  const options=Object.freeze(Object.fromEntries(choices.map(([id,hero,name,description])=>[id,Object.freeze({
    hero,skill:'E',effect:id,name,description,maxStacks:1,modes:Object.freeze(['solo-roguelike'])
  })])));
  const bounds={echoDamage:50,echoDelay:90,guard:40,guardFrames:240,refundQ:180,arcDamage:50,arcDelay:90,slowFrames:90,refundF:180,range:240};
  const validEntity=p=>p&&!p.isP&&p.hp>0&&!p.dead&&!p.remove&&!p.ko;
  const point=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y);
  function createPilot({tuning,active,clock,room,foes,selected,resolve,clearLine=()=>true}={}){
    const n={...tuning};
    for(const [k,max] of Object.entries(bounds))
      if(!Number.isFinite(n[k])||n[k]<=0||n[k]>max||(/Frames|Delay|refund/.test(k)&&!Number.isSafeInteger(n[k])))throw new TypeError('Invalid tuning: '+k);
    if(![active,clock,room,foes,selected,resolve,clearLine].every(f=>typeof f==='function'))throw new TypeError('Invalid host adapter');
    const seen=new WeakMap(),pending=[];
    const within=(a,b)=>point(a)&&point(b)&&Math.hypot(a.x-b.x,(a.y-b.y)*1.4)<=n.range;
    const same=(p,t,r)=>p.hp>0&&validEntity(t)&&r!=null&&room(p)===r&&room(t)===r;
    function contact({by,target,source,loss,attack}={}){
      if(!active()||!by||!target||target.isP||!Number.isFinite(loss)||loss<=0||attack?.dungeonAugment||attack?.react||attack?.sig||
         !source||source.by!==by||!point(target))return 0;
      const w=by.cls==='wukong'&&source.kind==='wuReach', s=by.cls==='tesla'&&source.kind==='coil';
      if(!w&&!s)return 0;
      const r=room(by),now=clock();
      if(r==null||room(target)!==r||!Number.isSafeInteger(now)||by.hp<=0)return 0;
      const owned=selected(by)||{}, used=seen.get(source)||new Set();
      seen.set(source,used);
      let count=0;
      for(const [id,hero] of choices){
        if(hero!==by.cls||owned[id]!==1||used.has(id))continue;
        used.add(id);count++;
        const base={id,by,target,room:r,source:{x:target.x,y:target.y}};
        if(id==='wu-stone-thread')resolve({...base,type:'guard',amount:n.guard,duration:n.guardFrames});
        if(id==='wu-cloud-return')resolve({...base,type:'refund',amount:n.refundQ,slot:'Q'});
        if(id==='wu-afterstrike'&&pending.length<24)pending.push({...base,type:'echo',amount:n.echoDamage,at:now+n.echoDelay});
        if(id==='ts-coil-drag'&&!target.T?.boss&&!target.mini)resolve({...base,type:'slow',amount:n.slowFrames});
        if(id==='ts-ray-recovery')resolve({...base,type:'refund',amount:n.refundF,slot:'F'});
        if(id==='ts-coil-bridge'&&pending.length<24)pending.push({...base,type:'arc',amount:n.arcDamage,at:now+n.arcDelay});
      }
      return count;
    }
    function tick(){
      if(!active()){pending.length=0;return;}
      const now=clock();
      for(let i=0;i<pending.length;){
        const d=pending[i];if(now<d.at){i++;continue;}
        pending.splice(i,1);
        if(d.by.hp<=0||room(d.by)!==d.room)continue;
        if(d.type==='echo'){
          if(same(d.by,d.target,d.room)&&within(d.source,d.target)&&clearLine(d.source,d.target)&&clearLine(d.by,d.target))resolve(d);
        } else {
          let nearest=null, best=Infinity;
          for(const e of foes(d.by)){
            if(e===d.target||!same(d.by,e,d.room)||!within(d.source,e)||!clearLine(d.source,e)||!clearLine(d.by,e))continue;
            const dist=Math.hypot(e.x-d.source.x,(e.y-d.source.y)*1.4);
            if(dist<best){nearest=e;best=dist;}
          }
          if(nearest)resolve({...d,target:nearest});
        }
      }
    }
    return Object.freeze({contact,tick});
  }
  return Object.freeze({options,createPilot});
});
