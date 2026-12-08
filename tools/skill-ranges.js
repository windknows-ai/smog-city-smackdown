const assert=require('node:assert/strict'),pw=require('puppeteer-core'),path=require('node:path');
const BASE=process.argv[2]||'http://127.0.0.1:51854/index.html';
const fixtures=[
 {label:'confucius',id:'confucius',slot:'root',pvp:false,level:3,t:29,x:280,kind:'slips',art:'bamboo-slips-wide'},
 {label:'confucius-left',id:'confucius',slot:'root',pvp:true,level:1,t:27,x:720,dir:-1,kind:'slips',art:'bamboo-slips-wide'},
 {label:'turing',id:'turing',slot:'ult',pvp:true,t:76,x:280,kind:'tape',art:'turing-tape-wide'},
 {label:'mozart',id:'mozart',slot:'ult',pvp:true,t:83,x:320,kind:'jupiter',art:'jupiter-score-wide'},
 {label:'biden',id:'biden',slot:'ult',pvp:true,t:67,x:300,kind:'hsr',art:'express-rail-wide'},
 {label:'biden-return',id:'biden',slot:'ult',pvp:true,t:128,x:300,kind:'hsr',art:'express-rail-wide'},
 {label:'mendeleev',id:'mendeleev',slot:'ult',pvp:true,t:95,x:280,kind:'ptable-cell',art:'periodic-table-wide',expanded:true},
 {label:'buffett-market',id:'buffett',slot:'beam',pvp:true,t:35,x:162,kind:'chart',art:'market-chart-wide'},
 {label:'buffett-market-rebound',id:'buffett',slot:'beam',pvp:false,level:3,t:38,x:760,dir:-1,kind:'chartup',art:'market-chart-wide'},
 {label:'buffett-moat',id:'buffett',slot:'vac',pvp:true,t:19,x:280,kind:'moat',art:'economic-moat-wide'},
];
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 for(const w of [1280,844]){
  const p=await b.newPage(), errors=[], misses=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&r.url().includes('/fx/'))misses.push(r.url());});
  await p.setViewport({width:w,height:w===1280?720:390});
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1});
  await p.goto(BASE);await p.waitForFunction(()=>WIDE_PAINT.every(fxOk),{polling:100,timeout:15000});
  const boundaries=await p.evaluate(()=>{
   const cases=[];
   function run(id,pvp,lv,slot,x,y,frames,check){
    startTraining(id,pvp);G.training.level=lv;const a=G.players[0],e=G.training.target;
    Object.assign(a,{x:250,y:(GT+GB)/2,face:1});Object.assign(e,{x:250+x,y:a.y+y,hp:880,maxHp:880,inv:0});
    a.meter=ultCost(1,a);a.buf[slot]=5;let result=false;
    for(let t=0;t<frames;t++){step();if(check(a,e))result=true;}
    return result;
   }
   for(const mode of [false,true]){
    const lv=mode?1:3, l=mode?410:460,d=mode?44:34;
    const slips=(x,y)=>run('confucius',mode,lv,'root',x,y,82,(a,e)=>e.hp<880);
    cases.push(['bamboo range and width '+mode,[slips(30+l-8,0),slips(30+l+8,0),slips(90,d-4),slips(90,d+4),slips(-35,0)],[true,false,true,false,false]]);
    const market=(x,y)=>run('buffett',mode,lv,'beam',x,y,80,(a,e)=>e.hp<880);
    cases.push(['market reaches the end of the forward lane '+mode,[market(660,56),market(660,64),market(-85,0)],[true,false,false]]);
    const moat=(x,y)=>run('buffett',mode,lv,'vac',x,y,80,(a,e)=>pinned(e));
    cases.push(['moat ellipse '+mode,[moat(166,0),moat(174,0),moat(0,79),moat(0,91)],[true,false,true,false]]);
   }
   // Isolate a deliberately stationary enemy and verify that moving out after the first marker keeps HP untouched on that pulse.
   function periodic(moving){
    startTraining('mendeleev',true);const a=G.players[0],e=G.training.target;
    a.x=270;e.x=385;e.hp=e.maxHp=750;a.meter=ultCost(1,a);a.buf.ult=5;
    let cell=null;for(let i=0;i<220;i++){step();if(!cell){cell=G.hk.find(x=>x.kind==='ptable-cell');if(cell&&moving)e.x+=105;}if(cell?.t>=19)break;}
    return {mark:!!cell,hit:e.hp<750,usableTarget:!!cell?.tg,packed:unpackSkillFx(packSkillFx(cell)).tg===e};
   }
   cases.push(['periodic target and network payload',[periodic(false),periodic(true)],[
    {mark:true,hit:true,usableTarget:true,packed:true},{mark:true,hit:false,usableTarget:true,packed:true}]]);
   return cases;
  });
  for(const [label,a,e] of boundaries)assert.deepEqual(a,e,label);
  for(const f of fixtures){
   const r=await p.evaluate(f=>{
    setLang('zh');toTitle();startTraining(f.id,f.pvp);G.training.level=f.level||1;G.training.collapsed=!f.expanded;
    const a=G.players[0],d=G.training.target, dir=f.dir||1;
    Object.assign(a,{x:f.x,y:(GT+GB)/2,face:dir});Object.assign(d,{x:a.x+130*dir,y:a.y,hp:850,maxHp:850});
    a.meter=ultCost(1,a);a.buf[f.slot]=5;
    for(let i=0;i<f.t;i++)step();
    G.shake=0;
    const target=FXI[f.art], arts=[],rect=[],oval=[],id=ctx.drawImage, ar=vfxRangeRect, ao=vfxRangeOval;
    ctx.drawImage=function(im,...a){if(im===target&&a.length===8)arts.push([a[2],a[3],a[6],a[7],ctx.getTransform().a<0]);return id.call(this,im,...a);};
    vfxRangeRect=(...a)=>{rect.push(a.slice(0,4));return ar(...a);};
    vfxRangeOval=(...a)=>{oval.push(a.slice(0,4));return ao(...a);};
    render();ctx.drawImage=id;vfxRangeRect=ar;vfxRangeOval=ao;
    return {arts,rect,oval,objects:G.hk.filter(o=>o.kind===f.kind).map(o=>({kind:o.kind,x:o.x,y:o.y,t:o.t,r:o.r,a:o.a,fw:o.tg?fw(o.tg):null})),edge:W,ry:[GT,GB],auto:AUTO_TARGET_RANGE,caster:[a.x,a.y]};
   },f);
   const near=(x,y)=>Math.abs(x-y)<0.01;
   const o=r.objects[0];
   assert.ok(o,f.label+' engine effect');
   assert.ok(r.arts.length>0,f.label+' loaded artwork');
   for(const [sw,sh,dw,dh] of r.arts){assert.ok(near(dw/dh,sw/sh),f.label+' keeps aspect');assert.ok(sw>=dw&&sh>=dh);}
   if(f.kind==='slips'){
    const l=o.r*Math.min(1,o.t/24),other=o.x+(o.a||1)*l;
    assert.deepEqual(r.rect[0],[Math.min(o.x,other),Math.max(o.x,other),o.y-(f.pvp?44:34),o.y+(f.pvp?44:34)]);
   }
   if(f.kind==='hsr'){assert.deepEqual(r.rect[0],[o.x-120,o.x+120,...r.ry]);assert.equal(r.arts[0][4],o.a<0);if(f.label==='biden-return')assert.equal(o.a,-1,'return train exists and is mirrored');}
   if(f.kind==='tape'){const col=Math.floor((o.t-20)/4);const center=col*48+24;assert.ok(r.rect.some(a=>near(a[0],center-28.8)&&near(a[1],center+28.8)));}
   if(f.kind==='jupiter')assert.deepEqual(r.oval[0],[...r.caster,r.auto,r.auto/1.6]);
   if(f.kind==='ptable-cell')assert.deepEqual(r.oval[0],[o.x,o.y,o.r+o.fw*.4,36]);
   if(f.kind==='moat')assert.deepEqual(r.oval[0],[...r.caster,170,85]);
   if(f.kind.startsWith('chart'))assert.ok(r.rect.some(a=>a[0]===Math.min(o.x,o.a>0?r.edge:0)&&a[1]===Math.max(o.x,o.a>0?r.edge:0)&&a[2]===o.y-60&&a[3]===o.y+60));
   console.log('PASS',w,f.label,JSON.stringify({arts:r.arts,guides:r.rect.length+r.oval.length}));
   if(process.env.RANGE_SHOTS)await p.screenshot({path:path.join(process.env.RANGE_SHOTS,f.label+'-'+w+'.png')});
  }
  assert.deepEqual(errors,[]);assert.deepEqual(misses,[]);await p.close();
 }
 console.log('PASS real in/out hits, rendered geometry, format and network payload');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
