/* Biden's city rail kit: shared collision geometry and separate art passes.
 * Everything rendered here is presentational; no clock, damage, or input mutation in draw methods. */
const BIDEN_ART=(()=>{
  const names=['ready','board','cone-pose','brace','lever','dispatch','train','wake','girder','ice','cone','jacket','switch','impact','terminal'];
  const images=Object.fromEntries(names.map(name=>{
    const im=new Image();im.decoding='async';im.src='fx/biden-'+name+'.webp';return[name,im];
  }));
  const basics={'local-jab':[.33,.97],'local-reset':[.52,1.044],'local-backhand':[.42,1.03]};
  let basicImages;
  function warmBasics(){return basicImages ||= Object.fromEntries(Object.keys(basics).map(k=>[k,sharedArt('fx/biden-'+k+'.webp')]));}
  function basicPose(g,p){
    const a=p.atk;if(p.state!=='atk'||!['L1','L2','L3','L4'].includes(a?.id))return false;
    const key=p.t<a.a0||p.t>a.a1+2?'local-reset':a.id==='L2'?'local-backhand':'local-jab';
    const im=warmBasics()[key];if(!im.naturalWidth)return false;
    const [pivot,scale]=basics[key],h=SPR_H*scale,w=im.naturalWidth*h/im.naturalHeight;
    g.drawImage(im,-w*pivot,-h,w,h);return true;
  }
  const F_R=60,F_Y=27,Q_X=70,Q_Y=46,U_X=120;
  const profile={beam:.70,ult:1.68};
  const sat=v=>Math.max(0,Math.min(1,v));
  const smooth=v=>{const t=sat(v);return t*t*(3-2*t);};
  function paint(g,key,x,y,w,h,alpha=1,face=1,rot=0,cover=false){
    const im=images[key];if(!im?.complete||!im.naturalWidth||alpha<=0)return false;
    const k=cover?Math.max(w/im.naturalWidth,h/im.naturalHeight):Math.min(w/im.naturalWidth,h/im.naturalHeight);
    const a=im.naturalWidth*k,b=im.naturalHeight*k;
    g.save();g.globalAlpha*=alpha;g.translate(x,y);g.scale(face,1);if(rot)g.rotate(rot);
    g.drawImage(im,-a/2,-b/2,a,b);g.restore();return true;
  }
  function body(g,key,x,y,h,face=1,shear=0,alpha=1){
    const im=images[key];
    if(!im?.complete||!im.naturalWidth)return false;
    const w=h*im.naturalWidth/im.naturalHeight;
    const pivots={ready:.49,board:.48,'cone-pose':.43,brace:.55,lever:.48,dispatch:.43};
    g.save();g.globalAlpha*=alpha;g.translate(x,y);g.scale(face,1);
    if(shear)g.transform(1,0,shear,1,0,0);
    g.drawImage(im,-w*pivots[key],-h,w,h);g.restore();return true;
  }
  function poseKey(p){
    if(p.state==='ult')return p.t<17?'ready':p.t<66?'dispatch':'ready';
    if(p.state!=='cast')return null;
    switch(p.cast){
      case 'bdtrain':return 'board';
      case 'bdcone':return p.t<5?'ready':p.t<16?'cone-pose':'ready';
      case 'bdagain':return p.t<3?'ready':p.t<14?'brace':'ready';
      case 'bdbridge':return p.t<3?'ready':p.t<18?'lever':'ready';
    }
    return null;
  }
  function pose(g,p){
    const k=poseKey(p);if(!k)return false;
    const t=p.t||0,wobble=k==='board'?Math.sin(t*.28)*1.9:Math.sin(t*.36)*.8;
    return body(g,k,0,2+wobble,SPR_H*(k==='lever'?.87:k==='brace'?.97:1),1,k==='board'?.15:0);
  }
  function oval(g,x,y,rx,ry){
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  }
  function bridgeArea(o,versus=!!G.pvp){return {x:o.x,y:o.y,rx:F_R+(versus?PT.w*.4:0),ry:F_Y};}
  function bridgeGround(g,o,alpha=1,active=false){
    const {x,y,rx,ry}=bridgeArea(o);
    g.save();oval(g,x,y,rx,ry);g.clip();
    // Repeat actual painted steel on the footstep ellipse, not the tall falling projection.
    g.globalAlpha*=alpha;
    const lum=g.createLinearGradient(x-rx,y-ry,x+rx,y+ry);
    lum.addColorStop(0,'#c95731');lum.addColorStop(.54,active?'#f8be64':'#bb763b');lum.addColorStop(1,'#6f3d2e');
    g.globalAlpha*=active?.96:.79;g.fillStyle=lum;g.fillRect(x-rx,y-ry,2*rx,2*ry);
    paint(g,'girder',x,y,2*rx,2*ry,.78,1,0,true);
    if(active)paint(g,'impact',x,y,rx*2.36,ry*2.35,.82,1,0,true);
    g.restore();
    vfxRangeOval(x,y,rx,ry,active?'#fff0aa':'#ffca76',alpha*(active?.75:.67));
  }
  function railBounds(g,o,ult){
    const [near,far,top,bottom]=ult?[o.x-U_X,o.x+U_X,GT,GB]:[o.x-Q_X,o.x+Q_X,o.y-Q_Y,o.y+Q_Y];
    if(far<0||near>W)return;
    const a=sat(o.t/4),d=o.a||1,w=far-near,h=bottom-top;
    if(a<=0)return;
    g.save();g.beginPath();g.rect(near,top,w,h);g.clip();
    // Leave the precise hit perimeter to the guide; the moving wake fades
    // inside it instead of showing a cut-out block of scenery.
    const lead=o.x+d*w*.5,tail=o.x-d*w*.5;
    const ramp=g.createLinearGradient(tail,top,lead,top);
    ramp.addColorStop(0,'transparent');
    ramp.addColorStop(.06,ult?'rgba(92,207,221,.24)':'rgba(87,165,209,.16)');
    ramp.addColorStop(.47,ult?'rgba(65,112,156,.18)':'rgba(71,108,146,.12)');
    ramp.addColorStop(.94,ult?'rgba(255,186,94,.25)':'rgba(232,193,115,.16)');
    ramp.addColorStop(1,'transparent');
    g.globalAlpha*=a;g.fillStyle=ramp;g.fillRect(near,top,w,h);
    const lanes=ult?3:2;
    for(let j=0;j<lanes;j++){
      const travel=Math.sin(o.t*.42+j*1.71);
      paint(g,'wake',o.x+d*(j%2?11:-5)+d*travel*5,top+(j+.52)*h/lanes,w*.78,h/lanes*.92,j%2?.39:.33,d);
    }
    g.restore();
    vfxRangeRect(near,far,top,bottom,ult?'#ffe2a5':'#9ae5f7',a*(ult?.86:.59));
  }
  function train(g,o,ult){
    const a=sat((o.t+1)/4),d=o.a||1,y=ult?o.y-12:o.y+4;
    if(o.x+153<0||o.x-153>W)return;
    paint(g,'train',o.x+(ult?0:-d*17),y,ult?232:143,ult?70:44,a,d);
  }
  function cone(g,o){
    const rot=(o.t*.23)*(o.a>=o.b?1:-1);
    paint(g,'cone',o.x,o.y-o.z,55,51,artFade(o,2,3),o.a>=o.b?1:-1,rot);
  }
  function ice(g,o){
    const rx=o.r,ry=rx/2.2,a=artFade(o,5,12);
    g.save();oval(g,o.x,o.y,rx,ry);g.clip();
    g.fillStyle='rgba(127,226,219,'+(.39*a)+')';g.fillRect(o.x-rx,o.y-ry,2*rx,2*ry);
    paint(g,'ice',o.x,o.y,2*rx,2*ry,a,1,0,true);g.restore();
    vfxRangeOval(o.x,o.y,rx,ry,'#dafff2',a*.59);
  }
  function girder(g,o){
    if(o.t>=o.life)return;
    const a=sat((o.t+2)/5),f=o.t/o.life,t=f*f,y=o.y-11-(1-t)*158;
    paint(g,'girder',o.x,y,110,45,a,1,(1-t)*.34*(o.a||1));
  }
  function braceActive(p){return (G.hk||[]).some(o=>o.kind==='bd-art'&&o.r===3&&o.by===p&&!o.dead);}
  function immune(g,p,pulse){
    if(p.state==='cast'&&p.cast==='bdtrain'){
      paint(g,'wake',p.x-(p.face||1)*37,p.y-p.z-11,89,23,.31+pulse*.17,p.face);
      return true;
    }
    if(p.state==='ult'){
      paint(g,'switch',p.x+(p.face||1)*36,p.y-p.z-21,39,46,.74+pulse*.15,p.face);
      return true;
    }
    return false;
  }
  function paintEvent(g,o,above){
    const a=artFade(o,2,o.r===3?12:9),dir=o.a||1;
    if(o.r===4){
      if(!above)return bridgeGround(g,o,a*.85,true);
      return paint(g,'impact',o.x,o.y-16-15*o.t/o.life,155,74,a,dir);
    }
    if(!above)return;
    if(o.r===3){
      const p=o.by;if(!p||p.hp<=0)return;
      paint(g,'jacket',p.x,p.y-p.z-73,86,68,a*.86,p.face);
      if(o.t%15<5)paint(g,'wake',p.x,p.y-p.z-51,108,25,.20*(1-o.t%15/5),p.face);
      return;
    }
    if(o.r===2){
      paint(g,'ice',o.x,o.y-6,96,36,a,.99,0);
      for(let i=0;i<3;i++)paint(g,'ice',o.x+(i-1)*20,o.y-o.z-6-o.t*(.25+.18*i),30,14,a*.83,dir,i*.22);
      return;
    }
    if(o.r===7){
      const p=o.by;if(p)paint(g,'wake',p.x,p.y-p.z-75+(o.t/28)*29,114,58,a*.85,p.face,Math.PI*.5);
      return;
    }
    paint(g,'impact',o.x+dir*o.t*.9,o.y-o.z-38,o.r===5?147:99,o.r===5?75:49,a,dir);
  }
  function localF(p,cue,g=ctx){
    const t=cue.progress,d=p.face||1;
    const fade=Math.sin(Math.PI*t)*.9;
    // The two previews are the same first legal sleeper socket centers as the real cast.
    // Only the local 208 px area is painted; later sockets light up in battle at release.
    for(let i=0;i<2;i++){
      const x=p.x+d*(80+i*70);
      if(x<20||x>W-20)break;
      bridgeGround(g,{x,y:p.y},fade*(i?.52:.8));
      const q=sat((t-.14-i*.12)/.65);
      paint(g,'girder',x,p.y-15-(1-smooth(q))*66,88,32,fade*(i?.5:.95),1,(1-q)*.19*d);
    }
    paint(g,'switch',p.x+d*33,p.y-p.z-22,51,55,fade,d);
  }
  function cinema(p,cue,g=ctx){
    if(cue.slot==='beam'){localF(p,cue,g);return;}
    const t=cue.progress,fade=Math.min(smooth(t/.13),smooth((1-t)/.19)),red=cue.reducedMotion;
    // An authored dispatch station cut, not a dark filter over the arena.
    g.save();g.globalAlpha*=fade;g.fillStyle='#132032';g.fillRect(0,0,W,H);
    paint(g,'terminal',W/2,H/2,W,H,1,1,0,true);
    const sel=smooth((t-.18)/.36),whistle=smooth((t-.51)/.20),start=smooth((t-.58)/.42);
    body(g,sel<.45?'ready':'dispatch',284+12*sel,482,310,1,red?0:.025*sel,.98);
    paint(g,'switch',403,399,135,136,1,1,red?0:-.13*(1-sel));
    paint(g,'train',854-255*start,314+18*start,160+344*start,76+82*start,whistle, -1);
    paint(g,'wake',846-130*start,340,202+212*start,97,.7*whistle,-1,0,true);
    const band=g.createLinearGradient(0,418,0,H);band.addColorStop(0,'rgba(16,29,45,0)');band.addColorStop(1,'rgba(15,25,38,.83)');
    g.fillStyle=band;g.fillRect(0,418,W,H-418);g.restore();
  }
  cinema.sound=cue=>{
    if(typeof AC==='undefined'||!AC||AC.state!=='running'||!master||!SET.vol)return;
    if(cue.slot==='beam'){tone('triangle',920,740,.075,.13);noise(.15,.14,555,1.3,'bandpass',.19,.12,920);}
    else{
      arp([293,440,554],.115,.35,.16,'triangle',.10,.33);
      tone('sine',87,186,.53,.25,.43,.50);noise(.33,.19,565,.8,'bandpass',.56,.26,1950);
    }
  };
  const fxSounds={
    'bd-staff-light':()=>{tone('triangle',520,220,.11,.135);noise(.059,.15,2180,1,'bandpass',0,.06,990);},
    'bd-staff-heavy':()=>{tone('triangle',277,89,.14,.235);noise(.13,.22,1730,1.4,'bandpass',0,.11,630);},
    'bd-doors':()=>{tone('triangle',390,297,.16,.19);noise(.19,.18,880,1.3,'bandpass',.035,.15,510);},
    'bd-clack':()=>{tone('triangle',198,79,.105,.21);noise(.085,.20,1230,1.4,'bandpass',0,.1,660);},
    'bd-toss':()=>{tone('sine',655,944,.13,.13);noise(.078,.12,4900,1.2,'bandpass',.026,.09,2290);},
    'bd-frost':()=>{arp([1130,940,765],.037,.09,.11,'triangle');noise(.19,.14,2940,1.9,'bandpass',0,.07,5250);},
    'bd-cover':()=>{tone('triangle',222,385,.21,.18);tone('sine',440,660,.20,.11,.04,.31);},
    'bd-bolt':()=>{noise(.085,.26,1400,1.9,'bandpass',0,.08,600);tone('triangle',289,123,.13,.2,.014,.07);},
    'bd-rail0':()=>{tone('sine',113,161,.45,.23);noise(.21,.22,700,.8,'bandpass',.18,.21,1300);},
    'bd-rail1':()=>{tone('triangle',250,158,.24,.19);noise(.27,.15,1160,1.3,'bandpass',.08,.27,530);}
  };
  return {images,basicPose,warmBasics,pose,poseKey,Q_X,Q_Y,U_X,F_R,F_Y,bridgeArea,bridgeGround,railBounds,train,cone,ice,girder,braceActive,immune,paintEvent,profile,localF,cinema,fxSounds};
})();
