const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const pp = require('puppeteer-core');
const base = path.resolve(process.argv[2] || '../smog-hq-production');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'};
const s=http.createServer((req,res)=>{
  const loc=new URL(req.url,'http://localhost').pathname;
  const root=loc.startsWith('/base/')?base:process.cwd();
  const file=path.resolve(root, '.'+loc.replace(/^\/(base|candidate)\//,'/'));
  if(!file.startsWith(root+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
(async()=>{
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const browser=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try {
 const out=[];
 for(const variant of ['base','candidate']){
 const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+s.address().port+'/'+variant+'/index.html?interactiveLobby=0');
 out.push(await p.evaluate(()=>{
 const y=(GT+GB)/2;
 function start(versus,id='ranger'){
  MODE=versus?'pvp':'coop'; RUNON=false;
  if(versus){Object.assign(RULES,{mode:1,fmt:1,time:0,haz:0,can:0,hp:100,dmg:100});syncPVP();}else PVP=null;
  newGame('play',[id,'ranger'].map((c,i)=>mkPlayer(i,[],'solo',null,c)));
  if(versus){G.pvp.st='fight';G.pvp.chaos=false;}
  G.truck=null;
  for(const [i,q] of G.players.entries())Object.assign(q,{x:400+i*48,y,z:0,state:'idle',inv:0,hp:q.maxHp,meter:0,ultCool:0});
  ME=G.players[0];return G.players;
 }
 const rows=CLASS_ORDER.map(id=>[true,false].map(versus=>{
  const [a]=start(versus,id);
  gainMeter(a,8,false,true);const earned=a.meter;a.meter=0;a.ultCool=30;
  gainMeter(a,8,false,true);const cooldown=a.meter;a.meter=0;
  gainMeter(a,8,true,true);const raw=a.meter;a.meter=0;
  gainMeter(a,8,true);const fixed=a.meter;
  a.meter=MAXM-0.1;gainMeter(a,8,true,true);
  return {earned,cooldown,raw,fixed,cap:a.meter,cost:ultCost(1,a,versus),fCost:classOf(a).sk[3][3]};
 }));
 const [a,b]=start(true);
 hitPvP(b,{by:a,dmg:5,kb:0,hs:1,id:'L1'},1);
 const hit={meter:a.meter,taken:b.meter,hp:b.hp};
 const [dodger]=start(true);perfectDodge(dodger);const dodge=dodger.meter;
 const [pve]=start(false);perfectDodge(pve);const pveDodge=pve.meter;
 return {rows,hit,dodge,pveDodge};
 }));
 assert.deepEqual(errors,[]);await p.close();
 }
 const [a,b]=out;
 assert.equal(a.rows.length,51);assert.equal(b.rows.length,51);
 for(let i=0;i<a.rows.length;i++){
  const [x,pve]=a.rows[i], [z,pve2]=b.rows[i];
  for(const k of ['earned','cooldown','raw'])near(z[k],x[k]*1.25);
  for(const k of ['fixed','cap','cost','fCost'])near(z[k],x[k]);
  assert.deepEqual(pve2,pve);
 }
 assert.ok(a.hit.meter>0&&a.hit.taken>0);near(b.hit.meter,a.hit.meter*1.25);near(b.hit.taken,a.hit.taken*1.25);near(b.hit.hp,a.hit.hp);
 near(b.dodge,a.dodge*1.25);near(b.pveDodge,a.pveDodge);
 console.log(JSON.stringify({roleModes:102,base:{hit:a.hit,dodge:a.dodge,pveDodge:a.pveDodge},candidate:{hit:b.hit,dodge:b.dodge,pveDodge:b.pveDodge}}));
 } finally{await browser.close();s.close();}
})().catch(e=>{console.error(e);s.close();process.exitCode=1;});

