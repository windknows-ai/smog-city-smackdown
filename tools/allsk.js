// every hero casts every skill (levels 1 and 3) and the ult next to monsters; report any NaN / Infinity position
const puppeteer=require('puppeteer-core');(async()=>{const b=await puppeteer.launch({executablePath:(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'),headless:'new',defaultViewport:{width:1280,height:720}});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const url=new URL(process.argv[2]);url.searchParams.set('v',Date.now());await p.goto(url.href);await new Promise(r=>setTimeout(r,3000));
const ids=await p.evaluate(()=>CLASS_ORDER.slice());
const bad=[];
for(const id of ids){
 const r=await p.evaluate((id)=>{const out=[];toTitle();MODE='solo';PVP=null;SOLO_CLS=id;MODE='solo';PVP=null;RUN={v:1,hero:SOLO_CLS,world:0,stage:0,loop:0,cr:0,gas:0,sk:{gale:1,root:1,vac:1,beam:1},ult:true,perks:[],hp:1,meter:125};RUNON=true;newGame('play');for(let i=0;i<60;i++)step();
  const P=G.players[0]; if(!P||P.cls!==id)throw Error('wrong all-skill actor '+id); const chk=(tag)=>{for(const o of [...G.players,...G.enemies]){ for(const k of ['x','y','z','vx','vy']) if(o[k]!==undefined && !Number.isFinite(o[k])) out.push(tag+' '+(o.isP?'P':o.type)+'.'+k+'='+o[k]); if(!Number.isFinite(o.okX)&&o.okX!==undefined) out.push(tag+' reset'); }};
  for(const lv of [1,3]) for(const k of ['gale','root','vac','beam','ult']){
    G.enemies=[];G.proj=[];G.bhz=[]; for(let i=0;i<3;i++){const e=spawn(['gob','brute','bot'][i]); e.x=P.x+120+i*60; e.y=P.y;}
    P.inv=9999;P.hp=P.maxHp;P.meter=500; P.ultCool=0;P.pveUltCD=0;if(G.run){ const R=runSk(P); for(const s of ['gale','root','vac','beam']) R[s]=lv; RUN.ult=1; }
    for(const s of ['gale','root','vac','beam']){P.cds[s]=0; if(P.chg) P.chg[s]=3;}
    let pressed=false;
    for(let f=0;f<150;f++){ P.inv=9999; P.hp=P.maxHp; if(!pressed && ['idle','walk'].includes(P.state)){ pressed=true; if(k==='ult') P.buf.ult=6; else P.buf[k]=6; }
      step(); const before=out.length; chk(id+' '+k+' L'+lv+' f'+f); if(out.length>before) break; }
    // bodies the safety net had to rescue show up as okX resets: look at the raw flags too
  }
  return out;},id);
 if(r.length){ bad.push(...r.slice(0,3)); console.log(id, r.slice(0,3)); }
}
console.log('heroes', ids.length, 'problems', bad.length); console.log('errs', errs.slice(0,8)); await b.close();if(bad.length||errs.length)process.exitCode=1;})();
