/* Account adapter layer (Claude, 2026-12-12).
 * The UI only talks to window.SmogAccount. The backend (Codex) is plugged in through
 * lobby/account-config.js (project URL + publishable key). Until that exists the service is
 * reported as "not open yet" and the player stays a guest. Nothing here invents account data:
 * - guest data is read from this device and always labelled as device data;
 * - features whose server endpoints do not exist yet report 'unavailable';
 * - ?accountDemo=1 shows clearly-labelled sample data for design review only (never persisted).
 * API contract: docs/account-system-api.md (AccountV1, account_v1_* RPCs). */
(function(){
'use strict';
const params=new URLSearchParams(location.search);
const DEMO=params.get('accountDemo')==='1';
const AVATARS=Object.freeze(['default','leaf','bolt','flask','star']);   // server whitelist (account-system-api.md §2)
const NICK=/^[^\u0000-\u001f\u007f<>]{2,24}$/;
// Endpoints the server has not shipped yet (§3). The UI shows an honest "coming soon" state for these.
const FUTURE=Object.freeze(['progress','collections','matches','runs','deletion','roomSession']);
const listeners=new Set();
let S={service:'checking',mode:'guest',email:'',account:null,cloud:'off',cloudAt:0,demo:DEMO,error:null};
let client=null,ready=null;

const emit=()=>{for(const fn of listeners)try{fn(S);}catch(e){console.error(e);}};
const set=patch=>{S=Object.freeze({...S,...patch});emit();};
const fail=(code,extra)=>({ok:false,code,...extra});
const ok=data=>({ok:true,...data});

// ---- error normalisation: never show server text, map to stable codes the UI translates ----
function normal(err){
 if(!err)return fail('unknown');
 const status=Number(err.status||err.statusCode||0),code=String(err.code||'');
 if(err.name==='TypeError'||/fetch|network/i.test(String(err.message||'')))return fail('network');
 if(status===429||code==='429'||code==='over_request_rate_limit'||code==='over_email_send_rate_limit')return fail('rate');
 if(status===401||code==='session_expired'||code==='refresh_token_not_found')return fail('session');
 if(code==='email_not_confirmed')return fail('unverified');
 if(code==='invalid_credentials')return fail('credentials');
 if(code==='weak_password')return fail('weakPassword');
 if(code==='user_already_exists'||code==='email_exists')return fail('pending');   // do not reveal whether an email exists
 if(code==='42501')return fail('denied');
 if(code==='22023'||status===422||status===400)return fail('invalid');
 return fail('unknown');
}

// ---- device (guest) data: read only, always labelled as this device ----
function readJSON(key){try{return JSON.parse(localStorage.getItem(key));}catch{return null;}}
function device(){
 const rec=window.HqFieldRecords?.read?.()||{v:1,monsters:{},items:{}};
 const meta=readJSON('ssm_meta');
 return {source:'device',monsters:rec.monsters||{},items:Object.values(rec.items||{}).filter(x=>x&&typeof x.name==='string'),
  seeds:Number.isFinite(meta?.seeds)?meta.seeds:null};
}
// Only the four preference keys the server accepts may ever be offered for import (§2 migration).
function guestSettings(){
 const set=readJSON('ssm_set')||{};let lang=null;try{lang=localStorage.getItem('ssm_lang');}catch{}
 return {language:lang==='zh'?'zh':'en',volume:Math.max(0,Math.min(10,Math.round(Number(set.vol??7)))),
  screenShake:set.shake!==false,damageNumbers:set.nums!==false};
}

// ---- provider: Supabase (only when the owner has filled lobby/account-config.js) ----
async function boot(){
 if(DEMO)return demoBoot();
 const cfg=window.SMOG_ACCOUNT_CONFIG;
 if(!cfg||!cfg.url||!cfg.publishableKey){set({service:'unconfigured'});return;}
 try{
  const sdk=window.supabase?.createClient?window.supabase:await import(cfg.sdkUrl||'https://esm.sh/@supabase/supabase-js@2');
  client=sdk.createClient(cfg.url,cfg.publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}});
  client.auth.onAuthStateChange((event,session)=>{
   if(event==='PASSWORD_RECOVERY'){set({mode:'recovery',email:session?.user?.email||''});return;}
   if(event==='SIGNED_OUT'){set({mode:'guest',email:'',account:null,cloud:'off'});return;}
   if(session&&(event==='SIGNED_IN'||event==='INITIAL_SESSION'||event==='TOKEN_REFRESHED'))afterSession(session);
  });
  const {data}=await client.auth.getSession();
  set({service:'ready'});
  if(data?.session)await afterSession(data.session);
 }catch(e){console.warn('account service unreachable',e);set({service:'offline'});}
}
async function afterSession(session){
 if(S.mode==='recovery')return;
 const confirmed=!!session.user?.email_confirmed_at;
 if(!confirmed){set({mode:'pendingVerify',email:session.user?.email||''});return;}
 set({mode:'signedIn',email:session.user?.email||'',cloud:'syncing'});
 const r=await rpc('account_v1_get',{});
 if(!r.ok){set({cloud:'error',error:r.code});return;}
 set({account:r.data||null,cloud:r.data?'synced':'setup',cloudAt:Date.now(),error:null});
}
async function rpc(name,args){
 if(!client)return fail('unavailable');
 try{
  let {data,error}=await client.rpc(name,args);
  if(error&&Number(error.status)===401){await client.auth.refreshSession();({data,error}=await client.rpc(name,args));}   // refresh once (§2)
  if(error){const n=normal(error);if(n.code==='session')set({mode:'guest',account:null,cloud:'off',error:'session'});return n;}
  return ok({data});
 }catch(e){return normal(e);}
}
const need=()=>DEMO?fail('demo'):S.service!=='ready'?fail(S.service==='offline'?'network':'unavailable'):null;

