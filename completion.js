// Final study-studio enhancements. No remote scripts or dependencies.
refactors.push(
 ['Decorator · composable dispatch','Add audit and rate limiting in either order without a subclass for every combination.',
  'void send(Message m) {\n if(audit) log(m);\n if(limit && !allowed(m)) return;\n smtp.send(m);\n}',
  'interface Sender { void send(Message m); }\nrecord Audited(Sender next, Audit audit) implements Sender {\n public void send(Message m) {\n  audit.attempt(m.id());\n  next.send(m);\n }\n}\n// new Audited(new Limited(smtp, bucket), audit)',
  'Each wrapper preserves the Sender contract and owns one policy. Order matters: audit outside the limiter records rejected attempts. Audit inside records admitted attempts. Do not swallow failures or equate an attempt with delivery. Test wrapper order and exception propagation.'],
 ['Command · reversible movement','Undo must restore a captured piece and special-move metadata, not merely move the piece backward.',
  'void undo() { board[to]=null; board[from]=piece; }',
  'record MoveCommand(Board board, Move move) {\n Snapshot execute() {\n  Snapshot before=board.snapshot();\n  board.applyLegal(move);\n  return before;\n }\n void undo(Snapshot before) { board.restore(before); }\n}\n// Push the snapshot only after execute succeeds.',
  'Snapshot ownership keeps reversal atomic, including castling rights, en-passant targets and side to move. A 64-square copy costs O(64) per move; a delta command saves memory but must capture every changed field. External effects need compensation rather than in-memory undo.']
);
const studioLesson=renderLesson;
renderLesson=function(a){
 studioLesson(a);
 const panels=document.querySelectorAll('article > details'),d=lessonDepth[lesson];
 const videos=verifiedLectures.filter(v=>v.lesson===lesson);
 panels[1].querySelector('.card')?.remove();
 panels[1].insertAdjacentHTML('beforeend','<div class="card"><h3>Verified lecture sources</h3><p>Title and educator checked against YouTube metadata or the creator’s page. Playback and regional embedding can vary. Tags describe topics unless a timestamp is shown.</p>'+videos.map(v=>'<p><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+v.id+'">'+esc(v.educator+' · '+v.title)+'</a><br><small>Checked '+v.checked+' · '+esc(v.tags.join(' · '))+'</small><br>'+esc(v.scope||'Supporting lecture for selected module topics.')+(v.source?'<br><a href="'+esc(v.source)+'" target="_blank" rel="noopener">Verification source</a>':'')+'</p>').join('')+'</div>');
 panels[3].insertAdjacentHTML('beforeend','<div class="row">'+d.nodes.map((n,i)=>'<button onclick="inspectLessonNode('+i+')">Inspect '+esc(n)+'</button>').join('')+'</div><div id="nodeDetail" role="status"></div>');
 // Every distributed lesson has a concrete Java mechanism exercise as well as its HLD lab.
 const javaMap={'1-0':12,'1-1':5,'1-2':10,'1-3':9,'1-4':6,'2-0':12,'2-1':10,'2-2':2,'2-3':9,'2-4':5,'2-5':9,'2-6':2,'2-7':2};
 if(a>0){let j=javaMap[lesson];panels[5].insertAdjacentHTML('beforeend','<h3>Java mechanism exercise</h3><p>Implement '+esc(problems[j])+'. Explain how its in-process guarantees change across machines. The lab supplies TODO methods, hints, a reference and complexity analysis.</p><button onclick="prob='+j+';go(\'Simulator Lab\')">Open Java mechanism lab</button>');}
};
function inspectLessonNode(i){const d=lessonDepth[lesson],s=d.sections[Math.min(i,d.sections.length-1)];$('nodeDetail').innerHTML='<h3>'+esc(d.nodes[i])+'</h3><p>'+esc(s[1])+'</p><label>Boundary analysis<textarea placeholder="State input, owner, invariant and failure response" oninput="state.notes[\'node-'+lesson+'-'+i+'\']=this.value;save()">'+esc(state.notes['node-'+lesson+'-'+i])+'</textarea></label>';}
calcUpdate=function(){
 const [u,r,w,k,y,f,p]=Array.from({length:7},(_,i)=>Math.max(0,Number($('cap'+i).value)||0));
 const q=u*(r+w)/86400,bytes=u*w*k*1000,retained=bytes*365*y*f,hot=bytes*365*y*.2;
 const ingress=u*w/86400*k*8/1000,egress=u*r/86400*k*8/1000;
 const throughput=Math.ceil(u*r/86400*p/6000),memory=Math.ceil(hot/(64e9*.7));
 const values=[['Average QPS',q],['Peak QPS',q*p],['Daily primary storage TB',bytes/1e12],['Replicated retained TB',retained/1e12],['Replicated retained PB',retained/1e15],['Average ingress Mbps',ingress],['Peak ingress Gbps',ingress*p/1000],['Average egress Mbps',egress],['Peak egress Gbps',egress*p/1000],['Hot-set primary RAM GB',hot/1e9],['Read-throughput shards',Math.max(1,throughput)],['RAM-capacity shards',Math.max(1,memory)],['Recommended logical shards',Math.max(1,memory,throughput)]];
 $('metrics').innerHTML='<div class="grid">'+values.map(([n,v])=>'<div class="card"><small>'+n+'</small><div class="metric">'+v.toLocaleString(undefined,{maximumFractionDigits:v>0&&v<0.01?6:2})+'</div></div>').join('')+'</div><p>Decimal units. Hot set assumes 20% of all retained primary bytes; validate with access traces. Each logical shard has 64 GB RAM with a 70% budget and 6,000 peak reads/sec. Recommendation takes the larger memory or throughput count. Replicas multiply physical nodes and retained storage; metadata and allocator overhead need separate measurement.</p>';
};
runJava=async function(){
 const target=$('results');if(location.protocol==='file:'||!['localhost','127.0.0.1'].includes(location.hostname)){target.textContent='Java execution requires the local server and Docker. You can edit and save code here, then run it locally with node server.js.';return;}target.textContent='Checking sandbox and running isolated tests…';
 try{const response=await fetch('/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:exercises[prob][0],code:$('editor').value})});if(!response.ok)throw Error(await response.text());const results=await response.json();target.innerHTML=results.map(t=>'<p class="'+(t.pass?'':'danger')+'">'+esc(t.name)+' · '+(t.pass?'PASS':'FAIL')+' · '+t.ms+' ms · '+esc(t.isolation)+'</p><pre>'+esc(t.output)+'</pre>').join('');}catch(error){target.textContent='Java execution unavailable. '+error.message+' No code ran on the host.';}
};
render();

