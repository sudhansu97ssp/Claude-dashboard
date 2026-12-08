import type { ExamQuestion } from '../types/certification';

export const QUESTIONS_J1: ExamQuestion[] = [
  // j-d1: Core Java 17/21 & Concurrency (14 Qs)
  {
    id: 'qj1-01',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'An API gateway deserializes a list of order line items into a Java 21 record `public record CartDto(String userId, List<String> skus) {}`. Downstream fraud checks later observe callers modifying `cart.skus().add("FREE-ITEM")` after construction.',
    prompt: 'How do you enforce immutability on the `skus` list cleanly inside the Java record?',
    options: [
      { id: 'a', text: 'Add a compact constructor calling `skus = List.copyOf(skus);` so an unmodifiable copy is stored.', rationale: 'Compact constructors defensively copy mutable passed collections into an unmodifiable List.' },
      { id: 'b', text: 'Mark the `skus` parameter `final` inside the record header.', rationale: 'Record components are already final fields; `final` does not prevent mutating a passed ArrayList.' },
      { id: 'c', text: 'Replace `List<String>` with `LinkedList<String>`.', rationale: 'LinkedList is still mutable by callers holding the reference.' },
      { id: 'd', text: 'Override `equals()` to return false when modified.', rationale: 'Overriding `equals()` does not prevent list mutation.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Remember records are shallowly immutable unless you defensively copy mutable components.',
    explanation: 'Java records generate final fields, meaning the reference cannot be reassigned, yet a passed `ArrayList` remains mutable unless defensively copied with `List.copyOf()` in a compact constructor.',
    referenceDoc: 'Java 21 Language Specification — Records & Compact Constructors'
  },
  {
    id: 'qj1-02',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What exception occurs at runtime if `employees.stream().collect(Collectors.toMap(Employee::dept, Employee::email))` processes two employees in the same department?',
    options: [
      { id: 'a', text: 'IllegalStateException: Duplicate key (unless a 3rd merge BinaryOperator argument is supplied).', rationale: 'Collectors.toMap without a merge function throws IllegalStateException on key collisions.' },
      { id: 'b', text: 'ConcurrentModificationException automatically.', rationale: 'This is a sequential key collision, not concurrent structural modification.' },
      { id: 'c', text: 'The second email silently overwrites the first with no exception.', rationale: 'Standard Map.put overwrites, whereas two-arg Collectors.toMap explicitly throws on duplicates.' },
      { id: 'd', text: 'Compilation error because Employee::dept is non-unique.', rationale: 'Uniqueness cannot be checked at compile time.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Know the exact exception thrown by two-argument Collectors.toMap.',
    explanation: 'Two-argument `Collectors.toMap(keyMapper, valueMapper)` throws `IllegalStateException` on duplicate keys; pass a merge function `(a, b) -> a` or use `Collectors.groupingBy`.',
    referenceDoc: 'JDK Collectors.toMap Javadoc'
  },
  {
    id: 'qj1-03',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'A Spring Boot batch controller processes 500 customer invoices using `invoices.parallelStream().map(pdfClient::fetchSignature).toList()`. Simultaneously, unrelated asynchronous `CompletableFuture.supplyAsync` jobs stall across the microservice.',
    prompt: 'What is the root cause of the service-wide slowdown?',
    options: [
      { id: 'a', text: 'Both `parallelStream()` and 1-arg `supplyAsync()` share `ForkJoinPool.commonPool()`, so blocking HTTP calls exhaust all common pool worker threads.', rationale: 'Blocking I/O inside the global CPU-sized commonPool starves the entire JVM.' },
      { id: 'b', text: 'Java Streams do not allow calling methods with `::` syntax in parallel.', rationale: 'Method references work identically in sequential and parallel streams.' },
      { id: 'c', text: '`toList()` locks the heap during GC.', rationale: '`toList()` is not a global heap lock.' },
      { id: 'd', text: 'ForkJoinPool creates 10,000 OS threads per request and hits ulimit.', rationale: 'commonPool is bounded to `Runtime.getRuntime().availableProcessors() - 1` threads, causing starvation rather than 10,000 threads.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'What thread pool backs both parallelStream() and single-argument CompletableFuture.supplyAsync()?',
    explanation: '`ForkJoinPool.commonPool()` is sized for CPU cores minus one. Blocking network or JDBC calls inside it starve all other parallel streams and default async futures in the JVM.',
    referenceDoc: 'Effective Java — Parallel Streams & Executor Isolation'
  },
  {
    id: 'qj1-04',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Java 21 Project Loom Virtual Threads (`Executors.newVirtualThreadPerTaskExecutor()`), which construct causes a virtual thread to PIN its underlying OS carrier thread during blocking I/O?',
    options: [
      { id: 'a', text: 'Executing a blocking socket/JDBC operation inside a `synchronized` block or method (in Java 21) or JNI native frame.', rationale: 'In Java 21, `synchronized` monitors pin carrier threads; replacing with `ReentrantLock` lets virtual threads unmount cleanly.' },
      { id: 'b', text: 'Calling `Thread.sleep(100)` outside locks.', rationale: 'JDK `Thread.sleep` yields/unmounts virtual threads efficiently.' },
      { id: 'c', text: 'Passing a lambda into `CompletableFuture.thenApply`.', rationale: 'Non-blocking continuations do not pin carrier threads.' },
      { id: 'd', text: 'Acquiring a `java.util.concurrent.locks.ReentrantLock`.', rationale: 'ReentrantLock is virtual-thread friendly and avoids carrier pinning.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Contrast `synchronized` vs `ReentrantLock` in Java 21 Virtual Threads.',
    explanation: 'Under Java 21 (prior to Java 24 JEP 491), blocking I/O inside `synchronized` pins the carrier platform thread; migrating hot I/O locks to `ReentrantLock` restores non-pinning scalability.',
    referenceDoc: 'Oracle Java 21 Virtual Threads Guide — Pinning'
  },
  {
    id: 'qj1-05',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why is `StringBuilder` preferred over repeated string `+` concatenation inside a 50,000-iteration loop in Java?',
    options: [
      { id: 'a', text: '`String` is immutable, so loop `+` allocates `O(n)` intermediate `String` / `StringBuilder` buffers totaling `O(n^2)` character copies.', rationale: 'One mutable `StringBuilder` grows geometrically (`O(n)` amortized) without quadratic GC pressure.' },
      { id: 'b', text: '`String` `+` throws a StackOverflowError after 1,000 appends.', rationale: 'Loop concatenation causes GC churn and quadratic latency, not StackOverflowError.' },
      { id: 'c', text: '`StringBuilder` synchronizes every append across threads safely.', rationale: '`StringBuffer` is synchronized; `StringBuilder` is faster and unsynchronized for single-thread loops.' },
      { id: 'd', text: 'The JVM disables JIT compilation inside `+` loops.', rationale: 'JIT still runs, though loop allocation remains quadratic.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Think immutability and quadratic copying across loop iterations.',
    explanation: 'While javac optimizes single-line `a + b + c` with `StringConcatFactory`, accumulating inside a loop still creates new immutable String objects per iteration unless you reuse `StringBuilder`.',
    referenceDoc: 'Core Java Fundamentals — String Immutability'
  },
  {
    id: 'qj1-06',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A legacy multi-threaded order processor crashes with `java.lang.OutOfMemoryError: Metaspace` after running continuously for 6 days with dynamic rule scripts.',
    prompt: 'What does `OutOfMemoryError: Metaspace` indicate compared to `Java heap space`?',
    options: [
      { id: 'a', text: 'Native memory reserved for loaded class metadata, dynamic proxies, or reflection bytecode exceeded `MaxMetaspaceSize`—commonly due to a ClassLoader / dynamic proxy leak.', rationale: 'Metaspace stores class metadata outside the Java heap in native RAM.' },
      { id: 'b', text: 'Too many short-lived DTOs survived Eden GC cycles.', rationale: 'Surviving DTO instances fill Old Gen Heap Space, not Metaspace.' },
      { id: 'c', text: 'PostgreSQL JDBC result sets exceeded 1GB.', rationale: 'ResultSet row objects occupy Heap Space.' },
      { id: 'd', text: 'Tomcat ran out of OS file descriptors.', rationale: 'File descriptor exhaustion throws `Too many open files`, not Metaspace OOM.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Recall what Java 8+ Metaspace stores vs Heap generations.',
    explanation: 'Metaspace holds JVM class definitions, constant pools, and dynamically generated bytecode proxies. Unbounded dynamic script/proxy generation without unloading ClassLoaders leaks Metaspace.',
    referenceDoc: 'JVM Memory Architecture — Metaspace vs Heap'
  },
  {
    id: 'qj1-07',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Java’s `CompletableFuture` API, what is the difference between `thenApply(fn)` and `thenCompose(fn)`?',
    options: [
      { id: 'a', text: '`thenApply` transforms the result synchronously (`T -> U`, map), whereas `thenCompose` chains another asynchronous `CompletableFuture` (`T -> CompletableFuture<U>`, flatMap).', rationale: '`thenCompose` flattens nested futures cleanly without returning `CompletableFuture<CompletableFuture<U>>`.' },
      { id: 'b', text: '`thenCompose` runs on a GPU while `thenApply` runs on CPU.', rationale: 'Both execute on JVM threads/executors.' },
      { id: 'c', text: '`thenApply` cancels upstream timeouts automatically.', rationale: 'Timeouts require explicit `.orTimeout()` or `.completeOnTimeout()`.' },
      { id: 'd', text: 'They are exact aliases with identical parameter signatures.', rationale: 'Their functional signatures (`Function<T,U>` vs `Function<T,CompletionStage<U>>`) differ.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Compare `Stream.map` vs `Stream.flatMap` inside async CompletableFuture pipelines.',
    explanation: 'Use `thenApply` for synchronous value mapping and `thenCompose` to chain dependent asynchronous service calls cleanly into a flat `CompletableFuture<U>`.',
    referenceDoc: 'Java Concurrency — CompletableFuture Composition'
  },
  {
    id: 'qj1-08',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'If a class overrides `equals(Object)` to compare `customerId` + `email` but forgets to override `hashCode()`, what breaks immediately in a `HashSet` or `HashMap`?',
    options: [
      { id: 'a', text: 'Two logically equal instances get different default `Object.hashCode()` values, landing in separate buckets so `HashMap.get()` fails and `HashSet` allows duplicates.', rationale: 'The Java hashCode contract requires equal objects to produce identical hash codes.' },
      { id: 'b', text: 'Java refuses to compile the class.', rationale: 'Missing `hashCode()` compiles legally—it breaks at runtime.' },
      { id: 'c', text: '`HashMap` automatically falls back to linear scan across every bucket.', rationale: 'HashMap hashes first and only scans within the matching bucket.' },
      { id: 'd', text: 'Serialization throws `NotSerializableException`.', rationale: 'Hashing contracts do not govern `Serializable` marker checks.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Recall the `equals`/`hashCode` bucket-lookup invariant.',
    explanation: '`HashMap` locates the bucket via `hashCode()` before checking `equals()`. Two equal objects with distinct `Object.hashCode()` identity hashes miss each other completely.',
    referenceDoc: 'Effective Java Item 11 — Always override hashCode when overriding equals'
  },
  {
    id: 'qj1-09',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A Spring Web filter stores the parsed `TenantContext` in a `static final ThreadLocal<String>` before delegating to Tomcat handler threads, without a `finally { ThreadLocal.remove(); }` block.',
    prompt: 'What subtle production bug happens under pooled Tomcat threads?',
    options: [
      { id: 'a', text: 'Cross-tenant data leaks and retained object memory leaks occur because pooled worker threads reuse the prior request’s stale `ThreadLocal` value.', rationale: 'Pooled threads outlive HTTP requests, carrying stale ThreadLocal state across subsequent tenants unless cleared.' },
      { id: 'b', text: 'Every request gets a brand-new OS thread automatically so nothing leaks.', rationale: 'Tomcat reuses a bounded thread pool.' },
      { id: 'c', text: 'Garbage Collector clears `ThreadLocal` immediately when the HTTP controller returns.', rationale: 'While the thread stays alive in the pool, `Thread.threadLocals` retains strong references to values until overwritten or removed.' },
      { id: 'd', text: 'JVM automatically resets `ThreadLocal` at every `return` statement.', rationale: 'Explicit `.remove()` in `finally` is mandatory.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Thread pools reuse threads across completely different users.',
    explanation: 'ThreadLocal values live inside the worker `Thread`’s `ThreadLocalMap`. Failing to call `.remove()` in a `finally` block causes both memory retention and cross-request tenant leakage.',
    referenceDoc: 'Java Concurrency in Practice — ThreadLocal Hygiene'
  },
  {
    id: 'qj1-10',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When moving a financial pricing microservice with 32GB heaps to sub-millisecond pause requirements on Java 21, which Garbage Collector flag fits best over default G1GC?',
    options: [
      { id: 'a', text: '`-XX:+UseZGC -XX:+ZGenerational` (Generational ZGC keeping STW pauses well under 1ms independent of heap size).', rationale: 'Generational ZGC performs concurrent marking/relocation for sub-millisecond tail latency.' },
      { id: 'b', text: '`-XX:+UseSerialGC`', rationale: 'SerialGC uses single-threaded stop-the-world pauses unsuitable for 32GB low-latency services.' },
      { id: 'c', text: '`-XX:+DisableExplicitGC` alone without changing G1GC.', rationale: 'Disabling System.gc() stops manual GC triggers but does not alter G1GC young/mixed pause behavior.' },
      { id: 'd', text: '`-Xms128m -Xmx32g` with PermSize flags.', rationale: 'PermGen flags were removed in Java 8 and huge Xms-to-Xmx gaps cause frequent resizing.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Recall Java 21’s ultra-low-pause concurrent collector upgrade.',
    explanation: 'Java 21 introduced Generational ZGC (`-XX:+UseZGC -XX:+ZGenerational`), maintaining sub-millisecond stop-the-world pauses even on multi-dozen-GB heaps.',
    referenceDoc: 'JEP 439 — Generational ZGC in JDK 21'
  },
  {
    id: 'qj1-11',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Which thread-safe collection allows multiple concurrent readers WITHOUT blocking and handles frequent reads + rare writes cleanly in-memory (like listener registries)?',
    options: [
      { id: 'a', text: '`CopyOnWriteArrayList`', rationale: 'Reads traverse an immutable snapshot array lock-free; writes copy the backing array.' },
      { id: 'b', text: '`Collections.synchronizedList(new ArrayList<>())`', rationale: 'Synchronized wrappers acquire a single global mutex lock even on reads and throw ConcurrentModificationException during unguarded iteration.' },
      { id: 'c', text: '`LinkedList`', rationale: 'LinkedList is completely unsynchronized and unsafe for concurrent readers/writers.' },
      { id: 'd', text: '`Vector`', rationale: 'Legacy Vector synchronizes every read method on a single monitor lock.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Look for snapshot-based lock-free reads optimized for read-heavy registries.',
    explanation: '`CopyOnWriteArrayList` isolates readers over an immutable volatile array snapshot and copies the array only on mutations—ideal for read-heavy, rarely mutated lists.',
    referenceDoc: 'JDK java.util.concurrent — CopyOnWriteArrayList'
  },
  {
    id: 'qj1-12',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do `sealed` interfaces improve API maintenance in Java 17/21 alongside `switch` expressions?',
    options: [
      { id: 'a', text: 'They restrict permitted implementations explicitly so `switch` expressions are verified exhaustive by the compiler without risky catch-all `default` branches.', rationale: 'Adding a new permitted subtype triggers a compile error on every unhandled `switch` until updated.' },
      { id: 'b', text: 'They encrypt compiled `.class` bytecode automatically.', rationale: 'Sealed types govern inheritance polymorphism, not bytecode encryption.' },
      { id: 'c', text: 'They allow multiple class inheritance in Java.', rationale: 'Java classes remain single-inheritance; only interfaces allow multiple implementation.' },
      { id: 'd', text: 'They disable reflection on JVM startup.', rationale: 'Reflection metadata still inspects permitted subclasses via `getPermittedSubclasses()`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Think algebraic data types and compile-time exhaustiveness.',
    explanation: 'Sealed hierarchies (`sealed interface Result permits Ok, Err`) give algebraic closed polymorphism so adding a new `Result` variant immediately flags missing cases at compile time.',
    referenceDoc: 'JEP 409 / JEP 441 — Sealed Classes & Pattern Matching'
  },
  {
    id: 'qj1-13',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'multi',
    prompt: 'Which TWO statements about Java’s `Optional<T>` represent clean 5-YOE production practices? (Choose 2)',
    options: [
      { id: 'a', text: 'Prefer `orElseGet(() -> expensiveFallback())` instead of `orElse(expensiveFallback())` when the fallback allocates or hits DB/network.', rationale: '`orElse()` eagerly evaluates its argument even when the Optional is already present; `orElseGet()` invokes the Supplier lazily.' },
      { id: 'b', text: 'Avoid using `Optional` as a JPA entity field or REST controller method parameter.', rationale: 'Optional is non-Serializable and intended strictly for method return absence.' },
      { id: 'c', text: 'Call `optional.get()` immediately before `isPresent()` because Spring wraps null cleanly.', rationale: 'Calling `.get()` on an empty Optional throws `NoSuchElementException`.' },
      { id: 'd', text: 'Return `null` instead of `Optional.empty()` on methods declared to return `Optional<T>`.', rationale: 'Returning `null` for an Optional defeats null-safety completely.' }
    ],
    correctOptionIds: ['a', 'b'],
    nudge: 'Focus on lazy fallback evaluation and avoiding Optional fields/parameters.',
    explanation: 'Remember `orElse()` always executes its argument eagerly even on a non-empty Optional, and keep `Optional` strictly as a return type—never a Serializable entity field or parameter.',
    referenceDoc: 'Effective Java Item 55 — Return Optionals Judiciously'
  },
  {
    id: 'qj1-14',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What problem does `volatile` solve in Java multi-threading, and what does it NOT solve?',
    options: [
      { id: 'a', text: '`volatile` guarantees cross-thread visibility and prevents instruction reordering via happens-before, but does NOT make compound read-modify-write ops (`count++`) atomic.', rationale: '`count++` requires `AtomicInteger` or synchronization because it reads, adds, and writes.' },
      { id: 'b', text: '`volatile` locks the entire JVM heap during writes.', rationale: '`volatile` uses CPU memory barriers without mutual-exclusion locking.' },
      { id: 'c', text: '`volatile` guarantees atomic increment (`x++`) without locks.', rationale: 'Increment involves separate read and write steps that race without `Atomic*` CAS or locks.' },
      { id: 'd', text: '`volatile` disables CPU L1/L2 caching permanently.', rationale: 'Modern MESI cache coherence protocols enforce memory visibility cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Visibility/ordering vs compound read-modify-write atomicity.',
    explanation: '`volatile` establishes happens-before visibility for single reads/writes (such as shutdown flags or double-checked locking), whereas compound updates need `Atomic*` CAS or locks.',
    referenceDoc: 'Java Memory Model (JSR-133) — volatile Semantics'
  },

  // j-d2: Spring Boot 3, Security & Data JPA (16 Qs)
  {
    id: 'qj1-15',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A Spring `@Service` method `placeOrder()` has `@Transactional` and calls `this.logAuditEntry()` (which has `@Transactional(propagation = Propagation.REQUIRES_NEW)`). When `placeOrder()` throws a `RuntimeException`, the audit log disappears too!',
    prompt: 'Why did `REQUIRES_NEW` fail to commit the audit log in an independent transaction?',
    options: [
      { id: 'a', text: 'Internal `this.logAuditEntry()` call bypassed the Spring AOP CGLIB proxy, so `REQUIRES_NEW` never took effect and it joined the outer failing transaction.', rationale: 'Spring proxies only intercept calls arriving through the injected proxy reference.' },
      { id: 'b', text: 'PostgreSQL forbids `REQUIRES_NEW` inside Spring Boot 3.', rationale: 'Spring handles `REQUIRES_NEW` by suspending the outer Connection and opening a new JDBC transaction cleanly.' },
      { id: 'c', text: 'Method must be `private` for `@Transactional` to apply.', rationale: 'Spring AOP proxies cannot intercept `private` methods; transactional methods must be proxy-accessible (`public`).' },
      { id: 'd', text: 'RuntimeException rolls back all unrelated committed transactions in the DB.', rationale: 'Once a separate physical transaction commits, an outer rollback cannot undo it.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Classic Spring AOP proxy self-invocation trap.',
    explanation: 'Self-invocation via `this.` bypasses the Spring proxy wrapper. Extracting `logAuditEntry()` into a separate injected `@Service` (or using `TransactionTemplate`) starts a true `REQUIRES_NEW` transaction.',
    referenceDoc: 'Spring Framework Docs — Declarative Transaction Self-Invocation'
  },
  {
    id: 'qj1-16',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'By default in Spring, if a `@Transactional` method throws a checked `IOException` without a custom attribute, what happens to the database writes made prior to the exception?',
    options: [
      { id: 'a', text: 'The transaction COMMITS by default because Spring rolls back automatically only on unchecked `RuntimeException` and `Error` unless `rollbackFor = Exception.class` is set.', rationale: 'Spring mirrors legacy EJB conventions: checked exceptions commit unless listed in `rollbackFor`.' },
      { id: 'b', text: 'Spring rolls back on every `Throwable` automatically.', rationale: 'Checked `Exception` subclasses do NOT roll back unless explicitly declared.' },
      { id: 'c', text: 'Hibernate throws `LazyInitializationException`.', rationale: 'Rollback semantics depend on exception hierarchy, not lazy loading.' },
      { id: 'd', text: 'HikariCP drops the connection pool.', rationale: 'Connections return cleanly after commit/rollback.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Unchecked vs Checked exception defaults on `@Transactional`.',
    explanation: 'Unless `@Transactional(rollbackFor = Exception.class)` is configured, Spring rolls back only `RuntimeException` and `Error` and commits on checked exceptions.',
    referenceDoc: 'Spring Transaction Management — Rollback Rules'
  },
  {
    id: 'qj1-17',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'A developer writes `@Query("SELECT o FROM Order o JOIN FETCH o.items") Page<Order> findOrders(Pageable page);` on an endpoint serving 200,000 orders.',
    prompt: 'What dangerous production behavior triggers the Hibernate `HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory` warning?',
    options: [
      { id: 'a', text: 'SQL `LIMIT/OFFSET` cannot paginate parent entities accurately across joined `@OneToMany` child rows, so Hibernate drops SQL `LIMIT`, loads ALL rows into heap, and slices in memory.', rationale: 'In-memory collection pagination causes massive heap spikes and OOM crashes under real production row counts.' },
      { id: 'b', text: 'PostgreSQL rejects `JOIN FETCH` syntax.', rationale: '`JOIN FETCH` is JPQL, translated into standard SQL `JOIN`.' },
      { id: 'c', text: 'Hibernate skips returning the `items` collection.', rationale: 'It eagerly loads all parents and all items into RAM before slicing.' },
      { id: 'd', text: 'Pageable stops sorting by primary key.', rationale: 'The core hazard is dropping SQL pagination and buffering the full table in memory.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Why do `JOIN FETCH` + `@OneToMany` + `Pageable` conflict in SQL?',
    explanation: 'Fix this 5-YOE JPA trap by paginating only `Page<UUID>` IDs in query #1, then hydrating entities cleanly via `@EntityGraph` / `IN :ids` in query #2 (or using `@BatchSize`).',
    referenceDoc: 'Vlad Mihalcea — Why You Should Avoid JOIN FETCH with Pagination'
  },
  {
    id: 'qj1-18',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why is setting `spring.jpa.open-in-view=false` strongly recommended for production Spring Boot REST APIs?',
    options: [
      { id: 'a', text: 'It closes the Hibernate session & Hikari DB connection immediately when the service transaction ends, preventing slow HTTP serialization from exhausting the DB pool and catching accidental N+1 queries early.', rationale: 'With OSIV enabled (`true` by default), connections stay pinned across JSON serialization and slow client network writes.' },
      { id: 'b', text: 'It enables automatic SQL query caching in Redis.', rationale: 'OSIV controls EntityManager lifespan per web request, not Redis caching.' },
      { id: 'c', text: 'It turns every `@OneToMany` into `FetchType.EAGER`.', rationale: 'Disabling OSIV forces explicit DTO/EntityGraph fetching rather than silently issuing lazy SQL queries in Jackson.' },
      { id: 'd', text: 'It disables Spring `@Transactional` proxies.', rationale: 'Service-layer transactions still run normally.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Think DB connection pool exhaustion + silent controller-layer lazy SQL queries.',
    explanation: 'Spring Boot defaults `open-in-view=true` (logging a startup warning!). Setting it to `false` frees DB connections right after service transactions complete and exposes lazy-loading bugs in tests.',
    referenceDoc: 'Spring Boot Reference — Open Session In View Warning'
  },
  {
    id: 'qj1-19',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What is the primary architectural reason to prefer constructor injection over `@Autowired` field injection in Spring Boot services?',
    options: [
      { id: 'a', text: 'Dependencies can be `final` (immutable), required dependencies are enforced cleanly in plain JUnit tests without Spring reflection, and circular dependencies fail fast at boot.', rationale: 'Constructor injection makes dependencies explicit, testable with plain `new`, and thread-safe.' },
      { id: 'b', text: 'Field injection cannot inject `@Repository` interfaces.', rationale: 'Field injection injects repositories, just via reflection without immutability.' },
      { id: 'c', text: 'Constructor injection runs beans in a separate JVM thread.', rationale: 'Bean instantiation still runs sequentially on startup.' },
      { id: 'd', text: 'Spring Boot 3 deleted `@Autowired` annotation completely.', rationale: '`@Autowired` still exists; Spring omits needing it on a single constructor.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Compare `final` immutability, plain JUnit testing, and circular dependency visibility.',
    explanation: 'Constructor injection supports `final` fields, clean instantiation in unit tests without Mockito `@InjectMocks` reflection hacks, and fails visibly on cyclic dependencies.',
    referenceDoc: 'Spring Framework Docs — Constructor-Based Dependency Injection'
  },
  {
    id: 'qj1-20',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A Spring Security 6 microservice uses stateless JWT Bearer authentication (`Authorization: Bearer <token>`) with no login cookies.',
    prompt: 'How should the `SecurityFilterChain` bean be configured cleanly in Spring Security 6 (Spring Boot 3)?',
    options: [
      { id: 'a', text: 'Use lambda DSL: disable CSRF, set `SessionCreationPolicy.STATELESS`, configure `authorizeHttpRequests`, and wire `oauth2ResourceServer(o -> o.jwt(...))`.', rationale: 'Spring Security 6 removed `WebSecurityConfigurerAdapter` in favor of `@Bean SecurityFilterChain` lambda DSL.' },
      { id: 'b', text: 'Extend `WebSecurityConfigurerAdapter` and override `configure(HttpSecurity)`.', rationale: '`WebSecurityConfigurerAdapter` was removed in Spring Security 6.' },
      { id: 'c', text: 'Enable `SessionCreationPolicy.ALWAYS` and keep stateful JSESSIONID for Bearer JWTs.', rationale: 'Creating HTTP sessions breaks stateless horizontal microservice scaling.' },
      { id: 'd', text: 'Use `.authorizeRequests().antMatchers(...)` without CSRF config.', rationale: '`authorizeRequests()` and `antMatchers()` were replaced by `authorizeHttpRequests()` and `requestMatchers()`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Identify modern Spring Security 6 filter chain idioms vs removed 5.x APIs.',
    explanation: 'Spring Security 6 standardizes `@Bean SecurityFilterChain` lambda DSL with `authorizeHttpRequests`, `requestMatchers`, `SessionCreationPolicy.STATELESS`, and `oauth2ResourceServer`.',
    referenceDoc: 'Spring Security 6 Migration Guide — SecurityFilterChain'
  },
  {
    id: 'qj1-21',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When an authenticated user sends a valid JWT containing role `ROLE_VIEWER` to an `@PreAuthorize("hasRole(\'ADMIN\')")` endpoint, which HTTP status code should Spring Security return?',
    options: [
      { id: 'a', text: '403 Forbidden (via AccessDeniedHandler), because authentication succeeded (who they are is known) but authorization failed.', rationale: '401 is Unauthenticated (missing/invalid credentials); 403 is Unauthorized/Forbidden.' },
      { id: 'b', text: '401 Unauthorized', rationale: '401 triggers login/token-refresh flows when credentials are missing or invalid.' },
      { id: 'c', text: '404 Not Found', rationale: 'Authorization denial defaults to 403 unless deliberately obfuscated for resource IDOR.' },
      { id: 'd', text: '302 Redirect to `/login` for REST APIs', rationale: 'REST APIs return JSON 401/403 rather than HTML login redirects.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Authentication (401) vs Authorization (403).',
    explanation: 'HTTP 401 indicates missing or invalid authentication credentials (`AuthenticationEntryPoint`), whereas HTTP 403 indicates valid identity lacking required authority (`AccessDeniedHandler`).',
    referenceDoc: 'Spring Security — ExceptionTranslationFilter 401 vs 403'
  },
  {
    id: 'qj1-22',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A Spring Boot controller receives `public ResponseEntity<Order> create(@Valid @RequestBody OrderRequest req)`. `OrderRequest` has a `private List<ItemRequest> items;` field annotated `@NotEmpty`, where `ItemRequest` has `@Min(1) int qty`. Users can submit `qty: -5` and Spring does not reject it!',
    prompt: 'Why did Bean Validation fail to validate `qty: -5` inside `ItemRequest`?',
    options: [
      { id: 'a', text: 'The `items` field inside `OrderRequest` is missing `@Valid` so cascaded validation into nested child elements never ran.', rationale: 'Jakarta Validation only cascades into nested objects or collection elements when `@Valid` is placed on the field or type parameter.' },
      { id: 'b', text: '`@Min(1)` only works on String fields.', rationale: '`@Min` validates integer/numeric fields.' },
      { id: 'c', text: '`@RequestBody` disables all validation annotations.', rationale: '`@Valid @RequestBody` enables top-level validation; nested properties require cascading `@Valid`.' },
      { id: 'd', text: 'Negative integers always serialize as null in Jackson.', rationale: 'Jackson deserializes `-5` cleanly as `-5`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'What triggers recursive/cascading Jakarta Bean Validation into nested DTOs?',
    explanation: 'Adding `@Valid` directly onto `private List<@Valid ItemRequest> items;` (or `@Valid private List<ItemRequest> items;`) instructs Hibernate Validator to descend into each child item.',
    referenceDoc: 'Jakarta Bean Validation — Cascaded Validation (@Valid)'
  },
  {
    id: 'qj1-23',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do you inject a short-lived `PROTOTYPE` scoped bean (like a per-task stateful builder) safely into a `SINGLETON` Spring `@Service` so a fresh instance is resolved on each method call?',
    options: [
      { id: 'a', text: 'Inject `ObjectProvider<MyPrototype>` and call `provider.getObject()` inside the method (or configure `ScopedProxyMode.TARGET_CLASS`).', rationale: '`ObjectProvider<T>` fetches a fresh prototype instance lazily on every call without coupling to `ApplicationContext`.' },
      { id: 'b', text: 'Inject `MyPrototype` directly via constructor `@Autowired`.', rationale: 'Direct injection wires ONE prototype instance once during singleton creation, keeping it forever.' },
      { id: 'c', text: 'Mark the Singleton `@Lazy`.', rationale: '`@Lazy` only delays initial startup; it still wires only one instance.' },
      { id: 'd', text: 'Declare the field `static`.', rationale: 'Static fields prevent Spring injection altogether.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Lookup injection vs one-time singleton wiring.',
    explanation: 'Injecting a prototype bean directly into a singleton instantiates it only once. Using `ObjectProvider<T>.getObject()` or `@Lookup` resolves a clean prototype instance per invocation.',
    referenceDoc: 'Spring Framework — Singleton Beans with Prototype Dependencies'
  },
  {
    id: 'qj1-24',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'An inventory update API faces extreme contention on 3 trending flash-sale SKUs: 80% of concurrent requests collide on the same row simultaneously.',
    prompt: 'Why might Pessimistic Locking (`@Lock(LockModeType.PESSIMISTIC_WRITE)`) or conditional SQL `UPDATE` outperform `@Version` Optimistic Locking here?',
    options: [
      { id: 'a', text: 'Under high write contention, `@Version` triggers massive `OptimisticLockingFailureException` rollback/retry storms, wasting DB work compared to queuing cleanly on row locks or conditional atomic `UPDATE`.', rationale: 'Optimistic locking excels on low contention; high contention favors serialized pessimistic row locks or atomic `WHERE stock >= qty` updates.' },
      { id: 'b', text: '`@Version` only supports String columns.', rationale: '`@Version` supports numeric/timestamp columns cleanly.' },
      { id: 'c', text: 'Pessimistic locking disables ACID isolation completely.', rationale: 'Pessimistic locking uses database `SELECT ... FOR UPDATE` row locks under ACID transactions.' },
      { id: 'd', text: 'Optimistic locking blocks readers during reads.', rationale: 'Optimistic locking specifically avoids read locks.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Contrast low-contention Optimistic vs high-contention Pessimistic locking tradeoffs.',
    explanation: 'Optimistic locking avoids read locks and scales great when conflicts are rare; under hot-row write contention, retry storms degrade throughput compared to `FOR UPDATE` or atomic conditional updates.',
    referenceDoc: 'High-Performance Java Persistence — Optimistic vs Pessimistic Locking'
  },
  {
    id: 'qj1-25',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Which standard Spring Boot 3 feature models structured RFC 7807 HTTP error JSON payloads (`type`, `title`, `status`, `detail`, `instance`) inside `@RestControllerAdvice`?',
    options: [
      { id: 'a', text: '`org.springframework.http.ProblemDetail` (optionally enabled globally via `spring.mvc.problemdetails.enabled=true`).', rationale: 'Spring Boot 3 introduced first-class `ProblemDetail` support matching RFC 7807 / 9457.' },
      { id: 'b', text: '`ResponseStatusExceptionPrinter`', rationale: 'Not a Spring class.' },
      { id: 'c', text: '`javax.servlet.ErrorPageFilter`', rationale: 'Spring Boot 3 migrated to `jakarta.*` and uses `ProblemDetail` for structured API errors.' },
      { id: 'd', text: '`@ResponseBodyAdviceOnly`', rationale: 'Not an error specification class.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Recall Spring Framework 6 / Boot 3’s built-in RFC 7807 DTO.',
    explanation: '`ProblemDetail` provides built-in `application/problem+json` support across Spring MVC and WebFlux exceptions handled via `ResponseEntityExceptionHandler`.',
    referenceDoc: 'Spring Framework 6 — ProblemDetail RFC 7807 Support'
  },
  {
    id: 'qj1-26',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens if two Spring Boot beans `AuthService` and `UserService` inject each other directly via constructor injection?',
    options: [
      { id: 'a', text: 'Spring Boot throws `BeanCurrentlyInCreationException` at startup (fail-fast), alerting you to break the cycle via a shared domain service, domain event, or interface extraction.', rationale: 'Spring Boot 2.6+ also forbids circular dependencies by default so architectural coupling is caught immediately.' },
      { id: 'b', text: 'Spring automatically injects `null` into one constructor.', rationale: 'Spring never silently injects `null` for unsatisfied required constructor dependencies.' },
      { id: 'c', text: 'Maven deletes `UserService.java`.', rationale: 'Build tools do not modify source files.' },
      { id: 'd', text: 'Constructor parameters swap order at runtime.', rationale: 'Constructor parameters are resolved deterministically by type.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Circular dependencies + Spring Boot 2.6+/3.x strict defaults.',
    explanation: 'Circular constructor dependencies fail immediately with `BeanCurrentlyInCreationException`. Refactor the shared logic into a third collaborator or use `ApplicationEventPublisher` rather than masking it with `allow-circular-references`.',
    referenceDoc: 'Spring Boot Docs — Circular References & Clean Layering'
  },
  {
    id: 'qj1-27',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Spring Data JPA, what does annotating a query method with `@Transactional(readOnly = true)` optimize in PostgreSQL + Hibernate?',
    options: [
      { id: 'a', text: 'Hibernate skips dirty-checking entity snapshots (`FlushMode.MANUAL`) and JDBC drivers/routers can route the connection cleanly to read replicas.', rationale: '`readOnly = true` saves heap/CPU overhead by skipping dirty tracking and hints read-only DB routing.' },
      { id: 'b', text: 'It caches every query infinitely in RAM.', rationale: 'It optimizes flush/dirty checks and routing; it does not cache results permanently.' },
      { id: 'c', text: 'It turns off SQL WHERE clauses.', rationale: 'Queries still execute normally.' },
      { id: 'd', text: 'It forces `SERIALIZABLE` isolation automatically.', rationale: 'Isolation remains default unless specified.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Dirty-checking snapshot memory + replica routing hints.',
    explanation: 'Marking read endpoints `@Transactional(readOnly = true)` prevents Hibernate from maintaining dirty-check snapshots of loaded entities and enables read-replica datasource routing.',
    referenceDoc: 'Vlad Mihalcea — Spring @Transactional(readOnly = true) Benefits'
  },
  {
    id: 'qj1-28',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should an enterprise microservice avoid blindly wrapping a slow blocking JDBC repository call inside a Project Reactor `Mono.fromCallable(...)` on a WebFlux Netty thread without `.subscribeOn(Schedulers.boundedElastic())`?',
    options: [
      { id: 'a', text: 'Blocking JDBC calls directly on Netty’s small event-loop thread pool (`cores` threads) stall ALL concurrent reactive requests across the server.', rationale: 'Non-blocking event loops freeze whenever any blocking I/O runs on them.' },
      { id: 'b', text: 'Netty cannot serialize JSON responses after JDBC runs.', rationale: 'Serialization works fine; thread starvation on the event loop is the hazard.' },
      { id: 'c', text: 'PostgreSQL rejects TCP packets originating from Netty.', rationale: 'PostgreSQL accepts standard sockets from any JVM thread.' },
      { id: 'd', text: 'JDBC automatically converts itself into R2DBC at runtime.', rationale: 'Standard JDBC remains synchronous/blocking.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Never block Netty’s small event-loop thread pool.',
    explanation: 'WebFlux relies on very few event-loop threads never blocking. If forced to invoke blocking JDBC/legacy libraries, offload explicitly to `Schedulers.boundedElastic()` or choose Spring WebMvc + Virtual Threads instead.',
    referenceDoc: 'Project Reactor — Threading Model & Blocking Calls'
  },
  {
    id: 'qj1-29',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Which HikariCP pool sizing mistake causes PostgreSQL throughput to DROP when scaling an API tier from 4 pods to 25 pods?',
    options: [
      { id: 'a', text: 'Keeping `maximum-pool-size: 40` per pod (40 × 25 = 1,000 active DB connections), saturating PostgreSQL `max_connections` and thrashing CPU context switches.', rationale: 'Total DB connections across ALL pods must stay bounded relative to DB CPU cores and `max_connections`.' },
      { id: 'b', text: 'Setting `maximum-pool-size: 10` per pod.', rationale: '10 × 25 = 250 connections is far safer and typically faster than 1,000.' },
      { id: 'c', text: 'Configuring `connection-timeout: 5000`.', rationale: 'Reasonable fail-fast timeouts protect thread pools.' },
      { id: 'd', text: 'Setting `spring.jpa.open-in-view=false`.', rationale: 'Disabling OSIV *reduces* DB connection pressure.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Multiply `maximum-pool-size` × max Kubernetes pod replicas!',
    explanation: 'HikariCP’s pool limit applies *per pod*. Scaling horizontally to 25 pods multiplies total open PostgreSQL connections, requiring smaller per-pod pool sizes (e.g., 10–15) or PgBouncer pooling.',
    referenceDoc: 'HikariCP Wiki — About Pool Sizing'
  },
  {
    id: 'qj1-30',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'multi',
    prompt: 'Which TWO JPA practices help eliminate N+1 SQL query storms cleanly? (Choose 2)',
    options: [
      { id: 'a', text: 'Change `@ManyToOne` / `@OneToOne` associations from default `EAGER` to `FetchType.LAZY` and fetch needed relations purposefully per use case via `@EntityGraph` or DTO projections.', rationale: 'Lazy defaults + targeted per-query `@EntityGraph` or constructor DTO projections eliminate unintended hidden SQL round-trips.' },
      { id: 'b', text: 'Use `@BatchSize(size = 50)` or `hibernate.default_batch_fetch_size` so lazy collections load in grouped `IN (...)` batches rather than N single queries.', rationale: 'Batch fetching shrinks 1 + 100 queries down to 1 + 2 queries while staying safe with pagination.' },
      { id: 'c', text: 'Set every `@OneToMany` across the entire entity model to `FetchType.EAGER`.', rationale: 'Global `EAGER` on collections causes massive Cartesian product explosions and N+1 waterfalls.' },
      { id: 'd', text: 'Turn on `spring.jpa.show-sql=true` in production to auto-merge queries.', rationale: '`show-sql` only logs SQL to stdout—it does not optimize queries.' }
    ],
    correctOptionIds: ['a', 'b'],
    nudge: 'Lazy associations + targeted EntityGraph/DTO projections or batched IN-fetches.',
    explanation: 'Making to-one associations `LAZY` by default prevents hidden eager joins, while `@EntityGraph`, JPQL DTO projections, and `@BatchSize` collapse N+1 loops cleanly.',
    referenceDoc: 'Hibernate Performance Guide — Solving N+1'
  },

  // j-d3: Microservices, REST & Event-Driven Kafka (12 Qs)
  {
    id: 'qj1-31',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'An Order service inserts a new Order into PostgreSQL inside `@Transactional`, then calls `kafkaTemplate.send("orders", evt)` right before the method returns. During a brief Kafka broker election failure, the transaction rolls back—yet other services consumed an `OrderCreated` message for an Order that does not exist.',
    prompt: 'How do you eliminate this Dual-Write consistency bug permanently?',
    options: [
      { id: 'a', text: 'Implement the Transactional Outbox Pattern: persist both `Order` and an `outbox_events` row in the same local DB transaction, and relay outbox rows to Kafka via Debezium CDC or a `SKIP LOCKED` worker.', rationale: 'Writing state + event into one local ACID transaction makes partial failure impossible.' },
      { id: 'b', text: 'Put `kafkaTemplate.send()` on the first line before `orderRepository.save()`.', rationale: 'Sending before DB save still emits ghost events if DB commit fails.' },
      { id: 'c', text: 'Add `@Retryable(maxAttempts = 5)` around `placeOrder()`.', rationale: 'Retrying after a ghost message was already emitted still leaves the duplicate phantom event in Kafka.' },
      { id: 'd', text: 'Switch Kafka consumer `auto.offset.reset=latest`.', rationale: 'Offset reset policy does not prevent dual-write inconsistency on producers.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'How do microservices guarantee atomic DB state change + event emission without 2PC?',
    explanation: 'The Transactional Outbox Pattern commits domain state and event payload atomically inside PostgreSQL, then reliably relays events asynchronously to Kafka with at-least-once guarantees.',
    referenceDoc: 'Microservices Patterns — Transactional Outbox & CDC'
  },
  {
    id: 'qj1-32',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A Kafka topic `payment-events` has **6 partitions**. Your Kubernetes deployment scales the `notification-service` consumer group from 4 pods up to **10 pods**. What happens?',
    options: [
      { id: 'a', text: '6 pods consume 1 partition each, and **4 pods sit completely idle** because Kafka allows at most 1 consumer per partition within a single consumer group.', rationale: 'Consumer group parallelism is strictly capped by the topic’s partition count.' },
      { id: 'b', text: 'All 10 pods split the 6 partitions evenly by reading half-partitions concurrently.', rationale: 'Partitions cannot be split across multiple consumers in the same consumer group.' },
      { id: 'c', text: 'Kafka automatically doubles the topic partitions to 12.', rationale: 'Kafka never auto-expands partition counts dynamically on consumer join.' },
      { id: 'd', text: 'Every message is delivered to all 10 pods twice.', rationale: 'Broadcast across pods only happens across *distinct* `group.id` consumer groups.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Partition count = max active parallel consumers per Consumer Group.',
    explanation: 'Each partition is assigned to exactly one consumer instance inside a given `group.id`. Over-scaling consumer pods beyond partition count leaves extra pods idle.',
    referenceDoc: 'Apache Kafka Docs — Consumer Groups & Partition Assignment'
  },
  {
    id: 'qj1-33',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'An inventory Kafka consumer crashes repeatedly on one malformed JSON message at offset 4,102, halting all 200,000 valid messages behind it in the partition.',
    prompt: 'What Spring Kafka mechanism isolates poison-pill messages cleanly without blocking healthy partition traffic?',
    options: [
      { id: 'a', text: 'Configure `DefaultErrorHandler` / `@RetryableTopic` with bounded exponential backoff retries and automatic routing of exhausted failures to a `.DLT` (Dead Letter Topic).', rationale: 'Moving exhausted failures to a retry/DLT topic unblocks the main partition while preserving the bad payload for inspection.' },
      { id: 'b', text: 'Set `max.poll.records=5000` so it skips offsets faster.', rationale: 'Batch size does not handle deserialization or business failures.' },
      { id: 'c', text: 'Catch `Exception` silently inside `@KafkaListener` and commit offset without logging or alerting.', rationale: 'Silent swallowing drops revenue-critical events with zero audit trace.' },
      { id: 'd', text: 'Turn off `enable.auto.commit` and restart the Kafka broker.', rationale: 'Restarting brokers still re-delivers offset 4,102 indefinitely.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'How do you handle unrecoverable poison pills cleanly in Spring Kafka?',
    explanation: 'Using `DefaultErrorHandler` with `DeadLetterPublishingRecoverer` or `@RetryableTopic` retries transient glitches safely and quarantines poison pills into a `.DLT` for triage.',
    referenceDoc: 'Spring for Apache Kafka — Non-Blocking Retries & Dead Letter Topics'
  },
  {
    id: 'qj1-34',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an e-commerce order lifecycle (`OrderCreated` -> `OrderPaid` -> `OrderCancelled`), how do you ensure `OrderCancelled` is NEVER processed before `OrderCreated` inside Kafka?',
    options: [
      { id: 'a', text: 'Publish all lifecycle events for an order with the same deterministic partition key (`orderId`), ensuring strict FIFO order inside a single partition.', rationale: 'Kafka guarantees strict per-partition ordering; identical keys hash to the same partition.' },
      { id: 'b', text: 'Use a null Kafka message key (`round-robin` / sticky partitioner) for maximum throughput.', rationale: 'Null keys scatter events across different partitions consumed concurrently out of order.' },
      { id: 'c', text: 'Increase consumer threads (`concurrency = 12`) while consuming randomly keyed events.', rationale: 'Multi-partition concurrent consumers worsen out-of-order races unless keyed.' },
      { id: 'd', text: 'Sort events alphabetically by topic name.', rationale: 'Topic naming does not order cross-partition delivery.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Ordering in Kafka applies per partition, driven by the record key.',
    explanation: 'Keying records by aggregate ID (`orderId`) routes an entity’s full lifecycle to one partition so a single consumer processes its state transitions sequentially.',
    referenceDoc: 'Confluent — Ordering Guarantees with Kafka Keys'
  },
  {
    id: 'qj1-35',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A checkout API depends on a flaky Shipping Quote service. When Shipping Quote latency spikes from 40ms to 12 seconds, upstream checkout pods fill every Tomcat thread waiting on retries.',
    prompt: 'Which Resilience4j pattern immediately fails fast when Shipping Quote’s error/slow-call ratio crosses 50%, protecting Tomcat threads?',
    options: [
      { id: 'a', text: '`CircuitBreaker` (transitioning from `CLOSED` to `OPEN`, triggering instant fallback) paired with bounded `TimeLimiter` / HTTP read timeouts and Bulkhead.', rationale: 'Opening the circuit stops hammering the failing downstream service and immediately invokes the fallback.' },
      { id: 'b', text: '`Retry` with 10 immediate attempts and no timeout.', rationale: 'Retrying a saturated downstream service multiplies load 10x ("retry storm").' },
      { id: 'c', text: 'Disabling HTTP timeouts completely.', rationale: 'Infinite timeouts freeze worker threads permanently.' },
      { id: 'd', text: 'Increasing `server.tomcat.threads.max` to 5,000.', rationale: 'Spawning 5,000 blocked threads crashes JVM memory without fixing slow responses.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Fail fast under downstream brownouts instead of queuing threads infinitely.',
    explanation: 'Resilience4j `CircuitBreaker` detects high failure or slow-call percentages over a sliding window, opens to fail fast cleanly, and periodically probes `HALF_OPEN` for recovery.',
    referenceDoc: 'Resilience4j Docs — CircuitBreaker & Slow Call Rate'
  },
  {
    id: 'qj1-36',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Which Kafka producer configuration combination prevents silent message loss and duplicate retries on broker leader failover?',
    options: [
      { id: 'a', text: '`acks=all`, `enable.idempotence=true`, and topic `min.insync.replicas=2` (with `replication.factor=3`).', rationale: 'Requiring all ISR acknowledgements + sequence-numbered producer idempotence eliminates lost acks and retry duplicates.' },
      { id: 'b', text: '`acks=0` and `retries=0`.', rationale: '`acks=0` fires and forgets without knowing whether the broker ever wrote the record.' },
      { id: 'c', text: '`acks=1` with `replication.factor=1`.', rationale: 'Single-replica leader crash loses un-replicated messages permanently.' },
      { id: 'd', text: '`enable.auto.commit=true` on the producer.', rationale: '`enable.auto.commit` is a consumer setting, not a producer durability flag.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Recall the durability triad: producer acks + producer idempotence + min.insync.replicas.',
    explanation: 'Combining `acks=all`, `enable.idempotence=true`, `replication.factor=3`, and `min.insync.replicas=2` tolerates a broker outage with zero acknowledged data loss and zero producer-retry duplicates.',
    referenceDoc: 'Kafka Production Durability Checklist'
  },
  {
    id: 'qj1-37',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'An insurance claim workflow spans 5 microservices: ClaimValidation -> FraudScoring -> PolicyReservation -> PayoutInitiation -> Notification, each needing compensating undo steps and strict audit visibility.',
    prompt: 'Why would a 5-YOE architect prefer an **Orchestration Saga** over **Event Choreography** here?',
    options: [
      { id: 'a', text: 'With 5+ stateful steps and complex compensations, a central Orchestrator avoids cyclic event spaghetti, centralizes workflow state for audits, and coordinates clean rollbacks.', rationale: 'Choreography becomes hard to trace/debug once >3 services depend on multi-branch reactions.' },
      { id: 'b', text: 'Orchestration eliminates the need for compensating actions on failures.', rationale: 'Sagas still execute semantic compensating transactions regardless of choreography vs orchestration.' },
      { id: 'c', text: 'Choreography forbids using Kafka topics.', rationale: 'Choreography specifically relies on pub/sub event topics.' },
      { id: 'd', text: 'Orchestration wraps all 5 databases in one global PostgreSQL transaction.', rationale: 'Microservices keep isolated DBs; Sagas coordinate local txs, not global ACID locks.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Simple 2-3 step flows -> Choreography; complex 4-5+ step conditional flows -> Orchestration.',
    explanation: 'Orchestrated Sagas keep domain services decoupled from knowing global step ordering and provide a single source of truth for claim status and rollback execution.',
    referenceDoc: 'Microservices Patterns — Saga Orchestration vs Choreography'
  },
  {
    id: 'qj1-38',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A mobile client on flaky 4G taps "Pay $200" (`POST /api/v1/payments`), times out at 10s, and retries with the exact same `Idempotency-Key: abc-123`. How must the payment service respond on retry?',
    options: [
      { id: 'a', text: 'Verify the payload hash matches the stored `abc-123` record and replay the original saved response (e.g. `201 Created` + receipt) without charging the card again.', rationale: 'Replaying the stored outcome guarantees exactly-once business charging across client retries.' },
      { id: 'b', text: 'Charge the card a second time and return a new paymentId.', rationale: 'Double-charging is a critical severity defect.' },
      { id: 'c', text: 'Always return 500 Internal Server Error on retried keys.', rationale: 'Returning 500 leaves the mobile client unaware the first payment succeeded.' },
      { id: 'd', text: 'Delete the original payment and start over.', rationale: 'Deleting committed payment ledgers corrupts reconciliation.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'What makes a `POST` endpoint safe under client timeouts?',
    explanation: 'Atomic idempotency tracking stores `(key, requestHash, status, responseBody)`. Matching retries return the original saved result (while conflicting concurrent/mismatched payloads return 409/422).',
    referenceDoc: 'Stripe & Enterprise API Engineering — Idempotent Requests'
  },
  {
    id: 'qj1-39',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the primary motivation for implementing the **Backend-for-Frontend (BFF)** pattern in front of a fleet of Spring microservices serving a React SPA?',
    options: [
      { id: 'a', text: 'Aggregates chattiness into tailored React payloads, translates internal microservice contracts safely, and keeps OAuth secrets/tokens server-side using HttpOnly cookies.', rationale: 'A BFF solves both over-fetching/chatty UI calls and browser SPA token security simultaneously.' },
      { id: 'b', text: 'Replaces PostgreSQL completely with browser IndexedDB.', rationale: 'BFF is an API edge/gateway pattern.' },
      { id: 'c', text: 'Allows the React client to execute direct JDBC SQL queries.', rationale: 'React never opens raw JDBC sockets.' },
      { id: 'd', text: 'Combines all backend microservices back into a single monolithic WAR file.', rationale: 'Downstream microservices stay independently deployable behind the BFF.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Think UI payload aggregation + confidential OAuth cookie boundary.',
    explanation: 'A BFF tailored to the React frontend reduces client-side waterfalls (`Promise.all` across 7 endpoints -> 1 BFF call) and shields OAuth tokens in secure server sessions.',
    referenceDoc: 'Sam Newman — Backend for Frontend (BFF) Pattern'
  },
  {
    id: 'qj1-40',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When calling another internal Spring Boot 3 microservice synchronously via HTTP, why does Spring Framework 6 introduce **`RestClient`** as the preferred replacement for legacy **`RestTemplate`**?',
    options: [
      { id: 'a', text: '`RestClient` offers a modern fluent synchronous API backed by the same message converters/HTTP factories without requiring Reactor/WebFlux dependencies (`WebClient`) just for blocking calls.', rationale: 'RestTemplate is in maintenance mode; `RestClient` gives modern fluent ergonomics for WebMvc & Virtual Threads.' },
      { id: 'b', text: '`RestClient` runs inside the browser DOM.', rationale: 'Both are server-side Java HTTP clients.' },
      { id: 'c', text: '`RestClient` automatically retries failed POST payments forever.', rationale: 'Retries require explicit Resilience4j / backoff setup.' },
      { id: 'd', text: '`RestClient` only supports XML payloads.', rationale: 'It supports JSON, Jackson records, and ProblemDetail natively.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'RestTemplate -> RestClient (sync/Virtual Threads) vs WebClient (reactive).',
    explanation: 'Spring 6.1+ recommends `RestClient` (and `@HttpExchange` declarative interfaces) for clean synchronous calls without dragging WebFlux into Spring MVC apps.',
    referenceDoc: 'Spring Boot 3.2+ Reference — RestClient'
  },
  {
    id: 'qj1-41',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How does Kafka `CooperativeStickyAssignor` improve deployments over the legacy `RangeAssignor` / eager rebalancing protocol?',
    options: [
      { id: 'a', text: 'It uses incremental cooperative rebalancing so unaffected consumers keep processing their existing partitions without a stop-the-world pause during rolling restarts.', rationale: 'Cooperative rebalancing avoids revoking ALL partitions across every pod whenever one pod restarts.' },
      { id: 'b', text: 'It disables consumer offset commits.', rationale: 'Offsets still commit normally.' },
      { id: 'c', text: 'It lets consumers ignore partition keys.', rationale: 'Partition assignment strategy affects which pod owns which partition, not producer keying.' },
      { id: 'd', text: 'It merges all Kafka topics into one topic.', rationale: 'Topics remain distinct.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Eager stop-the-world rebalance vs incremental cooperative rebalance.',
    explanation: 'Rolling K8s restarts trigger consumer group rebalances; `CooperativeStickyAssignor` prevents "rebalance storms" by only reassigning partitions belonging to the joining/leaving pod.',
    referenceDoc: 'Apache Kafka KIP-429 — Cooperative Incremental Rebalancing'
  },
  {
    id: 'qj1-42',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In an evolving REST API consumed by deployed React and mobile clients, which contract change is **breaking** (requiring `/api/v2/` or version negotiation) rather than backward-compatible?',
    options: [
      { id: 'a', text: 'Renaming an existing JSON response field (`customerName` -> `fullName`) or making an optional request field newly mandatory.', rationale: 'Existing clients fail parsing or fail validation when existing field names/types change or previously optional inputs become required.' },
      { id: 'b', text: 'Adding a new nullable optional field (`loyaltyTier`) to the JSON response.', rationale: 'Well-behaved Jackson/TS clients ignore unknown additive fields.' },
      { id: 'c', text: 'Adding a new `GET /api/v1/health` endpoint.', rationale: 'Adding new routes does not break existing endpoints.' },
      { id: 'd', text: 'Optimizing the backend SQL query latency from 200ms to 20ms.', rationale: 'Faster identical responses are strictly backward-compatible.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Postel’s Law: additive optional fields are safe; renaming/tightening breaks clients.',
    explanation: 'Additive changes preserve existing consumers (`FAIL_ON_UNKNOWN_PROPERTIES=false`), while renames, type changes, or tighter validation require a new versioned path or Expand-Contract deprecation.',
    referenceDoc: 'API Governance — Evolvable REST Contracts'
  },

  // j-d4: React 18/19, TypeScript & Frontend Architecture (11 Qs)
  {
    id: 'qj1-43',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A React filterable task table renders `<TaskRow key={index} task={t} />` where each `TaskRow` has an internal `const [note, setNote] = useState("")` draft input. When the user sorts or deletes the top row, the wrong task suddenly shows the typed note!',
    prompt: 'Why did the draft note shift onto the wrong task?',
    options: [
      { id: 'a', text: 'Using array `index` as `key` caused React Fiber reconciliation to reuse component state slots (`key=0`, `key=1`) on shifted items instead of following `task.id`.', rationale: 'Keys bind Fiber state identity across renders; index keys break whenever list order or length changes.' },
      { id: 'b', text: '`useState` shares global memory across all components.', rationale: 'State is per-Fiber instance keyed by position + `key`.' },
      { id: 'c', text: 'React batches `useState` updates asynchronously.', rationale: 'Batching does not swap state between list elements.' },
      { id: 'd', text: 'TypeScript stripped the `task` prop during compilation.', rationale: 'Type erasure never removes runtime JSX props.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'How does React match preserved state to array elements across re-renders?',
    explanation: 'React identifies dynamic list children by `key`. Using unstable array indices reattaches local child state to whichever new item lands at index `0`. Always pass stable IDs like `key={t.id}`.',
    referenceDoc: 'React Docs — Rendering Lists & Keeping Keys Stable'
  },
  {
    id: 'qj1-44',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'In a live search bar, typing `"java"` fires `/api/search?q=j`, then `ja`, then `jav`, then `java`. Sometimes `/api/search?q=ja` takes 900ms while `java` took 120ms, overwriting the UI with stale `"ja"` results!',
    prompt: 'How do you fix this out-of-order fetch race condition cleanly inside `useEffect`?',
    options: [
      { id: 'a', text: 'Create a fresh `AbortController` inside `useEffect`, pass `{ signal: controller.signal }` to `fetch`, ignore `AbortError`, and call `controller.abort()` in the cleanup return.', rationale: 'Aborting superseded fetches prevents stale responses from resolving into state and saves network bandwidth.' },
      { id: 'b', text: 'Use `setTimeout(..., 1000)` inside the `.then()` block.', rationale: 'Arbitrary sleeps worsen UX without cancelling stale promises.' },
      { id: 'c', text: 'Remove `[query]` from the `useEffect` dependency array.', rationale: 'Removing `[query]` stops search from firing when typing!' },
      { id: 'd', text: 'Switch `fetch` to `XMLHttpRequest` synchronously (`async: false`).', rationale: 'Synchronous XHR freezes the entire browser UI thread.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Cleanup function + AbortController signal.',
    explanation: 'Cleanup runs before the next effect (or unmount), so `controller.abort()` cancels stale in-flight requests cleanly (or use TanStack Query which manages `signal` automatically).',
    referenceDoc: 'React Docs — Synchronizing with Effects & Race Conditions'
  },
  {
    id: 'qj1-45',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Look at this custom timer hook: `useEffect(() => { const id = setInterval(() => setCount(count + 1), 1000); return () => clearInterval(id); }, []);`. Why does `count` freeze permanently at `1`?',
    options: [
      { id: 'a', text: 'Stale closure: the `[]` effect captured the initial `count = 0` forever. Using functional update `setCount((c) => c + 1)` fixes it without resetting the interval every second.', rationale: 'A functional updater reads the latest queued state without needing `count` in the dependency array.' },
      { id: 'b', text: '`setInterval` runs only once in React 18 StrictMode.', rationale: 'StrictMode runs effects twice on mount in dev to test cleanup; it does not stop valid intervals from ticking.' },
      { id: 'c', text: '`clearInterval(id)` cancels the interval immediately before the first tick.', rationale: 'Cleanup runs on unmount/re-run, not before the first tick (assuming valid id).' },
      { id: 'd', text: 'React forbids calling `setState` inside `setInterval`.', rationale: 'Calling state setters inside timer callbacks is fully supported.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Stale closure captured over empty `[]` dependencies.',
    explanation: 'Because `[]` mounts the closure once, `count` stays `0` inside it (`0 + 1` forever). `setCount(prev => prev + 1)` cleanly advances from current state without restarting the timer.',
    referenceDoc: 'React Docs — Separating Events from Effects & Functional Updates'
  },
  {
    id: 'qj1-46',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A React parent renders `<ThemeContext.Provider value={{ theme, toggle }}>`. Why does every single `useContext(ThemeContext)` consumer re-render whenever unrelated parent state (`tick`) increments?',
    options: [
      { id: 'a', text: 'An inline object literal `{ theme, toggle }` creates a brand-new object reference on every parent render, failing `Object.is` equality for all consumers.', rationale: 'Wrap the context value in `useMemo` (with `useCallback` for `toggle`) or split state and dispatch contexts.' },
      { id: 'b', text: 'React Context triggers full browser page reloads on parent updates.', rationale: 'Context triggers component re-renders, not browser reloads.' },
      { id: 'c', text: '`useContext` ignores `React.memo` intentionally on unrelated contexts.', rationale: 'Only consumers subscribed to a changed context value bypass `React.memo`.' },
      { id: 'd', text: 'Context values must always be plain strings.', rationale: 'Memoized objects work cleanly without cascading re-renders.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Reference equality (`Object.is`) on Context `value={{ ... }}`.',
    explanation: 'Re-creating `{ theme, toggle }` inline changes reference identity on every parent render. Memoizing the value with `useMemo` prevents consumer re-renders when `theme` and `toggle` haven’t changed.',
    referenceDoc: 'React Docs — Optimizing Context Value Memoization'
  },
  {
    id: 'qj1-47',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'An enterprise consulting portal fetches user portfolios, invoices, and notifications across 14 routes with frequent tab switching and background edits.',
    prompt: 'Why is **TanStack Query (React Query)** generally preferred over storing every API payload manually inside Redux Toolkit slices?',
    options: [
      { id: 'a', text: 'API responses are asynchronous Server State needing caching, request deduplication, stale-while-revalidate background sync, and optimistic rollbacks—solved declaratively by TanStack Query with 90% less boilerplate.', rationale: 'Separating server cache synchronization from synchronous client UI state simplifies architecture dramatically.' },
      { id: 'b', text: 'Redux Toolkit cannot make HTTP requests.', rationale: 'Redux works with thunks/RTK Query, though standard manual Redux slices duplicate cache state logic unnecessarily.' },
      { id: 'c', text: 'TanStack Query stores passwords securely inside browser CSS.', rationale: 'CSS never stores auth credentials.' },
      { id: 'd', text: 'TanStack Query bypasses CORS headers automatically.', rationale: 'Standard browser CORS rules apply to all `fetch` calls.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Server Cache State vs Client UI State.',
    explanation: 'At 5 YOE, distinguishing Server State (TanStack Query / RTK Query) from Client UI State eliminates stale manual loading/error flags, duplicate network calls, and cache invalidation bugs.',
    referenceDoc: 'TanStack Query Docs — Does React Query Replace Redux?'
  },
  {
    id: 'qj1-48',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A dashboard renders a 2,500-item searchable compliance list and typing into `<input value={filter} />` drops to 8 FPS. Wrapping ONLY `setFilteredText` in `useTransition` fixes typing lag. How does `useTransition` work?',
    options: [
      { id: 'a', text: 'It marks the heavy filtered-list state transition as low-priority/interruptible so React prioritizes urgent controlled keystroke updates before rendering the heavy list.', rationale: 'React 18+ concurrent rendering yields to urgent user input when non-urgent updates run inside `startTransition`.' },
      { id: 'b', text: 'It automatically moves React component rendering onto a Web Worker.', rationale: 'React transitions still render cooperatively on the main JS thread by yielding between chunks.' },
      { id: 'c', text: 'It truncates the list permanently to 10 items.', rationale: 'All matching items still render cleanly once typing pauses.' },
      { id: 'd', text: 'It disables virtual DOM diffing.', rationale: 'Reconciliation stays active and interruptible.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Urgent keystrokes vs interruptible low-priority UI transitions.',
    explanation: 'React 18+ `useTransition` / `startTransition` keeps high-priority input state responsive while deferring/interrupting heavy downstream DOM updates (and pairs nicely with list virtualization for huge tables).',
    referenceDoc: 'React 18 Docs — useTransition & Concurrent Rendering'
  },
  {
    id: 'qj1-49',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'According to official React docs ("You Might Not Need an Effect"), how should a `<ProfileForm key={...} />` reset its internal draft state cleanly when switching from `userId="u1"` to `userId="u2"`?',
    options: [
      { id: 'a', text: 'Pass `key={userId}` directly to `<ProfileForm key={userId} user={user} />` so React unmounts the old instance and mounts a clean fresh form automatically.', rationale: 'Changing `key` resets all subtree state declaratively with zero redundant render passes.' },
      { id: 'b', text: 'Write a 20-line `useEffect` clearing every form `useState` field manually whenever `userId` changes.', rationale: 'Resetting via `useEffect` triggers a stale intermediate render before resetting.' },
      { id: 'c', text: 'Reload `window.location.href` on every profile click.', rationale: 'Full browser page reloads break SPA speed and UX.' },
      { id: 'd', text: 'Mutate `props.user` directly inside the child component.', rationale: 'React props are read-only.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Declarative identity reset via JSX `key` prop.',
    explanation: 'Changing a component’s `key` instructs React to treat it as a distinct entity, resetting all local state immediately in one clean pass.',
    referenceDoc: 'React Docs — Resetting All State When a Prop Changes'
  },
  {
    id: 'qj1-50',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should React SPA applications handling sensitive client PII avoid storing OAuth JWT access/refresh tokens in `window.localStorage`?',
    options: [
      { id: 'a', text: 'Any JavaScript running on the page (including XSS payloads or compromised npm dependencies) can read `localStorage` directly; `HttpOnly` cookies on a BFF cannot be read via `document.cookie`.', rationale: '`HttpOnly` cookies shield tokens from client-side JavaScript exfiltration.' },
      { id: 'b', text: '`localStorage` deletes all entries every 30 seconds.', rationale: '`localStorage` persists across browser restarts; security against XSS is the issue.' },
      { id: 'c', text: 'HTTPS does not encrypt headers if `localStorage` is used.', rationale: 'TLS encrypts network traffic regardless of client storage.' },
      { id: 'd', text: '`localStorage` only accepts numeric values.', rationale: '`localStorage` stores any string up to ~5–10MB.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'XSS JavaScript read access: `localStorage` vs `HttpOnly` cookies.',
    explanation: 'Storing bearer tokens in `localStorage` exposes them to any XSS injection or third-party script. Keeping tokens inside a confidential BFF paired with `HttpOnly`, `Secure`, `SameSite` cookies eliminates JS theft.',
    referenceDoc: 'OWASP SPA Security & OAuth2 BFF Best Practices'
  },
  {
    id: 'qj1-51',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When writing component integration tests with **React Testing Library (RTL)**, why should tests query elements via `screen.getByRole("button", { name: /submit/i })` rather than `container.querySelector(".btn-primary-v2")`?',
    options: [
      { id: 'a', text: 'Role-based queries verify real user behavior AND semantic HTML accessibility (ARIA labels, button roles) and don’t break on harmless CSS refactors.', rationale: 'RTL encourages testing as a real user interacts rather than brittle CSS classes or internal state.' },
      { id: 'b', text: '`querySelector` is banned in modern Chrome.', rationale: '`querySelector` works in browsers; RTL prefers user-centric accessibility queries.' },
      { id: 'c', text: '`getByRole` automatically generates Spring Boot controllers.', rationale: 'RTL is strictly for frontend UI testing.' },
      { id: 'd', text: '`getByRole` skips waiting on asynchronous updates unless paired with `findByRole`.', rationale: 'Wait—that is actually true (`findByRole` is async!), AND still the primary reason RTL advocates `getByRole` over CSS selectors is accessibility + refactor resilience.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Testing behavior & accessibility vs CSS implementation details.',
    explanation: 'Querying by accessible role and visible label proves interactive semantics work for keyboard/screen-reader users while keeping tests resilient across styling refactors.',
    referenceDoc: 'Testing Library Guiding Principles — Priority of Queries'
  },
  {
    id: 'qj1-52',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A TypeScript React component accepts an `Alert` prop where `variant: "error"` requires an `errorCode: number`, whereas `variant: "info"` forbids `errorCode`. Which TypeScript pattern prevents invalid combinations at compile time?',
    options: [
      { id: 'a', text: 'A **Discriminated Union**: `type AlertProps = { variant: "info"; message: string } | { variant: "error"; message: string; errorCode: number };`', rationale: 'Discriminated unions narrow available fields automatically inside `if (props.variant === "error")`.' },
      { id: 'b', text: 'One flat interface with `{ variant: string; errorCode?: any }`.', rationale: 'Optional loose fields allow `{ variant: "error" }` with missing `errorCode`.' },
      { id: 'c', text: 'Using `Record<string, unknown>` for props.', rationale: 'Loses all property autocompletion and compile-time safety.' },
      { id: 'd', text: 'Suppressing errors with `@ts-ignore`.', rationale: 'Hides real type bugs.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Make illegal UI prop states unrepresentable in TypeScript.',
    explanation: 'Discriminated unions give exhaustive narrowing (`switch (props.variant)`) and prevent mismatched prop combinations at compile time.',
    referenceDoc: 'TypeScript Handbook — Discriminated Unions in React Props'
  },
  {
    id: 'qj1-53',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What happens when a lazily loaded route `<Suspense fallback={<Spinner />}><LazyReports /></Suspense>` throws a network chunk-load error after a new deployment?',
    options: [
      { id: 'a', text: 'Unless wrapped by a React **`ErrorBoundary`**, the uncaught render error crashes the entire React component tree to a blank screen.', rationale: '`Suspense` handles pending loading states ONLY; runtime/chunk errors require an `ErrorBoundary` above it.' },
      { id: 'b', text: '`Suspense` automatically catches exceptions and renders `fallback`.', rationale: '`Suspense` only catches thrown Promises for loading, not rejected Error objects.' },
      { id: 'c', text: 'Vite retries chunk loading infinitely inside `useMemo`.', rationale: 'Standard dynamic `import()` rejects once unless retried or handled by ErrorBoundary.' },
      { id: 'd', text: 'React automatically renders the previous bundle version.', rationale: 'Browsers cannot resurrect evicted assets without error recovery.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`Suspense` = loading boundary; `ErrorBoundary` = failure/chunk-error boundary.',
    explanation: 'Always pair `<ErrorBoundary>` around `<Suspense>` route splits so stale bundle chunk errors offer a clean "Reload latest version" recovery button instead of a white screen.',
    referenceDoc: 'React Docs — Error Boundaries & Suspense'
  },

  // j-d5: SQL, Indexing, Redis Caching & Performance (7 Qs)
  {
    id: 'qj1-54',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'An `orders` table (40M rows) has composite index `idx_orders_tenant_status_created (tenant_id, status, created_at)`.',
    prompt: 'Which SQL query CANNOT leverage `idx_orders_tenant_status_created` efficiently via B-Tree index seek?',
    options: [
      { id: 'a', text: '`SELECT * FROM orders WHERE status = \'PENDING\' AND created_at > \'2026-01-01\';` (missing leading `tenant_id`).', rationale: 'Because `tenant_id` is omitted, the Leftmost Prefix Rule prevents B-Tree narrowing cleanly.' },
      { id: 'b', text: '`SELECT * FROM orders WHERE tenant_id = \'t1\' AND status = \'PENDING\';`', rationale: 'Uses the exact leftmost 2 columns cleanly.' },
      { id: 'c', text: '`SELECT * FROM orders WHERE tenant_id = \'t1\';`', rationale: 'Uses the leading prefix column cleanly.' },
      { id: 'd', text: '`SELECT * FROM orders WHERE tenant_id = \'t1\' AND status = \'PAID\' AND created_at > \'2026-10-01\';`', rationale: 'Equality on prefix columns followed by range on trailing column matches B-Tree order ideally.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Apply the B-Tree Leftmost Prefix Rule.',
    explanation: 'Composite B-Tree indexes sort hierarchically from left to right. Skipping the leading `tenant_id` column breaks index seek ordering and typically triggers a sequential scan.',
    referenceDoc: 'Use The Index, Luke — Composite B-Tree Indexes'
  },
  {
    id: 'qj1-55',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A reporting endpoint paginating 10M ledger rows becomes 40x slower at page 25,000 (`OFFSET 500000 LIMIT 20`). How do you rewrite the query for constant sub-10ms latency?',
    options: [
      { id: 'a', text: 'Switch to **Keyset / Cursor Pagination**: `WHERE (created_at, id) < (:lastTs, :lastId) ORDER BY created_at DESC, id DESC LIMIT 20`.', rationale: 'Cursor/keyset pagination seeks directly into the composite index `(created_at DESC, id DESC)` without scanning 500k skipped rows.' },
      { id: 'b', text: 'Keep `OFFSET 500000` and wrap it in `SELECT DISTINCT`.', rationale: 'Adding `DISTINCT` forces extra sorting overhead.' },
      { id: 'c', text: 'Increase `LIMIT` from `20` to `50000`.', rationale: 'Fetching 50,000 rows per page increases I/O and serialization cost.' },
      { id: 'd', text: 'Remove the `ORDER BY` clause.', rationale: 'Without deterministic `ORDER BY`, SQL pagination yields duplicates and missing rows.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Avoid skipping half a million sorted rows on every deep page.',
    explanation: 'Offset pagination does `O(offset + limit)` work; Keyset pagination jumps directly via index seeking in `O(log N + limit)` time.',
    referenceDoc: 'PostgreSQL / Use The Index, Luke — Keyset Pagination'
  },
  {
    id: 'qj1-56',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why does `WHERE LOWER(email) = \'alice@corp.com\'` fail to use a normal `CREATE INDEX idx_users_email ON users(email)` B-Tree index?',
    options: [
      { id: 'a', text: 'Applying a function (`LOWER`) to the indexed column makes the predicate non-SARGable against raw sorted email strings; create a functional/expression index `ON users (LOWER(email))` or use `citext`.', rationale: 'B-Tree stores raw `email` bytes, not `LOWER(email)` values, unless indexed over the expression.' },
      { id: 'b', text: 'PostgreSQL forbids `LOWER()` inside `WHERE` clauses.', rationale: 'It is syntactically valid—just forces a sequential scan unless functionally indexed.' },
      { id: 'c', text: 'B-Tree indexes work only on integer primary keys.', rationale: 'B-Tree supports varchar/text cleanly.' },
      { id: 'd', text: 'Single quotes disable SQL query planners.', rationale: 'Standard string literals use single quotes in SQL.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'SARGable predicates vs wrapping indexed columns in functions.',
    explanation: 'Wrapping an indexed column in `LOWER()`, `TRIM()`, or `YEAR()` prevents normal index seeks. Create an expression index `CREATE INDEX idx_email_lower ON users (LOWER(email))` or normalize on write.',
    referenceDoc: 'PostgreSQL Docs — Indexes on Expressions'
  },
  {
    id: 'qj1-57',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'Two concurrent wallet transfer transactions deadlock occasionally: Tx1 debits Account 101 then credits Account 205, while Tx2 debits Account 205 then credits Account 101.',
    prompt: 'What application-layer change eliminates this circular deadlock deterministically?',
    options: [
      { id: 'a', text: 'Enforce **Canonical Lock Ordering**: always acquire `SELECT ... FOR UPDATE` locks sorted by ascending account ID (`min(fromId, toId)` first, then `max(fromId, toId)`).', rationale: 'Strict total ordering of lock acquisition makes circular wait cycles mathematically impossible.' },
      { id: 'b', text: 'Lower transaction isolation to `READ UNCOMMITTED`.', rationale: 'Dirty reads corrupt financial balances and PostgreSQL treats `READ UNCOMMITTED` as `READ COMMITTED` anyway.' },
      { id: 'c', text: 'Add a random `Thread.sleep(10)` between debit and credit.', rationale: 'Sleeps hold row locks longer and increase deadlock probability.' },
      { id: 'd', text: 'Disable foreign keys on the `accounts` table.', rationale: 'Foreign keys aren’t the cycle here—opposite-order row locks are.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Recall Coffman’s circular-wait condition for deadlocks.',
    explanation: 'Sorting entity IDs deterministically before acquiring row locks prevents Tx1 and Tx2 from locking `{A, B}` in opposite directions.',
    referenceDoc: 'PostgreSQL Concurrency — Deadlock Prevention Ordering'
  },
  {
    id: 'qj1-58',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A high-traffic product catalog service caches popular SKU pages in Redis (`TTL = 1 hour`) using Cache-Aside. At `:00` minutes past every hour, 5,000 requests miss simultaneously and crush PostgreSQL.',
    prompt: 'Which two Redis Cache-Aside improvements stop this **Cache Stampede / Thundering Herd**?',
    options: [
      { id: 'a', text: 'Add randomized **TTL jitter** (e.g., `60m ± 10m`) so keys don’t expire together AND coalesce concurrent misses on hot keys using a single-flight lock or `@Cacheable(sync = true)`.', rationale: 'TTL jitter spreads expirations smoothly while single-flight locking lets only 1 thread rebuild a hot key.' },
      { id: 'b', text: 'Set `TTL = 1 second` on all keys.', rationale: 'Shorter TTL increases DB misses 60x.' },
      { id: 'c', text: 'Evict the entire Redis instance (`FLUSHALL`) on every catalog update.', rationale: 'Global cache flushes guarantee worst-case stampedes.' },
      { id: 'd', text: 'Remove the database connection pool limit completely.', rationale: 'Unbounded DB connections crash PostgreSQL immediately during stampedes.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Desynchronize expiration times and coalesce parallel cold misses.',
    explanation: 'Combining random TTL jitter with single-flight rebuild coordination (`sync = true` / distributed lock + background soft-TTL refresh) prevents stampedes cleanly.',
    referenceDoc: 'Redis Caching Patterns — Mitigating Cache Stampedes'
  },
  {
    id: 'qj1-59',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should Redis cache invalidation (`cache.evict`) execute **after** PostgreSQL transaction commit rather than immediately before `repository.save()` inside `@Transactional`?',
    options: [
      { id: 'a', text: 'If you evict before DB commit, a concurrent reader hits a cache miss, reads old uncommitted-invisible data from DB, and writes the stale value back into Redis.', rationale: 'Firing eviction via `afterCommit` (or Spring `transactionAware` cache manager) avoids stale cache re-population.' },
      { id: 'b', text: 'Redis refuses `DEL` commands whenever a JDBC connection is open.', rationale: 'Redis has no awareness of JDBC transactions.' },
      { id: 'c', text: 'PostgreSQL rolls back whenever Redis returns `1`.', rationale: 'Redis eviction does not trigger SQL rollbacks.' },
      { id: 'd', text: 'Evicting before save deletes the PostgreSQL table rows.', rationale: 'Redis eviction never deletes relational rows.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Trace concurrent Reader vs Writer interleaving around DB commit.',
    explanation: 'Deleting Redis keys before DB commit opens a classic race where another thread reads pre-commit DB state and re-caches stale data. Evict only `afterCommit`.',
    referenceDoc: 'Distributed Caching — Cache-DB Consistency Races'
  },
  {
    id: 'qj1-60',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In PostgreSQL, what isolation level is active by default, and what anomaly does it allow compared to `REPEATABLE READ`?',
    options: [
      { id: 'a', text: 'Default is **`READ COMMITTED`**, which permits **Non-Repeatable Reads** (seeing newly committed updates from other transactions between two `SELECT`s inside one transaction) and Phantom Reads.', rationale: 'PostgreSQL `READ COMMITTED` takes a fresh MVCC snapshot per statement rather than per transaction (`REPEATABLE READ`).' },
      { id: 'b', text: 'Default is `READ UNCOMMITTED`, allowing dirty uncommitted reads.', rationale: 'PostgreSQL defaults to `READ COMMITTED` and never exposes dirty reads.' },
      { id: 'c', text: 'Default is `SERIALIZABLE`, locking the entire table on every `SELECT`.', rationale: '`SERIALIZABLE` uses SSI (Serializable Snapshot Isolation) and is not the default.' },
      { id: 'd', text: '`REPEATABLE READ` disables MVCC snapshots.', rationale: '`REPEATABLE READ` uses a single transaction-level MVCC snapshot.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Statement-level MVCC snapshot (`READ COMMITTED`) vs transaction-level snapshot (`REPEATABLE READ`).',
    explanation: 'PostgreSQL defaults to `READ COMMITTED` (fresh snapshot per SQL statement); `REPEATABLE READ` freezes one MVCC snapshot at the first query of the transaction.',
    referenceDoc: 'PostgreSQL Docs — Transaction Isolation Levels'
  }
];
