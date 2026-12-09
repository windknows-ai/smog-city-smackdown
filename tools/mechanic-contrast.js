const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53047/';
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await page.goto(url);
  const out=await page.evaluate(()=>{
   function prep(id,targetX=794){
    toTitle();startTraining(id,true);
    Object.assign(G.training,{invincible:false,unlimitedEnergy:false,noCooldown:false,sparring:false});
    const [a,b]=G.players,y=(GT+GB)/2;
    Object.assign(a,{x:350,y,z:0,face:1,inv:0,meter:180,state:'idle'});
    Object.assign(b,{x:targetX,y,z:0,hp:650,maxHp:650,inv:0,state:'idle'});return {a,b,y};
   }
   function press(slot,frames,held){
    if(held)devPress(DEV.solo,held);devPress(DEV.solo,slot);
    let n=0;for(let i=0;i<frames||pvpCinematicView();){step();if(!pvpCinematicView())i++;if(++n>500)throw Error('clock');}
    devRelease(DEV.solo,slot);if(held)devRelease(DEV.solo,held);
   }
   const soccer={};
   for(const id of ['ronaldo','mbappe']){
    soccer[id]=['up','down'].map(d=>{const x=prep(id);press('gale',6,d);return {dx:Math.round(x.a.x-350),dy:Math.round(x.a.y-x.y)};});
   }
   const control={};
   for(const id of ['carney','buffett']){
    const p=prep(id);press('gale',22);const farMove=Math.round(p.a.x-350);
    const n=prep(id,510);press('gale',18);const near=[Math.round(n.a.x),Math.round(n.b.x)];
    const b=prep(id);b.a.meter=30;press('vac',8);control[id]={farMove,near,shield:b.a.barrier,moat:b.a.moatT>G.frame,remaining:b.a.meter};
   }
   const history={};
   for(const id of ['qin','guanyu']){
     const p=prep(id,475);const hp=p.b.hp;
     press('beam',14); const immediate={shield:p.a.barrier,hp:p.b.hp,position:Math.round(p.b.x),control:p.b.pinUntil>G.frame};
     for(let i=0;i<47;i++)step();
     history[id]={immediate,later:p.b.hp,baseline:hp,remaining:p.a.meter};
   }
   return {soccer,control,history};
  });
  const {soccer:s,control:c,history:h}=out;
  assert(s.ronaldo.every(x=>x.dx>=80)&&Math.sign(s.ronaldo[0].dy)===Math.sign(s.ronaldo[1].dy),'Ronaldo alternates his authored step; holding inputs should not choose Mbappe-style lane');
  assert(s.mbappe[0].dy<0&&s.mbappe[1].dy>0,'Mbappe never chose both lanes with held inputs');
  assert(Math.abs(c.carney.farMove)<4&&c.buffett.farMove>190,'Carney needs a swap target; Buffett actively drives through his lane');
  assert(c.carney.near[0]>485&&c.carney.near[1]<375&&c.buffett.near[1]>490,'Carney swaps actual positions; Buffett is not a swap');
  assert(c.carney.shield===20&&!c.carney.moat&&c.carney.remaining<1,'Carney deposits energy for a real barrier');
  assert(c.buffett.shield===0&&c.buffett.moat,'Buffett defends with his actual moat rather than Carney barrier');
  assert(h.qin.immediate.shield>0&&h.qin.later===h.qin.baseline,'Qin F is a defensive trap, not Guan Yu F damage');
  assert(h.guanyu.later<h.guanyu.baseline,'Guan Yu F delayed lane hit is not a Qin control-only field');
  assert.deepEqual(errors,[]);console.log('PASS mechanics-only horizontal comparison (no asset or color evidence used):',JSON.stringify(out));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
