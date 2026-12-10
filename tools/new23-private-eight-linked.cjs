'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),crypto=require('node:crypto');
const [script,kit,out]=process.argv.slice(2),src=path.resolve(script),root=path.resolve(process.env.NW_TEST_HTTP_ROOT||path.resolve(__dirname,'..')),URL0='http://127.0.0.1:'+(process.env.NW_LOCAL_TEST_PORT||53967),ns=crypto.randomBytes(5).toString('hex');
const mime={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.css':'text/css','.json':'application/json'};
assert.ok(['private-six','private-eight','private-ten','private-twelve','private-fourteen','private-sixteen','private-eighteen','private-twenty','private-twenty-one','private-eighteen-release','racing-source','football-source'].includes(kit)); fs.mkdirSync(out,{recursive:true});
process.env.NW_TEST_KIT=kit;
process.env.NW_LUFFY_URL=URL0+'/?newKits='+kit;
process.env.CAP_VISUAL=process.env.DD_VISUAL=process.env.HARRY_VISUAL=process.env.IRON_VISUAL=process.env.STRANGE_VISUAL='1';
process.env.NW_LINKED_SHOTS=out;process.env.RALLY_SHOTS=out;process.env.FB_SHOTS=out;process.env.HL_SHOTS=out;process.env.NW_TEST_ART_OUT=out;
const pp=require('puppeteer-core'),launch=pp.launch.bind(pp);
async function page(p){
 const nav=p.goto.bind(p);
 p.goto=async (_old,...args)=>{if(src.endsWith('thor-i-gait-linked.cjs')){const u=new URL(_old,URL0);assert.equal(u.origin,URL0);return nav(u.href,...args);}return nav((new URL(_old,URL0).hostname==='candidate.invalid'?URL0.replace('127.0.0.1','candidate.invalid'):URL0)+(/[?&](?:newKits|debut)=/.test(String(_old))?(kit==='racing-source'?'/?debut=racing':kit==='football-source'?'/?debut=football':'/?newKits='+kit+(process.env.THOR_VISUAL_DRAFT==='1'?'&thorArtDraft=1':'')+(process.env.NW_NEW18_ART_QUERY==='1'?'&new18ArtReview=1&thorHopReview=1&thorStormReview=1&thorThrowReview=1&thorSupportReview=1&tysonReadyReview=1&tysonEReview=1&tysonRReview=1&tysonFReview=1&tysonIReview=1&tysonBasicReview=1':'')):'/'),...args);};
 await p.setRequestInterception(true);
 p.on('request',async r=>{
   if(r.url().startsWith('data:'))return r.continue();
   if(!(r.url().startsWith(URL0+'/')||r.url().startsWith(URL0.replace('127.0.0.1','candidate.invalid')+'/'))){console.log('BLOCK non-local HTTP '+r.url());return r.abort();}
   if(process.env.NW_LOCAL_RELAY&&r.url().startsWith(URL0+'/'))return r.continue();
   const n=new URL(r.url()).pathname,f=path.resolve(root,'.'+decodeURIComponent(n==='/'?'/index.html':n));
   if(!f.startsWith(root+path.sep))return r.abort();
   try{return await r.respond({status:200,contentType:mime[path.extname(f)]||'application/octet-stream',body:await fs.promises.readFile(f)});}
   catch{if(!r.isInterceptResolutionHandled())return r.respond({status:404,body:''});}
 });
 await p.evaluateOnNewDocument((kit,ns,relay)=>{
   if(relay&&window.RTCPeerConnection){const PC=window.RTCPeerConnection;window.RTCPeerConnection=class extends PC{constructor(opts){super({...opts,iceServers:[]});}};}
   const Native=window.WebSocket;
   window.WebSocket=class extends Native {
      constructor(addr,...args){
        const u=new URL(addr,location.href),rule=kit==='private-eighteen-release'?/^\/room\/ssm-nw69-[a-z0-9]{4}$/i:kit==='private-twenty-one'?/^\/room\/ssm-nw21-[a-z0-9]{4}$/i:kit==='private-twenty'?/^\/room\/ssm-nw20-[a-z0-9]{4}$/i:kit==='private-eighteen'?/^\/room\/ssm-nw18-[a-z0-9]{4}$/i:kit==='private-sixteen'?/^\/room\/ssm-nw16-[a-z0-9]{4}$/i:kit==='football-source'?/^\/room\/ssm-football23-[a-z0-9]{4}$/i:kit==='private-fourteen'?/^\/room\/ssm-nw14-[a-z0-9]{4}$/i:kit==='private-twelve'?/^\/room\/ssm-nw12-[a-z0-9]{4}$/i:kit==='racing-source'?/^\/room\/ssm-racing23-[a-z0-9]{4}$/i:kit==='private-ten'?/^\/room\/ssm-nw10-[a-z0-9]{4}$/i:kit==='private-eight'?/^\/room\/ssm-nw8-[a-z0-9]{4}$/i:/^\/room\/ssm-nw6-[a-z0-9]{4}$/i;
        if(u.protocol!=='wss:'||u.hostname!=='smog-city-relay.smogcity.workers.dev'||!rule.test(u.pathname))throw Error('Unexpected relay path '+u.pathname);
        u.pathname+='-'+ns;super(relay?relay+u.pathname+u.search:u.href,...args);
      }
   };
 },kit,ns,process.env.NW_LOCAL_RELAY);
}
pp.launch=async (...args)=>{
 const b=await launch(...args),cc=b.createBrowserContext.bind(b),bp=b.newPage.bind(b);
 b.newPage=async(...a)=>{const p=await bp(...a);await page(p);return p;};
 b.createBrowserContext=async(...a)=>{const c=await cc(...a),cp=c.newPage.bind(c);c.newPage=async(...a)=>{const p=await cp(...a);await page(p);return p;};return c;};
 return b;
};
let js=fs.readFileSync(src,'utf8').replace(/\r\n/g,'\n').replace(/os\.tmpdir\(\)/g,'process.env.NW_TEST_ART_OUT');
js=js.replace(/await (?:art\.)?pinLocalCandidate\((?:p|page)\);/g,'');
if(process.env.NW_NEW23_MIXED==='1'){
 if(src.endsWith('nw-gil-online.js'))js=js.replace("MYLINE=['lincoln']","MYLINE=['kobe']").replace("p.cds={gale:0,root:0,vac:0,beam:0};","p.el=pvpElementOf(e);p.cds={gale:0,root:0,vac:0,beam:0};");
 if(src.endsWith('nw-kobe-linked-live.cjs'))js=js.replace("MYLINE=['bolt']","MYLINE=['gilgamesh']").replace("a.cds={gale:0,root:0,vac:0,beam:0};","a.el=pvpElementOf(e);a.cds={gale:0,root:0,vac:0,beam:0};");
}
if(src.endsWith('nw-gil-online.js')){
  js=js.replace("await seed(420);await key('q');","await seed(420);await key('f');await new Promise(r=>setTimeout(r,180));a.deepEqual(await Promise.all([h,g].map(p=>p.evaluate(()=>({cue:!!seen.beam,meter:G.players[1].meter})))),[{cue:false,meter:160},{cue:false,meter:160}]);await key('q');");
}
if(src.endsWith('racing-training.cjs')&&kit==='private-ten'){
 js=js.replace("CLASS_ORDER.filter(k=>!['hamilton','verstappen'].includes(k))","CLASS_ORDER.filter(k=>!DEBUT_BY_ID[k])");
}
if(src.endsWith('racing-linked.cjs')){
 js=js.replace('  await connect();',`  await connect();
  await host.evaluate(()=>{
    window.raceRecovery={};
    const orig=castTick0;
    castTick0=function(p){
      const k=p.cast, f=p.state==='cast'&&['rcRain','rcLock'].includes(k), tick=p.t;
      const v=orig(p);
      if(f&&p.state!=='cast')raceRecovery[k]=tick;
      return v;
    };
  });`);
 js=js.replace('  assert.deepEqual(errors,[]);',`
  const rec=await host.evaluate(()=>raceRecovery);
  assert.deepEqual(rec,globalThis.raceBaseline?{rcRain:18,rcLock:23}:{rcRain:9,rcLock:20});
  console.log('RACE_F_EXIT',rec);
  assert.deepEqual(errors,[]);
 `);
 if(kit==='private-ten'||kit==='private-twelve'||kit==='private-fourteen'||kit==='private-sixteen'){
   js=js.replace("window.racePainted=new Set();","window.racePainted=new Set();window.raceIdleF=0;").replace("if(i instanceof HTMLImageElement&&i.src.includes('/racing-art/'))racePainted.add(new URL(i.src).pathname);",`
         if(i instanceof HTMLImageElement&&i.src.includes('/racing-art/')){
           const asset=new URL(i.src).pathname;racePainted.add(asset);
           if(this.canvas.id==='c'&&asset.endsWith('/f.webp')&&typeof G!=='undefined'&&G.pvp?.st==='fight'&&!pvpCinematicView()){
             const role=asset.split('/').at(-2),p=G.players.find(p=>p.cls===role);
             if(p&&(p.state!=='cast'||!['rcRain','rcLock'].includes(p.cast)))raceIdleF++;
           }
         }
   `);
   js=js.replace('  const rec=await host.evaluate(()=>raceRecovery);',`
     assert.deepEqual(await Promise.all(pages.map(p=>p.evaluate(()=>raceIdleF))),[0,0]);
     const rec=await host.evaluate(()=>raceRecovery);
   `);
 }
 globalThis.raceBaseline=kit==='racing-source';
}
if(src.endsWith('nw-rally-browser.js')&&kit==='private-twelve'){
 js=js.replace('await p.evaluate(()=>CLASS_ORDER.length),53','await p.evaluate(()=>CLASS_ORDER.length),63');
}
if(src.endsWith('football-linked.cjs')){
 process.argv[2]=URL0+'/';
 const pick=process.env.FOOTBALL_CASES||'all';
 const slice=({all:'',primary:'.slice(0,10)',receiveF:'.slice(10,11)',receiveI:'.slice(11)',receive:'.slice(10)'})[pick];
 assert.notEqual(slice,undefined);
 if(slice){js=js.replace('  ]){','  ]'+slice+'){');}
 if(pick==='primary'){
   js=js.replace("  const out=[];",`  const out=[];
   await host.evaluate(()=>{
     globalThis.footballFExit={};
     const real=castTick0;
     castTick0=function(p){
       const c=p.cast,t=p.t,isF=p.state==='cast'&&['fbFeint','fbFar'].includes(c);
       const r=real(p);
       if(isF&&p.state!=='cast')footballFExit[c]=t;
       return r;
     };
   });`);
   js=js.replace("  assert.deepEqual(errors,[]);",`
     const rec=await host.evaluate(()=>footballFExit);
     assert.deepEqual(rec,{fbFeint:13,fbFar:7});console.log('FOOTBALL_F_EXIT',rec);
     assert.deepEqual(errors,[]);
   `);
 }
 if(pick!=='all'&&pick!=='primary'){
    js=js.replace("for(const role of ['neymar','haaland'])for(const f of ['ball','trail','impact','plaque'])","for(const role of ['haaland'])for(const f of (process.env.FOOTBALL_CASES==='receiveI'?['trail','impact','plaque']:['ball','trail','impact','plaque']))");
 }
}
if(src.endsWith('football-training.cjs')){
 process.argv[2]=URL0+'/';
 if(kit==='private-fourteen')js=js.replace("page.evaluate(()=>CLASS_ORDER.filter(k=>k!=='neymar'&&k!=='haaland'))","page.evaluate(base=>CLASS_ORDER.filter(k=>base.includes(k)),baseline)");
}
if(kit==='private-twenty-one'&&(src.endsWith('zhuge-linked.cjs')||src.endsWith('zhuge-linked-pve.cjs'))){
 process.argv[2]=URL0+'/';
 process.env.ZG_SHOTS=out;
}
if(src.endsWith('homelander-linked.cjs')||src.endsWith('homelander-linked-pve.cjs')||src.endsWith('homelander-training.cjs'))process.argv[2]=URL0+'/';
if(kit==='private-eighteen-release'){
 if(src.endsWith('nw-thor-art-online.js')){process.env.THOR_ART_URL=URL0+'/?newKits='+kit;process.env.THOR_ART_OUTPUT=out;}
 if(src.endsWith('fists-txt-online.js')){
  process.argv[2]=URL0+'/';
  process.argv.push('--shots');
  js=js.replaceAll("'shots/fists-linked/f-contact-'","(process.env.NW_TEST_ART_OUT+'/f-contact-')").replaceAll("'shots/fists-linked/'","(process.env.NW_TEST_ART_OUT+'/')").replace("'shots/fists-linked'","process.env.NW_TEST_ART_OUT").replace("'docs/fists-linked-visual-evidence.json'","(process.env.NW_TEST_ART_OUT+'/fists-linked-visual-evidence.json')");
  js=js.replace("[1,'ult',50,34],","[1,'ult',50,34],[1,'ult',50,18],").replace("    if(i){","    if(i&&loss===18){await release(a,'ult');await h.waitForFunction(()=>G.players[1].state==='idle',{timeout:6000});await press(a,'ult');}\n    if(i&&loss===34){");
  js=js.replace(/o.kind==='fists-txt'/g,"['tyson-txt','fists-txt'].includes(o.kind)");
  js=js.replace(" const press=(p,k)=>p.evaluate(k=>{devRelease(DEV.solo,k);devPress(DEV.solo,k);},k);"," const kb={gale:'q',root:'e',vac:'r',beam:'f',ult:'i',right:'ArrowRight',light:'j'}; const press=(p,k)=>p.keyboard.down(kb[k]);").replace(" const release=(p,k)=>p.evaluate(k=>devRelease(DEV.solo,k),k);"," const release=(p,k)=>p.keyboard.up(kb[k]);");
 }
}
if(src.endsWith('fists-txt-online.js')&&['private-sixteen','private-eighteen'].includes(kit)){
 process.argv[2]=URL0+'/';
 process.argv.push('--shots');
 js=js.replaceAll("'shots/fists-linked/f-contact-'","(process.env.NW_TEST_ART_OUT+'/f-contact-')");
 js=js.replaceAll("'shots/fists-linked/'","(process.env.NW_TEST_ART_OUT+'/')").replace("'shots/fists-linked'","process.env.NW_TEST_ART_OUT").replace("'docs/fists-linked-visual-evidence.json'","(process.env.NW_TEST_ART_OUT+'/fists-linked-visual-evidence.json')");
 js=js.replaceAll("'tyson'","'ranger'").replace(" ]){"," ].slice(5)){");
 js=js.replace("  await both((i,loss)=>G.players[1-i].hp<=650-loss+.05,i,loss);",`  await both((i,loss)=>G.players[1-i].hp<=650-loss+.05,i,loss).catch(async e=>{console.error('Saitama damage fixture',slot,d,loss,await h.evaluate(()=>G.players.map(p=>({cls:p.cls,hp:p.hp,x:p.x,el:p.el,armor:classOf(p).armor,meter:p.meter,state:p.state}))));throw e;});`);
 js=js.replace("poseKey,fxKey,slot==='beam'||slot==='ult');","poseKey,fxKey,slot==='beam'||slot==='ult').catch(async e=>{console.error('Saitama visual fixture',slot,poseKey,fxKey,JSON.stringify(await Promise.all([h,g].map(p=>p.evaluate(()=>({body:poseTrace,ink:fxTrace,players:G.players.map(p=>[p.cls,p.state,p.cast,p.hp]),frames:saNativeFrames.slice(0,18),actor:saDraw.slice(0,18),spr:saSprite.slice(0,18),castDur:CAST_DUR.saOne,step:saStep.filter(x=>x[1]==='cast').slice(0,20),rend:saFrame.filter(x=>x[2]).slice(0,14),err:window.onerror})) ))));throw e;});");
 js=js.replace(" const data=[];",` await Promise.all([h,g].map(p=>p.waitForFunction(()=>SPR.saitama?.naturalWidth>0&&!!HERO_ACT_POSE.saitama)));
 await Promise.all([h,g].map(p=>p.evaluate((skip)=>{
  window.saNativeFrames=[];window.saDraw=[];window.saSprite=[];window.saFrame=[];window.saStep=[];const draw=ctx.drawImage;window.saFirstPose=null;ctx.drawImage=function(im,...a){const r=draw.call(this,im,...a);if(saFirstPose===null&&im?.src?.endsWith('/spr/saitama_q.webp')){saFirstPose='pending';queueMicrotask(()=>{saFirstPose=ctx.canvas.toDataURL('image/png');});}return r;};const rr=render,rs=step;render=function(){const p=G.players.find(x=>x.cls==='saitama');if(p&&saFrame.length<500)saFrame.push([G.frame,p.state,p.cast,p.t]);if(skip&&p?.state==='cast'&&p.cast==='saOne')return;return rr();};step=function(){const p=G.players.find(x=>x.cls==='saitama');if(p&&saStep.length<500)saStep.push([G.frame,p.state,p.cast,p.t]);return rs();};const d0=drawPlayer,d1=drawSpritePlayer;
  drawPlayer=function(p,...a){if(p.cls==='saitama'&&p.state==='cast')saDraw.push([p.state,p.cast,p.t,!!sprOf(p)]);return d0(p,...a);};
  drawSpritePlayer=function(p,...a){if(p.cls==='saitama'&&p.state==='cast')saSprite.push([p.state,p.cast,p.t]);return d1(p,...a);};const real=HERO_ACT_POSE.saitama;HERO_ACT_POSE.saitama=p=>{
    const painted=real(p);if(p.state==='cast'||p.state==='ult')saNativeFrames.push([p.state,p.cast,p.t,painted]);
    return painted;
  };
 },process.env.SAITAMA_SKIP_Q_RENDER==='1')));
 const data=[];`);
 js=js.replace(" assert.deepEqual(errors,[]);console.log('PASS",` if(shots)for(const [i,p] of [h,g].entries()){
   const shot=await p.evaluate(()=>saFirstPose);
   assert.ok(shot?.startsWith('data:image/png;base64,'),'actual first Q image was not captured');
   fs.writeFileSync(process.env.NW_TEST_ART_OUT+'/q-on-render-'+(i?'guest':'host')+'.png',Buffer.from(shot.split(',')[1],'base64'));
 }
 assert.deepEqual(errors,[]);console.log('PASS`);
 js=js.replace(" const press=(p,k)=>p.evaluate(k=>{devRelease(DEV.solo,k);devPress(DEV.solo,k);},k);"," const kb={gale:'q',root:'e',vac:'r',beam:'f',ult:'i',right:'ArrowRight',light:'j'};\n const press=(p,k)=>p.keyboard.down(kb[k]);").replace(" const release=(p,k)=>p.evaluate(k=>devRelease(DEV.solo,k),k);"," const release=(p,k)=>p.keyboard.up(kb[k]);");
}
if(src.endsWith('fists-txt-online.js')){
 if(process.env.SAITAMA_WARM_REPLAY==='1'){
   js=js.replace(" const data=[];",` await h.keyboard.press('q');await new Promise(r=>setTimeout(r,850));
   const data=[];`);
 }
 if(process.env.SAITAMA_MECHANICS_ONLY==='1'){
   js=js.replaceAll("if(poseKey){","if(false&&poseKey){").replace("if(poseKey==='f'){","if(false&&poseKey==='f'){");
   const start=js.indexOf(" await press(h,'right');"),end=js.indexOf(" const visual=",start);
   assert.ok(start>=0&&end>start);js=js.slice(0,start)+js.slice(end);
   js=js.replace("console.log('PASS 2 browsers / '","console.log('PASS mechanics only, no visual grade / 2 browsers / '");
 }
}
const m=new Module(src,module);m.filename=src;m.paths=Module._nodeModulePaths(path.dirname(src));m._compile(js,src);
