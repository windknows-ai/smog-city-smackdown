// Counts requests that would hit the CDN for one player session, against a local server that mimics production cache headers.
const puppeteer=require('puppeteer-core'),http=require('http'),os=require('os'),path=require('path'),fs=require('fs');
const base=process.argv[2]||'http://127.0.0.1:8771/';
const get=u=>new Promise(res=>http.get(base+u,r=>{let d='';r.on('data',c=>d+=c);r.on('end',()=>res(d));}));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const prof=fs.mkdtempSync(path.join(os.tmpdir(),'cdnm-'));
  const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',userDataDir:prof,args:['--window-size=1280,720']});
  const p=await b.newPage();await p.setViewport({width:1280,height:720});
  const out={};
  const step=async(name,fn)=>{await get('__reset');await fn();await sleep(500);out[name]=JSON.parse(await get('__count'));};
  const lobby=base+'?interactiveLobby=1', dungeon=base+'?soloDungeon=1&fromInteractiveLobby=1&soloDungeonPurification=1&soloDungeonCampaign=1';
  await step('1 first lobby entry (cold)',async()=>{await p.goto(lobby,{waitUntil:'networkidle0'});await sleep(1500);await p.keyboard.press('Enter');await sleep(3500);});
  await step('2 repeat lobby entry (reload)',async()=>{await p.goto(lobby,{waitUntil:'networkidle0'});await sleep(1500);await p.keyboard.press('Enter');await sleep(3500);});
  await step('3 enter dungeon (portal = page load)',async()=>{await p.goto(dungeon,{waitUntil:'networkidle0'});await sleep(3000);});
  await step('4 choose hero',async()=>{await p.mouse.click(332,240);await sleep(4000);});
  await step('5 one fight (25 s walking/attacking)',async()=>{for(let i=0;i<10;i++){await p.keyboard.down(i%2?'KeyD':'KeyW');await sleep(1200);await p.keyboard.up(i%2?'KeyD':'KeyW');await p.keyboard.press('KeyJ');await sleep(1200);}});
  await step('6 return to lobby (page load)',async()=>{await p.goto(lobby,{waitUntil:'networkidle0'});await sleep(1500);await p.keyboard.press('Enter');await sleep(3000);});
  await b.close();
  // a fresh browser per test run (how the QA scripts work)
  const b2=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new'});
  const p2=await b2.newPage();
  await step('7 one automated test run (fresh browser, lobby+dungeon)',async()=>{await p2.goto(lobby,{waitUntil:'networkidle0'});await sleep(2000);await p2.goto(dungeon,{waitUntil:'networkidle0'});await sleep(2000);});
  await b2.close();
  console.log(JSON.stringify(out,null,1));
})();
