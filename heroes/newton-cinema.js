/* Newton only: staged 960×540 presentation, independent of the match clock and hit logic. */
(function(){
  'use strict';
  const W=960,H=540,PI=Math.PI;
  const cap=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const mix=(a,b,u)=>a+(b-a)*u;
  const windowAt=(u,a,b)=>cap((u-a)/(b-a));
  const ease=t=>t*t*(3-2*t);
  const ramp=(u,a,b)=>ease(windowAt(u,a,b));
  const entropy=(i,s=0)=>{const n=Math.sin(12.9898*(i+1)+s*37.719)*43758.5453;return n-Math.floor(n);};
  const TAU=PI*2;
  const profile=Object.freeze({beam:.82,ult:1.68});
  function grad(g,x,y,xx,yy,rows){
    const c=g.createLinearGradient(x,y,xx,yy);for(const [t,color] of rows)c.addColorStop(t,color);return c;
  }
  function light(g,x,y,r,rows){
    const c=g.createRadialGradient(x,y,0,x,y,r);for(const [t,color] of rows)c.addColorStop(t,color);return c;
  }
  function line(g,xy,c,w=1){
    g.beginPath();g.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
    g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  function dot(g,x,y,r,c){
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
  }
  const sprites={};
  for(const name of ['bob','orchard','fruit','pose-plant','pose-pull']){
    const im=new Image();im.decoding='async';im.src='fx/newton-'+name+'.webp';sprites[name]=im;
  }
  function art(g,key,x,y,w,h,a=1,r=0,face=1){
    const im=sprites[key];if(!im?.complete||!im.naturalWidth||!w||!h||a<=0)return false;
    const scale=Math.min(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*scale,ih=im.naturalHeight*scale;
    g.save();g.globalAlpha*=cap(a);g.translate(x,y);g.rotate(r);g.scale(face,1);
    g.drawImage(im,-iw/2,-ih/2,iw,ih);g.restore();return true;
  }
  function frame(g,u){
    const rim=grad(g,0,0,0,H,[[0,'#0a0806'],[.17,'#0a080600'],[.76,'#0a080600'],[1,'#110a08']]);
    g.fillStyle=rim;g.fillRect(0,0,W,H);
    const band=8+14*ramp(u,0,.15);
    g.fillStyle='#08080c';g.fillRect(0,0,W,band);g.fillRect(0,H-band,W,band);
  }
  function caption(g,title,sub,x,y,a,col){
    if(a<.01)return;g.save();g.globalAlpha*=a;g.textAlign='left';
    g.fillStyle=col;g.font='600 32px Georgia,"Microsoft YaHei",serif';g.fillText(title,x,y);
    g.font='600 11px ui-monospace,monospace';g.globalAlpha*=.66;g.fillText(sub,x+1,y+29);
    line(g,[x,y+40,x+82,y+40],col);g.restore();
  }
  function locale(){
    if(typeof LANG!=='undefined')return /^(zh|cn)/i.test(String(LANG));
    return document.documentElement.lang.toLowerCase().startsWith('zh');
  }
  function apparatus(g,u,face,reduced){
    const opening=ramp(u,0,.22),latch=ramp(u,.13,.45),release=windowAt(u,.48,.9);
    const tx=500+33*opening,ty=120+22*opening;
    // Workshop: deep violet on the table side, directional honey light on metal only.
    g.fillStyle=grad(g,40,0,900,540,[[0,'#1a141f'],[.47,'#342123'],[.69,'#38261b'],[1,'#0e1016']]);g.fillRect(0,0,W,H);
    g.fillStyle=light(g,575,254,360,[[0,'#fac96565'],[.43,'#f2a84b24'],[1,'#a7501100']]);g.fillRect(0,0,W,H);
    g.save();g.translate(W/2,0);g.scale(face,1);g.translate(-W/2,0);
    const push=reduced?0:.32*ramp(u,.44,.67)*(1-ramp(u,.78,1));
    const impact=reduced?0:Math.sin(96*release)*6*(1-ramp(release,.08,.48))*ramp(release,0,.15);
    g.translate(548,292+impact);g.scale(1+push,1+push);g.translate(-548,-292);
    for(let i=0;i<7;i++){
      const yy=71+i*54;line(g,[0,yy,W,yy],'#dfac591d');
      for(let j=0;j<17;j++){const x=j*59;line(g,[x,yy,x,yy+(j%3===0?9:4)],'#efbc6820');}
    }
    // Profiles scratched on the rear chalkboard, physically part of the workshop.
    g.save();g.translate(744,175);g.globalAlpha*=.55+.40*ramp(u,.19,.38);
    line(g,[0,0,109,0,109,158,0,158,0,0],'#c2a17844',1);
    for(let i=0;i<=5;i++) line(g,[18,21+i*22,94,21+i*22],'#c2a17828',1);
    line(g,[22,27,22,136,94,136],'#c2a17861',1);
    const path=[];
    for(let i=0;i<29;i++) path.push(22+i*2.45,83+25*Math.cos(i*.22)*Math.pow(1-i/35,.55));
    line(g,path,'#eacf98a0',1.4);
    const i=(release>0?Math.ceil(release*27):Math.ceil(latch*7))*2;
    if(i<path.length) dot(g,path[i],path[i+1],2.9,'#ffd28e');
    g.restore();
    const bench=grad(g,0,403,0,510,[[0,'#130f17'],[.12,'#58412c'],[.36,'#3d3024'],[1,'#120f18']]);
    g.fillStyle=bench;g.beginPath();g.moveTo(0,438);g.lineTo(119,401);g.lineTo(952,412);g.lineTo(960,540);g.lineTo(0,540);g.fill();
    for(let i=0;i<8;i++)line(g,[0,440+i*11,170,416+i*10,940,425+i*9],'#a8784d29');
    for(let i=0;i<3;i++){
      const x=342+41*i,w=5+10*(1-i/3),bottom=435-i*7;
      g.fillStyle=grad(g,x,0,x+w,0,[[0,'#3e1e15'],[.4,'#a67346'],[1,'#432b27']]);
      g.fillRect(x,155+i*9,w,bottom-155-i*9);
    }
    const yoke=grad(g,0,111,0,157,[[0,'#ddae66'],[.18,'#f3d89d'],[.42,'#9a5928'],[.7,'#593021'],[1,'#a97038']]);
    g.fillStyle=yoke;g.fillRect(343,ty-28,359,32);
    line(g,[339,ty-29,707,ty-29],'#fff1bb83',2);
    for(const x of [364,399,434,472,616,650,684])dot(g,x,ty-12,3,x%2?'#4c281d':'#f1d299');
    // The fulcrum and sliding scale are cutaway hardware, not a generic cast halo.
    g.save();g.translate(tx,ty+5);
    dot(g,0,0,25,'#321c17');dot(g,0,-2,22,'#996633');dot(g,0,-2,16,'#d3a05f');dot(g,0,-2,7,'#5a3525');
    for(let i=0;i<=20;i++){
      const a=mix(-.92,.92,i/20),x=225*Math.sin(a),y=225*Math.cos(a);
      const n=i%5?7:16;line(g,[x,y,x+n*Math.sin(a),y+n*Math.cos(a)],i%5?'#f5bc7967':'#f6da9cc2',i%5?1:2);
    }
    const drift=reduced?0:Math.sin(release*PI*3.4)*.11;
    const theta=release>0?-.63*Math.cos(release*PI*1.53)*Math.pow(1-release,1.32)+drift:-.15-.58*latch;
    const bx=197*Math.sin(theta),by=197*Math.cos(theta);
    if(release>0&&!reduced){
      for(let i=0;i<4;i++){
        const dd=Math.max(0,release-(i+1)*.052),p=-.63*Math.cos(dd*PI*1.53)*Math.pow(1-dd,1.32);
        line(g,[0,0,197*Math.sin(p),197*Math.cos(p)],'#fbb56a2c',1.1);
      }
    }
    line(g,[2,1,bx+2,by],'#110c14c0',7);line(g,[0,0,bx,by],grad(g,0,0,bx,by,[[0,'#775336'],[.7,'#dbb574'],[1,'#fff1b5']]),3);
    art(g,'bob',bx,by+12,105,114,1,-theta*.73);
    const sweep=ramp(release,.04,.19)*(1-ramp(release,.25,.47));
    if(sweep>0&&!reduced){
      g.save();g.globalAlpha*=sweep;
      for(let i=0;i<6;i++){
        const x=bx-110+i*19,y=by-23+i*7;line(g,[x,y,x+12+i*2,y+4],'#e9b66993',.85+i*.17);
      }
      g.restore();
    }
    // Latch teeth retract independently so the viewer actually sees what releases.
    const latchX=-143-44*ramp(u,.43,.54),latchY=163;
    g.fillStyle='#7b4c32';for(let i=0;i<5;i++)g.fillRect(latchX-i*11,latchY+i*5,8,6);
    g.restore();
    const poseX=mix(173,233,latch)-19*release,poseY=354-middleBreath(u,reduced);
    art(g,'pose-pull',poseX,poseY,286,354,.86,-.05+release*.051);
    if(!reduced)for(let i=0;i<26;i++){
      const x=101+764*entropy(i,1),y=82+348*entropy(i,2)-21*u*(.6+entropy(i,3));
      dot(g,x,y,1+1.5*entropy(i,4),'#f8c680'+(i%3?'63':'9f'));
    }
    g.restore();frame(g,u);
    const zh=locale();caption(g,zh?'万有引力':'UNIVERSAL GRAVITATION',zh?'F  /  摆锤释放':'F  /  PENDULUM RELEASE',52,97,ramp(u,.09,.18)*(1-ramp(u,.79,.95)),'#ffe7b1');
  }
  function middleBreath(u,reduced){return reduced?0:Math.sin(u*PI)*12;}
  function leaf(g,x,y,sz,angle,a,shade){
    g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha*=a;
    g.fillStyle=shade;
    g.beginPath();g.moveTo(-sz*.52,0);g.quadraticCurveTo(-sz*.13,-sz*.58,sz*.85,-sz*.17);
    g.quadraticCurveTo(sz*.53,sz*.48,-sz*.52,0);g.fill();
    if(sz>11)line(g,[-sz*.37,.5,sz*.53,-1.8],'#fae7a845',.8);
    g.restore();
  }
  function branch(g,x,y,w,len,flip,alpha){
    g.save();g.translate(x,y);g.scale(flip,1);g.globalAlpha*=alpha;
    g.fillStyle=grad(g,0,-len,0,0,[[0,'#26371e'],[.44,'#444120'],[1,'#251d17']]);
    g.beginPath();g.moveTo(-w*.12,37);g.bezierCurveTo(-w*.21,-len*.54,w*.58,-len*.57,w*.92,-len*.98);
    g.bezierCurveTo(w*.69,-len*.34,w*.04,-len*.37,w*.1,31);g.closePath();g.fill();
    line(g,[0,-10,w*.18,-len*.44,w*.47,-len*.59,w*.67,-len*.75],'#a88c4755',2);
    for(let i=0;i<18;i++){
      const d=entropy(i,2);leaf(g,w*(.13+entropy(i,4)*.87),-len*(.53+entropy(i,3)*.6),15+35*d,entropy(i,9)*PI,1,['#536d3b','#688648','#a2aa52','#32543a'][i%4]);
    }
    g.restore();
  }
  function grove(g,u,face,reduced){
    const sprout=ramp(u,.03,.26),scout=ramp(u,.19,.58),letGo=ramp(u,.57,.71),drop=windowAt(u,.64,.96);
    const lift=(reduced?180:300)*scout-down(drop)*170;
    // Continuous camera tilt: plant -> trunk -> elevated canopy -> dive with a single foreground fruit.
    g.fillStyle=grad(g,0,0,0,H,[[0,'#173c39'],[.47,'#384c30'],[.76,'#5c6337'],[1,'#514125']]);g.fillRect(0,0,W,H);
    g.fillStyle=light(g,634,119+lift*.14,530,[[0,'#fbf1a2bc'],[.29,'#d8d27068'],[.64,'#66935829'],[1,'#213d3100']]);g.fillRect(0,0,W,H);
    g.save();g.translate(W/2,0);g.scale(face,1);g.translate(-W/2,0);
    let gx=505+33*scout-26*drop;
    const horizon=398+lift*.52;
    g.fillStyle=grad(g,0,horizon-36,0,H+40,[[0,'#787c45'],[.42,'#4e4c2a'],[1,'#232319']]);
    g.beginPath();g.moveTo(0,horizon-20);g.quadraticCurveTo(426,horizon+12,960,horizon-53);g.lineTo(960,H+30);g.lineTo(0,H+30);g.fill();
    for(let i=0;i<5;i++){
      const px=i*258-74-22*scout,py=horizon-89+(i%2)*33;
      art(g,'orchard',px,py,217+21*(i%3),204,.18+.06*(i%3),.027*(i-2));
    }
    fillGroundRoots(g,gx,horizon,sprout);
    let age=.62+.48*sprout,size=650*age;
    const crownY=horizon-214*age;
    art(g,'orchard',gx,crownY+29,size,520*age,.18+.82*sprout,-.024+.019*scout);
    if(sprout>.04){
      branch(g,666,412+lift*.85,300*sprout,164+92*sprout,-1,.25+.64*scout);
      branch(g,339,450+lift*.74,290*sprout,306*sprout,1,.28+.51*scout);
    }
    const pose=orchardActorVisible(u)?1-ramp(u,.22,.48):0;
    art(g,'pose-plant',291,horizon-105,208,234,pose,-.018);
    const leafPan=(reduced?24:46)*scout;
    for(let i=0;i<38;i++){
      const x=entropy(i,2)*1060-50+leafPan*(i%2?1:-1),y=entropy(i,3)*410-112+lift*.2-(reduced?0:Math.sin(u*6+i)*6);
      const w=12+entropy(i,4)*(18+25*scout);
      leaf(g,x,y,w,entropy(i,5)*TAU+(reduced?0:u*.66),(.13+entropy(i,6)*.45)*sprout,['#27452b','#47613b','#6d863f','#93a556','#c1b55c'][i%5]);
    }
    // The individual fruit stays anchored to its stem before release, then leads the camera.
    const seedX=652+11*letGo-66*drop,seedY=85+lift*.29+down(drop)*366,w=34+27*scout+118*down(drop),twist=.11+drop*(reduced?.27:1.2);
    if(drop<.07){
      g.save();g.globalAlpha*=sprout*(1-letGo);
      line(g,[seedX+4,seedY-25,seedX+6,seedY-55,seedX-43,seedY-75],'#624a25',6);
      leaf(g,seedX+16,seedY-39,29,-.58,1,'#88a24c');g.restore();
    }
    if(drop>.13&&!reduced){
      const speed=cap(drop*1.6);
      for(let i=0;i<20;i++){
        const x=180+600*entropy(i,3),y=(entropy(i,10)*650-drop*540+650)%650;
        line(g,[x,y,x-12*speed,y-22-55*speed],i%3?'#f7ebac29':'#ecd78864',i%4?1:2);
      }
    }
    art(g,'fruit',seedX,seedY,w,w*1.12,sprout,twist);
    for(let i=0;i<10;i++){
      const fade=sprout*(1-drop*.9),y=162+entropy(i,9)*317+lift*.22;dot(g,125+697*entropy(i,3),y-Math.sin(i+u*TAU)*9,1.1+entropy(i,4)*2,'rgba(255,235,158,'+(fade*.64)+')');
    }
    g.restore();
    g.fillStyle=light(g,624,159,389,[[0,'#ffec9845'],[.44,'#ffe89918'],[1,'#dcbf7a00']]);
    g.fillRect(0,0,W,H);
    const veil=ramp(u,.83,.92)*(1-ramp(u,.92,1));
    if(veil>0){g.fillStyle=light(g,W*.59,H*.84,530,[[0,'rgba(255,232,160,'+(veil*(reduced?.17:.54))+')'],[1,'#edc16500']]);g.fillRect(0,0,W,H);}
    frame(g,u);
    const zh=locale();caption(g,zh?'苹果树':'THE APPLE TREE',zh?'U  /  从树冠坠向对手':'U  /  A LESSON FROM THE CANOPY',52,99,ramp(u,.19,.35)*(1-ramp(u,.72,.89)),'#fff1bf');
  }
  function down(t){return t*t;}
  function fillGroundRoots(g,x,y,t){
    if(t<=0)return;g.save();g.scale(1,.67);y/=.67;
    for(let i=0;i<9;i++){
      const d=i%2?1:-1,p=27+i*18,tx=x+d*p*t,ty=y+(9+i*8)*t;
      const color=grad(g,x,y,tx,ty,[[0,'#c79d58'],[.7,'#7c703b'],[1,'#57442844']]);
      line(g,[x,y,x+d*p*.27*t,y+(i%4)*14*t,tx,ty],color,(7-i*.61)*t);
      line(g,[tx-d*13,ty-4,tx+d*8,ty-7*t],color,2*t);
    }
    g.restore();
  }
  function orchardActorVisible(u){return u>.035&&u<.47&&sprites['pose-plant'].complete&&sprites['pose-plant'].naturalWidth>0;}
  function ownsBody(p,cue){return cue?.slot==='ult'&&cue.uid===p.uid&&cue.player===p.idx&&orchardActorVisible(cue.progress);}
  function draw(p,cue,g){
    if(!cue||!(cue.slot==='beam'||cue.slot==='ult'))return false;
    if(!g?.getImageData&&typeof ctx!=='undefined')g=ctx;
    if(!g?.save)return false;
    const u=cap(Number(cue.progress)||0),alpha=ramp(u,0,.095)*(1-ramp(u,.86,1));
    if(alpha<.001)return true;
    g.save();
    try{
      // Preserve high-DPI/caller handed-in transform; clock may elect to draw atop a faded scene.
      g.globalAlpha*=alpha;g.lineCap='round';g.lineJoin='round';
      (cue.slot==='beam'?apparatus:grove)(g,u,p?.face<0?-1:1,!!cue.reducedMotion);
    }finally{g.restore();}
    return true;
  }
  function sound(cue){
    if(typeof tone!=='function'||typeof noise!=='function'||cue?.silent||cue?.muted)return;
    if(cue?.slot==='beam'){
      tone('triangle',430,350,.09,.25,.09,.12);
      tone('sine',788,215,.14,.32,.32,.17);
      noise(.11,.22,1640,2,'bandpass',.34,.10,850);
      tone('sine',151,57,.23,.27,.55,.16);
    }else if(cue?.slot==='ult'){
      noise(.33,.11,830,1,'bandpass',.01,.10,1230);
      tone('sine',117,201,.38,.19,.12,.28,.12);
      for(let i=0;i<4;i++)tone('triangle',[330,392,494,659][i],[332,396,499,666][i],.39,.09,.30+i*.13,.25,.07);
      noise(.27,.21,2720,1,'bandpass',.97,.11,660);
      tone('sine',236,53,.37,.30,1.05,.14);
      noise(.22,.15,420,1,'bandpass',1.33,.16,270);
    }
  }
  draw.sound=sound;
  function install(profiles,arts){
    if(!profiles||!arts)return false;
    profiles.newton=profile;arts.newton=draw;return true;
  }
  globalThis.NEWTON_CINEMA={profile,draw,sound,install,ownsBody};
  function boot(){
    if(typeof CINE_PROFILE!=='undefined'&&typeof CINE_ART!=='undefined')install(CINE_PROFILE,CINE_ART);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
