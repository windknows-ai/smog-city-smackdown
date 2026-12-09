/* A local, read-only log of events already settled by the connected dungeon. */
(function(){
'use strict';
const key='ssm_hq_records_v1', params=new URLSearchParams(location.search);
const tracking=params.get('soloDungeon')==='1'&&params.get('fromInteractiveLobby')==='1';
const hub=params.get('interactiveLobby')==='1';
if(!tracking&&!hub)return;
const safeKinds=new Set(['gear','heal','energy','scroll','bless']);
function read(){
 try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data&&data.v===1&&typeof data.monsters==='object'&&data.monsters&&!Array.isArray(data.monsters)&&typeof data.items==='object'&&data.items&&!Array.isArray(data.items))return data;
 }catch{}
 return {v:1,monsters:{},items:{}};
}
function update(fn){
 if(!tracking)return;
 try{const data=read();if(fn(data))localStorage.setItem(key,JSON.stringify(data));}catch{}
}
function enemy(type,field){
 if(!/^[a-z]+$/.test(type)||!['seen','kills'].includes(field))return;
 update(data=>{
  const raw=Object.hasOwn(data.monsters,type)?data.monsters[type]:null;
  const entry=raw&&typeof raw==='object'?raw:{seen:0,kills:0};
  entry[field]=Math.min(999999,(Number(entry[field])||0)+1);
  data.monsters[type]=entry;return true;
 });
}
function receipt(kind,name,amount,tier,stat,source='pickup'){
 if(!safeKinds.has(kind)||typeof name!=='string'||!Number.isFinite(amount)||amount<=0)return;
 const id=JSON.stringify([kind,name.slice(0,100),tier,source]);
 update(data=>{
  const previous=data.items[id]||{};
  data.items[id]={kind,name:name.slice(0,100),tier,stat,source,
   amount:Math.min(1e9,(Number(previous.amount)||0)+amount),count:Math.min(999999,(Number(previous.count)||0)+1)};
  const ids=Object.keys(data.items);if(ids.length>100)delete data.items[ids[0]];
  return true;
 });
}
window.HqFieldRecords=Object.freeze({read,enemy,receipt});
})();

