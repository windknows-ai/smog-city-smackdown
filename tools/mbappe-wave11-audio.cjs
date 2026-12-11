'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53989/';
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.keyboard.press('Enter');
 const rows=await p.evaluate(async()=>{
  await AC.resume();const tap=AC.createAnalyser(),silence=AC.createGain(),samples=new Float32Array(tap.fftSize);silence.gain.value=0;master.connect(tap);tap.connect(silence).connect(AC.destination);resetSfx();
  const r=[];
  for(const name of ['mbapp-basic-touch','mbapp-basic-drive','mbapp-basic-guard','mbapp-ready','mbapp-cut','mbapp-pass','mbapp-rebound','mbapp-stop','mbapp-trip','mbapp-shot','mbapp-volley','F','I']){
   if(name==='F'||name==='I')CINE_ART.mbappe.sound({slot:name==='F'?'beam':'ult'});else sfx(name);
   let peak=0;for(let j=0;j<10;j++){await new Promise(q=>setTimeout(q,29));tap.getFloatTimeDomainData(samples);peak=Math.max(peak,...samples.map(Math.abs));}
   r.push([name,peak]);await new Promise(q=>setTimeout(q,500));
  }
  master.disconnect(tap);tap.disconnect();silence.disconnect();return r;
 });
 console.log(JSON.stringify(rows));assert.deepEqual(errors,[]);assert.ok(rows.every(([,x])=>x>.0005));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
