const fs=require('node:fs'),vm=require('node:vm'),cp=require('node:child_process'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const root=__dirname,ctx=vm.createContext({console:{warn(){}},localStorage:{getItem:key=>key==='sdm-v1'?'broken JSON':JSON.stringify({notes:{'0-0':'recovered'}})}});
for(const file of ['data.js','upgrades.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
assert.equal(ctx.readStudyState().notes['0-0'],'recovered');
const report=[{test:'Corrupt local state recovers from backup',pass:true}];
for(let i=0;i<13;i++){
 const name=vm.runInContext('exercises['+i+'][0]',ctx),dir=fs.mkdtempSync(path.join(os.tmpdir(),'sdm-verify-'));
 try{
  fs.writeFileSync(path.join(dir,name+'.java'),ctx.javaSource(i,true));fs.writeFileSync(path.join(dir,'Tests.java'),ctx.testSource(i));
  const compile=cp.spawnSync('javac',[name+'.java','Tests.java'],{cwd:dir,encoding:'utf8',timeout:15000,windowsHide:true});
  if(compile.status!==0){report.push({test:name+' compilation',pass:false,output:compile.stderr});continue;}
  for(const scenario of ['basic','boundary']){const result=cp.spawnSync('java',['-Xmx128m','-cp',dir,'Tests',scenario],{cwd:dir,encoding:'utf8',timeout:10000,windowsHide:true});report.push({test:name+' '+scenario,pass:result.status===0,output:(result.stdout||'')+(result.stderr||'')});}
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
}
console.log(JSON.stringify(report,null,2));
process.exitCode=report.every(r=>r.pass)?0:1;
