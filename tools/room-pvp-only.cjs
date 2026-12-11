// Online room: mode row only cycles FFA <-> 2v2 (co-op removed). Screenshot of the room.
const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await b.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));await page.setViewport({width:1280,height:720});
await page.goto('http://127.0.0.1:8775/?interactiveLobby=0');
await page.waitForFunction(()=>typeof G!=='undefined'&&['splash','title'].includes(G.state));
await page.evaluate(()=>{RULES.mode=0;netHost();});await sleep(2500);
const seen=await page.evaluate(()=>{const out=[RULES.mode];const row=ruleRows()[0];for(let i=0;i<4;i++){row[2](1);out.push(RULES.mode);}row[2](-1);out.push(RULES.mode);return {modes:out,label:row[1](),rows:ruleRows().map(r=>r[0]),state:G.state};});
await page.screenshot({path:'shots/room.png'});
console.log(JSON.stringify(seen),errs);await b.close();})();
