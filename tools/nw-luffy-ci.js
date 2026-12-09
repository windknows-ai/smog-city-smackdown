'use strict';
const {spawnSync}=require('node:child_process'),path=require('node:path');
const tests=['training','pve','original-regression','visual','compact',...(process.argv.includes('--linked')?['online']:[])];
for(const test of tests){
 const child=spawnSync(process.execPath,[path.join(__dirname,'nw-luffy-'+test+'.js')],{stdio:'inherit'});
 if(child.status!==0){if(child.error)console.error(child.error);process.exit(child.status||1);}
}
console.log('PASS '+tests.length+' Luffy candidate suites');
