const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const puppeteer=require('puppeteer-core');
const root=path.resolve(__dirname,'..'), local=!process.argv.find(a=>/^https?:/.test(a)), baseline=process.argv.includes('--baseline');
const urlarg=process.argv.find(a=>/^https?:/.test(a));
const compareRef=baseline&&process.env.RONALDO_BASE_REF;
const baseHtml=compareRef?require('node:child_process').execFileSync('git',['show',compareRef+':index.html'],{cwd:root,maxBuffer:8*1024*1024}):null;
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
  const type={'.js':'application/javascript','.html':'text/html','.webp':'image/webp'}[path.extname(file)]||'application/octet-stream';
  res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});
  if(baseHtml&&file.endsWith(path.sep+'index.html'))res.end(baseHtml);else fs.createReadStream(file).pipe(res);
});
(async()=>{
  if(local)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
  try{
    const p=await b.newPage(),errors=[],miss=[];
    p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&/\/fx\/ronaldo-/.test(r.url()))miss.push(r.url());});
    await p.setViewport({width:1280,height:720});await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
    await p.goto(urlarg||'http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>SPR.ronaldo?.naturalWidth);
    const result=await p.evaluate(isBaseline=>{
      // This matrix compares gameplay ticks. The separate cinematic suite
      // verifies the enabled preview, deferred release, and unchanged outcome.
      if(typeof CINE_PROFILE!=='undefined')delete CINE_PROFILE.ronaldo;
      const slots=[...SLOTS,'ult'], matrix=[],fxNames={},failures=[];
      Math.random=(()=>{let x=20261208;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};})();
      const c=CLASSES.ronaldo;
      const expect=(ok,msg)=>{if(!ok)failures.push(msg);};
      for(const versus of [false,true])for(const lv of versus?[1]:[1,3])for(const [i,slot] of slots.entries()){
        const y=(GT+GB)*.5,x=slot==='root'?W-200:340, label=[versus?'PvP':'PvE',lv,slot].join('/');
        toTitle();startTraining('ronaldo',versus);
        Object.assign(G.training,{level:lv,invincible:false,noCooldown:false,freeEnergy:false,unlimitedEnergy:false});
        const p=G.players[0],e=G.training.target;
        const ex=(slot==='root'?x-135:x+100),ey=slot==='root'?y+70:y;
        Object.assign(p,{x,y,z:0,meter:500,inv:0,vx:0,vy:0,face:1,state:'idle'});
        Object.assign(e,{x:ex,y:ey,z:0,inv:0,barrier:0,hp:999,maxHp:999});ME=p;
        if(slot==='ult')p.meter=ultCost(1,p);
        const startingMeter=p.meter;
        p.buf[slot]=5;
        const seen=new Set(),kinds={},poses=new Set();let roundTrip=0,changed=false,returnDirection=false, d=0, first=null, meter0=null;
        for(let j=0;j<230;j++){
          const hp=e.hp;step();if(j===0){p.buf[slot]=0;meter0=p.meter;}
          const hit=Math.max(0,hp-e.hp);if(hit){d+=hit;if(first===null)first=j;}
          changed||=p.x!==x||p.y!==y||p.z!==0;
          if(!isBaseline&&typeof crPose==='function'){
            const frame=crPose(p);
            if(frame!==null&&frame!==undefined)poses.add(frame);
          }
          for(const o of G.hk||[]){
            if(o.by!==p||!['kball','bodyball'].includes(o.kind))continue;
            returnDirection||=o.kind==='kball'&&o.r===0&&o.a<0;
            if(seen.has(o))continue;
            seen.add(o);
            const sig=o.kind+'/'+o.r;kinds[sig]=(kinds[sig]||0)+1;
            const q=unpackSkillFx(packSkillFx(o));
            expect(q.kind===o.kind&&q.r===o.r&&q.a===o.a&&q.b===o.b,label+' existing wire round trip');
            if(o.px!==undefined)expect(Math.abs(o.px-q.px)<.501&&Math.abs(o.py-q.py)<.501,label+' position round trip');
            roundTrip++;
          }
          if(j===2||j===7||j===12||j===18||j===29||j===40||j===43||j===68||j===84) render();
          e.x=ex;e.y=ey;if(slot==='root')e.z=0;
        }
        if(slot==='beam')expect(startingMeter-meter0===50,label+' F must spend 50');
        if(slot==='ult')expect(meter0===0,label+' ultimate exact debit');
        if(['gale','vac'].includes(slot))expect(changed,label+' movement not observed');
        if(slot==='root')expect(returnDirection,label+' no E wall rebound observed');
        if(slot==='gale')expect(d===0,label+' Q grants no nominal damage');
        if(slot==='vac'||slot==='beam'||slot==='ult')expect(d>0,label+' no actual damage');
        if(!isBaseline){
          expect(poses.size>=2,label+' did not animate distinct player keyframes');
          if(slot==='gale')expect(kinds['kball/-1']===1,label+' Q sole skid missing');
          if(slot==='root')expect(kinds['kball/-2']>=1,label+' E dedicated wall-back effect missing');
          if(slot==='vac')expect(kinds['kball/-3']===1,label+' SIUU landing cleat wake missing');
          if(slot==='beam')expect(kinds['kball/-4']===1&&kinds['bodyball/0']===1,label+' F volley not bound to live object');
          if(slot==='ult')expect([1,2,3,4,5,6].every(n=>kinds['kball/'+n]===1)&&!kinds['kball/7'],label+' U unique shot-stage flags missing');
        }
        fxNames[label]={kinds,roundTrip,poses:[...poses]};
        matrix.push({label,d:Math.round(d*100)/100,first,resource:Math.round(meter0*100)/100});
      }
      for(const versus of [false,true]){
        // A real hit folds E immediately at lower level; separate from the wall-only lane above.
        toTitle();startTraining('ronaldo',versus);const p=ME=G.players[0],e=G.training.target;
        Object.assign(G.training,{level:1,invincible:false,noCooldown:false,freeEnergy:false});
        const y=(GT+GB)/2;
        Object.assign(p,{x:300,y,z:0,face:1,inv:0});Object.assign(e,{x:450,y,z:0,inv:0,maxHp:999,hp:999});
        p.buf.root=5;let sawHit=false,returning=false;
        for(let i=0;i<44;i++){step();if(i===0)p.buf.root=0;sawHit||=(G.hk||[]).some(o=>o.by===p&&o.r===-5);returning||=(G.hk||[]).some(o=>o.by===p&&o.kind==='kball'&&o.r===0&&o.a<0);}
        expect(e.hp<999&&returning,'E does not damage/rebound on genuine first contact');
        if(!isBaseline)expect(sawHit,'E accepted hit has no themed impact');
        toTitle();startTraining('ronaldo',versus);G.training.freeEnergy=false;ME=G.players[0];
        ME.meter=49.9;ME.buf.beam=5;trySkills();expect(ME.cast!=='crbicycle'&&ME.meter===49.9,'F accepts insufficient energy');
      }
      if(!isBaseline){
        // Tier II really extends existing uptime to frame 84; don't lie about tier I.
        toTitle();startTraining('ronaldo',false);
        G.training.invincible=false;
        const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
        Object.assign(p,{x:300,y,z:0,face:1,inv:0,meter:ultCost(2,p)});
        Object.assign(e,{x:450,y,z:0,inv:0,maxHp:999,hp:999});
        startUlt(2);let sawGold=false,sawGoldHit=false;
        for(let i=0;i<190;i++){step();sawGold||=(G.hk||[]).some(o=>o.by===p&&o.kind==='kball'&&o.r===7);sawGoldHit||=(G.hk||[]).some(o=>o.by===p&&o.kind==='kball'&&o.r===-8);e.x=450;e.y=y;}
        expect(sawGold&&sawGoldHit,'tier II golden ball never released or no distinct contact');
        expect(typeof crPose==='function','missing Ronaldo body animation renderer');
        setLang('en');const qCopy=skillLevels('ronaldo',0).join(' ');
        expect(!/charges/.test(qCopy),'unsupported Q charges advertised');
      }
      return{matrix,fxNames,failures};
    },baseline);
    if(baseline)console.log(JSON.stringify(result.matrix));
    else {
      if(process.env.RONALDO_BASE_TRACE)assert.deepEqual(result.matrix,JSON.parse(fs.readFileSync(process.env.RONALDO_BASE_TRACE,'utf8').trim().replace(/^\uFEFF/,'')),'PvE/PvP damage, first-hit timing or costs changed');
      console.log(JSON.stringify(result));
    }
    assert.deepEqual(result.failures,[]);assert.deepEqual(errors,[]);assert.deepEqual(miss,[]);
    if(!baseline){
      await p.waitForFunction(()=>Object.values(CR_POSES).every(i=>i.complete&&i.naturalWidth),{timeout:10000});
      assert.deepEqual(await p.evaluate(()=>{
        return Object.entries(CR_POSES).filter(([_,i])=>{
          const c=document.createElement('canvas');c.width=i.width;c.height=i.height;
          const g=c.getContext('2d');g.drawImage(i,0,0);
          return [[0,0],[i.width-1,0],[0,i.height-1],[i.width-1,i.height-1]].some(([x,y])=>g.getImageData(x,y,1,1).data[3]>12);
        }).map(([k])=>k);
      }),[],'pose corners must be transparent');
    }
    if(!baseline&&process.env.RONALDO_SHOTS){
      const dir=process.env.RONALDO_SHOTS;fs.mkdirSync(dir,{recursive:true});
      await p.waitForFunction(()=>Object.values(CR_POSES).every(i=>i.naturalWidth));
      for(const [id,slot,frame] of [['step','gale',5],['knuckle','root',12],['siuu','vac',23],['bicycle','beam',13],['award','ult',85]]){
        await p.evaluate((slot,frame)=>{
          toTitle();startTraining('ronaldo',false);G.training.collapsed=true;G.training.invincible=false;
          const me=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
          Object.assign(me,{x:380,y,z:0,face:1,inv:0,meter:500});
          Object.assign(e,{x:535,y,z:0,inv:0,hp:999,maxHp:999});
          if(slot==='ult')startUlt(2);else me.buf[slot]=5;
          for(let i=0;i<180;i++){step();if(i===0)me.buf[slot]=0;if(me.t===frame)break;}
          G.flash=G.wipe=G.shake=0;render();
        },slot,frame);
        await p.screenshot({path:path.join(dir,id+'.png')});
      }
    }
    if(!baseline&&process.argv.includes('--online'))await checkRoom(b,p.url());
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{if(local)server.close();});

