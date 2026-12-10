'use strict';
const NW_LIGHT=(()=>{
 const active=location.port==='53967'&&['127.0.0.1','localhost'].includes(location.hostname)&&['private-twenty','private-twenty-one','private-twenty-three-mechanics'].includes(new URLSearchParams(location.search).get('newKits'));
 const id='lightyagami', keys=['nwLightQ','nwLightE','nwLightR','nwLightF'];
 const names=['Write the Name','Tear a Decoy Page','Cross Out the Exit','Rewrite the Page','The Last Rule'];
 const desc=['Mark a target hit by the writing stroke and briefly bind them for 0.55 s.',
 'Place a decoy page. It hurts the first enemy to trigger it and reduces their damage by 15% for two seconds.',
 'Set a fixed paper line beside a marked enemy. The marked target is stunned for 0.4 s only if they cross the line after its warning.',
 'Move an active decoy page a short distance and detonate after a new warning.',
 'For 2.5 seconds, publish a chosen rule above one nearby opponent. Up/default: dash forbidden. Down: F forbidden. The judgment only strikes after their successful forbidden action.'];
 const states=new WeakMap(), marks=new WeakMap(), weak=new WeakMap(), pending=new Map();
 const round=()=>G.pvp?.round;
 const own=p=>active&&p?.cls===id;
 const alive=p=>p&&live(p)&&!p.netGone&&!p.out&&!p.elim;
 const m=p=>{let r=states.get(p);if(r?.G!==G||r.round!==round()){r={G,round:round()};states.set(p,r);}return r;};
 const axis=p=>(p.inp?.held?.down?1:0)-(p.inp?.held?.up?1:0);
 const pos=p=>({x:p.x,y:p.y,z:p.z||0,face:p.face===-1?-1:1});
 const at=(p,x,y=0)=>({x:clamp(p.x+x*p.face,28,W-28),y:clamp(p.y+y,GT,GB)});
 const box=(p,o,w,h)=>((p.x-o.x)/w)**2+((p.y-o.y)/h)**2<=1+1e-8;
 const foes=p=>G.pvp?G.players.filter(e=>alive(e)&&!sameSide(p,e)):G.enemies.filter(alive);
 function marked(p,q){const r=marks.get(q)?.get(p);return r?.game===G&&r.round===round()&&r.by===p&&r.until>G.frame;}
 function tag(set,q,val){
   const r={by:val,game:G,round:round(),until:G.frame+(set===marks?270:120)};
   if(set!==marks){set.set(q,r);return;}
   let table=marks.get(q);if(!table){table=new WeakMap();marks.set(q,table);}table.set(val,r);
 }
 function weakK(q){const r=weak.get(q);return active&&r?.game===G&&r.round===round()&&r.until>G.frame?.85:1;}
 const flags={stroke:1,mark:2,page:3,line:4,swap:5,ruleD:6,ruleF:7,impact:8,judgment:9,seal:10};
 function fx(p,mode,n,o,q,more={}){
    return hkFx({kind:'nw-light-paper',by:p,life:n,r:flags[mode],x:o.x,y:o.y,z:o.z||0,a:q?.x||0,b:q?.y||0,pvpRound:round(),...more});
 }
 function loss(q){return q.hp+(q.barrier||0)+(q.tileHp||0)+(q.shield||0);}
 function strike(p,q,n,opt={}){
   const d=G.pvp?n/(PVP_DMG*pvpOutput(p)*(p.dmgK||1)):n,old=loss(q);
   hkHit(p,q,{dmg:d,id:opt.ult?'nwLightI':p.cast,kb:0,hs:2,stun:9,...opt});
   if(old<=loss(q))return false;
   fx(p,'impact',16,pos(q));
   return true;
 }
 function pin(p,q,n){
   if(G.pvp)q.pinUntil=Math.max(q.pinUntil||0,G.frame+n);else q.rooted=Math.max(q.rooted||0,n);
   fx(p,'seal',n,pos(q),null,{tg:q,tick(o){o.x=q.x;o.y=q.y;o.z=q.z||0;if(!alive(q))o.dead=true;}});
 }
 function ownsRoot(q){return active&&G.hk?.some(o=>o.kind==='nw-light-paper'&&o.r===flags.seal&&o.tg===q&&!o.dead&&o.t<o.life);}

 function payMark(p,q){const s=m(p);if(marked(p,q)&&!(s.reward>G.frame)){s.reward=G.frame+420;gainMeter(p,4,true);}}
 function pages(p){return (m(p).pages||[]).filter(x=>!x.dead&&x.t<x.life);}
 function choosePage(p){return pages(p).filter(o=>box(o,p,265,133)).sort((a,b)=>{
   const dir=axis(p),as=(a.x-p.x)*p.face<0?90:0,bs=(b.x-p.x)*p.face<0?90:0;
   return Math.hypot(a.x-p.x,(a.y-p.y-dir*55)*1.5)+as-Math.hypot(b.x-p.x,(b.y-p.y-dir*55)*1.5)-bs;
 })[0];}
 const canF=p=>!own(p)||!!choosePage(p);
 const skip=s=>own(s?.p)&&['beam','ult'].includes(s.slot);
 function queued(){
   const checked=[];for(const [r] of pending)if(r.game===G&&r.round===round()&&alive(r.by)&&alive(r.q))checked.push(r);else pending.delete(r);
   return checked;
 }
 function fits(p,q){return (q.z||0)<80&&box(q,p,245,105);}
 function setRule(p,q,kind){
   const state=m(p),record={by:p,q,kind,until:G.frame+150,game:G,round:round(),done:false};
   state.rule=record;
   record.marker=fx(p,kind==='dash'?'ruleD':'ruleF',150,pos(q),null,{tg:q,tick(o){if(!alive(q)||state.rule!==record||record.done){o.dead=true;return;}o.x=q.x;o.y=q.y;o.z=q.z||0;}});
 }
 function input(p){
   if(!own(p)||p.buf.ult<=0||!alive(p)||!ultCmdState(p))return;
   p.buf.ult=0;
   const cost=ultCost(1,p);
   if(p.ultCool>0||p.meter<cost||G.run&&!RUN?.ult)return;
   const q=foes(p).filter(q=>fits(p,q)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
   if(!q)return;
   p.meter-=cost;p.ultCool=G.training?.noCooldown?0:360;if(G.pvp)pst(p).casts[SLOTS.length]++;
   setRule(p,q,axis(p)>0?'beam':'dash');
 }
 function violated(q,kind){
   if(!active||!alive(q))return;
   // Only the still-visible rule can accept a new violation. Pending judgments
   // have their own timeline and intentionally survive the marker's retirement.
   const cand=G.players.filter(own).map(p=>m(p).rule).filter(r=>r?.q===q&&!r.done&&r.kind===kind&&alive(r.by)&&
     r.game===G&&r.round===round()&&G.frame<r.until&&r.marker&&!r.marker.dead&&r.marker.t<r.marker.life&&G.hk?.includes(r.marker));
   for(const r of cand){
     r.done=true;
     if(!fits(r.by,q)||G.pvp&&!pvpHittable(q,true))continue;
     const {by}=r,here=pos(q);
     const tok=mkSrc(by,'ult');r.snap=here;
     fx(by,'judgment',38,pos(by),here,{_src:tok,px:55,py:35,end(){pending.delete(r);},tick(f){
       if(!alive(by)){pending.delete(r);f.dead=true;return;}
       if(r.wait){f.t=Math.max(0,f.t-1);return;} // Queue time is not this cast's animation or lifetime.
       if(++r.frames!==16)return;
       if(alive(q)&&(G.pvp?G.players.includes(q)&&pvpHittable(q,true):fits(by,q))){
          if(strike(by,q,25.6,{ult:true}))pin(by,q,24);
       }
       pending.delete(r);
     }});
     r.frames=0;
     if(G.pvp){r.wait=true;pending.set(r,r);}
   }
 }
 function launch(){
   if(!active||!G.pvp||G.cine)return;
   const all=queued();if(all.some(r=>!r.wait))return;
   for(const r of all){
     if(!r.wait)continue;
     r.wait=false;
     const p=r.by;
     G.cine={id:++CINE_SEQ,rank:p.idx,player:p.idx,uid:p.uid,slot:'ult',duration:72,elapsed:0,skill:'ult'};
     break;
   }
 }
 function freeze(p){
   if(!active||!G.pvp)return false;
   const row=queued().find(r=>r.q===p);if(!row)return false;
   Object.assign(p,{x:row.snap.x,y:row.snap.y,z:row.snap.z,vx:0,vy:0,vz:0});return true;
 }
 const after=p=>{if(pending.size)freeze(p);};
 function enemy(e){
   if(!active||e.state!=='attack'||e.t!==0)return;
   if(['rush','charge'].includes(e.move))violated(e,'dash');
   else if(['toss','vent','drop','heal','wave','rain','summon','slam'].includes(e.move))violated(e,'beam');
 }
 function install(){
   HK[keys[0]]={at:5,dur:19,fn(p){
     const o=pos(p),q=at(o,126,axis(p)*37);
     fx(p,'stroke',24,o,q,{px:66,py:29,tick(f){
       if(f.t!==9)return;
       const hit=foes(p).filter(e=>(e.z||0)<73&&box(e,q,66,29)).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0];
       if(!hit||!strike(p,hit,6.4))return;
       tag(marks,hit,p);pin(p,hit,33);
       fx(p,'mark',270,pos(hit),null,{tg:hit,tick(o){if(!marked(p,hit)||!alive(hit)){o.dead=true;return;}o.x=hit.x;o.y=hit.y;o.z=hit.z||0;}});
     }});
   }};
   HK[keys[1]]={at:5,dur:20,fn(p){
     const q=at(pos(p),103,axis(p)*51),old=pages(p);
     if(old.length>=2)old[0].dead=true;
     const f=fx(p,'page',250,q,null,{tick(o){
       if(!alive(p)){o.dead=true;return;}
       if(o.t<14)return;
       const e=foes(p).find(e=>(e.z||0)<33&&box(e,q,37,29));
       if(e&&strike(p,e,6.4)){
         o.dead=true;tag(weak,e,p);payMark(p,e);
       }
     }});
     m(p).pages=[...old.filter(o=>!o.dead),f];
   }};
   HK[keys[2]]={at:5,dur:22,fn(p){
     const target=foes(p).filter(e=>marked(p,e)&&box(e,p,286,126)).sort((a,b)=>Math.abs(p.x-a.x)-Math.abs(p.x-b.x))[0];
     if(!target)return;
     const q=pos(target),dir=axis(p)||Math.sign(q.x-p.x)||1,x=clamp(q.x+dir*41,36,W-36);
     const a={x,y:Math.max(GT,q.y-59)},b={x,y:Math.min(GB,q.y+59)};
     const valid=()=>alive(target)&&marked(p,target);
     let last=q.x;
     fx(p,'line',132,a,b,{tg:target,tick(o){
       if(!valid()){o.dead=true;return;}
       const before=last;last=target.x;
       if(o.t<17)return;
       if((target.z||0)<43&&target.y>=a.y&&target.y<=b.y&&(before<x&&last>=x||before>x&&last<=x)&&strike(p,target,6.4,{stun:24})){
          o.dead=true;target.stun=Math.max(24,target.stun||0);if(G.pvp)target.hardStun=Math.max(target.hardStun||0,G.frame+24);payMark(p,target);
       }
     }});
   }};
   HK[keys[3]]={at:5,dur:26,fn(p){
     const page=choosePage(p);if(!page)return;
     page.dead=true;
     const o=pos(p),q=at({...page,face:o.face},64,axis(p)*42);
     fx(p,'swap',34,page,q,{px:57,py:38,tick(f){
        if(f.t!==16||!alive(p))return;
        for(const e of foes(p))if((e.z||0)<61&&box(e,q,57,38))strike(p,e,12.8,{stun:16});
     }});
   }};
   hkHero(id,{ult:names[4],ud:desc[4],sig:{unit:100,name:'Patient Setup',desc:'Recover four energy when a marked enemy triggers a page or crosses the paper line, once every seven seconds.',authoredCastPulse:()=>true},
    sk:keys.map((k,i)=>[k,names[i],[450,510,600,780][i]/CD_K,i===3?50:0,desc[i],'CONTROL',['Fictional page magic.','Fictional page magic.','Fictional page magic.']])});

   CINE_PROFILE[id]={beam:.60};
   CINE_F_LOCAL[id]=CINE_ART[id]=(p,cue)=>{
     const t=cue.progress,f=Math.min(1,.15+t*3),d=p.face===-1?-1:1,ult=cue.slot==='ult';
     sheet(ult?'judgment':'falsepage',p.x+d*(ult?59:44),p.y-p.z-58,ult?120:76,ult?74:55,d*.22*t,.9*f,d);
   };
 }
 const art={},poses={},crops={};
 function load(){
   for(const name of ['stroke','boundary','mark','falsepage','judgment','impact','plaque']){
     const im=new Image();im.decoding='async';im.src='fx/nw-light-'+name+'.webp';art[name]=im;
   }
   for(const name of ['q','e','r','f','i','notebook','page']){
     const im=new Image();im.decoding='async';im.src='spr/light_'+name+'.webp';poses[name]=im;
   }
 }
 function draw(im,key,x,y,w,h,rot=0,alpha=1,face=1){
   if(!im?.naturalWidth)return false;
   const [sx,sy,sw,sh]=crops[key]||[0,0,im.naturalWidth,im.naturalHeight],a=Math.min(w/sw,h/sh),dw=sw*a,dh=sh*a;
   ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(face,1);ctx.globalAlpha*=alpha;
   ctx.drawImage(im,sx,sy,sw,sh,-dw/2,-dh/2,dw,dh);ctx.restore();
   return true;
 }
 const sheet=(key,...args)=>draw(art[key],key,...args);
 const prop=(key,...args)=>draw(poses[key],key,...args);
 const meta={q:[.39,.96],e:[.562,.68],r:[.494,.98],f:[.509,1],i:[.483,1]};
 function body(p,cue){
   if(!own(p))return false;
   const c=cue?.uid===p.uid?cue:null;
   let key=c?.slot==='ult'?'i':c?.slot==='beam'?'f':null;
   if(!key){
     if(p.state==='cast')key={nwLightQ:'q',nwLightE:'e',nwLightR:'r',nwLightF:'f'}[p.cast];
     if(!key&&['idle','walk'].includes(p.state)){
       const o=G.hk?.find(o=>p.uid!=null&&o.kind==='nw-light-paper'&&o.by?.uid===p.uid&&[flags.ruleD,flags.ruleF,flags.judgment].includes(o.r));
       if(o&&o.t<17)key='i';
     }
   }
   const im=poses[key];
   if(!im?.naturalWidth)return false;
   const [pivot,k]=meta[key],h=SPR_H*k,w=h*im.naturalWidth/im.naturalHeight;
   ctx.drawImage(im,-w*pivot,-h*.990625,w,h);return true;
 }
 function title(p,c){
   if(!own(p)||!c||!art.plaque?.naturalWidth)return false;
   const f=clamp(Math.min(c.progress*9,(1-c.progress)*10),0,1),x=(G.training?252:240)-(1-f)*27,y=G.training?160:150;
   if(f>0){sheet('plaque',x,y,c.slot==='ult'?325:272,91,0,f);ctx.save();ctx.globalAlpha=f;ctx.font='800 22px system-ui';ctx.fillStyle='#f7e5c9';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(L(names[c.slot==='ult'?4:3]),x,y,216);ctx.restore();}
   return true;
 }
 function world(o){
   const f=clamp(o.t/o.life,0,1),fade=Math.min(1,4*(1-f)),dir=o.by?.face<0?-1:1;
   if(o.r===flags.stroke){
      const z=Math.min(1,o.t/9),x=lerp(o.x,o.a,z),y=lerp(o.y,o.b,z)-40;
      sheet('stroke',x,y,112,53,.07*z,.87*fade,dir);
   }else if(o.r===flags.mark){
      sheet('mark',o.x+32*dir,o.y-o.z-115,35,37,.05*Math.sin(G.frame*.10),.82);
   }else if(o.r===flags.page){
      vfxRangeOval(o.x,o.y,37,29,'#ddb2a3',.41);
      if(o.t<12)prop('page',o.x,o.y-10-Math.sin(o.t/12*Math.PI)*28,69,43,.15,.92);
      else sheet('falsepage',o.x,o.y-12,91,56,-.12,.92);
   }else if(o.r===flags.swap){
      const t=clamp(o.t/14,0,1),x=lerp(o.x,o.a,t),y=lerp(o.y,o.b,t)-9-Math.sin(t*Math.PI)*34;
      if(o.t<=16){vfxRangeOval(o.a,o.b,57,38,'#ddb2a3',.54);sheet('falsepage',x,y,91,63,.2+.45*t,fade,dir);}
      else sheet('falsepage',o.a,o.b-28,110,73,.22+.24*f,fade);
   }else if(o.r===flags.line){
      const h=o.b-o.y,center=(o.y+o.b)/2;
      vfxRangeOval(o.x,center,4,h/2,'#ddb2a3',.52);
      sheet('boundary',o.x,center,Math.max(41,h),25,Math.PI/2,.90*fade);
   }else if(o.r===flags.ruleD||o.r===flags.ruleF){
     const dash=o.r===flags.ruleD,pvp=!!G.pvp;
     const en=pvp?(dash?'NO DASH':'NO F'):(dash?'NO RUSH':'NO SPECIAL'),zh=pvp?(dash?'禁止冲刺':'禁止释放 F'):(dash?'禁止冲锋':'禁止特殊攻击');
     const x=clamp(o.x,88,W-88),y=Math.max(133,o.y-o.z-218);sheet('mark',x,y,134,38,0,.97);
     txt(LANG==='zh'?zh:en,x+4,y+4,16,900,'#46332d','center');
   }else if(o.r===flags.judgment){
     const t=clamp(o.t/16,0,1);
     if(o.t<=16)sheet('judgment',lerp(o.x,o.a,t),lerp(o.y,o.b,t)-53,145,91,.13*t,.84*fade,dir);
     else sheet('judgment',o.a,o.b-37,118,98,0,.83*fade,dir);
   }else if(o.r===flags.seal){
     sheet('boundary',o.x,o.y-o.z-8,57,14,-.05,.85*fade);
   }else if(o.r===flags.impact){
     sheet('impact',o.x,o.y-o.z-40,68,71,.13,fade,dir);
   }
 }
 if(active){
   load();
   const zh=['记下名字','撕下假页','划去退路','改写页码','最后一条规则'];
   const zd=['写下标记，命中后禁锢 0.55 秒。','放置假页，踩中的第一名敌人受伤并降低 15% 输出两秒。','在带标记目标身侧预警一条固定纸线，对手主动跨过才眩晕。','移动一张现存假页至短距离内的新位置，重新预警后引爆。','选附近敌人并公开规则 2.5 秒：默认或按上禁止冲刺，按下禁止 F。成功违反才触发一次审判。'];
   (globalThis.SMOG_DEBUT ||= []).push({roster:[{id,name:'Light Yagami',zh:'夜神月',roleIndex:2,arch:'control',hp:102,dmg:1,armor:1,col:'#caab80',title:'Keeper of Rules',field:'Fictional Strategist',el:'smog',bio:'An arena trickster whose fictional spellbook announces rules that opponents may choose to obey.',look:{body:'#30242c',trim:'#c1a280',legs:'#272537',hair:'#603824',skin:'#d3a48a'}}],install,zhPairs:[['Light Yagami','夜神月'],['Patient Setup','耐心布局'],['Recover four energy when a marked enemy triggers a page or crosses the paper line, once every seven seconds.','被标记敌人主动踩中假页或跨过纸线时回 4 能量，每 7 秒一次。'],...names.map((n,i)=>[n,zh[i]]),...desc.map((n,i)=>[n,zd[i]])]});
 }
 return {active,own,registerFx:()=>{hkKind('nw-light-paper',world,true);},canF,skip,weakK,input,violated,launch,freeze,after,enemy,body,title,ownsRoot};
})();
