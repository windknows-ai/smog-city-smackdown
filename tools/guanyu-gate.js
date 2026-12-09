const assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
(async()=>{
 const browser=await puppeteer.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const base=process.argv[2]||'http://127.0.0.1:52074/index.html';
  await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>1);await page.goto(base);
  const report=await page.evaluate(()=>{
   const check=(v,m)=>{if(!v)throw Error(m);};
   const rows=[];
   const copy=PVP_SKILL_COPY.gyGate;
   check(copy.includes('first crossing')&&I18N.s[copy]?.includes('首次跨过横栏'),'English and Chinese skill copy must teach the real threshold');
   function fixture(pvp,face,offset,depth){
    toTitle();startTraining('guanyu',pvp);
    Object.assign(G.training,{level:1,invincible:false,noCooldown:false,unlimitedEnergy:false,sparring:false,collapsed:true});
    const y=(GT+GB)/2,x=face>0?260:700,p=G.players[0],e=G.training.target;
    const threshold=x+159*face;
    Object.assign(p,{x,y,z:0,face,inv:0,state:'idle',meter:50});
    function position(v,d,z=0){Object.assign(e,{x:threshold+v,y:y+d,z,vx:0,vy:0,vz:0,state:z>0?'air':'idle',inv:0,guard:0,stun:0});}
    Object.assign(e,{hp:950,maxHp:950});
    position(offset,depth);p.buf.beam=5;step();
    while(pvpCinematicView())step();
    p.buf.beam=0;
    let gate;
    while(!(gate=G.hk.find(o=>o.kind==='gy-lane'&&o.z===GUAN_ART.mode.gate))&&G.frame<40)step();
    check(!!gate&&gate.r===265&&gate.b===48&&gate.life===147&&p.meter===0,'initial cast range, band, nominal lifetime or energy changed');
    const hit=()=>e.hp<950;
    const pinned=()=>e.pinUntil>G.frame;
    const fx=()=>G.hk.some(o=>o.kind==='gy-moon'&&o.z===GUAN_ART.mode.threshold&&o.tg===e);
    const hold=(t,n=200)=>{for(let i=0;i<n&&gate.t<t;i++){position(offset,depth);step();}check(gate.t>=t,'field did not reach fixture tick '+t);};
    function edge(positions,d=0,z=0){for(const v of positions){position(v,d,z);step();}}
    return {gate,threshold,e,p,hold,edge,hit,pinned,fx};
   }
   for(const pvp of [false,true])for(const face of [1,-1]){
    let f=fixture(pvp,face,-18,0);
    f.hold(26);check(!f.hit()&&!f.pinned(),'lane hit early');
    f.hold(27);check(f.hit()&&Math.abs(950-f.e.hp-(pvp?12.48:26))<.02,'original delayed strike damage changed: '+(950-f.e.hp));
    f.hold(57);check(!f.pinned()&&!f.fx(),'stationary inside damage lane was pinned');
    check(f.gate.px===f.threshold&&unpackSkillFx(packSkillFx(f.gate)).px===f.threshold,'guest threshold marker not anchored to same location');
    for(const direction of [1,-1]){
     f=fixture(pvp,face,-direction*18,80);f.hold(34);
     f.edge([-direction*24,-direction*20,-direction*14,-direction*9,-direction*6]);
     check(!f.pinned()&&!f.fx(),'moving within lane before seam must not pin');
     f.edge([-direction*3,0]);
     check(!f.pinned()&&!f.fx(),'touching the stripe without crossing must not pin');
     f.edge([direction*3]);
     check(f.pinned()&&f.fx(),'two real stepped sides must pin once');
     check(!f.hit(),'quiet crossing must not add damage');
     const first=f.e.pinUntil;
     while(f.gate.t<112)f.edge([direction*10]);
     f.edge([direction*8,direction*4,0,-direction*4,-direction*8]);
     check(f.e.pinUntil===first&&!f.fx(),'same fighter received a second pin');
    }
    f=fixture(pvp,face,0,80);f.hold(34);
    f.edge([0,0,0,4,9,14]);
    check(!f.pinned(),'standing on the seam and leaving must not pin');
    f=fixture(pvp,face,-30,80);f.hold(34);f.edge([-72,76,80]);
    check(!f.pinned(),'long instantaneous reposition must not count as walking across');
    f=fixture(pvp,face,-30,80);f.hold(34);f.edge([-7,-3,2,7],54);
    check(!f.pinned(),'passing outside crossbar depth must not pin');
    f=fixture(pvp,face,-30,80);f.hold(34);f.edge([-7,-3,2,7],0,26);f.edge([8,11]);
    check(!f.pinned(),'jumping seam then landing on far side must not pin');
    if(pvp){
     f=fixture(pvp,face,-20,80);f.hold(34);G.pvp.teams=true;f.e.idx=2;
     f.edge([-8,-4,0,4,8]);check(!f.pinned(),'friendly actor crossing must not pin');
    }
    rows.push({pvp,face,stationary:true,fromBothSides:true,once:true,jump:true,beyondDepth:true,teleport:true,initialImpact:true});
   }
   return rows;
  });
  assert.deepEqual(errors,[]);console.log('PASS Guan Yu gate: delayed lane hit, four ruleset/facing cases, two real crossing directions, no persistence pin');console.log(JSON.stringify(report));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});