const api={
 AVATARS,FUTURE,
 state:()=>S,
 on(fn){listeners.add(fn);fn(S);return()=>listeners.delete(fn);},
 ready:()=>ready||(ready=boot()),
 validNickname:n=>typeof n==='string'&&NICK.test(n.trim()),
 device,guestSettings,
 feature:name=>DEMO?'demo':FUTURE.includes(name)?'unavailable':S.service==='ready'?'ready':'unavailable',
 async signUp(email,password){
  const n=need();if(n)return n;
  const {data,error}=await client.auth.signUp({email,password,options:{emailRedirectTo:window.SMOG_ACCOUNT_CONFIG.redirectTo||location.origin+location.pathname}});
  if(error)return normal(error);
  if(data?.session)await afterSession(data.session);else set({mode:'pendingVerify',email});
  return ok({});
 },
 async resendVerification(){
  const n=need();if(n)return n;
  const {error}=await client.auth.resend({type:'signup',email:S.email});
  return error?normal(error):ok({});
 },
 async signIn(email,password){
  const n=need();if(n)return n;
  const {data,error}=await client.auth.signInWithPassword({email,password});
  if(error)return normal(error);
  await afterSession(data.session);return ok({});
 },
 async signOut(){
  if(DEMO){set({mode:'guest',account:null,cloud:'off'});return ok({});}
  if(!client)return fail('unavailable');
  const {error}=await client.auth.signOut({scope:'local'});   // this device only; guest data is kept
  set({mode:'guest',email:'',account:null,cloud:'off'});
  return error?normal(error):ok({});
 },
 async requestReset(email){
  const n=need();if(n)return n;
  const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:window.SMOG_ACCOUNT_CONFIG.redirectTo||location.origin+location.pathname});
  // Same result whether or not the email exists; only rate limits are surfaced.
  if(error&&normal(error).code==='rate')return fail('rate');
  return ok({});
 },
 async updatePassword(password){
  const n=need();if(n)return n;
  if(S.mode!=='recovery')return fail('denied');
  const {error}=await client.auth.updateUser({password});
  if(error)return normal(error);
  set({mode:'guest'});const {data}=await client.auth.getSession();if(data?.session)await afterSession(data.session);
  return ok({});
 },
 async setupProfile(nickname,avatarId){
  if(DEMO)return fail('demo');
  const r=await rpc('account_v1_setup',{p_nickname:nickname.trim(),p_avatar_id:avatarId});
  if(r.ok)set({account:r.data,cloud:'synced',cloudAt:Date.now()});
  return r;
 },
 async updateProfile(patch){
  if(DEMO)return fail('demo');
  const a=S.account;if(!a)return fail('not_initialized');
  set({cloud:'syncing'});
  const st=a.settings||{};
  const r=await rpc('account_v1_update',{p_expected_revision:a.revision,p_nickname:(patch.nickname??a.nickname).trim(),p_avatar_id:patch.avatarId??a.avatarId,
   p_language:patch.language??st.language,p_volume:patch.volume??st.volume,p_screen_shake:patch.screenShake??st.screenShake,p_damage_numbers:patch.damageNumbers??st.damageNumbers});
  if(!r.ok){set({cloud:'error'});return r;}
  const res=r.data||{};
  if(res.status==='saved'){set({account:res.account,cloud:'synced',cloudAt:Date.now()});return ok({status:'saved'});}
  if(res.status==='conflict'){set({cloud:'conflict'});return ok({status:'conflict',server:res.account});}
  set({cloud:'setup'});return ok({status:res.status||'unknown'});
 },
 acceptServer(account){set({account,cloud:'synced',cloudAt:Date.now()});},
 async guestPreview(){
  if(DEMO)return fail('demo');
  const r=await rpc('account_v1_guest_preview',{p_version:1,p_settings:guestSettings()});
  return r.ok?ok({result:r.data}):r;
 },
 async guestApply(revision){
  if(DEMO)return fail('demo');
  const r=await rpc('account_v1_guest_apply',{p_version:1,p_settings:guestSettings(),p_expected_revision:revision,p_confirm:true});
  if(r.ok&&r.data?.account)set({account:r.data.account,cloudAt:Date.now()});
  return r.ok?ok({result:r.data}):r;
 },
 // Future endpoints (§3) — not callable until Codex ships them. Kept here so the UI never fakes them.
 async progress(){return DEMO?ok({data:DEMO_DATA.progress}):fail('unavailable');},
 async collections(){return DEMO?ok({data:DEMO_DATA.collections}):fail('unavailable');},
 async matches(){return DEMO?ok({data:DEMO_DATA.matches}):fail('unavailable');},
 async activeRun(){return DEMO?ok({data:DEMO_DATA.run}):fail('unavailable');},
 async deleteAccount(){return fail('unavailable');}
};

