'use strict';
const pp=require('puppeteer-core'),assert=require('node:assert/strict');
(async()=>{const urls=process.argv.slice(2);for(const url of urls)assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
const browser=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{for(const url of urls){
 const ctx=await browser.createBrowserContext(),p=await ctx.newPage(),c=await p.createCDPSession(); const transfers=new Map(); await c.send('Network.enable');
 c.on('Network.loadingFinished',e=>transfers.set(e.requestId,e.encodedDataLength));const wall=Date.now();
 await p.goto(url+'?interactiveLobby=1',{waitUntil:'domcontentloaded'});
 const dom=Date.now()-wall;await new Promise(r=>setTimeout(r,1500));await p.keyboard.press('Enter');await p.waitForSelector('#interactive-hero-lobby:not([hidden])');const hq=Date.now()-wall;
 await new Promise(r=>setTimeout(r,4000));
 const info=await p.evaluate(()=>({resourceEntries:performance.getEntriesByType('resource').length}));
 console.log(JSON.stringify({url,dom_ms:dom,hq_ms:hq,idle_observed_ms:Date.now()-wall,CDP_encoded_bytes:[...transfers.values()].reduce((a,x)=>a+x,0),...info}));
 await ctx.close();
}}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

