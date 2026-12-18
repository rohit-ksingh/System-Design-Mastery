const originalJavaSource=javaSource,originalTestSource=testSource;
javaSource=function(i,solution=false){
 if(i!==12)return originalJavaSource(i,solution);
 const methods=solution?`
 private final java.util.NavigableMap<Long,String> ring=new java.util.TreeMap<>();
 private final int replicas;
 public HashRing(){this(128);}
 public HashRing(int replicas){if(replicas<1)throw new IllegalArgumentException();this.replicas=replicas;}
 private static long hash(String s){
   try{byte[] b=java.security.MessageDigest.getInstance("SHA-256").digest(s.getBytes(java.nio.charset.StandardCharsets.UTF_8));return java.nio.ByteBuffer.wrap(b).getLong();}
   catch(java.security.NoSuchAlgorithmException e){throw new IllegalStateException(e);}
 }
 public synchronized void add(String node){java.util.Objects.requireNonNull(node);for(int i=0;i<replicas;i++)ring.put(hash(node+"#"+i),node);}
 public synchronized void remove(String node){ring.entrySet().removeIf(e->e.getValue().equals(node));}
 public synchronized String locate(String key){if(ring.isEmpty())throw new IllegalStateException("Empty ring");var e=ring.ceilingEntry(hash(key));return (e==null?ring.firstEntry():e).getValue();}
 public synchronized int virtualNodes(){return ring.size();}
`:`
 public HashRing(){}
 public HashRing(int replicas){ /* TODO validate replica count */ }
 public void add(String node){ /* TODO add virtual nodes */ }
 public void remove(String node){ /* TODO remove every virtual node */ }
 public String locate(String key){ throw new UnsupportedOperationException("TODO"); }
 public int virtualNodes(){ throw new UnsupportedOperationException("TODO"); }
`;
 return 'public class HashRing {'+methods+'}';
};
testSource=function(i){
 if(i!==12)return originalTestSource(i);
 return `public class Tests {
 static void check(boolean value){if(!value)throw new AssertionError();}
 public static void main(String[] args)throws Exception{
 long start=System.nanoTime();
 HashRing ring=new HashRing(128);ring.add("A");ring.add("B");check(ring.virtualNodes()==256);
 String[] before=new String[10000];for(int i=0;i<before.length;i++)before[i]=ring.locate("key"+i);
 ring.add("C");int moved=0;
 for(int i=0;i<before.length;i++){String after=ring.locate("key"+i);if(!after.equals(before[i])){check(after.equals("C"));moved++;}}
 check(moved>1000&&moved<6000);
 if(args[0].equals("boundary")){
 ring.add("C");check(ring.virtualNodes()==384);ring.remove("C");
 for(int i=0;i<before.length;i++)check(before[i].equals(ring.locate("key"+i)));
 ring.remove("A");ring.remove("B");boolean caught=false;try{ring.locate("x");}catch(IllegalStateException e){caught=true;}check(caught);
 }
 System.out.println("PASS "+((System.nanoTime()-start)/1000000.0)+" ms; moved "+moved+" / 10000");
 }
 }`;
};
exercises[12][3]="Implement a thread-safe consistent hashing ring with configurable virtual nodes, SHA-256 hashing, deterministic lookup, idempotent membership changes and empty-ring validation. Adding a member must move keys only to the added member. Removal must restore previous placement when membership returns to its prior state.";
const verifiedLectures=[{lesson:"1-0",title:"What is CONSISTENT HASHING and Where is it used?",educator:"Gaurav Sen",id:"zaRkONvyGr8",checked:"2026-12-16",tags:["Hash ring","Membership changes","Load distribution"]}];
const fullExercises = {
0: {
contract:"Implement a lazily initialized singleton using volatile double-checked locking. Expose concurrent configuration get/put operations, reject null keys and values, and prove all callers observe the same instance.",
starter:`public class ConfigRegistry {
 private ConfigRegistry(){}
 public static ConfigRegistry getInstance(){ throw new UnsupportedOperationException("TODO"); }
 public String get(String key){ throw new UnsupportedOperationException("TODO"); }
 public void put(String key,String value){ throw new UnsupportedOperationException("TODO"); }
}`,
solution:`public class ConfigRegistry {
 private static volatile ConfigRegistry instance;
 private final java.util.concurrent.ConcurrentHashMap<String,String> values=new java.util.concurrent.ConcurrentHashMap<>();
 private ConfigRegistry(){}
 public static ConfigRegistry getInstance(){
  ConfigRegistry result=instance;
  if(result==null){synchronized(ConfigRegistry.class){result=instance;if(result==null){result=new ConfigRegistry();instance=result;}}}
  return result;
 }
 public String get(String key){return values.get(key);}
 public void put(String key,String value){values.put(key,value);}
}`,
test:`var registry=ConfigRegistry.getInstance();check(registry==ConfigRegistry.getInstance());registry.put("region","east");check("east".equals(registry.get("region")));`,
edge:`var pool=java.util.concurrent.Executors.newFixedThreadPool(100);try{var futures=new java.util.ArrayList<java.util.concurrent.Future<ConfigRegistry>>();for(int i=0;i<100;i++)futures.add(pool.submit(()->ConfigRegistry.getInstance()));for(var f:futures)check(f.get()==registry);}finally{pool.shutdown();}`,
complexity:"Expected O(1) lookup/update. The initialized fast path reads one volatile reference. Storage grows with the number of configuration keys.",
hints:["Use a local variable for the volatile fast-path read.","Repeat the null check after acquiring the class monitor.","Publish only after construction completes. A concurrent map protects later mutations."]
},
1:{
contract:"Build a vending machine with IDLE, ACCEPTING and SOLD states. Stock products, select a product, accept positive coin values, dispense only after sufficient payment, return change and support refund. All state transitions must be atomic.",
starter:`public class VendingMachine {
 public enum State {IDLE,ACCEPTING,SOLD}
 public void stock(String id,int price,int quantity){throw new UnsupportedOperationException("TODO");}
 public void select(String id){throw new UnsupportedOperationException("TODO");}
 public void insert(int cents){throw new UnsupportedOperationException("TODO");}
 public int dispense(){throw new UnsupportedOperationException("TODO");}
 public int refund(){throw new UnsupportedOperationException("TODO");}
 public State state(){throw new UnsupportedOperationException("TODO");}
}`,
solution:`public class VendingMachine {
 public enum State {IDLE,ACCEPTING,SOLD}
 private static class Product {final int price;int quantity;Product(int p,int q){price=p;quantity=q;}}
 private final java.util.Map<String,Product> products=new java.util.HashMap<>();
 private State state=State.IDLE;private String selected;private int credit;
 public synchronized void stock(String id,int price,int quantity){if(price<=0||quantity<0||id==null)throw new IllegalArgumentException();products.put(id,new Product(price,quantity));}
 public synchronized void select(String id){if(state!=State.IDLE)throw new IllegalStateException();Product p=products.get(id);if(p==null||p.quantity==0)throw new IllegalArgumentException();selected=id;state=State.ACCEPTING;}
 public synchronized void insert(int cents){if(state!=State.ACCEPTING||cents<=0)throw new IllegalArgumentException();credit=Math.addExact(credit,cents);}
 public synchronized int dispense(){if(state!=State.ACCEPTING)throw new IllegalStateException();Product p=products.get(selected);if(credit<p.price)throw new IllegalStateException("Insufficient credit");p.quantity--;state=State.SOLD;int change=credit-p.price;credit=0;selected=null;state=State.IDLE;return change;}
 public synchronized int refund(){int result=credit;credit=0;selected=null;state=State.IDLE;return result;}
 public synchronized State state(){return state;}
}`,
test:`var x=new VendingMachine();x.stock("cola",75,1);x.select("cola");x.insert(100);check(x.dispense()==25);check(x.state()==VendingMachine.State.IDLE);`,
edge:`boolean caught=false;try{x.select("cola");}catch(IllegalArgumentException e){caught=true;}check(caught);x.stock("water",50,2);x.select("water");x.insert(10);caught=false;try{x.dispense();}catch(IllegalStateException e){caught=true;}check(caught);check(x.refund()==10);`,
complexity:"Expected O(1) per operation and O(products) storage. A single monitor makes transitions linearizable but serializes callers.",
hints:["Write a transition table before implementing methods.","Keep credit attached to the active selection.","Do not decrement inventory when payment is insufficient."]
},
2:{
contract:"Register channel adapters, route notifications, retry transient adapter failures up to a configured limit, and deduplicate successful deliveries by idempotency key. Failed attempts must remain retryable.",
starter:`public class Dispatcher {
 public interface Channel {void send(String recipient,String body)throws Exception;}
 public Dispatcher(int attempts){}
 public void register(String name,Channel channel){throw new UnsupportedOperationException("TODO");}
 public boolean dispatch(String key,String channel,String recipient,String body)throws Exception {throw new UnsupportedOperationException("TODO");}
}`,
solution:`public class Dispatcher {
 public interface Channel {void send(String recipient,String body)throws Exception;}
 private final int attempts;private final java.util.Map<String,Channel> channels=new java.util.HashMap<>();private final java.util.Set<String> delivered=new java.util.HashSet<>();
 public Dispatcher(int attempts){if(attempts<1)throw new IllegalArgumentException();this.attempts=attempts;}
 public synchronized void register(String name,Channel channel){channels.put(java.util.Objects.requireNonNull(name),java.util.Objects.requireNonNull(channel));}
 public synchronized boolean dispatch(String key,String channel,String recipient,String body)throws Exception{
  java.util.Objects.requireNonNull(key);if(delivered.contains(key))return false;
  Channel adapter=channels.get(channel);if(adapter==null)throw new IllegalArgumentException("Unsupported channel");
  for(int i=0;;i++){try{adapter.send(recipient,body);delivered.add(key);return true;}catch(Exception e){if(i+1>=attempts)throw e;}}
 }
}`,
test:`var x=new Dispatcher(3);var count=new java.util.concurrent.atomic.AtomicInteger();x.register("email",(r,b)->count.incrementAndGet());check(x.dispatch("k","email","a","hello"));check(!x.dispatch("k","email","a","hello"));check(count.get()==1);`,
edge:`var attempts=new java.util.concurrent.atomic.AtomicInteger();x.register("sms",(r,b)->{if(attempts.incrementAndGet()<3)throw new Exception("temporary");});check(x.dispatch("s","sms","a","hello"));check(attempts.get()==3);`,
complexity:"Expected O(1) registry and dedup lookup, O(attempts) delivery calls. This in-memory reference serializes dispatch. A production provider needs durable idempotency and a retry queue because a timeout may follow successful delivery.",
hints:["Separate delivery policy from provider adapters.","Record deduplication only after successful delivery.","Explain why an in-memory set cannot guarantee exactly-once effects across process crashes."]
},
3:{
contract:"Implement an N×N Tic-Tac-Toe engine. Alternate players 1 and 2, reject occupied or out-of-range cells, detect wins in O(1), detect draws and reject moves after a terminal state.",
starter:`public class TicTacToe {
 public TicTacToe(int size){}
 public int move(int row,int col,int player){throw new UnsupportedOperationException("TODO");}
 public boolean draw(){throw new UnsupportedOperationException("TODO");}
}`,
solution:`public class TicTacToe {
 private final int n;private final byte[][] board;private final int[] rows,cols;private int diag,anti,moves,winner,next=1;
 public TicTacToe(int size){if(size<1)throw new IllegalArgumentException();n=size;board=new byte[n][n];rows=new int[n];cols=new int[n];}
 public synchronized int move(int row,int col,int player){
  if(row<0||col<0||row>=n||col>=n||player!=next)throw new IllegalArgumentException();
  if(winner!=0||moves==n*n||board[row][col]!=0)throw new IllegalStateException();
  int value=player==1?1:-1;board[row][col]=(byte)player;rows[row]+=value;cols[col]+=value;if(row==col)diag+=value;if(row+col==n-1)anti+=value;moves++;next=3-player;
  if(Math.abs(rows[row])==n||Math.abs(cols[col])==n||Math.abs(diag)==n||Math.abs(anti)==n)winner=player;return winner;
 }
 public synchronized boolean draw(){return moves==n*n&&winner==0;}
}`,
test:`var x=new TicTacToe(3);check(x.move(0,0,1)==0);x.move(1,0,2);x.move(0,1,1);x.move(1,1,2);check(x.move(0,2,1)==1);`,
edge:`boolean caught=false;try{x.move(2,2,2);}catch(IllegalStateException e){caught=true;}check(caught);var y=new TicTacToe(1);check(y.move(0,0,1)==1);check(!y.draw());`,
complexity:"O(1) per move, O(N²) board storage and O(N) counters. Tracking occupancy is essential even when winner detection uses only counters.",
hints:["Use +1 and -1 row and column counts.","Retain the board to reject duplicate moves.","Validate before changing any counter."]
}
};
const previousJavaSource=javaSource,previousTestSource=testSource;
javaSource=function(i,solution=false){return fullExercises[i]?(solution?fullExercises[i].solution:fullExercises[i].starter):previousJavaSource(i,solution)};
testSource=function(i){let p=fullExercises[i];if(!p)return previousTestSource(i);return 'public class Tests {static void check(boolean b){if(!b)throw new AssertionError();}public static void main(String[] args)throws Exception {long testStarted=System.nanoTime();'+p.test+'if(args[0].equals("boundary")){'+p.edge+'}System.out.println("PASS "+((System.nanoTime()-testStarted)/1000000.0)+" ms");}}';};
Object.entries(fullExercises).forEach(([i,p])=>exercises[i][3]=p.contract);
Object.assign(fullExercises,{
4:{
contract:"Allocate the nearest compatible spot by floor and distance, issue unique tickets, reject a duplicate vehicle entry, release spots exactly once, and calculate integer-cent fees through an injected pricing strategy. Concurrent requests must never share a spot.",
starter:`public class ParkingLot {
 public interface Pricing {long cents(long minutes);}
 public ParkingLot(Pricing pricing){}
 public void addSpot(int id,int floor,int distance,String type){throw new UnsupportedOperationException("TODO");}
 public long park(String plate,String type,long now){throw new UnsupportedOperationException("TODO");}
 public long leave(long ticket,long now){throw new UnsupportedOperationException("TODO");}
 public int available(){throw new UnsupportedOperationException("TODO");}
}`,
solution:`public class ParkingLot {
 public interface Pricing {long cents(long minutes);}
 private record Spot(int id,int floor,int distance,String type){}
 private record Ticket(Spot spot,String plate,long start){}
 private final Pricing pricing;private long sequence;private final java.util.Set<Integer> ids=new java.util.HashSet<>();private final java.util.Set<String> plates=new java.util.HashSet<>();private final java.util.Map<Long,Ticket> tickets=new java.util.HashMap<>();
 private final java.util.PriorityQueue<Spot> free=new java.util.PriorityQueue<>(java.util.Comparator.comparingInt(Spot::floor).thenComparingInt(Spot::distance).thenComparingInt(Spot::id));
 public ParkingLot(Pricing pricing){this.pricing=java.util.Objects.requireNonNull(pricing);}
 public synchronized void addSpot(int id,int floor,int distance,String type){if(floor<0||distance<0||!ids.add(id))throw new IllegalArgumentException();free.add(new Spot(id,floor,distance,type));}
 public synchronized long park(String plate,String type,long now){if(plates.contains(plate))throw new IllegalStateException("Vehicle already parked");var skipped=new java.util.ArrayList<Spot>();Spot found=null;while(!free.isEmpty()){Spot s=free.poll();if(s.type.equals(type)){found=s;break;}skipped.add(s);}free.addAll(skipped);if(found==null)return -1;long id=++sequence;tickets.put(id,new Ticket(found,plate,now));plates.add(plate);return id;}
 public synchronized long leave(long id,long now){Ticket t=tickets.get(id);if(t==null||now<t.start)throw new IllegalArgumentException();long fee=pricing.cents(now-t.start);tickets.remove(id);plates.remove(t.plate);free.add(t.spot);return fee;}
 public synchronized int available(){return free.size();}
}`,
test:`var x=new ParkingLot(m->m*2);x.addSpot(1,0,1,"car");long t=x.park("A","car",0);check(t>0);check(x.park("B","car",0)==-1);check(x.leave(t,30)==60);check(x.available()==1);`,
edge:`var pool=java.util.concurrent.Executors.newFixedThreadPool(100);try{var f=new java.util.ArrayList<java.util.concurrent.Future<Long>>();for(int i=0;i<100;i++){final int k=i;f.add(pool.submit(()->x.park("P"+k,"car",0)));}int won=0;for(var a:f)if(a.get()>0)won++;check(won==1);}finally{pool.shutdown();}`,
complexity:"Worst-case O(S log S) allocation when incompatible spots are skipped. Separate heaps per compatible type reduce allocation to O(log S). Ticket lookup is expected O(1)."
},
5:{
contract:"Implement a capacity-bounded, thread-safe LRU cache with O(1) expected get and put. A successful read changes recency. Overwrites replace the value without increasing size. Reject nonpositive capacity.",
starter:`public class LruCache {
 public LruCache(int capacity){}
 public synchronized int get(int key){throw new UnsupportedOperationException("TODO");}
 public synchronized void put(int key,int value){throw new UnsupportedOperationException("TODO");}
 public synchronized int size(){throw new UnsupportedOperationException("TODO");}
}`,
solution:`public class LruCache {
 private final int capacity;private final java.util.LinkedHashMap<Integer,Integer> map=new java.util.LinkedHashMap<>(16,.75f,true);
 public LruCache(int capacity){if(capacity<1)throw new IllegalArgumentException();this.capacity=capacity;}
 public synchronized int get(int key){return map.getOrDefault(key,-1);}
 public synchronized void put(int key,int value){map.put(key,value);if(map.size()>capacity){var it=map.keySet().iterator();it.next();it.remove();}}
 public synchronized int size(){return map.size();}
}`,
test:`var x=new LruCache(2);x.put(1,10);x.put(2,20);check(x.get(1)==10);x.put(3,30);check(x.get(2)==-1);check(x.size()==2);`,
edge:`x.put(1,99);check(x.get(1)==99);check(x.size()==2);var pool=java.util.concurrent.Executors.newFixedThreadPool(100);try{var tasks=new java.util.ArrayList<java.util.concurrent.Callable<Integer>>();for(int i=0;i<100;i++){final int k=i;tasks.add(()->{x.put(k,k);return x.get(k);});}pool.invokeAll(tasks);check(x.size()<=2);}finally{pool.shutdown();}`,
complexity:"Expected O(1) reads and writes, O(capacity) storage. Access-order reads mutate state and must acquire the same lock as writes."
},
6:{
contract:"Implement independent per-tenant token buckets with capacity, refill rate, an injected nanosecond clock and atomic acquisition. Clamp backward clock movement and reject nonpositive token requests. Support explicit tenant eviction to bound memory.",
starter:`public class TokenBucket {
 public TokenBucket(double capacity,double rate,java.util.function.LongSupplier clock){}
 public boolean acquire(String tenant,int tokens){throw new UnsupportedOperationException("TODO");}
 public void forget(String tenant){throw new UnsupportedOperationException("TODO");}
}`,
solution:`public class TokenBucket {
 private static class Bucket {double tokens;long at;Bucket(double t,long a){tokens=t;at=a;}}
 private final double capacity,rate;private final java.util.function.LongSupplier clock;private final java.util.concurrent.ConcurrentHashMap<String,Bucket> buckets=new java.util.concurrent.ConcurrentHashMap<>();
 public TokenBucket(double capacity,double rate,java.util.function.LongSupplier clock){if(!(capacity>0)||!(rate>0)||!Double.isFinite(capacity)||!Double.isFinite(rate))throw new IllegalArgumentException();this.capacity=capacity;this.rate=rate;this.clock=java.util.Objects.requireNonNull(clock);}
 public boolean acquire(String tenant,int requested){if(requested<=0)throw new IllegalArgumentException();Bucket b=buckets.computeIfAbsent(tenant,k->new Bucket(capacity,clock.getAsLong()));synchronized(b){long now=clock.getAsLong();double elapsed=Math.max(0,(now-b.at)/1e9);b.tokens=Math.min(capacity,b.tokens+elapsed*rate);b.at=Math.max(b.at,now);if(b.tokens<requested)return false;b.tokens-=requested;return true;}}
 public void forget(String tenant){buckets.remove(tenant);}
}`,
test:`var time=new java.util.concurrent.atomic.AtomicLong();var x=new TokenBucket(3,1,time::get);check(x.acquire("a",3));check(!x.acquire("a",1));check(x.acquire("b",3));time.set(1000000000L);check(x.acquire("a",1));`,
edge:`time.set(0);check(!x.acquire("a",1));time.set(3000000000L);check(x.acquire("a",2));check(!x.acquire("a",1));`,
complexity:"Expected O(1) per acquisition, O(active tenants) storage. Tenant eviction must be coordinated with active requests in a production service to avoid resetting a live quota."
},
7:{
contract:"Record expenses in integer cents, split equally with deterministic remainder allocation, retain net balances and produce settlements whose amounts preserve every balance. Minimize transactions exactly for small groups using backtracking. Reject duplicate participants and require the payer to participate.",
starter:`public class ExpenseManager {
 public record Transfer(String from,String to,long cents){}
 public void add(String payer,long cents,java.util.List<String> participants){throw new UnsupportedOperationException("TODO");}
 public java.util.Map<String,Long> balances(){throw new UnsupportedOperationException("TODO");}
 public java.util.List<Transfer> settle(){throw new UnsupportedOperationException("TODO");}
}`,
solution:`public class ExpenseManager {
 public record Transfer(String from,String to,long cents){}
 private final java.util.Map<String,Long> net=new java.util.TreeMap<>();
 public synchronized void add(String payer,long cents,java.util.List<String> people){if(cents<=0||people.isEmpty()||new java.util.HashSet<>(people).size()!=people.size()||!people.contains(payer))throw new IllegalArgumentException();var sorted=new java.util.ArrayList<>(people);java.util.Collections.sort(sorted);var next=new java.util.TreeMap<>(net);next.merge(payer,cents,Math::addExact);for(int i=0;i<sorted.size();i++){long share=cents/sorted.size()+(i<cents%sorted.size()?1:0);next.merge(sorted.get(i),-share,Math::addExact);}net.clear();net.putAll(next);}
 public synchronized java.util.Map<String,Long> balances(){return java.util.Map.copyOf(net);}
 public synchronized java.util.List<Transfer> settle(){var names=new java.util.ArrayList<String>();for(var e:net.entrySet())if(e.getValue()!=0)names.add(e.getKey());if(names.size()>12)throw new IllegalStateException("Exact search limited to 12 nonzero balances");long[] values=new long[names.size()];for(int i=0;i<values.length;i++)values[i]=net.get(names.get(i));return search(0,values,names);}
 private java.util.List<Transfer> search(int start,long[] a,java.util.List<String> names){while(start<a.length&&a[start]==0)start++;if(start==a.length)return new java.util.ArrayList<>();java.util.List<Transfer> best=null;for(int j=start+1;j<a.length;j++){if((a[start]<0&&a[j]>0)||(a[start]>0&&a[j]<0)){long original=a[j],amount=Math.abs(a[start]);a[j]+=a[start];var rest=search(start+1,a,names);a[j]=original;rest.add(new Transfer(a[start]<0?names.get(start):names.get(j),a[start]<0?names.get(j):names.get(start),amount));if(best==null||rest.size()<best.size())best=rest;}}return best;}
}`,
test:`var x=new ExpenseManager();x.add("A",300,java.util.List.of("A","B","C"));check(x.balances().get("A")==200);check(x.balances().get("B")==-100);check(x.settle().size()==2);`,
edge:`long total=x.balances().values().stream().mapToLong(Long::longValue).sum();check(total==0);var y=new ExpenseManager();y.add("A",101,java.util.List.of("A","B"));check(y.balances().get("A")==50);check(y.settle().get(0).cents()==50);`,
complexity:"O(P log P) expense split and exponential exact settlement search, explicitly limited to 12 nonzero balances. Greedy debtor-creditor matching scales better but does not guarantee a minimum transaction count."
}
});
Object.entries(fullExercises).forEach(([i,p])=>exercises[i][3]=p.contract);
Object.assign(fullExercises,{
8:{
contract:"Implement a LOOK elevator dispatcher. Deduplicate floor requests, continue serving in the current direction until no requests remain ahead, then reverse. Validate floor bounds and expose the current floor.",
starter:`public class Elevator {
 public Elevator(int floors,int initial){}
 public void request(int floor){throw new UnsupportedOperationException("TODO");}
 public int nextStop(){throw new UnsupportedOperationException("TODO");}
 public int current(){throw new UnsupportedOperationException("TODO");}
}`,
solution:`public class Elevator {
 private final int floors;private int floor;private boolean up=true;private final java.util.NavigableSet<Integer> requests=new java.util.TreeSet<>();
 public Elevator(int floors,int initial){if(floors<1||initial<0||initial>=floors)throw new IllegalArgumentException();this.floors=floors;floor=initial;}
 public synchronized void request(int target){if(target<0||target>=floors)throw new IllegalArgumentException();requests.add(target);}
 public synchronized int nextStop(){if(requests.isEmpty())return floor;Integer next=up?requests.ceiling(floor):requests.floor(floor);if(next==null){up=!up;next=up?requests.ceiling(floor):requests.floor(floor);}floor=next;requests.remove(next);return floor;}
 public synchronized int current(){return floor;}
}`,
test:`var x=new Elevator(10,4);x.request(7);x.request(2);x.request(8);check(x.nextStop()==7);check(x.nextStop()==8);check(x.nextStop()==2);`,
edge:`x.request(2);x.request(2);check(x.nextStop()==2);check(x.nextStop()==2);boolean caught=false;try{x.request(10);}catch(IllegalArgumentException e){caught=true;}check(caught);`,
complexity:"O(log R) insertion and stop selection, O(R) pending requests. A sorted set supports both directions and suppresses duplicates. Production dispatch across multiple cars also needs fairness and starvation bounds."
},
9:{
contract:"Model seats per show with an injected clock. Hold an entire seat group atomically, reject partial conflicts, expire holds, confirm only a matching unexpired owner, and prevent a stale hold from confirming after another owner acquires it.",
starter:`public class SeatLock {
 public SeatLock(java.util.function.LongSupplier clock){}
 public boolean hold(String show,java.util.List<Integer> seats,String owner,long ttl){throw new UnsupportedOperationException("TODO");}
 public boolean confirm(String show,java.util.List<Integer> seats,String owner){throw new UnsupportedOperationException("TODO");}
}`,
solution:`public class SeatLock {
 private record Key(String show,int seat){}
 private record Hold(String owner,long until,boolean booked){}
 private final java.util.Map<Key,Hold> holds=new java.util.HashMap<>();private final java.util.function.LongSupplier clock;
 public SeatLock(java.util.function.LongSupplier clock){this.clock=clock;}
 private void validate(java.util.List<Integer> seats){if(seats.isEmpty()||new java.util.HashSet<>(seats).size()!=seats.size()||seats.stream().anyMatch(s->s<0))throw new IllegalArgumentException();}
 public synchronized boolean hold(String show,java.util.List<Integer> seats,String owner,long ttl){validate(seats);if(ttl<=0||owner==null||show==null)throw new IllegalArgumentException();long now=clock.getAsLong(),until=Math.addExact(now,ttl);for(int s:seats){Hold h=holds.get(new Key(show,s));if(h!=null&&(h.booked||h.until>now))return false;}for(int s:seats)holds.put(new Key(show,s),new Hold(owner,until,false));return true;}
 public synchronized boolean confirm(String show,java.util.List<Integer> seats,String owner){validate(seats);long now=clock.getAsLong();for(int s:seats){Hold h=holds.get(new Key(show,s));if(h==null||h.booked||h.until<=now||!h.owner.equals(owner))return false;}for(int s:seats)holds.put(new Key(show,s),new Hold(owner,Long.MAX_VALUE,true));return true;}
}`,
test:`var time=new java.util.concurrent.atomic.AtomicLong();var x=new SeatLock(time::get);check(x.hold("show",java.util.List.of(1,2),"a",10));check(!x.hold("show",java.util.List.of(2,3),"b",10));check(x.hold("show",java.util.List.of(3),"b",10));check(x.confirm("show",java.util.List.of(3),"b"));`,
edge:`time.set(11);check(x.hold("show",java.util.List.of(1,2),"c",10));check(!x.confirm("show",java.util.List.of(1,2),"a"));check(x.confirm("show",java.util.List.of(1,2),"c"));time.set(100);check(!x.hold("show",java.util.List.of(1),"d",10));`,
complexity:"O(seats requested) per hold/confirmation. The monitor gives atomic group reservation within one process. Multiple servers require a database transaction or a carefully scoped Redis script plus durable confirmation."
},
10:{
contract:"Build an in-memory asynchronous topic broker with bounded per-subscriber queues, FIFO delivery per subscriber, unsubscribe and graceful close. Publishing returns the number of subscriber queues that accepted the message. A slow consumer must not block other subscribers.",
starter:`public class Broker implements AutoCloseable {
 public long subscribe(String topic,int capacity,java.util.function.Consumer<String> callback){throw new UnsupportedOperationException("TODO");}
 public int publish(String topic,String message){throw new UnsupportedOperationException("TODO");}
 public void unsubscribe(long subscription){throw new UnsupportedOperationException("TODO");}
 public void close(){throw new UnsupportedOperationException("TODO");}
}`,
solution:`public class Broker implements AutoCloseable {
 private static class Subscription {final String topic;final java.util.concurrent.ArrayBlockingQueue<String> queue;final Thread worker;volatile boolean open=true;Subscription(String topic,int capacity,java.util.function.Consumer<String> cb){this.topic=topic;queue=new java.util.concurrent.ArrayBlockingQueue<>(capacity);worker=Thread.ofVirtual().start(()->{while(open||!queue.isEmpty()){try{String m=queue.poll(50,java.util.concurrent.TimeUnit.MILLISECONDS);if(m!=null){try{cb.accept(m);}catch(RuntimeException ignored){}}}catch(InterruptedException e){if(!open)return;}}});}}
 private final java.util.Map<Long,Subscription> subscriptions=new java.util.HashMap<>();private long sequence;private boolean closed;
 public synchronized long subscribe(String topic,int capacity,java.util.function.Consumer<String> cb){if(closed)throw new IllegalStateException();if(capacity<1)throw new IllegalArgumentException();java.util.Objects.requireNonNull(cb);long id=++sequence;subscriptions.put(id,new Subscription(topic,capacity,cb));return id;}
 public synchronized int publish(String topic,String message){if(closed)throw new IllegalStateException();java.util.Objects.requireNonNull(message);int accepted=0;for(var s:subscriptions.values())if(s.topic.equals(topic)&&s.queue.offer(message))accepted++;return accepted;}
 public synchronized void unsubscribe(long id){var s=subscriptions.remove(id);if(s!=null){s.open=false;s.queue.clear();s.worker.interrupt();}}
 public void close(){java.util.List<Subscription> old;synchronized(this){closed=true;old=new java.util.ArrayList<>(subscriptions.values());subscriptions.clear();old.forEach(s->s.open=false);}for(var s:old){try{s.worker.join(1000);if(s.worker.isAlive())s.worker.interrupt();}catch(InterruptedException e){Thread.currentThread().interrupt();return;}}}
}`,
test:`try(var x=new Broker()){var received=new java.util.concurrent.CopyOnWriteArrayList<String>();var latch=new java.util.concurrent.CountDownLatch(2);x.subscribe("a",10,m->{received.add(m);latch.countDown();});check(x.publish("a","first")==1);check(x.publish("a","second")==1);check(latch.await(2,java.util.concurrent.TimeUnit.SECONDS));check(received.equals(java.util.List.of("first","second")));check(x.publish("b","none")==0);}`,
edge:`try(var x=new Broker()){long id=x.subscribe("x",1,m->{});x.unsubscribe(id);check(x.publish("x","ignored")==0);}`,
complexity:"O(subscribers) per publish, bounded O(sum of queue capacities) memory. Delivery is at-most-once to callbacks. Callback exceptions are isolated but require observability in production."
},
11:{
contract:"Implement a chess board with polymorphic piece movement, path obstruction, alternating colors, captures and an undo stack. This exercise covers rook, bishop, queen, knight and king pseudo-legal movement. Extend it with pawn rules, check detection, castling, en passant and promotion before claiming a complete chess engine.",
starter:`public class ChessMove {
 public enum Kind {ROOK,BISHOP,QUEEN,KNIGHT,KING}
 public void place(int row,int col,Kind kind,boolean white){throw new UnsupportedOperationException("TODO");}
 public boolean move(int r1,int c1,int r2,int c2){throw new UnsupportedOperationException("TODO");}
 public boolean undo(){throw new UnsupportedOperationException("TODO");}
 public Kind at(int row,int col){throw new UnsupportedOperationException("TODO");}
}`,
solution:`public class ChessMove {
 public enum Kind {
 ROOK {boolean accepts(int r,int c){return r==0||c==0;}},
 BISHOP {boolean accepts(int r,int c){return r==c;}},
 QUEEN {boolean accepts(int r,int c){return r==0||c==0||r==c;}},
 KNIGHT {boolean accepts(int r,int c){return r*c==2;}},
 KING {boolean accepts(int r,int c){return Math.max(r,c)==1;}};
 abstract boolean accepts(int r,int c);
 }
 private record Piece(Kind kind,boolean white){}
 private record Move(int r1,int c1,int r2,int c2,Piece captured){}
 private final Piece[][] board=new Piece[8][8];private final java.util.Deque<Move> history=new java.util.ArrayDeque<>();private boolean turn=true;
 private void bounds(int r,int c){if(r<0||c<0||r>=8||c>=8)throw new IllegalArgumentException();}
 public synchronized void place(int r,int c,Kind k,boolean white){bounds(r,c);if(!history.isEmpty())throw new IllegalStateException();board[r][c]=new Piece(k,white);}
 public synchronized Kind at(int r,int c){bounds(r,c);return board[r][c]==null?null:board[r][c].kind;}
 public synchronized boolean move(int r1,int c1,int r2,int c2){bounds(r1,c1);bounds(r2,c2);Piece p=board[r1][c1],target=board[r2][c2];if(p==null||p.white!=turn||r1==r2&&c1==c2||target!=null&&target.white==p.white)return false;int dr=Math.abs(r2-r1),dc=Math.abs(c2-c1);if(!p.kind.accepts(dr,dc))return false;if(p.kind!=Kind.KNIGHT){int sr=Integer.compare(r2,r1),sc=Integer.compare(c2,c1);for(int r=r1+sr,c=c1+sc;r!=r2||c!=c2;r+=sr,c+=sc)if(board[r][c]!=null)return false;}history.push(new Move(r1,c1,r2,c2,target));board[r2][c2]=p;board[r1][c1]=null;turn=!turn;return true;}
 public synchronized boolean undo(){if(history.isEmpty())return false;Move m=history.pop();board[m.r1][m.c1]=board[m.r2][m.c2];board[m.r2][m.c2]=m.captured;turn=!turn;return true;}
}`,
test:`var x=new ChessMove();x.place(0,0,ChessMove.Kind.ROOK,true);x.place(0,3,ChessMove.Kind.KNIGHT,false);check(x.move(0,0,0,3));check(x.at(0,3)==ChessMove.Kind.ROOK);check(x.undo());check(x.at(0,3)==ChessMove.Kind.KNIGHT);`,
edge:`x.place(0,1,ChessMove.Kind.BISHOP,true);check(!x.move(0,0,0,3));check(!x.move(0,0,1,1));check(!x.undo());`,
complexity:"O(board dimension) for sliding path validation, O(1) knight movement and undo, O(moves) undo history. Pseudo-legal validation does not enforce king safety."
}
});
Object.entries(fullExercises).forEach(([i,p])=>exercises[i][3]=p.contract);

