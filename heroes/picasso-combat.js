/* Painted Picasso effects. Only authoritative hit/status state selects palette modes and target art. */
const PICASSO_BATTLE=(()=>{
  'use strict';
  const art={};
  for(const key of ['arm','tiles','dry','smear','planes','gris','portrait','frame']){
    const im=new Image();im.decoding='async';im.src='fx/picasso-'+key+'.webp';art[key]=im;
  }
  const basics=[];
  const basicRows=[['light-wind',.36,1],['light-hit',.33,1],['heavy-wind',.51,1.13],['heavy-hit',.40,.99]];
  function prewarmBasic(){
    if(basics.length)return;
    for(const [key,pivot,height] of basicRows){
      const im=new Image();im.decoding='async';im.src='spr/picasso-'+key+'.webp';basics.push({im,pivot,height});
    }
  }
  function basicFrame(p,ghost){
    if(ghost||p.cls!=='picasso'||p.state!=='atk'||!['L1','L2','L3','H','HC'].includes(p.atk?.id)||p.t>p.atk.a1+4)return null;
    prewarmBasic();
    const row=basics[(['H','HC'].includes(p.atk.id)?2:0)+(p.t>=p.atk.a0?1:0)];
    return row.im.naturalWidth?row:null;
  }
  const steel='#efead8', cyan='#78b7dc', vermilion='#e96258', ochre='#f0be6d', black='#282a39';
  const unit=(u,a=0,b=1)=>clamp((u-a)/(b-a),0,1);
  const sign=(x,fallback=1)=>Math.sign(x)||fallback;
  const fade=(o,i=4,j=14)=>artFade(o,i,j);
  const active=p=>((NET.role==='guest'?p.netStatus:statusFxMask(p))>>PAL_SHIFT)&7;
  function fit(g,key,x,y,w,h,a=1,angle=0,dir=1){
    const im=art[key];if(!im?.naturalWidth||a<=0)return false;
    const k=Math.min(w/im.naturalWidth,h/im.naturalHeight), aw=im.naturalWidth*k, ah=im.naturalHeight*k;
    g.save();g.globalAlpha*=a;g.translate(x,y);if(angle)g.rotate(angle);if(dir<0)g.scale(-1,1);
    g.drawImage(im,-aw/2,-ah/2,aw,ah);g.restore();return true;
  }
  function line(g,color,w,...verts){
    if(w<=0)return;
    g.beginPath();g.moveTo(...verts[0]);for(let i=1;i<verts.length;i++)g.lineTo(...verts[i]);
    g.lineWidth=w;g.strokeStyle=color;g.stroke();
  }
  function plane(g,x,y,s,d,shade,a=1){
    if(a<=0||s<=0)return;
    g.save();
    if(shade===black)g.filter='brightness(.48) saturate(.63)';
    else if(shade===steel)g.filter='brightness(1.28) saturate(.35)';
    else if(shade===cyan||shade==='#76abd5')g.filter='hue-rotate(159deg) saturate(.7)';
    fit(g,'planes',x,y,s*1.22,s*1.13,a,.31*d,d);
    g.restore();
  }
  function trail(o){
    const d=sign(o.b),a=fade(o,5,23),r=o.r||76,x=o.x,y=o.y,travel=Math.max(r-10,0);
    if(!a)return;
    ctx.save();ctx.beginPath();ctx.rect(x-r,y-26,r*2,52);ctx.clip();
    const base=o.t<12?.95-.039*o.t:.44;
    const breadth=r*2;
    // Repeat texture without resizing it out of aspect or shortening the contact strip.
    const stamps=Math.max(1,Math.ceil(breadth/123)), cell=breadth/stamps;
    for(let i=0;i<stamps;i++)fit(ctx,'smear',x-r+(i+.5)*cell,y+(i%2?2:-1),cell*1.20,52,a*base,0,d);
    line(ctx,'rgba(18,30,51,.43)',1.35,[x-r,y-25],[x+r,y-25]);
    line(ctx,'rgba(239,184,195,.47)',1.25,[x-r,y+25],[x+r,y+25]);
    if(o.t<=10){
      const last=x+d*travel,drip=unit(o.t,1,10);
      for(let j=0;j<5;j++){
        const dx=d*(19+j*9)*drip, h=12+j*3;
        plane(ctx,last-dx,y-((j%2?1:-1)*h)+4,4+j%3*3,d,j%2?'#76abd5':'#cf7f8d',a*(1-drip)*.85);
      }
    }
    if(o.a>=3&&o.t%20<6)fit(ctx,'smear',x+d*r*.16,y-5,r*1.54,31,a*.44,0,d);
    ctx.restore();
  }
  function cube(o){
    const d=sign(o.a),a=fade(o,3,7),t=o.t;
    const turn=Math.sin(t*.26)*.34;
    fit(ctx,'planes',o.x-d*16,o.y-o.z+3,44,44,a*.32,-turn,d);
    fit(ctx,'planes',o.x,o.y-o.z,59,57,a,turn,d);
    if(o.b>=3){plane(ctx,o.x-d*25,o.y-o.z+7,9,d,cyan,a*.78);plane(ctx,o.x-d*31,o.y-o.z+6,5,d,steel,a*.70);}
  }
  function marks(o){
    const e=o.tg;
    if(e&&!live(e))return;
    const x=e?.x??o.x,y=(e?.y??o.y)-(e?.z??o.z),d=e?.face??1,h=e?.isP?119:e?fh(e):90;
    const a=fade(o,o.b===0?4:1,10);
    if(o.b===1){ // Q: actual wet trail pin
      fit(ctx,'smear',x,y-3,56,20,a*.89,.08,d);
      plane(ctx,x-d*18,y-6,12,d,'#b57d9f',a);
    }else if(o.b===2){ // R blue: actual first ceramic clasp (not a second hit)
      const close=unit(o.t,0,4), dx=18-7*close;
      fit(ctx,'tiles',x-dx,y-8,27,16,a,.34*close,d);
      fit(ctx,'tiles',x+dx,y-4,27,17,a,-.31*close,-d);
      plane(ctx,x-9,y-8,12,1,cyan,a);plane(ctx,x+9,y-5,13,-1,steel,a*.85);
    }else if(o.b===3){ // F: only actual final damage, no repeated scene-wide flares
      const sweep=unit(o.t,0,13);
      fit(ctx,'gris',x,y-h*.41,98+sweep*15,88,a*.86,.25*sweep,d);
      for(let i=0;i<6;i++)plane(ctx,x+(i-2.5)*15*sweep,y-h*.39-i*9*sweep,9+i%3*3,d,i%2?black:steel,a*.72);
    }else if(o.b===4){ // U: actual periodic contact
      const k=unit(o.t,0,9);
      fit(ctx,'portrait',x+d*13*k,y-h*.51,51,50,a*.84,-.35+k*.31,d);
      line(ctx,ochre,2.3*a,[x-d*14,y-h*.29],[x+d*5,y-h*.49],[x+d*27,y-h*.60]);
    }else{
      const drift=3*Math.sin(o.t*.08);
      fit(ctx,'planes',x+d*31,y-h*.43+drift,38,42,a*.89,-.12,d);
      // Secondary shards indicate the actual stronger level, not palette mode.
      plane(ctx,x+d*19,y-h*.26,6,d,steel,a*.82);
      if(o.a>=2)plane(ctx,x+d*27,y-h*.23,6,-d,cyan,a*.78);
    }
  }
  function ceramics(o){
    const p=o.by;if(!p||p.hp<=0||!(active(p)&2))return;
    const x=p.x,y=p.y,a=fade(o,7,17);
    if(!a)return;
    ctx.save();ctx.beginPath();ctx.rect(x-160,y-60,320,120);ctx.clip();
    ctx.fillStyle='rgba(28,76,125,'+(.10*a)+')';ctx.fillRect(x-160,y-60,320,120);
    const rise=unit(o.t,0,9);
    fit(ctx,'tiles',x,y-23,320*rise,60,a*.49,0,1);
    fit(ctx,'tiles',x,y+21,320*rise,62,a*.67,0,-1);
    // Low footprint outlines match exact contact bounds; no fake radial shield.
    ctx.setLineDash([15,9]);
    line(ctx,'rgba(139,197,232,'+(.71*a)+')',1.45,[x-160,y-60],[x+160,y-60],[x+160,y+60],[x-160,y+60],[x-160,y-60]);
    ctx.restore();
  }
  function palette(p,m,x,y,h,w,t){
    const d=p.face||1,v=p.vx||0,tick=.5+.5*Math.sin(t);
    if(m&1){
      const returnCue=G.hk.find(o=>o.kind==='palette-return'&&o.by===p&&o.t<11);
      const dir=returnCue?sign(returnCue.a,d):d, spring=returnCue?1-returnCue.t/11:0;
      fit(ctx,'arm',x+dir*(27+spring*6),y-h*.52,68+spring*5,73,.95,.16*dir-.24*spring*dir,dir);
      if(spring){plane(ctx,x+dir*49,y-h*.61,10,dir,steel,spring*.85);}
    }
    if(m&2){
      // Status remains distinguishable when sparks or a nearby roof occlude the tile belt.
      fit(ctx,'tiles',x-d*12,y-h*.17,38,19,.83,.05,d);
    }
    if(m&4){
      const moving=Math.abs(v)>.38, dir=moving?sign(v,d):d;
      // No torso shield in yellow. Feet show the ready bristle; velocity produces trails.
      fit(ctx,'dry',x-dir*(moving?44:17),y-8,moving?104+13*tick:42,moving?41:20,moving?.93:.74,.07*dir,dir);
      if(moving)fit(ctx,'dry',x-dir*(93+tick*9),y-13,80,25,.42+.14*tick,.09*dir,dir);
    }
  }
  function returnInk(o){
    if(o.px===undefined)return;
    const a=fade(o,1,11),f=unit(o.t,0,10),d=sign(o.a);
    const x=lerp(o.px,o.x,f),y=lerp(o.py,o.y-o.z-46,f);
    fit(ctx,'arm',x,y,38+17*a,29+9*a,a,.34+f*.39,d);
    line(ctx,vermilion,Math.max(1,4*a),[x-d*(22+11*f),y-4],[x-d*12,y+5],[x,y]);
    if(o.r&&f>.64)plane(ctx,o.x,o.y-o.z-51,14,d,steel,a);
  }
  function graphite(o){
    const a=fade(o,8,10);
    for(const e of o.tgs||[])if(live(e)){
      const x=e.x,y=e.y-e.z,h=e.isP?117:fh(e),close=unit(o.t,2,29);
      const w=85+10*close;
      ctx.save();ctx.globalAlpha*=a;
      const grey=ctx.createLinearGradient(x-w/2,y-h,x+w/2,y);
      grey.addColorStop(0,'rgba(231,226,208,.09)');grey.addColorStop(1,'rgba(38,37,48,.33)');
      ctx.fillStyle=grey;ctx.beginPath();ctx.moveTo(x-w*.54,y-5);ctx.lineTo(x-w*.34,y-h*.81);ctx.lineTo(x+w*.51,y-h*.68);ctx.lineTo(x+w*.37,y+2);ctx.closePath();ctx.fill();
      fit(ctx,'gris',x,y-h*.47,w,68,.47+close*.26,-.13,1);
      line(ctx,'rgba(36,37,44,.78)',1.6,[x-w*.52,y-3],[x-w*.38,y-h*.34],[x-w*.19,y-h*.70]);
      ctx.restore();
    }
  }
  function gallery(o){
    const a=fade(o,14,26);
    for(const e of o.tgs||[])if(live(e)){
      const x=e.x,y=e.y-e.z,h=e.isP?120:fh(e),t=o.t;
      const join=unit(t,0,23), w=99+12*(1-join);
      fit(ctx,'frame',x,y-h*.47,w,105,a*.76,.048*Math.sin(t*.043));
      fit(ctx,'portrait',x+34+5*Math.sin(t*.091),y-h*.47,53,70,a*.54,-.13+.11*join);
      plane(ctx,x-43,y-h*.28,9,-1,cyan,a*.78);
    }
  }
  function actor(p){
    const c=p.cast,t=p.t||0;
    if(p.state==='ult'||c==='pcguernica'||c==='pccubism'||c==='pcpalette'){
      // Original painted base body, with the kit silhouette/prop carried independently.
      const im=SPRK.picasso?.[t<6?1:2];
      if(!im?.naturalWidth)return false;
      const h=122,w=im.naturalWidth*h/im.naturalHeight;
      ctx.drawImage(im,-w*.48,-h,w,h);
      if(c==='pccubism'&&t<=7)fit(ctx,'planes',27,-68,31+t*2,32,.57+t*.035,t*.15,1);
      if(c==='pcpalette'&&t<4)plane(ctx,27,-70,10+t*2,1,steel,.25+t*.08);
      if(c==='pcguernica'&&t<10)fit(ctx,'gris',35,-76,57,60,.28+t*.055,-.18,1);
      if(p.state==='ult'&&t<46){
        fit(ctx,'frame',9,-54,90,119,unit(t,0,13)*(1-unit(t,31,46))*.49,-.085,1);
        fit(ctx,'portrait',32,-65,52,65,unit(t,12,31)*(1-unit(t,37,46))*.68,.12,1);
      }
      return true;
    }
    if(c==='pcsmear'&&t<=7){
      const im=SPR.picasso;
      if(!im?.naturalWidth)return false;
      const f=unit(t,1,7),h=lerp(54,122,f),w=im.naturalWidth*122/im.naturalHeight;
      ctx.save();ctx.globalAlpha*=lerp(.54,1,f);ctx.drawImage(im,-w*.5,-h,w,h);ctx.restore();
      fit(ctx,'smear',-18,-18,103,41,.91*(1-f),-.11);
      return true;
    }
    return false;
  }
  return {basicFrame,prewarmBasic,ready:()=>Object.values(art).every(im=>im.naturalWidth),fit,trail,cube,marks,ceramics,palette,returnInk,graphite,gallery,actor};
})();

