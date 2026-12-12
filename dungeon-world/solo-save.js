/* Solo dungeon campaign: local save slot (Claude, 2026-12-12).
 * One run per browser profile, kept in localStorage. No account, no cloud.
 * Record = {fmt, v, compat, sum, data}; sum is a FNV-1a hash of JSON(data), so a damaged or hand-edited
 * record is detected and never half-loaded. The previous good record of the same run is kept in a backup key
 * and used only when the main one is damaged.
 * Tabs: every write carries {runId, rev}. A tab may only write over the exact record it wrote last (same run,
 * same rev). If another tab resumed or replaced the run, this tab gets 'conflict' and stops saving, so an older
 * tab can never overwrite a newer save.
 * Crash safety: localStorage is flushed to disk lazily, so a browser crash can lose the last few writes. Every
 * successful write is mirrored to IndexedDB with durability 'strict' (on disk once the transaction completes);
 * read() takes whichever valid copy is newer. */
(function(){
'use strict';
const KEY='ssm_solo_save_v1',PREV='ssm_solo_save_v1_prev',ENDED='ssm_solo_save_v1_ended',FMT='smog-solo-save',V=1;
// Bump COMPAT when the dungeon generator or saved fields change in a way old saves cannot follow.
const COMPAT='campaign-1';
const TAB=Math.random().toString(36).slice(2,10);
let mine=null;            // {runId, rev} last written by this tab
let lost=null;            // set once another tab took over this run
const listeners=new Set();
// ---- IndexedDB mirror (crash-safe copy) ----
let idbRaw={main:null,prev:null},db=null;
const ready=new Promise(res=>{
 try{const rq=indexedDB.open('smog-solo-save',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('slot');
  rq.onsuccess=()=>{db=rq.result;try{const tx=db.transaction('slot','readonly'),st=tx.objectStore('slot');const a=st.get('main'),b=st.get('prev');tx.oncomplete=()=>{idbRaw={main:a.result??null,prev:b.result??null};res(true);};tx.onerror=tx.onabort=()=>res(false);}catch{res(false);}};
  rq.onerror=()=>res(false);}catch{res(false);}
});
function idbSet(main,prev){idbRaw={main,prev};if(!db)return;try{const tx=db.transaction('slot','readwrite',{durability:'strict'}),st=tx.objectStore('slot');main==null?st.delete('main'):st.put(main,'main');prev==null?st.delete('prev'):st.put(prev,'prev');}catch{}}
function newer(a,b){if(a.status!=='ok')return b.status==='ok'?b:a;if(b.status!=='ok')return a;const x=a.save,y=b.save;if(x.runId===y.runId)return y.rev>x.rev?b:a;return String(y.savedAt)>String(x.savedAt)?b:a;}

function fnv(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16);}
function store(){try{return window.localStorage;}catch{return null;}}
function decode(raw){
 if(raw==null)return {status:'none'};
 let rec;try{rec=JSON.parse(raw);}catch{return {status:'corrupt'};}
 if(!rec||rec.fmt!==FMT||typeof rec.data!=='object'||!rec.data)return {status:'corrupt'};
 if(rec.v!==V||rec.compat!==COMPAT)return {status:'incompatible',version:rec.v,compat:rec.compat};
 if(fnv(JSON.stringify(rec.data))!==rec.sum)return {status:'corrupt'};
 const d=rec.data;
 if(!d.runId||!Number.isFinite(d.rev)||!d.run||!d.dng||!d.player||!d.summary)return {status:'corrupt'};
 return {status:'ok',save:d};
}
// What the lobby and the dungeon see: {status:'none'|'ok'|'corrupt'|'incompatible', save?, fromBackup?}
function read(){
 const ls=store();if(!ls)return {status:'unavailable'};
 const ended=ls.getItem(ENDED),visible=raw=>{const r=decode(raw);return r.status==='ok'&&r.save.runId===ended?{status:'none'}:r;};
 const lsMain=visible(ls.getItem(KEY)),dbMain=visible(idbRaw.main);
 const main=lsMain.status==='none'&&dbMain.status!=='none'?dbMain:newer(lsMain,dbMain);
 if(main.status==='ok'||main.status==='none')return main;
 const prev=newer(visible(ls.getItem(PREV)),visible(idbRaw.prev));
 if(prev.status==='ok')return {...prev,fromBackup:true,mainStatus:main.status};
 return main;
}
function peek(){const r=read();return r.status==='ok'?{...r,summary:r.save.summary}:r;}
// claim:true = this tab starts or resumes a run and takes the slot over (the player confirmed replacing).
function write(data,{claim=false}={}){
 const ls=store();if(!ls)return {status:'failed',reason:'storage'};
 if((lost===data.runId&&!claim)||ls.getItem(ENDED)===data.runId)return {status:'conflict'};
 const cur=read(),raw=cur.status==='ok'&&!cur.fromBackup?ls.getItem(KEY):null,curRaw=cur.status==='ok'&&!cur.fromBackup?(decode(raw).status==='ok'&&decode(raw).save.rev===cur.save.rev?raw:idbRaw.main):null;
 if(!claim&&mine&&cur.status==='none')return {status:'conflict'};
 if(!claim&&cur.status==='ok'){
  const c=cur.save;
  if(!mine||c.runId!==mine.runId||c.rev!==mine.rev){lost=data.runId;emit({type:'conflict',runId:data.runId,by:c.tab});return {status:'conflict'};}
 }
 const rev=(cur.status==='ok'&&cur.save.runId===data.runId?cur.save.rev:(mine?.runId===data.runId?mine.rev:0))+1;
 const body={...data,rev,tab:TAB,savedAt:new Date().toISOString()};
 const s=JSON.stringify(body),rec=JSON.stringify({fmt:FMT,v:V,compat:COMPAT,sum:fnv(s),data:body});
 try{ls.setItem(KEY,rec);}catch(e){return {status:'failed',reason:e&&e.name==='QuotaExceededError'?'quota':'write'};}
 // keep the last good record of the same run as a backup; a different run's backup is dropped
 const keepPrev=cur.status==='ok'&&!cur.fromBackup&&cur.save.runId===data.runId?curRaw:null;
 try{if(keepPrev)ls.setItem(PREV,keepPrev);else ls.removeItem(PREV);}catch{}
 idbSet(rec,keepPrev);
 mine={runId:data.runId,rev};if(claim)lost=null;
 return {status:'ok',rev,savedAt:body.savedAt};
}
// The run ended (death, clear, abandoned): forget it so it can never be continued.
function remove(runId){
 const ls=store();if(!ls)return false;
 const cur=read();
 // Only the tab owning the matching revision may end the run.
 if(!runId||cur.status!=='ok'||lost===runId||mine?.runId!==runId||mine.rev!==cur.save.rev||cur.save.runId!==runId)return false;
 // A crash or another tab retaining its in-memory IDB result must not
 // bring back a completed run while the mirror's delete is pending.
 try{ls.setItem(ENDED,runId);ls.removeItem(KEY);ls.removeItem(PREV);}catch{return false;}
 idbSet(null,null);mine=null;return true;
}
function discardBroken(){const ls=store();if(ls){ls.removeItem(KEY);ls.removeItem(PREV);}idbSet(null,null);}
function emit(e){for(const f of listeners)try{f(e);}catch{}}
addEventListener('storage',e=>{
 if(e.key!==KEY||!mine)return;
 const cur=decode(e.newValue);
 if(cur.status==='none'){lost=mine.runId;idbRaw={main:null,prev:null};emit({type:'conflict',runId:mine.runId});return;}
 if(cur.status==='ok'&&(cur.save.runId!==mine.runId||cur.save.rev!==mine.rev)){lost=mine.runId;emit({type:'conflict',runId:mine.runId,by:cur.save.tab});}
});
window.SoloSave=Object.freeze({KEY,ready,read,peek,write,remove,discardBroken,tab:TAB,
 on(f){listeners.add(f);return()=>listeners.delete(f);},
 newRunId:()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),
 isLost:runId=>lost===runId});
})();
