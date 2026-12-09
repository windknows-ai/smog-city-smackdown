
'use strict';
const assert=require('node:assert/strict');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const base=process.env.SOLO_MOVEMENT_URL||'http://127.0.0.1:54397/';
const exe=process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sqrt=Math.SQRT1_2;
(async()=>{
 const b=await pp.launch({executablePath:exe,headless:true});
 try{
  const p=await b.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.evaluateOnNewDocument(()=>{
   window.requestAnimationFrame=()=>0; // step the authentic input/simulation path deterministically
   window.testPads=[];
   Object.defineProperty(navigator,'getGamepads',{value:()=>window.testPads});
  });
  await p.setViewport({width:844,height:390,deviceScaleFactor:1,isMobile:true,hasTouch:true,isLandscape:true});
  await p.goto(base+'?soloDungeon=1&seed=2');
  await p.tap('[data-dungeon-hero=tesla]:enabled');
  const advance=()=>p.evaluate(()=>step());
  const reset=at=>p.evaluate(at=>{
   const map=DungeonMap.make(2),start=map.rooms.find(v=>v.id==='start'),q=G.players[0];
   const [x,y]=at||[start.x+start.w*.5,start.y+start.h*.5];
   Object.assign(q,{x,y,z:0,vx:0,vy:0,vz:0,state:'idle',t:0,face:-1,_dngLastMove:null,running:false,runPend:0,inv:0});
   DEV.solo.lastTap={};DEV.solo.runReq=0;G.parts=[];for(const k in q.buf)q.buf[k]=0;
   DungeonWorld.bound(q,[x,y]);
  },at);
  const finish=()=>p.evaluate(()=>{
   const q=G.players[0],x=q.x,y=q.y,path=[];
   for(let i=0;i<18;i++){
    step();path.push({x:q.x,y:q.y,state:q.state,t:q.t,vx:q.vx,vy:q.vy,inv:q.inv});
   }
   return {dx:q.x-x,dy:q.y-y,dir:[q.dashDir,q.dashY],path,face:q.face,trace:G.parts.some(e=>e.type==='spark'&&e.color==='rgba(173,238,211,.8)')};
  });
  const dash=async(keys,released=false)=>{
   if(keys)for(const k of keys)await p.keyboard.down(k);
   if(released){await advance();for(const k of keys)await p.keyboard.up(k);}
   await p.keyboard.down('l');await advance();await p.keyboard.up('l');
   if(keys&&!released)for(const k of keys)await p.keyboard.up(k);
   return finish();
  };
  const near=(a,b,tol=.01)=>assert.ok(Math.abs(a-b)<tol,JSON.stringify([a,b,tol]));
  const expect=(out,x,y)=>{
   near(out.dir[0],x);near(out.dir[1],y);
   near(out.path[0].vx,x*11.5);near(out.path[0].vy,y*11.5);
   assert.ok(out.path.slice(0,17).every(v=>v.state==='dash'));
   assert.ok(out.path.every(v=>v.inv===0),'unchanged native Solo dash invulnerability field');
   assert.equal(out.path[17].state,'idle');assert.ok(out.trace);
  };
  const distances=[];
  for(const [keys,x,y] of [[['ArrowRight'],1,0],[['a'],-1,0],[['w'],0,-1],[['ArrowDown'],0,1],
   [['d','w'],sqrt,-sqrt],[['ArrowLeft','ArrowUp'],-sqrt,-sqrt],[['a','s'],-sqrt,sqrt],[['ArrowDown','ArrowRight'],sqrt,sqrt]]){
   await reset();const out=await dash(keys);expect(out,x,y);
   distances.push(Math.hypot(out.dx,out.dy));
  }
  for(const delta of distances)near(delta,155.25); // 9×11.5 plus 11.5×(1+.875+...+.125)
  await reset();expect(await dash(['ArrowUp'],true),0,-1);
  await reset();expect(await dash(null),-1,0);
  const a=[.7,.35], len=Math.hypot(...a);
  await reset();
  await p.evaluate(axes=>{const buttons=Array.from({length:16},()=>({pressed:false,value:0}));buttons[1]={pressed:true,value:1};testPads=[{connected:true,axes,buttons}];},a);
  await advance();await p.evaluate(()=>{testPads[0].axes=[0,0];testPads[0].buttons[1]={pressed:false,value:0};});expect(await finish(),a[0]/len,a[1]/len);
  await reset();await p.evaluate(()=>{testPads[0].axes=[.09,.11];testPads[0].buttons[1]={pressed:true,value:1};});
  await advance();await p.evaluate(()=>{testPads=[];});expect(await finish(),-1,0);
  // Touch joystick uses both real pointer axes; a second simultaneous finger hits Dash.
  await reset();const stick=await p.$eval('#dngStick',e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
  const button=await p.$eval('[data-action=dash]',e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
  const c=await p.createCDPSession();
  const touch=(type,points)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y,id])=>({x,y,id}))});
  await touch('touchStart',[[...stick,1]]);await touch('touchMove',[[stick[0]+28,stick[1]-12,1]]);
  await touch('touchStart',[[stick[0]+28,stick[1]-12,1],[...button,2]]);await advance();
  await touch('touchEnd',[]);expect(await finish(),28/Math.hypot(28,12),-12/Math.hypot(28,12));
  const m=require('../dungeon-world/map').make(2),r=m.rooms.find(v=>v.id==='fight-a');
  await reset([r.x+r.w*.5,r.y+r.h*.5]);await advance();
  const gate=m.corridors.flatMap(c=>c.doors).find(v=>v.room===r.id),dx=gate.x+gate.w*.5,dy=gate.y+gate.h*.5;
  const side={east:[-1,0,'ArrowRight'],west:[1,0,'ArrowLeft'],south:[0,-1,'ArrowDown'],north:[0,1,'ArrowUp']}[gate.side];
  const from=[dx+side[0]*62,dy+side[1]*62];
  await reset(from);const check=await dash([side[2]]);
  const locked=await p.evaluate(()=>DungeonWorld.snapshot().closed);
  assert.ok(locked.some(d=>d.room===r.id&&d.side===gate.side));
  assert.ok(check.path.every(e=>require('../dungeon-world/map').canStand(m,e.x,e.y,11,locked,r.props)));
  let corner;
  for(const [ox,oy] of [[28,28],[28,45],[45,28]])if(require('../dungeon-world/map').canStand(m,r.x+ox,r.y+oy,11,locked,r.props)){corner=[r.x+ox,r.y+oy];break;}
  assert.ok(corner);await reset(corner);
  const wall=await dash(['ArrowUp','ArrowLeft']);
  assert.ok(wall.path.every(e=>e.x>=r.x+10&&e.y>=r.y+10&&require('../dungeon-world/map').canStand(m,e.x,e.y,11,locked,r.props)));
  await p.goto(base);
  const legacy=await p.evaluate(()=>{
   startTraining('tesla',true);const q=G.players[0];ME=q;q.face=-1;q.inp.held.up=true;
   startDash(0);const dir=[q.dashDir,q.dashY];updatePlayer(q);
   return {dir,vx:q.vx,vy:q.vy,active:window.DungeonWorld?.active()??false};
  });
  assert.deepEqual(legacy,{dir:[-1,-1],vx:-11.5,vy:-4.6000000000000005,active:false});
  assert.deepEqual(errors,[]);
  console.log('PASS dungeon dash: 8 keyboard directions / 155.25 units / 18 ticks, memory + facing, analog pad and touch, deadzone, closed gate and corner, actual-direction sparks, legacy PvP unchanged.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});


