'use strict';
const assert=require('node:assert/strict');
const Map=require('../dungeon-world/map.js');
let Floor;
try { Floor=require('../dungeon-world/biome-floor.js'); } catch(e) {
 if(e.code!=='MODULE_NOT_FOUND'||!e.message.includes('biome-floor.js'))throw e;
}
assert.ok(Floor?.makeRun&&Floor?.make&&Floor?.legalCompositions,'biome geometry API exists');
const catalogs=Array.from({length:3},(_,i)=>['C'+(i+1)+'-T01','C'+(i+1)+'-T02']);
const center=r=>[(r.x+r.w/2)/24,(r.y+r.h/2)/24].map(Math.round);
function flood(m,gates){
 const st=center(m.rooms.find(x=>x.id==='start'));
 const props=m.rooms.flatMap(x=>x.props).filter(p=>p.kind!=='portal');
 const seen=new Set([st.join(',')]), queue=[st];
 for(let i=0;i<queue.length;i++){
  const [x,y]=queue[i];
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+dx,ny=y+dy,k=nx+','+ny;
   if(!seen.has(k)&&Map.canStand(m,nx*24,ny*24,17,gates,props)){
    seen.add(k);queue.push([nx,ny]);
   }
  }
 }
 return seen;
}
for(const [stage,counts] of [[1,[4,7,7]],[3,[2,5,6]]]){
 const tuples=Floor.legalCompositions(stage);
 assert.deepEqual([7,8,9].map(n=>tuples.filter(t=>t.total===n).length),counts);
}
assert.throws(()=>Floor.makeRun(0,[['C1-T01']]));
assert.throws(()=>Floor.makeRun(0,[['C1-T01'],['C1-T01'],['C3-T01']]));
const one=Floor.makeRun('fixed-test',catalogs);
const proposed={fight:3,elite:1,shop:0,chest:0};
assert.throws(()=>Floor.make(one,1,1,{composition:proposed}),/tuple/);
assert.throws(()=>Floor.make(one,1,3,{composition:{...proposed,fight:4}}),/tuple/);
for(const t of Floor.legalCompositions(3)){
 const m=Floor.make(one,1,3,{composition:t});
 for(const type of ['fight','elite','shop','chest'])assert.equal(m.rooms.filter(r=>r.type===type).length,t[type]);
}
const layouts=new Set(),bosses=new Set(),counts=new Set();
for(let s=0;s<1000;s++){
 const run=Floor.makeRun(s,catalogs);
 assert.deepEqual(run,Floor.makeRun(s,catalogs));
 assert.equal(run.chapters.length,3);
 for(let c=1;c<=3;c++){
  const b=run.chapters[c-1];
  assert.ok(catalogs[c-1].includes(b.theme));
  assert.deepEqual(b.minis.slice().sort(),[1,2,3,4].map(i=>b.theme+'-M0'+i));
  assert.ok([b.theme+'-B01',b.theme+'-B02'].includes(b.boss));bosses.add(b.boss);
  for(let st=1;st<=5;st++){
   const m=Floor.make(run,c,st), n=m.rooms.length, count=type=>m.rooms.filter(r=>r.type===type).length;
   counts.add(n);assert.ok(n>=7&&n<=9);
   assert.equal(m.floorRects.length,n+m.corridors.length);
   assert.equal(m.theme,b.theme);assert.equal(m.bossId,st===5?b.boss:b.minis[st-1]);
   assert.equal(m.chapter,c);assert.equal(m.stage,st);
   assert.equal(count('start'),1);assert.equal(count('boss'),1);
   assert.ok(count('fight')>=3&&count('fight')<=5);
   assert.ok(count('elite')>=1&&count('elite')<=2);
   assert.ok(count('shop')<=1&&count('chest')<=1);
   if(st===3)assert.ok(count('shop')+count('chest')>=1);
   assert.equal(count('exit'),0);
   assert.equal(m.rooms.find(x=>x.type==='boss').props.filter(x=>x.kind==='portal').length,1);
   const gate=m.corridors.filter(x=>[x.a,x.b].includes('boss'));
   assert.equal(gate.length,1);
   assert.ok(m.rooms.some(r=>m.corridors.filter(x=>[x.a,x.b].includes(r.id)).length>=3),'branch');
   const seen=new Set(['start']), queue=['start'];
   for(let i=0;i<queue.length;i++)for(const e of m.corridors){
    const adj=e.a===queue[i]?e.b:e.b===queue[i]?e.a:null;
    if(adj&&!seen.has(adj)){seen.add(adj);queue.push(adj);}
   }
   assert.equal(seen.size,n);
   for(const r of m.rooms){
    assert.ok(r.x>=0&&r.y>=0&&r.x+r.w<=m.w&&r.y+r.h<=m.h);
    for(const p of r.props)assert.equal(Map.roomAt(m,p.x,p.y)?.id,r.id);
   }
   for(const e of m.corridors){
    assert.equal(e.doors.length,2);
    for(const d of e.doors)assert.equal(Map.roomAt(m,d.x+d.w/2,d.y+d.h/2)?.id,d.room);
    for(const r of m.rooms)if(![e.a,e.b].includes(r.id))for(const q of e.rects)
     assert.ok(!(q.x<r.x+r.w&&q.x+q.w>r.x&&q.y<r.y+r.h&&q.y+q.h>r.y),'no unrelated room intersection');
   }
   if(s<50)layouts.add(JSON.stringify(m.rooms.map(r=>[r.id,r.x,r.y,r.w,r.h])));
   if(s<4){
    assert.deepEqual(m,Floor.make(run,c,st));
    const open=flood(m,[]),shut=flood(m,[gate[0].doors.find(x=>x.room==='boss')]);
    for(const r of m.rooms){
     const at=center(r).join(',');
     assert.ok(open.has(at),r.id+' reachable');
     assert.equal(shut.has(at),r.id!=='boss',r.id+' closed-gate reachability');
    }
    const bossRoom=m.rooms.find(r=>r.id==='boss'),portal=bossRoom.props.find(p=>p.kind==='portal');
    const portalPoint=[portal.x/24,portal.y/24].map(Math.round).join(',');
    assert.ok(open.has(portalPoint),'boss portal can be walked to');
    assert.ok(!shut.has(portalPoint),'no edge bypass to boss portal');
    // Check both directions of every doorway at the real actor radius.
    for(const edge of m.corridors)for(const d of edge.doors){
     const x=d.x+d.w/2,y=d.y+d.h/2,dx=d.axis==='x'?1:0,dy=1-dx;
     const path=[];
     for(let f=-56;f<=56;f+=4)path.push([x+dx*f,y+dy*f]);
     assert.ok(path.every(([a,b])=>Map.canStand(m,a,b,17)),d.room+' open doorway');
     assert.ok(path.some(([a,b])=>!Map.canStand(m,a,b,17,[d])),d.room+' sealed forward/backward');
    }
    assert.ok(!Map.canStand(m,-1,20,17));
   }
  }
 }
 assert.throws(()=>Floor.make(run,3,6)); // epilogue, not a combat floor.
}
assert.equal(bosses.size,12);
assert.deepEqual([...counts].sort(),[7,8,9]);
assert.ok(layouts.size>500);
console.log('PASS: 15,000 biome floors; 60 radius-17 flood / closed-boss-gate pairs; all 12 fixture end bosses sampled.');
