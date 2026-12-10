const pp=require('puppeteer-core');
(async()=>{const b=await pp.launch({headless:'new',executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await b.newPage();await p.setViewport({width:1280,height:720});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8770/?interactiveLobby=1',{waitUntil:'networkidle0'});await new Promise(r=>setTimeout(r,1200));
await p.evaluate(()=>sessionStorage.clear());
if(!(await p.evaluate(()=>InteractiveHeroLobby.snapshot().visible))){await p.keyboard.press('Enter');await new Promise(r=>setTimeout(r,1500));}
const hq=()=>p.evaluate(()=>InteractiveHeroLobby.snapshot());
const tap=async(keys,ms)=>{for(const k of keys)await p.keyboard.down(k);await new Promise(r=>setTimeout(r,ms));for(const k of keys)await p.keyboard.up(k);};
async function go(tx,ty){let last=null,st=0;for(let i=0;i<90;i++){const s=await hq();const dx=tx-s.x,dy=ty-s.y;if(Math.hypot(dx,dy)<16)return s;
 if(last&&Math.hypot(s.x-last.x,s.y-last.y)<1){if(++st>4)return {...s,stuck:true};}else st=0;last=s;
 const k=[];if(Math.abs(dx)>8)k.push(dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dy)>8)k.push(dy>0?'ArrowDown':'ArrowUp');await tap(k,Math.min(220,Math.max(30,Math.max(Math.abs(dx),Math.abs(dy))*3.5)));}return {...(await hq()),timeout:true};}
const only=process.argv[2]?process.argv[2].split(','):null;
const routes={
 settings:[[822,760],[822,700]],
 relics:[[822,760],[620,740],[420,740]],
 training:[[822,760],[1030,700],[1300,700]],
 heroes:[[822,760],[620,740],[620,455],[360,455]],
 archive:[[822,760],[1030,740],[1030,455],[1290,460]],
 solo:[[822,760],[620,740],[620,330],[660,300],[822,265]],
 pvp:[[822,760],[1030,740],[1030,330],[1050,265],[1150,250],[1395,245]],
 vault:[[822,760],[620,740],[620,330],[590,280],[500,265],[470,222]]
};
for(const [id,pts] of Object.entries(routes).filter(([k])=>!only||only.includes(k))){
 await p.evaluate(()=>{});let s;for(const [x,y] of pts){s=await go(x,y);if(s.stuck||s.timeout)break;}
 console.log(id.padEnd(9),'near',s.near,'at',Math.round(s.x),Math.round(s.y),s.stuck?'STUCK':'',s.timeout?'TIMEOUT':'');
 if(s.near===id){await p.keyboard.press('KeyX');await new Promise(r=>setTimeout(r,700));
  const r=await p.evaluate(()=>({modal:!document.querySelector('#lobby-actions')?.hidden?[...document.querySelectorAll('#lobby-actions button')].map(b=>b.textContent).join('|'):null,lobby:InteractiveHeroLobby.snapshot().visible,state:G.state,sel:G.selMode}));
  console.log('   X ->',JSON.stringify(r));await p.screenshot({path:'D:/Documents/smog-claude-tools/shots/v3-'+id+'-x.png'});
  if(r.modal)await p.keyboard.press('Escape');else{await p.keyboard.press('Escape');await new Promise(r=>setTimeout(r,500));if(!(await hq()).visible){await p.keyboard.press('Escape');await new Promise(r=>setTimeout(r,500));}}
  await new Promise(r=>setTimeout(r,400));}
 // back to the entrance
 for(const [x,y] of pts.slice().reverse())await go(x,y);await go(822,880);
}
console.log('errs',JSON.stringify(errs));await b.close();})();
