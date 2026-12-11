// Serve D:/Documents/smog-claude-69 at http://127.0.0.1:53967 inside this browser only (request interception), so the
// private New18 gate (port 53967 + newKits) is satisfied without touching the real server on that port.
const pp=require('puppeteer-core'),fs=require('fs'),path=require('path');
const ROOT='D:/Documents/smog-claude-69',TYPES={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.woff2':'font/woff2'};
async function open(b,query){const p=await b.newPage();await p.setRequestInterception(true);
 p.on('request',r=>{const u=new URL(r.url());if(u.host!=='127.0.0.1:53967')return r.continue();let f=path.join(ROOT,decodeURIComponent(u.pathname));if(u.pathname.endsWith('/'))f=path.join(f,'index.html');
  fs.readFile(f,(e,d)=>e?r.respond({status:404,body:''}):r.respond({status:200,contentType:TYPES[path.extname(f)]||'application/octet-stream',body:d}));});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.errs=errs;
 await p.goto('http://127.0.0.1:53967/?newKits=private-eighteen-release'+(query||''),{waitUntil:'domcontentloaded',timeout:120000});return p;}
module.exports={open};
if(require.main===module)(async()=>{const b=await pp.launch({headless:'new',executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const p=await open(b,'&lang=zh');await new Promise(r=>setTimeout(r,6000));
 console.log(await p.evaluate(()=>JSON.stringify({roster:ROSTER.length,classes:Object.keys(CLASSES).length,luffy:!!CLASSES.luffy,active:NW_LUFFY.active,new18:[...NEW18_IDS].filter(i=>CLASSES[i]).length})),'errs',JSON.stringify(p.errs).slice(0,400));await b.close();})();
