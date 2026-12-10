'use strict';
const assert=require('node:assert/strict'),pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const base=process.env.CAP_ORIGIN||'http://127.0.0.1:53927/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--host-resolver-rules=MAP candidate.invalid 127.0.0.1','--no-proxy-server']});
 try {
  const sixth=process.env.NW_TEST_KIT==='private-six';
  const fifth=sixth||process.env.NW_TEST_KIT==='private-five';
  const fourth=fifth||process.env.NW_TEST_KIT==='private-four';
  const triple=fourth||process.env.NW_TEST_KIT==='captain-iron-strange';
  const query='?newKits='+ (sixth?'private-six':fifth?'private-five':fourth?'private-four':triple?'captain-iron-strange':'captain-iron');
  const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  const read=async url=>{
   assert.equal((await p.goto(url,{waitUntil:'domcontentloaded'})).status(),200);
   return p.evaluate(()=>({ids:ROSTER.map(r=>r.id),classOrder:CLASS_ORDER.slice(),fx:HKK.slice(),late:HK_LATE.slice(),skills:CST.slice(),
    sample:Object.fromEntries(['ranger','musk','tesla','wukong'].map(id=>[id,CLASSES[id]?.sk?.map(skill=>skill.slice(0,3))])),
    kit:[NW_CAP.active,NW_IRON.active,NW_STRANGE.active,NW_HARRY.active,NW_DUMBLE.active,NW_LUFFY.active]}));
  };
  const old=await read(base);
  assert.equal(old.ids.length,51);assert.deepEqual(old.kit,[false,false,false,false,false,false]);
  const both=await read(base+query);
  assert.deepEqual(both.kit,[true,true,triple,fourth,fifth,sixth]);assert.equal(both.ids.length,sixth?57:fifth?56:fourth?55:triple?54:53);
  const added=id=>id==='captain'||id==='ironman'||(triple&&id==='doctorstrange')||(fourth&&id==='harrypotter')||(fifth&&id==='dumbledore')||(sixth&&id==='luffy');
  assert.deepEqual(both.ids.filter(id=>!added(id)),old.ids);
  assert.deepEqual(both.classOrder.filter(id=>!added(id)),old.classOrder);
  const effects=['cap-shield','cap-defence','cap-sweep','iron-device','iron-line',...(triple?['strange-gate','strange-lane']:[]),...(fourth?['harry-magic']:[]),...(fifth?['dd-phoenix']:[]),...(sixth?['nw-luffy-rubber']:[])];
  assert.deepEqual(both.fx.slice(0,old.fx.length),old.fx);
  assert.deepEqual(both.fx.slice(old.fx.length).sort(),effects.slice().sort());
  assert.deepEqual(both.late,old.late);assert.deepEqual(both.skills.slice(0,old.skills.length),old.skills);
  assert.deepEqual(both.skills.slice(old.skills.length),['capreturn','capcover','capguard','capcounter','ironRelay','ironAnchor','ironPlate','ironCross',...(triple?['strangeGate','strangeBind','strangeRetreat','strangeFold']:[]),...(fourth?['hpDisarm','hpPetrify','hpWard','hpStag']:[]),...(fifth?['ddFeather','ddHearth','ddCover','ddFlyby']:[]),...(sixth?['nwLuffyQ','nwLuffyE','nwLuffyR','nwLuffyF']:[])]);
  assert.deepEqual(both.sample,old.sample);
  const publicHost=base.replace('127.0.0.1','candidate.invalid');
  assert.notEqual(publicHost,base);
  assert.deepEqual(await read(publicHost+query),old);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({old:old.ids.length,pair:both.ids.length,legacyEffectCodes:old.fx.length,newEffects:effects,nonLoopback:51}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