HERO_ACT_POSE.picasso=PICASSO_BATTLE.actor;
HERO_SFX['picasso-wet']=()=>noise(.15,.085,960,1.6,'bandpass',0,.21,264);
HERO_SFX['picasso-fold']=()=>{tone('triangle',816,314,.094,.105,0,.29);noise(.12,.066,1830,1.7,'bandpass',.033,.17,900);};
HERO_SFX['picasso-red']=()=>{noise(.093,.077,927,1.7,'bandpass',0,.15,240);tone('triangle',397,159,.09,.07,.02,.13);};
HERO_SFX['picasso-blue']=()=>{tone('sine',948,678,.10,.100,0,.25);tone('triangle',1360,889,.09,.046,.026,.21);};
HERO_SFX['picasso-yellow']=()=>noise(.122,.088,3810,1.44,'bandpass',0,.15,730);
HERO_SFX['picasso-paper']=()=>noise(.12,.12,1520,2.1,'bandpass',0,.18,417);
HERO_SFX['picasso-canvas']=()=>arp([345,486,669],.033,.115,.055,'triangle',0,.38);

HERO_SFX['pc-brush-flick']=()=>{noise(.058,.14,2310,1.2,'bandpass');tone('triangle',394,312,.047,.085);};
HERO_SFX['pc-brush-sweep']=()=>{noise(.132,.22,1080,1.6,'bandpass');tone('triangle',293,119,.115,.13);};
HERO_SFX['pc-brush-hit']=()=>{tone('sine',408,150,.072,.22);noise(.049,.19,1570,1.35,'bandpass');};
HERO_SFX['pc-brush-heavy']=()=>{tone('triangle',179,79,.12,.26);noise(.095,.33,1020,1.2,'bandpass');};
HERO_SFX['pc-brush-guard']=()=>{tone('triangle',818,487,.073,.18);noise(.058,.18,3550,1.27,'highpass');};
HERO_SFX['pc-brush-shield']=()=>{tone('sine',750,482,.088,.16);tone('triangle',385,292,.09,.07,.015);};