const floor=require(process.argv[2]||'../dungeon-world/biome-floor');
const comps=[{fight:3,elite:1,shop:1,chest:1}];
let n=0,bad=[],eliteNearStart=0,bossNotDeepest=0,eliteShallower=0,hist={};
for(let seed=1;seed<=1000;seed++){
 const run=floor.makeRun(seed,[['C1-T01'],['C2-T01'],['C3-T01']]);
 for(let c=1;c<=3;c++)for(let st=1;st<=5;st++){
  const m=floor.make(run,c,st,{composition:comps[0]});n++;
  const ids=m.rooms.map(r=>r.id),adj={};ids.forEach(i=>adj[i]=[]);
  for(const k of m.corridors){adj[k.a].push(k.b);adj[k.b].push(k.a);}
  const d={start:0},q=['start'];while(q.length){const i=q.shift();for(const j of adj[i])if(d[j]===undefined){d[j]=d[i]+1;q.push(j);}}
  const T=id=>m.rooms.find(r=>r.id===id).type, max=Math.max(...Object.values(d));
  if(d.boss!==max)bossNotDeepest++;
  const el=ids.filter(i=>T(i)==='elite'),other=ids.filter(i=>!['start','boss','elite'].includes(T(i)));
  if(el.some(i=>d[i]<=1))eliteNearStart++;
  if(el.some(i=>other.some(o=>d[o]>d[i])))eliteShallower++;
  const key='boss'+d.boss+'/elite'+el.map(i=>d[i]).join(',');hist[key]=(hist[key]||0)+1;
 }
}
console.log({maps:n,bossNotDeepest,eliteNearStart,eliteShallower});
console.log(Object.entries(hist).sort((a,b)=>b[1]-a[1]).slice(0,8));
