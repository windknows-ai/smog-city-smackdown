'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs');
const baseline=process.env.NW_RANGE_BASELINE==='1';
const plans=[
 {role:'lindan',key:'e',slot:1,grow:[158,0],core:[98,0],off:[116,46],vertical:[116,0,260],fx:'nw-rally-shuttle',r:1,w:58},
 {role:'hamilton',key:'q',slot:0,grow:[155,0],core:[95,0],off:[115,27],vertical:[110,0,260],fx:'race-authored',r:10,w:34},
 {role:'verstappen',key:'e',slot:1,grow:[100,-23],core:[90,-44],off:[105,10],vertical:[90,-44,260],fx:'race-authored',r:10,w:36},
 {role:'kobe',key:'r',slot:2,grow:[158,-45],core:[103,-45],off:[111,0],vertical:[106,-45,260],fx:'nw-kobe-shot',r:3,w:58},
 {role:'haaland',key:'e',slot:1,grow:[116,0],core:[61,0],off:[89,25],vertical:[66,0,260],fx:'fb-contact',r:3,w:32},
];
const fixed=process.env.NW_RANGE_ONLY;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});const rows=[];
 try{
 for(const spec of plans.filter(p=>!fixed||fixed===p.role)){
  const errors=[];
  const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),pages=[h,g];
  try {
   for(const p of pages){
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto('http://127.0.0.1:53967/?newKits=private-eighteen-release');
    await p.keyboard.press('Enter');
    await p.evaluate(()=>{window.rangePaint=[];const old=unpackSkillFx;unpackSkillFx=function(row){const r=old(row);if(r&&['race-authored','nw-kobe-shot','fb-contact','nw-rally-shuttle'].includes(r.kind))rangePaint.push({kind:r.kind,r:r.r,a:r.a,b:r.b,px:r.px,py:r.py,n:r.pts?.length,t:r.t});return r;};});
   }
   const w=(p,f,...a)=>p.waitForFunction(f,{timeout:18000,polling:35},...a),both=(f,...a)=>Promise.all(pages.map(p=>w(p,f,...a)));
   await h.evaluate(()=>netHost());await w(h,()=>NET.room&&NET.code);
   await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await w(g,()=>NET.hostPeer);
   await g.evaluate(role=>{MYLINE=[role];sendLine();},spec.role);
   await w(h,role=>G.players[1]?.pkRaw?.[0]===role,spec.role);
   await h.evaluate(()=>{MYLINE=['odin'];sendLine();Object.assign(RULES,{mode:1,fmt:1,time:170,haz:0,dmg:100,hp:100,can:0});syncPVP();startRoom();});
   await both(role=>G.pvp?.st==='fight'&&G.players[1]?.cls===role,spec.role);
   const data={role:spec.role};
   for(const kind of ['core','grow','off','vertical','escape']){
    const position=kind==='escape'?spec.core:spec[kind];
    const before=await h.evaluate(([dx,dy,z],slot)=>{
     const y=(GT+GB)/2,[v,a]=G.players,t={y,hp:500,maxHp:500,z:0,vx:0,vy:0,vz:0,state:'idle',t:0,face:1,inv:0,stun:0,hardStun:0,barrier:0,guard:0,ncombo:0,cbD:0,brk:false,pinUntil:0};
     G.hk=[];G.proj=[];G.props=[];G.truck=null;G.hitstop=0;G.cineNext=0;
     Object.assign(a,t,{x:400,face:1,meter:200,ultCool:0,cds:{gale:0,root:0,vac:0,beam:0}});
     Object.assign(v,t,{x:400+dx,y:y+dy,z:z||0,vz:z?3:0,state:z?'jump':'idle'});
     return {n:pst(a).casts[slot]||0,x:v.x,y:v.y};
    },position,spec.slot);
    await both(()=>G.players[0].hp===500&&G.players[1].x===400);
    await g.evaluate(()=>{rangePaint.length=0;});
    let startY=before.y;
    if(kind==='escape'){
     await h.bringToFront();await h.keyboard.down(spec.role==='verstappen'||spec.role==='kobe'?'ArrowDown':'ArrowUp');await h.keyboard.down('ShiftLeft');
     await delay(115);
    }
    if(kind!=='escape')await g.bringToFront();
    try{await g.keyboard.press(spec.key);await w(h,(slot,n)=>pst(G.players[1]).casts[slot]===n+1,spec.slot,before.n);await delay(730);}
    finally{if(kind==='escape'){await h.keyboard.up('ShiftLeft');await h.keyboard.up(spec.role==='verstappen'||spec.role==='kobe'?'ArrowDown':'ArrowUp');}}
    const host=await h.evaluate(()=>({hp:G.players[0].hp,y:G.players[0].y}));
    await w(g,hp=>Math.abs(G.players[0].hp-hp)<.081,host.hp);
    const guest=await g.evaluate((key,r,w)=>({hp:G.players[0].hp,mark:rangePaint.find(m=>m.kind===key&&m.r===r&&(m.a===w||m.px===w))||null}),spec.fx,spec.r,spec.w);
    const damage=Math.round((500-host.hp)*1000)/1000;
    data[kind]={damage,guestHP:guest.hp,mark:guest.mark,...(kind==='escape'?{movedY:Math.round(host.y-startY)}:{})};
    const hit=kind==='core'||kind==='grow'&&!baseline;
    assert.equal(damage>0,hit,JSON.stringify({role:spec.role,kind,damage,host,guest}));
    if(kind==='escape')assert.ok(Math.abs(host.y-startY)>20,spec.role+' defender did not move');
    if(!baseline&&['core','grow'].includes(kind))assert.ok(guest.mark,spec.role+' warning not received by guest');
   }
   if(!baseline)assert.ok(Math.abs(data.grow.damage-data.core.damage)<.081,spec.role+' damage changed across coverage');
   assert.deepEqual(errors,[]);rows.push(data);console.log(JSON.stringify(data));
  }finally{await h.browserContext().close();await g.browserContext().close();}
 }
 fs.writeFileSync(process.env.NW_LINKED_SHOTS+'/range-native.json',JSON.stringify(rows,null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
