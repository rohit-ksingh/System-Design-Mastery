'use strict';
// Integration checks require a running Linux Docker engine and the JDK image.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),vm=require('node:vm');
const sandbox=require('./sandbox.cjs');
(async()=>{
 const status=await sandbox.available();
 if(!status.ready){console.log(JSON.stringify({status:'BLOCKED',reason:status.reason},null,2));process.exitCode=2;return;}
 const ctx=vm.createContext({});for(const f of ['data.js','upgrades.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx);
 const results=[];
 async function check(name,source,harness,scenario,expected=true){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sdm-isolation-'));try{fs.writeFileSync(path.join(dir,name+'.java'),source);fs.writeFileSync(path.join(dir,'Tests.java'),harness);const r=await sandbox.execute(dir,name,scenario);results.push({test:name+' '+scenario,pass:r.pass===expected,...r,pass:r.pass===expected});}finally{fs.rmSync(dir,{recursive:true,force:true});}}
 for(let i=0;i<13;i++){const name=vm.runInContext('exercises['+i+'][0]',ctx);for(const scenario of ['basic','boundary'])await check(name,ctx.javaSource(i,true),ctx.testSource(i),scenario);}
 await check('Probe','public class Probe {}',`import java.nio.file.*; import java.net.*;
 public class Tests {public static void main(String[] args)throws Exception{
 if(!System.getProperty("user.name").equals("nobody"))throw new AssertionError("non-root user");
 for(String p:new String[]{"/forbidden","/src/forbidden"}){boolean denied=false;try{Files.writeString(Path.of(p),"x");}catch(java.io.IOException e){denied=true;}if(!denied)throw new AssertionError("write allowed: "+p);}
 try(Socket s=new Socket()){s.connect(new InetSocketAddress("1.1.1.1",443),1000);throw new AssertionError("network allowed");}catch(java.io.IOException expected){}
 if(Files.exists(Path.of("/var/run/docker.sock")))throw new AssertionError("Docker socket exposed");
 Files.writeString(Path.of("/work/allowed"),"temporary");System.out.println("PASS filesystem, network, user and scratch boundaries");}}
 `,'basic');
 await check('Deadline','public class Deadline {}','public class Tests {public static void main(String[] a){while(true){Thread.onSpinWait();}}}','basic',false);
 const timeout=results.at(-1);timeout.pass=timeout.pass&&timeout.output.includes('deadline');
 await check('OutputLimit','public class OutputLimit {}','public class Tests {public static void main(String[] a){while(true)System.out.println("x".repeat(1000));}}','basic',false);
 const output=results.at(-1);output.pass=output.pass&&output.output.includes('Output limit');
 console.log(JSON.stringify(results,null,2));process.exitCode=results.every(x=>x.pass)?0:1;
})().catch(e=>{console.error(e);process.exitCode=1;});
