const assert = require('node:assert/strict');
const puppeteer = require('puppeteer-core');
(async()=>{
  const b = await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  try{
    const pg=await b.newPage(); const errs=[];
    pg.on('pageerror',e=>errs.push(e.message));
    await pg.goto(process.argv[2]||'http://127.0.0.1:51930/');
    assert.equal(await pg.evaluate(()=>typeof WUKONG_CINEMA),'object','missing independent Wukong F/Ultimate cinematics');
    await pg.waitForFunction(()=>['wu-hair-cast','wu-double-rush','wu-heaven-raise','wu-heaven-slam','wu-staff','wu-nimbus'].every(fxOk));
    const result=await pg.evaluate(()=>{
      const cv=document.createElement('canvas');cv.width=960;cv.height=540;const g=cv.getContext('2d');
      const actor={x:480,y:395,z:0,face:1,cls:'wukong'};
      const regular=[],sig=[];
      const images=(k,...args)=>drawWithImage(k,...args);
      function drawWithImage(k,x,y,w,h){
        const im=FXI[k];if(!im)return false;
        g.drawImage(im,x,y,w,h);return true;
      }
      const api={g,w:960,h:540,actor,image:images,ready: k=>!!FXI[k]};
      for(const slot of ['beam','ult']){
        for(const t of [0,.16,.38,.63,.84,1]){
          g.clearRect(0,0,960,540); const layers=WUKONG_CINEMA.draw(api,slot,t);
          const data=g.getImageData(0,0,960,540).data;let alpha=0,warm=0,hash=0,opaque=0;
          for(let i=0;i<data.length;i+=4){if(data[i+3])alpha++;if(data[i]>160&&data[i+1]>60&&data[i+3]>55)warm++;
            if(data[i+3]>242)opaque++;hash=(Math.imul(hash,31)+(data[i]<<8)+data[i+2]+data[i+3])|0;}
          sig.push({slot,t,alpha,warm,hash,opaque,layers});regular.push({slot,t,transform:g.getTransform().isIdentity,opacity:g.globalAlpha});
        }
      }
      return {regular,sig,duration:[WUKONG_CINEMA.profile.beam,WUKONG_CINEMA.profile.ult]};
    });
    for(const s of result.regular){assert(s.transform);assert.equal(s.opacity,1);}
    for(const slot of ['beam','ult']){
      const cuts=result.sig.filter(s=>s.slot===slot);
      assert(cuts.every(s=>s.t===0||s.t===1||s.warm>600&&s.layers>=3),JSON.stringify(cuts));
      assert.equal(new Set(cuts.slice(1,-1).map(s=>s.hash)).size,4);
      assert(cuts.find(s=>s.t===1).opaque<100,'cut must ease back into fight');
    }
    assert.notEqual(result.sig[3].hash,result.sig[9].hash);
    assert(result.duration[0]>=.5&&result.duration[0]<=1.2);
    assert(result.duration[1]>=1.2&&result.duration[1]<=2.5);
    assert.deepEqual(errs,[]);
    console.log('PASS F and Ultimate distinct staged in-game painting, 12 canvas frames, original context restored');
    console.log(JSON.stringify(result));
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
