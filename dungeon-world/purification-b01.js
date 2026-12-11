/* C1-T01-B01 prototype. All times are native 60 Hz Solo frames. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.DungeonPurificationB01=api;
})(typeof globalThis==='object'?globalThis:window,function(){
 'use strict';
 const inside=(a,x,y)=>!!a&&x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h;
 function create(r,at,start){
  const open={left:true,right:true};
  const center=r.x+r.w/2, inset=34;
  const rect=(x,y,w,h)=>({x,y,w,h});
  const push=rect(r.x+inset,r.y+inset,r.w/2-inset,r.h-inset*2);
  const pull=rect(center,r.y+inset,r.w/2-inset,r.h-inset*2);
  let kind='intro',began=start,end=start+60,activeAt=Infinity,area=null,phase2=false,sweep=0;
  function choose(prior){
   if(prior==='push'&&open.right)return 'pull';
   if(prior==='push'||prior==='pull')return 'sweep';
   if(prior==='sweep')return 'vent';
   return open.left?'push':open.right?'pull':'sweep';
  }
  function enter(next,f){
   kind=next;began=f;area=null;activeAt=Infinity;
   if(kind==='vent'){end=f+132;return;}
   activeAt=f+(phase2?57:63);
   const doubleValve=open.left&&open.right;
   if(kind==='push'||kind==='pull')area=kind==='push'?push:pull;
   else {
    // When the hydraulics are lost the broken machine alternates offset
    // sweeps, leaving permanently traversable safe bands above and below.
    const dy=doubleValve?0:(sweep++%2?-74:74);
    area=rect(r.x+inset,at.y+dy-51,r.w-inset*2,102);
   }
   end=activeAt+(kind==='sweep'?32:40);
  }
  function tick(f,ratio){
   if(ratio<.4)phase2=true;
   if(f>=end)enter(choose(kind),f);
   return {kind,start:began,end,activeAt,area,phase2,fire:f===activeAt,open:{...open}};
  }
  function breakValve(side,f){
   if(!open[side])return 0;
   open[side]=false;enter('vent',f);return 35;
  }
  // Campaign 1-5 only: the crew re-seals a broken valve (the original sample never calls this).
  function repairValve(side){open[side]=true;}
  return Object.freeze({tick,breakValve,repairValve});
 }
 return Object.freeze({inside,create});
});
