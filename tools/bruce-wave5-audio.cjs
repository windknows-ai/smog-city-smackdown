'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(process.argv[2]||'http://127.0.0.1:53831/');await p.keyboard.press('Enter');
 const rows=await p.evaluate(async()=>{
  await AC.resume();const tap=AC.createAnalyser(),quiet=AC.createGain(),a=new Float32Array(tap.fftSize);quiet.gain.value=0;
  master.connect(tap);tap.connect(quiet).connect(AC.destination);resetSfx();
  const result=[];
  for(const key of ['bl-body-hit','bl-body-heel','bl-body-guard','bl-instep','bl-inch','bl-counter','bl-redirect','bl-kick','bl-heel','bl-duel','bl-final','F','I']){
   if(key==='F'||key==='I')CINE_ART.brucelee.sound({slot:key==='F'?'beam':'ult'});else sfx(key,.5);
   let peak=0;for(let j=0;j<8;j++){await new Promise(r=>setTimeout(r,29));tap.getFloatTimeDomainData(a);peak=Math.max(peak,...a.map(Math.abs));}
   result.push([key,peak]);await new Promise(r=>setTimeout(r,480));
  }
  master.disconnect(tap);tap.disconnect();quiet.disconnect();return result;
 });
 console.log(JSON.stringify(rows));assert.deepEqual(errors,[]);assert.ok(rows.every(([,v])=>v>.0005),'inaudible or missing cues');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
