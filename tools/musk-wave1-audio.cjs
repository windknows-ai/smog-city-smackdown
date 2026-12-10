'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58201/';assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await p.goto(url,{waitUntil:'domcontentloaded'});
 const rows=await p.evaluate(async()=>{
  const list=['mk-jet','mk-launch','mk-tile-open','mk-tile-catch','mk-scan','mk-liftoff','mk-ship-touch','hollow-hit','film-F','film-I','muted'];
  const out=[], old=[AC,master,verbIn,noiseBuf],sample=22050;
  for(const name of list){
   AC=new OfflineAudioContext(1,sample,sample);master=AC.createGain();master.connect(AC.destination);
   verbIn=AC.createGain();verbIn.gain.value=.18;verbIn.connect(master);noiseBuf=AC.createBuffer(1,sample,sample);
   const noise= noiseBuf.getChannelData(0);let n=43;
   for(let i=0;i<noise.length;i++)noise[i]=((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)-.5;
   if(name==='film-F'||name==='film-I'||name==='muted')CINE_ART.musk.sound({slot:name==='film-I'?'ult':'beam',mute:name==='muted'});
   else sfxX(name,1);
   const buf=(await AC.startRendering()).getChannelData(0);
   const bins=[];for(let i=0;i<buf.length;i+=1470){let acc=0;for(let j=i;j<Math.min(i+1470,buf.length);j++)acc+=buf[j]**2;bins.push(Number(Math.sqrt(acc/1470).toPrecision(4)));}
   out.push({name,bins,peak:Math.max(...bins)});
  }
  [AC,master,verbIn,noiseBuf]=old;return out;
 });
 for(const r of rows){if(r.name==='muted'||r.name==='hollow-hit')assert.equal(r.peak,0);else assert.ok(r.peak>.001,r.name);}
 assert.equal(new Set(rows.filter(x=>x.peak).map(x=>JSON.stringify(x.bins))).size,9);
 console.log(JSON.stringify(rows));
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
