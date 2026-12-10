'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pp=require('puppeteer-core');
const [hq,shared,gil,kobe,eight,ten,twelve,fourteen,sixteen,eighteen,twenty,twentyOne,mechanics,out]=process.argv.slice(2).map(x=>path.resolve(x));
const opts=[['hq',hq,53960,''],['shared-normal',shared,53960,''],['six',shared,53967,'private-six'],['gil',gil,53192,'gil'],['kobe',kobe,53188,'kobe'],['eight-off',eight,53967,''],['eight-six',eight,53967,'private-six'],['eight',eight,53967,'private-eight'],['eight-nonlocal',eight,53967,'private-eight'],['ten-off',ten,53967,''],['ten-six',ten,53967,'private-six'],['ten-eight',ten,53967,'private-eight'],['ten',ten,53967,'private-ten'],['ten-nonlocal',ten,53967,'private-ten'],['twelve-off',twelve,53967,''],['twelve-six',twelve,53967,'private-six'],['twelve-eight',twelve,53967,'private-eight'],['twelve-ten',twelve,53967,'private-ten'],['twelve',twelve,53967,'private-twelve'],['twelve-nonlocal',twelve,53967,'private-twelve'],['fourteen-off',fourteen,53967,''],['fourteen-six',fourteen,53967,'private-six'],['fourteen-eight',fourteen,53967,'private-eight'],['fourteen-ten',fourteen,53967,'private-ten'],['fourteen-twelve',fourteen,53967,'private-twelve'],['fourteen',fourteen,53967,'private-fourteen'],['fourteen-nonlocal',fourteen,53967,'private-fourteen'],['sixteen-off',sixteen,53967,''],['sixteen-six',sixteen,53967,'private-six'],['sixteen-eight',sixteen,53967,'private-eight'],['sixteen-ten',sixteen,53967,'private-ten'],['sixteen-twelve',sixteen,53967,'private-twelve'],['sixteen-fourteen',sixteen,53967,'private-fourteen'],['sixteen',sixteen,53967,'private-sixteen'],['sixteen-nonlocal',sixteen,53967,'private-sixteen'],['eighteen-off',eighteen,53967,''],['eighteen-six',eighteen,53967,'private-six'],['eighteen-eight',eighteen,53967,'private-eight'],['eighteen-ten',eighteen,53967,'private-ten'],['eighteen-twelve',eighteen,53967,'private-twelve'],['eighteen-fourteen',eighteen,53967,'private-fourteen'],['eighteen-sixteen',eighteen,53967,'private-sixteen'],['eighteen',eighteen,53967,'private-eighteen'],['eighteen-nonlocal',eighteen,53967,'private-eighteen'],['twenty-off',twenty,53967,''],['twenty-six',twenty,53967,'private-six'],['twenty-eight',twenty,53967,'private-eight'],['twenty-ten',twenty,53967,'private-ten'],['twenty-twelve',twenty,53967,'private-twelve'],['twenty-fourteen',twenty,53967,'private-fourteen'],['twenty-sixteen',twenty,53967,'private-sixteen'],['twenty-eighteen',twenty,53967,'private-eighteen'],['twenty',twenty,53967,'private-twenty'],['twenty-nonlocal',twenty,53967,'private-twenty'],['twentyOne-off',twentyOne,53967,''],['twentyOne-six',twentyOne,53967,'private-six'],['twentyOne-eight',twentyOne,53967,'private-eight'],['twentyOne-ten',twentyOne,53967,'private-ten'],['twentyOne-twelve',twentyOne,53967,'private-twelve'],['twentyOne-fourteen',twentyOne,53967,'private-fourteen'],['twentyOne-sixteen',twentyOne,53967,'private-sixteen'],['twentyOne-eighteen',twentyOne,53967,'private-eighteen'],['twentyOne-twenty',twentyOne,53967,'private-twenty'],['twentyOne',twentyOne,53967,'private-twenty-one'],['twentyOne-nonlocal',twentyOne,53967,'private-twenty-one'],['mechanics-off',mechanics,53967,''],['mechanics-six',mechanics,53967,'private-six'],['mechanics-eight',mechanics,53967,'private-eight'],['mechanics-ten',mechanics,53967,'private-ten'],['mechanics-twelve',mechanics,53967,'private-twelve'],['mechanics-fourteen',mechanics,53967,'private-fourteen'],['mechanics-sixteen',mechanics,53967,'private-sixteen'],['mechanics-eighteen',mechanics,53967,'private-eighteen'],['mechanics-twenty',mechanics,53967,'private-twenty'],['mechanics-twenty-one',mechanics,53967,'private-twenty-one'],['mechanics',mechanics,53967,'private-twenty-three-mechanics'],['mechanics-nonlocal',mechanics,53967,'private-twenty-three-mechanics']];
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'};
const keeps=(old,next)=>assert.deepEqual(next.slice(0,old.length),old);
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'}),sets={};
 try{
 for(const [label,root,port,flag] of opts){
   const p=await b.newPage(),err=[],origin='http://'+(label.endsWith('-nonlocal')?'candidate.invalid':'127.0.0.1')+':'+port;
   p.on('pageerror',e=>err.push(e.message));
   await p.setRequestInterception(true);
   p.on('request',async r=>{
    if(r.url().startsWith('data:'))return r.continue();
    if(!r.url().startsWith(origin+'/'))return r.abort();
    const n=new URL(r.url()).pathname, file=path.resolve(root,'.'+decodeURIComponent(n==='/'?'/index.html':n));
    if(!file.startsWith(root+path.sep))return r.abort();
    try{return await r.respond({status:200,contentType:mime[path.extname(file)]||'application/octet-stream',body:await fs.promises.readFile(file)});}
    catch{if(!r.isInterceptResolutionHandled())return r.respond({status:404,body:''});}
   });
   await p.goto(origin+'/?newKits='+flag,{waitUntil:'load'});
   sets[label]=await p.evaluate(()=>({fighters:CLASS_ORDER.slice(),cls:CLS_K.slice(),effect:HKK.slice(),cast:CST.slice(),kit:[typeof NW_GIL!=='undefined'&&NW_GIL.active,typeof NW_KOBE!=='undefined'&&NW_KOBE.active]}));
   assert.deepEqual(err,[]);
   await p.close();
 }
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(sets,null,2));
 assert.deepEqual(sets.ten.fighters.slice(59),['hamilton','verstappen']);
 assert.deepEqual(sets.ten.cls.slice(59),['hamilton','verstappen']);
 assert.deepEqual(sets.ten.effect.slice(278),['race-authored','race-ground']);
 assert.deepEqual(sets.ten.cast.slice(254),['rcPacer','rcPit','rcRadio','rcRain','rcBrake','rcInside','rcReturn','rcLock']);
 assert.deepEqual(sets.twelve.cls.slice(61),['lindan','leechongwei']);
 assert.deepEqual(sets.twelve.fighters.slice(61),['lindan','leechongwei']);
 assert.deepEqual(sets.twelve.effect.slice(280),['nw-rally-shuttle']);
 assert.deepEqual(sets.twelve.cast.slice(262),['nwLinQ','nwLinE','nwLinR','nwLinF','nwLeeQ','nwLeeE','nwLeeR','nwLeeF']);
 assert.deepEqual(sets.fourteen.cls.slice(63),['neymar','haaland']);
 assert.deepEqual(sets.fourteen.fighters.slice(63),['neymar','haaland']);
 assert.deepEqual(sets.fourteen.effect.slice(281),['fb-contact']);
 assert.deepEqual(sets.fourteen.cast.slice(270),['fbStep','fbCurve','fbRainbow','fbFeint','fbRun','fbOne','fbReturn','fbFar']);
 assert.deepEqual(sets.mechanics.cls.slice(72),['thor','tyson']);
 assert.deepEqual(sets.mechanics.fighters.slice(72),['thor','tyson']);
 assert.deepEqual(sets.mechanics.effect.slice(306),['nw-thor-hammer','tyson-txt']);
 assert.deepEqual(sets.mechanics.cast.slice(306),['nwThorQ','nwThorE','nwThorR','nwThorF','txHook','txSwing','txBody','txShift']);
 assert.deepEqual(sets.twentyOne.cls.slice(71),['zhugeliang']);
 assert.deepEqual(sets.twentyOne.fighters.slice(71),['zhugeliang']);
 assert.deepEqual(sets.twentyOne.effect.slice(304),['zhuge-floor','zhuge-front']);
 assert.deepEqual(sets.twentyOne.cast.slice(302),['zgOx','zgFlags','zgWind','zgFire']);
 assert.deepEqual(sets.twenty.cls.slice(69),['lightyagami','laojun']);
 assert.deepEqual(sets.twenty.fighters.slice(69),['lightyagami','laojun']);
 assert.deepEqual(sets.twenty.effect.slice(301),['nw-light-paper','nw-lao-furnace','nw-lao-front']);
 assert.deepEqual(sets.twenty.cast.slice(294),['nwLightQ','nwLightE','nwLightR','nwLightF','nwLaoQ','nwLaoE','nwLaoR','nwLaoF']);
 assert.deepEqual(sets.eighteen.cls.slice(67),['rock','arnold']);
 assert.deepEqual(sets.eighteen.fighters.slice(67),['rock','arnold']);
 assert.deepEqual(sets.eighteen.cast.slice(286),['rkShoulder','rkWhip','rkBrace','rkDrop','arCheck','arDolly','arStation','arLift']);
 assert.deepEqual(sets.eighteen.effect.slice(284),['rk-slide','rk-shoulder-hit','rk-rope','rk-whip-hit','rk-brace','rk-brace-hit','rk-heat','rk-drop','rk-ring','rk-elbow','ar-punch','ar-dolly','ar-sandbags','ar-scuff','ar-wave','ar-last','ar-ready']);
 assert.deepEqual(sets.sixteen.cls.slice(65),['homelander','saitama']);
 assert.deepEqual(sets.sixteen.fighters.slice(65),['homelander','saitama']);
 assert.deepEqual(sets.sixteen.effect.slice(282),['hl-art','fists-txt']);
 assert.deepEqual(sets.sixteen.cast.slice(278),['hlDive','hlTap','hlGuard','hlVent','saOne','saRush','saSide','saAir']);
 const base=sets['shared-normal'],pub=sets.hq,six=sets.six;
 assert.deepEqual([base.fighters.length,base.cls.length,base.effect.length,base.cast.length],[51,51,266,222]);
 assert.deepEqual([six.fighters.length,six.cls.length,six.effect.length,six.cast.length],[57,57,276,246]);
 assert.deepEqual(sets.eight.fighters.slice(57),['gilgamesh','kobe']);
 assert.deepEqual(sets.eight.cls.slice(57),['gilgamesh','kobe']);
 assert.deepEqual(sets.eight.effect.slice(276),['nw-gil-treasury','nw-kobe-shot']);
 assert.deepEqual(sets.eight.cast.slice(246),['nwGilQ','nwGilE','nwGilR','nwGilF','nwKobeQ','nwKobeE','nwKobeR','nwKobeF']);
 for(const a of ['fighters','effect','cast','cls']){
   assert.deepEqual(pub[a],base[a]); assert.deepEqual(sets['eight-off'][a],base[a]); assert.deepEqual(sets['eight-six'][a],six[a]); assert.deepEqual(sets['eight-nonlocal'][a],base[a]); keeps(six[a],sets.eight[a]);
   if(a==='fighters'||a==='cls')assert.deepEqual(six[a].filter(k=>base[a].includes(k)),base[a]);else keeps(base[a],six[a]);
   assert.deepEqual(sets['ten-off'][a],base[a]); assert.deepEqual(sets['ten-six'][a],six[a]); assert.deepEqual(sets['ten-eight'][a],sets.eight[a]); assert.deepEqual(sets['ten-nonlocal'][a],base[a]); keeps(sets.eight[a],sets.ten[a]);
   assert.deepEqual(sets['twelve-off'][a],base[a]); assert.deepEqual(sets['twelve-six'][a],six[a]); assert.deepEqual(sets['twelve-eight'][a],sets.eight[a]); assert.deepEqual(sets['twelve-ten'][a],sets.ten[a]); assert.deepEqual(sets['twelve-nonlocal'][a],base[a]); keeps(sets.ten[a],sets.twelve[a]);
   assert.deepEqual(sets['fourteen-off'][a],base[a]); assert.deepEqual(sets['fourteen-six'][a],six[a]); assert.deepEqual(sets['fourteen-eight'][a],sets.eight[a]); assert.deepEqual(sets['fourteen-ten'][a],sets.ten[a]); assert.deepEqual(sets['fourteen-twelve'][a],sets.twelve[a]); assert.deepEqual(sets['fourteen-nonlocal'][a],base[a]); keeps(sets.twelve[a],sets.fourteen[a]);
   assert.deepEqual(sets['sixteen-off'][a],base[a]); assert.deepEqual(sets['sixteen-six'][a],six[a]); assert.deepEqual(sets['sixteen-eight'][a],sets.eight[a]); assert.deepEqual(sets['sixteen-ten'][a],sets.ten[a]); assert.deepEqual(sets['sixteen-twelve'][a],sets.twelve[a]); assert.deepEqual(sets['sixteen-fourteen'][a],sets.fourteen[a]); assert.deepEqual(sets['sixteen-nonlocal'][a],base[a]); keeps(sets.fourteen[a],sets.sixteen[a]);
   assert.deepEqual(sets['eighteen-off'][a],base[a]); assert.deepEqual(sets['eighteen-nonlocal'][a],base[a]); assert.deepEqual(sets['eighteen-six'][a],sets.six[a]); assert.deepEqual(sets['eighteen-eight'][a],sets.eight[a]); assert.deepEqual(sets['eighteen-ten'][a],sets.ten[a]); assert.deepEqual(sets['eighteen-twelve'][a],sets.twelve[a]); assert.deepEqual(sets['eighteen-fourteen'][a],sets.fourteen[a]); assert.deepEqual(sets['eighteen-sixteen'][a],sets.sixteen[a]); keeps(sets.sixteen[a],sets.eighteen[a]);
   assert.deepEqual(sets['twenty-off'][a],base[a]); assert.deepEqual(sets['twenty-nonlocal'][a],base[a]); assert.deepEqual(sets['twenty-six'][a],sets.six[a]); assert.deepEqual(sets['twenty-eight'][a],sets.eight[a]); assert.deepEqual(sets['twenty-ten'][a],sets.ten[a]); assert.deepEqual(sets['twenty-twelve'][a],sets.twelve[a]); assert.deepEqual(sets['twenty-fourteen'][a],sets.fourteen[a]); assert.deepEqual(sets['twenty-sixteen'][a],sets.sixteen[a]); assert.deepEqual(sets['twenty-eighteen'][a],sets.eighteen[a]); keeps(sets.eighteen[a],sets.twenty[a]);
   assert.deepEqual(sets['twentyOne-off'][a],base[a]); assert.deepEqual(sets['twentyOne-nonlocal'][a],base[a]); assert.deepEqual(sets['twentyOne-six'][a],sets.six[a]); assert.deepEqual(sets['twentyOne-eight'][a],sets.eight[a]); assert.deepEqual(sets['twentyOne-ten'][a],sets.ten[a]); assert.deepEqual(sets['twentyOne-twelve'][a],sets.twelve[a]); assert.deepEqual(sets['twentyOne-fourteen'][a],sets.fourteen[a]); assert.deepEqual(sets['twentyOne-sixteen'][a],sets.sixteen[a]); assert.deepEqual(sets['twentyOne-eighteen'][a],sets.eighteen[a]); assert.deepEqual(sets['twentyOne-twenty'][a],sets.twenty[a]); keeps(sets.twenty[a],sets.twentyOne[a]);
   assert.deepEqual(sets['mechanics-off'][a],base[a]); assert.deepEqual(sets['mechanics-nonlocal'][a],base[a]); assert.deepEqual(sets['mechanics-six'][a],sets.six[a]); assert.deepEqual(sets['mechanics-eight'][a],sets.eight[a]); assert.deepEqual(sets['mechanics-ten'][a],sets.ten[a]); assert.deepEqual(sets['mechanics-twelve'][a],sets.twelve[a]); assert.deepEqual(sets['mechanics-fourteen'][a],sets.fourteen[a]); assert.deepEqual(sets['mechanics-sixteen'][a],sets.sixteen[a]); assert.deepEqual(sets['mechanics-eighteen'][a],sets.eighteen[a]); assert.deepEqual(sets['mechanics-twenty'][a],sets.twenty[a]); assert.deepEqual(sets['mechanics-twenty-one'][a],sets.twentyOne[a]); keeps(sets.twentyOne[a],sets.mechanics[a]);
   const suffix=sets.eight[a].slice(six[a].length);assert.equal(new Set(suffix).size,suffix.length); for(const id of suffix)assert.ok(!six[a].includes(id),a+':'+id);
 }
 for(const [key,cls,fx,casts] of [['gil','gilgamesh','nw-gil-treasury',['nwGilQ','nwGilE','nwGilR','nwGilF']],['kobe','kobe','nw-kobe-shot',['nwKobeQ','nwKobeE','nwKobeR','nwKobeF']]]) {
   assert.ok(sets[key].fighters.includes(cls));assert.ok(sets.eight.fighters.includes(cls));
   assert.equal(sets[key].effect.filter(f=>f===fx).length,1);
   for(const k of casts)assert.ok(sets[key].cast.includes(k)&&!six.cast.includes(k));
   assert.ok(!six.effect.includes(fx));
 }
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(sets,null,2));
 for(const [id,row] of Object.entries(sets)){
   console.log(id, row.fighters.length,row.cls.length,row.effect.length, row.cast.length, 'effects added/non-public',row.effect.map((v,j)=>[v,j]).filter(([v])=>!base.effect.includes(v)), 'private casts',row.cast.map((v,j)=>[v,j]).filter(([v])=>!base.cast.includes(v)));
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
