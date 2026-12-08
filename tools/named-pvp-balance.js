const fs=require('fs'), assert=require('assert/strict'), puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new'});
 try{
 const page=await b.newPage(), errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url=(process.argv[2] || 'http://127.0.0.1:51869/index.html')+'?v=balance-'+Date.now();
 await page.goto(url,{waitUntil:'domcontentloaded'});
 const data=await page.evaluate(()=>{
 if(typeof PVP_LOW_OUTPUT==='undefined'||PVP_LOW_OUTPUT.turing!==1.15)throw Error('Unexpected release');
 const distances=[32,60,90,125,160,200,230,260,320,380,440,520], offsets=[0,38], scenarios=distances.flatMap(dx=>offsets.map(dy=>({dx,dy})));
 const slots=['light','heavy',...SLOTS,'ult'];
 MODE='pvp'; RUNON=false; Object.assign(RULES,{mode:1,fmt:1,time:0,haz:0,can:0,hp:100,dmg:100}); syncPVP();
 const original=Math.random; let seed=51;
 Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
 function setup(id,dx,dy,roll=51){
  seed=roll;
  newGame('play'); G.players[0].line=[id]; G.players[1].line=['ranger']; newGame('play',G.players);
  for(let i=0;i<400&&G.pvp.st!=='fight';i++)step();
  G.pvp.st='fight';G.pvp.chaos=false;G.truck=null;G.hk=[];
  const [a,d]=G.players, y=(GT+GB)/2;
  Object.assign(a,{x:360,y,face:1,inv:0,meter:300,state:'idle',z:0});
  Object.assign(d,{x:360+dx,y:y+dy,face:-1,inv:0,state:'idle',z:0,hp:999,maxHp:999});ME=a;
  return {a,d,y,x:360+dx,dy};
 }
 function cast(id,k,dx,dy,roll=51,branch=''){
  const {a,d,y,x}=setup(id,dx,dy,roll);const h=d.hp;
  if(branch==='red')a.palI=2; if(k==='ult')startUlt(1);else a.buf[k]=5;
  let damage=0,pending=false;
  for(let i=0;i<(k==='ult'?720:k==='light'||k==='heavy'?110:600);i++){
   const hp=d.hp; step(); damage+=Math.max(0,hp-d.hp);
   if(i===0)for(const q of G.players)for(const key in q.buf)q.buf[key]=0;
   if((branch==='counter'||branch==='red')&&i===28){const before=d.hp; hkHit(d,a,{dmg:5,reflected:true,chip:true,kb:0,stun:0,hs:0,noMeter:true,id:'L1'},-1); damage+=Math.max(0,before-d.hp); pending=true;}
   if(branch==='replay'&&i===65){d.hp-=10;pending=true;}
   if(branch==='recall'&&i===65){a.buf[k]=1;pending=true;}
   d.x=x;d.y=y+dy;d.brk=false;d.cbD=0;
   if(a.hp<=0||d.hp<=0)throw Error('Unsupported KO '+id+' '+k);
  }
  if(branch&&!pending)throw Error('Branch not exercised');
  return damage;
 }
 try{
 const rows=CLASS_ORDER.filter(id=>["mrbeast","naiwa","leijun","mozart","jensen","greta","jackma","davinci"].includes(id)).map(id=>{
  const C=CLASSES[id], names=C.sk.map(s=>[s[0],L(s[1]),L(PVP_SKILL_COPY[s[0]]||s[4]),SKTYPE[s[0]]]);
  return {id,name:C.name,zh:L(C.name),role:pickRole(id),buff:PVP_LOW_OUTPUT[id]||1,hp:PVP_HP[id],caps:[0,1,2,3,4].map(k=>pvpSlotCap(id,k)),names,ultimate:[L(C.ult),L(PVP_ULT_COPY[id]||C.ud)],grid:slots.map(k=>(k==='light'||k==='heavy'?[{dx:32,dy:0},{dx:90,dy:0},{dx:160,dy:0},{dx:260,dy:0}]:scenarios).map(({dx,dy})=>cast(id,k,dx,dy)))};
 });
 const special={};
 const drive=(x,face)=>{ const {a,d}=setup('leijun',0,0); a.x=x;a.face=face;a.buf.gale=5;d.y=GT;let max=0; for(let i=0;i<220;i++){step();a.buf.gale=0;max=Math.max(max,Math.abs(a.x-x));}return max;};
 special.drive=[drive(35,1),drive(W-35,-1),W*2/3];
 return {rows,special,scenarios,url:location.href};
 }finally{Math.random=original;}
 });
 assert.equal(data.rows.length,8);assert.equal(new Set(data.rows.map(r=>r.id)).size,8);assert.deepEqual(errors,[]);


 const vals=Object.fromEntries(data.rows.map(r=>[r.id,r.grid.map(a=>Math.max(...a))]));
 const claims={
 mrbeast:[[0,2.2],[2,3.5]], naiwa:[[3,5]], mozart:[[0,3.7],[1,6.1],[2,8.5]],
 jensen:[[2,4.5],[6,35]], greta:[[2,6.2],[3,6.2],[5,11.1],[6,25.3]], jackma:[[2,4.5]], davinci:[[2,6],[3,6.9],[4,8]]};
 const misses=[];
 for(const [id,checks] of Object.entries(claims))for(const [i,expected] of checks){
  const amount=vals[id][i]; if(Math.abs(amount-expected)>0.055)misses.push(id+' '+i+': expected '+expected+' got '+amount.toFixed(3));
 }
 const [right,left,limit]=data.special.drive;
 if(Math.abs(right-limit)>1 || Math.abs(left-limit)>1)misses.push('SU7: '+right+' / '+left+' expected '+limit);
 console.log(Object.fromEntries(Object.entries(vals).map(([k,v])=>[k,v.map(a=>Number(a.toFixed(3)))])),data.special);
 assert.deepEqual(misses,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
