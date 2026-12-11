
const {chromium}=require(process.env.APPDATA+'/npm/node_modules/@playwright/cli/node_modules/playwright'),assert=require('assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}});
 await p.addInitScript(()=>{requestAnimationFrame=()=>0;});
 await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await p.goto(process.argv[2]);
 const rows=await p.evaluate(()=>{
 const result=[];
 const input=trainingOpponentInput;
 for(const side of [1,-1]) for(const [key,tag,dx,dy,z,move] of [
 ['gale','lane',146,9,0,'toward'],['gale','depth',146,58,0,'toward'],['gale','high',117,8,190,'toward'],
 ['root','lane',160,16,0,'away'],['root','depth',147,51,0,'away'],['root','high',117,7,240,'toward'],
 ['beam','inside',205,0,0,'stay'],['beam','outside',225,0,0,'stay'],['beam','moves-out',213,0,0,'away'],['beam','moves-in',238,0,0,'toward']
 ]){
 const cap=a=>+a.toFixed(2),x=side>0?170:790,y=(GT+GB)/2;toTitle();startTraining('confucius',true);Object.assign(G.training,{level:1,sparring:true,invincible:false,collapsed:true,noCooldown:false,freeEnergy:false});
 const a=ME=G.players[0],d=G.training.target;
 Object.assign(a,{x,y,z:0,face:side,hp:60,maxHp:130,meter:115,ultCool:0,state:'idle',inv:0,vx:0,vy:0});
 Object.assign(d,{x:x+side*dx,y:y+dy,z,face:-side,state:z?'jump':'idle',vz:z?2:0,hp:650,maxHp:650,inv:0,vx:0,vy:0,guard:0});
 G.truck=null;G.wipe=0;G.props=[];
 trainingOpponentInput=function(){
  const mode=move==='toward'?-side:move==='away'?side:move==='away-after-mark'&&G.hk.some(o=>o.kind==='chains')?side:move==='away-after-hit'&&d.hp<650?side:0;
  d.inp.held={left:mode<0,right:mode>0};};
 a.buf[key]=5;
 const trail=[],hits=[],guides=[],hop=[];
 const original=hitPvP, vg=vfxRangeOval;
 let first,hitClock,previousM;
 hitPvP=function(q,atk,dir){
  const hp=q.hp,o=TICKOBJ, rv=original(q,atk,dir);
  if(q===d&&hp>q.hp){hitClock??=G.frame;hits.push({frame:G.frame-first,damage:cap(hp-q.hp),xyz:[cap(q.x),cap(q.y),cap(q.z)],noteZ:o?.z??null,casterZ:a.z});}return rv;
 };
 vfxRangeOval=function(x,y,rx,ry,colour,alpha){if(alpha>0)guides.push([G.frame-first,cap(x),cap(y),rx,ry]);return vg(x,y,rx,ry,colour,alpha);};
 try{for(let i=0;i<470;i++){
  let old=G.frame;step();
  if(a.state==='cast'&&first===undefined){first=G.frame;a.buf[key]=0;}
  if(first!==undefined&&old!==G.frame){
   const c=G.hk.find(o=>o.by===a&&o.kind==='chains');
   confWindup(a);
   const k=G.hk.find(o=>o.by===a&&o.kind==='mz-gesture'&&o.r===1&&o.t===1);
   if(k){HKD['mz-gesture'].draw(k);hop.push([G.frame-first,k.x,k.y]);}
   trail.push([G.frame-first,cap(d.x),cap(d.y),cap(d.z),d.pvpSkillStunUntil>G.frame]);
  }
 }}finally{hitPvP=original;vfxRangeOval=vg;trainingOpponentInput=input;}
 result.push({side,key,tag,dx,dy,z,move,hits,hop,guides,spanX:cap(Math.max(...trail.map(t=>t[1]))-Math.min(...trail.map(t=>t[1]))),maxZ:cap(Math.max(...trail.map(t=>t[3]))),pin:trail.filter(t=>t[4]),sample:trail.filter((_,i)=>i%12===0)});
 }return result;
 });
 console.log(JSON.stringify(rows,null,2));
 const a=(key,tag,side)=>rows.find(r=>r.key===key&&r.tag===tag&&r.side===side);
 if(process.env.ASSERT_CF) for(const d of [1,-1]){
  for(const key of ['gale','root']){
    assert.ok(a(key,'lane',d).hits.length,key);
    assert.equal(a(key,'depth',d).hits.length,0,key);
    assert.ok(a(key,'high',d).hits.every(h=>h.xyz[2]<=(key==='gale'?h.casterZ+70.02:44.02)),key);
  }
  const inside=a('beam','inside',d);assert.equal(inside.pin.length,90);assert.ok(inside.guides.some(g=>g[3]===220&&g[4]===137.5));
  const inactive=a('beam','outside',d);assert.equal(inactive.pin.length,0);
  assert.equal(a('beam','moves-out',d).pin.length,90);
  assert.equal(a('beam','moves-in',d).pin.length,0);
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

