'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=__dirname,elements=new Map(),storage=new Map();
const element=id=>{if(!elements.has(id))elements.set(id,{value:'',innerHTML:'',textContent:''});return elements.get(id);};
const ctx=vm.createContext({console,Date,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},document:{getElementById:element},setInterval:()=>1,clearInterval(){}});
for(const f of ['data.js','upgrades.js','app.js','enhancements.js','completion.js']){let s=fs.readFileSync(path.join(root,f),'utf8');s=s.replace(/^sidebar\(\);render\(\);\s*$/mg,'').replace(/^render\(\);\s*$/mg,'');vm.runInContext(s,ctx);}
const run=s=>vm.runInContext(s,ctx),report=[];
function test(name,fn){try{fn();report.push({test:name,pass:true});}catch(e){report.push({test:name,pass:false,error:e.message});}}
test('22 lesson-specific guides, objectives, assignments and direct lectures',()=>{assert.equal(run('all.length'),22);for(const id of run('all.map(x=>x.id)')){assert.ok(run('lessonDepth['+JSON.stringify(id)+'].sections.length>=4'));assert.ok(run('verifiedLectures.some(v=>v.lesson==='+JSON.stringify(id)+'&&/^[A-Za-z0-9_-]{11}$/.test(v.id))'));}});
test('13 TODO starters and 13 distinct HLD workload contracts',()=>{assert.equal(run('problems.length'),26);for(let i=0;i<13;i++)assert.match(ctx.javaSource(i,false),/TODO/);assert.equal(run('new Set(hldProfiles.map(x=>x.invariant)).size'),13);});
test('All five requested refactoring families',()=>assert.equal(run('refactors.length'),5));
test('Recall Good progression 1,3,7,21 days and Again reset',()=>{for(const days of [1,3,7,21]){ctx.rate('test',2);assert.equal(run('state.review.test.interval'),days);}ctx.rate('test',0);assert.equal(run('state.review.test.repetitions'),0);assert.equal(run('state.review.test.interval'),1);});
test('Pacing boundaries at 5,15,35,45 minutes',()=>{for(const [sec,phase] of [[299,1],[300,2],[899,2],[900,3],[2099,3],[2100,4],[2700,4]]){run('elapsed='+sec);ctx.clockDraw();assert.match(element('phase').innerHTML,new RegExp('Phase '+phase));}});
test('Capacity decimal units and memory shard ceiling',()=>{[1000000,20,2,2,3,3,2.5].forEach((v,i)=>element('cap'+i).value=String(v));ctx.calcUpdate();const html=element('metrics').innerHTML;for(const value of ['254.63','636.57','13.14','876','20','0.004'])assert.ok(html.includes('>'+value+'<'),value);});
test('Zero workload has no NaN or Infinity',()=>{for(let i=0;i<7;i++)element('cap'+i).value='0';ctx.calcUpdate();assert.doesNotMatch(element('metrics').innerHTML,/NaN|Infinity/);});
test('HTML escaping rejects injected markup',()=>assert.equal(run('esc("<img onerror=x>")'),'&lt;img onerror=x&gt;'));
(async()=>{
 const base=process.env.SDM_TEST_URL||'http://127.0.0.1:3000';
 for(const [name,url,options,expected] of [
 ['Homepage', '/',{},200],['Completion script','/completion.js',{},200],['Unknown static path','/sandbox.cjs',{},404],
 ['Reject foreign origin','/api/run',{method:'POST',headers:{'content-type':'application/json',origin:'https://example.com'},body:'{}'},403],
 ['Reject non-JSON','/api/run',{method:'POST',body:'{}'},415],['Reject invalid class','/api/run',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'../Exploit',code:''})},400]]){
 try{const r=await fetch(base+url,{...options,signal:AbortSignal.timeout(15000)});assert.equal(r.status,expected);report.push({test:name,pass:true});}catch(e){report.push({test:name,pass:false,error:e.message});}}
 try{const status=await(await fetch(base+'/api/sandbox')).json();if(!status.ready){const r=await fetch(base+'/api/run',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'ConfigRegistry',code:'public class ConfigRegistry {}'})});assert.equal(r.status,503);report.push({test:'Unavailable sandbox fails closed',pass:true});}else report.push({test:'Unavailable sandbox fails closed',status:'Not exercised: engine available'});}catch(e){report.push({test:'Sandbox status',pass:false,error:e.message});}
 console.log(JSON.stringify(report,null,2));process.exitCode=report.some(r=>r.pass===false)?1:0;
})();
