import type { ExamQuestion } from '../types/certification';

export const QUESTIONS_J4: ExamQuestion[] = [
  // j-d1: Core Java 17/21 & Concurrency (14 Qs)
  {
    id: 'qj4-01',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Java 17/21, what happens when a `CompletableFuture.anyOf(f1, f2, f3)` runs against 3 redundant geo-replicated read replicas?',
    options: [
      { id: 'a', text: 'Completes immediately as soon as the **fastest** future completes (whether normally or exceptionally)—great for hedged latency-sensitive reads, though you should race safely with cancellation or fallback.', rationale: '`anyOf` implements hedged-request latency cutting cleanly, unlike `allOf` which waits for all branches.' },
      { id: 'b', text: 'Waits until all 3 replicas respond, then returns the slowest.', rationale: '`anyOf` returns on the first completed stage.' },
      { id: 'c', text: 'Executes `f1`, then `f2`, then `f3` sequentially.', rationale: 'All passed futures run concurrently.' },
      { id: 'd', text: 'Cancels the JVM if `f1` finishes under 10ms.', rationale: 'Returns the winning value cleanly inside `CompletableFuture<Object>`.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`allOf` (barrier join) vs `anyOf` (hedged race).',
    explanation: '`anyOf` finishes on the first completed future; note that if the fastest completion is a quick failure, consider combining fallback or custom racing helpers so a fast 500 error doesn’t short-circuit a healthy slower replica.',
    referenceDoc: 'JDK CompletableFuture.anyOf Javadoc'
  },
  {
    id: 'qj4-02',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What is the difference between `String.equals()` vs `MessageDigest.isEqual(byte[] a, byte[] b)` when verifying webhook HMAC tokens or API secrets in Java?',
    options: [
      { id: 'a', text: '`String.equals()` short-circuits on the first mismatched byte (exposing byte-by-byte timing side-channel attacks), whereas `MessageDigest.isEqual()` runs in **constant time**.', rationale: 'Security signature/HMAC comparisons must use constant-time byte equality.' },
      { id: 'b', text: '`MessageDigest.isEqual()` converts strings to Base64 automatically.', rationale: 'It compares raw `byte[]` arrays in constant time.' },
      { id: 'c', text: '`String.equals()` ignores uppercase letters.', rationale: '`equals()` is case-sensitive and short-circuiting.' },
      { id: 'd', text: '`MessageDigest.isEqual()` hashes the inputs with SHA-256 automatically.', rationale: 'It compares already-computed HMAC/digest bytes in constant time.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Timing side-channel vulnerability in cryptographic signature checks.',
    explanation: 'Even over LAN/cloud hops, timing attacks can leak HMAC bytes incrementally; `MessageDigest.isEqual()` guarantees constant-time verification.',
    referenceDoc: 'JDK MessageDigest.isEqual & Crypto Timing Safety'
  },
  {
    id: 'qj4-03',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why is `EnumMap<Status, Handler>` (and `EnumSet<Role>`) significantly faster and leaner in memory than `HashMap<Status, Handler>` when keys are Java `enum` constants?',
    options: [
      { id: 'a', text: 'Internally backed by a dense flat array indexed directly by `enum.ordinal()` (`EnumMap`) or compact bit-vectors (`EnumSet`)—zero hashing, zero collisions, `O(1)` lookup.', rationale: 'Ordinal array/bitset storage avoids Node objects and hash computation altogether.' },
      { id: 'b', text: '`EnumMap` automatically persists enums into PostgreSQL.', rationale: 'Both are pure in-memory collections.' },
      { id: 'c', text: '`HashMap` forbids enum keys.', rationale: '`HashMap` works with enums, just slower and heavier than `EnumMap`.' },
      { id: 'd', text: '`EnumSet` synchronizes all reads globally.', rationale: '`EnumSet` is unsynchronized bitset math (`RegularEnumSet` = single `long` bitmask!).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Effective Java Item 37 & 36 (`EnumMap` & `EnumSet`).',
    explanation: '`EnumSet` packs up to 64 enum flags into ONE primitive `long` bitmask (`RegularEnumSet`), and `EnumMap` uses a flat `Object[]` indexed by `.ordinal()`.',
    referenceDoc: 'Effective Java Items 36–37 — EnumSet & EnumMap'
  },
  {
    id: 'qj4-04',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When serializing Java objects cleanly over REST/Kafka, why should enterprise systems prefer JSON/Avro/Protobuf over native **Java Serialization (`ObjectInputStream` / `Serializable`)**?',
    options: [
      { id: 'a', text: 'Java `ObjectInputStream` deserialization is brittle across class version edits (`serialVersionUID`), JVM-locked, slow, and a notorious **Critical Remote Code Execution (RCE)** gadget-chain vector on untrusted bytes.', rationale: 'Untrusted `ObjectInputStream` deserialization is an OWASP Top 10 RCE risk.' },
      { id: 'b', text: 'Java `Serializable` refuses to serialize `String` fields.', rationale: '`String` implements `Serializable`; security and schema coupling are the issues.' },
      { id: 'c', text: 'Protobuf and JSON cannot represent nested arrays.', rationale: 'Both handle nested structures cleanly cross-language.' },
      { id: 'd', text: 'Java 21 deleted `java.io.Serializable`.', rationale: 'Still exists for compatibility, though strongly discouraged for network protocols.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Insecure deserialization (gadget chains) + cross-language brittleness.',
    explanation: 'Never expose `ObjectInputStream` to external or cache/queue payloads; use typed Jackson JSON, Protobuf, or Avro schemas.',
    referenceDoc: 'Effective Java Item 85 — Prefer Alternatives to Java Serialization'
  },
  {
    id: 'qj4-05',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-4',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'In Java **Structured Concurrency** (JEP 453 / JDK 21 preview `StructuredTaskScope.ShutdownOnFailure`), what major bug with raw `ExecutorService` / `CompletableFuture` leaks does it eliminate?',
    options: [
      { id: 'a', text: 'If subtask #1 fails (`fetchUser()` throws), `ShutdownOnFailure` immediately cancels sibling subtask #2 (`fetchOrders()`), waits for clean unwind, and enforces lexical task lifetimes with zero orphaned runaway background threads.', rationale: 'Prevents orphan thread leaks and wasted downstream API calls after an early failure.' },
      { id: 'b', text: 'Automatically retries failed SQL statements across 3 clouds.', rationale: 'Governs lexical concurrent subtask lifetimes and cancellation.' },
      { id: 'c', text: 'Forces all subtasks to run sequentially on 1 thread.', rationale: 'Subtasks run concurrently (typically on Virtual Threads) with structured parent-child scoping.' },
      { id: 'd', text: 'Removes exception handling completely.', rationale: '`scope.throwIfFailed()` surfaces exact subtask errors cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing orphaned background threads when one parallel branch fails or times out.',
    explanation: 'Structured Concurrency binds parallel subtask lifecycles to a `try (var scope = new StructuredTaskScope.ShutdownOnFailure())` block so failures cancel siblings and never leak background threads.',
    referenceDoc: 'JEP 453 — Structured Concurrency in Java 21'
  },
  {
    id: 'qj4-06',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A developer creates a static cache `private static final Map<Key, byte[]> CACHE = new HashMap<>();` inside a Spring bean and forgets any eviction bound. What fails first in production?',
    options: [
      { id: 'a', text: 'Unbounded growth pins every cached array forever in Old Gen Heap until the service collapses with `OutOfMemoryError: Java heap space` / continuous Stop-The-World Full GCs.', rationale: 'Always bound in-memory caches via **Caffeine** (`maximumSize` + `expireAfterWrite`), never raw `HashMap` / `ConcurrentHashMap`!' },
      { id: 'b', text: 'The static map clears itself every 5 minutes automatically.', rationale: 'Standard Maps retain strong references indefinitely.' },
      { id: 'c', text: 'Spring disables `HashMap` inside `@Service` classes.', rationale: 'No restriction prevents this memory leak.' },
      { id: 'd', text: 'JVM swaps old map entries cleanly onto `/tmp` without slowdowns.', rationale: 'JVMs do not spill heaps to `/tmp`; GC overhead/OOM crashes the pod.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Never use an unbounded `ConcurrentHashMap` as a cache—use Caffeine (`maximumSize`, TTL).',
    explanation: 'Unbounded static Maps are the #1 classic JVM memory leak. Replace with **Caffeine** (`Caffeine.newBuilder().maximumSize(10_000).expireAfterWrite(...).build()`).',
    referenceDoc: 'Caffeine Cache & JVM Memory Leak Prevention'
  },
  {
    id: 'qj4-07',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the output behavior of `List.of("a", "b", "c").stream().peek(System.out::println);` (with NO terminal operation like `.toList()` or `.count()`)?',
    options: [
      { id: 'a', text: 'Prints **nothing** at all because `peek()` is an intermediate lazy operation that only executes when a terminal operation pulls elements.', rationale: 'Java Streams are completely lazy until a terminal operation triggers evaluation.' },
      { id: 'b', text: 'Prints `a`, `b`, `c` immediately on `peek()`.', rationale: 'Intermediate operations build a pipeline description without executing.' },
      { id: 'c', text: 'Throws `IllegalStateException`.', rationale: 'Constructing a stream without consuming it doesn’t throw—it simply stays unexecuted.' },
      { id: 'd', text: 'Runs asynchronously in the background.', rationale: 'Streams never launch async execution unless explicitly submitted.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Intermediate (lazy) vs Terminal (eager) Stream operations.',
    explanation: 'Remember both `peek()` laziness and the rule that `peek()` exists mainly for debugging—don’t rely on `peek()` for critical mutations since operations like `.count()` in Java 9+ can even skip `peek()` / `map()` when source size is known!',
    referenceDoc: 'JDK Stream API — Laziness & Count Elision'
  },
  {
    id: 'qj4-08',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Java `ThreadLocalRandom.current().nextInt(100)` vs sharing one `new Random()` instance across 32 threads, why does `ThreadLocalRandom` scale better?',
    options: [
      { id: 'a', text: '`java.util.Random` shares an internal `AtomicLong` seed causing CAS contention across threads, whereas `ThreadLocalRandom` maintains independent per-thread seeds contention-free.', rationale: 'Avoid shared `Random` (and note `SecureRandom` for cryptographic tokens/IDs, `ThreadLocalRandom` for jitter/benchmarks).' },
      { id: 'b', text: '`ThreadLocalRandom` generates cryptographically strong RSA keys.', rationale: 'For security/auth tokens, ALWAYS use `java.security.SecureRandom`—`ThreadLocalRandom` is fast PRNG for non-crypto uses like retry jitter.' },
      { id: 'c', text: '`Random` only works inside `main()`.', rationale: '`Random` is thread-safe, just contended under heavy concurrency.' },
      { id: 'd', text: '`ThreadLocalRandom` seeds from Redis.', rationale: 'Seeds locally per thread.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`ThreadLocalRandom` (non-crypto contention-free) vs `SecureRandom` (crypto secrets/tokens).',
    explanation: 'Use `ThreadLocalRandom` for fast concurrent backoff jitter/sampling, and `SecureRandom` whenever unpredictability matters (OTPs, API tokens, reset links).',
    referenceDoc: 'Effective Java Item 59 — ThreadLocalRandom vs Random vs SecureRandom'
  },
  {
    id: 'qj4-09',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Java 17+, why does `Collectors.toUnmodifiableList()` / `.toList()` behave differently on `null` elements compared to `Collectors.toList()`?',
    options: [
      { id: 'a', text: 'Stream `.toList()` (Java 16+) creates an unmodifiable list allowing `null` elements, whereas `Collectors.toUnmodifiableList()` throws `NullPointerException` on `null` elements (matching `List.of()`), and `Collectors.toList()` returns a mutable list.', rationale: 'Knowing subtle `null` and mutability differences prevents unexpected NPEs when refactoring `Collectors.toList()`.' },
      { id: 'b', text: 'Stream `.toList()` returns a mutable `LinkedList`.', rationale: 'Stream `.toList()` returns an unmodifiable list.' },
      { id: 'c', text: '`Collectors.toList()` rejects `null` items.', rationale: '`Collectors.toList()` builds an `ArrayList` which allows `null`.' },
      { id: 'd', text: 'All three return identical `ArrayList` instances.', rationale: 'They differ specifically in mutability and null handling.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Subtle difference between `.toList()`, `Collectors.toUnmodifiableList()`, and `Collectors.toList()`.',
    explanation: 'In legacy code containing nulls, replacing `.collect(Collectors.toUnmodifiableList())` throws NPE on nulls while Java 16+ `.toList()` tolerates nulls cleanly—and callers trying `.add()`/`Collections.sort()` on `.toList()` hit `UnsupportedOperationException`.',
    referenceDoc: 'JDK 16+ Stream.toList() Specification'
  },
  {
    id: 'qj4-10',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When implementing an LRU Cache cleanly in plain Java coding interviews without external libraries, which JDK collection makes `get(k)` and `put(k, v)` `O(1)` in ~12 lines?',
    options: [
      { id: 'a', text: 'Extend **`LinkedHashMap(capacity, 0.75f, true)`** (`accessOrder = true`) and override `removeEldestEntry(eldest) -> size() > maxCapacity`.', rationale: '`accessOrder = true` automatically promotes touched entries to the tail in `O(1)`, and `removeEldestEntry` evicts the LRU head!' },
      { id: 'b', text: 'Use `TreeMap` sorted by key alphabetically.', rationale: '`TreeMap` runs `O(log n)` and sorts by key, not recency.' },
      { id: 'c', text: 'Use `ArrayList` and scan linearly for the oldest timestamp.', rationale: 'Linear scans degrade to `O(n)` per operation.' },
      { id: 'd', text: 'Use `PriorityQueue` alone without a HashMap.', rationale: 'PriorityQueue lacks `O(1)` arbitrary key lookup/promotion.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Remember `LinkedHashMap`’s 3rd boolean constructor parameter (`accessOrder = true`)!',
    explanation: 'Understanding both the raw HashMap + Doubly Linked List implementation AND `LinkedHashMap(..., accessOrder=true)` demonstrates crisp 5-YOE DSA + JDK mastery.',
    referenceDoc: 'JDK LinkedHashMap — Access-Order LRU Caching'
  },
  {
    id: 'qj4-11',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is **Escape Analysis** / Scalar Replacement in HotSpot JIT (`C2`) compiler?',
    options: [
      { id: 'a', text: 'When JIT proves a newly allocated short-lived object (e.g., `Point` or wrapper) never escapes the method/thread, it decomposes fields into CPU registers/stack rather than allocating on Heap, cutting GC pressure.', rationale: 'Modern HotSpot JIT eliminates heap allocations automatically for non-escaping short-lived objects.' },
      { id: 'b', text: 'Checks SQL strings for SQL injection at compile time.', rationale: 'Escape analysis is a JVM runtime JIT optimization, not SQL escaping.' },
      { id: 'c', text: 'Encrypts HTML characters in JSP pages.', rationale: 'Unrelated to HTML escaping.' },
      { id: 'd', text: 'Prevents `finally` blocks from running on `System.exit`.', rationale: 'Unrelated to `finally` execution.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Why writing clean small value objects doesn’t always hit Heap GC in modern JVMs.',
    explanation: 'HotSpot JIT performs Escape Analysis and Scalar Replacement on non-escaping allocations (though keeping loops free of massive escaping collections still matters).',
    referenceDoc: 'JVM HotSpot JIT — Escape Analysis'
  },
  {
    id: 'qj4-12',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Java concurrency, what hazard does `BlockingQueue` (`ArrayBlockingQueue`) with a bounded capacity solve cleanly in Producer-Consumer pipelines?',
    options: [
      { id: 'a', text: 'Provides natural **Backpressure**: if consumers fall behind, `queue.put()` blocks producers safely instead of buffering millions of items in RAM until OOM.', rationale: 'Bounded queues enforce backpressure between fast producers and slower downstream consumers.' },
      { id: 'b', text: 'Automatically scales EC2 instances when full.', rationale: 'Applies in-process thread signaling via `Condition` locks.' },
      { id: 'c', text: 'Allows `null` poison pills inside `ArrayBlockingQueue`.', rationale: 'All `BlockingQueue` implementations forbid `null` elements—use a typed sentinel object instead.' },
      { id: 'd', text: 'Eliminates thread context switches permanently.', rationale: 'Suspends/wakes waiting threads cleanly via condition variables.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Producer-Consumer memory protection = bounded capacity backpressure.',
    explanation: 'Always bound internal worker queues (`ArrayBlockingQueue` or bounded `ThreadPoolExecutor`) so upstream backpressure slows producers before memory exhausts.',
    referenceDoc: 'Java Concurrency — Bounded Queues & Backpressure'
  },
  {
    id: 'qj4-13',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should `String.format(...)` inside hot high-QPS DEBUG logs (`log.debug(String.format("Payload: %s", heavyObj.toJson()))`) be replaced with SLF4J parameterized placeholders (`log.debug("Payload: {}", payload)`) or guarded suppliers?',
    options: [
      { id: 'a', text: 'With `String.format` / string concatenation, `heavyObj.toJson()` and string formatting execute eagerly EVEN when `DEBUG` logging is disabled in production; SLF4J placeholders (or fluent `log.atDebug().addArgument(...)`) skip formatting completely when disabled.', rationale: 'Avoid wasted serialization + allocation overhead on suppressed debug logs.' },
      { id: 'b', text: 'SLF4J deletes `INFO` logs if `String.format` appears.', rationale: 'Wasted CPU/allocation on disabled debug logs is the performance bug.' },
      { id: 'c', text: 'SLF4J `{}` automatically hides PII credit cards.', rationale: 'Parameterization defers `toString()`; PII redaction requires explicit masking converters or omitting sensitive fields.' },
      { id: 'd', text: '`String.format` throws `IOException`.', rationale: 'It throws formatting exceptions on mismatched specifiers, not IOException.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Lazy evaluation when `DEBUG` level is turned off.',
    explanation: 'Even with `{}` placeholders, remember method arguments like `heavyObj.toJson()` STILL evaluate eagerly before SLF4J checks `isDebugEnabled()`—so wrap expensive argument builders in `if (log.isDebugEnabled())` or SLF4J 2.0 fluent `log.atDebug().log(() -> ...)`!',
    referenceDoc: 'SLF4J 2.0 Fluent Logging & Lazy Evaluation'
  },
  {
    id: 'qj4-14',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Java 17+, what does **`Text Blocks`** (`""" ... """`) prevent automatically when embedding multi-line SQL queries or JSON templates?',
    options: [
      { id: 'a', text: 'Eliminates messy `\\n` + quote-escaping noise and strips incidental common leading indentation cleanly.', rationale: 'Text blocks preserve readable SQL/JSON formatting cleanly.' },
      { id: 'b', text: 'Prevents SQL injection automatically when concatenating user variables inside text blocks.', rationale: 'WARNING: Text blocks are still plain `String` literals! Never concatenate user input into SQL text blocks—always use JDBC/JPA bind parameters.' },
      { id: 'c', text: 'Compiles SQL syntax against PostgreSQL at `javac` compile time.', rationale: 'No SQL parser runs inside standard `javac`.' },
      { id: 'd', text: 'Forces UTF-16 encoding only.', rationale: 'Still standard Java `String`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Readability win only—still never interpolate untrusted inputs into SQL text blocks!',
    explanation: 'Text blocks eliminate escape clutter (`"` and `+ "\\n"`), while parameterized queries (`?` / `:param`) remain mandatory against SQL injection.',
    referenceDoc: 'JEP 378 — Java Text Blocks'
  },

  // j-d2: Spring Boot 3, Security & Data JPA (16 Qs)
  {
    id: 'qj4-15',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A Spring Boot batch controller accepts uploaded client settings and persists them via JPA. Testing reveals that calling `save()` inside `AuditListener` triggers a `ConcurrentModificationException` or missed dirty-check when modifying entities inside `@PreUpdate` callbacks.',
    prompt: 'What cleaner Spring Data / Hibernate lifecycle hook or pattern handles entity audit timestamps and domain events safely?',
    options: [
      { id: 'a', text: 'Use Spring Data **`AbstractAggregateRoot`** (`registerEvent(...)` published automatically after repository `save()`) + `@EnableJpaAuditing` (`@CreatedDate`/`@LastModifiedDate`) rather than running complex repository queries inside JPA `@PreUpdate`.', rationale: 'Running arbitrary EntityManager queries inside JPA `@PreUpdate`/`@PostLoad` listeners risks Hibernate session corruption; `AbstractAggregateRoot` + Spring Auditing stay clean.' },
      { id: 'b', text: 'Open a brand-new HikariDataSource manually inside `@PreUpdate`.', rationale: 'Causes nested lock deadlocks and connection leaks.' },
      { id: 'c', text: 'Disable dirty checking globally via `ReadOnly` mode.', rationale: 'Prevents persistence of legitimate edits.' },
      { id: 'd', text: 'Put `Thread.sleep(50)` inside every setter.', rationale: 'Pure delay without solving lifecycle hooks.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Safe Spring Data domain event publishing (`@DomainEvents` / `AbstractAggregateRoot`).',
    explanation: '`AbstractAggregateRoot` / `@DomainEvents` publishes domain events automatically on `repository.save()`, integrating seamlessly with `@TransactionalEventListener` and Outbox without side-effecting inside Hibernate callbacks.',
    referenceDoc: 'Spring Data JPA — Publishing Domain Events from Aggregate Roots'
  },
  {
    id: 'qj4-16',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens in Spring Boot 3 if you inject a **`JdbcTemplate`** and a **JPA `EntityManager`** inside the SAME `@Transactional` method—modifying a row via JPA `user.setEmail("new@x.com")` and immediately querying it via `jdbcTemplate.queryForObject(...)`?',
    options: [
      { id: 'a', text: '`jdbcTemplate` sees the **OLD email** unless Hibernate flushes pending SQL changes (`entityManager.flush()`) first, because Hibernate delays `UPDATE` flushing until commit/JPQL flush.', rationale: 'Hibernate buffers dirty-checked entity updates in L1 cache until flush; native `JdbcTemplate` bypasses Hibernate’s auto-flush trigger!' },
      { id: 'b', text: '`jdbcTemplate` shares Hibernate’s L1 Persistence Context automatically.', rationale: '`JdbcTemplate` executes raw JDBC over the shared transaction connection without touching Hibernate’s L1 entity cache.' },
      { id: 'c', text: 'Spring refuses to wire `JdbcTemplate` and JPA together.', rationale: '`JpaTransactionManager` binds the same `Connection` cleanly; only Hibernate’s flush timing differs.' },
      { id: 'd', text: '`JdbcTemplate` starts a `REQUIRES_NEW` transaction by default.', rationale: 'By default it participates in Spring’s active `ConnectionHolder` transaction.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Hibernate write-behind flushing when mixing JPA + `JdbcTemplate` in one transaction.',
    explanation: 'Mixing JPA writes with raw `JdbcTemplate` reads in the same transaction requires `entityManager.flush()` before `jdbcTemplate` executes so buffered JPA updates reach the DB connection first.',
    referenceDoc: 'Spring + Hibernate — Mixing JPA and JdbcTemplate Flush Behavior'
  },
  {
    id: 'qj4-17',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'An invoice search endpoint supports 6 optional filter fields (`status`, `minAmount`, `maxAmount`, `customerName`, `fromDate`, `toDate`). A developer creates 24 separate Spring Data derived query methods (`findByStatusAndMinAmount...`).',
    prompt: 'What clean Spring Data JPA feature replaces exploding derived method permutations cleanly?',
    options: [
      { id: 'a', text: '**Spring Data JPA `Specification<Invoice>`** (`JpaSpecificationExecutor`, or Querydsl) composing dynamic optional `Predicate` filters cleanly in reusable static methods.', rationale: '`Specification<T>` composes dynamic optional search predicates cleanly with zero method explosion and full pagination support.' },
      { id: 'b', text: 'Write string-concatenated native SQL `"SELECT * FROM invoices WHERE status = \'" + status + "\'"`.', rationale: 'String concatenation opens SQL injection holes!' },
      { id: 'c', text: 'Fetch all 500,000 invoices via `findAll()` and filter in Java `.stream()`.', rationale: 'Pulling entire tables into JVM heap causes OOMs.' },
      { id: 'd', text: 'Keep adding derived method names up to 64 combinations.', rationale: 'Unreadable and unmaintainable.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Composable type-safe dynamic JPA filters (`JpaSpecificationExecutor`).',
    explanation: '`JpaSpecificationExecutor<Invoice>` with small reusable `Specification` predicates (`hasStatus(s)`, `amountBetween(min, max)`) keeps dynamic filter endpoints safe from SQLi and easy to maintain.',
    referenceDoc: 'Spring Data JPA — Specifications for Dynamic Filtering'
  },
  {
    id: 'qj4-18',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should you NEVER implement Spring Security **`PasswordEncoder`** with plain `SHA-256` or `MD5` for stored user credentials?',
    options: [
      { id: 'a', text: 'Fast general-purpose digests (`SHA-256`/`MD5`) allow billions of GPU brute-force guesses per second; use slow adaptive salted key-derivation functions via **`BCryptPasswordEncoder`** or **`Argon2PasswordEncoder`** (or `DelegatingPasswordEncoder`).', rationale: 'Adaptive memory-hard / work-factored hashing (`Argon2id` / `bcrypt`) thwarts offline cracking if a DB dump leaks.' },
      { id: 'b', text: 'PostgreSQL cannot store 64-character hex strings.', rationale: 'Databases store SHA-256 strings easily; cracking resistance is the requirement.' },
      { id: 'c', text: '`BCryptPasswordEncoder` makes passwords decryptable back to plaintext.', rationale: 'Passwords must ALWAYS be one-way hashed (never encrypted reversibly!).' },
      { id: 'd', text: 'Spring Security 6 banned `DelegatingPasswordEncoder`.', rationale: '`DelegatingPasswordEncoder` is Spring Security’s recommended factory supporting smooth algorithm upgrades (`{bcrypt}`, `{argon2}`).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Work-factored / memory-hard hashing (`Argon2` / `BCrypt`) + `DelegatingPasswordEncoder`.',
    explanation: 'Use `PasswordEncoderFactories.createDelegatingPasswordEncoder()` (defaulting to bcrypt or configuring Argon2id) for adaptive brute-force resistance and future algorithm upgradability.',
    referenceDoc: 'Spring Security Reference — Password Storage & DelegatingPasswordEncoder'
  },
  {
    id: 'qj4-19',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Spring Boot 3 integration tests using `@Transactional` on the **test method**, what subtle false positive catches teams off guard when testing JPA lazy loading or `AFTER_COMMIT` listeners?',
    options: [
      { id: 'a', text: 'Spring Test rolls back the test’s transaction automatically at test end (`@Transactional` on test wraps the entire test in ONE transaction), masking **`LazyInitializationException` (`open-in-view=false`)** and preventing `AFTER_COMMIT` listeners from ever firing!', rationale: 'Full-stack `MockMvc` / REST integration tests should often omit `@Transactional` on the test method (cleaning tables between tests) so real transaction boundaries & commits actually execute.' },
      { id: 'b', text: '`@Transactional` on test methods deletes PostgreSQL Docker containers.', rationale: 'Testcontainers lifecycle is independent.' },
      { id: 'c', text: 'JUnit 5 skips assertions inside `@Transactional`.', rationale: 'Assertions run normally—the hidden extended Session masks commit-time bugs!' },
      { id: 'd', text: 'It forces HTTP 404 on every MockMvc call.', rationale: 'MockMvc calls succeed, hiding lazy serialization or commit-time constraint errors.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Test-method `@Transactional` extending the Hibernate Session across controller/serialization checks.',
    explanation: 'When testing full controller-to-DB flows (`TestRestTemplate` / `WebTestClient` or realistic transaction boundaries), avoid wrapping the test method itself in `@Transactional` so lazy leaks, deferred SQL constraints, and `AFTER_COMMIT` hooks actually execute.',
    referenceDoc: 'Vlad Mihalcea / Spring Testing — Why Avoid @Transactional on Full Integration Tests'
  },
  {
    id: 'qj4-20',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Spring Web, what happens if two `@RequestMapping` endpoints or two `@RestControllerAdvice` global exception handlers compete for the same exception (`DataIntegrityViolationException` vs generic `Exception`)?',
    options: [
      { id: 'a', text: 'Spring `ExceptionHandlerExceptionResolver` selects the **most specific** matching exception handler based on inheritance depth (and `@Order` across multiple advice beans).', rationale: 'Specific domain `@ExceptionHandler` methods win over generic `Exception.class` catch-alls.' },
      { id: 'b', text: 'Spring randomly invokes one handler per boot.', rationale: 'Resolution depth is deterministic.' },
      { id: 'c', text: 'Generic `Exception.class` always overrides specific handlers.', rationale: 'Narrowest exception distance wins.' },
      { id: 'd', text: 'Spring crashes at startup if `Exception.class` is handled.', rationale: 'Global fallback `Exception.class` handlers (mapping to sanitized 500 `ProblemDetail`) are standard best practice alongside specific 4xx handlers.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Specificity resolution in `@RestControllerAdvice`.',
    explanation: 'Order `@ExceptionHandler` specificity cleanly and use `@Order(Ordered.HIGHEST_PRECEDENCE)` if splitting domain-module `@RestControllerAdvice` beans.',
    referenceDoc: 'Spring MVC — @ExceptionHandler Specificity Rules'
  },
  {
    id: 'qj4-21',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should `@Scheduled(fixedRate = 5000)` jobs in a multi-replica Kubernetes Spring Boot deployment NEVER assume only ONE pod runs the scheduled method at `12:00:00`?',
    options: [
      { id: 'a', text: 'Every pod boots its own independent scheduler, so 5 pods run the job 5x simultaneously unless guarded by **ShedLock** (DB/Redis distributed lease) or a dedicated single-run Kubernetes `CronJob`.', rationale: 'Distributed scheduler locks (`ShedLock`) or Kubernetes `CronJob`s prevent duplicate emails, double billing, and lock contention.' },
      { id: 'b', text: 'Spring Boot elects a Kubernetes Raft leader automatically for `@Scheduled`.', rationale: 'Built-in `@Scheduled` is local per-JVM with zero cluster awareness.' },
      { id: 'c', text: '`fixedDelay` coordinates across pods automatically.', rationale: '`fixedDelay` only spaces executions inside that single JVM.' },
      { id: 'd', text: 'Kubernetes pauses `@Scheduled` threads on secondary pods.', rationale: 'Every active pod executes `@Scheduled` unconditionally.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Scaling horizontally from 1 VM to 5 K8s pods breaks naive `@Scheduled` cron jobs!',
    explanation: 'Protect horizontal `@Scheduled` tasks cleanly with **ShedLock** (backed by PostgreSQL or Redis) or extract batch jobs into Kubernetes `CronJob` workloads.',
    referenceDoc: 'Microservices Operations — ShedLock & Kubernetes CronJobs'
  },
  {
    id: 'qj4-22',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When implementing soft validation vs strict HTTP request sanitization in Spring Boot, what security benefit does registering Jackson `String` trimming/XSS policy or rejecting unknown enum strings explicitly offer over silently nullifying bad fields?',
    options: [
      { id: 'a', text: 'Fail-fast `400 Bad Request` `ProblemDetail` validation responses stop malformed enum values (`status="UNKNOWN_TYPO"`) cleanly at the API boundary instead of letting invalid nulls trickle into business logic.', rationale: 'Strict deserialization + `@NotNull` validation rejects malformed payloads predictably with clear field errors.' },
      { id: 'b', text: 'Makes JSON parsing 10x smaller on wire.', rationale: 'Strict rejection improves correctness and clear error contracts.' },
      { id: 'c', text: 'Converts HTTP 400 to 200 OK.', rationale: 'Malformed inputs belong in 400 Bad Request.' },
      { id: 'd', text: 'Replaces HTTPS TLS certificates.', rationale: 'Transport security stays separate.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Fail-fast API boundary validation with `@NotBlank`, `@NotNull`, and valid enums.',
    explanation: 'Validate request DTOs strictly at the controller boundary via Jakarta Validation (`@Valid`) and return helpful field-level `ProblemDetail` diagnostics.',
    referenceDoc: 'API Validation & Strict Error Contracts'
  },
  {
    id: 'qj4-23',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Hibernate, why is `FetchType.LAZY` on a `@OneToOne` **parent-side (non-owning)** association (`mappedBy = "order"`) surprisingly ignored, still firing an eager `SELECT` on every `Order` load?',
    options: [
      { id: 'a', text: 'Because the FK column lives on the *child* table (`invoice.order_id`), Hibernate cannot know whether the child is `null` or non-null when instantiating `Order` without querying the child table—fix by flipping FK ownership (`@MapsId`) or avoiding bidirectional `@OneToOne`.', rationale: 'Shared primary key `@MapsId` or unidirectional child-to-parent `@OneToOne(LAZY)` eliminates hidden parent-side eager queries!' },
      { id: 'b', text: 'Hibernate forbids `@OneToOne` altogether in Java 21.', rationale: '@OneToOne is supported; the missing FK visibility on the inverse `mappedBy` side triggers the eager check.' },
      { id: 'c', text: 'PostgreSQL strips `mappedBy` annotations.', rationale: 'Annotations are runtime Java reflection.' },
      { id: 'd', text: 'Adding `@Version` turns `@OneToOne` lazy.', rationale: 'Does not affect association presence queries.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Classic Hibernate inverse `@OneToOne` lazy-loading gotcha + `@MapsId` fix.',
    explanation: 'Inverse (`mappedBy`) `@OneToOne` associations cannot create a lazy proxy because Hibernate doesn’t know whether to put `null` or a proxy! Use unidirectional `@MapsId` or query the child directly.',
    referenceDoc: 'Vlad Mihalcea — Best Way to Map @OneToOne with @MapsId'
  },
  {
    id: 'qj4-24',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When mapping database `ENUM` values in JPA (`@Enumerated`), why should you ALWAYS avoid `@Enumerated(EnumType.ORDINAL)` in favor of **`@Enumerated(EnumType.STRING)`** (or PostgreSQL native enum / explicit code)?',
    options: [
      { id: 'a', text: '`EnumType.ORDINAL` stores raw numeric indices (`0, 1, 2`)—inserting or reordering any enum constant silently corrupts all historical database statuses!', rationale: 'Using `EnumType.STRING` keeps stored DB values readable (`"PENDING"`, `"PAID"`) and immune to Java enum reordering.' },
      { id: 'b', text: '`EnumType.ORDINAL` throws compilation errors after 5 constants.', rationale: 'Compiles fine; data corruption upon enum reordering is the hazard.' },
      { id: 'c', text: '`EnumType.STRING` disables SQL indexes.', rationale: 'Indexed VARCHAR/ENUM columns filter cleanly.' },
      { id: 'd', text: '`EnumType.ORDINAL` cannot store more than 10 rows.', rationale: 'Stores numeric indices cleanly—just dangerously fragile to refactoring.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'What happens if someone inserts a new enum constant at position 0 with `EnumType.ORDINAL`?',
    explanation: '`EnumType.ORDINAL` is JPA’s default (`0, 1, 2`), making enum refactoring catastrophic. Always explicitly annotate `@Enumerated(EnumType.STRING)` (and map unknown legacy values safely).',
    referenceDoc: 'Effective Java & JPA — EnumType.STRING over ORDINAL'
  },
  {
    id: 'qj4-25',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Spring Boot 3 REST controllers, what annotation validates `@PathVariable` (`@Min(1) Long id`) or `@RequestParam` (`@NotBlank String country`) method parameters directly on the controller?',
    options: [
      { id: 'a', text: 'Place **`@Validated`** at the class level on the `@RestController` (triggers `ConstraintViolationException` handled in `@RestControllerAdvice`), whereas `@Valid` validates nested `@RequestBody` DTOs (`MethodArgumentNotValidException`).', rationale: 'Class-level `@Validated` activates Spring method-parameter validation AOP across query/path parameters.' },
      { id: 'b', text: '`@EnableJpaAuditing`', rationale: 'Auditing manages timestamps, not HTTP path parameter constraints.' },
      { id: 'c', text: '`@Transactional`', rationale: 'Manages DB transactions.' },
      { id: 'd', text: '`@RequestBody` itself validates query strings automatically.', rationale: '`@RequestBody` parses HTTP message bodies, not `@PathVariable`/`@RequestParam`.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`@Valid` on `@RequestBody` vs `@Validated` on controller class for path/query params.',
    explanation: 'Remember to handle BOTH `MethodArgumentNotValidException` (DTO body errors) AND `ConstraintViolationException` (controller `@Validated` param errors) inside `@RestControllerAdvice` (or `HandlerMethodValidationException` in Spring 6.1+).',
    referenceDoc: 'Spring Framework 6.1+ — Method & Request Parameter Validation'
  },
  {
    id: 'qj4-26',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What problem does configuring Spring Boot **`spring.jackson.deserialization.fail-on-null-for-primitives=true`** prevent on REST endpoints accepting `boolean active` or `double price`?',
    options: [
      { id: 'a', text: 'Prevents Jackson from silently coercing explicit `"active": null` JSON values into primitive `false` or `0.0` instead of rejecting the invalid null payload.', rationale: 'Or better yet, use boxed types (`Boolean`, `BigDecimal`) with `@NotNull` on Request DTOs so missing/null values fail explicit validation cleanly.' },
      { id: 'b', text: 'Turns every `null` string into `"null"`.', rationale: 'Protects primitive numeric/boolean fields from silent zero coercion.' },
      { id: 'c', text: 'Forces JPA entities to drop foreign keys.', rationale: 'Applies purely to Jackson JSON parsing.' },
      { id: 'd', text: 'Enables UTF-8 emoji serialization.', rationale: 'Jackson supports UTF-8 natively.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Silent `null -> 0 / false` coercion trap on primitive Java DTO fields.',
    explanation: 'In Request DTOs, prefer boxed wrappers (`BigDecimal`, `Integer`, `Boolean`) annotated with `@NotNull` so missing fields aren’t silently defaulted to `0` or `false`!',
    referenceDoc: 'Spring Boot Jackson — Primitive Null Coercion Safety'
  },
  {
    id: 'qj4-27',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do you inject **all** environment-active CORS allowed origins safely from `application.yml` into Spring Security 6 without hardcoding `localhost:5173` inside Java source?',
    options: [
      { id: 'a', text: 'Bind `app.cors.allowed-origins` into a `@ConfigurationProperties` record and build a `CorsConfigurationSource` bean wired into `http.cors(Customizer.withDefaults())`.', rationale: 'Externalizing CORS origins into `CorsConfigurationSource` lets `dev` allow `localhost` while `prod` strictly locks to the production portal origin.' },
      { id: 'b', text: 'Add `@CrossOrigin(origins = "*")` globally on every controller.', rationale: 'Opening `*` globally in prod bypasses origin restrictions and breaks credentialed cookie flows.' },
      { id: 'c', text: 'Set `CORS=OFF` environment variable.', rationale: 'Browsers enforce Same-Origin Policy regardless of server env names.' },
      { id: 'd', text: 'Put allowed origins inside React `index.html`.', rationale: 'CORS headers (`Access-Control-Allow-Origin`) must be sent by the backend server.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Externalized `CorsConfigurationSource` bean + `http.cors(Customizer.withDefaults())`.',
    explanation: 'Spring Security applies a `CorsConfigurationSource` bean automatically before auth filters (critical so preflight `OPTIONS` requests aren’t blocked with `401 Unauthorized`!).',
    referenceDoc: 'Spring Security 6 — CORS Integration'
  },
  {
    id: 'qj4-28',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should an enterprise Spring Boot service avoid relying solely on Hibernate **`ddl-auto=update`** in staging or production databases?',
    options: [
      { id: 'a', text: '`ddl-auto=update` cannot rename columns cleanly, misses complex partial/concurrent indexes, ignores safe data backfills, and risks destructive drift; use **`ddl-auto=validate`** paired with deterministic **Flyway** or **Liquibase** migrations.', rationale: 'Versioned SQL migrations (Flyway/Liquibase) give auditable, repeatable, Expand-Contract rollouts while `ddl-auto=validate` catches entity drift at startup.' },
      { id: 'b', text: '`ddl-auto=update` deletes all database rows on every deploy.', rationale: 'That is `create-drop`; `update` specifically suffers from unpredictable incomplete schema inference.' },
      { id: 'c', text: 'Flyway requires replacing Spring Data JPA with raw sockets.', rationale: 'Flyway runs cleanly before Hibernate boots inside Spring Boot.' },
      { id: 'd', text: '`ddl-auto=validate` creates missing tables automatically.', rationale: '`validate` strictly verifies existing schema matches entities and fails fast on mismatch.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Production schema migrations: `Flyway`/`Liquibase` + `spring.jpa.hibernate.ddl-auto=validate`.',
    explanation: 'At 5 YOE, always pair versioned Flyway/Liquibase migrations with `spring.jpa.hibernate.ddl-auto=validate` in production environments.',
    referenceDoc: 'Spring Boot Reference — Database Migrations (Flyway / Liquibase)'
  },
  {
    id: 'qj4-29',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Spring Boot 3, why does using **UUIDv7** (time-ordered UUIDs) as PostgreSQL primary keys outperform random **UUIDv4** drastically at 50M+ rows?',
    options: [
      { id: 'a', text: 'Random UUIDv4 scatters B-Tree primary key inserts randomly across all index pages causing heavy page splits, cache misses, and WAL bloat; time-ordered UUIDv7 inserts monotonically at the index right edge like sequences while remaining globally unique across microservices.', rationale: 'Time-ordered UUIDv7 gives distributed client-generated uniqueness + sequential B-Tree cache locality.' },
      { id: 'b', text: 'UUIDv7 uses 4 bytes instead of 16 bytes.', rationale: 'Both are standard 128-bit (16-byte) UUIDs; temporal ordering drives B-Tree locality.' },
      { id: 'c', text: 'UUIDv4 cannot be indexed in PostgreSQL.', rationale: 'UUIDv4 indexes legally—it simply thrashes buffer cache and fragments B-Tree pages at high scale.' },
      { id: 'd', text: 'UUIDv7 hides creation order completely.', rationale: 'UUIDv7 encodes a leading millisecond timestamp specifically for monotonic locality (note: avoid exposing internal row counts; timestamp precision is benign for IDs unless strict privacy requires opaque external slugs).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Random B-Tree page fragmentation (UUIDv4) vs sequential B-Tree locality (UUIDv7).',
    explanation: 'UUIDv7 combines microservice-friendly distributed generation (enabling Hibernate JDBC batching!) with chronological index ordering that keeps PostgreSQL B-Tree hot pages in RAM.',
    referenceDoc: 'PostgreSQL & High-Performance Java Persistence — UUIDv4 vs UUIDv7'
  },
  {
    id: 'qj4-30',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What Spring Boot mechanism binds cross-cutting API concerns cleanly around controller methods vs lower-level HTTP filters (`OncePerRequestFilter`)?',
    options: [
      { id: 'a', text: 'Use **Servlet Filters (`OncePerRequestFilter`)** for raw HTTP headers, security, CORS, compression, and MDC correlation BEFORE `DispatcherServlet`; use **Spring `HandlerInterceptor`** or **AOP** when you need resolved Spring `@Controller` `HandlerMethod` metadata.', rationale: 'Filters wrap the entire HTTP pipeline including Spring Security; Interceptors run inside MVC right around controller invocation.' },
      { id: 'b', text: '`HandlerInterceptor` runs before Spring Security JWT authentication.', rationale: 'Spring Security is implemented as a Servlet Filter chain running *before* `DispatcherServlet` and MVC `HandlerInterceptor`s.' },
      { id: 'c', text: 'Servlet Filters can inject JPA repositories easily while MVC Interceptors cannot.', rationale: 'Both can be Spring-managed beans; lifecycle stage in the request pipeline is the key difference.' },
      { id: 'd', text: 'Both run inside PostgreSQL connection pools.', rationale: 'Both are JVM HTTP request lifecycle hooks.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Request pipeline order: Servlet Filter (Security/MDC) -> DispatcherServlet -> HandlerInterceptor -> Controller.',
    explanation: 'Understanding `Filter -> DispatcherServlet -> Interceptor -> ControllerAdvice` tells you instantly why security/MDC correlation belongs in a Servlet `OncePerRequestFilter` while endpoint-annotation checks fit Interceptors/AOP.',
    referenceDoc: 'Spring Web MVC — Filter vs HandlerInterceptor Order'
  },

  // j-d3: Microservices, REST & Event-Driven Kafka (12 Qs)
  {
    id: 'qj4-31',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Kafka, what is **Consumer Lag** (`current-offset` vs `log-end-offset`), and what two remedies fix steadily climbing lag during normal non-outage hours?',
    options: [
      { id: 'a', text: 'Consumer lag measures unprocessed messages sitting in a partition; fix by optimizing slow per-message downstream DB/HTTP I/O (batching/bulk DB writes) and scaling partition count + consumer instances up to partition count.', rationale: 'Note: scaling consumer pods beyond existing partition count does nothing until topic partitions are also increased (or slow I/O per record is batched).' },
      { id: 'b', text: 'Set `retention.ms=1000` so Kafka deletes lagged messages before processing.', rationale: 'Deletes unprocessed business data!' },
      { id: 'c', text: 'Add 50 extra pods to a 4-partition topic without increasing partitions.', rationale: '46 pods sit idle!' },
      { id: 'd', text: 'Disable producer `acks=all`.', rationale: 'Degrades durability without speeding slow consumer DB writes.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Why scaling pods > partitions doesn’t reduce lag, plus batching slow consumer writes.',
    explanation: 'Diagnose consumer lag by checking whether consumers are CPU/DB-bound per record (batch inserts/async I/O) or partition-starved (increase partitions & consumer concurrency proportionally).',
    referenceDoc: 'Confluent Operations — Monitoring & Resolving Kafka Consumer Lag'
  },
  {
    id: 'qj4-32',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How does **Idempotent Consumer Deduplication** handle the concurrency race where two consumer pods (during a rebalance) or duplicate topics receive the exact same `eventId = "evt-99"` within 2 milliseconds of each other?',
    options: [
      { id: 'a', text: 'Use an atomic **`UNIQUE` primary key constraint (`INSERT INTO processed_events(event_id) VALUES (:id) ON CONFLICT DO NOTHING`)** inside the same local transaction as business writes, executing business logic ONLY if affected rows == `1`.', rationale: 'Separating `SELECT exists` then `INSERT` leaves a TOCTOU race window; unique PK insert is 100% atomic!' },
      { id: 'b', text: 'Store seen IDs in an in-memory `HashSet` inside each Kubernetes pod.', rationale: 'Lost on pod restart and not shared across pods during rebalances.' },
      { id: 'c', text: 'Check `if (!repo.existsById(id))` without any DB unique constraint.', rationale: 'Wait—without a unique constraint + handling constraint/conflict, two concurrent threads both see `false`!' },
      { id: 'd', text: 'Ignore duplicates only on Mondays.', rationale: 'Rebalances and retries happen anytime.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Atomic DB `ON CONFLICT DO NOTHING` / PK constraint vs non-atomic `existsById` + `save` race.',
    explanation: 'Because Kafka guarantees at-least-once delivery across rebalances, an atomic unique-key insert (`ON CONFLICT DO NOTHING` returning 1 vs 0) inside the consumer’s ACID transaction makes processing strictly idempotent.',
    referenceDoc: 'Enterprise Messaging — Atomic Idempotent Consumer Pattern'
  },
  {
    id: 'qj4-33',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-4',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'What is the **Fan-Out / Pub-Sub** pattern in AWS (SNS -> multiple SQS queues) or Kafka (1 topic -> multiple `group.id`s), and why is separate queues per downstream service essential instead of sharing 1 SQS queue across Billing + Email + Analytics?',
    options: [
      { id: 'a', text: 'Sharing ONE SQS queue (or ONE Kafka `group.id`) across Billing, Email, and Analytics delivers each message to only ONE consumer—so Email steals events from Billing! Separate queues or distinct Kafka `group.id`s ensure every service receives every event independently.', rationale: 'Each bounded context gets its own SQS queue (or own Kafka `group.id`) so teams process, retry, and DLT independently.' },
      { id: 'b', text: 'Sharing 1 SQS queue delivers every message 3 times faster.', rationale: 'Competing consumers split a single queue—they do not fan out.' },
      { id: 'c', text: 'SNS deletes events when SQS fails.', rationale: 'SQS buffers retries independently per subscriber queue.' },
      { id: 'd', text: 'Kafka prohibits two consumer groups from reading the same topic.', rationale: 'Multiple independent `group.id`s reading one topic is Kafka’s native pub/sub superpower.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Competing Consumers (same queue / same `group.id`) vs Pub-Sub Fan-Out (dedicated queue / distinct `group.id`).',
    explanation: 'Use distinct Kafka consumer groups (`group.id = "billing-svc"`, `"email-svc"`) or SNS-to-SQS fan-out so services scale horizontally within their group while receiving independent copies across groups.',
    referenceDoc: 'Cloud Messaging — Competing Consumers vs Fan-Out Pub/Sub'
  },
  {
    id: 'qj4-34',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In distributed microservices, why should a service avoid directly querying another service’s private PostgreSQL database tables (`SELECT * FROM billing_db.invoices`) across schemas?',
    options: [
      { id: 'a', text: 'Breaks encapsulation and **Database-per-Service** autonomy: Billing cannot refactor columns, split tables, or change engines without silently crashing external readers; communicate strictly via versioned APIs or published events.', rationale: 'Shared database integration creates brittle hidden coupling and locks deploys across teams.' },
      { id: 'b', text: 'JDBC cannot open two connections in Java.', rationale: 'Multi-datasource apps exist; team autonomy and schema encapsulation are the architectural reason.' },
      { id: 'c', text: 'PostgreSQL returns XML when queried cross-schema.', rationale: 'SQL works technically—that’s why undisciplined teams slip into this anti-pattern.' },
      { id: 'd', text: 'Foreign keys automatically merge across AWS regions.', rationale: 'Cross-DB foreign keys aren’t supported.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Database-per-Service ownership & avoiding integration database coupling.',
    explanation: 'Keep each microservice’s database private behind its API and domain event contracts so internal storage refactoring never breaks external teams.',
    referenceDoc: 'Building Microservices — Database-per-Service & Bounded Contexts'
  },
  {
    id: 'qj4-35',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do you handle a microservice endpoint that needs data from 3 other domains (`Order` + `Customer Name` + `Product Title`) cleanly without slow cascading sync calls on every read?',
    options: [
      { id: 'a', text: 'Use **CQRS / Materialized Local Read Projection**: Order Service subscribes asynchronously to `CustomerUpdated` / `ProductUpdated` Kafka events to maintain a lightweight read-only projection (`order_read_view`) locally.', rationale: 'Async event-carried projections keep Order reads fast (`1 local query`), available even if Customer Service restarts briefly, and decoupled.' },
      { id: 'b', text: 'Execute 3 sequential synchronous REST calls inside a loop for every row of a 50-item page (150 HTTP calls/request!).', rationale: 'Creates an extreme HTTP N+1 latency storm.' },
      { id: 'c', text: 'Join directly across 3 microservices’ private PostgreSQL instances via FDW.', rationale: 'Couples internal private schemas tightly.' },
      { id: 'd', text: 'Ask the React browser to merge all 4 databases via SQL.', rationale: 'Unsafe and chatty.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Avoid synchronous N+1 HTTP fan-out via local event-updated read projections (CQRS).',
    explanation: 'Maintaining denormalized local read projections updated asynchronously via domain events eliminates synchronous cross-service join latency and boosts availability.',
    referenceDoc: 'Microservices Patterns — CQRS & Local Read Projections'
  },
  {
    id: 'qj4-36',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When a React client calls a BFF / API Gateway, what is the advantage of **Server-Sent Events (SSE)** (`SseEmitter` / `Flux<ServerSentEvent>`) over polling every 2 seconds or full WebSockets for one-way live job status / stock ticker feeds?',
    options: [
      { id: 'a', text: 'SSE streams server-to-client updates over standard HTTP with automatic browser reconnection (`EventSource`), Last-Event-ID replay, and simpler load-balancer/firewall support than bidirectional WebSockets—without wasted empty polling.', rationale: 'Use SSE for server -> client notifications/AI/progress streams, WebSockets only when true bidirectional low-latency chat/collab is needed.' },
      { id: 'b', text: 'SSE carries full-duplex binary video uploads.', rationale: 'SSE is unidirectional text/UTF-8 (server -> client); bidirectional needs WebSockets/WebRTC.' },
      { id: 'c', text: 'WebSockets are prohibited over HTTPS.', rationale: '`wss://` works over HTTPS; SSE is simply much leaner when updates flow strictly server-to-client.' },
      { id: 'd', text: 'SSE stores state inside CSS variables.', rationale: 'Standard HTTP streaming protocol.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Choosing cleanly between Short Polling, SSE (server->client), and WebSockets (duplex).',
    explanation: 'Pick SSE whenever updates flow one-way from Spring Boot to React (`text/event-stream`), getting automatic reconnects and clean HTTP/2 multiplexing without WebSocket proxy headaches.',
    referenceDoc: 'MDN & Spring Web — Server-Sent Events vs WebSockets'
  },
  {
    id: 'qj4-37',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In REST design, why does `GET` NEVER mutate server state (must be **Safe** and **Idempotent**), even if convenient for quick email unsubscribe or approval links?',
    options: [
      { id: 'a', text: 'Browsers, link prefetchers, email security scanners (Outlook SafeLinks), and CDNs automatically crawl/pre-fetch `GET` URLs—accidentally triggering state changes or unsubscribes before the user even clicks!', rationale: 'Email anti-phishing scanners routinely pre-follow `GET` links; mutations belong on `POST`/`PATCH`/`DELETE` or explicit two-step confirmation.' },
      { id: 'b', text: 'HTTP specification limits `GET` URLs to 10 characters.', rationale: 'Typical URLs handle ~2KB+; link prefetchers & scanners mutating state is the hazard.' },
      { id: 'c', text: 'PostgreSQL forbids `INSERT` when called from a `@GetMapping`.', rationale: 'SQL works technically—HTTP semantics and email scanners break it!' },
      { id: 'd', text: '`GET` ignores TLS encryption.', rationale: 'HTTPS encrypts all HTTP verbs.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Browser link prefetchers & corporate email scanners auto-visiting `GET` links.',
    explanation: 'Always keep `GET` strictly read-only/safe; one-click email confirmation URLs should open a React/HTML confirmation page whose button submits a `POST` mutation.',
    referenceDoc: 'RFC 9110 — HTTP Safe & Idempotent Methods'
  },
  {
    id: 'qj4-38',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When calling an external GraphQL or gRPC service vs public REST JSON API inside a Deloitte platform, when does **gRPC (Protocol Buffers + HTTP/2)** shine over REST JSON?',
    options: [
      { id: 'a', text: 'High-throughput internal **service-to-service** communication needing compact binary serialization, strict `.proto` contracts, bidirectional streaming, and multiplexed HTTP/2 latency efficiency.', rationale: 'Browser clients usually consume REST/GraphQL via BFF/Envoy, while high-RPS internal microservice hops benefit greatly from gRPC.' },
      { id: 'b', text: 'Public third-party browser webhooks that must inspect JSON easily with plain `curl`.', rationale: 'Public external webhooks and simple browser integrations strongly favor human-readable REST JSON.' },
      { id: 'c', text: 'Static CSS/image delivery.', rationale: 'Static assets belong on CDN over plain HTTP.' },
      { id: 'd', text: 'Replacing PostgreSQL indexes.', rationale: 'gRPC is an RPC transport.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Internal polyglot low-latency binary RPC vs public browser-friendly JSON APIs.',
    explanation: 'REST/OpenAPI excels at public and frontend-facing BFF APIs; gRPC shines for internal low-latency microservice meshes (just remember gRPC HTTP/2 persistent connections need L7 load balancing rather than naive L4 TCP round-robin!).',
    referenceDoc: 'System Design — REST vs GraphQL vs gRPC Tradeoffs'
  },
  {
    id: 'qj4-39',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A microservice implements Resilience4j **RateLimiter** locally inside each of 8 Spring Boot pods (`limitForPeriod: 100 req/min`). Why does an abusive client still achieve **800 req/min** overall?',
    options: [
      { id: 'a', text: 'In-memory per-pod Resilience4j counters are isolated per JVM—8 pods allow `8 × 100` bursts unless backed by a distributed **Redis Lua / API Gateway** rate limiter.', rationale: 'Global per-tenant or per-IP rate limiting across horizontally scaled pods requires shared state in Redis or the edge API Gateway.' },
      { id: 'b', text: 'Resilience4j counts responses instead of requests.', rationale: 'Local JVM isolation across 8 replicas causes the 8x leakage.' },
      { id: 'c', text: 'HTTP load balancers double all rate limits automatically.', rationale: 'Load balancers spread traffic across pods evenly.' },
      { id: 'd', text: 'RateLimiter only tracks `DELETE` requests.', rationale: 'Protects whichever methods are annotated.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Local JVM state vs distributed shared counter across pods.',
    explanation: 'Use in-process Resilience4j `RateLimiter` to protect a specific local worker or outbound partner rate, and Redis Lua / Gateway limits for global incoming user/tenant API quotas.',
    referenceDoc: 'Distributed Rate Limiting — Local vs Global Redis State'
  },
  {
    id: 'qj4-40',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What is the **Claim-Check Pattern** when publishing a 25MB PDF tax document workflow event across Kafka?',
    options: [
      { id: 'a', text: 'Upload the encrypted 25MB PDF directly to **S3 / Blob Storage**, and publish only a small Kafka event containing the `s3://bucket/key` URI + SHA-256 checksum for downstream workers to fetch.', rationale: 'Keeps Kafka brokers lean and fast while handling arbitrarily large attachments safely.' },
      { id: 'b', text: 'Raise Kafka `message.max.bytes` to 100MB and stream binary PDFs straight through brokers.', rationale: 'Giant payloads degrade Kafka page-cache performance, memory, and consumer lag severely.' },
      { id: 'c', text: 'Split the 25MB PDF into 25,000 unordered Kafka messages with null keys.', rationale: 'Reassembling unkeyed chunks across partitions is brittle and pointless.' },
      { id: 'd', text: 'Email the 25MB PDF to each microservice.', rationale: 'Completely non-scalable.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Large payloads in S3/Blob + lightweight pointer event in Kafka.',
    explanation: 'The Claim-Check Pattern pairs object storage (S3/Azure Blob with encryption + TTL lifecycle) with lightweight Kafka metadata events referencing the blob URI.',
    referenceDoc: 'Enterprise Integration Patterns — Claim Check'
  },
  {
    id: 'qj4-41',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Kafka, what configuration ensures a **Compacted** or **Standard** consumer reading financial events never processes *uncommitted aborted* Kafka transactions when upstream producers use `IsolationLevel` / transactional writes?',
    options: [
      { id: 'a', text: 'Set consumer `isolation.level=read_committed` (instead of default `read_uncommitted`) so aborted transactional Kafka messages are skipped cleanly.', rationale: 'With Kafka transactions, `read_committed` blocks reading uncommitted or rolled-back producer messages.' },
      { id: 'b', text: 'Set `acks=0` on consumers.', rationale: '`acks` is a producer setting.' },
      { id: 'c', text: 'Use `auto.offset.reset=none`.', rationale: 'Throws an exception on missing offsets rather than filtering transactional markers.' },
      { id: 'd', text: 'Disable consumer group IDs.', rationale: 'Group IDs manage partition offsets, not transactional marker filtering.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Kafka consumer transactional isolation setting.',
    explanation: 'When producers execute Kafka `executeInTransaction` / `transactional.id` workflows, consumers MUST configure `isolation.level=read_committed` so aborted messages are filtered out.',
    referenceDoc: 'Apache Kafka Docs — Exactly-Once & Consumer isolation.level'
  },
  {
    id: 'qj4-42',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should REST API error responses for `POST /api/login` ALWAYS return generic `"Invalid email or password"` (`401 Unauthorized`) rather than distinguishing `"Email not found"` vs `"Wrong password"`?',
    options: [
      { id: 'a', text: 'Prevents **Account Enumeration** attacks (and keep response timing consistent) so attackers cannot probe which corporate emails hold active accounts.', rationale: 'Generic uniform auth failures protect customer privacy against automated credential-stuffing reconnaissance.' },
      { id: 'b', text: 'Saves 12 bytes of JSON bandwidth.', rationale: 'Anti-enumeration security is the reason.' },
      { id: 'c', text: 'Spring Security forbids HTTP 400 on login endpoints.', rationale: 'Generic `401 Unauthorized` prevents user existence leakage.' },
      { id: 'd', text: 'Browsers crash on detailed login errors.', rationale: 'Only attackers benefit from overly helpful login error splits.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'OWASP Authentication — Preventing Account Enumeration.',
    explanation: 'Combine generic authentication failure messages across login and password-reset endpoints with per-IP/account rate limiting and constant-time dummy hashing when emails don’t exist.',
    referenceDoc: 'OWASP Authentication Cheat Sheet — Error Messages & Timing'
  },

  // j-d4: React 18/19, TypeScript & Frontend Architecture (11 Qs)
  {
    id: 'qj4-43',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens in React if you write a custom hook `if (isAdmin) { const [secret, setSecret] = useState(""); }` conditionally inside an `if` block?',
    options: [
      { id: 'a', text: 'Violates the **Rules of Hooks**: React tracks hooks strictly by call order across renders; conditional hooks shift index slots on re-render and crash with `"Rendered more/fewer hooks than during the previous render"`.', rationale: 'Always call hooks unconditionally at the top level of components/custom hooks, and put conditions *inside* the hook logic (`useEffect` guard or `enabled: isAdmin` in TanStack Query).' },
      { id: 'b', text: 'TypeScript automatically skips the hook cleanly.', rationale: 'Breaks React’s internal linked-list hook cursor at runtime.' },
      { id: 'c', text: 'State resets politely to `undefined` without warnings.', rationale: 'React immediately throws a fatal invariant error.' },
      { id: 'd', text: 'Improves performance by skipping unused `useState` slots.', rationale: 'Never call hooks conditionally—use conditional `enabled` options or conditionally render a child component!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Why do Hooks rely strictly on unconditional top-level call ordering?',
    explanation: 'React stores hook states in a positional linked list on the Fiber node. Conditional hook calls desynchronize state slots cleanly flagged by `eslint-plugin-react-hooks`.',
    referenceDoc: 'React Docs — Rules of Hooks'
  },
  {
    id: 'qj4-44',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In TanStack Query, what is the difference between **`staleTime`** and **`gcTime`** (formerly `cacheTime`)?',
    options: [
      { id: 'a', text: '`staleTime` controls how long cached data is considered *fresh* (avoiding background network refetches on mount/focus); `gcTime` controls how long *inactive* (unmounted) query cache stays in memory before garbage collection.', rationale: 'Setting `staleTime: 60_000` cuts redundant API calls on tab switches while keeping quick cache hydration from `gcTime`.' },
      { id: 'b', text: '`gcTime` forces synchronous server refetches every millisecond.', rationale: '`gcTime` starts ticking only AFTER all active observers unmount.' },
      { id: 'c', text: '`staleTime` clears browser `localStorage`.', rationale: 'Both govern in-memory QueryClient cache behavior.' },
      { id: 'd', text: 'They are identical aliases.', rationale: 'Freshness vs inactive eviction retention are distinct lifecycle knobs.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Freshness window (`staleTime`) vs inactive cache retention (`gcTime`).',
    explanation: 'Remember TanStack Query defaults `staleTime: 0` (immediate background stale-while-revalidate on mount/focus) and `gcTime: 5 minutes`. Tune `staleTime` higher for reference tables like countries/roles!',
    referenceDoc: 'TanStack Query — Important Defaults (staleTime vs gcTime)'
  },
  {
    id: 'qj4-45',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A developer creates a `Portal` (`createPortal(modalJsx, document.body)`) for a React modal inside a `<div onClick={trackCardClick}>`. When the user clicks inside the modal in `document.body`, does `trackCardClick` still fire?',
    options: [
      { id: 'a', text: '**Yes!** React event bubbling follows the **React Virtual Component Tree** (not the physical DOM hierarchy), so portal clicks still bubble up through `<div onClick={trackCardClick}>` unless `e.stopPropagation()` is called.', rationale: 'Classic senior React trivia/bug: Portals decouple DOM positioning (`z-index`/`overflow: hidden`) while keeping React synthetic event bubbling and Context intact.' },
      { id: 'b', text: 'No—Portals detach React event bubbling and Context completely.', rationale: 'Both React Context and synthetic event bubbling traverse the React tree through portals.' },
      { id: 'c', text: 'Portals cause full browser page navigation.', rationale: 'They merely mount DOM nodes into an alternate container element like `document.body`.' },
      { id: 'd', text: 'Clicks inside portals convert into `onSubmit`.', rationale: 'Click events stay click events.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'React Tree (Context + Event Bubbling) vs physical DOM (`createPortal` target).',
    explanation: 'Because React events bubble along the React fiber tree rather than physical DOM parents, add `e.stopPropagation()` cleanly inside portal modal overlays when wrapped by clickable parent cards.',
    referenceDoc: 'React Docs — createPortal & Event Bubbling Caveats'
  },
  {
    id: 'qj4-46',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the main advantage of **`useLayoutEffect`** vs **`useEffect`**, and why should `useLayoutEffect` be reserved sparingly?',
    options: [
      { id: 'a', text: '`useLayoutEffect` fires **synchronously after DOM mutations BEFORE the browser paints**, preventing visible flicker when measuring tooltip/popover bounding rects—whereas overusing it blocks visual paint and hurts responsiveness.', rationale: 'Measure layout geometry in `useLayoutEffect`; run data fetches, timers, and analytics in normal asynchronous `useEffect`.' },
      { id: 'b', text: '`useLayoutEffect` runs inside Web Workers off the main thread.', rationale: 'It runs synchronously on the main UI thread before browser paint.' },
      { id: 'c', text: '`useEffect` cannot modify DOM focus.', rationale: 'Non-measurement effects work great in `useEffect` without delaying paint.' },
      { id: 'd', text: '`useLayoutEffect` runs before React computes JSX.', rationale: 'It runs *after* React updates the DOM, right *before* screen repaint.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Before-paint synchronous DOM measurement (tooltip positioning) vs post-paint async effects.',
    explanation: 'Use `useLayoutEffect` solely when reading DOM layout (`getBoundingClientRect()`) to adjust UI before the user sees a 1-frame flicker—and watch SSR warnings if rendered on Node without `typeof window` guards.',
    referenceDoc: 'React Docs — useLayoutEffect vs useEffect'
  },
  {
    id: 'qj4-47',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a reusable React `<DataTable<T>>` component in **TypeScript**, how do you type column accessors so `accessorKey: "emial"` (a typo) fails compilation immediately?',
    options: [
      { id: 'a', text: 'Parameterize `<T extends Record<string, unknown>>` with `accessorKey: keyof T` (and render helpers `(row: T) => ReactNode`) so column keys are strictly type-checked against row data `T`.', rationale: 'Generic `keyof T` constraints eliminate column-name typo bugs across dozens of enterprise tables.' },
      { id: 'b', text: 'Type `columns: Array<{ field: string; render: (r: any) => any }>`.', rationale: 'Accepts arbitrary broken field strings without compiler errors.' },
      { id: 'c', text: 'Disable `strict` mode in `tsconfig.json`.', rationale: 'Strict TypeScript catches real production bugs early.' },
      { id: 'd', text: 'Use `JSON.parse(row)` inside JSX.', rationale: '`row` is already a typed JS object.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'TypeScript Generics + `keyof T` in reusable UI design systems.',
    explanation: 'Generic components (`function DataTable<T>({ rows, columns }: DataTableProps<T>)`) using `keyof T` bring IDE autocomplete and refactor safety across enterprise UIs.',
    referenceDoc: 'TypeScript + React — Generic Components & keyof Constraints'
  },
  {
    id: 'qj4-48',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an enterprise React + Spring Boot application, how does **`useSyncExternalStore`** (used internally by Redux v8+ & Zustand) protect components from **"Tearing"** during React 18 Concurrent transitions?',
    options: [
      { id: 'a', text: 'Ensures external mutable stores read a consistent snapshot throughout an interrupted concurrent render pass—triggering a synchronous restart if the external store mutated mid-render.', rationale: 'Without `useSyncExternalStore`, concurrent pausing could show two sibling components reading old and new versions of the same external store ("UI tearing").' },
      { id: 'b', text: 'Persists React state automatically into Redis.', rationale: 'Synchronizes browser JS external stores safely with React Fiber concurrency.' },
      { id: 'c', text: 'Prevents CSS Grid layout wrap.', rationale: 'Tearing refers to inconsistent visual state reads across concurrent render passes.' },
      { id: 'd', text: 'Replaces `fetch()` completely.', rationale: 'Handles external synchronous store subscriptions (`navigator.onLine`, `matchMedia`, stores).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing UI tearing when subscribing to non-React mutable stores (`matchMedia`, `navigator.onLine`, Redux).',
    explanation: 'Whenever building a custom hook reading external mutable browser APIs (`window.matchMedia`, `localStorage` event sync, WebSocket store) in React 18+, `useSyncExternalStore` guarantees tear-free consistency.',
    referenceDoc: 'React 18 Docs — useSyncExternalStore'
  },
  {
    id: 'qj4-49',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What security gap occurs when a Spring Boot + React team sets `Content-Security-Policy` (CSP) on the web shell, YET includes `script-src \'self\' \'unsafe-inline\' \'unsafe-eval\'`?',
    options: [
      { id: 'a', text: '`unsafe-inline` and `unsafe-eval` neutralize CSP’s core XSS protection by allowing injected `<script>` tags and `eval()` strings to execute freely; use strict nonces/hashes without `unsafe-inline`.', rationale: 'Strict CSP forbids inline `<script>` injection and `eval()`, stopping injected XSS scripts even if a sanitization slip happens.' },
      { id: 'b', text: '`unsafe-inline` slows down Vite CSS loading.', rationale: 'Security protection against injected script execution is the flaw.' },
      { id: 'c', text: 'Chrome deletes cookies when CSP is strict.', rationale: 'Strict CSP hardens scripts safely without deleting valid cookies.' },
      { id: 'd', text: '`unsafe-eval` is required by React 19 production builds.', rationale: 'Production Vite/React bundles never need `eval()` or `unsafe-inline`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Hardening Content Security Policy (CSP) beyond permissive `unsafe-inline`.',
    explanation: 'Pair React’s JSX auto-escaping with a strict `Content-Security-Policy` (`default-src \'self\'; script-src \'self\'`, nonce-based scripts if needed, `object-src \'none\'`) as defense-in-depth against XSS.',
    referenceDoc: 'OWASP Content Security Policy Cheat Sheet'
  },
  {
    id: 'qj4-50',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When testing an asynchronous React search component in Vitest + React Testing Library (`userEvent.type(input, "deloitte")` triggers an async `fetch`), why do assertions fail intermittently if using `screen.getByText("Deloitte Match")` instead of `await screen.findByText("Deloitte Match")`?',
    options: [
      { id: 'a', text: '`getBy*` asserts synchronously on the current DOM frame and fails immediately before async API promises resolve; `findBy*` polls cleanly (combining `getBy` + `waitFor`) until the element appears or times out.', rationale: 'Always await `findBy*` (or `waitFor`) after async interactions rather than `setTimeout` hacks.' },
      { id: 'b', text: '`getByText` ignores uppercase letters.', rationale: '`getByText` is case-sensitive unless regex `/i` is passed, though async timing is why `findBy*` is needed.' },
      { id: 'c', text: '`findByText` runs inside a real Chrome browser.', rationale: 'Both run in JSDOM/browser test runner; `findBy` returns a Promise awaiting async DOM settlement.' },
      { id: 'd', text: '`userEvent.type` deletes DOM elements.', rationale: 'It realistically simulates async keyboard events cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Sync `getBy*` vs non-throwing `queryBy*` (checking absence) vs async `findBy*`.',
    explanation: 'RTL’s query triad: `getBy*` (sync must exist), `queryBy*` (assert non-existence `expect(...).not.toBeInTheDocument()`), `findBy*` (async await appearance). And prefer `userEvent.setup()` over raw `fireEvent`.',
    referenceDoc: 'Testing Library Docs — Async Utilities (findBy & waitFor)'
  },
  {
    id: 'qj4-51',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do React **Compound Components** (`<Tabs><Tabs.List><Tabs.Trigger .../></Tabs.List><Tabs.Panel .../></Tabs>`) backed by shared internal Context improve enterprise component libraries?',
    options: [
      { id: 'a', text: 'Avoid prop-drilling 20 boolean flags (`showHeaderIcon`, `tabHeaderClass`, `extraContent`) through one rigid mega-component—consumers compose layout flexibly while internal Context coordinates active tab state & keyboard ARIA navigation automatically.', rationale: 'Compound components give clean declarative APIs without brittle configuration-prop explosion.' },
      { id: 'b', text: 'Force every tab panel to fetch separate databases.', rationale: 'Compound components organize UI composition & shared state.' },
      { id: 'c', text: 'Eliminate JSX completely.', rationale: 'Specifically leverages declarative JSX composition.' },
      { id: 'd', text: 'Make all internal DOM styles global CSS.', rationale: 'Styling stays cleanly encapsulated.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Flexible composition over mega-prop-config bloat.',
    explanation: 'Compound Components (like Radix/HeadlessUI `<Select>`, `<Tabs>`, `<Dialog>`) scale cleanly across consulting design systems by letting teams arrange sub-parts freely while centralizing state & accessibility.',
    referenceDoc: 'Patterns.dev — React Compound Component Pattern'
  },
  {
    id: 'qj4-52',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A React Vite bundle ships `850 KB` minified JS because a developer wrote `import _ from "lodash";` and `import * as Icons from "lucide-react";` only to use `_.debounce` and two icons. Why did **Tree Shaking** fail here?',
    options: [
      { id: 'a', text: 'Default CommonJS namespace imports (`import _ from "lodash"`) and wildcard barrel re-exports prevent Rollup/Vite from pruning unused utilities; use named ES module imports (`import { debounce } from "lodash-es"` or tiny custom utilities) verified via `rollup-plugin-visualizer`.', rationale: 'ES Module named imports allow static dead-code tree shaking; CommonJS `lodash` default objects bundle the whole library.' },
      { id: 'b', text: 'Vite 8 disables tree shaking on TypeScript files.', rationale: 'Vite tree-shakes ESM TypeScript cleanly unless blocked by CJS default/wildcard imports.' },
      { id: 'c', text: 'Browsers decompress `lodash` into `node_modules`.', rationale: 'Bundlers strip unused ESM exports at build time.' },
      { id: 'd', text: 'Gzip automatically skips tree-shaken files.', rationale: 'Unshaken code wastes both bundle download AND JS parse/compile CPU on every load.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'CommonJS `lodash` vs ESM `lodash-es` + bundle visualizer audits.',
    explanation: 'Watch bundle bloat by auditing `dist/` chunk sizes (`vite.config.ts` `manualChunks` + bundle visualizer), replacing CJS monolithic imports (`moment`, `lodash`) with ESM tree-shakeable alternatives (`date-fns`/`Intl`, `lodash-es`).',
    referenceDoc: 'Vite & Rollup — ES Module Tree Shaking'
  },
  {
    id: 'qj4-53',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What happens in a React `<form>` when you press `Enter` inside an `<input>` alongside a `<button onClick={handleCancel}>Cancel</button>` placed *before* `<button type="submit">Save</button>`?',
    options: [
      { id: 'a', text: 'Because a plain `<button>` inside `<form>` defaults to `type="submit"`, pressing Enter triggers the first submit button (`Cancel`!) and reloads the page unless non-submit buttons explicitly set **`type="button"`** and `onSubmit` calls `e.preventDefault()`.', rationale: 'Missing `type="button"` on secondary buttons inside HTML `<form>` tags is one of the most common subtle React form bugs.' },
      { id: 'b', text: 'React automatically sets `type="button"` on all `<button>` tags.', rationale: 'HTML specs default `<button>` to `type="submit"` inside forms—React follows standard DOM.' },
      { id: 'c', text: 'Pressing Enter skips `onSubmit` in React 19.', rationale: 'Native `<form onSubmit>` fires when submitting inputs via Enter.' },
      { id: 'd', text: '`e.preventDefault()` deletes form values.', rationale: '`e.preventDefault()` stops full browser POST reload so SPA JS handles submission.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'HTML `<button>` inside `<form>` defaults to `type="submit"`!',
    explanation: 'Always wrap forms in `<form onSubmit={...}>` (for Enter key accessibility), call `e.preventDefault()`, and mark every non-submitting button explicitly with `type="button"`.',
    referenceDoc: 'HTML & React Forms — Button Type Defaults'
  },

  // j-d5: SQL, Indexing, Redis Caching & Performance (7 Qs)
  {
    id: 'qj4-54',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In PostgreSQL **`UPSERT`** syntax, how do you insert or atomically increment a daily tenant usage counter (`api_calls`) cleanly under heavy concurrent requests without race conditions?',
    options: [
      { id: 'a', text: '`INSERT INTO tenant_usage (tenant_id, day, api_calls) VALUES (:t, :d, 1) ON CONFLICT (tenant_id, day) DO UPDATE SET api_calls = tenant_usage.api_calls + 1;`', rationale: 'Single atomic `ON CONFLICT ... DO UPDATE` statement increments safely without Java-side check-then-act lost updates.' },
      { id: 'b', text: 'Run `SELECT` in Java, `count++`, then `SAVE` inside `READ COMMITTED`.', rationale: 'Two concurrent threads both read `count=10` and write `11`, losing increments!' },
      { id: 'c', text: 'Catch `NullPointerException` on insert.', rationale: 'SQL constraint collisions throw `DataIntegrityViolationException`, not NPE.' },
      { id: 'd', text: 'Use `TRUNCATE TABLE` before each increment.', rationale: 'Wipes all tenant usage history!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Atomic SQL `ON CONFLICT DO UPDATE` upsert.',
    explanation: 'Atomic `INSERT ... ON CONFLICT (pk) DO UPDATE SET ... = table.col + EXCLUDED.delta` eliminates read-modify-write lost updates cleanly in one DB round-trip.',
    referenceDoc: 'PostgreSQL Docs — INSERT ... ON CONFLICT (UPSERT)'
  },
  {
    id: 'qj4-55',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What subtle SQL null bug breaks `SELECT * FROM customers WHERE id NOT IN (SELECT customer_id FROM blocked_accounts)` if even ONE row in `blocked_accounts` has `customer_id IS NULL`?',
    options: [
      { id: 'a', text: 'Because `x NOT IN (1, 2, NULL)` evaluates to SQL three-valued logic `UNKNOWN` (`false`), the entire query returns **ZERO rows**! Use **`NOT EXISTS`** (or filter `WHERE customer_id IS NOT NULL`).', rationale: 'SQL `NOT IN` with a `NULL` inside the subquery silently returns 0 rows—one of the deadliest production SQL bugs.' },
      { id: 'b', text: 'Throws `NullPointerException` in PostgreSQL.', rationale: 'SQL uses `UNKNOWN` three-valued logic cleanly without throwing, returning empty results silently.' },
      { id: 'c', text: 'Ignores `NULL` inside `NOT IN` automatically.', rationale: '`IN` ignores null mismatches differently from `NOT IN`, where `x <> NULL` stays `UNKNOWN`!' },
      { id: 'd', text: 'Returns all customers duplicated twice.', rationale: 'Returns empty result set (0 rows).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Classic SQL Three-Valued Logic trap: `NOT IN` vs `NOT EXISTS` with `NULL`s.',
    explanation: 'Always prefer `WHERE NOT EXISTS (SELECT 1 FROM blocked_accounts b WHERE b.customer_id = c.id)` (or `LEFT JOIN ... WHERE b.id IS NULL`) over `NOT IN` subqueries.',
    referenceDoc: 'SQL Antipatterns — NOT IN vs NOT EXISTS NULL Trap'
  },
  {
    id: 'qj4-56',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When does PostgreSQL convert an `OR` or `IN (...)` filter cleanly using indexes vs falling back to a `Seq Scan`, and what helps `WHERE tenant_id = ? OR org_id = ?`?',
    options: [
      { id: 'a', text: 'If `OR` spans separate indexed columns, PostgreSQL may execute a **BitmapOr** index scan—or fail to combine poorly when selectivity is low; rewriting independent `OR` branches as **`UNION ALL`** (or `UNION` if overlapping) often unlocks clean individual Index Scans.', rationale: 'Know both Bitmap Index Scan combining AND `UNION ALL` rewriting for stubborn `OR` bottlenecks in `EXPLAIN ANALYZE`.' },
      { id: 'b', text: '`OR` clauses never use indexes in any SQL database.', rationale: 'BitmapOr and `UNION ALL` handle indexed `OR` branches cleanly.' },
      { id: 'c', text: 'Replace `OR` with `LIKE "%foo%"`.', rationale: 'Leading wildcard `LIKE \'%foo%\'` defeats standard B-Tree indexes (needs GIN `pg_trgm`!).' },
      { id: 'd', text: 'Disable `autovacuum`.', rationale: 'Disabling autovacuum destroys index/table health.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Index behavior across `OR`, leading-wildcard `LIKE \'%term%\'`, and `pg_trgm`.',
    explanation: 'Verify with `EXPLAIN (ANALYZE, BUFFERS)`: split stubborn cross-column `OR` conditions via `UNION ALL` when needed, and use GIN `pg_trgm` indexes for `%substring%` searches.',
    referenceDoc: 'PostgreSQL Query Tuning — BitmapOr, UNION ALL & pg_trgm'
  },
  {
    id: 'qj4-57',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Redis, which data structures solve: (1) real-time Top-100 customer leaderboard by score (`O(log N)`), and (2) sliding-window unique active user counts / sets cleanly?',
    options: [
      { id: 'a', text: '**Sorted Set (`ZSET`)** (`ZADD` / `ZREVRANGE`) for ranked leaderboards and sliding-window timestamp pruning (`ZREMRANGEBYSCORE`); **HyperLogLog (`PFADD`/`PFCOUNT`)** or `SET` for huge unique counts.', rationale: 'Redis ZSETs power ranked leaderboards and precise sliding windows in `O(log N)`, while HyperLogLog counts millions of uniques in 12KB!' },
      { id: 'b', text: 'Store a giant JSON string via `SET leaderboard "[...]"` and re-sort in Java.', rationale: 'Causes read-modify-write race conditions and massive network churn.' },
      { id: 'c', text: 'Plain `LIST` (`LPUSH`) scanned linearly on every read.', rationale: 'Scanning/sorting lists is `O(N log N)` per request.' },
      { id: 'd', text: 'Pub/Sub channels alone (which persist zero history).', rationale: 'Redis Pub/Sub is fire-and-forget with zero persistence.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Choosing the right Redis data structure (`ZSET`, `HASH`, `HLL`, `STREAM`).',
    explanation: 'Redis shines when picking purpose-built atomic structures: `ZSET` for score rankings / sliding windows, `HASH` for compact field updates, `HyperLogLog` for 12KB approximate distinct counts.',
    referenceDoc: 'Redis Data Structures — ZSETs & HyperLogLog'
  },
  {
    id: 'qj4-58',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is a **Partial Index** in PostgreSQL (`CREATE INDEX idx_pending_jobs ON jobs(created_at) WHERE status = \'PENDING\';`)?',
    options: [
      { id: 'a', text: 'An index indexing ONLY rows matching the `WHERE` predicate—shrinking index size by 95%+ when querying tiny active queues inside a 50M-row historical table.', rationale: 'Keeping 49.9M `COMPLETED` rows out of the pending-jobs index makes worker polling blazing fast and RAM-resident.' },
      { id: 'b', text: 'An index that randomly drops half the matching rows.', rationale: 'It deterministically indexes 100% of rows matching its `WHERE` condition.' },
      { id: 'c', text: 'An index spanning half of a VARCHAR column string.', rationale: 'Prefix substring indexes differ from predicate-filtered Partial Indexes.' },
      { id: 'd', text: 'A broken index waiting for `REINDEX`.', rationale: 'Partial indexes are an intentional high-value PostgreSQL optimization.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Indexing the tiny `PENDING` slice out of a massive historical archive table.',
    explanation: 'Remember: the query’s `WHERE` clause must imply the partial index predicate (`WHERE status = \'PENDING\'`) so PostgreSQL’s planner selects the tiny partial index cleanly.',
    referenceDoc: 'PostgreSQL Docs — Partial Indexes'
  },
  {
    id: 'qj4-59',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Compare **Pessimistic Redis Distributed Locks (Redlock / Redisson `RLock` with lease TTL)** vs **PostgreSQL Row/Optimistic Locking** for protecting inventory or bank balances already stored in PostgreSQL.',
    options: [
      { id: 'a', text: 'Prefer **PostgreSQL `@Version` / atomic conditional `UPDATE` / `FOR UPDATE`** whenever the source of truth is PostgreSQL itself; a Redis lock alone suffers from GC-pause lease expiry races ("split-brain double entry") unless paired with monotonic fencing tokens at the DB.', rationale: 'Martin Kleppmann’s classic warning: Redis lease locks are advisory efficiency hints—database constraints/versions must guarantee final correctness!' },
      { id: 'b', text: 'Redis distributed locks are immune to GC pauses and network partitions.', rationale: 'A 12-second JVM STW pause can expire a 10s Redis lease while the paused thread still proceeds to write PostgreSQL!' },
      { id: 'c', text: 'PostgreSQL cannot enforce atomic updates without Redis.', rationale: 'Relational databases provide native ACID row locks and atomic conditional updates.' },
      { id: 'd', text: 'Redis locks persist across `FLUSHALL`.', rationale: '`FLUSHALL` clears all keys.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Advisory Redis locks + GC pause lease-expiry races vs authoritative DB fencing/versioning.',
    explanation: 'Use Redis locks (`SET key token NX EX 10`) to reduce duplicate background job work (efficiency), but always back correctness invariants (money, stock) with DB atomic constraints / `@Version` / fencing tokens.',
    referenceDoc: 'Martin Kleppmann — How to Do Distributed Locking (Fencing Tokens)'
  },
  {
    id: 'qj4-60',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When storing **UTF-8 / Unicode timestamps and amounts** in modern PostgreSQL schemas, what two column types represent exact money and UTC timestamps best?',
    options: [
      { id: 'a', text: '`NUMERIC(19, 4)` (or integer minor units `BIGINT`) for money, and **`TIMESTAMPTZ`** (`TIMESTAMP WITH TIME ZONE`—stored internally in UTC) for instants.', rationale: '`TIMESTAMP WITHOUT TIME ZONE` loses timezone offset provenance; `TIMESTAMPTZ` stores clean UTC instants while converting client display offsets reliably.' },
      { id: 'b', text: '`DOUBLE PRECISION` for money and `VARCHAR(20)` strings for timestamps.', rationale: 'Floating-point money loses pennies and string dates break range indexes/sorting.' },
      { id: 'c', text: '`INT4` for millisecond epochs.', rationale: 'Signed 32-bit `INT4` overflows UNIX seconds in 2038 and cannot hold millisecond epochs at all!' },
      { id: 'd', text: '`TEXT` for amounts.', rationale: 'Prevents `SUM()`, range filters, and decimal math cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'PostgreSQL `NUMERIC` + `TIMESTAMPTZ` ("Don’t use `TIMESTAMP` without time zone" rule).',
    explanation: 'PostgreSQL’s `TIMESTAMPTZ` stores pure UTC timestamps (no extra storage cost over `TIMESTAMP`), and `NUMERIC(19,4)` / `BIGINT` minor cents preserves financial precision.',
    referenceDoc: 'PostgreSQL Wiki — Don’t Do This (timestamp vs timestamptz, float money)'
  }
];
