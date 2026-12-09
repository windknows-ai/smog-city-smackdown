const assert=require('node:assert/strict'), pp=require(process.env.SOLO_PUPPETEER),fs=require('node:fs');
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.stack||e.message));await p.setViewport({width:1280,height:780});
await p.goto('http://127.0.0.1:'+process.env.SOLO_DUNGEON_PORT+'/?soloDungeon=1&seed=2');
await p.waitForSelector('[data-dungeon-hero=wukong]:enabled');await p.click('[data-dungeon-hero=wukong]');
const report=await p.evaluate(()=>{
 const ids=CLASS_ORDER.slice(),rows=[],base=DungeonWorld.snapshot(),scale=dungeonSkillArt;
 let seen=0,fixtures=0;
 dungeonSkillArt=(owner,x,y,draw,axis)=>scale(owner,x,y,()=>{if(owner?.isP)seen++;return draw();},axis);
 try{for(const id of ids)for(const slot of ['gale','root','vac','beam','ult']){
  const h=mkPlayer(0,['solo'],'solo',null,id),drawErrors=[],effects=new Set();let cast=false, renders=0;
  Object.assign(h,{x:base.x,y:base.y,z:0,face:1,hp:1e4,meter:slot==='ult'?ultCost(1,h):400});
  G.players=[h]; G.boss=null; G.enemies=[];G.hk=[];G.proj=[];G.bhz=[];G.zones=[];G.parts=[];G.texts=[];G.tstop=0;G.slow=0;G.state='play';
  RUN.hero=id;RUN.ult=true;
  for(const [i,type] of ['gob','bot','drone'].entries()){const e=spawn(type);if(e){Object.assign(e,{x:base.x+75+i*45,y:base.y-22+i*22,_dungeonRoom:'start',cd:200,hp:150,maxHp:150});fixtures++;}}
  const expected=CLASSES[id].sk[['gale','root','vac','beam'].indexOf(slot)]?.[0];
  // Native keyboard buffer, normal gameplay tick. Dummy makes targeting-dependent skills meaningful.
  devPress(DEV.solo,slot);seen=0;
  for(let i=0;i<70;i++){
   try{step();if(i===0)devRelease(DEV.solo,slot);
     if(h.state==='cast'||h.state==='ult'||h.state==='qte'||h.cast===expected&&!!expected||h.srcTok?.cast===expected&&!!expected||h.cds[slot]>0||h.pveUltCD>0)cast=true;
     for(const s of G.hk??[])effects.add(s.kind);for(const s of G.proj??[])effects.add('proj:'+s.kind);
     if([2,8,14,22,31,42,54,68].includes(i)){render();renders++;}
   }catch(e){drawErrors.push(String(e.stack||e));break;}
  }
  rows.push({id,slot,expected,cast,renders,scaledCalls:seen,effects:[...effects],drawErrors});
 }}finally{dungeonSkillArt=scale;}
 return {rows,fixtures};
});
if(process.env.SOLO_VISUAL_OUTPUT)fs.writeFileSync(process.env.SOLO_VISUAL_OUTPUT+'/dungeon-roster-visual-survey.json',JSON.stringify({report,errs},null,2));
const rows=report.rows, bad=rows.filter(v=>v.drawErrors.length),notCast=rows.filter(v=>!v.cast);
console.log(JSON.stringify({total:rows.length,cast:rows.length-notCast.length,renders:rows.reduce((n,r)=>n+r.renders,0),explicitScaleRows:rows.filter(r=>r.scaledCalls).length,notCast,bad,errs},null,2));
assert.equal(rows.length,255); assert.deepEqual(errs,[]); assert.deepEqual(bad,[]); assert.deepEqual(notCast,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});