const lessonDepth={
"0-0":{
objectives:["Identify the state invariant of an aggregate.","Refactor a conditional policy into a substitutable interface.","Explain why a narrower interface reduces coupling."],
sections:[
["Encapsulation is control over valid state","A class earns its boundary by keeping a rule true. A BankAccount should expose debit(amount), not setBalance(balance), because debit can reject negative amounts and insufficient funds before updating state. Private fields alone do not provide encapsulation when callers can obtain and mutate the underlying collection. Return immutable snapshots or a restricted view."],
["SOLID as change analysis","Single responsibility means a coherent reason to change. Tax rules and receipt formatting often change independently, so separating them keeps tax changes from disturbing presentation. Open/closed design uses a stable extension point after a real variation is identified. Liskov substitution requires preserving preconditions, postconditions and observable behavior. A ReadOnlyList that inherits add() and throws unexpectedly violates the caller's mutable-list contract."],
["Composition and dependency inversion","A Checkout depends on PricingPolicy, supplied through its constructor. The policy can vary without subclassing Checkout. Interface segregation keeps a notification sender independent of delivery-history administration. Dependency inversion points domain code toward an interface it owns, with HTTP and database adapters outside the domain. Avoid one interface per class when no alternate behavior or test boundary exists."],
["Failure analysis","If two checkout requests share a mutable discount strategy, one customer's discount can leak into another request. Keep policy implementations immutable or scoped per request. An interface does not itself make an implementation thread-safe. State the concurrency contract in the type's documentation."]
],nodes:["Checkout","PricingPolicy","MemberPricing"],question:"Why can a square violate a mutable rectangle contract?",answer:"If setWidth promises to preserve height, a Square that changes both dimensions strengthens behavior in a way callers do not expect. Model immutable shapes or separate interfaces by supported operations.",assignment:"Implement fixed and percentage pricing policies. Test zero amounts, overflow, incompatible currencies and substitution through one shared contract suite.",exercise:2
},
"0-1":{
objectives:["Implement safe lazy publication.","Select factory method, abstract factory or builder from a concrete requirement.","Test construction invariants."],
sections:[
["Publication and double-checked locking","Construction is more than allocating memory. Another thread must observe initialized fields. A volatile instance reference provides publication ordering. Read it into a local variable for the fast path, then synchronize and check again before constructing. Without the second check, two threads that observed null can each create an instance. Without volatile, ordinary mutable field visibility is not guaranteed by this pattern."],
["Factory boundaries","Factory Method delegates one product creation operation to a subclass or implementation. Abstract Factory produces a compatible family, such as WindowsButton and WindowsMenu. A registry of factories is often simpler than a subclass hierarchy when selection depends on runtime configuration. Keep domain decisions out of generic object factories."],
["Builders and validity","A builder accumulates optional fields and validates the final combination in build(). Copy mutable collections so later builder changes cannot mutate the built object. Required fields can live in the builder constructor. A fluent API improves readability but does not automatically ensure valid combinations. Validate cross-field constraints such as endTime >= startTime."],
["Singleton operational limits","A singleton is scoped to a class loader and process. It does not enforce one global leader across a cluster. Mutable global configuration introduces test interference, hidden dependencies and reload races. Prefer an immutable configuration snapshot swapped atomically, and inject configuration into components when possible."]
],nodes:["Client","Factory / Builder","Immutable Product"],question:"Why is volatile necessary in double-checked locking?",answer:"The volatile write publishes prior constructor writes to readers of the same reference. The monitor prevents duplicate construction on the slow path, while volatile also protects readers that skip that monitor.",assignment:"Implement DCL and initialization-on-demand holder alternatives. Run 100 simultaneous lookups, then document class-loader and serialization limitations.",exercise:0
},
"0-2":{
objectives:["Distinguish behavioral selection from lifecycle transitions.","Compose adapters and decorators in a known order.","Implement undo through commands."],
sections:[
["Structural patterns","Adapter translates one contract to another, such as an email SDK into a NotificationChannel. Decorator preserves the interface while adding behavior, such as tracing or retries. Proxy controls access, location or creation, such as a lazy remote client. Composite gives leaves and containers a uniform operation. Treat transparency carefully when wrappers change exceptions, latency or idempotency."],
["Strategy, State and Command","Strategy chooses an algorithm without representing a lifecycle. State delegates operations according to legal transitions, such as HELD to CONFIRMED. Command stores an action and sufficient data to execute or undo it. Undo is not always an inverse network call; an external payment refund is a new business operation with its own failure modes."],
["Observer and chain of responsibility","Observer broadcasts an event to subscribers. Decide whether delivery is synchronous, ordered and isolated from subscriber failures. A chain sends a request through handlers until one handles or rejects it. Authentication, quota and validation handlers should have explicit ordering and short-circuit semantics."],
["Composition hazards","Retry(Logging(Send)) logs each attempt, while Logging(Retry(Send)) may log one logical operation. Retrying a non-idempotent send after an ambiguous timeout can duplicate a message. Document wrapper order, exception policy and idempotency ownership before composing decorators."]
],nodes:["Caller","Decorator / State","Channel Adapter"],question:"When does Strategy become the wrong abstraction?",answer:"When the object's legal operations depend on a lifecycle and transitions must enforce invariants, State makes those rules explicit. Strategy alone tends to leave transition checks scattered in callers.",assignment:"Build email and SMS adapters, tracing and retry decorators, and a delivery command. Test wrapper ordering and duplicate provider outcomes.",exercise:2
},
"0-3":{
objectives:["Prove a lock covers every access to an invariant.","Remove circular wait using canonical ordering.","Choose blocking queues or CAS from contention and backpressure needs."],
sections:[
["Atomicity is a compound property","ConcurrentHashMap makes individual map operations safe, but get followed by put is not an atomic reservation. Use compute, putIfAbsent or one lock covering the whole decision. A lock on each account still permits deadlock if transfer A→B acquires A then B while transfer B→A acquires B then A."],
["Canonical lock ordering","Give resources stable unique IDs and always acquire lower ID first. Handle self-transfers without locking twice unnecessarily. Release in reverse order in finally blocks. tryLock with a deadline can bound waiting, but retry loops need jitter and a retry budget to avoid livelock."],
["Choosing synchronization","ReentrantLock supports interruptible and timed acquisition and multiple Conditions. ReadWriteLock helps when reads dominate and are long enough to amortize coordination. StampedLock optimistic reads require validation after copying every field. Its stamps are not reentrant locks. CAS works for small atomic state transitions; contention can cause repeated retries and starvation."],
["Bounded producer-consumer","A finite queue connects producer throughput to consumer capacity. put blocks when full and take blocks when empty. Define interruption, shutdown and poison-pill handling. An unbounded queue can hide overload until heap exhaustion. Queue capacity absorbs bursts; it cannot solve a permanently slower consumer."]
],nodes:["Producer","Bounded Queue","Consumer"],question:"Does a thread-safe map make inventory decrement safe?",answer:"Only if the check and decrement form one atomic operation. A separate get and put allows two threads to see one available item and both claim it.",assignment:"Implement a bounded queue with interruption and close semantics. Test full and empty blocking, shutdown, 100 producers and an invariant that accepted items are consumed once.",exercise:10
},
"0-4":{
objectives:["Model inventory separately from booking state.","Choose heaps and ordered sets for scheduling.","Explain exact versus greedy settlement."],
sections:[
["Parking allocation","Represent immutable spot metadata separately from occupancy and tickets. A priority queue ordered by floor, distance and spot ID finds the nearest available compatible spot. Keep a heap per compatibility class to avoid scanning unrelated spots. Allocate the spot and create its ticket under one atomic boundary. Release exactly once using ticket identity."],
["Elevator LOOK scheduling","SCAN goes to the end of the physical range before reversing. LOOK reverses at the last requested stop. Maintain requests in ordered sets or directional heaps. Requests arriving behind a moving car wait for reversal. A constantly replenished forward stream can starve backward requests, so a production dispatcher needs aging or a maximum sweep policy."],
["Expense settlement","Use integer minor units and distribute division remainders deterministically. Every expense must preserve sum(net balances)=0. Matching largest debtors and creditors produces a valid settlement with at most nonzeroBalances−1 transfers, but can miss the minimum number of transactions. Exact search pairs opposite signs and backtracks, with exponential complexity."],
["Seat versus ShowSeat","Seat identifies a physical seat in an auditorium. ShowSeat identifies availability for a particular show. A hold belongs to a user and expiry. Hold all requested seats atomically, and check ownership plus expiry again at confirmation. A background cleanup task is an optimization; correctness must not depend on prompt cleanup."]
],nodes:["Booking API","ShowSeat Hold","Confirmed Ticket"],question:"Can a delayed cleanup job cause double booking?",answer:"Cleanup delay must not affect correctness. The transaction that acquires or confirms a hold checks the stored expiry against the authoritative clock and enforces a unique show-seat booking constraint.",assignment:"Implement two machine-coding problems, then add one surprise requirement to each. Include concurrent seat acquisition and ticket-release idempotency tests.",exercise:9
},
"0-5":{
objectives:["Define aggregate transaction boundaries.","Implement immutable money values.","Map optimistic versions and inheritance to SQL."],
sections:[
["Aggregate boundaries","An aggregate is a consistency boundary, not every object reachable through references. An Order owns its lines because line changes affect the total and order state. A Customer may own thousands of orders, so placing all orders in one customer aggregate would create excessive contention and loading cost. Refer to other aggregates by ID."],
["Money and value objects","Money(long cents,String currency) should reject missing currency, use Math.addExact for arithmetic and reject cross-currency addition. The name cents assumes two decimal places; real currency minor-unit exponents differ. Domain amounts must use a clearly specified unit. Value equality uses amount and currency, while entity equality uses identity."],
["Optimistic concurrency","UPDATE orders SET state=?, version=version+1 WHERE id=? AND version=? succeeds only for the version read. Zero affected rows means conflict or deletion. Retry by reloading and reevaluating the domain command. Blindly repeating a stale state update can violate the business invariant. JPA @Version automates the version predicate."],
["Relational mapping","Single-table inheritance permits one query but creates nullable subtype columns and weaker subtype constraints. Joined-table inheritance normalizes subtype fields but adds joins. Composite index order follows access patterns: (account_id,created_at) supports one account's time range, while a query on created_at alone may require another index. Indexes add write and storage cost."]
],nodes:["Order Aggregate","Version Predicate","Relational Tables"],question:"Why not put every related entity in one aggregate?",answer:"The transaction becomes large, contention rises, and unrelated updates serialize. Keep only the data needed to enforce a synchronous invariant within the boundary.",assignment:"Model an order and ledger with immutable money. Write an optimistic-lock conflict test and SQL for the two dominant read paths.",exercise:7
},
"0-6":{
objectives:["Identify happens-before edges.","Build a bounded scatter-gather pipeline.","Explain timeout, cancellation and Java 21 virtual-thread pinning."],
sections:[
["Java Memory Model","Program order, monitor unlock→subsequent lock, volatile write→subsequent read, thread start and successful join establish ordering relationships. Visibility is not the same as atomicity: volatile count++ still performs a read, addition and write. Immutable objects need safe publication when referenced from mutable shared structures."],
["CompletableFuture scatter-gather","Issue independent requests concurrently, apply per-dependency deadlines and combine results. allOf waits for completion but does not collect typed values. A timeout completes the future exceptionally; it does not necessarily interrupt an underlying socket request. Configure transport deadlines too. Avoid blocking joins inside the same small executor that must execute the queued work."],
["Bulkheads and fallbacks","Separate executors or semaphores prevent one slow dependency from consuming all concurrency. A fallback should preserve its stated semantics, such as returning a stale profile with a freshness marker. Catching every exception and returning an empty result hides outages and corrupts metrics. Track timeout, rejection and fallback counts separately."],
["Virtual threads","Virtual threads reduce the cost of many blocking tasks but do not increase database connection capacity. Use one virtual thread per task and bound access to scarce resources with semaphores. On Java 21, blocking while holding synchronized can pin a carrier thread. Diagnose with JFR and avoid holding monitors across slow I/O. Later JDKs change some pinning behavior, so match guidance to the runtime."]
],nodes:["Request","Bounded Futures","Dependency Results"],question:"Why can orTimeout leave resource usage high?",answer:"It changes the future's completion state, while the underlying operation may continue. A transport timeout or explicit supported cancellation is needed to release the socket or connection.",assignment:"Implement three dependency calls with different deadlines, one stale-data fallback and a semaphore. Demonstrate bounded in-flight work during a dependency stall.",exercise:10
},
"0-7":{
objectives:["Separate chess movement from board legality.","Design a bounded asynchronous logger.","Compose eligibility rules with specifications."],
sections:[
["Chess modeling","A piece movement rule checks geometry, but legal chess also requires board occupancy, turn ownership and king safety. Apply a candidate move temporarily, evaluate attacks on the moving side's king, then restore if illegal. An undo command must retain captured pieces and special state such as castling rights and en-passant availability."],
["Asynchronous logger","Producers publish structured events into a bounded buffer and a consumer batches appends. Decide whether overload blocks producers, drops lower-severity events or spills to disk. A ring buffer requires sequence publication so consumers never observe partially initialized entries. Lock-free does not mean wait-free, and a correct multi-producer implementation needs more than an atomic index."],
["Appender contracts","File, console and remote appenders have different failure modes. Flush defines what has reached the appender, while durability may require fsync or a remote acknowledgement. A slow remote appender should not stall an emergency local error path. Preserve event timestamps and ordering metadata through batching."],
["Specification rules","A Specification<T> answers whether a candidate satisfies a rule. and, or and not compose rules. Keep evaluation pure when possible. If a rule calls a remote service, short-circuit order affects latency and failure behavior. Return structured rejection reasons when the product needs an explanation."]
],nodes:["Command / Event","Rule or Buffer","Board / Appender"],question:"What must an undo command store beyond source and destination?",answer:"Captured piece, prior turn, castling rights, en-passant target, promotion information and move counters as applicable. Reconstructing these from the current board can lose information.",assignment:"Add king-safety validation to the chess lab, implement a bounded logger with a documented overload policy, and test composed coupon rules.",exercise:11
},
"0-8":{
objectives:["Design tests around observable invariants.","Use a fake clock for expiry.","Separate stress evidence from correctness arguments."],
sections:[
["Contract testing","Test a shared interface with the same scenarios against each implementation. Include zero, boundary, invalid and repeated operations. Tests that only reproduce implementation branches can miss an incorrect requirement. Start from invariants such as stock never negative and successful reservations never sharing a seat."],
["Deterministic concurrency","Coordinate actors with barriers or latches so operations overlap at the intended point. Avoid Thread.sleep as a synchronization mechanism. Record operation start and completion histories for small linearizability checks. A stress test that passes many times is useful evidence but does not prove all interleavings safe."],
["Time-dependent behavior","Inject a clock into leases, TTL caches and token buckets. Test just before expiry, exactly at expiry and just after. Use monotonic elapsed time for refill calculations. Wall-clock corrections can move backward, so elapsed-time logic must not grant extra tokens or extend leases unexpectedly."],
["Review and observability","Review domain invariants, failure atomicity, resource ownership and shutdown. Define metrics for rejected work, queue depth, lock contention and expired reservations. Keep test fixtures isolated and verify that threads and executors terminate after tests."]
],nodes:["Test Actors","Controlled Clock","Invariant Assertions"],question:"Why can a passing 100-thread test still hide a race?",answer:"The scheduler may never exercise the harmful interleaving. Combine controlled overlap, a synchronization argument and targeted stress or model checking.",assignment:"Write a design-review checklist for one lab solution and add a regression test that fails for a deliberately non-atomic implementation.",exercise:4
}
};
Object.assign(lessonDepth,{
"1-0":{objectives:["Trace a request from DNS to storage.","Choose L4 or L7 routing.","Quantify remapping under membership changes."],sections:[
["DNS and connection establishment","A recursive resolver caches records until their TTL expires, but clients and intermediaries can impose additional caching behavior. Reducing TTL shortly before failover does not invalidate already cached answers. Separate DNS routing decisions from connection-level draining. TLS session resumption saves handshake work but does not remove application authorization."],
["HTTP/2, HTTP/3 and RPC","HTTP/2 multiplexes application streams over one TCP connection. Loss of a TCP segment can delay all streams waiting behind it. HTTP/3 uses QUIC streams so loss on one stream need not block delivery on another. gRPC adds typed service contracts and streaming on top of HTTP semantics. REST is useful for resource-oriented APIs and broad client compatibility. Neither transport choice provides application idempotency automatically."],
["Load balancing and gateways","An L4 balancer routes connections using transport metadata and can preserve protocol independence. L7 routing can inspect paths, headers and application health. Long-lived connections create uneven load even with uniform connection counts, so measure active work and queue depth. Gateways centralize authentication, request limits and routing, but can become a shared failure domain."],
["Consistent hashing","Place each physical node at multiple hashed positions on a ring. A key maps to its clockwise successor. Adding a node takes a subset of ranges from existing owners instead of remapping nearly all keys as modulo-N hashing does. Virtual nodes smooth distribution but cannot solve a single hot key. Membership epochs and coordinated transfer prevent clients with different ring views from silently losing writes."]
],nodes:["DNS / Client","L7 Gateway","Hash Ring"],question:"Why can equal connection counts still overload one server?",answer:"Connections carry different request rates, lifetimes and request costs. Use active-request or latency-aware routing where appropriate and drain long-lived connections deliberately.",assignment:"Implement the virtual-node ring and measure key movement over 10,000 keys when adding and removing a member.",exercise:12},
"1-1":{objectives:["Trace B+ tree and LSM reads and writes.","Choose a shard key from access patterns.","Provide read-your-writes under replica lag."],sections:[
["B+ tree storage","Internal nodes route searches and leaves hold ordered keys or row references. High fan-out keeps tree height small. Range scans walk adjacent leaves. Updating random pages can require reads, dirty-page writes and page splits. A covering index can satisfy a query without fetching table rows, at the cost of larger index entries and write amplification."],
["LSM storage","A write appends to the WAL and updates a memtable. Full memtables flush into immutable sorted files. Reads consult memory and relevant SSTables, using Bloom filters to skip files that definitely lack a key. Compaction merges files and removes obsolete values and tombstones when safe. Tuning trades write amplification, read amplification and space amplification."],
["Replication and consistency","Leader-follower replication simplifies write ordering but introduces lag. Read-your-writes can route a session to the leader or require a follower to reach a returned log position. Multi-leader replication improves write locality while introducing conflicting concurrent updates. Last-write-wins depends on timestamps and may discard valid writes under clock skew."],
["Sharding","Hash sharding distributes load but makes range queries fan out. Range sharding supports ordered access but can create a hot tail. Tenant sharding simplifies locality but large tenants can dominate a shard. Reshard through an explicit migration protocol with copy, catch-up and ownership transfer. A global secondary index is itself a distributed system that must handle lag and partial failure."]
],nodes:["WAL / Memtable","SSTables / B+Tree","Replicas"],question:"Does a Bloom filter eliminate disk reads?",answer:"It can eliminate a file lookup for a definite absence. False positives still require checking the file, and a positive result never proves a key exists.",assignment:"Compare an append-heavy metrics workload with account transaction lookups. Specify indexes, compaction cost, shard key and session-consistency behavior.",exercise:5},
"1-2":{objectives:["Choose cache write semantics.","Design an outbox and idempotent consumer.","Explain CAP, PACELC and saga recovery."],sections:[
["Cache failure families","A stampede occurs when many requests refill the same expired key. Coalesce concurrent misses and use soft TTLs or stale-while-revalidate. Penetration repeatedly requests absent data; short negative caching and Bloom filters can help. An avalanche expires many keys together; add TTL jitter and limit refill concurrency. A hot key can exceed one shard's capacity even when cluster averages look healthy."],
["Write semantics","Cache-aside writes the source of truth and invalidates cache, but races between a miss and invalidation can repopulate stale data. Versioned entries or carefully ordered invalidation mitigate this. Write-through adds cache and database work to request latency. Write-behind acknowledges before durable storage and needs a durable buffer if data loss is unacceptable."],
["Kafka, outbox and CDC","A Kafka partition is an ordered log. A consumer group assigns a partition to one consumer at a time, so partition count bounds parallelism. Commit a domain row and outbox event in the same database transaction, then publish through CDC or a relay. Relay retries and consumer restarts can duplicate events. Deduplicate using an event ID in the same transaction as the consumer's state change."],
["CAP, PACELC and sagas","During a network partition, an operation cannot both guarantee a single linearizable result and respond successfully from every disconnected side. CAP availability is a precise response property, not a monthly uptime percentage. PACELC also asks about latency versus consistency when the network is healthy. A saga coordinates local transactions and compensations, but compensation is a business action that may fail and require manual resolution."]
],nodes:["Transaction + Outbox","Kafka Partition","Idempotent Consumer"],question:"Why does an outbox still need consumer deduplication?",answer:"A relay can publish and crash before recording progress. Publishing again is necessary for liveness, so the consumer must make duplicate handling atomic with its own state change.",assignment:"Specify an order-created event with schema version, outbox transaction, partition key and deduplication table. Add a retry and DLQ policy.",exercise:10},
"1-3":{objectives:["Explain Raft terms, election and commit.","State assumptions behind quorum intersection.","Reject stale lease owners with fencing."],sections:[
["Raft reasoning","Terms identify leadership epochs. A candidate requests votes and needs a majority. Randomized election timeouts reduce repeated split votes. A leader replicates log entries and advances commitment under Raft's rules, including the current-term condition. A follower with an outdated log cannot become leader merely by responding quickly. Membership changes require overlapping quorums rather than replacing the cluster atomically."],
["Quorum intersection","R+W>N means every read set intersects every write set for a fixed set of N replicas. It does not specify which version to return, how concurrent writers are ordered, or how failed and sloppy quorums behave. Linearizability needs an actual protocol with appropriate ordering, acknowledgement and read validation. W>N/2 gives intersecting write quorums, but timestamps alone do not make a multiwriter system linearizable."],
["Lease expiry and fencing","A worker can pause for GC, lose its lease, then resume and write stale data after a new worker acquires ownership. Checking lease validity only in the worker is insufficient. Issue increasing fencing tokens from a durable authority and have the protected storage reject writes with an older token. The token must be checked at the side effect boundary."],
["Physical and logical clocks","Snowflake-style IDs combine time, worker ID and sequence bits. Clock rollback and worker-ID reuse can break uniqueness without an explicit policy. Lamport clocks preserve causal ordering in one direction but cannot infer causality from timestamps alone. Hybrid logical clocks combine physical time with a logical counter, providing useful ordering while tracking clock uncertainty."]
],nodes:["Quorum / Leader","Fencing Token","Protected Storage"],question:"Why does a distributed lock not guarantee exclusive effects?",answer:"A stale owner may keep running after its lease expires. The destination must enforce a monotonically increasing fencing token so that stale actions are rejected.",assignment:"Trace a three-node election through a partition and GC pause. Write a storage update predicate that rejects an old fencing token.",exercise:9},
"1-4":{objectives:["Compare lexical and vector retrieval.","Define watermark and late-event policies.","Design regional cells and load shedding."],sections:[
["Lexical and vector search","An inverted index maps terms to document postings. BM25 combines term rarity and normalized term frequency. HNSW builds a multilayer proximity graph and searches approximate nearest neighbors. Higher search breadth improves recall but costs latency. Embedding model changes can require reindexing. Hybrid retrieval combines lexical precision and semantic recall, then reranks a bounded candidate set."],
["Event time and watermarks","Processing time is when the engine observes an event; event time is when the source says it occurred. A watermark estimates that events older than a timestamp are unlikely to arrive. It is a progress assertion, not proof that all earlier data arrived. Specify allowed lateness, update/retraction semantics and a side output for excessively late events. Idle partitions must not hold back all progress indefinitely."],
["Multi-region ownership","Active-active serving can mean active reads in every region while writes remain single-owner per entity. Concurrent multi-region writes require conflict resolution or coordination. Choose routing based on latency, residency and failure domains. A failover plan must handle replication lag, stale DNS and clients retrying to two regions."],
["Cells and load shedding","A cell contains a bounded slice of tenants and its own dependencies, reducing blast radius. Routing assigns a tenant to a cell and prevents one unhealthy cell from consuming every fallback resource. Reject excess work before queues create unbounded tail latency. Reserve capacity for critical traffic and use admission control based on concurrency, queue age or resource utilization."]
],nodes:["Ingest / Search","Stream / Vector Index","Regional Cells"],question:"Can a watermark guarantee no late data?",answer:"No. It reflects a configured progress estimate. The application must define how to update results or route events that arrive after the watermark.",assignment:"Design a metrics search service with a lexical/vector query path, event-time aggregation and regional cell failure plan.",exercise:10}
});
const caseDepth=[
["2-0",["Redirect latency below 50 ms at the service boundary","Unique short codes under retries","Abuse and expiry controls"],[
["Capacity and keyspace","Assume 100 million new links per month and 100 reads per write. This is about 38.6 writes/sec and 3,858 reads/sec on average, or 11,574 peak reads/sec at 3×. At 500 bytes per link, primary growth is 50 GB/month before indexes. Seven Base62 characters offer 62^7 ≈ 3.52 trillion codes. Keyspace size does not by itself prevent collisions."],
["API and model","POST /links accepts destination, optional expiry and an idempotency key. Store code as a unique primary key, destination, owner, creation time and expiry. GET /{code} checks expiry and returns a redirect. A 301 may persist in client caches and bypass future analytics or destination changes. A 302 preserves server control but still needs appropriate cache headers."],
["ID allocation","A range allocator hands workers disjoint numeric intervals that they encode in Base62. Persist the high watermark before issuing a range. Worker crashes waste IDs but must not reuse them. A coordination service such as ZooKeeper can manage allocation metadata, but placing it on every redirect would create an unnecessary critical-path dependency."],
["Failure and abuse","Cache popular mappings with bounded TTL and negative cache absent codes briefly. If cache fails, coalesce misses and rate-limit database fallback. Validate allowed URL schemes and add abuse reporting. Analytics should be asynchronous so event-pipeline failure does not block redirect traffic."]
],"Why avoid a coordinator lookup on every redirect?","Redirect traffic is read-heavy and can scale through caches. The coordinator belongs on the low-rate ID allocation path, where failures can be absorbed by already allocated ranges.",13],
["2-1",["Durable sender ACK","Per-conversation ordering","Reconnect and offline recovery"],[
["Connection capacity","At 50 million concurrent connections and 32 KB of application and transport state per connection, connection state alone is roughly 1.6 TB. At 100,000 connections per gateway, at least 500 gateways are needed before redundancy and CPU constraints. A 30-second heartbeat interval creates about 1.67 million heartbeats/sec in each direction."],
["Message path","The client sends a stable message ID. The service authenticates conversation membership, writes the message to durable storage and assigns an ordering position. Only then does it ACK acceptance. Delivery ACK and read receipt are separate states. A session directory maps user devices to gateways, but stale directory entries must be recoverable through reconnect and durable inbox reads."],
["Ordering and offline inbox","Partition by conversation for ordering, or assign a per-conversation sequence through one owner. A user can have multiple devices with independent cursors. Store messages once and maintain recipient delivery state or inbox references. Reconnection asks for messages after the last durable cursor, and the client deduplicates message IDs."],
["Failure","A gateway crash loses sockets but must not lose acknowledged messages. Use randomized reconnect delays to avoid a thundering herd. A persist-success/ACK-loss race leads the sender to retry, so the unique message ID must prevent duplicate logical messages. Presence can be eventually consistent while message durability remains stronger."]
],"What does sent mean?","Define accepted, delivered and read separately. Accepted means durably stored. Delivered means an intended device acknowledged receipt. Read is a user-interface event with privacy and multi-device semantics.",16],
["2-2",["Resumable upload","Recoverable transcoding","Adaptive delivery"],[
["Capacity","A 5 Mbps video stream consumes roughly 2.25 GB per viewer-hour. One million concurrent viewers require about 5 Tbps of edge egress. The origin should serve cache fills, not every viewer. Encode multiple renditions and account for their combined storage, thumbnails, subtitles and replication."],
["Upload and processing","Issue upload IDs and signed chunk destinations. Track chunk checksums and completion state. Finalization validates all chunks before creating a media asset. A DAG scheduler fans out transcoding tasks by codec and rendition, then packages HLS or DASH segments. Task identities make retries idempotent, and manifests become visible only after required assets are ready."],
["Playback","The player chooses bitrate using estimated throughput, buffer occupancy and device capabilities. Smaller segments reduce adaptation delay but increase request overhead. A CDN caches immutable segment URLs while manifests can have shorter TTLs. Signed URLs and DRM are separate controls with different trust boundaries."],
["Failure","A rendition failure should retry only that DAG node. Keep source uploads until processing and retention policies allow deletion. If an edge misses, shield the origin through regional caches and request coalescing. Measure startup time, rebuffer ratio, bitrate and fatal playback errors rather than only API latency."]
],"Why publish the manifest last?","A visible manifest that references missing segments causes playback failures. Final publication acts as a readiness boundary after the necessary objects have been verified.",22],
["2-3",["Fresh location search","Exclusive driver assignment","Controlled dispatch retries"],[
["Location capacity","1.25 million drivers reporting once per second produce 1.25 million updates/sec. At 100 bytes per update this is 125 MB/sec before protocol overhead and replication. Keeping every point indefinitely is expensive, so separate the latest-location index from sampled history and regulatory retention."],
["Geospatial search","Map locations to H3 cells at a resolution appropriate to candidate density. Search the rider's cell and neighboring rings, then rank by estimated travel time rather than straight-line distance alone. Cell borders must not exclude nearby drivers. GPS quality and update age affect candidate confidence."],
["Dispatch state machine","A trip transitions REQUESTED → OFFERED → ACCEPTED or EXPIRED. Reserve a candidate driver with an owner token and TTL. Sequential offers reduce duplicate contention but increase latency; bounded parallel offers require an atomic winner decision and cancellation of losers. Confirm driver and trip ownership in a durable transaction."],
["Failure","A Redis lease is a provisional gate, not the durable trip record. If a driver accepts after timeout, reject a stale offer token. Reconcile offers after process crashes. A regional location outage can widen search and use bounded stale data, but the app must show reduced confidence and avoid creating two active assignments."]
],"Why is a Redis lock alone insufficient?","It can expire or disappear while a worker continues. Durable assignment constraints and offer ownership checks must reject stale confirmations.",21],
["2-4",["Bound feed read latency","Control celebrity fan-out","Stable pagination"],[
["Workload","Assume 10 million DAU, 20 feed reads/day and one post/day. Average feed QPS is about 2,315 and write QPS about 116. At a 3× peak, reads reach 6,944 QPS. Fan-out cost depends on follower distribution, so average follower count hides celebrity tails."],
["Hybrid fan-out","Push ordinary authors' post IDs into follower inboxes asynchronously. Keep celebrity posts in author timelines and pull them during reads. Merge candidate streams by a ranking or time key. The threshold should compare expected fan-out writes with follower read frequency, not use one universal follower number."],
["Data and pagination","Store immutable post IDs and creation times separately from mutable engagement. Use a stable cursor containing the ranking boundary and tie-breaker ID. Offset pagination drifts under inserts and is expensive at deep offsets. Shard like counters when one post becomes hot, then reconcile approximate totals."],
["Failure","Fan-out jobs need deduplication and resumable progress. Deletions and privacy changes must be enforced on read even if old inbox references remain. A ranking outage can fall back to chronological order. Bound candidate retrieval so one celebrity cannot dominate CPU or network work."]
],"How do privacy changes affect precomputed feeds?","Precomputed references are not authorization. Recheck visibility at read time and asynchronously remove stale references.",17],
["2-5",["No oversell","Idempotent checkout","Reservation expiry and reconciliation"],[
["Inventory invariant","For each SKU, sold + active reservations must not exceed available supply. Redis Lua can atomically gate requests but a lost or rebuilt cache must not invalidate the durable invariant. Use a database conditional update or reservation ledger as the authority for committed stock."],
["Checkout flow","Create an idempotent order request, reserve inventory with expiry, initiate payment, then confirm the reservation. Do not hold a database transaction open while calling a payment provider. A payment success after reservation expiry requires an explicit policy such as refund or controlled reallocation."],
["Overload","A flash sale can generate millions of attempts for a few thousand items. Admit a bounded number of requests through a waiting room or token gate, and reject excess load before it consumes database connections. Per-user limits and bot controls need their own state and consistency choices."],
["Recovery","Persist reservation status and payment attempts. A sweeper releases expired reservations using a compare-and-set state transition. Reconciliation detects payment/order disagreements. Retried confirmation and release must be idempotent and mutually exclusive. Monitor reservation age, oversell invariant violations and orphaned payments."]
],"What happens if payment succeeds after the hold expires?","The order cannot silently claim released inventory. Recheck durable stock and either allocate through a defined recovery path or refund the payment, recording the decision for reconciliation.",24],
["2-6",["Stable idempotency","Balanced ledger entries","Unknown-outcome recovery"],[
["Idempotency contract","Scope the key to merchant and operation. Store a canonical request fingerprint, processing state and response. Reusing a key with a different amount or currency is an error. Persist the key before or atomically with the state transition. A concurrent duplicate should receive the same result or a documented in-progress response."],
["Ledger","Represent money in defined minor units and currency. A ledger transaction contains entries whose signed amounts sum to zero per currency. Append entries and use reversing transactions for corrections rather than mutating history. Database constraints, transaction boundaries and unique external references protect correctness."],
["Processor boundary","A timeout after sending a charge creates an unknown outcome. The processor may have charged successfully. Retry using its idempotency mechanism or query status by reference. Webhooks can duplicate or arrive out of order, so store event IDs and enforce legal state transitions. Authentication of webhook signatures is required before state changes."],
["Settlement and reconciliation","Authorization, capture and settlement are distinct. Compare processor settlement reports, internal ledger and bank movement. T+1 is an example settlement schedule rather than a universal guarantee. Reconciliation classifies missing, duplicate, amount-mismatched and late records and routes unresolved exceptions for review."]
],"Why is a timeout not equivalent to a declined payment?","A decline is a known negative outcome. A timeout is uncertainty about whether the side effect occurred. Treating it as failure and creating a new charge can double-charge the customer.",23],
["2-7",["Priority isolation","Preference enforcement","Bounded retry and provider failover"],[
["Priority capacity","Separate OTP and transactional traffic from marketing at queue, worker and provider-budget levels. A shared queue with a priority field can still suffer head-of-line blocking in consumers and connection pools. Define per-class deadlines and drop expired OTPs rather than delivering obsolete codes."],
["Delivery model","A notification request contains recipient, channel, template version, parameters, priority, expiry and idempotency key. Render templates with validated data and evaluate preferences at a defined time. Track requested, queued, attempted, provider-accepted and delivered states separately."],
["Retries","Retry transient failures with exponential backoff, jitter and an overall deadline. Permanent address errors should not consume the full retry budget. A DLQ stores the original request, failure reason and attempt history. Redrive must preserve idempotency and revalidate expiry and preferences."],
["Provider failover","A provider timeout may mean successful delivery with a lost response. Switching providers can create duplicates. Use provider idempotency where available and define product-specific tolerance. OTP delivery favors timeliness but must keep one active code policy coherent across channels. Observe delivery latency by priority and provider."]
],"Why isolate OTP from marketing beyond separate topics?","Shared worker pools, rate budgets or provider connections can still let marketing consume every resource. Isolation must cover the scarce resources on the delivery path.",18]
];
caseDepth.forEach(([id,objectives,sections,question,answer,problem])=>lessonDepth[id]={objectives,sections,question,answer,nodes:architectures[problem-13][0],assignment:"Deliver APIs, schema, capacity worksheet, architecture diagram, failure recovery sequence and a five-minute defense of the consistency choices.",exercise:problem});
const hldProfiles=[
{unit:"redirects/sec",rps:18000,writeFraction:.01,fanout:1,apiCapacity:12000,storeCapacity:6000,cacheable:true,slo:100,invariant:"Each short code maps to one authoritative destination.",schema:"links(code PK, destination, owner_id, created_at, expires_at)",api:"POST /links; GET /{code}",failure:"Cache loss turns hot redirects into database misses. Coalesce refills and serve bounded stale mappings."},
{unit:"checks/sec",rps:100000,writeFraction:1,fanout:1,apiCapacity:30000,storeCapacity:20000,cacheable:false,slo:20,invariant:"Admitted tokens never exceed refill plus configured burst per tenant.",schema:"bucket(tenant, tokens, last_refill, policy_version)",api:"POST /quota/check {tenant, cost}; PUT /policies/{tenant}",failure:"A partition requires an explicit fail-open, fail-closed or bounded local-budget policy."},
{unit:"paste reads/sec",rps:12000,writeFraction:.05,fanout:1,apiCapacity:12000,storeCapacity:6000,cacheable:true,slo:150,invariant:"Expired or private pastes cannot be read through an old cache entry.",schema:"pastes(id PK, blob_key, owner_id, visibility, expires_at, checksum)",api:"POST /pastes; GET /pastes/{id}; DELETE /pastes/{id}",failure:"Metadata can outlive a missing blob. Finalize only after object integrity verification and enforce authorization on every read."},
{unit:"messages/sec",rps:50000,writeFraction:1,fanout:2,apiCapacity:25000,storeCapacity:15000,cacheable:false,slo:250,invariant:"A sender ACK implies durable acceptance; duplicates share one message ID.",schema:"messages(conversation_id, sequence, message_id UNIQUE, body); cursors(device_id, conversation_id, sequence)",api:"WebSocket SEND/ACK; GET /conversations/{id}/messages?after=seq",failure:"Gateway failure causes reconnect storms. Recover from durable cursors with jitter and deduplication."},
{unit:"feed reads/sec",rps:30000,writeFraction:.05,fanout:1,apiCapacity:15000,storeCapacity:8000,cacheable:true,slo:300,invariant:"Every returned post passes current visibility checks.",schema:"posts(author_id, created_at, post_id); inbox(user_id, rank, post_id)",api:"POST /posts; GET /feed?cursor=token",failure:"Celebrity fan-out backlog requires pull-based merging and bounded candidate reads."},
{unit:"deliveries/sec",rps:50000,writeFraction:1,fanout:1.5,apiCapacity:20000,storeCapacity:10000,cacheable:false,slo:1000,invariant:"Retries preserve logical delivery identity and priority deadlines.",schema:"requests(id, priority, expiry); attempts(request_id, provider, status)",api:"POST /notifications; GET /notifications/{id}",failure:"Marketing backlog must not consume OTP workers, connection pools or provider budgets."},
{unit:"pages/sec",rps:10000,writeFraction:1,fanout:1,apiCapacity:4000,storeCapacity:8000,cacheable:false,slo:2000,invariant:"Per-host fetch schedules enforce politeness and robots rules.",schema:"frontier(url_hash, normalized_url, host, next_fetch, lease); pages(url_hash, fetched_at, content_hash)",api:"POST /crawl-seeds; GET /crawl-jobs/{id}",failure:"A host timeout must not stall other host queues. Expired fetch leases return work to the frontier."},
{unit:"prefix queries/sec",rps:60000,writeFraction:.01,fanout:1,apiCapacity:25000,storeCapacity:15000,cacheable:true,slo:50,invariant:"One query reads a coherent index version.",schema:"prefix_index(prefix, top_k, version); query_counts(term, window, count)",api:"GET /suggest?q=prefix&locale=en; POST /query-events",failure:"A partially published index produces missing suggestions. Build offline, validate and swap a version pointer."},
{unit:"location updates/sec",rps:1250000,writeFraction:1,fanout:1,apiCapacity:50000,storeCapacity:40000,cacheable:false,slo:500,invariant:"A driver has at most one active assignment.",schema:"locations(driver_id, h3_cell, timestamp); offers(id, trip_id, driver_id, token, expiry)",api:"PUT /drivers/{id}/location; POST /trips; POST /offers/{id}/accept",failure:"Stale location and expired offers require ownership checks at acceptance."},
{unit:"segment requests/sec",rps:200000,writeFraction:.001,fanout:1,apiCapacity:40000,storeCapacity:20000,cacheable:true,slo:200,invariant:"Published manifests reference ready, immutable segments.",schema:"assets(id, status, source_key); renditions(asset_id, codec, bitrate, manifest_key)",api:"POST /uploads; POST /uploads/{id}/complete; GET /assets/{id}/manifest",failure:"CDN misses can overload origin. Shield fills and preserve source assets for failed rendition retries."},
{unit:"payments/sec",rps:10000,writeFraction:1,fanout:2,apiCapacity:10000,storeCapacity:5000,cacheable:false,slo:1000,invariant:"Ledger entries balance per currency and an idempotency key has one request fingerprint.",schema:"payments(merchant_id, key UNIQUE, fingerprint, status); entries(transaction_id, account_id, amount, currency)",api:"POST /payments with Idempotency-Key; GET /payments/{id}; POST /webhooks",failure:"Processor timeouts create unknown outcomes. Reconcile by processor reference before issuing a new charge."},
{unit:"checkout attempts/sec",rps:100000,writeFraction:1,fanout:1,apiCapacity:20000,storeCapacity:6000,cacheable:false,slo:500,invariant:"Sold plus live reservations never exceeds supply.",schema:"stock(sku, available, version); reservations(id, sku, quantity, status, expiry)",api:"POST /reservations; POST /orders; POST /orders/{id}/confirm",failure:"Admission control must protect durable stock updates. Late payment success needs refund or reallocation policy."},
{unit:"samples/sec",rps:500000,writeFraction:1,fanout:1,apiCapacity:50000,storeCapacity:50000,cacheable:false,slo:2000,invariant:"Series identity is stable and retention policies apply to every storage tier.",schema:"series(metric, sorted_labels, series_id); samples(series_id, timestamp, value); logs(tenant, time, body)",api:"POST /metrics/batch; POST /logs/batch; GET /query?expression=...",failure:"Unbounded label cardinality exhausts memory. Enforce per-tenant series budgets, batch ingest and shed excess load."}
];
const extraHldGuides={
14:["Quota semantics","A globally strict quota needs coordination at the owner of the bucket. Regional token leases reduce latency but allow bounded overshoot equal to unused leased capacity. Choose token bucket for bursts, sliding log for precision at higher memory cost, or sliding counters for an approximation. Key by authenticated tenant and policy, not an untrusted client-supplied identifier. A single hot tenant can saturate one Redis shard even when the cluster has spare capacity."],
15:["Content and expiry","Store small metadata separately from large immutable text objects. Normalize content encoding, enforce a size limit and use checksums for upload integrity. Deduplication by content hash can reveal whether private content already exists unless the API prevents that side channel. Cache public immutable content, but authorization and expiry must still be enforced. Deletion includes metadata tombstones, cache invalidation and eventual object reclamation."],
19:["Frontier scheduling","Normalize URLs carefully without collapsing semantically distinct query parameters. Use a durable frontier and a visited set keyed by canonical URL hash. Separate per-host queues from global workers so politeness delays do not block unrelated hosts. Parse robots policies, limit redirects and response size, and treat crawler-provided URLs as untrusted network destinations. Content hashes detect duplicate pages. Leases let crashed fetches retry without permanently losing work."],
20:["Autocomplete indexing","Maintain a trie or prefix-to-top-K index and precompute ranked candidates for hot prefixes. An offline pipeline aggregates query frequency with abuse filtering and freshness decay. A small streaming overlay can add trending terms before the next full rebuild. Shard by locale or prefix range and replicate hot prefixes. Deletions and moderation must override stale index entries. Measure recall and ranking quality alongside latency."],
25:["Metrics and logs","Batch samples to reduce request overhead and partition by tenant plus series hash. A durable stream absorbs temporary storage slowdown. Event-time windows need a late-data policy. High-cardinality labels create many small series and large indexes, so quotas should account for active series as well as bytes. Downsample old metrics and expire raw samples. Separate alert evaluation from ad hoc queries so an expensive dashboard cannot delay paging."]
};
verifiedLectures.push(
{lesson:"0-0",title:"Strategy Pattern – Design Patterns (ep 1)",educator:"Christopher Okhravi",id:"v9ejT8FO-7I",checked:"2026-12-16",tags:["Strategy","Composition","Behavioral patterns"]},
{lesson:"0-2",title:"Strategy Pattern – Design Patterns (ep 1)",educator:"Christopher Okhravi",id:"v9ejT8FO-7I",checked:"2026-12-16",tags:["Strategy","Composition","Behavioral patterns"]},
{lesson:"1-1",title:"Database Indexing Explained (with PostgreSQL)",educator:"Hussein Nasser",id:"-qNSXK7s7_w",checked:"2026-12-16",tags:["Indexes","PostgreSQL","Query plans"]},
{lesson:"0-5",title:"Database Indexing Explained (with PostgreSQL)",educator:"Hussein Nasser",id:"-qNSXK7s7_w",checked:"2026-12-16",tags:["Indexes","PostgreSQL","Query plans"]},
{lesson:"1-2",title:"System Design: Why is Kafka fast?",educator:"ByteByteGo",id:"UNUz1-msbOM",checked:"2026-12-16",tags:["Sequential I/O","Zero-copy","Streaming"]},
{lesson:"2-7",title:"System Design: Why is Kafka fast?",educator:"ByteByteGo",id:"UNUz1-msbOM",checked:"2026-12-16",tags:["Sequential I/O","Zero-copy","Streaming"]}
);
fullExercises[11]={
contract:"Implement legal chess movement for all six piece types, alternating turns, obstruction, king safety, castling, en passant, promotion and undo. Use setup() for the standard position or place() for test positions. Coordinates use row 0 as White's home rank. The five-argument move selects a promotion piece.",
starter:`public class ChessMove {
 public enum Kind {PAWN,ROOK,BISHOP,QUEEN,KNIGHT,KING}
 public void setup(){throw new UnsupportedOperationException("TODO");}
 public void place(int row,int col,Kind kind,boolean white){throw new UnsupportedOperationException("TODO");}
 public boolean move(int r1,int c1,int r2,int c2){throw new UnsupportedOperationException("TODO");}
 public boolean move(int r1,int c1,int r2,int c2,Kind promotion){throw new UnsupportedOperationException("TODO");}
 public boolean undo(){throw new UnsupportedOperationException("TODO");}
 public Kind at(int row,int col){throw new UnsupportedOperationException("TODO");}
 public boolean inCheck(boolean white){throw new UnsupportedOperationException("TODO");}
}`,
solution:`public class ChessMove {
 public enum Kind {PAWN,ROOK,BISHOP,QUEEN,KNIGHT,KING}
 private record Piece(Kind kind,boolean white,boolean moved){}
 private record Snapshot(Piece[][] board,boolean turn,int epR,int epC){}
 private Piece[][] board=new Piece[8][8];private boolean turn=true;private int epR=-1,epC=-1;
 private final java.util.Deque<Snapshot> history=new java.util.ArrayDeque<>();
 private void bounds(int r,int c){if(r<0||c<0||r>=8||c>=8)throw new IllegalArgumentException();}
 private Piece[][] copy(){Piece[][] b=new Piece[8][8];for(int r=0;r<8;r++)b[r]=board[r].clone();return b;}
 public synchronized void setup(){board=new Piece[8][8];history.clear();turn=true;epR=epC=-1;Kind[] rank={Kind.ROOK,Kind.KNIGHT,Kind.BISHOP,Kind.QUEEN,Kind.KING,Kind.BISHOP,Kind.KNIGHT,Kind.ROOK};for(int c=0;c<8;c++){board[0][c]=new Piece(rank[c],true,false);board[1][c]=new Piece(Kind.PAWN,true,false);board[6][c]=new Piece(Kind.PAWN,false,false);board[7][c]=new Piece(rank[c],false,false);}}
 public synchronized void place(int r,int c,Kind kind,boolean white){bounds(r,c);if(!history.isEmpty())throw new IllegalStateException();board[r][c]=kind==null?null:new Piece(kind,white,false);}
 public synchronized Kind at(int r,int c){bounds(r,c);return board[r][c]==null?null:board[r][c].kind;}
 private boolean path(int r,int c,int rr,int cc){int dr=Integer.compare(rr,r),dc=Integer.compare(cc,c);for(r+=dr,c+=dc;r!=rr||c!=cc;r+=dr,c+=dc)if(board[r][c]!=null)return false;return true;}
 private boolean attacks(Piece p,int r,int c,int rr,int cc){int dr=Math.abs(rr-r),dc=Math.abs(cc-c);if(dr==0&&dc==0)return false;return switch(p.kind){
 case PAWN -> rr-r==(p.white?1:-1)&&dc==1;
 case KNIGHT -> dr*dc==2;
 case KING -> Math.max(dr,dc)==1;
 case ROOK -> (dr==0||dc==0)&&path(r,c,rr,cc);
 case BISHOP -> dr==dc&&path(r,c,rr,cc);
 case QUEEN -> (dr==0||dc==0||dr==dc)&&path(r,c,rr,cc);
 };}
 private boolean attacked(int r,int c,boolean byWhite){for(int i=0;i<8;i++)for(int j=0;j<8;j++){Piece p=board[i][j];if(p!=null&&p.white==byWhite&&attacks(p,i,j,r,c))return true;}return false;}
 public synchronized boolean inCheck(boolean white){for(int r=0;r<8;r++)for(int c=0;c<8;c++){Piece p=board[r][c];if(p!=null&&p.kind==Kind.KING&&p.white==white)return attacked(r,c,!white);}return false;}
 public synchronized boolean move(int r,int c,int rr,int cc){return move(r,c,rr,cc,Kind.QUEEN);}
 public synchronized boolean move(int r,int c,int rr,int cc,Kind promotion){
 bounds(r,c);bounds(rr,cc);Piece p=board[r][c],target=board[rr][cc];
 if(p==null||p.white!=turn||r==rr&&c==cc||target!=null&&(target.white==p.white||target.kind==Kind.KING))return false;
 boolean castle=false,enPassant=false;int rookFrom=-1,rookTo=-1,dir=p.white?1:-1;
 if(p.kind==Kind.PAWN){
  if(c==cc){if(target!=null)return false;if(rr-r==dir){}else if(rr-r==2*dir&&r==(p.white?1:6)&&!p.moved&&board[r+dir][c]==null){}else return false;}
  else if(Math.abs(cc-c)==1&&rr-r==dir){if(target==null){Piece victim=board[r][cc];if(rr!=epR||cc!=epC||victim==null||victim.kind!=Kind.PAWN||victim.white==p.white)return false;enPassant=true;}}
  else return false;
  if((rr==0||rr==7)&&(promotion==null||promotion==Kind.KING||promotion==Kind.PAWN))return false;
 }else if(p.kind==Kind.KING&&r==rr&&Math.abs(cc-c)==2){
  int home=p.white?0:7;if(p.moved||r!=home||c!=4||inCheck(p.white))return false;
  rookFrom=cc>c?7:0;rookTo=cc>c?5:3;Piece rook=board[r][rookFrom];
  if(rook==null||rook.kind!=Kind.ROOK||rook.white!=p.white||rook.moved||!path(r,c,r,rookFrom)||attacked(r,rookTo,!p.white)||attacked(rr,cc,!p.white))return false;castle=true;
 }else if(!attacks(p,r,c,rr,cc))return false;
 Snapshot old=new Snapshot(copy(),turn,epR,epC);
 board[r][c]=null;board[rr][cc]=new Piece(p.kind==Kind.PAWN&&(rr==0||rr==7)?promotion:p.kind,p.white,true);
 if(enPassant)board[r][cc]=null;
 if(castle){board[r][rookTo]=new Piece(Kind.ROOK,p.white,true);board[r][rookFrom]=null;}
 epR=epC=-1;if(p.kind==Kind.PAWN&&Math.abs(rr-r)==2){epR=(rr+r)/2;epC=c;}
 if(inCheck(p.white)){restore(old);return false;}
 history.push(old);turn=!turn;return true;
 }
 private void restore(Snapshot s){board=s.board;turn=s.turn;epR=s.epR;epC=s.epC;}
 public synchronized boolean undo(){if(history.isEmpty())return false;restore(history.pop());return true;}
}`,
test:`var x=new ChessMove();x.setup();check(x.move(1,4,3,4));check(x.move(6,4,4,4));check(x.move(0,6,2,5));check(x.undo());check(x.at(0,6)==ChessMove.Kind.KNIGHT);check(!x.move(0,2,3,5));
var castle=new ChessMove();castle.place(0,4,ChessMove.Kind.KING,true);castle.place(0,7,ChessMove.Kind.ROOK,true);castle.place(7,4,ChessMove.Kind.KING,false);check(castle.move(0,4,0,6));check(castle.at(0,5)==ChessMove.Kind.ROOK);check(castle.undo());check(castle.at(0,7)==ChessMove.Kind.ROOK);`,
edge:`var pin=new ChessMove();pin.place(0,4,ChessMove.Kind.KING,true);pin.place(1,4,ChessMove.Kind.ROOK,true);pin.place(7,4,ChessMove.Kind.ROOK,false);check(!pin.move(1,4,1,5));
var promo=new ChessMove();promo.place(6,0,ChessMove.Kind.PAWN,true);check(promo.move(6,0,7,0,ChessMove.Kind.KNIGHT));check(promo.at(7,0)==ChessMove.Kind.KNIGHT);
var ep=new ChessMove();ep.setup();check(ep.move(1,4,3,4));check(ep.move(6,0,5,0));check(ep.move(3,4,4,4));check(ep.move(6,3,4,3));check(ep.move(4,4,5,3));check(ep.at(4,3)==null);check(ep.undo());check(ep.at(4,3)==ChessMove.Kind.PAWN);`,
complexity:"On a fixed 8×8 board, validation is bounded. Generalized king-safety scanning is O(N³) including sliding attack paths. Each undo snapshot costs O(N²). This validator supports legal moves and special rules; match adjudication such as repetition and the fifty-move draw belongs in a separate game controller."
};
exercises[11][3]=fullExercises[11].contract;
const patternMatrices=[
[["Composition","Swap pricing without subclass explosion","Independent policy variation","Stable one-off behavior","More collaborators","Checkout pricing"],["Interface segregation","Keep clients independent of unused operations","Different consumer capabilities","Splitting a coherent contract arbitrarily","More interfaces","Read-only catalog APIs"]],
[["DCL singleton","Safe lazy publication","One shared process resource","Request-specific dependencies","Global coupling and testing cost","Configuration snapshot"],["Factory method","Defer product construction","One product hierarchy","Trivial stable constructors","More factory types","Storage adapter creation"],["Abstract factory","Create compatible product families","Multiple related platform products","Independent product choices","Family expansion touches factories","Cross-platform UI"],["Builder","Validate complex construction","Many optional fields and cross-field rules","Two required arguments","Extra type and copy cost","HTTP request configuration"]],
[["Decorator","Compose orthogonal behavior","Tracing, retry and compression","Order-sensitive effects without a contract","Wrapper ordering and stack depth","HTTP clients"],["Adapter","Translate incompatible contracts","Third-party SDK integration","Identical interfaces","Translation and error mapping","Payment provider adapters"],["Proxy","Control access or creation","Remote, lazy or authorized access","Transparent value objects","Hidden latency","Remote service client"],["Composite","Uniform tree traversal","Directories and expression trees","Flat collections","Leaf/container capability mismatch","File systems"],["State","Enforce lifecycle behavior","Reservations and vending transitions","Independent algorithms","Transition complexity","Order workflow"],["Strategy","Select an algorithm","Pricing and scheduling policies","Stateful lifecycle transitions","More policy objects","Discount calculation"],["Observer","Broadcast events","Independent subscribers","Strict atomic cross-subscriber updates","Ordering and failure isolation","UI events"],["Command","Represent and undo actions","Queues, history and retries","Simple pure computation","Stored context and compensation","Editor undo"],["Chain of responsibility","Ordered request handling","Validation and middleware","All handlers must always run","Ordering and short-circuit ambiguity","API middleware"]],
[["Canonical lock order","Eliminate circular wait","Transfers across multiple resources","IDs cannot be ordered consistently","Reduced flexibility","Account transfer"],["CAS","Atomic small state transition","Low-contention counters","Large compound invariants","Retry and starvation risk","Sequence allocation"],["Bounded queue","Apply backpressure","Producer-consumer imbalance","Dropping is required by policy","Blocking and shutdown complexity","Async logging"]],
[["Priority queue","Select nearest free spot","Ordered allocation","Arbitrary frequent removals","Index maintenance","Parking"],["LOOK","Serve ordered floor requests","Directional elevator movement","Multi-car dispatch alone","Potential starvation","Elevator"],["Exact settlement","Minimize transfer count","Small nonzero balance sets","Large groups","Exponential search","Expense settlement"],["TTL hold","Reserve scarce resources temporarily","Seat checkout","Final durable ownership","Clock and stale-owner checks","Ticket booking"]],
[["Aggregate","Keep one business invariant atomic","Closely coupled state changes","Huge object graphs","Contention at aggregate root","Order and lines"],["Value object","Express immutable value equality","Money and identifiers","Entities with independent identity","Validation and allocation","Currency amounts"],["Optimistic locking","Detect lost updates","Low-conflict concurrent writes","Persistent high contention","Retries and conflict handling","Order versioning"]],
[["CompletableFuture","Compose asynchronous work","Independent dependency calls","Unbounded shared-pool blocking","Cancellation complexity","Search aggregation"],["Virtual threads","Scale blocking task concurrency","I/O-heavy tasks","CPU throughput acceleration","Downstream overload without bounds","Request-per-thread servers"]],
[["Command undo","Restore prior board state","Reversible domain actions","Irreversible external effects","History memory","Chess moves"],["Specification","Compose eligibility predicates","Independent pure business rules","Hidden side-effectful rules","Explanation and evaluation ordering","Coupons"],["Ring buffer","Bound event storage","High-rate producer-consumer paths","Unbounded retention","Publication correctness and overload policy","Async logger"]],
[["Contract tests","Validate substitutability","Multiple implementations","Tests coupled to internals","Shared fixture design","Adapter suites"],["Fake clock","Make expiry deterministic","TTL and rate logic","Real-time performance measurement","Clock abstraction","Seat holds"],["Stress testing","Explore concurrent schedules","Race-prone shared state","Proof of correctness","Nondeterminism","Concurrent cache"]]
];
verifiedLectures.push(
{lesson:"0-0",title:"SOLID Principles (English)",educator:"Concept && Coding - by Shrayansh",id:"AfXamPmQfuc",checked:"2026-12-16",tags:["SOLID","Java","Object contracts"]},
{lesson:"1-0",title:"Consistent Hashing: Demystifying the Algorithm and Its Simple Implementation",educator:"Arpit Bhayani",id:"Jvimt56KPnk",checked:"2026-12-16",tags:["Ownership","Ring lookup","Membership"],source:"https://arpitbhayani.me/videos/consistent-hashing-implementation-from-first-principles/"}
);
const educatorSources=[
["Concept && Coding - by Shrayansh","https://www.youtube.com/channel/UCDJ2HAZ_hW-DMJj_U0zN38w"],
["Gaurav Sen","https://www.youtube.com/channel/UCRPMAqdtSgd0Ipeef7iFsKw"],
["Arpit Bhayani","https://arpitbhayani.me/videos/"],
["ByteByteGo","https://www.youtube.com/channel/UCZgt6AzoyjslHTC9dz0UoTw"],
["Hussein Nasser","https://www.youtube.com/watch?v=-qNSXK7s7_w"],
["Christopher Okhravi","https://www.youtube.com/watch?v=v9ejT8FO-7I"],
["Jordan has no life","https://www.youtube.com/channel/UCbvDQKzAJ5GwCjTrv4FWkxg"]
];
function readStudyState(){
 const keys=['sdm-v1','sdm-backup'];let result={};
 for(const key of keys){try{const raw=localStorage.getItem(key);if(!raw)continue;const parsed=JSON.parse(raw);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed)){result=parsed;break;}}catch(error){console.warn('Could not read study state',key,error.message);}}
 for(const key of ['done','notes','book','video','review','code','assign','solved'])if(!result[key]||typeof result[key]!=='object'||Array.isArray(result[key]))result[key]={};
 for(const key of ['missed','days'])if(!Array.isArray(result[key]))result[key]=[];
 if(!/^([0-2])-([0-8])$/.test(result.last||''))result.last='0-0';
 if(result.last[0]==='1'&&+result.last[2]>4||result.last[0]==='2'&&+result.last[2]>7)result.last='0-0';
 return result;
}
function persistStudyState(value){
 try{const prior=localStorage.getItem('sdm-v1');if(prior){try{JSON.parse(prior);localStorage.setItem('sdm-backup',prior);}catch{}}localStorage.setItem('sdm-v1',JSON.stringify(value));}
 catch(error){let warning=document.getElementById('storage-warning');if(!warning){warning=document.createElement('div');warning.id='storage-warning';warning.setAttribute('role','alert');warning.className='storage-warning';document.body.append(warning);}warning.textContent='Your latest changes could not be saved in this browser. Export your playbook before closing this page.';}
}

