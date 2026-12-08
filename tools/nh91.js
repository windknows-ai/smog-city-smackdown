const puppeteer=require('puppeteer-core');(async()=>{const b=await puppeteer.launch({executablePath:(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'),headless:'new',defaultViewport:{width:1280,height:720}});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.argv[2]||'http://localhost:8765/index.html')+'?v='+Date.now());await new Promise(r=>setTimeout(r,2500));
for(const id of ['buffett','naiwa']){
 const r=await p.evaluate((id)=>{const out=[];localStorage.removeItem('ssm_run');SEL.i=CLASS_ORDER.indexOf(id);G.state='select';G.selMode='solo';menuPress('start');for(let i=0;i<60;i++)step();
  const P=G.players[0];
  for(const lv of [1,3]) for(const k of ['gale','root','vac','beam','ult']){
    G.enemies=[];G.proj=[];G.bhz=[];G.hk=[]; P.x=300; P.face=1; P.y=(GT+GB)/2; const E=[]; for(let i=0;i<3;i++){const e=spawn('gob'); e.x=P.x+110+i*70; e.y=P.y+(i-1)*14; e.hp=e.maxHp=999; E.push(e);}
    P.inv=9999;P.hp=P.maxHp*0.9;P.meter=500; if(G.run){ const R=runSk(P); for(const s of ['gale','root','vac','beam']) R[s]=lv; RUN.ult=1; }
    for(const s of ['gale','root','vac','beam']) P.cds[s]=0;
    let pressed=false, cast=null; const x0=P.x, hp0=P.hp;
    for(let f=0;f<300;f++){ P.inv=9999; if(!pressed && ['idle','walk'].includes(P.state)){ pressed=true; if(k==='ult') P.buf.ult=6; else P.buf[k]=6; } step(); if(P.state==='cast' && !cast) cast=P.cast; for(const e of E){ e.vx*=0.5; } }
    const dmg=E.map(e=>Math.round(999-e.hp)); out.push(`L${lv} ${k} ${cast||'-'}: dmg ${dmg.join('/')} moved ${Math.round(P.x-x0)} hp ${Math.round(P.hp-hp0)} slow ${E.filter(e=>e.tdil>0).length}`);
  }
  return out;},id);
 console.log(id); for(const l of r) console.log('  '+l);
}
console.log('errs',errs.slice(0,5));await b.close();})();
