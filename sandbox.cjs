'use strict';
const {spawn,execFile}=require('node:child_process');
const crypto=require('node:crypto');
const IMAGE=process.env.SDM_SANDBOX_IMAGE||'eclipse-temurin:21-jdk-jammy';
function docker(args,timeout=10000){return new Promise(resolve=>execFile('docker',args,{timeout,windowsHide:true,maxBuffer:65536},(error,stdout,stderr)=>resolve({pass:!error,output:stdout+stderr})));}
async function available(){const info=await docker(['info','--format','{{.OSType}}']);if(!info.pass||info.output.trim()!=='linux')return {ready:false,reason:'Docker Linux engine is unavailable. Start Docker Desktop with Linux containers.'};const image=await docker(['image','inspect',IMAGE,'--format','{{.Id}}']);return image.pass?{ready:true,image:IMAGE}:{ready:false,reason:'Sandbox image is missing. Run docker pull '+IMAGE};}
async function execute(dir,name,scenario){
 const container='sdm-'+crypto.randomUUID();
 const args=['run','--rm','--name',container,'--network','none','--read-only','--user','65534:65534','--cap-drop','ALL','--security-opt','no-new-privileges','--pids-limit','192','--memory','512m','--memory-swap','512m','--cpus','1','--ulimit','nofile=256:256','--mount','type=bind,source='+dir+',target=/src,readonly','--tmpfs','/work:rw,nosuid,nodev,noexec,size=67108864,mode=1777','--tmpfs','/tmp:rw,nosuid,nodev,noexec,size=16777216,mode=1777','--workdir','/work',IMAGE,'sh','-c','javac -J-Xmx128m -proc:none -d /work /src/'+name+'.java /src/Tests.java && java -Xmx128m -XX:ActiveProcessorCount=1 -cp /work Tests '+scenario];
 const started=Date.now();let output='',timedOut=false,overflow=false;
 return new Promise(resolve=>{
  const child=spawn('docker',args,{windowsHide:true,stdio:['ignore','pipe','pipe']});
  let settled=false;
  const finish=async(pass)=>{if(settled)return;settled=true;clearTimeout(timer);await docker(['rm','-f',container]);resolve({pass:pass&&!timedOut&&!overflow,ms:Date.now()-started,output:output+(timedOut?'\nSandbox exceeded 20-second deadline.':'')+(overflow?'\nOutput limit exceeded.':''),isolation:'docker'});};
  const stop=()=>{docker(['kill',container]).finally(()=>child.kill());};
  const timer=setTimeout(()=>{timedOut=true;stop();},20000);
  const capture=data=>{output+=data.toString();if(Buffer.byteLength(output)>65536){output=output.slice(0,60000);overflow=true;stop();}};
  child.stdout.on('data',capture);child.stderr.on('data',capture);child.on('error',error=>{output+=error.message;finish(false)});child.on('close',code=>finish(code===0));
 });
}
module.exports={available,execute,IMAGE};
