const tracks=[
["A · Low-Level Design",[
["OOP, SOLID & Composition","Encapsulate invariants inside objects. Depend on small interfaces so policies can change independently. Composition delegates behavior to collaborators; inheritance requires substitutability.","Replace a shipping calculator’s type switches with a PricingPolicy."],
["Creational Patterns","Factory methods defer product selection, abstract factories create compatible families, builders validate construction. Double-checked locking needs volatile publication and a private constructor.","Build a configuration registry and compare eager initialization with volatile double-checked locking."],
["Structural & Behavioral Patterns","Adapters translate interfaces, decorators wrap behavior, proxies control access, composites unify trees. Strategy selects algorithms, State controls transitions, Command encapsulates actions, Observer broadcasts, Chain routes requests.","Implement a notification pipeline with an adapter and retry decorator."],
["Concurrency & Locking","A lock protects an invariant only if every access follows the same discipline. Acquire multiple locks in a canonical order to avoid cycles. A bounded queue provides backpressure. CAS retries on interference.","Implement a bounded producer-consumer queue and test interruption."],
["Machine Coding I","Parking allocation needs a nearest-spot heap per floor and atomic assignment. Elevator LOOK serves requests in direction until exhausted. Seat holds expire and must be checked atomically at confirmation. Debt settlement can greedily match balances without guaranteeing the minimum number of transfers.","Model parking, elevator, expense and seat reservation interfaces."],
["Domain Modeling & Persistence","Aggregates define transactional boundaries. Money should use integer minor units and currency. Version checks reject stale writes. Single-table inheritance simplifies reads; joined tables reduce sparse columns at the cost of joins.","Model a ledger aggregate with a version column and composite account-time index."],
["Modern Java Concurrency","A happens-before edge establishes visibility. CompletableFuture combines independent tasks, but timeouts do not necessarily cancel underlying work. Virtual threads suit blocking I/O; bound downstream concurrency with semaphores. On Java 21, blocking while holding a synchronized monitor can pin carriers.","Build a scatter-gather service with timeouts and bounded concurrency."],
["Machine Coding II","Chess moves can use polymorphic movement rules and undoable commands. An asynchronous logger needs bounded buffering and a loss policy. A specification composes predicates for eligibility rules.","Implement undo for chess and a composable coupon rule engine."],
["Design Review & Testing","Test invariants at boundaries and use deterministic clocks for expiration. Stress tests expose races but cannot prove their absence. Separate domain behavior from I/O through interfaces.","Review a reservation service for race conditions and write regression tests."]
]],
["B · Distributed Systems",[
["Networking & Edge","DNS resolves names with cached TTLs. HTTP/2 multiplexes streams over TCP; HTTP/3 uses QUIC streams over UDP. L4 balances connections, L7 routes requests. Consistent hashing with virtual nodes limits remapping when membership changes.","Trace a request through DNS, TLS, gateway and service."],
["Storage & Indexing","B+ trees favor ordered reads and update pages in place. LSM trees append to a WAL and memtable, flush sorted files and compact them. Bloom filters can rule out files but may return false positives. Replica lag affects read-your-writes.","Compare an LSM write path with a B+ tree for a time-series workload."],
["Caching & Resilience","Cache-aside loads on misses. Write-through synchronously updates cache and backing store. Write-behind risks loss before flush. Coalesce misses, jitter TTLs and bound retries. An outbox commits domain changes and events together; consumers deduplicate.","Design an outbox consumer that tolerates duplicate delivery."],
["Consensus & Clocks","Raft elects a leader and commits log entries through a majority. R + W > N gives intersecting read/write sets under fixed membership, but does not alone ensure linearizability. Fencing tokens let storage reject stale lease holders. Logical clocks order causally related events.","Analyze a paused lease holder and enforce fencing at storage."],
["Search, Streams & Regions","Inverted indexes map terms to postings and BM25 ranks lexical matches. HNSW navigates a layered graph for approximate vector search. Watermarks advance event-time processing. Regional cells isolate failures while routing and data ownership constrain failover.","Design a late-event policy and regional failure plan."]
]],
["C · Product Case Studies",[
["URL Shortener","Allocate unique ID ranges to workers and encode IDs in Base62. Store code-to-URL mappings durably and cache popular redirects. A 301 may be cached by clients, while 302 preserves more control over redirect analytics.","Estimate storage for 100 million links and design collision handling."],
["Real-Time Messaging","Maintain WebSocket sessions at gateways and route through a session directory. Persist messages before acknowledging senders. Use per-conversation ordering and client deduplication for reconnects. Offline inboxes retain undelivered messages.","Estimate memory for 50 million connections and define ACK semantics."],
["Global Video Streaming","Upload chunks to object storage, schedule transcoding as a dependency graph and publish manifests after renditions are ready. Adaptive playback selects segments by throughput and buffer health. CDNs serve popular segments near viewers.","Design recovery for a failed transcoding stage."],
["Ride-Hailing Dispatch","Index driver locations by H3 cells and query neighboring cells for candidates. Location is approximate and stale. Reserve a driver atomically with an expiry, then confirm the assignment. At one ping per second, 1.25 million drivers produce 1.25 million updates per second.","Handle simultaneous rider requests for the same driver."],
["Social News Feed","Push posts to ordinary followers’ inboxes and pull celebrity posts at read time. Merge sorted streams with a heap and paginate by stable cursor. Shard counters and reconcile approximate totals.","Choose a fan-out threshold from read and write costs."],
["Flash-Sale Checkout","Use an atomic inventory gate to reject excess demand, then create durable reservations with expiry. The database must enforce the stock invariant across retries and recovery. Reconcile abandoned reservations before releasing stock.","Prove that concurrent reservations cannot oversell."],
["Payment Gateway","Scope idempotency keys to a merchant and request fingerprint. Record balanced ledger entries in one database transaction. External processor timeouts leave an unknown outcome requiring reconciliation. Compare settlement reports against the ledger.","Design safe retries after a processor timeout."],
["Notification Platform","Separate urgent OTP traffic from marketing queues. Deduplicate by delivery key, enforce preferences and retry transient failures with jitter. Dead-letter exhausted messages for inspection.","Design provider failover without duplicate notifications."]
]]];
const problems=["Thread-Safe Singleton ConfigRegistry","Vending Machine State Pattern","Multi-Channel Notification Dispatcher","O(1) Tic-Tac-Toe Engine","Concurrent Parking Lot","Thread-Safe LRU Cache","Per-Tenant Token Bucket Rate Limiter","Splitwise Expense Manager","Elevator Dispatch Controller","BookMyShow Concurrent Seat Locking","In-Memory Pub/Sub Broker","Chess Move Validator","Consistent Hashing Ring","TinyURL","Distributed Rate Limiter","Pastebin","WhatsApp Chat","Instagram News Feed","Notification Platform","Distributed Web Crawler","Search Autocomplete","Uber Geospatial Dispatch","Video Streaming","Payment Gateway","Flash-Sale Checkout","Metrics & Log Pipeline"];
const drills=[
["Kafka vs RabbitMQ vs SQS","Strict partition ordering, seven-day replay and 500k events/sec","Kafka","A partitioned retained log supports replay. Partition by entity and benchmark broker capacity."],
["PostgreSQL vs Cassandra vs DynamoDB","Account transfers require multi-row ACID transactions and relational queries","PostgreSQL","Transactions and relational constraints protect balances. Plan contention and scaling."],
["Cache strategies","Reads dominate and stale data for 30 seconds is acceptable","Cache-aside","Lazy loading reduces database reads. Coalesce misses and set TTLs."],
["Transport","Server sends live updates to browsers; clients rarely send data","SSE","A one-way HTTP event stream simplifies reconnects."],
["Transactions","Long-running checkout spans independent services with compensations","Orchestrated saga","A durable coordinator tracks steps and compensations. Intermediate states remain visible."]
];
const exercises=[
["ConfigRegistry","static ConfigRegistry getInstance()","return Holder.INSTANCE;","Singleton identity must remain stable across threads."],
["VendingMachine","int insertAndBuy(int coins)","return coins >= 5 ? coins - 5 : -1;","Return change for a price of 5, or -1 when insufficient."],
["Dispatcher","String dispatch(String channel)","return switch(channel){case \"email\", \"sms\" -> \"sent\"; default -> \"unsupported\";};","Dispatch email or sms and reject unsupported channels."],
["TicTacToe","int move(int row, int col, int player)","if(board[row][col]!=0) throw new IllegalStateException(); board[row][col]=player; int v=player==1?1:-1; rows[row]+=v; cols[col]+=v; if(row==col) diag+=v; if(row+col==2) anti+=v; return Math.abs(rows[row])==3||Math.abs(cols[col])==3||Math.abs(diag)==3||Math.abs(anti)==3?player:0;","Return winning player or 0, for a 3 by 3 board."],
["ParkingLot","synchronized int park()","int n=free.nextSetBit(0); if(n>=0) free.clear(n); return n;","Allocate one of 100 spots, returning -1 when full."],
["LruCache","synchronized int get(int key)","return map.getOrDefault(key,-1);","Return -1 on miss. Implement put(int,int) using access order and capacity 3."],
["TokenBucket","synchronized boolean acquire()","long now=System.nanoTime(); tokens=Math.min(3,tokens+(now-last)/1e9); last=now; if(tokens<1)return false; tokens--; return true;","Allow burst 3 and refill one token per second."],
["ExpenseManager","int balance(int paid, int share)","return paid-share;","Return net balance in cents."],
["Elevator","int next(int current, int target)","return current+Integer.compare(target,current);","Move one floor toward target."],
["SeatLock","synchronized boolean reserve(int seat)","return taken.add(seat);","Reserve a seat only once."],
["Broker","void subscribe(String topic, java.util.function.Consumer<String> listener)","listeners.computeIfAbsent(topic,k->new java.util.concurrent.CopyOnWriteArrayList<>()).add(listener);","Publish messages to subscribers of the same topic."],
["ChessMove","boolean rook(int r1,int c1,int r2,int c2)","return r1!=r2 && c1==c2 || r1==r2 && c1!=c2;","Validate rook geometry on an empty board."],
["HashRing","int index(int hash,int size)","return Math.floorMod(hash,size);","Map a hash to a positive ring position."]
];
const extras=[
"static class Holder { static final ConfigRegistry INSTANCE=new ConfigRegistry(); }","",
"","int[][] board=new int[3][3]; int[] rows=new int[3],cols=new int[3]; int diag,anti;",
"java.util.BitSet free=new java.util.BitSet(100); {free.set(0,100);}",
"java.util.LinkedHashMap<Integer,Integer> map=new java.util.LinkedHashMap<>(4,.75f,true){protected boolean removeEldestEntry(java.util.Map.Entry<Integer,Integer> e){return size()>3;}}; public synchronized void put(int k,int v){map.put(k,v);}",
"double tokens=3; long last=System.nanoTime();","","",
"java.util.Set<Integer> taken=new java.util.HashSet<>();",
"java.util.concurrent.ConcurrentHashMap<String,java.util.concurrent.CopyOnWriteArrayList<java.util.function.Consumer<String>>> listeners=new java.util.concurrent.ConcurrentHashMap<>(); public void publish(String topic,String msg){for(var l:listeners.getOrDefault(topic,new java.util.concurrent.CopyOnWriteArrayList<>())) l.accept(msg);}", "", ""
];
function javaSource(i,sol=false){let [name,sig,body]=exercises[i]; return 'public class '+name+' {\n  '+(sol?extras[i]:'')+'\n  public '+sig+' {\n    '+(sol?body:'// TODO: implement\n    '+(sig.startsWith('void')?'return;':sig.includes('boolean')?'return false;':sig.includes('String')?'return null;':sig.includes('ConfigRegistry')?'return null;':'return 0;'))+'\n  }\n'+(!sol&&i===5?'  public void put(int key,int value) { /* TODO */ }\n':!sol&&i===10?'  public void publish(String topic,String msg) { /* TODO */ }\n':'')+'}\n'}
const tests=[
["var x=ConfigRegistry.getInstance(); check(x!=null && x==ConfigRegistry.getInstance());","var s=java.util.concurrent.Executors.newFixedThreadPool(100); try{var fs=new java.util.ArrayList<java.util.concurrent.Future<ConfigRegistry>>();for(int i=0;i<100;i++)fs.add(s.submit(()->ConfigRegistry.getInstance())); for(var f:fs)check(f.get()==ConfigRegistry.getInstance());}finally{s.shutdown();}"],
["var x=new VendingMachine(); check(x.insertAndBuy(8)==3);","check(new VendingMachine().insertAndBuy(2)==-1);"],
["check(\"sent\".equals(new Dispatcher().dispatch(\"email\")));","check(\"unsupported\".equals(new Dispatcher().dispatch(\"bad\")));"],
["var x=new TicTacToe(); x.move(0,0,1);x.move(1,0,1);check(x.move(2,0,1)==1);","boolean caught=false;try{x.move(0,0,2);}catch(IllegalStateException e){caught=true;}check(caught);"],
["var x=new ParkingLot(); check(x.park()==0);","for(int i=1;i<100;i++)check(x.park()==i);check(x.park()==-1);"],
["var x=new LruCache();x.put(1,1);check(x.get(1)==1);","x.put(2,2);x.put(3,3);x.get(1);x.put(4,4);check(x.get(2)==-1);"],
["var x=new TokenBucket();check(x.acquire());","check(x.acquire());check(x.acquire());check(!x.acquire());"],
["check(new ExpenseManager().balance(100,40)==60);","check(new ExpenseManager().balance(0,40)==-40);"],
["check(new Elevator().next(2,5)==3);","check(new Elevator().next(5,2)==4);"],
["var x=new SeatLock();check(x.reserve(1));","check(!x.reserve(1));"],
["var x=new Broker();var a=new java.util.ArrayList<String>();x.subscribe(\"a\",a::add);x.publish(\"a\",\"ok\");check(a.size()==1);","x.publish(\"b\",\"no\");check(a.size()==1);"],
["check(new ChessMove().rook(0,0,0,3));","check(!new ChessMove().rook(0,0,1,1));"],
["check(new HashRing().index(12,5)==2);","check(new HashRing().index(-1,5)==4);"]
];
function testSource(i){return 'public class Tests { static void check(boolean b){if(!b)throw new AssertionError();} public static void main(String[] args)throws Exception { long t=System.nanoTime(); try { if(args[0].equals("basic")){'+tests[i][0]+'} else {'+tests[i][1]+'} System.out.println("PASS "+((System.nanoTime()-t)/1000000.0)+" ms"); }catch(Throwable e){System.out.println("FAIL "+e);System.exit(1);} }}';}
function testSource(i){return 'public class Tests { static void check(boolean b){if(!b)throw new AssertionError();} public static void main(String[] args)throws Exception { long t=System.nanoTime(); try {'+tests[i][0]+' if(args[0].equals("boundary")){'+tests[i][1]+'} System.out.println("PASS "+((System.nanoTime()-t)/1000000.0)+" ms"); }catch(Throwable e){System.out.println("FAIL "+e);System.exit(1);} }}';}
const architectures=[
[["Redirect API","Redis","URL store"],"Read code → destination; populate cache on miss.","Use unique ID ranges and Base62. Retry collisions with a unique index."],
[["Gateway","Limiter","Redis"],"Atomically refill and debit a token bucket per tenant.","Choose fail-open or fail-closed per endpoint. Redis Lua makes a single-key update atomic."],
[["Paste API","Cache","Object store"],"Write immutable content with an expiry timestamp.","Enforce expiry on reads even if asynchronous deletion is delayed."],
[["Gateway","Router","Inbox DB"],"Persist messages before sender ACK; route to online sessions.","Partition by conversation and deduplicate client message IDs."],
[["Feed API","Timeline cache","Post store"],"Merge precomputed inboxes with celebrity posts.","Use cursor pagination and bound fan-out work."],
[["Submit API","Priority queue","Delivery DB"],"Persist delivery requests and dispatch by priority.","Use independent queues and idempotent delivery attempts."],
[["Crawler","Frontier","Page store"],"Fetch URLs from a deduplicated frontier and enqueue discovered links.","Enforce per-host politeness and cap retries."],
[["Search API","Prefix index","Index store"],"Look up top candidates by prefix and rank them.","Build a versioned index offline and swap it atomically."],
[["Dispatch API","H3 index","Lease store"],"Find nearby drivers and reserve a candidate using a lease.","Location is stale. Confirm ownership atomically and expire abandoned offers."],
[["Playback","CDN","Origin store"],"Serve adaptive bitrate segments through edge caches.","Publish manifests only after required segments are available."],
[["Payment API","Idempotency","Ledger DB"],"Persist balanced ledger entries and an idempotency record atomically.","Treat processor timeouts as unknown outcomes and reconcile."],
[["Checkout API","Stock gate","Inventory DB"],"Reserve stock atomically before confirming checkout.","Enforce durable stock bounds and expire abandoned reservations."],
[["Ingest API","Stream buffer","TS store"],"Partition metrics by series and buffer writes before aggregation.","Apply cardinality limits and retain raw data for a bounded period."]
];
const refactors=[
["Pricing strategy","A new pricing tier requires editing every conditional.","int price(String type,int n){ if(type.equals(\"basic\")) return n*10; if(type.equals(\"pro\")) return n*8; return 0; }","interface Pricing { int price(int n); }\nclass Checkout {\n  private final Pricing policy;\n  Checkout(Pricing policy){ this.policy=policy; }\n  int total(int n){ return policy.price(n); }\n}","Inject a new Pricing implementation for each tier."],
["Reservation state","A canceled reservation must never be confirmed.","void confirm(){ if(status.equals(\"held\")) status=\"confirmed\"; }\nvoid cancel(){ status=\"canceled\"; }","enum Status { HELD, CONFIRMED, CANCELED }\nclass Reservation {\n  private Status status=Status.HELD;\n  synchronized void confirm(){\n    if(status!=Status.HELD) throw new IllegalStateException();\n    status=Status.CONFIRMED;\n  }\n}","Model legal transitions and guard updates atomically."],
["Eligibility specification","A coupon now requires multiple independent conditions.","boolean eligible(int total,boolean member){ return total>100 && member; }","interface Rule {\n  boolean matches(int total,boolean member);\n  default Rule and(Rule other){\n    return (t,m)->matches(t,m)&&other.matches(t,m);\n  }\n}","Compose rules and test each predicate separately."]
];
function refactorPanel(){return '<div class="card"><h2>Refactoring studio</h2>'+refactors.map(([name,change,bad,good,why])=>'<details><summary>'+esc(name)+'</summary><p>'+esc(change)+'</p><div class="grid"><div><h3>Before</h3><pre>'+esc(bad)+'</pre></div><div><h3>After</h3><pre>'+esc(good)+'</pre></div></div><p>'+esc(why)+'</p></details>').join('')+'</div>'}
