'use strict';
const assert = require('node:assert/strict');
const Map = require('../dungeon-world/map.js');
const must=['start','fight-a','fight-b','fight-c','shop','chest','elite','boss','exit'];
const center = r => [Math.round((r.x+r.w/2)/24), Math.round((r.y+r.h/2)/24)];
const fingerprint = new Set();
for(let seed=0;seed<256;seed++){
 const m=Map.make(seed);
 assert.deepEqual(m,Map.make(seed),'same seed reconstructs the world');
 assert.ok(m.w>2500 && m.h>1600 && m.tile===48);
 const by=Object.fromEntries(m.rooms.map(r=>[r.id,r]));
 assert.deepEqual(Object.keys(by).sort(),must.slice().sort());
 for(const r of m.rooms){
  assert.ok(r.x>=0&&r.y>=0&&r.x+r.w<=m.w&&r.y+r.h<=m.h);
  assert.ok(r.w>=500&&r.w<=875&&r.h>=430&&r.h<=675);
  assert.equal(Map.roomAt(m,r.x+r.w/2,r.y+r.h/2),r);
  for(const p of r.props) {
   assert.ok(p.r>0);
   assert.ok(Map.isFloor(m,p.x,p.y));
  }
 }
 const exitSpokes=m.corridors.filter(c=>c.a==='exit'||c.b==='exit');
 assert.equal(exitSpokes.length,1);
 assert.ok([exitSpokes[0].a,exitSpokes[0].b].includes('boss'));
 assert.ok(m.corridors.length>=m.rooms.length, 'at least one exploration loop');
 for(const c of m.corridors){
  assert.equal(c.doors.length,2);
  for(const d of c.doors){
   assert.ok(Map.isFloor(m,d.x+d.w/2,d.y+d.h/2),'physical door on floor');
   assert.equal(Map.roomAt(m,d.x+d.w/2,d.y+d.h/2)?.id,d.room);
   assert.ok(c.a===d.room||c.b===d.room);
   assert.ok(d.axis==='x'?d.h>=120:d.w>=120);
  }
  for(const rr of m.rooms) if(rr.id!==c.a&&rr.id!==c.b){
   for(const q of c.rects){
    assert.ok(!(q.x<rr.x+rr.w&&q.x+q.w>rr.x&&q.y<rr.y+rr.h&&q.y+q.h>rr.y),'corridor must not cut through other room');
   }
  }
 }
 fingerprint.add(JSON.stringify([m.rooms.map(r=>[r.id,r.x,r.y,r.w,r.h]),m.corridors.map(c=>[c.a,c.b])]));
 // Physical raster flood fill, not just the abstract route graph. Also proves exit is unreachable when its doorway is closed.
 if(seed<64){
  const edgeGate=exitSpokes[0].doors.find(d=>d.room==='exit');
  for(const gates of [[],[edgeGate]]){
   const st=center(by.start), seen=new Set([st.join(',')]), queue=[st];
   for(let i=0;i<queue.length;i++){const [x,y]=queue[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const ax=x+dx,ay=y+dy,k=ax+','+ay;
    if(!seen.has(k)&&Map.canStand(m,ax*24,ay*24,14,gates)){
     seen.add(k);queue.push([ax,ay]);
    }
   }}
   for(const r of m.rooms) {
    const [x,y]=center(r);
    const node = [[0,0],[0,-1],[-1,0],[0,1],[1,0]].some(([u,v])=>seen.has((x+u)+','+(y+v)));
    assert.equal(node,!(gates.length&&r.id==='exit'),'reaches expected center of '+r.id+' for seed '+seed);
   }
  }
 }
}
assert.ok(fingerprint.size>100,'seeds meaningfully vary geometry');
console.log('PASS: 256 deterministic dungeon layouts, '+fingerprint.size+' distinct, 64 physical flood/exit-gate pairs');

