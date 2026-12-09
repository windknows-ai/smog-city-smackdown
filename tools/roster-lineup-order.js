
'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53054/';
const fixture=['zeus','naruto','curie','guanyu','jackma'];
const root='#smog-roster',chip=id=>'.roster-line-chip[data-line-hero="'+id+'"]';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const errors=[];
  const open=async()=>{const p=await(await b.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:1800,height:1012});await p.goto(url);return p;};
  const h=await open(),g=await open();
  await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:18000});
  await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:19000});
  await h.evaluate(()=>{RULES.mode=1;RULES.fmt=5;syncPVP();MYLINE=['odin','qin','brucelee','tesla','ranger'];sendLine();});
  await g.waitForFunction(()=>lineN()===5);
  await g.evaluate(ids=>{setLang('en');MYLINE=ids;sendLine();LOBBY.sub='pick';},fixture);
  const verify=async order=>{
   await g.waitForFunction((s,order)=>JSON.stringify([...document.querySelectorAll(s+' [data-line-hero]')].map(x=>x.dataset.lineHero))===JSON.stringify(order),{timeout:6500},root,order);
   await h.waitForFunction(order=>JSON.stringify(G.players[1]?.line)===JSON.stringify(order),{timeout:7500},order);
  };
  async function point(sel,side=.5){
   return g.$eval(sel,(e,side)=>{const r=e.getBoundingClientRect();return {x:Math.round(r.x+r.width*side),y:Math.round(r.y+r.height/2)};},side);
  }
  const move=async(to,steps=10)=>g.mouse.move(to.x,to.y,{steps});
  await verify(fixture);await g.bringToFront();await new Promise(r=>setTimeout(r,250));
  const from=await point(chip('zeus')+' .roster-line-grip'),to=await point(chip('curie'),.8);
  await move(from);await g.mouse.down();await move(to);await g.mouse.up();
  const desktop=['naruto','curie','zeus','guanyu','jackma'];await verify(desktop);
  await g.focus(chip('zeus')+' .roster-line-grip');await g.keyboard.press('ArrowLeft');
  const keyOrder=['naruto','zeus','curie','guanyu','jackma'];await verify(keyOrder);
  assert.equal(await g.evaluate(()=>document.activeElement.closest('[data-line-hero]')?.dataset.lineHero),'zeus');
  const canceled=await point(chip('naruto')+' .roster-line-grip');
  await move(canceled);await g.mouse.down();await move({x:canceled.x+130,y:canceled.y-70});await g.mouse.up();await verify(keyOrder);
  if(process.argv[3])await g.screenshot({path:process.argv[3]});
  await g.setViewport({width:390,height:844,deviceScaleFactor:1});
  const c=await g.createCDPSession();
  await c.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await new Promise(r=>setTimeout(r,350));
  const first=await point(chip('naruto')+' .roster-line-grip'),next=await point(chip('zeus'),.85);
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[first]});
  for(let i=1;i<=9;i++){
   await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:Math.round(first.x+(next.x-first.x)*i/9),y:first.y}]});await new Promise(r=>setTimeout(r,14));
  }
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const touch=['zeus','naruto','curie','guanyu','jackma'];await verify(touch);
  await g.click(chip('naruto')+' .roster-line-remove');
  await verify(['zeus','curie','guanyu','jackma']);
  const hero='.roster-card[data-hero="naruto"]';
  await g.$eval(hero,el=>el.scrollIntoView({block:'center'}));
  await g.click(hero);
  await g.waitForFunction(()=>document.querySelector('#smog-roster').dataset.hero==='naruto');
  await g.click('.roster-cta');await g.waitForFunction(()=>LOBBY.sub==='room');
  await h.waitForFunction(()=>G.players[1]?.line?.join(',')==='zeus,curie,guanyu,jackma,naruto');
  await h.evaluate(()=>startRoom());
  await g.waitForFunction(()=>G.state==='play'&&G.players[1]?.cls==='zeus'&&G.players[1]?.line?.[1]==='curie',{timeout:16000});
  assert.deepEqual(errors,[]);
  console.log('PASS BO5 desktop drag, keyboard, canceled drag, touch, removal, host guest order and actual first fighter');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});