// ---- design-review sample data (only with ?accountDemo=1, always bannered as sample) ----
const DEMO_DATA={
 account:{schemaVersion:1,userId:'demo',nickname:'示例玩家',avatarId:'leaf',registeredAt:'2026-12-01T10:00:00Z',lastLoginAt:'2026-12-12T09:00:00Z',revision:'3',settings:{language:'zh',volume:7,screenShake:true,damageNumbers:true}},
 progress:{chapters:[{ch:1,cleared:true,best:'08:41',hero:'wukong'},{ch:2,cleared:true,best:'11:02',hero:'tesla'},{ch:3,cleared:false,best:null,hero:null}],seeds:1240,
  growth:[{id:'hp',name:'生命强化',lv:3,max:5},{id:'energy',name:'能量回复',lv:2,max:5},{id:'luck',name:'遗物幸运',lv:1,max:3}]},
 matches:{pvp:[{mode:'FFA',result:'win',hero:'brucelee',kills:5,at:'2026-12-11T20:12:00Z'},{mode:'2v2',result:'loss',hero:'tesla',kills:2,at:'2026-12-11T19:40:00Z'},{mode:'FFA',result:'win',hero:'wukong',kills:4,at:'2026-12-10T22:05:00Z'}],
  heroes:[{hero:'wukong',pve:14,pvp:6},{hero:'tesla',pve:9,pvp:11},{hero:'brucelee',pve:3,pvp:8},{hero:'musk',pve:5,pvp:1}]},
 collections:{monsters:{gob:{seen:40,kills:38},blob:{seen:22,kills:22},bot:{seen:12,kills:9},baron:{seen:1,kills:1}},relics:['回弹齿轮','静电斗篷','时停怀表']},
 run:{chapter:2,stage:3,hero:'tesla',savedAt:'2026-12-12T08:55:00Z'}
};
function demoBoot(){set({service:'ready',mode:'signedIn',email:'demo@example.invalid',account:DEMO_DATA.account,cloud:'synced',cloudAt:Date.now()});}

window.SmogAccount=Object.freeze(api);
})();
