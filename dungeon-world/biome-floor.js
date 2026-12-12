/* Isolated, seed-replayable biome floor plans. Not loaded by the live game. */
(function(root,factory){
 const api=typeof module==='object'&&module.exports?factory(require('./map.js')):factory(root.DungeonMap);
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.DungeonBiomeFloor=api;
})(typeof globalThis==='object'?globalThis:window,function(geometry){
 'use strict';
 const between=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]], side=4;
 const hash=(...parts)=>{
  let h=2166136261;
  for(const c of JSON.stringify(parts))h=Math.imul(h^c.charCodeAt(0),16777619);
  return h>>>0;
 };
 function rng(seed){
  let n=seed>>>0;
  return size=>{
   n=(n+0x6d2b79f5)>>>0;
   let t=Math.imul(n^n>>>15,n|1);
   t^=t+Math.imul(t^t>>>7,t|61);
   return Math.floor(((t^t>>>14)>>>0)*size/4294967296);
  };
 }
 const choose=(xs,pick)=>xs[pick(xs.length)];
 function shuffle(xs,pick){
  const out=xs.slice();
  for(let i=out.length-1;i>0;i--){const j=pick(i+1);[out[i],out[j]]=[out[j],out[i]];}
  return out;
 }
 function legalCompositions(stage){
  if(!between(stage,1,5))throw new RangeError('Only combat stages 1–5 have rooms');
  const out=[];
  // 2026-12-11 (#7): 6-9 rooms; a 6-room floor has no elite, so fight 2-5 and elite 0-2 are legal.
  for(let fight=2;fight<=5;fight++)for(let elite=0;elite<=2;elite++)
   for(let shop=0;shop<=1;shop++)for(let chest=0;chest<=1;chest++){
    const total=2+fight+elite+shop+chest;
    if(total>=6&&total<=9&&(stage!==3||shop+chest>0))out.push({fight,elite,shop,chest,total});
   }
  return out;
 }
 function makeRun(seed,catalogs){
  if(!Array.isArray(catalogs)||catalogs.length!==3)throw new TypeError('Supply the eligible theme IDs for each of three chapters');
  const runSeed=hash('biome-run',String(seed??0));
  const chapters=catalogs.map((xs,i)=>{
   const c=i+1;
   if(!Array.isArray(xs)||!xs.length||new Set(xs).size!==xs.length||
      xs.some(id=>typeof id!=='string'||!new RegExp('^C'+c+'-T0[1-7]$').test(id)))throw new TypeError('Invalid chapter theme catalog: '+c);
   const theme=choose(xs,rng(hash(runSeed,'theme',c)));
   const minis=shuffle([1,2,3,4],rng(hash(runSeed,'mini',theme))).map(n=>theme+'-M0'+n);
   const boss=theme+'-B0'+(1+rng(hash(runSeed,'boss',theme))(2));
   return Object.freeze({theme,minis:Object.freeze(minis),boss});
  });
  return Object.freeze({seed:runSeed,chapters:Object.freeze(chapters)});
 }
 function buildGraph(size,pick){
  const cells=[], edges=[], occupied=new Set();
  function add(x,y,attach){
   const n=cells.length;
   occupied.add(x+','+y);
   cells.push({x,y});
   if(attach!==undefined)edges.push([attach,n]);
  }
  function available(i){
   const {x,y}=cells[i];
   return dirs.map(([dx,dy])=>[x+dx,y+dy,i]).filter(([a,b])=>between(a,0,side-1)&&between(b,0,side-1)&&!occupied.has(a+','+b));
  }
  add(pick(side),pick(side));
  // A three-link spine guarantees a meaningful approach. Insert the first side branch on its middle.
  for(let i=0;i<3;i++)add(...choose(available(i),pick));
  const boss=3;
  add(...choose(available(1).concat(available(2)),pick));
  while(cells.length<size){
   const choices=cells.flatMap((_,i)=>i===boss?[]:available(i));
   add(...choose(choices,pick));
  }
  return {cells,edges,boss};
 }
 const dimensions={start:[600,480],boss:[864,648],shop:[720,528],chest:[672,528]};
 const fixtures={
  start:[['console',-148,-127,24],['column',140,134,24]],
  fight:[['crate',-132,-110,25],['tank',156,121,36]],
  elite:[['column',-148,-104,30],['tank',152,-124,36],['column',128,106,30]],
  shop:[['counter',0,-112,48]],   // shop floor kept clear for the goods row (2026-12-10)
  chest:[['chest',116,-117,38],['crate',-154,-104,24]],
  boss:[['column',-201,-143,31],['column',201,-143,31],['column',-201,143,31],['column',201,143,31],['portal',0,124,39]]
 };
 const painting={start:'transit',elite:'reactor',shop:'market',chest:'depot',boss:'reactor'};
 function make(run,chapter,stage,options={}){
  if(!between(chapter,1,3)||!run?.chapters?.[chapter-1])throw new RangeError('Unknown chapter');
  const {theme,minis,boss}=run.chapters[chapter-1], tuples=legalCompositions(stage);
  const seed=hash('biome-floor',run.seed,chapter,stage,theme);
  // This default exercises layout variety only. Runtime loot/shop policies must pass their selected tuple.
  const request=options.composition;
  const match=request?tuples.find(t=>['fight','elite','shop','chest'].every(k=>request[k]===t[k])):choose(tuples,rng(hash(seed,'fixture-composition')));
  if(!match)throw new RangeError('Room tuple violates stage constraints');
  const pick=rng(hash(seed,'geometry')), {cells,edges}=buildGraph(match.total,pick);
  // Elite and boss rooms always sit at the far end of the route, never next to the start.
  // Boss = a deepest room (a deepest room in a tree is always a dead end); elites take the next-deepest rooms.
  const depth=[0],adj=cells.map(()=>[]);for(const [a,b] of edges){adj[a].push(b);adj[b].push(a);}
  for(const q=[0];q.length;){const i=q.shift();for(const j of adj[i])if(depth[j]===undefined){depth[j]=depth[i]+1;q.push(j);}}
  const tie=cells.map(()=>pick(1000));
  const byDepth=cells.map((_,i)=>i).filter(i=>i>0).sort((a,b)=>depth[b]-depth[a]||tie[b]-tie[a]);
  const iBoss=byDepth.shift(), assigned=Object.create(null);
  byDepth.slice(0,match.elite).forEach(i=>assigned[i]='elite');
  const queue=shuffle(Object.keys(fixtures).filter(t=>t!=='start'&&t!=='boss'&&t!=='elite').flatMap(t=>Array(match[t]).fill(t)),pick);
  const indexes=Object.create(null), variants=['maintenance','filtration','laboratory'];
  const w=4300,h=3500;
  const cols=[554,1618,2682,3746].map(x=>x+(pick(3)-1)*24);
  const rows=[454,1318,2182,3046].map(y=>y+(pick(3)-1)*24);
  const rooms=cells.map(({x,y},i)=>{
   const type=i===0?'start':i===iBoss?'boss':assigned[i]??queue.pop();
   const variant=(indexes[type]??0)+1;
   indexes[type]=variant;
   const id=type==='fight'||type==='elite'?type+'-'+variant:type;
   const [rw,rh]=dimensions[type]||[648+pick(5)*48,480+pick(4)*48];
   const cx=cols[x],cy=rows[y],sx=pick(2)?1:-1,sy=pick(2)?1:-1;
   const props=fixtures[type].map(([kind,dx,dy,r])=>({kind,x:cx+sx*dx,y:cy+sy*dy,r}));
   return {id,type,x:cx-rw/2,y:cy-rh/2,w:rw,h:rh,theme:painting[type]??variants[(variant-1)%variants.length],props};
  });
  const links=edges.map(([a,b])=>[rooms[a].id,rooms[b].id]);
  return Object.assign(geometry.assemble(seed,w,h,rooms,links),{chapter,stage,theme,bossId:stage===5?boss:minis[stage-1]});
 }
 // Rooms per floor (#7, 2026-12-11, user spec): 6 rooms 15% = start+boss+shop+3 fights; 7-8 rooms 65% (half each) =
 // start+boss+elite+shop+chest(50%, temporary)+fights; 9 rooms 20% = start+boss+2 elites+shop+chest+3 fights. Seeded per run+floor.
 const ROOM_MIX=Object.freeze({six:.15,seven:.325,eight:.325,nine:.20,chest78:.5});
 function campaignComposition(seed,floor){
  let h=2166136261>>>0;const roll=k=>{for(const ch of seed+'|'+floor+'|'+k)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;return h/4294967296;};
  const r=roll('rooms'),M=ROOM_MIX;
  if(r<M.six)return {fight:3,elite:0,shop:1,chest:0};
  if(r>=1-M.nine)return {fight:3,elite:2,shop:1,chest:1};
  const total=r<M.six+M.seven?7:8,chest=roll('chest')<M.chest78?1:0;
  return {fight:total-4-chest,elite:1,shop:1,chest};
 }
 return Object.freeze({legalCompositions,makeRun,make,campaignComposition,ROOM_MIX});
});
