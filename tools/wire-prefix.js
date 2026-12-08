const pw=require('puppeteer-core'),assert=require('node:assert/strict');
(async()=>{const b=await pw.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{const p=await b.newPage();
const read=async url=>{await p.goto(url);return await p.evaluate(()=>({k:HKK.slice(),c:CST.slice()}));};
const old=await read(process.argv[3]||'http://127.0.0.1:51930/'),next=await read(process.argv[2]||'http://127.0.0.1:51929/');
for(const key of ['k','c']){assert.deepEqual(next[key].filter((k,i,a)=>a.indexOf(k)!==i),old[key].filter((k,i,a)=>a.indexOf(k)!==i),'new duplicate wire kind '+key);const drift=old[key].map((x,i)=>[i,x,next[key][i]]).filter(([,a,b])=>a!==b);console.log(key,old[key].length,next[key].length,JSON.stringify(drift.slice(0,25)));assert.deepEqual(drift,[]);}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
