'use strict';
// Actual PostgreSQL-WASM policy/transactions; a claims stub is used only here.
// This does not test real Supabase Auth, mail, or browsers.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {PGlite}=require('@electric-sql/pglite');
const A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222',C='33333333-3333-4333-8333-333333333333';
(async()=>{
 const db=new PGlite();
 const claim=async(id,role='authenticated')=>{await db.exec('reset role; set role '+role);await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);};
 const call=async(sql,args=[]) => (await db.query('select '+sql+' as v',args)).rows[0].v;
 const fail=async(fn,code)=>assert.rejects(fn,{code});
 try{
  await db.exec(`
   create role anon;
   create role authenticated;
   create schema auth;
   create table auth.users(id uuid primary key, email_confirmed_at timestamptz, created_at timestamptz not null default now(), last_sign_in_at timestamptz);
   create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
  `);
  await db.query('insert into auth.users(id,email_confirmed_at) values ($1,now()),($2,now()),($3,null)',[A,B,C]);
  await db.exec(fs.readFileSync(path.join(__dirname,'../../supabase/migrations/20261212005100_player_profile.sql'),'utf8'));
  await db.exec(fs.readFileSync(path.join(__dirname,'../../supabase/migrations/20261212005200_guest_preferences.sql'),'utf8'));
  const get=()=>call('public.account_v1_get()');
  const guest={language:'en',volume:3,screenShake:true,damageNumbers:false};
  const preview=(s=guest,v=1)=>call('public.account_v1_guest_preview($1,$2)',[v,s]);
  const applyGuest=(r,ok=true,s=guest)=>call('public.account_v1_guest_apply(1,$1,$2,$3)',[s,r,ok]);
  const setup=(n,a)=>call('public.account_v1_setup($1,$2)',[n,a]);
  const update=(rev,n,vol=5)=>call('public.account_v1_update($1,$2,$3,$4,$5,$6,$7)',[rev,n,'bolt','zh',vol,false,true]);
  await claim('','anon');await fail(get,'42501');
  await claim(C);await fail(()=>setup('Unverified','leaf'),'42501');
  await claim('');await fail(get,'42501');
  await claim(A);assert.equal(await get(),null);
  const a=await setup('  Player A  ','leaf');assert.equal(a.userId,A);assert.equal(a.nickname,'Player A'); assert.equal(a.revision,'1');assert.equal(a.settings.volume,7);assert.equal(a.schemaVersion,1);
  assert.equal((await setup('Retry','star')).nickname,'Player A');
  const b0=await claim(B).then(get);assert.equal(b0,null);
  const b=await setup('Player B','star');assert.equal(b.userId,B);assert.equal(b.nickname,'Player B');
  await fail(()=>db.query('select * from account_private.profile'),'42501');
  await fail(()=>db.query("update account_private.profile set nickname='accidental direct write'"),'42501');
  const u=await update('1','Player Blue');assert.equal(u.status,'saved');assert.equal(u.account.userId,B);assert.equal(u.account.revision,'2');
  const stale=await update('1','Stale device');assert.equal(stale.status,'conflict');assert.equal(stale.account.nickname,'Player Blue');
  await fail(()=>update('2','Player B',11),'22023');
  await fail(()=>setup('X','invalid'),'22023');
  await fail(()=>update('2','<b>bad</b>'),'22023');
  await fail(()=>update('184467440737095516150','Player B'),'22023');
  await claim(A);assert.equal((await get()).nickname,'Player A');assert.equal((await get()).revision,'1');
  const rename=await update('1','Player A new');assert.equal(rename.account.userId,A);assert.equal(rename.account.settings.language,'zh');
  assert.equal((await get()).nickname,'Player A new');assert.equal('email' in rename.account,false);assert.equal('seeds' in rename.account,false);
  assert.equal((await preview()).status,'preview');
  assert.equal((await preview()).revision,'2');
  assert.equal((await get()).revision,'2'); // preview cannot write
  await fail(()=>preview({...guest,seeds:99999}),'22023');
  await fail(()=>preview(guest,2),'22023');
  await fail(()=>applyGuest('2',false),'22023');
  const gc=await update('2','Player A new');assert.equal(gc.account.revision,'3');
  assert.equal((await applyGuest('2')).status,'conflict');
  assert.equal((await applyGuest('3')).status,'imported');
  assert.equal((await applyGuest('3')).status,'already_imported');
  assert.equal((await get()).revision,'4');
  assert.deepEqual((await get()).settings,guest);
  await claim(B);assert.equal((await get()).nickname,'Player Blue');
  assert.equal((await preview()).status,'preview');
  assert.equal((await get()).revision,'2');
  await db.exec('reset role');await db.query('delete from auth.users where id=$1',[A]);
  assert.equal((await db.query('select count(*)::integer AS total from account_private.profile')).rows[0].total,1);
  await claim(A);await fail(get,'42501');
  console.log('PASS: two verified identities isolated; anon and unverified denied; direct table access denied; retry and stale writes protected; profile rename keeps UUID; delete cascade; guest preference preview, consent, stale and duplicate protection; no email or rewards surface.');
 }finally{await db.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
