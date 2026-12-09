const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:53048/';
(async()=>{const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:960,height:540});
await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(url);await p.waitForFunction(()=>GUAN_ART.ready());
const cases=await p.evaluate(()=>{
 const out=[],near=(n,a,b)=>n>=a&&n<=b;
 for(const [type,pvp,x,d] of [['ult',false,265,1],['ult',true,480,-1],['ult',true,43,-1],['ult',true,W-43,1],['vac',false,265,1]]){
  toTitle();startTraining('guanyu',pvp);Object.assign(G.training,{invincible:false,sparring:false,level:1,collapsed:true});
  G.flash=0;G.wipe=0;const [a]=G.players,y=(GT+GB)/2;
  Object.assign(a,{x,y,face:d,z:0,meter:type==='ult'?ultCost(1,a):0,inv:0,state:'idle'});
  if(G.training.target)Object.assign(G.training.target,{x:760,y:y+40,hp:800,maxHp:800});
  const tick=()=>{step();G.flash=0;G.wipe=0;};a.buf[type]=5;tick();
  if(type==='ult'&&pvp){
    if(pvpCinematicView()?.slot!=='ult')throw Error('missing synced activation');
    const prev=G.frame;for(let i=0;i<18;i++)tick();
    const raw=ctx.fillText,names=[];ctx.fillText=function(t,...args){names.push(t);return raw.call(this,t,...args);};
    try{render();}finally{ctx.fillText=raw;}
    if(!names.includes(L(classOf(a).ult))||G.frame!==prev)throw Error('name missing or clock moved during hold');
    while(pvpCinematicView())tick();
  }else if(pvpCinematicView())throw Error('unexpected hold');
  a.buf[type]=0;
  for(let i=0;i<75;i++){
   if(G.hk.some(o=>o.kind==='gy-ring'&&o.z===(type==='ult'?31:24)&&o.t===(type==='ult'?26:13)))break;
   tick();
  }
  const order=[],di=ctx.drawImage,dp=drawPlayer,dt=drawPlayerTag,ev=ctx.ellipse;
  ctx.drawImage=function(im,...args){if(im.src?.endsWith('gy-props.webp')){
    const m=ctx.getTransform();order.push([Math.round(args[0]/args[2]),m.e,m.f,ctx.globalAlpha]);
  }return di.call(this,im,...args);};
  drawPlayer=function(p,...args){if(p===a)order.push(['actor']);return dp(p,...args);};
  drawPlayerTag=function(p,...args){if(p===a)order.push(['HUD']);return dt(p,...args);};
  ctx.ellipse=function(cx,cy,rx,ry,...args){if(type==='ult'&&near(rx,95,145)&&ry===55)order.push(['guide']);return ev.call(this,cx,cy,rx,ry,...args);};
  try{render();}finally{ctx.drawImage=di;drawPlayer=dp;drawPlayerTag=dt;ctx.ellipse=ev;}
  const act=order.findIndex(o=>o[0]==='actor'),hud=order.findIndex(o=>o[0]==='HUD'),prop=order.findIndex(o=>o[0]===1),cut=order.findIndex(o=>o[0]===0);
  if(!(prop>act&&hud>prop))throw Error('ceremonial guard is behind player or covers HUD: '+JSON.stringify({order,type,pvp,px:a.x,frame:G.frame,state:a.state,barrier:a.barrier,queue:G.hk.map(o=>[o.z,o.t,o.kind])}));
  if(!near(Math.abs(order[prop][1]/RS-a.x),31,53))throw Error('guard not clear of torso '+JSON.stringify(order));
  if(type==='ult'&&(!(cut>act&&hud>cut)||!order.slice(0,act).some(o=>o[0]==='guide')))throw Error('crescent and lane indicator use wrong layers '+JSON.stringify(order));
  out.push({type,pvp,x,d,order,shot:ctx.canvas.toDataURL()});
 }
 return out;
});
if(process.env.GY_RENDER_SHOT)fs.writeFileSync(process.env.GY_RENDER_SHOT,Buffer.from(cases[0].shot.split(',')[1],'base64'));
for(const c of cases)delete c.shot;assert.deepEqual(errors,[]);console.log('PASS real Guan Yu shield/Ultimate render ordering incl. PvP/PvE, mirrored edges, layered hit radius and HUD',cases);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
