const http=require('node:http'), fs=require('node:fs'), os=require('node:os'), path=require('node:path'), cp=require('node:child_process');
const sandbox=require('./sandbox.cjs'),contracts=require('./contracts.cjs'); let running=0;
const root=__dirname, port=Number(process.env.PORT||3000);
const names=['ConfigRegistry','VendingMachine','Dispatcher','TicTacToe','ParkingLot','LruCache','TokenBucket','ExpenseManager','Elevator','SeatLock','Broker','ChessMove','HashRing'];
function run(cmd,args,cwd){return new Promise(resolve=>cp.execFile(cmd,args,{cwd,timeout:8000,maxBuffer:128*1024,windowsHide:true},(err,out,stderr)=>resolve({pass:!err,output:(out+stderr+(err&&!out&&!stderr?err.message:'')).slice(0,12000)})))}
http.createServer(async(req,res)=>{
 const send=(status,body,type='text/plain')=>{res.writeHead(status,{'Content-Type':type,'X-Content-Type-Options':'nosniff'});res.end(body)};
 if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host))return send(403,'Invalid host');
 if(req.method==='GET'&&req.url==='/api/sandbox')return send(200,JSON.stringify(await sandbox.available()),'application/json');
 if(req.method==='POST'&&req.url==='/api/run'){
  if(req.headers.origin && !['http://localhost:'+port,'http://127.0.0.1:'+port].includes(req.headers.origin))return send(403,'Invalid origin');
  if(!req.headers['content-type']?.startsWith('application/json'))return send(415,'JSON required');
  let body='';for await(const chunk of req){body+=chunk;if(body.length>100000){send(413,'Too large');return}}
  let dir,acquired=false;try{let {name,code}=JSON.parse(body);if(!names.includes(name)||typeof code!=='string')return send(400,'Invalid request');
 const status=await sandbox.available();if(!status.ready)return send(503,status.reason);if(running>=2)return send(429,'Two sandbox jobs are already running. Retry shortly.');running++;acquired=true;const tests=contracts.tests(contracts.index(name));
   dir=fs.mkdtempSync(path.join(os.tmpdir(),'sdm-'));fs.writeFileSync(path.join(dir,name+'.java'),code);fs.writeFileSync(path.join(dir,'Tests.java'),tests);
   const results=[];for(const scenario of ['basic','boundary']){const result=await sandbox.execute(dir,name,scenario);results.push({name:scenario==='basic'?'testBasicFlow':'testBoundaryAndConcurrency',...result});}
   return send(200,JSON.stringify(results),'application/json');
  }catch(e){return send(400,String(e.message))}finally{if(acquired)running--;if(dir)fs.rmSync(dir,{recursive:true,force:true})}
 }
 if(req.method!=='GET')return send(405,'Method not allowed');
 let file=({'/':'index.html','/index.html':'index.html','/style.css':'style.css','/app.js':'app.js','/data.js':'data.js','/upgrades.js':'upgrades.js','/enhancements.js':'enhancements.js','/completion.js':'completion.js','/cloud.js':'cloud.js'})[req.url.split('?')[0]];
 if(!file)return send(404,'Not found');let types={html:'text/html',css:'text/css',js:'text/javascript'};send(200,fs.readFileSync(path.join(root,file)),types[file.split('.').pop()]+'; charset=utf-8');
}).listen(port,'127.0.0.1',()=>console.log('System Design Mastery: http://localhost:'+port+'\nJava execution requires the isolated Docker runner. Host execution is disabled.'));




