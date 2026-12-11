'use strict';
const {spawnSync}=require('node:child_process'),path=require('node:path');
const checks=['original-regression','browser','pve','visual','mobile','compact'];
if(process.argv.includes('--linked'))checks.push('online','teams');
let failed=false;
for(const id of checks){
 console.log('== '+id);
 const res=spawnSync(process.execPath,[path.join(__dirname,'nw-rally-'+id+'.js')],{stdio:'inherit'});
 if(res.error||res.status!==0)failed=true;
}
if(failed)process.exitCode=1;
