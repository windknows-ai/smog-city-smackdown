const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('fs');
const url=process.argv[2]||'http://127.0.0.1:53820/';assert.equal(new URL(url).hostname,'127.0.0.1');
(async()=>{const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:')?r.continue():r.abort());
await p.goto(url);await p.keyboard.press('Enter');
const rows=await p.evaluate(async()=>{
 await AC.resume();const tap=AC.createAnalyser(),quiet=AC.createGain(),t=new Float32Array(tap.fftSize);quiet.gain.value=0;
 master.connect(tap);tap.connect(quiet).connect(AC.destination);const peaks=[];resetSfx();
 for(const name of ['sk-quill-light','sk-quill-heavy','sk-bear','sk-roar','sk-quill','sk-insult','sk-wind','sk-tear','sk-heads','sk-tails','sk-lantern','sk-act','F','I']){
   if(name==='F'||name==='I')CINE_ART.shakespeare.sound({slot:name==='F'?'beam':'ult'});else sfx(name);
   let peak=0;for(let i=0;i<8;i++){await new Promise(r=>setTimeout(r,26));tap.getFloatTimeDomainData(t);peak=Math.max(peak,...t.map(Math.abs));}
   peaks.push([name,peak]);await new Promise(r=>setTimeout(r,390));
 }
 master.disconnect(tap);tap.disconnect();quiet.disconnect();return peaks;
});
assert.deepEqual(errors,[]);assert.ok(rows.every(([,v])=>v>.0005),JSON.stringify(rows));
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(rows,null,2));
console.log('PASS '+rows.length+' live WebAudio Shakespeare cues '+JSON.stringify(rows));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
