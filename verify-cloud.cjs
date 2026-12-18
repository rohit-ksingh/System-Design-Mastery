'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process');
const ctx=vm.createContext({lld:()=>''});for(const f of ['data.js','upgrades.js','cloud.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx);
let failures=0;for(let i=0;i<13;i++)for(const scenario of ['basic','boundary']){
 const name=vm.runInContext('exercises['+i+'][0]',ctx),dir=fs.mkdtempSync(path.join(os.tmpdir(),'sdm-cloud-check-'));
 try{fs.writeFileSync(path.join(dir,'prog.java'),ctx.wandboxSource(i,ctx.javaSource(i,true),scenario));const compile=cp.spawnSync('javac',['prog.java'],{cwd:dir,encoding:'utf8',timeout:15000});const run=compile.status===0?cp.spawnSync('java',['-cp',dir,'prog'],{cwd:dir,encoding:'utf8',timeout:15000}):compile;
 const pass=run.status===0&&/^PASS /m.test(run.stdout||'');console.log(JSON.stringify({name,scenario,pass,error:pass?undefined:run.stderr}));if(!pass)failures++;
 }finally{fs.rmSync(dir,{recursive:true,force:true});}}
process.exitCode=failures?1:0;
