const pp=require('puppeteer-core'),{open}=require('./load69.cjs');
(async()=>{const b=await pp.launch({headless:'new',executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',defaultViewport:{width:1280,height:720}});
 const p=await open(b,'');await new Promise(r=>setTimeout(r,6000));
 const ids=await p.evaluate(()=>CLASS_ORDER.slice());const rows=[];
 for(const id of ids){
  const r=await p.evaluate(id=>{const res={id,new18:NEW18_IDS.has(id),slots:{},nan:0,names:[]};
   try{localStorage.removeItem('ssm_run');SEL.i=CLASS_ORDER.indexOf(id);G.state='select';G.selMode='solo';menuPress('start');for(let i=0;i<60;i++)step();}catch(e){res.startErr=e.message;return res;}
   const P=G.players[0];res.names=(CLASSES[id].sk||[]).map(s=>s[1]);res.ult=CLASSES[id].ult||'';
   for(const k of ['gale','root','vac','beam','ult']){
    G.enemies=[];G.proj=[];for(let i=0;i<3;i++){const e=spawn('gob');e.x=P.x+110+i*50;e.y=P.y+(i-1)*20;e.maxHp=e.hp=9999;}
    P.inv=9999;P.hp=P.maxHp;P.meter=500;P.ultCool=0;P.pveUltCD=0;P.face=1;if(G.run){const R=runSk(P);for(const s of ['gale','root','vac','beam'])R[s]=1;RUN.ult=1;}
    for(const s of ['gale','root','vac','beam']){P.cds[s]=0;if(P.chg)P.chg[s]=3;}
    let fired=false,dmg=0,pressed=false,states=new Set();const hp0=G.enemies.reduce((a,e)=>a+e.hp,0);
    for(let f=0;f<(k==='ult'?600:300);f++){P.inv=9999;P.hp=P.maxHp;if(P.state==='qte'&&P.qte&&P.qte.t>8)P.buf[QKEYS[P.qte.seq[P.qte.i]]]=5;
     if(!pressed&&['idle','walk'].includes(P.state)){pressed=true;P.buf[k]=6;}
     try{step();}catch(e){res.err=(res.err||'')+k+':'+e.message+' ';break;}
     states.add(P.state);if(pressed&&!['idle','walk'].includes(P.state))fired=true;
     for(const o of [P,...G.enemies])for(const q of ['x','y','z'])if(o[q]!==undefined&&!Number.isFinite(o[q]))res.nan++;}
    dmg=Math.round(hp0-G.enemies.reduce((a,e)=>a+(e.dead?0:e.hp),0)-G.enemies.filter(e=>e.dead).length*0);
    res.slots[k]={fired,dmg,states:[...states].join('/')};
   }
   return res;},id);
  rows.push(r);
 }
 const fails=rows.filter(r=>r.startErr||r.err||r.nan||Object.values(r.slots).some(s=>!s.fired)||new Set(r.names).size<4);
 const dup={};for(const r of rows)for(const n of r.names)(dup[n]=dup[n]||[]).push(r.id);
 const shared=Object.entries(dup).filter(([n,v])=>v.length>1&&n&&!['Q','E','R','F'].includes(n));
 require('fs').writeFileSync('D:/Documents/smog-claude-tools/accept69.json',JSON.stringify({rows,shared,errs:p.errs},null,1));
 console.log('heroes',rows.length,'new18',rows.filter(r=>r.new18).length,'fails',fails.length,'pageErrs',p.errs.length,'sharedNames',shared.length);
 for(const r of fails)console.log('FAIL',r.id,r.startErr||'',r.err||'',r.nan?'nan'+r.nan:'',Object.entries(r.slots).filter(([k,s])=>!s.fired).map(([k])=>k).join(','),r.names.join('|'));
 for(const r of rows.filter(r=>Object.values(r.slots).some(s=>s.fired&&s.dmg<=0)))console.log('NODMG',r.id,Object.entries(r.slots).filter(([k,s])=>s.dmg<=0).map(([k])=>k).join(','));
 console.log('shared',JSON.stringify(shared).slice(0,500));console.log('errs',JSON.stringify(p.errs.slice(0,6)).slice(0,800));
 await b.close();})();
