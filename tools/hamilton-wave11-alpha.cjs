const fs=require('fs'),pp=require('puppeteer-core'),assert=require('node:assert/strict');
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await pg.goto(process.argv[2]); 
 await pg.evaluate(()=>warmCombatFighter('hamilton')); await pg.waitForFunction(()=>SPR.hamilton?.naturalWidth,{polling:50});
 await pg.setViewport({width:1250,height:455}); const out=await pg.evaluate(async()=>{
 const id='hamilton', result={roster:CLASS_ORDER.length,active:NW_RACING.active,body:[]};
 await warmCombatFighter(id);

 const native=ctx.drawImage.bind(ctx),lanes=['q','e','r','f','ult'];
 for(const lane of ['idle',...lanes]){
   toTitle();startTraining(id,true);const p=G.players[0],e=G.training.target,y=(GT+GB)/2; Object.assign(G.training,{invincible:false,freeEnergy:false,noCooldown:false,sparring:false,collapsed:true,level:1});
   Object.assign(p,{x:400,y,z:0,hp:600,maxHp:600,meter:245,state:'idle',t:0,inv:0,ultCool:0,cds:{},stun:0,barrier:0,buf:{}});
   Object.assign(e,{x:490,y,z:0,hp:600,maxHp:600,inv:0,state:'idle'});
   G.cineNext=0; G.hk=[]; sigOf(p).reset(p);
   if(lane!=='idle')p.buf[lane]=6;
   const frames=[];
   for(let i=0;i<105;i++){
    step();
    const drawn=[];
    ctx.drawImage=function(img,...args){
      if(img.src?.includes('/racing-art/hamilton/')||img.src?.includes('/spr/hamilton'))drawn.push({img,args,trans:this.getTransform().toString()});
      return native(img,...args);
    };
    drawSpritePlayer(p,0,SPR[id]);ctx.drawImage=native;
    const take=drawn.find(x=>lane==='idle'?x.img.src.endsWith('/spr/hamilton.webp'):x.img.src.endsWith('/'+({beam:'f',ult:'i'}[lane]||lane)+'.webp'));
    if(!take)continue;
    const {img,args,trans}=take, nm=new URL(img.src).pathname;
    const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const cx=c.getContext('2d');cx.drawImage(img,0,0);
    const data=cx.getImageData(0,0,c.width,c.height).data,box=[c.width,c.height,0,0];let n=0;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>=128){box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y);n++;}
    const w=args[2],h=args[3];
    result.body.push({lane,i,state:p.state,cast:p.cast,nm,dimensions:[c.width,c.height],args,trans,box,width:+((box[2]-box[0]+1)*w/c.width).toFixed(2),height:+((box[3]-box[1]+1)*h/c.height).toFixed(2),area:+(n*w*h/c.width/c.height).toFixed(1)});
    break;
   }
 }
 const c=document.createElement('canvas'); c.id='hamilton-proof';c.width=1220;c.height=400;c.style='position:fixed;inset:8px;z-index:999999';document.body.append(c);const x=c.getContext('2d');x.fillStyle='#162028';x.fillRect(0,0,c.width,c.height); x.font='15px Segoe UI';
 for(const [i,row] of result.body.entries()){const im=new Image();im.src=row.nm;await im.decode(); const left=i*200+100;x.fillStyle='#152f3a';x.fillRect(left-70,43,140,175);x.strokeStyle='#bdd9e3';x.beginPath();x.moveTo(left-70,175);x.lineTo(left+70,175);x.stroke();x.drawImage(im,left+row.args[0],175+row.args[1],row.args[2],row.args[3]);x.fillStyle='white';x.fillText(row.lane.toUpperCase()+' '+row.width+' x '+row.height,left-67,210);}
 return result;
 }); await (await pg.$("#hamilton-proof")).screenshot({path:process.env.LH_BODY_SHOT||'hamilton-wave11-body-comparison.png'}); console.log(JSON.stringify({out,errs},null,2));assert.ok(out.active);assert.equal(out.body.length,6);assert.deepEqual(errs,[]);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
