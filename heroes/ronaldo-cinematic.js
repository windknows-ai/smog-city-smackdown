/*! Cristiano Ronaldo: a stadium-side bicycle replay and six-shot golden showcase.
 * Presentation only. Real hits, shot counts and projectiles still come from HK/HULT.
 */
(() => {
  'use strict';
  const profile=Object.freeze({beam:.87,ult:1.62});
  const W=960,H=540;
  const RED='#ff4938',WHITE='#f7ffde',GOLD='#f5be56',CREAM='#fff0aa';
  const sat=x=>Math.max(0,Math.min(1,x)), lerp=(a,b,x)=>a+(b-a)*x;
  const smooth=x=>(x=sat(x),x*x*(3-2*x));
  const at=(t,a,b)=>smooth((t-a)/(b-a));
  const enter=t=>at(t,0,.10)*(1-at(t,.86,1));
  function rect(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h);}
  function poly(g,pts,col){
    g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    g.closePath();g.fillStyle=col;g.fill();
  }
  function line(g,pts,col,w=1){
    g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    g.strokeStyle=col;g.lineWidth=w;g.stroke();
  }
  function oval(g,x,y,r,s,col){
    g.beginPath();g.ellipse(x,y,Math.max(.001,r),Math.max(.001,s),0,0,2*Math.PI);
    g.fillStyle=col;g.fill();
  }
  function deep(g,top,mid,bottom){
    const d=g.createLinearGradient(0,0,0,H); d.addColorStop(0,top);d.addColorStop(.55,mid);d.addColorStop(1,bottom);
    rect(g,0,0,W,H,d);
  }
  function title(g,k,tag,x,y,color,size){
    const zh=typeof LANG!=='undefined'&&LANG==='zh';
    const name=k==='beam'?(zh?'\u5012\u94a9\u51cc\u7a7a':'BICYCLE KICK'):(zh?'\u91d1\u7403\u516d\u8fde\u5c04':'GOLDEN SIX');
    g.textAlign='left';g.textBaseline='alphabetic';
    g.font='900 '+size+'px "Bahnschrift","Segoe UI","Microsoft YaHei UI",sans-serif';g.fillStyle=color;g.fillText(name,x,y);
    g.font='700 11px "Bahnschrift","Segoe UI",sans-serif';g.fillStyle=color;
    g.fillText(tag,x,y-48);
  }
  function pose(g,key,x,y,h,a=1,face=1,tilt=0){
    const im=typeof CR_POSES==='undefined'?null:CR_POSES[key];
    if(!im?.naturalWidth||a<=0) return;
    const w=h*im.naturalWidth/im.naturalHeight;
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(face,1);g.globalAlpha*=a;
    g.drawImage(im,-w/2,-h/2,w,h);g.restore();
  }
  function ball(g,x,y,r,theta,gold=false,a=1){
    g.save();g.translate(x,y);g.rotate(theta);g.globalAlpha*=a;
    const d=g.createRadialGradient(-r*.34,-r*.39,0,0,0,r);
    d.addColorStop(0,gold?'#ffffe1':'#ffffff');d.addColorStop(.56,gold?'#ffd574':'#f4efdb');d.addColorStop(1,gold?'#a44b17':'#6f5547');
    oval(g,0,0,r,r,d);
    g.save();g.beginPath();g.arc(0,0,r*.99,0,6.29);g.clip();
    const ink=gold?'#884112':'#2c3032',patch=(a,b,R,rot)=>{
      const q=[];for(let i=0;i<5;i++){const t=rot+i*Math.PI*.4;q.push(a+Math.cos(t)*R,b+Math.sin(t)*R);}
      poly(g,q,ink);
    };
    patch(-r*.09,-r*.02,r*.36,-.4);
    for(let i=0;i<4;i++){
      const t=i*Math.PI*.5+.30,X=Math.cos(t),Y=Math.sin(t);
      line(g,[X*r*.25,Y*r*.29,X*r*1.1,Y*r*1.22],ink,r*.065);
      patch(X*r*.97,Y*r*.97,r*.34,t+.32);
    }
    oval(g,-r*.24,-r*.38,r*.25,r*.11,'rgba(255,253,226,.5)');
    g.restore();g.restore();
  }
  function crowd(g,y,theme){
    rect(g,0,y,W,122,theme==='red'?'#191714':'#2b1810');
    for(let tier=0;tier<4;tier++){
      const yy=y+tier*22;
      rect(g,0,yy+17,W,2,theme==='red'?'#385147':'#775038');
      for(let i=0;i<79;i++){
        const x=(i*29+tier*11)%960,n=(i*39+tier*17)%11;
        if(n<2)continue;
        const color=theme==='red'?[RED,'#45695a','#b86e53','#f0cfa4'][n%4]:[GOLD,'#70401f','#bc7045','#ed9b4d'][n%4];
        rect(g,x,yy+n,2+n%3,2,color);
      }
    }
  }
  function field(g,y,strength){
    poly(g,[0,y,W,y,W,H,0,H],'#0c211b');
    for(let i=0;i<10;i++)poly(g,[i*99-18,y,i*99+24,y,i*136-58,H,i*136-116,H],i%2?'#25382a':'#1c3126');
    g.save();g.globalAlpha*=strength;line(g,[0,y+8,W,y+8],'#96b796',2);
    line(g,[480,y+8,480,540],'#9ca781',1.3);
    g.strokeStyle='#a3b18a';g.lineWidth=1.7;g.beginPath();g.ellipse(480,y+57,174,28,0,0,Math.PI*2);g.stroke();g.restore();
  }
  function mirror(g,face){if(face<0){g.translate(W,0);g.scale(-1,1);}}
  function boot(g,x,y,s,tilt,alpha){
    if(alpha<=0)return;
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(s,s);g.globalAlpha*=alpha;
    const d=g.createLinearGradient(20,-105,100,90);
    d.addColorStop(0,'#b92626');d.addColorStop(.63,'#ed5545');d.addColorStop(1,'#6a150f');
    poly(g,[-22,-137,86,-137,73,-32,51,-8,0,-13,-21,-50],d);
    poly(g,[-20,-74,76,-70,71,-58,-19,-62],'#c8ae76');
    poly(g,[-20,-66,73,-64,71,-58,-18,-57],'#396343');
    const l=g.createLinearGradient(10,-26,83,48);l.addColorStop(0,'#fff9db');l.addColorStop(.44,'#fff5d4');l.addColorStop(1,'#a1a394');
    g.beginPath();g.moveTo(-20,-42);g.bezierCurveTo(23,-44,55,-18,92,-6);g.bezierCurveTo(109,1,128,6,144,3);
    g.bezierCurveTo(175,4,176,31,150,39);g.lineTo(-7,40);g.bezierCurveTo(-35,35,-40,11,-27,-10);g.closePath();g.fillStyle=l;g.fill();
    poly(g,[-29,15,147,26,159,32,147,41,-9,43,-29,35],'#251e17');
    for(let i=0;i<5;i++)poly(g,[-13+i*33,42,-6+i*33,42,-4+i*33,50,-11+i*33,50],'#8a9892');
    line(g,[-19,-34,-7,-16,4,10,63,14,80,10],'#9b6f60',1.8);
    for(let i=0;i<5;i++)line(g,[38+i*10,-10+i*2,55+i*10,-15+i*2],'#746657',2.3);
    line(g,[102,13,153,17],'#d13734',3.3);g.restore();
  }
  function redReplay(g,t,face,reduced){
    deep(g,'#090d12','#36211d','#181317');
    const fade=1-at(t,.13,.37),travel=at(t,.18,.53);
    g.save();g.globalAlpha*=.32;crowd(g,253,'red');g.restore();
    field(g,402,.68);
    poly(g,[40,64,228,64,198,76,20,76],'#ff4f40');
    poly(g,[680,64,914,64,938,76,708,76],'#73887c');
    line(g,[19,96,0,96],'rgba(232,226,196,.56)',3);
    g.save();mirror(g,face);
    const bx=lerp(180,330,travel),by=lerp(324,293,travel);
    if(fade>.01){
      g.save();g.globalAlpha*=fade;poly(g,[0,93,329,93,624,440,0,440],'#1a201b');
      for(let i=0;i<16;i++)line(g,[0,99+i*21,322+i*11,113+i*21],'rgba(158,148,113,.19)',1);
      g.restore();
      boot(g,bx,by,lerp(1.63,1.14,travel),lerp(.27,-.34,travel),fade*.97);
    }
    const lift=at(t,.10,.48),kick=at(t,.33,.60),down=at(t,.65,.91);
    const x=lerp(406,486,lift)-38*down,y=340-74*lift+87*down, h=lerp(218,326,lift)-65*down;
    oval(g,x,432,132*(1-.27*lift),14,'rgba(1,14,9,.88)');
    if(!reduced&&t>.36&&t<.74){
      for(let j=0;j<3;j++){
        const a=(.08+.06*j)*at(t,.36,.47)*(1-at(t,.62,.74));
        pose(g,'bicycle',x-68+j*18,y-22,h,a,1,-.27);
      }
    }
    pose(g,'recover',x-36,y+72,h*.82,.98*at(t,.06,.2)*(1-at(t,.28,.45)),1,-.13);
    pose(g,'bicycle',x,y,h,at(t,.24,.43)*(1-at(t,.65,.8)),1,lerp(.29,-.24,kick)*(!reduced?1:.42));
    pose(g,'land',x-8,y+20,h,.95*at(t,.64,.84),1);
    let ballX,ballY;
    if(t<.56){
      const f=at(t,.10,.54);ballX=lerp(545,592,f);ballY=lerp(395,161,f);
    }else{
      const f=at(t,.56,.96);ballX=lerp(592,922,f);ballY=lerp(161,109,f)+24*Math.sin(f*Math.PI);
    }
    const flare=at(t,.48,.57)*(1-at(t,.71,.89));
    if(flare>0){
      const stretch=(ballX-610)*.5;
      poly(g,[ballX-7,ballY-12,ballX-69-stretch,ballY+12,ballX-167-stretch,ballY+51,ballX-71-stretch,ballY+27,ballX+8,ballY+9],'rgba(236,83,57,'+(flare*.85)+')');
      line(g,[ballX-168-stretch,ballY+49,ballX-69-stretch,ballY+19,ballX-4,ballY-2],'rgba(255,230,182,'+(flare*.87)+')',2.8);
      const spin=t*330;
      for(let i=0;i<7;i++){
        const u=(i+.4)/7,s=22+u*spin*.64, a=-.78+u*1.34;
        const xx=606+Math.cos(a)*s,yy=169+Math.sin(a)*s;
        line(g,[xx-8*(1-u),yy+4,xx+6,yy+(i%3-1)*5],'rgba(255,171,99,'+(flare*.75)+')',1.7);
      }
    }
    ball(g,ballX,ballY,lerp(24,15,at(t,.61,1)),t*10,false,at(t,.13,.27));
    g.restore();
    rect(g,64,413,7,76,RED);
    title(g,'beam','CR / 07     F',83,480,WHITE,39);
    for(let i=0;i<8;i++)rect(g,86+i*15,496,10,3,i/8<t?'#ff5641':'#596158');
  }
  function goal(g,x,y,col,a){
    if(a<=0)return;
    g.save();g.globalAlpha*=a; g.beginPath();g.rect(x,y,169,117);g.clip();
    for(let i=-4;i<13;i++)line(g,[x+14*i,y-8,x+14*i+54,y+123],col,.8);
    for(let i=0;i<9;i++)line(g,[x,y+14*i,x+169,y+14*i],col,.8);
    g.restore();
    line(g,[x,y+116,x,y,x+169,y,x+169,y+116],col,3.2);
  }
  function six(g,t,face,reduced){
    deep(g,'#1c1016','#6e331b','#2a190e');
    const c=g.createRadialGradient(375,222,12,375,222,368);
    c.addColorStop(0,'rgba(255,203,108,.53)');c.addColorStop(.62,'rgba(147,65,22,.31)');c.addColorStop(1,'rgba(61,21,19,0)');
    rect(g,0,0,W,H,c);
    crowd(g,254,'gold');
    g.save();g.globalAlpha*=.85;field(g,414,.38);g.restore();
    g.save();mirror(g,face);
    for(const k of [0,1]){
      const cx=k?870:132, f=at(t,.1,.38);
      poly(g,[cx-29,57,cx+30,57,cx+(k?-169:206),404,cx+(k?-325:351),404],'rgba(249,180,93,'+(f*.125)+')');
      for(let i=0;i<7;i++)rect(g,cx-30+i*10,57,7,12,i<3||f>.47?CREAM:'#a46946');
      rect(g,cx-34,74,72,2,'#935434');
    }
    goal(g,743,162,'rgba(255,231,163,.55)',at(t,.13,.40)*.64);
    const reveal=at(t,.04,.25),unveil=at(t,.18,.44);
    const volley=sat((t-.26)/.52),beat=(t-.26)/.085;
    const rhythm=t<.26||t>.76?0:Math.sin(Math.PI*(beat-Math.floor(beat)));
    const finish=at(t,.75,.88);
    const heroX=lerp(307,339,reveal)+20*volley-24*finish, heroY=281-9*rhythm+12*finish;
    oval(g,heroX,428,125,13,'#241811');
    pose(g,'rise',heroX-8,heroY,282,reveal*(1-unveil),1,-.06);
    pose(g,'drive',heroX,heroY,304+rhythm*16,unveil*(1-finish),1,reduced?0:-.09*rhythm);
    pose(g,'land',heroX-4,heroY+12,296,finish,1);
    for(let i=0;i<6;i++){
      const begin=.26+i*.085,end=begin+.26,p=sat((t-begin)/(end-begin));
      if(p<=0)continue;
      const bx=416,xE=782+(i%3)*49,by=320,yE=189+(i%3)*31-(i>2?6:0);
      const away=v=>[lerp(bx,xE,v),lerp(by,yE,v)-Math.sin(v*Math.PI)*(59+(i%3)*17)];
      const ret=away(p), old=away(Math.max(0,p-(reduced?.24:.40)));
      const flick=p>=1?.13:Math.sin(p*Math.PI*.86)*.63+.14;
      const trace=[...old,...away(lerp(Math.max(0,p-.39),p,.46)),...ret];
      line(g,trace,'rgba(250,133,42,'+(flick*.57)+')',9-(i%3)*1.4);
      line(g,trace,'rgba(255,223,137,'+(flick*.91)+')',3.1-(i%3)*.3);
      if(p<1)ball(g,ret[0],ret[1],lerp(16,8,p),p*7+i,true,Math.min(1,p*6)*(.92-.29*p));
      const stamp=at(p,.79,1);
      if(stamp>0){
        const y=yE;
        line(g,[xE-11,y-10,xE+11,y+10,xE+20,y],'rgba(255,235,170,'+(stamp*.64)+')',1.4);
      }
    }
    if(t>.70){
      const m=at(t,.70,.88);
      for(let i=0;i<15;i++){
        const f=(i*57%100)*.01, xx=438+i*29+12*Math.sin(i);
        poly(g,[xx,141+f*176+32*m,xx+5,139+f*176+32*m,xx+6,148+f*176+32*m,xx-2,151+f*176+32*m],'rgba(255,213,121,'+(m*.40*(1-f))+')');
      }
    }
    g.restore();
    rect(g,58,417,8,66,GOLD);title(g,'ult','CR / 07     ULT',80,478,CREAM,42);
    for(let i=0;i<6;i++){
      const px=587+i*52,l=at(t,.26+i*.085,.36+i*.085);
      rect(g,px,433,40,39,'rgba(27,14,11,.91)');
      rect(g,px,433,40,2,l>.6?GOLD:'#774a3b');
      if(l>0){g.save();g.globalAlpha*=l;ball(g,px+20,446,6,i*.75,true);g.restore();}
      g.font='700 11px Consolas,monospace';g.fillStyle=l>.4?CREAM:'#b58577';g.textAlign='center';g.fillText('0'+(i+1),px+20,465);
    }
  }
  function draw(actor,cue,g){
    const alpha=enter(cue.progress);
    if(alpha<=0)return true;
    g.save();g.globalAlpha*=alpha;
    const t=cue.progress,d=actor.face<0?-1:1;
    if(cue.slot==='beam')redReplay(g,t,d,cue.reducedMotion);
    else if(cue.slot==='ult')six(g,t,d,cue.reducedMotion);
    g.restore();
    return true;
  }
  function sound(cue){
    if(typeof AC==='undefined'||!AC||AC.state!=='running'||!master||!SET.vol)return;
    const dur=cue.duration/60;
    const note=(t,fn)=>{const delay=(t-cue.progress)*dur;if(delay>=-.045)fn(Math.max(0,delay));};
    if(cue.slot==='beam'){
      note(0,d=>noise(.20,.12,800,1.3,'bandpass',d,.08,260));
      note(.28,d=>{tone('sine',106,53,.075,.24,d,.12);noise(.15,.11,670,1,'bandpass',d,.09,2800);});
      note(.55,d=>{tone('triangle',165,61,.12,.27,d,.22);noise(.09,.26,1520,1.2,'bandpass',d,.09,350);});
      note(.72,d=>tone('sine',420,526,.12,.06,d,.30));
    }else{
      note(0,d=>{tone('sine',88,141,.30,.18,d,.48);noise(.46,.075,430,.9,'bandpass',d,.24,880);});
      for(let i=0;i<6;i++)note(.26+i*.085,d=>{
        const hz=[196,247,294,329,392,494][i];
        tone('triangle',hz*1.2,hz*.74,.09,.115,d,.22);tone('sine',hz*2,hz*2,.16,.055,d+.03,.28);
      });
      note(.84,d=>tone('sine',660,784,.24,.055,d,.44));
    }
  }
  draw.sound=sound;
  if(typeof CINE_PROFILE!=='undefined'&&typeof CINE_ART!=='undefined'){
    CINE_PROFILE.ronaldo=profile;
    CINE_ART.ronaldo=draw;
  }
})();
