'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),pp=require('puppeteer-core'),assert=require('node:assert/strict');
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};
const roots=[path.resolve(process.argv[2]||'../smog-hq-production'),process.cwd()];
const nap=ms=>new Promise(r=>setTimeout(r,ms));
async function profile(root,browser,candidate){
 const events=[],files=new Map(),errors=[],policy=JSON.parse(fs.readFileSync(path.join(root,'vercel.json'),'utf8')).headers.map(x=>({route:new RegExp('^'+x.source+'$'),value:x.headers.find(h=>h.key.toLowerCase()==='cache-control')?.value}));
 const server=http.createServer((req,res)=>{
   const url=new URL(req.url,'http://127.0.0.1');const pathname=url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname);const file=path.resolve(root,'.'+pathname);
   const row={pathname,method:req.method};events.push(row);
   if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){row.status=404;res.writeHead(404).end();return;}
   let stat=files.get(file);if(!stat){const bytes=fs.readFileSync(file);stat={bytes,tag:'"'+crypto.createHash('sha256').update(bytes).digest('hex')+'"'};files.set(file,stat);}
   const hit=policy.filter(x=>x.route.test(pathname));assert.equal(hit.length,1,pathname);
   const ctl=hit[0].value;
   const same=req.headers['if-none-match']===stat.tag;row.status=same?304:200;
   res.writeHead(row.status,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':ctl,'ETag':stat.tag});res.end(same?undefined:stat.bytes);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 const context=await browser.createBrowserContext(),p=await context.newPage(),stats={};
 const session=await p.createCDPSession();await session.send('Network.enable');
 const blocked=[];
 // DNS override is a second safety net; all fixture requests must be local.
 session.on('Network.requestWillBeSent',({request})=>{if(/^https?:/.test(request.url)&&!request.url.startsWith(origin+'/'))blocked.push(request.url);});
 p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:1400,height:900});
 const mark=async(name,fn)=>{
   const at=events.length;await fn();
   for(let last=-1,tries=0;tries<45;tries++){await nap(200);const n=events.length;if(n===last)break;last=n;}
   const rows=events.slice(at);stats[name]={wire:rows.length,unique:new Set(rows.map(x=>x.pathname)).size,revalidated:rows.filter(x=>x.status===304).length,errors:rows.filter(x=>x.status===404).map(x=>x.pathname),dirs:{}};
   for(const x of rows){const dir=x.pathname.split('/')[1];stats[name].dirs[dir]=(stats[name].dirs[dir]||0)+1;}
 };
 const enter=async()=>{
   await p.goto(origin+'/',{waitUntil:'load'});await p.waitForFunction(()=>!!window.InteractiveHeroLobby&&['splash','title'].includes(G.state));
   if(await p.evaluate(()=>G.state==='splash'))await p.keyboard.press('Enter');await p.waitForSelector('#interactive-hero-lobby:not([hidden])');
 };
 const pick=async()=>{
   await p.locator('#lobby-shortcut-toggle').click();await p.waitForSelector('#lobby-shortcuts:not([hidden])');
   await p.locator('[data-lobby-route=solo]').click();await p.waitForSelector('[data-lobby-solo]');await p.locator('[data-lobby-solo]').click();
   await p.waitForFunction(()=>G.state==='select'&&G.selMode==='solo');
   assert.equal(await p.evaluate(()=>CLASS_ORDER.length),51);
 };
 const combat=async()=>{
   await p.keyboard.press('Enter');await p.waitForFunction(()=>RUNON&&G.state==='play');
   await p.keyboard.down('KeyD');await nap(220);await p.keyboard.up('KeyD');
   await p.keyboard.press('KeyJ');await nap(240);await p.keyboard.press('KeyQ');
   await nap(700);
   await p.waitForFunction(()=>G.players.length===1&&G.players[0].hp>0);
 };
 try{
   await mark('firstLobby',enter);await mark('select',pick);await mark('battle',combat);
   await mark('quietBattle8s',()=>nap(8000));
   await mark('repeatLobby',enter);
   await mark('quietLobby8s',()=>nap(8000));
   await mark('threeRepeatedRuns',async()=>{for(let i=0;i<3;i++){await enter();await pick();await combat();}});
   assert.deepEqual(errors,[]);assert.deepEqual(blocked,[]);
   if(candidate){assert.ok(stats.repeatLobby.wire<=105);assert.ok(stats.threeRepeatedRuns.wire<=315);}
   return stats;
 }finally{await context.close();await new Promise(r=>server.close(r));}
}
(async()=>{const browser=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--no-proxy-server','--disable-background-networking']});try{
const b=await profile(roots[0],browser,false); console.log(JSON.stringify({baseline:b})); if(!process.env.CDN_BASELINE_ONLY)console.log(JSON.stringify({candidate:await profile(roots[1],browser,true)}));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