async function checkRoom(browser,url){
  const host=await(await browser.createBrowserContext()).newPage();
  const guest=await(await browser.createBrowserContext()).newPage();
  const errors=[];
  for(const page of [host,guest]){page.on('pageerror',e=>errors.push(e.message));await page.goto(url);}
  await host.evaluate(()=>netHost());await host.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:15000});
  await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));
  await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:16000});
  await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
  await guest.evaluate(()=>{MYLINE=['ronaldo'];sendLine();});
  await new Promise(r=>setTimeout(r,850));await host.evaluate(()=>startRoom());
  for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[0].cls==='odin'&&G.players[1].cls==='ronaldo',{timeout:15000});
  const both=(fn,...args)=>Promise.all([host,guest].map(page=>page.waitForFunction(fn,{timeout:11000},...args)));
  for(const [slot,ability,range] of [['gale','crstep',155],['root','crknuckle',90],['vac','crsiu',100]]){
    await host.waitForFunction(()=>G.players[1].state==='idle'&&(!G.cine||!G.cine.slot),{timeout:11000});
    await host.evaluate((slot,range)=>{
      const [e,p]=G.players,y=(GT+GB)/2;G.hk=[];G.truck=null;
      Object.assign(p,{x:335,y,z:0,face:1,meter:300,inv:0,state:'idle',vx:0,vy:0,vz:0});
      Object.assign(e,{x:335+range,y,z:0,face:-1,inv:0,state:'idle',hp:650,maxHp:650,
        brk:false,cbD:0,stun:0,hardStun:0,barrier:0,vx:0,vy:0,vz:0});
      p.cds[slot]=0;
    },slot,range);
    await guest.evaluate(slot=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},slot);
    if(slot==='gale')await both(()=>G.players[1].x>400&&G.players[1].cast==='crstep');
    if(slot==='root')await both(()=>G.hk.some(o=>o.kind==='kball'&&o.by?.cls==='ronaldo'&&o.r===0));
    if(slot==='vac')await both(()=>G.players[1].cast==='crsiu'&&G.players[1].z>5);
    if(slot!=='gale'){
      await both(()=>G.players[0].hp<650);
      const hp=await host.evaluate(()=>Number(G.players[0].hp.toFixed(1)));
      await guest.waitForFunction(hp=>G.players[0].hp===hp,{timeout:7000},hp);
    }
    console.log('online: Ronaldo '+ability+' actual cast/path and original outcome agreed');
  }
  await host.waitForFunction(()=>G.players[1].state==='idle',{timeout:11000});
  await host.evaluate(()=>{
    const [e,p]=G.players,y=(GT+GB)/2;
    Object.assign(p,{x:335,y,z:0,face:1,meter:300,inv:0,state:'idle'});
    Object.assign(e,{x:490,y,z:0,face:-1,inv:0,state:'idle',hp:650,maxHp:650});
  });
  await guest.evaluate(()=>devPress(DEV.solo,'beam'));
  await guest.waitForFunction(()=>G.players[1].cast==='crbicycle',{timeout:7000});
  await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='bodyball'&&o.by?.cls==='ronaldo'),{timeout:7000});
  await guest.waitForFunction(()=>G.players[0].hp<650,{timeout:7000});
  const hp=await host.evaluate(()=>Number(G.players[0].hp.toFixed(1)));
  await guest.waitForFunction(hp=>G.players[0].hp===hp,{timeout:7000},hp);
  assert.deepEqual(errors,[]);
  console.log('online: Ronaldo guest F transmitted cast, live volley, and actual host HP change');
}