verifiedLectures.push(...[
  {
    "lesson": "0-1",
    "id": "EcFVTgRHJLM",
    "educator": "Christopher Okhravi",
    "title": "Factory Method – Design Patterns (ep 4)",
    "tags": [
      "Creation contracts",
      "Subclass factories"
    ],
    "source": "https://www.youtube.com/watch?v=EcFVTgRHJLM",
    "checked": "2026-12-17",
    "scope": "Selected lesson topic; use the guide for the full module."
  },
  {
    "lesson": "0-3",
    "id": "DPob5NLzKFI",
    "educator": "Concept && Coding - by Shrayansh",
    "title": "Locks and Condition | Java Multithreading Part 4",
    "tags": [
      "00:00 ReentrantLock",
      "10:47 ReadWriteLock",
      "21:19 StampedLock",
      "37:02 Semaphore",
      "41:01 Condition"
    ],
    "source": "https://www.youtube.com/watch?v=DPob5NLzKFI",
    "checked": "2026-12-17",
    "scope": "Selected lesson topic; use the guide for the full module."
  },
  {
    "lesson": "0-4",
    "id": "g8AVGr_0Wko",
    "educator": "Concept && Coding - by Shrayansh",
    "title": "Design Parking Lot – Complete Implementation",
    "tags": [
      "Spot allocation",
      "Pricing",
      "Class design"
    ],
    "source": "https://www.youtube.com/watch?v=g8AVGr_0Wko",
    "checked": "2026-12-17",
    "scope": "Selected lesson topic; use the guide for the full module."
  },
  {
    "lesson": "0-6",
    "id": "SFwCiYwr3yQ",
    "educator": "Concept && Coding - by Shrayansh",
    "title": "Java 8 CompletableFuture | Future and Callable | Part 7",
    "tags": [
      "00:00 Future",
      "17:04 Callable",
      "33:14 CompletableFuture"
    ],
    "source": "https://www.youtube.com/watch?v=SFwCiYwr3yQ",
    "checked": "2026-12-17",
    "scope": "Selected lesson topic; use the guide for the full module."
  },
  {
    "lesson": "0-7",
    "id": "9qA5kw8dcSU",
    "educator": "Christopher Okhravi",
    "title": "Command Pattern – Design Patterns (ep 7)",
    "tags": [
      "Commands",
      "Undo",
      "Receiver"
    ],
    "source": "https://www.youtube.com/watch?v=9qA5kw8dcSU",
    "checked": "2026-12-17",
    "scope": "Selected lesson topic; use the guide for the full module."
  },
  {
    "lesson": "0-8",
    "id": "7hshy19_Zl4",
    "educator": "Concept && Coding - by Shrayansh",
    "title": "Mockito @InjectMocks @Mock @Spy",
    "tags": [
      "Test doubles",
      "Dependency isolation"
    ],
    "source": "https://www.youtube.com/watch?v=7hshy19_Zl4",
    "checked": "2026-12-17",
    "scope": "Supporting lecture on test doubles."
  },
  {
    "lesson": "1-3",
    "id": "GeGxgmPTe4c",
    "educator": "Gaurav Sen",
    "title": "Distributed Consensus and Data Replication Strategies",
    "tags": [
      "Consensus",
      "Replication"
    ],
    "source": "https://www.youtube.com/watch?v=GeGxgmPTe4c",
    "checked": "2026-12-17",
    "scope": "Selected lesson topic; use the guide for the full module."
  },
  {
    "lesson": "1-4",
    "id": "7PjPhgCoT9c",
    "educator": "Jordan has no life",
    "title": "What's Stream Processing + When Do We Use It?",
    "tags": [
      "Streams",
      "Processing"
    ],
    "source": "https://www.youtube.com/watch?v=7PjPhgCoT9c",
    "checked": "2026-12-17",
    "scope": "Selected lesson topic; use the guide for the full module."
  },
  {
    "lesson": "2-0",
    "id": "HHUi8F_qAXM",
    "educator": "ByteByteGo",
    "title": "How Does a URL Shortener Work?",
    "tags": [
      "Base62",
      "Redirects",
      "Caching"
    ],
    "source": "https://www.youtube.com/watch?v=HHUi8F_qAXM",
    "checked": "2026-12-17",
    "scope": "Selected lesson topic; use the guide for the full module."
  },
  {
    "lesson": "2-1",
    "id": "vvhC64hQZMk",
    "educator": "Gaurav Sen",
    "title": "WHATSAPP System Design",
    "tags": [
      "Messaging",
      "Sessions",
      "Delivery"
    ],
    "source": "https://www.youtube.com/watch?v=vvhC64hQZMk",
    "checked": "2026-12-17",
    "scope": "Selected lesson topic; use the guide for the full module."
  },
  {
    "lesson": "2-2",
    "id": "x9Hrn0oNmJM",
    "educator": "Gaurav Sen",
    "title": "How NETFLIX Onboards New Content",
    "tags": [
      "Transcoding",
      "Ingestion"
    ],
    "source": "https://www.youtube.com/watch?v=x9Hrn0oNmJM",
    "checked": "2026-12-17",
    "scope": "Selected lesson topic; use the guide for the full module."
  },
  {
    "lesson": "2-3",
    "id": "rAi1h7dltCk",
    "educator": "Arpit Bhayani",
    "title": "How Redis Powers Geospatial Queries with the GeoHash Algorithm",
    "tags": [
      "GeoHash",
      "Proximity queries"
    ],
    "source": "https://arpitbhayani.me/videos/redis-geospatial-queries-geohash-algorithm/",
    "checked": "2026-12-17",
    "scope": "Supporting lecture on GeoHash, not a full H3 dispatch design."
  },
  {
    "lesson": "2-4",
    "id": "QmX2NPkJTKg",
    "educator": "Gaurav Sen",
    "title": "Designing INSTAGRAM: System Design of News Feed",
    "tags": [
      "Fan-out",
      "Feed generation"
    ],
    "source": "https://www.youtube.com/watch?v=QmX2NPkJTKg",
    "checked": "2026-12-17",
    "scope": "Selected lesson topic; use the guide for the full module."
  },
  {
    "lesson": "2-5",
    "id": "pomxJOFVcQs",
    "educator": "Hussein Nasser",
    "title": "Relational Database ACID Transactions (Explained by Example)",
    "tags": [
      "Atomicity",
      "Isolation",
      "Durability"
    ],
    "source": "https://www.youtube.com/watch?v=pomxJOFVcQs",
    "checked": "2026-12-17",
    "scope": "Supporting lecture on transactional inventory correctness, not a complete flash-sale architecture."
  },
  {
    "lesson": "2-6",
    "id": "rT4sS4l51PY",
    "educator": "Jordan has no life",
    "title": "29: Amazon Payment Gateway",
    "tags": [
      "Idempotency",
      "Payment flow",
      "Reconciliation"
    ],
    "source": "https://www.youtube.com/watch?v=rT4sS4l51PY",
    "checked": "2026-12-17",
    "scope": "Selected lesson topic; use the guide for the full module."
  }
]);
