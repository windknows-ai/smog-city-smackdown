'use strict';

// Two different pre-battle-clock vignettes. All attacks and support still
// happen from the native, counterable fields in yuanzhang-redesign.js.
(()=>{
  const Z=globalThis.ZHU_ART;
  if(!Z||typeof CINE_ART==='undefined'||typeof CINE_PROFILE==='undefined')return;
  const W=960,H=540,unit=t=>Math.max(0,Math.min(1,t)),ease=t=>{const n=unit(t);return n*n*(3-2*n);};
  const sweep=(t,a,b)=>ease((t-a)/(b-a)),lerp=(a,b,u)=>a+(b-a)*u;
  function shape(g,color,pts,stroke='',w=1){
    g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    g.closePath();if(color){g.fillStyle=color;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
  }
  const prop=(g,i,x,y,h,a=1,tilt=0,d=1)=>Z.paint(g,'props',i,x,y,h,a,tilt,d);
  const actor=(g,i,x,y,h,d,tilt=0)=>Z.paint(g,'acts',i,x,y,h,1,tilt,d);
  function grade(g,a,b,c){
    const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,a);q.addColorStop(.55,b);q.addColorStop(1,c);
    g.fillStyle=q;g.fillRect(0,0,W,H);
  }
  function light(g,x,y,r,hue){
    const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,hue);q.addColorStop(1,'transparent');
    g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);
  }
  function shade(g,color){
    const q=g.createRadialGradient(482,266,161,482,266,579);q.addColorStop(0,'transparent');q.addColorStop(1,color);
    g.fillStyle=q;g.fillRect(0,0,W,H);
  }
  function point(g,t,cx,cy,n,scale,col){
    g.fillStyle=col;
    for(let i=0;i<n;i++){
      const x=cx+(i*49%137-68)*(scale+.3*t),y=cy+(i*19%109-54)*scale-t*(22+i%17);
      g.fillRect(x,y,i%7===0?3:1.5,i%11===0?2:1.1);
    }
  }
  function ridge(g,x,y,size,ink,edge){
    g.save();g.translate(x,y);g.scale(size,size);
    shape(g,ink,[-120,5,-79,-9,-47,-35,-18,-44,-8,-52,10,-52,26,-42,54,-32,79,-11,123,7,110,13,-107,11],edge,1.5);
    shape(g,ink,[-86,14,83,14,90,75,-92,75],edge);
    for(let i=-67;i<=73;i+=28){g.fillStyle=edge;g.fillRect(i,17,3,51);}
    g.restore();
  }
  function granary(g,t,d){
    // Close framing under a timber beam at dusk; camera tilts down to make the
    // crate and weave-up awning feel heavy, not a recoloured arena.
    const ramp=sweep(t,.05,.64),floor=lerp(115,10,ramp);
    grade(g,'#2b2925','#6c6136','#3c2b26');
    light(g,517,195-floor*.27,316,'#d9c77672');
    shape(g,'#535e46',[0,254,83,222,217,245,307,181,373,234,449,207,601,249,715,198,810,231,903,184,960,216,960,356,0,356]);
    for(const [x,y,s] of [[134,245,.7],[699,197,.83],[793,241,.57]])ridge(g,x-floor*.17*d,y*.95-floor*.21,s,'#3c493b','#87794e');
    g.save();g.translate(0,floor*.55);
    shape(g,'#66523a',[-100,444,598,296,1000,366,1000,584,-100,584],'#a08051',2);
    for(let i=0;i<10;i++){
      const y=i*i*2,track=(i%4===1?2:0);
      shape(g,i%2===0?'#705739':'#625036',[-95,452+y,588,308+y,1030,363+y,1030,369+y+track,588,315+y+track,-95,458+y+track]);
    }
    for(let i=0;i<14;i++){
      const x=i*100-208+d*floor*.60;
      shape(g,'#362f29',[x,597,x+9,597,599+(x-599)*.38,309,593+(x-593)*.37,309]);
    }
    g.restore();
    const lift=sweep(t,.38,.67),dip=sweep(t,.35,.52)*(1-sweep(t,.62,.83)),x=d>0?327:633;
    const crateX=x+d*(139+35*ramp),ground=483-floor*.21;
    g.save();g.globalAlpha*=.73;
    prop(g,8,d>0?787:173,447-floor*.16,171,.8,0,d);
    prop(g,5,crateX,ground-(1-lift)*30,151,.91,d*.045*(1-ramp),d);
    g.restore();
    if(lift){
      const y=ground-64;
      // Moving solid wood uprights and unfurling roof, before the finished tent appears.
      g.save();g.globalAlpha*=1-sweep(t,.60,.80);
      for(const k of [-1,1])shape(g,'#5d432e',[crateX+k*113-7,y+69,crateX+k*113+3,y+69,crateX+k*86+7,y-49*lift,crateX+k*86-7,y-49*lift],'#a17b48',1.5);
      shape(g,'#b19047',[crateX-125*lift,y-42*lift,crateX,y-92*lift,crateX+111*lift,y-45*lift,crateX+92*lift,y-21*lift,crateX-119*lift,y-20*lift],'#dfb869',2);
      g.restore();
      prop(g,3,crateX+44*d,ground-2,220*lift,sweep(t,.55,.82),0,d);
      g.save();g.globalAlpha*=sweep(t,.48,.6)*(1-sweep(t,.68,.87));point(g,dip,crateX,ground-31,59,1.26,'#f4d4a0');g.restore();
    }
    actor(g,t<.48?6:7,x+d*ramp*42,ground+dip*14,283+24*ramp+dip*17,d,d*(.05*(1-ramp)+dip*.03));
    shape(g,'#302b25',[-20,0,211,0,97,33,-35,26],'#83754a');
    shape(g,'#312c26',[746,0,980,0,980,50,816,27],'#836f46');
    point(g,t,470,355,43,4.1,'#ddba766b');shade(g,'#1a1d18b3');
  }
  function banner(g,x,y,h,w,tone,t,offset){
    g.save();g.translate(x,y);
    const wave=Math.sin((t+offset)*10)*11,h1=h*.58;
    shape(g,'#562e2b',[-3,-h,3,-h,4,0,-3,0],'#e0a567',1);
    shape(g,tone,[0,-h+7,w+wave,-h+22,w-7+wave,-h+h1+10,w*.69,-h+h1*.70,0,-h+h1-2],'#e5aa67',1.3);
    shape(g,'#d69458',[6,-h+15,w+wave-8,-h+29,w+wave-10,-h+34,6,-h+20]);
    g.restore();
  }
  function hongwu(g,t,d){
    // Oblique lantern procession: cloth wipes part into an open street, gong
    // follows the actor, then three supply carts take three real motion paths.
    const cut=sweep(t,.10,.45),push=sweep(t,.24,.81),sh=1+.16*push;
    grade(g,'#201d2f','#824136','#47293a');light(g,466,158,333,'#ee986782');
    g.save();g.translate(480+d*26*push,265);g.scale(sh,sh);g.translate(-480,-265);
    shape(g,'#583f50',[-55,351,127,233,205,251,286,201,356,222,457,174,583,234,665,209,764,278,940,222,1040,248,1040,410,-55,414]);
    ridge(g,495,241,1.68,'#51333e','#c17a5d');ridge(g,149,270,1.08,'#422b3a','#a96558');ridge(g,851,233,1.22,'#512d3e','#a65d59');
    shape(g,'#70464a',[-150,538,421,312,582,313,1062,523,1093,610,-110,610],'#b47059',1.5);
    for(let i=1;i<12;i++){
      const w=90+i*i*4,y=311+i*i*2;
      shape(g,i%2?'#82504d':'#75454c',[490-w,y,490+w,y,489+w*1.12,y+11,491-w*1.12,y+13]);
    }
    for(let i=0;i<10;i++){
      const x=34+i*105;
      light(g,x,296+(i%3)*17,50,'#f4a8655b');g.fillStyle='#ffd289';g.fillRect(x,293+(i%3)*17,7,8);
    }
    for(const [x,y,h,w,tone,f] of [[161,435,226,71,'#ba573f',.1],[770,414,203,65,'#833c42',.3],[852,467,262,104,'#b45447',.5],[247,385,146,51,'#9e473d',.8]])banner(g,x,y,h,w,tone,t,f);
    g.restore();
    const drum=sweep(t,.24,.42)*(1-sweep(t,.45,.58)),sway=.04*(1-cut)+drum*.038;
    const x=480-d*(121+139*cut),y=478+13*push;
    light(g,x,y-111,155,'#ffd17351');
    prop(g,8,x+d*(151+24*drum),y-28,150,.87,d*drum*.04,d);
    actor(g,t<.37?8:9,x,y+drum*12,283+37*cut,d,d*sway);
    for(let i=0;i<3;i++){
      const stagger=.36+i*.135;if(t<stagger)continue;
      const r=sweep(t,stagger,stagger+.30),appear=sweep(t,stagger,stagger+.10);
      const px=480+d*(83+i*80+r*(99-i*13)),py=372+i*48+r*(26+i*3);
      light(g,px,py-42,73+r*58,'#efa66d40');
      prop(g,i===1?4:7,px,py,90+i*14+r*53,appear*.95,d*.028*Math.sin(r*Math.PI*6),d);
      g.save();g.globalAlpha*=Math.sin(r*Math.PI)*appear;point(g,r,px-d*30,py,17,1,'#f8ba82');g.restore();
    }
    if(t<.51){
      for(const k of [-1,1]){
        const q=168-seep(t)*204;
        g.save();g.translate(k<0?0:W,0);g.scale(k<0?1:-1,1);
        shape(g,'#512b3d',[-6,-12,q,-12,q-26,226,q-63,421,q-104,546,-6,546],'#c87758',2.2);
        shape(g,'#784153',[5,0,q-20,0,q-42,201,q-77,394,4,476]);g.restore();
      }
    }
    point(g,t,485,255,112,4.1,'#f8c77863');shade(g,'#2a182787');
  }
  const seep=t=>sweep(t,.10,.50);
  const cine=(p,cue,g)=>{
    const t=unit(cue.progress),alpha=sweep(t,0,.12)*(1-sweep(t,.85,1));if(alpha<=0||!Z.ready())return;
    const d=p.face<0?-1:1;
    g.save();
    try{
      if(t>.85){
        const f=sweep(t,.85,1);
        g.beginPath();g.rect(0,0,W,H);g.rect(0,H*(1-f)*.46,W,H*f);g.clip('evenodd');
      }
      g.globalAlpha*=alpha;
      (cue.slot==='ult'?hongwu:granary)(g,t,d);
    }finally{g.restore();}
  };
  cine.sound=cue=>{
    if(cue.slot==='beam'){
      noise(.23,.13,740,.9,'bandpass',0,.06,530);
      tone('triangle',143,68,.26,.26,.19,.08,.02);
      noise(.16,.26,410,1.2,'bandpass',.35,.09,259);
      arp([410,510,615],.07,.19,.13,'sine',.50,.10);
    }else{
      tone('triangle',336,275,.58,.25,.20,.19,.027);
      tone('sine',995,944,.49,.15,.22,.12,.02);
      for(const [delay,hz] of [[.51,138],[.71,178],[.94,116]]){
        tone('triangle',hz,hz*.5,.19,.21,delay,.12,.009);
        noise(.13,.22,810,1.35,'bandpass',delay+.05,.10,362);
      }
      arp([529,395,457],.105,.23,.10,'sine',1.05,.19);
    }
  };
  CINE_PROFILE.yuanzhang={beam:.91,ult:1.62};
  CINE_ART.yuanzhang=cine;
})();