const assert=require('node:assert/strict');
const D=require('../dungeon-world/map.js');
const A=require('../lobby/architecture.js');
const F=A.floor, R=15, S=8;
assert.equal(F.w,1480); assert.equal(F.h,860);
assert.ok(F.floorRects.length>=10, 'stepped connected footprint, not one rectangle');
assert.equal(A.stations.relay,undefined);
const walk=(x,y)=>D.canStand(F,x,y,R,A.walls,A.obstacles);
assert.ok(walk(A.spawn.x,A.spawn.y),'spawn is legal');
for(const piece of [...A.research,...A.arenaFixtures,...A.civicFixtures].filter(o=>o.solid))assert.ok(!walk(piece.x,piece.y),'cannot stand inside visible furniture');
for(const [x,y] of [[200,100],[1380,100],[70,790],[1420,770],[744,445]])assert.ok(!walk(x,y),'outside or inside furniture must be blocked');
const key=(x,y)=>x+':'+y, todo=[[A.spawn.x,A.spawn.y]],seen=new Set([key(...todo[0])]);
for(let i=0;i<todo.length;i++){const [x,y]=todo[i];for(const [dx,dy] of [[S,0],[-S,0],[0,S],[0,-S]]){const u=x+dx,v=y+dy,k=key(u,v);if(!seen.has(k)&&walk(u,v)){seen.add(k);todo.push([u,v]);}}}
for(const name of ['solo','pvp','training','vault','archive','heroes','relics','settings']){
  const p=A.stations[name];assert.ok(p,'missing '+name);
  assert.ok(todo.some(([x,y])=>Math.hypot(x-p.x,y-p.y)<=p.r+48),'station unreachable: '+name);
}
let walkable=0;for(let x=A.spawn.x%S;x<=F.w;x+=S)for(let y=A.spawn.y%S;y<=F.h;y+=S)if(walk(x,y))walkable++; assert.ok(seen.size/walkable>=.99, 'isolated walkable pockets: '+seen.size+'/'+walkable);
assert.ok(A.zones.some(z=>z.id==='lounge'),'missing quiet lounge');
assert.equal(new Set(A.zones.map(z=>z.material)).size,7);
console.log('HQ connected footprint, solid obstacles and all eight access points passed',seen.size);
