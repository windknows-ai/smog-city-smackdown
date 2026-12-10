'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),crypto=require('node:crypto');
const [script,kit,out]=process.argv.slice(2),src=path.resolve(script),root=path.resolve(__dirname,'..'),URL0='http://127.0.0.1:53967',ns=crypto.randomBytes(5).toString('hex');
const mime={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.css':'text/css','.json':'application/json'};
assert.ok(['private-six','private-eight'].includes(kit)); fs.mkdirSync(out,{recursive:true});
process.env.NW_TEST_KIT=kit;
process.env.NW_LUFFY_URL=URL0+'/?newKits='+kit;
process.env.CAP_VISUAL=process.env.DD_VISUAL=process.env.HARRY_VISUAL=process.env.IRON_VISUAL=process.env.STRANGE_VISUAL='1';
process.env.NW_LINKED_SHOTS=out;
const pp=require('puppeteer-core'),launch=pp.launch.bind(pp);
async function page(p){
 const nav=p.goto.bind(p);
 p.goto=async (_old,...args)=>{return nav(URL0+(String(_old).includes('?newKits=')?'/?newKits='+kit:'/'),...args);};
 await p.setRequestInterception(true);
 p.on('request',async r=>{
   if(r.url().startsWith('data:'))return r.continue();
   if(!r.url().startsWith(URL0+'/')){console.log('BLOCK non-local HTTP '+r.url());return r.abort();}
   const n=new URL(r.url()).pathname,f=path.resolve(root,'.'+decodeURIComponent(n==='/'?'/index.html':n));
   if(!f.startsWith(root+path.sep))return r.abort();
   try{return await r.respond({status:200,contentType:mime[path.extname(f)]||'application/octet-stream',body:await fs.promises.readFile(f)});}
   catch{if(!r.isInterceptResolutionHandled())return r.respond({status:404,body:''});}
 });
 await p.evaluateOnNewDocument((kit,ns)=>{
   const Native=window.WebSocket;
   window.WebSocket=class extends Native {
      constructor(addr,...args){
        const u=new URL(addr,location.href),rule=kit==='private-eight'?/^\/room\/ssm-nw8-[a-z0-9]{4}$/i:/^\/room\/ssm-nw6-[a-z0-9]{4}$/i;
        if(u.protocol!=='wss:'||u.hostname!=='smog-city-relay.smogcity.workers.dev'||!rule.test(u.pathname))throw Error('Unexpected relay path '+u.pathname);
        u.pathname+='-'+ns;super(u.href,...args);
      }
   };
 },kit,ns);
}
pp.launch=async (...args)=>{
 const b=await launch(...args),cc=b.createBrowserContext.bind(b),bp=b.newPage.bind(b);
 b.newPage=async(...a)=>{const p=await bp(...a);await page(p);return p;};
 b.createBrowserContext=async(...a)=>{const c=await cc(...a),cp=c.newPage.bind(c);c.newPage=async(...a)=>{const p=await cp(...a);await page(p);return p;};return c;};
 return b;
};
let js=fs.readFileSync(src,'utf8').replace(/\r\n/g,'\n');
js=js.replace('await art.pinLocalCandidate(p);','');
if(process.env.NW_NEW23_MIXED==='1'){
 if(src.endsWith('nw-gil-online.js'))js=js.replace("MYLINE=['lincoln']","MYLINE=['kobe']").replace("p.cds={gale:0,root:0,vac:0,beam:0};","p.el=pvpElementOf(e);p.cds={gale:0,root:0,vac:0,beam:0};");
 if(src.endsWith('nw-kobe-linked-live.cjs'))js=js.replace("MYLINE=['bolt']","MYLINE=['gilgamesh']").replace("a.cds={gale:0,root:0,vac:0,beam:0};","a.el=pvpElementOf(e);a.cds={gale:0,root:0,vac:0,beam:0};");
}
if(src.endsWith('nw-gil-online.js')){
  js=js.replace("await seed(420);await key('q');","await seed(420);await key('f');await new Promise(r=>setTimeout(r,180));a.deepEqual(await Promise.all([h,g].map(p=>p.evaluate(()=>({cue:!!seen.beam,meter:G.players[1].meter})))),[{cue:false,meter:160},{cue:false,meter:160}]);await key('q');");
}
const m=new Module(src,module);m.filename=src;m.paths=Module._nodeModulePaths(path.dirname(src));m._compile(js,src);
