const baseLessonRenderer=renderLesson;
renderLesson=function(a){
 baseLessonRenderer(a);
 const d=lessonDepth[lesson];if(!d)return;
 const panels=document.querySelectorAll('article > details');
 panels[0].innerHTML='<summary>01 · Learning objectives</summary><ul>'+d.objectives.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
 const videos=verifiedLectures.filter(v=>v.lesson===lesson);
 if(videos.length)panels[1].insertAdjacentHTML('afterbegin','<div class="card"><h3>Verified lecture</h3>'+videos.map(v=>'<a href="https://www.youtube.com/watch?v='+v.id+'" target="_blank" rel="noopener">'+esc(v.educator+' · '+v.title)+'</a><p><small>Source checked '+v.checked+' · Topic tags '+esc(v.tags.join(', '))+'</small></p>').join('')+'</div>');
 panels[2].innerHTML='<summary>03 · First-principles engineering guide</summary>'+d.sections.map(([title,body])=>'<h3>'+esc(title)+'</h3><p>'+esc(body)+'</p>').join('');
 panels[3].innerHTML='<summary>04 · Architecture and ownership</summary><svg viewBox="0 0 650 140" class="canvas" role="img" aria-label="'+esc(d.nodes.join(' to '))+'">'+d.nodes.map((n,i)=>'<g><title>'+esc(n)+'</title><rect x="'+(10+i*215)+'" y="45" width="190" height="55" rx="10" fill="#294b55"/><text x="'+(105+i*215)+'" y="78" text-anchor="middle" fill="white" font-size="13">'+esc(n)+'</text>'+(i<2?'<path d="M'+(200+i*215)+' 72h24" stroke="#65d6c0" stroke-width="2"/>':'')+'</g>').join('')+'</svg><p>Trace ownership and failure boundaries between these components. Select a component in your notes and state its invariant.</p>';
 panels[5].innerHTML='<summary>06 · Runnable exercise and analysis</summary><p>'+esc(d.assignment)+'</p><button onclick="prob='+d.exercise+';go(\'Simulator Lab\')">Open related lab</button>'+(d.exercise<13&&fullExercises[d.exercise]?'<p>'+esc(fullExercises[d.exercise].complexity)+'</p>':'<p>Derive throughput from the workload and identify the first saturated resource. State every capacity assumption.</p>');
 panels[6].innerHTML='<summary>07 · Production engineering scenario</summary><h3>'+esc(d.sections[d.sections.length-1][0])+'</h3><p>'+esc(d.sections[d.sections.length-1][1])+'</p><textarea placeholder="Describe detection, mitigation, recovery and prevention…" oninput="state.notes[\'incident-'+lesson+'\']=this.value;save()">'+esc(state.notes['incident-'+lesson])+'</textarea>';
 panels[7].innerHTML='<summary>08 · Senior interview defense</summary><h3>'+esc(d.question)+'</h3><textarea placeholder="Answer before revealing the model…" oninput="state.notes[\'answer-'+lesson+'\']=this.value;save()">'+esc(state.notes['answer-'+lesson])+'</textarea><details><summary>Model answer and rubric</summary><p>'+esc(d.answer)+'</p><p>A strong answer states the relevant invariant, explains the failure sequence and identifies where enforcement occurs. Award one point for each, then one for a justified alternative.</p></details>';
 panels[8].innerHTML='<summary>09 · Hands-on assignment</summary><p>'+esc(d.assignment)+'</p><label><input type="checkbox" '+(state.assign[lesson]?'checked':'')+' onchange="state.assign[\''+lesson+'\']=this.checked;save()"> Deliverables complete</label>';
};
const baseLld=lld;
lld=function(){let html=baseLld();let p=fullExercises[prob];if(!p)return html;return html+'<div class="card"><h3>Complexity and production boundaries</h3><p>'+esc(p.complexity)+'</p><h3>Implementation checkpoints</h3><ol>'+(p.hints||["Write the invariant and invalid-input policy.","Implement the complete public contract.","Test repeated operations and concurrent ownership changes."]).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></div>'};
const originalSheet=sheet;
sheet=function(){return originalSheet()+'\n## Lesson-specific design notes\n'+Object.entries(lessonDepth).map(([id,d])=>'### '+all.find(l=>l.id===id).title+'\n'+d.sections.map(([h,p])=>'#### '+h+'\n'+p).join('\n')+'\nInterview: '+d.question+'\n'+d.answer).join('\n\n')};
rate=function(k,choice){
 let r=state.review[k]||{repetitions:0,ease:2.5,interval:0};let q=[1,3,4,5][choice];
 r.ease=Math.max(1.3,(r.ease||2.5)+(.1-(5-q)*(.08+(5-q)*.02)));
 if(q<3){r.repetitions=0;r.interval=1;}else{r.repetitions=(r.repetitions||0)+1;r.interval=r.repetitions<=4?[1,3,7,21][r.repetitions-1]:Math.round(r.interval*r.ease);if(choice===1)r.interval=Math.max(1,Math.round(r.interval*.7));}
 r.due=Date.now()+r.interval*86400000;state.review[k]=r;save();if($('rated'))$('rated').textContent='Next review in '+r.interval+' day(s). Ease '+r.ease.toFixed(2);
};
render();
const oldHld=hld;
hld=function(){
 const p=hldProfiles[prob-13],guide=extraHldGuides[prob];
 return '<div class="card"><h2>'+esc(problems[prob])+'</h2><p class="note">'+esc(p.invariant)+'</p><h3>API contract</h3><pre>'+esc(p.api)+'</pre><h3>Data model</h3><pre>'+esc(p.schema)+'</pre>'+(guide?'<h3>'+esc(guide[0])+'</h3><p>'+esc(guide[1])+'</p>':'')+'<p>'+esc(p.failure)+'</p><div class="grid"><label>Offered '+p.unit+'<input id="rps" type="number" min="0" value="'+p.rps+'" oninput="drawGraph()"></label><label>Cache hit %<input id="hit" type="range" min="0" max="100" value="'+(p.cacheable?80:0)+'" '+(!p.cacheable?'disabled':'')+' oninput="drawGraph()"></label><label>API replicas<input id="replicas" type="number" min="1" max="1000" value="3" oninput="drawGraph()"></label><label>Storage shards<input id="shards" type="number" min="1" max="1000" value="3" oninput="drawGraph()"></label><label>Peak multiplier<input id="peak" type="number" min="1" max="10" step=".1" value="1" oninput="drawGraph()"></label></div><button onclick="chaos=!chaos;this.textContent=chaos?\'Recover primary\':\'Fail primary\';drawGraph()">Fail primary</button><svg id="graph" class="canvas" viewBox="0 0 650 240"></svg><div id="telemetry"></div><p><small>Model assumptions · Each API replica handles '+p.apiCapacity.toLocaleString()+' operations/sec. Each storage shard handles '+p.storeCapacity.toLocaleString()+'. Write fraction '+p.writeFraction+'. Storage amplification '+p.fanout+'. SLO '+p.slo+' ms. These are editable workload exercises, not vendor benchmarks.</small></p><label>Your architecture defense<textarea oninput="state.notes[\'hld-'+prob+'\']=this.value;save()">'+esc(state.notes['hld-'+prob])+'</textarea></label><button onclick="evaluateHld()">Evaluate capacity and failure plan</button><div id="hldgrade"></div></div><div class="card"><h2>Capacity worksheet</h2><div id="labcalc"></div><button onclick="calculator(document.getElementById(\'labcalc\'))">Open worksheet</button></div><div class="card"><h2>Trade-off drill</h2><select id="drill" onchange="selectedDrill=+this.value;showDrill()">'+drills.map((d,i)=>'<option value="'+i+'">'+esc(d[0])+'</option>').join('')+'</select><div id="drillbody"></div><button onclick="showDrill()">Start drill</button></div><div class="card"><h2>Incident response</h2><p>'+esc(p.failure)+'</p><div class="row"><button onclick="applyIncident(\'shed\')">1 · Shed excess traffic</button><button onclick="applyIncident(\'coalesce\')">2 · Coalesce duplicate reads</button><button onclick="applyIncident(\'scale\')">3 · Add storage capacity</button><button onclick="applyIncident(\'retry\')">Increase retries</button></div><p id="incident"></p></div>';
};
const baseDrawGraph=drawGraph;
let lastModel=null;
drawGraph=function(){
 baseDrawGraph();if(!$('replicas'))return;
 const p=hldProfiles[prob-13],offered=Math.max(0,+$('rps').value||0)*Math.max(1,+$('peak').value||1),replicas=Math.max(1,+$('replicas').value||1),shards=Math.max(1,+$('shards').value||1),hit=p.cacheable?+$('hit').value/100:0;
 const storage=offered*(p.writeFraction+(1-p.writeFraction)*(1-hit))*p.fanout,apiUtil=offered/(replicas*p.apiCapacity),storeUtil=storage/(shards*p.storeCapacity),util=Math.max(apiUtil,storeUtil);
 const success=chaos?Math.min(1,(1-p.writeFraction)*hit):Math.min(1,1/Math.max(1,util)),latency=chaos?5000:20+15*Math.min(50,util/Math.max(.02,1-Math.min(.98,util)));
 lastModel={offered,storage,apiUtil,storeUtil,latency,success};
 const rects=$('graph').querySelectorAll('g rect');if(rects[1])rects[1].classList.toggle('hot',apiUtil>=1);if(rects[3])rects[3].classList.toggle('hot',storeUtil>=1||chaos);
 $('telemetry').innerHTML='<div class="grid">'+[['Storage operations/sec',storage.toFixed(0)],['Load per shard',(storage/shards).toFixed(0)],['Estimated p99 ms',latency.toFixed(0)],['Successful requests %',(success*100).toFixed(2)],['API utilization %',(apiUtil*100).toFixed(1)],['Storage utilization %',(storeUtil*100).toFixed(1)]].map(([a,b])=>'<div class="card"><small>'+a+'</small><div class="metric">'+b+'</div></div>').join('')+'</div>';
};
function evaluateHld(){let p=hldProfiles[prob-13],m=lastModel;$('hldgrade').innerHTML='<div class="note"><p>'+ (m.apiUtil<.7?'API headroom is healthy.':'API utilization exceeds the 70% planning target.')+' '+(m.storeUtil<.7?'Storage headroom is healthy.':'Storage needs more capacity or lower amplification.')+'</p><p>'+ (m.latency<p.slo?'Estimated latency meets this exercise SLO.':'Estimated latency exceeds this exercise SLO.')+'</p><p>Defend this invariant · '+esc(p.invariant)+'</p><p>Failure rubric · '+esc(p.failure)+'</p></div>'}
function applyIncident(action){if(action==='shed')$('rps').value=Math.round(+$('rps').value*.6);if(action==='coalesce'&&!$('hit').disabled)$('hit').value=Math.min(95,+$('hit').value+15);if(action==='scale')$('shards').value=+$('shards').value+1;if(action==='retry')$('rps').value=Math.round(+$('rps').value*1.5);drawGraph();$('incident').textContent=action==='retry'?'Unbudgeted retries amplify offered traffic. Compare utilization and success rate.':action==='coalesce'&&$('hit').disabled?'This workload is write-heavy. Read coalescing does not reduce its authoritative write load.':'Mitigation applied. Compare p99, success rate and remaining saturation.'}
const baseMock=mock;
mock=function(){
 baseMock();state.mockAnswers??={};
 document.querySelectorAll('#answers textarea').forEach((el,i)=>{el.value=state.mockAnswers[i]||'';el.oninput=()=>{state.mockAnswers[i]=el.value;save()}});
 $('main').insertAdjacentHTML('beforeend','<div class="card"><h2>Senior / Staff question bank</h2><input id="qsearch" placeholder="Search questions…" oninput="filterQuestions(this.value)"><div id="questionbank"></div></div>');filterQuestions('');
};
function filterQuestions(q){$('questionbank').innerHTML=Object.entries(lessonDepth).filter(([id,d])=>(d.question+' '+all.find(l=>l.id===id).title).toLowerCase().includes(q.toLowerCase())).map(([id,d])=>'<details><summary>'+esc(d.question)+'</summary><p>'+esc(d.answer)+'</p><button onclick="state.missed.push({question:'+esc(JSON.stringify(d.question))+',phase:2});state.review[\'question-'+id+'\']={due:Date.now()+86400000,step:0};save();this.textContent=\'Scheduled for recall\'">Review tomorrow</button></details>').join('')}
const baseRender=render;
render=function(){baseRender();if(view==='Dashboard'){let due=Object.entries(state.review).filter(([k,v])=>!all.some(l=>l.id===k)&&v.due<=Date.now());if(due.length)$('main').insertAdjacentHTML('beforeend','<div class="card"><h2>Interview recall due</h2>'+due.map(([k])=>'<p>'+esc(k)+' <button onclick="delete state.review[\''+esc(k)+'\'];save();go(\'Mock Interview\')">Practice question bank</button></p>').join('')+'</div>')}};
let timerBase=0,timerEpoch=0;
startClock=function(){if(timer){elapsed=timerBase+Math.floor((Date.now()-timerEpoch)/1000);clearInterval(timer);timer=null;state.mockElapsed=elapsed;save();return}timerBase=elapsed;timerEpoch=Date.now();timer=setInterval(()=>{elapsed=Math.min(2700,timerBase+Math.floor((Date.now()-timerEpoch)/1000));state.mockElapsed=elapsed;save();clockDraw();if(elapsed===2700){clearInterval(timer);timer=null}},1000)};
elapsed=state.mockElapsed||0;
resetClock=function(){clearInterval(timer);timer=null;elapsed=0;state.mockElapsed=0;save();clockDraw()};
const comparisonOptions=[
["Kafka","RabbitMQ","SQS"],["PostgreSQL","Cassandra","DynamoDB"],["Cache-aside","Write-through","Write-behind"],["SSE","WebSockets","Long polling"],["Orchestrated saga","2PC","Choreography saga"]
];
showDrill=function(){let d=drills[selectedDrill];$('drillbody').innerHTML='<p>'+esc(d[1])+'</p><label>Choose an approach<select id="choice">'+comparisonOptions[selectedDrill].map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></label><label>Justify ordering, durability, latency and operational costs<textarea id="justification"></textarea></label><button onclick="scoreDrill()">Compare with rubric</button><div id="drillfeedback"></div>'};
function scoreDrill(){let d=drills[selectedDrill],choice=$('choice').value;$('drillfeedback').innerHTML='<p>'+esc(choice===d[2]?'This choice fits the stated constraints.':'Reconsider which constraint is mandatory.')+'</p><p>'+esc(d[2]+' · '+d[3])+'</p><p>Credit requires explaining why the other options fail a specific constraint. The tool evaluates the selected option; assess your written reasoning against the rubric.</p>';state.notes['drill-'+selectedDrill]=$('justification').value;save()}
render();
const detailedLesson=renderLesson;
renderLesson=function(a){detailedLesson(a);let panel=document.querySelectorAll('article > details')[4];if(a===0){let rows=patternMatrices[+lesson.split('-')[1]];panel.innerHTML='<summary>05 · Pattern engineering matrix</summary><div style="overflow:auto"><table><thead><tr>'+['Pattern','Problem solved','Use when','Avoid when','Trade-off','Application'].map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}else{panel.insertAdjacentHTML('afterbegin','<p class="note">'+esc(lessonDepth[lesson].sections[lessonDepth[lesson].sections.length-1][1])+'</p>')}};
const oldHub=hub;
hub=function(){oldHub();$('main').insertAdjacentHTML('beforeend','<div class="card"><h2>All saved practice notes</h2>'+Object.entries(state.notes).filter(([key])=>!all.some(l=>l.id===key)).map(([key,value])=>'<h3>'+esc(key)+'</h3><pre>'+esc(value)+'</pre>').join('')+'</div>')};
render();
const videoLesson=renderLesson;
renderLesson=function(a){videoLesson(a);let p=document.querySelectorAll('article > details')[1];p.insertAdjacentHTML('beforeend','<details><summary>Educator source verification</summary><p>Channel or creator-source links checked on 16 December 2026. Search links are topic queries and may return unrelated results. A verified source does not guarantee playback or embedding in every region.</p><ul>'+educatorSources.map(([n,url])=>'<li><a target="_blank" rel="noopener" href="'+url+'">'+esc(n)+'</a></li>').join('')+'</ul></details>')};
const animatedGraph=drawGraph;
drawGraph=function(){animatedGraph();if(!$('graph'))return;const svg=$('graph');svg.querySelectorAll('circle.packet').forEach((circle,i)=>{const line=svg.querySelectorAll('line')[i];if(!line)return;circle.removeAttribute('cx');circle.removeAttribute('cy');circle.innerHTML='<animateMotion dur="'+(1.5+i*.3)+'s" repeatCount="indefinite" path="M'+line.getAttribute('x1')+' '+line.getAttribute('y1')+' L'+line.getAttribute('x2')+' '+line.getAttribute('y2')+'"/>';});};
render();
roadmap=function(){
 const weeks=+$('weeks').value,company=$('company').selectedIndex;
 const ids=company===0?['0-0','0-1','0-2','0-3','0-4','0-5','0-6','0-7','0-8','2-5','2-6','1-2','2-7','1-3']:['1-0','1-1','1-2','1-3','1-4','2-0','2-1','2-2','2-3','2-4','2-5','2-6','0-3','0-6'];
 $('plan').innerHTML='<p>Suggested emphasis based on the requested preparation tracks. Interview formats vary by team and role.</p><ol>'+Array.from({length:weeks*7},(_,i)=>{let l=all.find(x=>x.id===ids[i%ids.length]);return '<li>Day '+(i+1)+' · <button onclick="openLesson(\''+l.id+'\')">'+esc(l.title)+'</button> '+(i>=14?'Timed implementation, recall and mock defense':'Study, diagram and implement')+'</li>'}).join('')+'</ol>';
};
const guidedMock=mock;
mock=function(){
 guidedMock();state.interviews??={};state.activeInterview??=0;
 const select=$('question');select.selectedIndex=state.activeInterview;
 select.onchange=()=>{state.activeInterview=select.selectedIndex;save();renderInterviewGuide()};
 $('answers').insertAdjacentHTML('beforebegin','<div class="card" id="interviewGuide"></div>');
 renderInterviewGuide();
};
function renderInterviewGuide(){
 const i=$('question').selectedIndex;state.interviews[i]??={answers:['','','',''],missed:[]};
 const record=state.interviews[i],p=i<13?fullExercises[i]:hldProfiles[i-13];
 const context=i<13?(p?.contract||exercises[i][3]):p.invariant;
 const prompts=i<13?[
 'Clarify supported operations, invalid inputs, persistence and thread-safety requirements. State the central invariant.',
 'Define the public Java API, state ownership and object relationships. Explain which patterns have a concrete purpose.',
 'Walk through a concurrent or repeated operation. Analyze time and space complexity, then implement a boundary test.',
 'Introduce a new requirement: restart recovery or a second process. Explain which guarantees the in-memory implementation loses.'
 ]:[
 'Clarify users, dominant operations, retention and latency targets. Calculate average and peak traffic.',
 'Define APIs and the schema. Trace the write path and read path, including acknowledgements.',
 'Choose a partition key and consistency boundary. Quantify cache misses, storage amplification and per-shard load.',
 'Fail the authoritative storage owner. Explain admission control, retry safety, recovery and reconciliation.'
 ];
 $('interviewGuide').innerHTML='<span class="pill">Guided interview · '+esc(problems[i])+'</span><p>'+esc(context)+'</p><ol>'+prompts.map((p,n)=>'<li><b>Phase '+(n+1)+'</b> · '+esc(p)+'</li>').join('')+'</ol>';
 [0,1,2,3].forEach(n=>{const box=$('answer'+n);box.value=record.answers[n]||'';box.oninput=()=>{record.answers[n]=box.value;save()};$('miss'+n).checked=record.missed.includes(n);$('miss'+n).onchange=()=>{record.missed=[0,1,2,3].filter(j=>$('miss'+j).checked);save()};});
}
grade=function(){
 clearInterval(timer);timer=null;let i=$('question').selectedIndex,record=state.interviews[i],missed=[0,1,2,3].filter(n=>$('miss'+n).checked);
 const criteria=i<13?['A precise API and invariant, including invalid inputs.','Explicit ownership and pattern selection justified by change requirements.',fullExercises[i]?.complexity||'O(log V) ring lookup with V virtual nodes; O(V) storage.','A failure sequence, test and production boundary.']:[hldProfiles[i-13].invariant,hldProfiles[i-13].api+' · '+hldProfiles[i-13].schema,'Partitioning, per-shard load and consistency defended with calculations.',hldProfiles[i-13].failure];
 for(const phase of missed){const key='mock-'+i+'-'+phase;state.review[key]={due:Date.now()+86400000,repetitions:0,ease:2.5,interval:1};if(!state.missed.some(x=>x.question===problems[i]&&x.phase===phase))state.missed.push({question:problems[i],phase});}
 record.missed=missed;record.finishedAt=Date.now();save();
 $('grade').innerHTML='<div class="card"><h2>Interview review</h2><p>This is a self-assessment against an architectural rubric. Written answers are saved per problem.</p>'+criteria.map((c,n)=>'<p><b>Phase '+(n+1)+' · '+(missed.includes(n)?'Review scheduled':'Self-rated complete')+'</b><br>'+esc(c)+'</p>').join('')+'</div>';
};
const completeSheet=sheet;
sheet=function(){return completeSheet()+'\n## Incident and architecture practice\n'+Object.entries(state.notes).filter(([k])=>!all.some(l=>l.id===k)).map(([k,v])=>'### '+k+'\n'+v).join('\n')+'\n## Mock interview answers\n'+Object.entries(state.interviews||{}).map(([i,r])=>'### '+problems[i]+'\n'+r.answers.map((a,n)=>'Phase '+(n+1)+'\n'+a).join('\n')).join('\n')};
render();
