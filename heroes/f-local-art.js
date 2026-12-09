'use strict';
// F windups draw from the real world, at the normal battle scale. The trigger,
// eligibility, cost and native hit remain entirely in the original skill.
const F_LOCAL = (() => {
  const imgs = {};
  const files = ['wu-hair-cast','wu-hair-tuft','wu-hair-split','wu-hair-nimbus','wu-hair-petals','wu-double-rush','wu-staff','gojo-blue','gojo-red','gojo-purple','naruto-disc',
    'zeus-sheet','zeus-fork','zeus-braid','qin-banner','qin-seal','confucius-slip','confucius-tablet','newton-bob','newton-lever',
    'mbappe-ball','mbappe-strike','lincoln-axe','lincoln-rail','washington-cannon','robovac',
    'mendeleev-reaction','picasso-gris','picasso-planes','ranger-lance','carney-stamp','darwin-pose-fossil'];
  for (const id of files) { const im=new Image(); im.src='fx/'+id+'.webp'; imgs[id]=im; }
  const ler=(a,b,t)=>a+(b-a)*t;
  const lim=t=>Math.max(0,Math.min(1,t));
  const rise=(t,a,b)=>{t=lim((t-a)/(b-a));return t*t*(3-2*t);};
  function img(g,id,x,y,w,h,a=1,r=0,d=1){
    const im=imgs[id]; if(!im?.naturalWidth || a<=0)return false;
    const scale=Math.min(w/im.naturalWidth,h/im.naturalHeight), w0=im.naturalWidth*scale,h0=im.naturalHeight*scale;
    g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(r);g.scale(d,1);g.drawImage(im,-w0/2,-h0/2,w0,h0);g.restore();return true;
  }
  const objects=new Image();objects.src='fx/field-materials.webp';
  const objectCells=[[39,36,743,470],[839,3,638,410],[60,528,707,477],[823,562,661,433]];
  function object(g,i,x,y,w,a,d=1,tilt=0){
    if(!objects.naturalWidth||a<=0||w<=0)return;
    const [sx,sy,sw,sh]=objectCells[i],h=w*sh/sw;
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(d,1);g.globalAlpha*=a;g.imageSmoothingQuality='high';
    g.drawImage(objects,sx,sy,sw,sh,-w*.5,-h*.5,w,h);g.restore();
  }
  function ink(g,points,c,w=2,alpha=1,fill=false){
    if(alpha<=0||points.length<2)return;g.save();g.globalAlpha*=alpha;g.strokeStyle=c;g.fillStyle=c;g.lineWidth=w;
    g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);
    if(fill){g.closePath();g.fill();}else g.stroke();g.restore();
  }
  function spot(g,x,y,rx,ry,c,a=1){
    if(a<=0)return;g.save();g.globalAlpha*=a;g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.5,rx),Math.max(.5,ry),0,0,Math.PI*2);g.fill();g.restore();
  }
  function strokeBox(g,x,y,w,h,col,a=1){ink(g,[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],col,2,a);}
  function curl(g,x,y,l,d,col,a=1,w=2){
    ink(g,[[x,y],[x+d*.23*l,y-8],[x+d*.61*l,y-13],[x+d*l,y-2]],col,w,a);
  }
  function fork(g,x,y,tx,ty,col,a=1,w=2){
    const dx=tx-x,dy=ty-y;ink(g,[[x,y],[x+.2*dx+6,y+.22*dy],[x+.44*dx-7,y+.45*dy],[x+.68*dx+7,y+.69*dy],[tx,ty]],col,w,a);
  }
  function marks(t){return rise(t,0,.14)*(1-.70*rise(t,.84,1));}
  function selectFoe(p){return (G.players||[]).filter(e=>e!==p&&e.hp>0&&!e.elim&&Math.abs(e.x-p.x)<260&&Math.abs(e.y-p.y)<125&&(!G.pvp?.teams||e.team!==p.team)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];}
  function wuHairs(g,x,y,d,t,a){
    const travel=rise(t,.03,.72);
    img(g,'wu-hair-tuft',x+d*(20+28*travel),y-10*travel,44+35*travel,31+21*travel,
      a*rise(t,0,.18)*(1-rise(t,.55,.93)),d*(-.18-.24*travel),d);
    img(g,'wu-hair-split',x+d*(39+53*travel),y-12*travel,68+34*travel,48+13*travel,
      a*rise(t,.23,.50)*(1-rise(t,.78,1)),d*.13,d);
  }
  function wuPuff(g,x,y,d,t,a){
    const grow=rise(t,.02,.40);
    img(g,'wu-hair-nimbus',x,y,39+35*grow,30+25*grow,a*.80*grow*(1-rise(t,.45,.91)),d*.13,d);
    img(g,'wu-hair-petals',x+d*7,y-8,39+32*grow,33+24*grow,a*.73*rise(t,.29,.52)*(1-rise(t,.65,1)),d*(-.09-.22*t),d);
  }
  const art={
    wukong(g,p,t,x,y,d,a){
      wuHairs(g,x+d*18,y-86,d,t,a);
      for(let i=0;i<3;i++){
        const q=rise(t,.31+i*.06,.87),s=rise(t,.36+i*.065,.87);
        if(s<=0)continue;
        const xx=x+d*(40+(19+i*24)*q), yy=y-45+(i-1)*(8+19*q)-Math.sin(q*Math.PI)*15;
        wuPuff(g,xx+d*8,yy,d,s,a);
        img(g,'wu-double-rush',xx+d*(15+s*8),yy+5,45+8*q,57+12*q,s*a*.84,0,d);
      }
    },
    gojo(g,p,t,x,y,d,a){
      const q=rise(t,.17,.79),xx=x+d*42,yy=y-71;
      img(g,'gojo-blue',xx-d*(27-22*q),yy-20*(1-q),24+15*q,24+15*q,a,.4*t);
      img(g,'gojo-red',xx+d*(35-29*q),yy+15*(1-q),25+14*q,25+14*q,a,-.38*t);
      img(g,'gojo-purple',xx+d*10*q,yy,50*q,44*q,a*q,.7*t,d);
    },
    naruto(g,p,t,x,y,d,a){
      const q=rise(t,.14,.85),xx=x+d*26,yy=y-75-q*11;
      for (const i of [-1,1]) curl(g,xx-d*24,yy+i*(10+9*q),52,d,'#b8f5ff',a*.76,2);
      img(g,'naruto-disc',xx+16*d*q,yy,36+42*q,36+42*q,a,4.3*t,d);
    },
    zeus(g,p,t,x,y,d,a){
      const q=rise(t,.20,.82);
      const n=Math.max(0,Math.min(3,Number(p.zeusCharge??p.sigS)||0));
      for(let i=0;i<3;i++){
        const z=rise(t,.15+i*.13,.52+i*.13),xx=x+d*(32+i*31);
        if(z){const yy=y-57-i*12, dx=xx-(x+d*18),dy=yy-(y-94), l=Math.hypot(dx,dy),k=i<n?'zeus-sheet':'zeus-fork'; img(g,k,x+d*18+dx*.5,y-94+dy*.5,l,l*1.38,a*z,Math.atan2(dy,dx)-Math.PI*.5,d); img(g,k,xx,yy,12+5*i,19+4*i,a*z,.3*d,d);}
      }
      img(g,'zeus-braid',x+d*(35+31*q),y-61,88+26*q,67,a*q,0,d);
    },
    qin(g,p,t,x,y,d,a){
      const q=rise(t,.1,.85);
      for(let i=0;i<3;i++){
        const z=rise(t,.10+i*.16,.46+i*.16),xx=x+d*(36+35*i);
        ink(g,[[xx,y-10],[xx+4*d,y-67*z]],'#ad7845',3,a*z);
        img(g,'qin-banner',xx+11*d,y-22-28*z,38,52,a*z,-.12*(1-q),d);
      }
      img(g,'qin-seal',x+d*12,y-65,37,33,a*q,.12*d);
    },
    confucius(g,p,t,x,y,d,a){
      const q=rise(t,.12,.76),xx=x+d*(34+15*q),yy=y-55;
      img(g,'confucius-slip',xx-d*18,yy-13,47,54,a,-.38+.4*q,d);
      img(g,'confucius-tablet',xx+d*11,yy+11+q*12,43,44,a*q,.05*d,d);
      for(let i=0;i<4;i++)ink(g,[[xx+d*(i*8),yy-34+i*5],[xx+d*(i*8+10),yy-30+i*5]],'#80dcb5',1.8,a*q);
    },
    newton(g,p,t,x,y,d,a){
      const q=rise(t,.09,.83),xx=x+d*61,yy=y-99,theta=ler(-.7,.8,q)*d;
      const bx=xx+Math.sin(theta)*45,by=yy+Math.cos(theta)*45;
      ink(g,[[xx-d*31,yy+49],[xx-d*23,yy-4],[xx,yy],[bx,by]],'#c2a168',2.3,a);
      img(g,'newton-bob',bx,by,39,45,a,.17*d);
      img(g,'newton-lever',xx-d*21,yy+51,63,20,a,0,d);
    },
    washington(g,p,t,x,y,d,a){
      for(let i=0;i<4;i++){
        const q=rise(t,.09+i*.13,.49+i*.13),xx=x-d*(36+14*(i%2));
        if(!q)continue;img(g,'washington-cannon',xx-d*12*(1-q),y-19+(i-1.5)*22,53,32,a*q,0,d);
        if(q>.63)spot(g,xx+d*23,y-25+(i-1.5)*22,3,3,'#ffc179',a*q);
      }
    },
    mbappe(g,p,t,x,y,d,a){
      const q=rise(t,.2,.81),xx=x+d*(21+38*q);
      img(g,'mbappe-ball',xx,y-12-Math.sin(q*Math.PI)*14,27,27,a,.45+1.8*q,d);
      img(g,'mbappe-strike',xx-d*18,y-11,52*q,28,a*q,0,d);
      ink(g,[[x-d*11,y-4],[x+d*8,y-5],[xx+d*14,y-2]],'#9cdaff',1.6,a*q);
    },
    ronaldo(g,p,t,x,y,d,a){
      const q=rise(t,.14,.90),xx=x+d*(24+39*q), yy=y-37-Math.sin(q*Math.PI)*49;
      img(g,'mbappe-ball',xx,yy,26,26,a,d*q*2);
      ink(g,[[x+d*3,y-65],[x+d*12,y-89],[xx-d*8,yy-14],[xx,yy-6]],'#f3faf0',2.5,a*q);
      curl(g,x-d*18,y-5,63,d,'#85c47e',a*.55,2);
    },
    lincoln(g,p,t,x,y,d,a){
      const q=rise(t,.21,.80),xx=x+d*29,yy=y-70;
      img(g,'lincoln-axe',xx,yy,72,104,a,ler(-1.1,.38,q)*d,d);
      img(g,'lincoln-rail',xx+21*d,y-6,78,24,a*q,0,d);
      if(t>.68)ink(g,[[xx,y-8],[xx+11*d,y-4],[xx+20*d,y-9],[xx+40*d,y-4]],'#ffd792',2.8,a*q);
    },
    ranger(g,p,t,x,y,d,a){RANGER_VIS.localF(g,p,t,x,y,d,a);},
    leijun(g,p,t,x,y,d,a){LEI_ART.localPair(g,p,t,x,y,d,a);},
    mendeleev(g,p,t,x,y,d,a){
      const q=rise(t,.17,.86),x0=x+d*33,yy=y-66;
      const colors=['#72eef3','#ff8561','#da86ff','#92dbb1','#ffe288'];
      for(let i=0;i<5;i++){const b=rise(t,i*.09,.52+i*.09),xx=x0+d*((i-2)*16)*(1-.48*q),dy=yy-(i%2)*10*b;
        if(!b)continue;ink(g,[[xx-5,dy+9],[xx+6,dy+9],[xx+5,dy-2],[xx+2,dy-5],[xx+2,dy-15],[xx-3,dy-15],[xx-3,dy-3]],colors[i],1.8,a*b,true);}
      img(g,'mendeleev-reaction',x0+d*6,yy-8,54,47,a*q*.56,0,d);
    },
    yuanzhang(g,p,t,x,y,d,a){ZHU_ART.campPrelude(g,t,x,y,d,a);},
    guanyu(g,p,t,x,y,d,a){
      const q=rise(t,.12,.88),xx=x+d*72,yy=y-54;
      for(const side of [-1,1]) {
        const px=xx+side*21, hh=14+48*q;
        ink(g,[[px-5,y],[px+5,y],[px+4,y-hh],[px-4,y-hh]],'#5d8e7c',2,a*q,true);
        curl(g,px-12,y-hh,24,1,'#eccd8f',a,2.5);
      }
      ink(g,[[xx-21,yy+14*(1-q)],[xx+21,yy+14*(1-q)]],'#d49a68',5,a*q);
    },
    darwin(g,p,t,x,y,d,a){
      const q=rise(t,.12,.75),settle=rise(t,.78,1);
      object(g,2,x+d*(51+19*q),y-48-14*q,54+32*q,a*q*(1-.21*settle),d,(-.43+.50*q)*d);
    },
    picasso(g,p,t,x,y,d,a){
      const q=rise(t,.10,.87),xx=x+d*(34+14*q),yy=y-61;
      img(g,'picasso-gris',xx,yy,55+15*q,66,a,.17*(1-q)*d,d);
      for(let i=0;i<4;i++)ink(g,[[xx-24+i*11,yy+16],[xx-22+i*11,yy-12-i*2]],i%2?'#ded6ca':'#9a999d',1.9,a*q);
    },
    carney(g,p,t,x,y,d,a){
      const q=rise(t,.12,.79),xx=x+d*(31+28*q), yy=y-53;
      object(g,0,xx,yy,46+52*q,a*q,d,(-.4+.38*q)*d);
      object(g,3,xx+25*d*q,yy+18*q,27+24*q,a*rise(t,.44,.77),d,.24*d);
    },
    buffett(g,p,t,x,y,d,a){
      const q=rise(t,.12,.82),xx=x+d*(48+25*q),y1=y-38;
      object(g,1,xx,y1,67+49*q,a*q,d,(-.21+.17*q)*d);
      if(q>.72)spot(g,xx+5*d,y1-14,8,5,'#fff2ac',a*q*.28);
    }
  };
  const local=Object.fromEntries(Object.entries(art).map(([id,draw])=>[id,(p,cue,g)=>{
    const t=lim(cue.progress), x=p.x, y=p.y-(p.z||0), d=p.face<0?-1:1;
    draw(g,p,t,x,y,d,marks(t));
  }]));
  return Object.assign(local,{wuHairs,wuPuff});
})();
