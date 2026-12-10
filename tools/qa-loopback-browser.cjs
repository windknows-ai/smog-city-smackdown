'use strict';
// Local-only test bootstrap; never required by the game/server or included in a deployment.
const Module=require('node:module'),open=Module._load,wrapped=new WeakMap();
const isolated='MAP candidate.invalid 127.0.0.1, MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1';
const testRelay=process.env.SMOG_QA_LINKED==='1'
 ? ', EXCLUDE smog-city-relay.smogcity.workers.dev, EXCLUDE 0.peerjs.com' : '';
function launchArgs(options={}) {
 return {...options,args:[...(options.args||[]).filter(x=>!/^--(?:host-resolver-rules|no-proxy-server)(?:=|$)/.test(x)),
 '--host-resolver-rules='+isolated+testRelay,'--no-proxy-server','--disable-background-networking']};
}
function guardApi(target){
 if(!wrapped.has(target))wrapped.set(target,new Proxy(target,{get(obj,key,ref){
   if(key==='launch')return options=>obj.launch(launchArgs(options));
   if(key==='connect')return ()=>{throw Error('QA bootstrap will not attach to an unguarded browser');};
   if(key==='default'&&obj.default&&typeof obj.default.launch==='function')return guardApi(obj.default);
   if(['chromium','firefox','webkit'].includes(key)&&obj[key]&&typeof obj[key].launch==='function'){
      if(key!=='chromium')return new Proxy(obj[key],{get(){throw Error('QA guard currently supports Chromium only');}});
      return guardApi(obj[key]);
   }
   return Reflect.get(obj,key,ref);
 }}));
 return wrapped.get(target);
}
Module._load=function(request,...args){
 const out=open.call(this,request,...args);
 return /^(puppeteer(?:-core)?|playwright(?:-core)?)$/.test(request)?guardApi(out):out;
};
