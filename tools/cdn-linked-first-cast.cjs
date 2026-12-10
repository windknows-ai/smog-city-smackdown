'use strict';
const pp=require('puppeteer-core'),assert=require('node:assert/strict'),{setTimeout:sleep}=require('node:timers/promises');
const urls=process.argv.slice(2);
for(const u of urls)assert.match(u,/^http:\/\/127\.0\.0\.1:\d+\/$/);
const relay='http://127.0.0.1:58012/';
const arm={'wukong':/^wu-/,'leijun':/^(?:su7|robovac|lei-|leijun-)/,'ronaldo':/^(?:mbappe-ball|ronaldo-)/,'tesla':/^ts-auth-/};
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-features=WebRtcHideLocalIpsWithMdns']});
 try{
  async function mkPage(url,errors){
   const c=await b.createBrowserContext(),p=await c.newPage();await p.setViewport({width:960,height:540});p.on('pageerror',e=>errors.push(e.message));
   await p.evaluateOnNewDocument(local=>{
    const ws=window.WebSocket, fetch0=window.fetch, rt=window.RTCPeerConnection;
    window.WebSocket=class extends ws{constructor(input,...more){
      const u=new URL(input);
      if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;
      else if(u.hostname!=='127.0.0.1')throw Error('External WebSocket blocked by fixture');
      super(input,...more);
    }};
    window.fetch=function(input,...more){
      const u=new URL(typeof input==='string'?input:input.url,location.href);
      if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return fetch0(local+'turn',...more);
      if(u.hostname!=='127.0.0.1')return Promise.reject(Error('External fetch blocked by fixture'));
      return fetch0(input,...more);
    };
    window.cdnRtc={direct:0};
    window.RTCPeerConnection=class extends rt{constructor(o){super({...o,iceServers:[]});this.addEventListener('connectionstatechange',()=>{if(this.connectionState==='connected')window.cdnRtc.direct++;});}};
    const draw=CanvasRenderingContext2D.prototype.drawImage;
    window.cdnPaint=[];
    CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
      const u=im?.currentSrc||im?.src;if(u?.includes('/fx/')&&window.cdnArmed&&window.cdnPaint.length<10000)cdnPaint.push([u.split('/').at(-1),performance.now()]);
      return draw.call(this,im,...a);
    };
   },relay);
   const client=await p.createCDPSession();await client.send('Network.enable');
   await client.send('Network.emulateNetworkConditions',{offline:false,latency:55,downloadThroughput:1024*1024,uploadThroughput:256*1024,connectionType:'wifi'});
   await p.goto(url,{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof JM_ART!=='undefined'&&typeof TS_ART!=='undefined',{timeout:12000});return p;
  }
  const out=[];
  for(const url of urls)for(const random of [false,true]){
   const errors=[];const [h,g]=await Promise.all([mkPage(url,errors),mkPage(url,errors)]);
   await h.evaluate(()=>{toTitle();netHost();});
   await h.waitForFunction(()=>NET.room&&NET.code,{timeout:20000});
   const code=await h.evaluate(()=>NET.code);
   await g.evaluate(code=>netJoin(code),code);
   await g.waitForFunction(()=>NET.hostPeer,{timeout:20000});
   await h.waitForFunction(()=>G.players.length===2,{timeout:8000});
   await h.evaluate(()=>{MYLINE=['wukong'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.en=100;syncPVP();});
   if(!random){
    await g.evaluate(()=>{MYLINE=['leijun'];sendLine();});
    await h.waitForFunction(()=>G.players.some(p=>p.pkRaw?.includes('leijun')),{timeout:9000});
   }
   await h.evaluate(random=>{
     const roll=Math.random;
     if(random){const ids=CLASS_ORDER.slice();Math.random=()=>((ids.indexOf('tesla')+0.5)/ids.length);}
     try{startRoom();}finally{Math.random=roll;}
   },random);
   const classes=await h.evaluate(()=>G.players.map(p=>p.cls));const opp=classes.find(id=>id!=='wukong');console.error('room',url,random,classes);assert.equal(opp,random?'tesla':'leijun');
   for(const page of [h,g])await page.waitForFunction(opp=>G.pvp?.st==='fight'&&G.players.some(p=>p.cls===opp)&&G.players.some(p=>p.cls==='wukong'),{timeout:18000},opp);
   for(const page of [h,g])await page.evaluate(()=>{window.cdnPaint=[];window.cdnArmed=true;});
   await h.evaluate(()=>{
    G.pvp.chaos=false;G.truck=null;
    G.players.forEach(p=>Object.assign(p,{x:p.cls==='wukong'?350:440,y:390,face:p.cls==='wukong'?1:-1,inv:0,meter:100}));
   });
   const caster=await h.evaluate(cls=>G.players.find(p=>p.cls===cls).idx,opp);
   const slot=random?'gale':'beam';await g.keyboard.press(random?'KeyQ':'KeyF');
   await h.waitForFunction((i,k)=>G.players[i].cast===k||G.players[i].castEvt?.slot===k||G.players[i].cds?.[k]>0,{timeout:8000},caster,slot);
   await sleep(1750);
   for(const page of [h,g])await page.evaluate(()=>{window.cdnArmed=false;});
   const data=async(page)=>page.evaluate(()=>({images:[...new Set(window.cdnPaint.map(a=>a[0]))].sort(),direct:window.cdnRtc.direct,players:G.players.map(p=>[p.cls,p.hp])}));
   const host=await data(h),guest=await data(g);
   host.rolePaint=host.images.filter(n=>arm[opp].test(n));guest.rolePaint=guest.images.filter(n=>arm[opp].test(n));
   out.push({url,random,opp,host,guest,errors});console.error(url,opp,host.rolePaint,guest.rolePaint,'direct',host.direct,guest.direct);
   console.error('page errors:',JSON.stringify(errors));
   await h.browserContext().close();await g.browserContext().close();
  }
  console.log(JSON.stringify(out,null,1));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
