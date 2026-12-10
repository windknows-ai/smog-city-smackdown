'use strict';
const pp=require('puppeteer-core'),assert=require('node:assert/strict');
const urls=process.argv.slice(2);
for(const u of urls)assert.match(u,/^http:\/\/127\.0\.0\.1:\d+\/$/);
const HI={wukong:'beam',tesla:'gale',leijun:'beam',ronaldo:'ult',shakespeare:'beam',mendeleev:'ult',jensen:'beam',brucelee:'beam',trump:'ult',wright:'vac',musk:'beam',qin:'beam',carney:'vac',curie:'ult',newton:'ult',einstein:'ult',darwin:'vac'};
(async()=>{
 const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu']});
 try{
  const seed=await(await b.createBrowserContext()).newPage();
  await seed.evaluateOnNewDocument(()=>{window.requestAnimationFrame=()=>1;});
  await seed.goto(urls[0],{waitUntil:'domcontentloaded'});
  const roster=await seed.evaluate(()=>CLASS_ORDER.slice());
  assert.equal(roster.length,51);
  await seed.browserContext().close();
  const selected=process.env.SMOG_CDN_TEST_ROLES?.split(',')||[...Object.keys(HI),...roster.filter(id=>!Object.hasOwn(HI,id))];
  const roles=selected.filter(id=>roster.includes(id));assert.equal(roles.length,selected.length);
  const out=urls.map(url=>({url,roles:{}}));
  for(const role of roles){
    for(const per of out){
      const url=per.url;
      const p=await(await b.createBrowserContext()).newPage();
      await p.setViewport({width:960,height:540});
      await p.evaluateOnNewDocument(()=>{window.requestAnimationFrame=()=>1;let seed=0x19ac31;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);});
      const client=await p.createCDPSession();await client.send('Network.enable');
      // Fast Wi-Fi restriction with a cold browser. This is not a physical mobile test.
      await client.send('Network.emulateNetworkConditions',{offline:false,latency:55,downloadThroughput:1024*1024,uploadThroughput:256*1024,connectionType:'wifi'});
      await p.goto(url,{waitUntil:'domcontentloaded'});
      const route=await p.evaluate(role=>{openSelect('training');SEL.i=CLASS_ORDER.indexOf(role);drawSelect('training');return (typeof SmogFXAssets==='undefined'?[]:[...(SmogFXAssets.groups.get(role)||[])].map(i=>i.src));},role);
      const warmAt=Date.now();
      await new Promise(r=>setTimeout(r,Number(process.env.SMOG_CDN_BROWSE_MS)||1800)); // normal time browsing selection, not added to game
      per.roles[role]=await p.evaluate(({role,route,slot})=>{
        const captures=[]; const pixels=ctx.drawImage;
        let assets;
        const prop=Object.getOwnPropertyDescriptor(Image.prototype,'src')||Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
        const ready=route.map(u=>[u.split('/').at(-1),performance.getEntriesByName(u).some(e=>e.responseEnd>0)]);
        ctx.drawImage=function(im,...args){
          const n=im?.currentSrc||((im instanceof HTMLImageElement)&&prop.get.call(im))||'';
          if(n.includes('/fx/'))assets.add(n.split('/').at(-1));
          return pixels.call(this,im,...args);
        };
        try{for(const mode of [false,true])for(const k of [slot]){
          assets=new Set();
          toTitle(); startTraining(role,mode); G.training.collapsed=true;
          const a=G.players[0],e=G.training.target;
          a.x=288;a.y=(GT+GB)/2;a.meter=MAXM;a.inv=999;e.x=400;e.y=a.y;e.hp=e.maxHp=2000;
          DEV.solo.held={};DEV.solo.pressed={};a.buf[k]=6;
          for(let i=0;i<100;i++){step();render();}
          captures.push([mode,k,[...assets].sort(),+(2000-e.hp).toFixed(2)]);
        }}finally{ctx.drawImage=pixels;}
        return {ready,captures};
      },{role,route,slot:HI[role]||'beam'});
      per.roles[role].captureMs=Date.now()-warmAt;
      await p.browserContext().close();console.error(url,role,HI[role]||'beam','captured');
    }
    const [a,d]=out.map(x=>x.roles[role].captures);const omitted=a.flatMap(([m,k,files],i)=>files.filter(f=>!d[i][2].includes(f)));console.error('PAIRED',role,HI[role]||'beam',JSON.stringify(omitted));
  }
  const diff=[];
  for(const r of roles){
    const a=out[0].roles[r].captures,b=out[1].roles[r].captures;
    for(let i=0;i<a.length;i++)if(JSON.stringify(a[i])!==JSON.stringify(b[i]))diff.push([r,a[i],b[i]]);
  }
  console.log(JSON.stringify({out,diff},null,1));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});


