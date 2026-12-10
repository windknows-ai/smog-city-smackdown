const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),pp=require('puppeteer-core');
const [prod,bridge]=process.argv.slice(2);
const kit='?newKits=private-eighteen-release';
const measure=async(b,root,url,expected)=>{
 const p=await b.newPage(),errors=[],missing=[],forbidden=[];try{
 await p.setRequestInterception(true);
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('response',r=>{if(r.status()>=400)missing.push(new URL(r.url()).pathname);});
 p.on('request',async r=>{
  const u=new URL(r.url());
  if(/art-review|(?:captain|ironman|doctorstrange|dumbledore|harrypotter)|nw-(?:strange|harry)/.test(u.pathname))forbidden.push(u.pathname);
  if(u.origin!==new URL(url).origin){if(!r.isInterceptResolutionHandled())await r.abort();return;}
  const f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
  if(!f.startsWith(root+path.sep)){await r.abort();return;}
  const ext=path.extname(f),contentType={'.js':'application/javascript','.html':'text/html','.webp':'image/webp','.png':'image/png','.css':'text/css'}[ext]||'application/octet-stream';
  try{await r.respond({status:200,contentType,body:await fs.promises.readFile(f)});}catch{if(!r.isInterceptResolutionHandled())await r.respond({status:404,body:''});}
 });
 await p.goto(url,{waitUntil:'networkidle0',timeout:30000});
 await p.keyboard.press('Enter'); await p.waitForFunction(()=>G.state==='title');
 const s=await p.evaluate(()=>{
  const wire={};
  for(const k of ['CST','HKK','CLASS_ORDER','ETK','PRK','GSK','PST','FST','AUD','PK','FXK','WFXK','SLOTS','PSTATE','CINE_KEYS'])try{const v=eval(k);if(Array.isArray(v))wire[k]=v.slice();}catch{}
  function energy(){const p={meter:0};const old=G.pvp;G.pvp={};try{gainMeter(p,20,false,true);return p.meter;}finally{G.pvp=old;}}
  return {wire,energy:energy(),hq:!!globalThis.InteractiveHeroLobby&&[...document.scripts].some(s=>s.src.endsWith('/lobby/hq-v3.js')),title:G.state, stages:[typeof preparePvpFStopFrame,typeof captureUltStage],pvp:typeof netHost,solo:typeof SOLO_CLS};
 });
 assert.equal(s.wire.CLASS_ORDER.length,expected,url);assert.equal(s.title,'title',url);assert.equal(s.hq,true,url);assert.deepEqual(errors,[],url);assert.deepEqual(forbidden,[],url+' must not request excluded roles or review drafts');
 return {...s,missing:[...new Set(missing.filter(m=>m!=='/favicon.ico'))].sort()};
 }finally{await p.close();}
};
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const old=await measure(b,prod,'http://127.0.0.1:53967/',51);
 const current=await measure(b,bridge,'http://127.0.0.1:53967/',51);
 const publicProbe=await measure(b,bridge,'http://localhost.invalid:53967/'+kit,51);
 const wrongPort=await measure(b,bridge,'http://127.0.0.1:53968/'+kit,51);
 const candidate=await measure(b,bridge,'http://127.0.0.1:53967/'+kit+'&thorArtDraft=1&thorStepDraft=1',69);
 const archived=await measure(b,bridge,'http://127.0.0.1:53967/?newKits=private-twenty-three-mechanics',51);
 assert.deepEqual(archived,old,'Archived roster query must be off');
 const excluded=['captain','ironman','doctorstrange','harrypotter','dumbledore'];
 assert.ok(excluded.every(id=>!candidate.wire.CLASS_ORDER.includes(id)));
 assert.deepEqual(candidate.wire.CLASS_ORDER.slice(51).sort(), ['arnold','gilgamesh','haaland','hamilton','homelander','kobe','laojun','leechongwei','lightyagami','lindan','luffy','neymar','rock','saitama','thor','tyson','verstappen','zhugeliang']);
 assert.deepEqual(candidate.missing,[],'No broken URLs including opt-in draft flags');
 assert.deepEqual(current,old,'Default bridge must match production');
 assert.deepEqual(publicProbe,old,'Gate must reject hostile hostname');
 assert.deepEqual(wrongPort,old,'Gate must reject wrong loopback port');
 for(const k of Object.keys(old.wire))assert.deepEqual(candidate.wire[k].slice(0,old.wire[k].length),old.wire[k],k+' prefix');
 console.log(JSON.stringify({production:old.wire.CLASS_ORDER.length,bridge:current.wire.CLASS_ORDER.length,private: candidate.wire.CLASS_ORDER.length,energy:old.energy,wire:Object.fromEntries(Object.entries(old.wire).map(([k,v])=>[k,v.length])),production404:old.missing,private404:candidate.missing,hq:current.hq},null,2));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
