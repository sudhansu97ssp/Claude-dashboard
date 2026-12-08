import type { ExamQuestion } from '../types/certification';

export const QUESTIONS_J3: ExamQuestion[] = [
  // j-d1: Core Java 17/21 & Concurrency (14 Qs)
  {
    id: 'qj3-01',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'During a Deloitte live coding round, you must find the first non-repeating character in a 10M-character log stream while preserving original encounter order.',
    prompt: 'Which standard JDK `Map` / collector pairing solves this cleanly in `O(n)` single pass?',
    options: [
      { id: 'a', text: 'Accumulate character frequencies into a **`LinkedHashMap<Integer, Long>`** via `Collectors.groupingBy(..., LinkedHashMap::new, Collectors.counting())`, then select the first entry with count `1L`.', rationale: '`LinkedHashMap` preserves insertion order while providing `O(1)` amortized updates.' },
      { id: 'b', text: 'Sort the characters into a `TreeMap` and pick index 0.', rationale: '`TreeMap` sorts alphabetically and destroys original encounter order.' },
      { id: 'c', text: 'Store elements in a `HashSet` and iterate twice nested.', rationale: 'Nested loops run in `O(n^2)` and `HashSet` does not preserve order or counts.' },
      { id: 'd', text: 'Use `WeakHashMap` so frequencies garbage-collect mid-loop.', rationale: '`WeakHashMap` drops entries non-deterministically on GC.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Constant-time frequency counting + insertion-order preservation.',
    explanation: '`LinkedHashMap` preserves insertion order in `O(1)` per insert, making single-pass frequency ordered scans trivial in `O(n)` time.',
    referenceDoc: 'Java Collections — LinkedHashMap Ordering Guarantees'
  },
  {
    id: 'qj3-02',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A developer writes `List<String> tags = Arrays.asList("java", "react"); tags.add("kafka");`. What happens at runtime vs `List.of("java", "react")`?',
    options: [
      { id: 'a', text: 'Both throw `UnsupportedOperationException` on `.add()`, though `Arrays.asList` allows `.set(0, "spring")` and `null` elements whereas `List.of` is strictly unmodifiable and forbids `null`.', rationale: '`Arrays.asList` wraps a fixed-size mutable array; `List.of` returns a true immutable collection disallowing nulls.' },
      { id: 'b', text: '`Arrays.asList` returns a resizable `ArrayList`.', rationale: 'It returns a fixed-size inner wrapper class `Arrays$ArrayList` whose size cannot change.' },
      { id: 'c', text: '`List.of` allows `.set(0, "spring")`.', rationale: '`List.of` rejects all mutations.' },
      { id: 'd', text: 'Both silently ignore `.add("kafka")`.', rationale: 'Both throw `UnsupportedOperationException`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Contrast fixed-size backed view (`Arrays.asList`) vs immutable factory (`List.of`).',
    explanation: '`Arrays.asList()` forbids `add`/`remove` (backed by fixed array) yet allows `set()` and nulls; `List.of()` forbids `set()`, `add()`, `remove()`, and nulls.',
    referenceDoc: 'JDK Collection Factories — List.of vs Arrays.asList'
  },
  {
    id: 'qj3-03',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why is `ReentrantReadWriteLock` (or `StampedLock` optimistic reads) preferred over `synchronized` for an in-memory currency exchange-rate table read 50,000 times/sec and updated once every 60 seconds?',
    options: [
      { id: 'a', text: 'Multiple reader threads execute concurrently without blocking each other when no writer holds the write lock, cutting read contention dramatically.', rationale: 'Exclusive `synchronized` monitors serialize even pure readers one at a time.' },
      { id: 'b', text: '`ReentrantReadWriteLock` skips JVM memory barriers completely.', rationale: 'It preserves strict happens-before visibility across write -> read handoffs.' },
      { id: 'c', text: '`synchronized` crashes when more than 8 threads contend.', rationale: '`synchronized` queues threads safely—it simply limits read parallelism.' },
      { id: 'd', text: '`ReentrantReadWriteLock` persists entries directly to Redis.', rationale: 'It is an in-process JVM synchronization primitive.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Shared read access vs exclusive write locking.',
    explanation: '`ReadWriteLock` / `StampedLock` (or swapping an immutable `volatile Map` snapshot atomically on refresh!) lets thousands of reads run concurrently lock-free/shared without waiting behind each other.',
    referenceDoc: 'Java Concurrency — ReadWriteLock vs Atomic Immutable Reference'
  },
  {
    id: 'qj3-04',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What happens to integer comparison `Integer a = 128; Integer b = 128; System.out.println(a == b);` vs `Integer c = 100; Integer d = 100; System.out.println(c == d);`?',
    options: [
      { id: 'a', text: '`a == b` prints `false` (distinct objects outside cache) while `c == d` prints `true` due to `IntegerCache` (-128 to 127); always use `.equals()` for boxed wrapper objects.', rationale: 'JVM caches boxed `Integer` instances only for `-128..127` by default.' },
      { id: 'b', text: 'Both print `true` in Java 17+.', rationale: 'Reference identity `==` still compares heap pointers above `127`.' },
      { id: 'c', text: 'Both print `false` because `Integer` overrides `==`.', rationale: 'Java does not support operator overloading; `IntegerCache` returns cached references for `-128..127`.' },
      { id: 'd', text: 'Throws `ClassCastException`.', rationale: 'Both types match cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'IntegerCache (-128..127) reference identity trap.',
    explanation: 'Using `==` on boxed `Integer`/`Long` works accidentally on small numbers (-128..127) and fails silently in production on real IDs >= 128. Always compare wrappers via `Objects.equals()` or unboxed primitives.',
    referenceDoc: 'JDK Integer.valueOf Cache Semantics'
  },
  {
    id: 'qj3-05',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should thread loops in a long-running Java worker check `Thread.currentThread().isInterrupted()` and NEVER swallow `InterruptedException` silently (`catch (InterruptedException e) {}`)?',
    options: [
      { id: 'a', text: 'Catching `InterruptedException` clears the thread’s interrupt flag; either restore it via `Thread.currentThread().interrupt()` or exit cleanly so Kubernetes graceful shutdown stops the worker promptly.', rationale: 'Swallowing interruption breaks cooperative cancellation and hangs pod shutdown until SIGKILL.' },
      { id: 'b', text: 'Ignoring `InterruptedException` doubles JVM heap allocation.', rationale: 'It stalls graceful thread termination, not heap allocation.' },
      { id: 'c', text: 'JVM immediately exits with code 0 when caught.', rationale: 'Swallowing it prevents clean worker exit.' },
      { id: 'd', text: 'Compilers inject `System.exit(1)` inside empty catch blocks.', rationale: 'Empty catch blocks do nothing, hiding cancellation signals.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Cooperative cancellation & preserving the interrupted status flag.',
    explanation: 'Restoring `Thread.currentThread().interrupt()` inside catch blocks (or propagating) lets higher-level loop logic notice cancellation and terminate cleanly on SIGTERM.',
    referenceDoc: 'Java Concurrency in Practice — Cancellation & Interruption'
  },
  {
    id: 'qj3-06',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Under heavy contention across 64 threads updating a global request counter, why does `LongAdder` outperform `AtomicLong` substantially?',
    options: [
      { id: 'a', text: '`LongAdder` stripes updates across an array of per-cell counters to avoid single-cache-line CAS contention, summing cells lazily only when `.sum()` is read.', rationale: '`AtomicLong` forces all 64 cores to contend on one single memory cache line via CAS retries.' },
      { id: 'b', text: '`LongAdder` disables thread synchronization completely and drops increments.', rationale: '`LongAdder` preserves exact thread-safe accumulation across cell stripes.' },
      { id: 'c', text: '`LongAdder` persists counts automatically in PostgreSQL.', rationale: 'Both are pure in-memory JDK `java.util.concurrent.atomic` counters.' },
      { id: 'd', text: '`AtomicLong` uses `synchronized` keyword internally.', rationale: '`AtomicLong` uses hardware CAS (`compareAndSet`), which degrades under extreme multi-core contention.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Single-word CAS contention vs striped cell accumulation.',
    explanation: 'For high-frequency write / occasional read counters (like metrics/Micrometer), `LongAdder` eliminates CPU cache-line ping-ponging across threads.',
    referenceDoc: 'JDK LongAdder vs AtomicLong Javadoc'
  },
  {
    id: 'qj3-07',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the purpose of **`Deque<T>` (`ArrayDeque`)** replacing legacy **`java.util.Stack`** in Java coding interviews (monotonic stacks, BFS/DFS, balanced parens)?',
    options: [
      { id: 'a', text: '`ArrayDeque` avoids `Stack`/`Vector` legacy method-level synchronization overhead and supports clean `O(1)` amortized stack (`push`/`pop`) and queue (`offer`/`poll`) operations.', rationale: '`java.util.Stack` extends synchronized `Vector`, penalizing single-thread DSA/service algorithms needlessly.' },
      { id: 'b', text: '`ArrayDeque` allocates each node on disk.', rationale: 'It uses a fast contiguous resizable circular array in heap.' },
      { id: 'c', text: '`Stack` throws errors above 100 items.', rationale: '`Stack` grows dynamically, just slowly due to legacy locks and `Vector` heritage.' },
      { id: 'd', text: '`ArrayDeque` permits `null` elements natively.', rationale: '`ArrayDeque` actually forbids `null` (using null as empty sentinel in `poll()`), whereas `LinkedList` permits null.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Modern unsynchronized stack/queue in Java Collections.',
    explanation: '`ArrayDeque` is faster and cleaner than both `Stack` (synchronized `Vector`) and `LinkedList` (node allocations) for LIFO stacks and FIFO BFS queues.',
    referenceDoc: 'JDK ArrayDeque Docs'
  },
  {
    id: 'qj3-08',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Java 21, how do **`ScopedValue`** (preview in 21, standardizing over `ThreadLocal`) improve safety with thousands of Virtual Threads?',
    options: [
      { id: 'a', text: '`ScopedValue` binds immutable context strictly to the lexical `runWhere` execution scope—auto-reclaimed on exit with zero leak risk and cheap inheritance across structured sub-tasks.', rationale: 'Unlike mutable unbounded `ThreadLocal` variables that require manual `.remove()` and duplicate maps across tasks, `ScopedValue` is lexically scoped and immutable.' },
      { id: 'b', text: '`ScopedValue` shares mutable values across all HTTP requests permanently.', rationale: 'It is immutable and strictly bounded to the scope block.' },
      { id: 'c', text: '`ScopedValue` disables Virtual Thread unmounting.', rationale: 'Virtual Threads work seamlessly with `ScopedValue`.' },
      { id: 'd', text: '`ScopedValue` replaces PostgreSQL schemas.', rationale: 'It handles in-process execution context propagation.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Lexically scoped immutable replacement for `ThreadLocal` in Loom.',
    explanation: '`ScopedValue` solves the two headaches of `ThreadLocal`: forgotten cleanup leaks and expensive per-thread map copies when spawning virtual/structured tasks.',
    referenceDoc: 'JEP 446 / JEP 487 — Scoped Values'
  },
  {
    id: 'qj3-09',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should `Exception` subclasses representing common expected business rejections (e.g., `CouponExpiredException` in a 10k RPM API) either avoid filling stack traces (`override fillInStackTrace()`) or return typed domain `Result` sealed types instead of throwing deeply?',
    options: [
      { id: 'a', text: 'Capturing deep JVM stack traces (`fillInStackTrace()`) on high-frequency expected validation paths consumes heavy CPU overhead compared to sealed `Result` values or stackless exceptions.', rationale: 'Exceptions should model truly exceptional faults or disable stack walking on expected high-QPS control-flow branches.' },
      { id: 'b', text: 'JVM refuses more than 100 exceptions per minute.', rationale: 'The issue is `fillInStackTrace()` CPU cost, not a hard exception count limit.' },
      { id: 'c', text: 'Java 21 deprecated `try/catch` blocks.', rationale: '`try/catch` remains core Java syntax.' },
      { id: 'd', text: 'Sealed interfaces allocate zero RAM for any fields.', rationale: 'Sealed result objects still hold fields—they simply skip expensive stack-walking.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Performance cost of `Throwable.fillInStackTrace()` in hot paths.',
    explanation: 'Using exceptions purely for frequent expected business control flow degrades CPU throughput because `Throwable` captures full call-stack snapshots unless avoided via sealed `Result` types or lightweight stackless domain signals.',
    referenceDoc: 'Effective Java Item 69 — Use Exceptions Only for Exceptional Conditions'
  },
  {
    id: 'qj3-10',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Look at `List<Employee> list = ...; list.stream().sorted(Comparator.comparing(Employee::salary)).findFirst();`. When you only need the single minimum employee from 1M rows in memory, what `O(n)` alternative avoids `O(n log n)` full sorting?',
    options: [
      { id: 'a', text: '`list.stream().min(Comparator.comparing(Employee::salary))` (or `Collections.min(...)`), which scans once in `O(n)` with zero sorting buffer allocation.', rationale: '`.sorted().findFirst()` sorts all 1M elements (`O(n log n)`); `.min()` tracks the minimum in a single linear pass.' },
      { id: 'b', text: '`parallelStream().sorted().toList().get(0)`', rationale: 'Still runs `O(n log n)` parallel sort and allocates a 1M-element list.' },
      { id: 'c', text: 'Copy into a `TreeSet` first.', rationale: 'Inserting 1M items into a Red-Black Tree still costs `O(n log n)` plus tree node RAM.' },
      { id: 'd', text: 'Call `.distinct()` before `.sorted()`.', rationale: 'Adds a HashSet deduplication pass on top of sorting.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`O(n)` `.min()` vs `O(n log n)` `.sorted().findFirst()`.',
    explanation: 'Spot unnecessary `.sorted().findFirst()` in code reviews—replacing with `.min(comparator)` / `.max(comparator)` drops time complexity from `O(n log n)` to `O(n)` and eliminates sort array allocation.',
    referenceDoc: 'JDK Stream Optimization — min/max vs sorted().findFirst()'
  },
  {
    id: 'qj3-11',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens if `CompletableFuture.supplyAsync(...)` throws an uncaught exception and the caller only checks `.thenApply(...)` WITHOUT `.exceptionally()` / `.handle()` and never calls `.join()` or `.get()`?',
    options: [
      { id: 'a', text: 'The exception stays trapped inside the `CompletableFuture` pipeline and is silently lost from logs unless consumed by `.whenComplete()`, `.exceptionally()`, or `.join()`.', rationale: 'Fire-and-forget `CompletableFuture` tasks silently swallow exceptions unless a terminal error handler logs them.' },
      { id: 'b', text: 'The JVM immediately halts and dumps core.', rationale: 'The worker thread catches and stores the Throwable inside the future result.' },
      { id: 'c', text: 'Spring Boot `@RestControllerAdvice` intercepts detached background futures automatically.', rationale: 'Detached fire-and-forget futures outside controller return types never reach `@RestControllerAdvice`.' },
      { id: 'd', text: 'The future retries infinitely.', rationale: '`CompletableFuture` executes once without built-in retries.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Fire-and-forget future exception visibility.',
    explanation: 'Always attach `.whenComplete((res, ex) -> { if (ex != null) log.error(...); })` or return the future cleanly to a caller invoking `.join()` so failures never vanish silently.',
    referenceDoc: 'Java Asynchronous Error Handling — CompletableFuture Pitfalls'
  },
  {
    id: 'qj3-12',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Java NIO / Jackson / HTTP streaming, what is the memory advantage of streaming a 500MB CSV upload with `BufferedReader` / `StreamingResponseBody` over `Files.readAllBytes()` or `String body`?',
    options: [
      { id: 'a', text: 'Processes chunks incrementally in tiny fixed `O(1)` buffers (e.g., 8KB–64KB), preventing 500MB+ contiguous byte arrays from triggering Heap/G1 humongous allocations and OOMs under concurrent uploads.', rationale: 'Streaming bounds peak per-request RAM regardless of payload size.' },
      { id: 'b', text: '`Files.readAllBytes()` stores data outside JVM memory inside GPU VRAM.', rationale: '`readAllBytes()` allocates one giant `byte[]` inside the Java heap!' },
      { id: 'c', text: 'Streams skip TCP checksums.', rationale: 'Streaming uses standard OS TCP sockets cleanly.' },
      { id: 'd', text: '`BufferedReader` disables disk writes.', rationale: 'Readers/streams operate incrementally over I/O.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Constant memory `O(1)` streaming vs buffering full multi-hundred-MB payloads in heap.',
    explanation: 'In G1GC, objects >= 50% of a G1 region become **humongous allocations** directly in Old Gen; streaming large files incrementally avoids both OOM crashes and humongous fragmentation.',
    referenceDoc: 'JVM G1GC Tuning — Humongous Allocations & Streaming I/O'
  },
  {
    id: 'qj3-13',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What subtle bug exists in `Comparator.comparingInt(o -> o.score)` when implementing custom `TreeSet` sorting across two objects `a` and `b` whose `score` values are EQUAL (`a.score == b.score`), yet `a.id != b.id`?',
    options: [
      { id: 'a', text: '`TreeSet` uses `compareTo`/`Comparator == 0` for set equality—so `b` is treated as a DUPLICATE and silently rejected from the `TreeSet`! Chain `.thenComparing(Obj::id)` as a deterministic tie-breaker.', rationale: 'Comparator consistency with `equals` is critical in `TreeSet`/`TreeMap`!' },
      { id: 'b', text: '`TreeSet` sorts `b` before `a` randomly.', rationale: 'Equal keys cause `TreeSet.add(b)` to return `false` and ignore `b`.' },
      { id: 'c', text: '`comparingInt` throws `ArithmeticException` on ties.', rationale: 'Zero return simply signals equivalence to the tree.' },
      { id: 'd', text: '`TreeSet` falls back to `hashCode()`.', rationale: '`TreeSet` ignores `hashCode()` and relies strictly on Comparator comparison.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`TreeSet` deduplicates elements whenever Comparator returns `0`!',
    explanation: 'In `TreeSet` or `TreeMap`, if two distinct items compare to `0`, the second item is dropped (in TreeSet) or overwrites (in TreeMap). Always chain `.thenComparing(Entity::id)` on entity comparators.',
    referenceDoc: 'Effective Java Item 14 — Compare with Comparator Consistency'
  },
  {
    id: 'qj3-14',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Java 17+, why does `String::isBlank` catch `"\\u2000  \\t "` cleanly whereas legacy `String::trim().isEmpty()` misses Unicode whitespace characters?',
    options: [
      { id: 'a', text: '`isBlank()` checks full `Character.isWhitespace()` Unicode codepoints without allocating a trimmed String copy, whereas `trim()` only strips ASCII control chars `<= U+0020`.', rationale: '`isBlank()` + `strip()` handle full Unicode whitespace cleanly with zero substring allocation for `isBlank()`.' },
      { id: 'b', text: '`trim()` modifies the original `String` in place.', rationale: 'Java Strings are always immutable.' },
      { id: 'c', text: '`isBlank()` returns `true` on `"abc"`.', rationale: '`isBlank()` checks whitespace-only content.' },
      { id: 'd', text: '`isBlank()` throws NullPointerException less often on `null` variables.', rationale: 'Calling any instance method on `null` still throws NPE—guard `s == null || s.isBlank()`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Modern JDK 11+ `isBlank()` / `strip()` vs legacy ASCII `trim()`.',
    explanation: '`String.isBlank()` avoids allocating an intermediate string just to check emptiness and handles international Unicode whitespace consistently.',
    referenceDoc: 'JDK String.isBlank & String.strip Docs'
  },

  // j-d2: Spring Boot 3, Security & Data JPA (16 Qs)
  {
    id: 'qj3-15',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When writing slice tests in Spring Boot 3 for a `@RestController`, why should you use **`@WebMvcTest(OrderController.class)`** instead of loading **`@SpringBootTest`** everywhere?',
    options: [
      { id: 'a', text: '`@WebMvcTest` spins up ONLY MVC controllers, filters, Jackson, `@RestControllerAdvice`, and Bean Validation (~1s startup), skipping JPA/Kafka beans (`@MockitoBean` collaborators cleanly).', rationale: 'Targeted test slices keep unit/controller CI suites fast while genuinely exercising HTTP routing, JSON serialization, and security filters.' },
      { id: 'b', text: '`@WebMvcTest` launches a full Docker PostgreSQL container automatically.', rationale: 'Use `@DataJpaTest` + `@Testcontainers` when testing real database SQL.' },
      { id: 'c', text: '`@SpringBootTest` disables Jackson `@JsonProperty` annotations.', rationale: '`@SpringBootTest` boots the entire heavyweight ApplicationContext unnecessarily.' },
      { id: 'd', text: '`@WebMvcTest` runs directly inside Chrome.', rationale: 'It exercises Spring MockMvc server-side.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Spring Boot 3 Test Slices (`@WebMvcTest`, `@DataJpaTest`) vs full `@SpringBootTest`.',
    explanation: 'Use `@WebMvcTest` + `@MockitoBean` (Spring Boot 3.4+ replacement for `@MockBean`) to verify HTTP serialization, validation, and Spring Security fast without booting databases.',
    referenceDoc: 'Spring Boot Testing — WebMvcTest Slice'
  },
  {
    id: 'qj3-16',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Spring Boot 3 `@ConfigurationProperties(prefix = "app.billing")`, how do you bind immutable configuration cleanly AND fail startup immediately if required fields like `apiKey` are missing?',
    options: [
      { id: 'a', text: 'Bind onto an immutable Java **`record`** annotated with `@ConfigurationProperties` and **`@Validated`** (`@NotBlank String apiKey`, `@Positive Duration timeout`), registered via `@EnableConfigurationProperties`.', rationale: 'Immutable `@Validated` `@ConfigurationProperties` records fail fast at boot on misconfiguration instead of failing hours later at runtime.' },
      { id: 'b', text: 'Scatter `@Value("${app.billing.api-key:}")` optional empty strings across 12 services.', rationale: 'Defaulting missing required keys to `""` delays failures until live customer requests hit Stripe.' },
      { id: 'c', text: 'Read `System.getProperty()` inside `static {}` blocks.', rationale: 'Static blocks bypass Spring Environment, YAML profiles, and testing overrides.' },
      { id: 'd', text: 'Use mutable setters with no validation annotations.', rationale: 'Mutable config beans can be accidentally altered at runtime and skip fail-fast startup validation.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Fail-fast validated immutable Java records for Spring Boot config.',
    explanation: 'Binding `@ConfigurationProperties` directly to validated Java `record`s gives type-safe `Duration`/`DataSize` parsing, immutability, and immediate startup validation errors.',
    referenceDoc: 'Spring Boot Docs — Constructor Binding & Validated @ConfigurationProperties'
  },
  {
    id: 'qj3-17',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'A microservice executes: `@Transactional public void exportAndCharge(UUID id) { chargeViaStripeHttpClient(id); repo.markPaid(id); }` where `chargeViaStripeHttpClient` averages 1.8s and occasionally hits 15s timeouts.',
    prompt: 'Why is running `chargeViaStripeHttpClient()` inside `@Transactional` harmful, and how do you restructure it cleanly?',
    options: [
      { id: 'a', text: 'Holding a DB connection idle while waiting up to 15s on Stripe exhausts HikariCP under modest concurrency; move external HTTP calls OUTSIDE `@Transactional` using `TransactionTemplate` for short DB transitions (`AUTHORIZING -> PAID`).', rationale: 'Keep database transactions purely around fast local SQL reads/writes, never across external network I/O.' },
      { id: 'b', text: 'Move `chargeViaStripeHttpClient` AFTER `repo.markPaid(id)` inside the same `@Transactional` method.', rationale: 'Putting HTTP at the end of `@Transactional` still holds the DB connection + row locks open during the HTTP call!' },
      { id: 'c', text: 'Add `@Transactional(isolation = SERIALIZABLE)`.', rationale: 'Higher isolation worsens lock contention while still pinning connections across HTTP latency.' },
      { id: 'd', text: 'Double Hikari `idle-timeout`.', rationale: '`idle-timeout` affects unused idle connections, not checked-out active connections.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Never hold JDBC connections across third-party HTTP network calls!',
    explanation: 'External REST/HTTP calls inside `@Transactional` starve connection pools and extend row-lock durations. Transition DB state in short transactions (`PENDING -> AUTHORIZED`) around the external call via `TransactionTemplate`.',
    referenceDoc: 'Spring Architecture — Programmatic TransactionTemplate & Short Transactions'
  },
  {
    id: 'qj3-18',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Hibernate/JPA, when using `CascadeType.ALL` with `orphanRemoval = true` on `Order -> @OneToMany List<OrderItem> items`, what happens when you call `order.getItems().remove(item)` and save?',
    options: [
      { id: 'a', text: '`orphanRemoval = true` detects `item` was removed from the parent collection and automatically issues a SQL `DELETE FROM order_items WHERE id = ?`.', rationale: '`orphanRemoval = true` deletes child rows disconnected from their parent collection cleanly (unlike `CascadeType.REMOVE` alone which deletes children only when deleting the parent `Order`).' },
      { id: 'b', text: 'Deletes the parent `Order` row immediately.', rationale: 'Removing a child element never cascades delete upward to the parent.' },
      { id: 'c', text: 'Throws `LazyInitializationException` always.', rationale: 'Inside an active transaction with loaded collection, removal triggers clean child deletion.' },
      { id: 'd', text: 'Leaves `order_id = NULL` orphaned without deleting.', rationale: 'That happens WITHOUT `orphanRemoval = true` (when nullable), whereas `orphanRemoval` issues `DELETE`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Contrast `CascadeType.REMOVE` (parent delete) vs `orphanRemoval = true` (collection detach).',
    explanation: '`CascadeType.REMOVE` deletes children only when `entityManager.remove(order)` runs; `orphanRemoval = true` also deletes any child removed from `order.getItems()`.',
    referenceDoc: 'JPA Specification — CascadeType.REMOVE vs orphanRemoval'
  },
  {
    id: 'qj3-19',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should bidirectional JPA associations (`Order <-> OrderItem`) generally be avoided unless strictly needed—preferring unidirectional `@ManyToOne` on `OrderItem` plus targeted queries?',
    options: [
      { id: 'a', text: 'Bidirectional associations require keeping both sides in sync manually in Java (`addItem`/`removeItem` helpers), invite Jackson infinite JSON recursion, and complicate equals/toString safety.', rationale: 'A unidirectional `@ManyToOne(fetch = LAZY)` from `OrderItem` -> `Order` paired with `itemRepo.findByOrderId(id)` is simpler and immune to giant unbounded child lists.' },
      { id: 'b', text: 'PostgreSQL does not support foreign keys unless JPA maps bidirectional collections.', rationale: 'SQL foreign keys work identically with unidirectional `@ManyToOne`.' },
      { id: 'c', text: 'Unidirectional `@ManyToOne` disables indexing.', rationale: 'Foreign key indexes are DDL constructs unaffected by JPA collection direction.' },
      { id: 'd', text: 'Hibernate forbids `@ManyToOne` without `@OneToMany`.', rationale: 'Unidirectional `@ManyToOne` is explicitly recommended by Vlad Mihalcea as the cleanest default.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Simplicity of unidirectional `@ManyToOne(LAZY)` vs bidirectional sync/Jackson traps.',
    explanation: 'Especially when a parent (like `Customer` or `Account`) could accumulate 100,000 child rows, unidirectional `@ManyToOne(fetch = LAZY)` + paginated repository queries beats keeping a huge `List<Transaction>` on `Customer`.',
    referenceDoc: 'Vlad Mihalcea — Best Way to Map @OneToMany Associations'
  },
  {
    id: 'qj3-20',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Spring Security 6 JWT Resource Servers, why do default Keycloak/Auth0/Entra ID roles inside nested JSON claims (`realm_access.roles` or `roles`) NOT match `@PreAuthorize("hasRole(\'ADMIN\')")` out of the box?',
    options: [
      { id: 'a', text: 'Default `JwtGrantedAuthoritiesConverter` reads only top-level `scope`/`scp` claims and prefixes `SCOPE_`, whereas `hasRole("ADMIN")` expects `ROLE_ADMIN`; provide a custom `JwtAuthenticationConverter` mapping your IdP’s role claim with `ROLE_` prefix.', rationale: 'Mapping `JwtAuthenticationConverter` bridges enterprise IdP claim formats cleanly into Spring `GrantedAuthority` instances.' },
      { id: 'b', text: 'Spring Security 6 removed `hasRole()` support.', rationale: '`hasRole()` works seamlessly once authorities carry the `ROLE_` prefix.' },
      { id: 'c', text: 'JWT signatures strip custom role arrays automatically.', rationale: 'Claims remain intact inside validated JWTs; Spring just checks `scope`/`scp` by default.' },
      { id: 'd', text: '`@PreAuthorize` requires Basic Auth passwords.', rationale: 'Works cleanly with OAuth2/JWT tokens.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`SCOPE_` default extractor vs `ROLE_` expected by `hasRole()`.',
    explanation: 'Configure a custom `JwtAuthenticationConverter` bean extracting nested IdP role claims and prepending `"ROLE_"` so `hasRole("ADMIN")` works seamlessly with Keycloak, Okta, or Entra ID.',
    referenceDoc: 'Spring Security 6 — OAuth2 Resource Server JWT Authorities Extraction'
  },
  {
    id: 'qj3-21',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What does `Jackson`’s `@JsonIgnoreProperties(ignoreUnknown = true)` (enabled by default in Spring Boot’s pre-configured `ObjectMapper`) guarantee when consuming external vendor JSON APIs?',
    options: [
      { id: 'a', text: 'Prevents breaking deserialization when an external API adds new additive fields to its JSON payload.', rationale: 'Ignoring unknown properties enforces Postel’s Law (tolerant reader) cleanly.' },
      { id: 'b', text: 'Automatically encrypts missing fields.', rationale: 'Does not encrypt data.' },
      { id: 'c', text: 'Forces all `@NotNull` validations to pass even when required fields are null.', rationale: 'Bean Validation runs after deserialization and still rejects missing required fields.' },
      { id: 'd', text: 'Strips SQL injection from numbers.', rationale: 'Controls unknown JSON key tolerance only.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Tolerant Reader pattern in Jackson deserialization.',
    explanation: 'Spring Boot configures `DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES = false` by default (unlike raw `new ObjectMapper()`!), protecting services against additive third-party API changes.',
    referenceDoc: 'Spring Boot Jackson Auto-Configuration'
  },
  {
    id: 'qj3-22',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A developer writes `new ObjectMapper()` manually inside a Spring helper class to parse ISO-8601 `Instant` strings (`"2026-12-08T10:15:30Z"`) in a record DTO, and hits `InvalidDefinitionException: Java 8 date/time type java.time.Instant not supported`. Why?',
    options: [
      { id: 'a', text: 'Manually calling `new ObjectMapper()` skips Spring Boot’s auto-configured `ObjectMapper` bean (which registers `JavaTimeModule` and `ParameterNamesModule`); inject Spring’s `ObjectMapper` via constructor instead.', rationale: 'Instantiating raw `new ObjectMapper()` bypasses Boot’s Jackson modules and custom serializer settings.' },
      { id: 'b', text: 'Jackson 2 does not support Java `Instant` at all.', rationale: '`jackson-datatype-jsr310` supports `Instant` natively and is pre-registered on Spring Boot’s `ObjectMapper` bean.' },
      { id: 'c', text: 'Java records cannot hold `Instant` fields.', rationale: 'Records + `Instant` work natively with Spring Boot’s injected `ObjectMapper`.' },
      { id: 'd', text: 'Spring Boot removes `JavaTimeModule` in production.', rationale: 'Spring Boot registers it globally on its managed `ObjectMapper`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Inject Spring’s configured `ObjectMapper` bean vs calling `new ObjectMapper()`.',
    explanation: 'Always inject Spring Boot’s `ObjectMapper` (or `JsonMapper.builder()`) instead of scattering `new ObjectMapper()`, ensuring uniform `JavaTimeModule`, fail-on-unknown, and timezone behavior.',
    referenceDoc: 'Spring Boot Docs — Customizing the Jackson ObjectMapper'
  },
  {
    id: 'qj3-23',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What security risk arises if you blindly enable `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)` on a listener that performs another JPA `.save()` call WITHOUT adding `@Transactional(propagation = Propagation.REQUIRES_NEW)`?',
    options: [
      { id: 'a', text: 'After the outer transaction commits, no active transaction exists unless `REQUIRES_NEW` starts a fresh one—so the listener’s `.save()` silently runs outside a transaction or fails to persist in JPA.', rationale: 'Post-commit listeners run outside the committed transaction context; write operations inside them need `@Transactional(propagation = REQUIRES_NEW)`.' },
      { id: 'b', text: 'Spring refuses to boot if `@TransactionalEventListener` returns `void`.', rationale: 'Domain event listeners normally return `void`.' },
      { id: 'c', text: 'The outer committed transaction automatically rolls back after `AFTER_COMMIT`.', rationale: 'Committed transactions cannot roll back afterward.' },
      { id: 'd', text: 'Creates an infinite recursion across Kafka.', rationale: 'Local Spring events stay in-process unless bridged.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Running secondary DB writes inside an `AFTER_COMMIT` event listener.',
    explanation: 'When an `AFTER_COMMIT` listener persists follow-up DB state (or schedules an async job), declare `@Transactional(propagation = REQUIRES_NEW)` (often paired with `@Async`) because the triggering transaction is already closed.',
    referenceDoc: 'Spring Framework — @TransactionalEventListener AFTER_COMMIT Caveats'
  },
  {
    id: 'qj3-24',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Which Spring Boot Actuator configuration exposes health readiness/liveness cleanly for Kubernetes WITHOUT accidentally leaking `/actuator/env`, `/actuator/heapdump`, or `/actuator/beans` to public Internet traffic?',
    options: [
      { id: 'a', text: 'Expose only `health,info,prometheus` via `management.endpoints.web.exposure.include`, keep `show-details=when_authorized`, and serve management endpoints on an internal-only port (`management.server.port=8081`) or protected network security rules.', rationale: 'Publicly exposing `/actuator/heapdump` or `/actuator/env` allows attackers to dump JVM memory secrets!' },
      { id: 'b', text: 'Set `management.endpoints.web.exposure.include=*` on port 8080 publicly with `permitAll()`.', rationale: 'Opening `*` publicly exposes sensitive heap dumps, mappings, and config values—a critical pentest finding.' },
      { id: 'c', text: 'Delete Spring Boot Actuator completely and return hardcoded `"OK"` strings without DB checks.', rationale: 'Loses readiness probes and Micrometer Prometheus metrics.' },
      { id: 'd', text: 'Store passwords inside `/actuator/info`.', rationale: 'Exposes credentials directly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Hardening Spring Boot Actuator (`heapdump` / `env` exposure = critical pentest bug).',
    explanation: 'Limit exposed Actuator endpoints strictly (`health,prometheus`), mask details (`when_authorized`), and isolate management port/routes from public Internet ingress.',
    referenceDoc: 'Spring Boot Production Ready Features — Actuator Security'
  },
  {
    id: 'qj3-25',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Spring Data JPA, what does enabling **Spring Data Auditing** (`@EnableJpaAuditing` + `@CreatedDate`, `@LastModifiedDate`, `@CreatedBy`) automate safely across all entities?',
    options: [
      { id: 'a', text: 'Automatically populates creation/modification timestamps and authenticated actor via `AuditorAware<String>` inside a `@MappedSuperclass` base entity without manual boilerplate in services.', rationale: 'Centralizes consistent audit timestamps and principal attribution on persist/update.' },
      { id: 'b', text: 'Streams full SQL query logs to Kafka.', rationale: 'JPA Auditing populates entity metadata fields, not Kafka audit streams.' },
      { id: 'c', text: 'Replaces Flyway schema migrations.', rationale: 'Columns (`created_at`, `updated_at`) still require DDL migrations.' },
      { id: 'd', text: 'Prevents SQL updates to `users` table.', rationale: 'Populates `updated_at` / `updated_by` on updates cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`@MappedSuperclass` + `AuditingEntityListener` + `AuditorAware`.',
    explanation: 'Pairing `@EnableJpaAuditing` with an `AuditorAware` reading `SecurityContextHolder` ensures every enterprise entity records consistent `createdAt`/`updatedAt`/`createdBy` columns.',
    referenceDoc: 'Spring Data JPA — Auditing Reference'
  },
  {
    id: 'qj3-26',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why is `JpaRepository.existsByEmail(String email)` generally faster than `findByEmail(String email).isPresent()`—and yet why can `findByEmail(email)` actually outperform when you need to check AND load the entity?',
    options: [
      { id: 'a', text: '`existsByEmail` optimizes down to a lightweight existence check (`SELECT ... LIMIT 1`) without loading columns, whereas calling `existsBy` followed immediately by `findBy` wastes 2 round-trips when you need the row anyway.', rationale: 'Use `existsBy` strictly when returning boolean checks; fetch directly once when acting on the record.' },
      { id: 'b', text: '`existsByEmail` caches booleans permanently in Tomcat.', rationale: 'It still queries the DB cleanly.' },
      { id: 'c', text: '`findByEmail` runs a full table scan ignoring indexes.', rationale: 'Both queries leverage the `email` index equally.' },
      { id: 'd', text: '`existsByEmail` uses `COUNT(*)` over every partition in Hibernate 6 always.', rationale: 'Hibernate 6 translates `exists` queries to `EXISTS / LIMIT 1` efficiently.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Avoid double round-trips (`if (repo.existsById(id)) return repo.findById(id)`).',
    explanation: 'Use `existsBy...` for pure boolean validation checks, and avoid `if (existsById) { findById }` double-query anti-patterns by calling `findById` once.',
    referenceDoc: 'Vlad Mihalcea — Best Way to Check Row Existence in JPA'
  },
  {
    id: 'qj3-27',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Spring MVC, what risk occurs when binding incoming form/query payloads directly into a JPA `@Entity` controller parameter (`@PostMapping public User save(User user)`) instead of a dedicated Request DTO?',
    options: [
      { id: 'a', text: '**Mass Assignment Vulnerability**: attackers can inject unexpected fields like `role=ADMIN`, `balance=999999`, or `verified=true` into JSON/form payloads and bind straight onto persisted columns.', rationale: 'Dedicated immutable Request DTO records expose only explicitly allowed input fields.' },
      { id: 'b', text: 'Spring rejects all POST requests whose body is JSON.', rationale: 'Spring parses JSON into entities easily—that is precisely why mass assignment happens if unguarded!' },
      { id: 'c', text: 'PostgreSQL rejects inserts coming from controllers.', rationale: 'Entities save normally if persisted.' },
      { id: 'd', text: 'Entity `@Version` auto-upgrades user roles.', rationale: 'Direct field binding enables attacker injection.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'OWASP API Security Top 10: Mass Assignment / Over-posting.',
    explanation: 'Never accept `@Entity` classes directly in `@RequestBody`; map explicit typed `CreateUserRequest` records (`name`, `email`) in services so privileged fields (`role`, `tenantId`, `accountStatus`) cannot be forged.',
    referenceDoc: 'OWASP API3 — Broken Object Property Level Authorization (Mass Assignment)'
  },
  {
    id: 'qj3-28',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When implementing multi-environment local development and testing in Spring Boot 3.1+, what annotation replaces brittle `application-test.yml` hardcoding when using Testcontainers?',
    options: [
      { id: 'a', text: '`@ServiceConnection` alongside `@Container` (or `TestcontainersConfiguration`), auto-wiring dynamic container JDBC URLs, Kafka bootstrap servers, and Redis ports automatically with zero manual `@DynamicPropertySource` boilerplate.', rationale: '`@ServiceConnection` inspects container types cleanly and binds connection details automatically.' },
      { id: 'b', text: '`@EnableH2CompatibilityMode`', rationale: 'H2 mocks fail to faithfully mirror PostgreSQL locking/JSONB.' },
      { id: 'c', text: '`@DisableTransactions`', rationale: 'Not a Spring Testcontainers helper.' },
      { id: 'd', text: '`@SpringBootApplication(exclude = Testcontainers.class)`', rationale: 'Excludes auto-config rather than wiring test containers.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Spring Boot 3.1+ Testcontainers ergonomics.',
    explanation: 'Boot 3.1+ introduced `@ServiceConnection` (`spring-boot-testcontainers`), which also supports local `TestApplication.main` dev runs seamlessly without manually pasting dynamic ports.',
    referenceDoc: 'Spring Boot 3.1+ — Testcontainers @ServiceConnection'
  },
  {
    id: 'qj3-29',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What happens if a Spring `@Bean` method inside a `@Configuration(proxyBeanMethods = false)` ("lite mode") calls another `@Bean` method `dataSource()` directly twice in Java?',
    options: [
      { id: 'a', text: 'Because CGLIB full configuration proxying is disabled (`proxyBeanMethods = false`), calling `dataSource()` directly invokes the raw Java method twice—creating TWO separate instances instead of returning the singleton bean! Pass dependencies as method parameters instead.', rationale: 'In `proxyBeanMethods = false` lite mode, wire sibling beans via method parameters (`BeanA(DataSource ds)`), not direct `method()` calls.' },
      { id: 'b', text: 'Spring always throws `BeanDefinitionOverrideException`.', rationale: 'No override error; it silently creates duplicate unmanaged instances.' },
      { id: 'c', text: 'CGLIB still intercepts inter-bean method calls cleanly.', rationale: '`proxyBeanMethods = false` explicitly turns off CGLIB inter-bean interception to speed startup.' },
      { id: 'd', text: 'Spring converts `DataSource` into a Prototype bean.', rationale: 'Direct method invocation bypasses the Spring container completely.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`@Configuration` full proxy mode vs `proxyBeanMethods = false` lite mode.',
    explanation: 'Setting `proxyBeanMethods = false` speeds Spring Boot startup and AOT native compilation—just inject dependent beans as `@Bean` method parameters rather than calling another `@Bean` method inside the same class.',
    referenceDoc: 'Spring Framework — @Configuration proxyBeanMethods Tradeoffs'
  },
  {
    id: 'qj3-30',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do you register multiple implementations of a Strategy interface (`PaymentProcessor`: `StripeProcessor`, `AdyenProcessor`, `PaypalProcessor`) cleanly in Spring Boot without giant `if/else` chains?',
    options: [
      { id: 'a', text: 'Inject `List<PaymentProcessor>` or `Map<String, PaymentProcessor>` keyed by provider type/bean name (or build an EnumMap via constructor injection) for `O(1)` extensible strategy dispatch.', rationale: 'Collection/Map dependency injection lets teams add new processors simply by adding a `@Service` implementing `PaymentProcessor` (Open/Closed Principle).' },
      { id: 'b', text: 'Autowire all 3 concrete classes individually as `@Nullable` fields and write `switch` chains inside every controller.', rationale: 'Breaks Open/Closed Principle and scatters branching logic.' },
      { id: 'c', text: 'Use `Class.forName(providerName).newInstance()` manually.', rationale: 'Bypasses Spring DI, proxies, and testability.' },
      { id: 'd', text: 'Put all 3 providers inside one 2,000-line class.', rationale: 'Violates Single Responsibility.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Idiomatic Spring dependency injection for the Strategy pattern.',
    explanation: 'Spring automatically injects all beans implementing an interface into a `List<Strategy>` or `Map<String, Strategy>`, making Strategy + Factory dispatch trivial and testable.',
    referenceDoc: 'Clean Spring Architecture — Map/List Strategy Injection'
  },

  // j-d3: Microservices, REST & Event-Driven Kafka (12 Qs)
  {
    id: 'qj3-31',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Kafka, what is the role of an **`__consumer_offsets`** committed offset vs **`auto.offset.reset = earliest | latest`**?',
    options: [
      { id: 'a', text: '`auto.offset.reset` applies ONLY when a brand-new `group.id` has NO prior committed offset (or offsets expired past retention); once offsets commit, restarts always resume from the last committed offset.', rationale: 'Many candidates wrongly think `auto.offset.reset=earliest` replays all historical events on every pod restart.' },
      { id: 'b', text: '`earliest` forces the consumer to re-read from offset 0 on every restart even after committing.', rationale: 'Committed offsets always take precedence over `auto.offset.reset`.' },
      { id: 'c', text: '`latest` deletes old messages from disk.', rationale: 'Disk cleanup depends on `retention.ms`/`retention.bytes` or log compaction.' },
      { id: 'd', text: 'Kafka commits offsets inside PostgreSQL automatically.', rationale: 'Kafka persists committed offsets in its internal `__consumer_offsets` compacted topic.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'When does `auto.offset.reset` actually trigger?',
    explanation: '`auto.offset.reset` only chooses the starting position when no valid committed offset exists for that consumer group + partition.',
    referenceDoc: 'Apache Kafka Docs — auto.offset.reset Behavior'
  },
  {
    id: 'qj3-32',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should a Spring Kafka consumer prefer **Manual / Record-level Acknowledgement** (or Spring-managed batch/record container commit after DB transaction) over blind `enable.auto.commit=true` every 5 seconds?',
    options: [
      { id: 'a', text: 'Timer-based `auto.commit` can commit offsets BEFORE background/async business work finishes (losing data on crash) or fail to commit after synchronous crashes causing wider duplicate windows.', rationale: 'Binding offset commits directly to successful handler completion prevents silent message loss.' },
      { id: 'b', text: '`enable.auto.commit=true` disables consumer groups.', rationale: 'Consumer groups still operate—just commit on an unsynchronized timer.' },
      { id: 'c', text: 'Manual ack increases topic partition count.', rationale: 'Partition count stays unchanged.' },
      { id: 'd', text: 'Spring Kafka forbids `auto.commit=false`.', rationale: 'Spring Kafka specifically sets `enable.auto.commit=false` by default and manages `AckMode.BATCH`/`RECORD` cleanly!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Timer-based auto commit vs completion-coupled offset commits.',
    explanation: 'Spring Kafka disables `enable.auto.commit` by default (`AckMode.BATCH` or `MANUAL_IMMEDIATE`) so offsets advance only after listener execution succeeds without throwing.',
    referenceDoc: 'Spring for Apache Kafka — Committing Offsets & AckMode'
  },
  {
    id: 'qj3-33',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-3',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'An analytics microservice subscribes to a compacted Kafka topic **`user-profiles`** holding latest state per `userId` key. When a user deletes their account, downstream consumers must delete their local cache/replica record.',
    prompt: 'How do you delete a key from a **Log-Compacted Kafka Topic** cleanly?',
    options: [
      { id: 'a', text: 'Publish a **Tombstone Record** (`key = userId`, `value = null`) so consumers clear their local projection and Kafka’s log cleaner eventually removes the key after `delete.retention.ms`.', rationale: 'Null-value tombstone messages are Kafka’s standard compaction deletion contract.' },
      { id: 'b', text: 'Run `DELETE FROM kafka_topic WHERE key = ?` via JDBC.', rationale: 'Kafka logs are append-only; records cannot be deleted in place via SQL.' },
      { id: 'c', text: 'Publish `{ "deleted": true }` with `retention.ms=1000` forever.', rationale: 'Compacted topics never physically purge non-null keys unless a `null` tombstone arrives.' },
      { id: 'd', text: 'Drop and recreate the entire topic for all 5 million users.', rationale: 'Destroys all active user projections.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Log compaction deletion primitive (`value == null`).',
    explanation: 'Log compaction retains the latest value per key; emitting a tombstone (`value = null`) signals consumers to delete state and tells Kafka compaction to purge the key permanently.',
    referenceDoc: 'Apache Kafka Docs — Log Compaction & Tombstones'
  },
  {
    id: 'qj3-34',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **Event-Driven Microservices** suite, when should you choose **Redis Streams / RabbitMQ** over **Apache Kafka**, OR **Kafka** over RabbitMQ?',
    options: [
      { id: 'a', text: 'Choose **Kafka** for high-throughput immutable event logs, multi-consumer replayability, and per-key stream retention; choose **RabbitMQ** for complex per-message routing exchanges, priority queues, and per-message TTL/acks.', rationale: 'Distributed log replayability vs smart broker routing.' },
      { id: 'b', text: 'RabbitMQ cannot handle JSON payloads.', rationale: 'Both carry arbitrary binary/JSON payloads.' },
      { id: 'c', text: 'Kafka automatically deletes messages the millisecond a consumer reads them like a traditional queue.', rationale: 'Kafka retains logs by time/size (`retention.ms`), enabling multiple consumer groups and replay—whereas RabbitMQ removes acked messages.' },
      { id: 'd', text: 'RabbitMQ outperforms Kafka on 1 million events/sec event replay.', rationale: 'Kafka’s sequential disk append log is built for high-throughput replay.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Dumb broker + immutable replayable log (Kafka) vs smart routing broker + per-msg queue removal (RabbitMQ).',
    explanation: 'Knowing when NOT to use Kafka (complex per-task priority routing, short-lived task queues without replay) vs when Kafka shines (durable event logs, event sourcing, analytics fan-out) marks strong architectural judgment.',
    referenceDoc: 'System Design — Apache Kafka vs RabbitMQ Tradeoffs'
  },
  {
    id: 'qj3-35',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do you keep a microservice **Service-to-Service** internal REST call resilient when migrating from legacy synchronous Spring MVC calls to **Contract Testing (Spring Cloud Contract / Pact)**?',
    options: [
      { id: 'a', text: 'Consumer teams define Pact/Contract expectations verifying exact request/response schemas and status codes in fast CI runs BEFORE provider deploys, catching breaking field changes without flaky full end-to-end staging stacks.', rationale: 'Consumer-driven contract tests catch breaking schema/status drift at PR time without spinning up 15 services.' },
      { id: 'b', text: 'Manually coordinate 12 microservices inside one shared Postman run once a month.', rationale: 'Manual E2E environments become slow bottlenecks and fail late.' },
      { id: 'c', text: 'Skip unit tests once contracts exist.', rationale: 'Contracts verify integration schemas cleanly alongside unit/slice tests.' },
      { id: 'd', text: 'Share Java `@Entity` JARs across every team.', rationale: 'Sharing internal persistence entity JARs tightly couples services.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Fast PR-time schema verification without slow 15-service E2E environments.',
    explanation: 'Consumer-Driven Contract Testing (Pact / Spring Cloud Contract) guarantees producers never break active React BFF or sibling service assumptions on independent CI deploys.',
    referenceDoc: 'Pact / Spring Cloud Contract — Consumer-Driven Contracts'
  },
  {
    id: 'qj3-36',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens in Spring WebFlux / `WebClient` or `RestClient` if you fail to configure explicit **`connectTimeout`** and **`responseTimeout`** (read timeout) on the underlying HTTP client (`HttpClient` / `JdkClientHttpRequestFactory`)?',
    options: [
      { id: 'a', text: 'Half-open TCP drops or hung downstream servers can hold sockets/requests indefinitely (or OS default ~120s+), exhausting pod file descriptors and memory under slowloris failures.', rationale: 'Always set tight explicit connect (e.g., 1–2s) and read/response timeouts (e.g., 3–5s) on every external HTTP client.' },
      { id: 'b', text: 'Spring Boot defaults read timeout to 50ms.', rationale: 'Default JDK/Reactor/Apache clients have infinite or very long default read timeouts!' },
      { id: 'c', text: 'Kubernetes kills the client pod after 500ms automatically.', rationale: 'Kubernetes doesn’t track per-outbound socket latency.' },
      { id: 'd', text: 'Resilience4j `TimeLimiter` drops TCP sockets automatically without HTTP client timeouts.', rationale: 'If using blocking `RestClient`, a `TimeLimiter` thread interruption still needs socket read timeouts so native socket waits unwind cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Default HTTP client timeouts are often infinite!',
    explanation: 'Every microservice HTTP client bean (`RestClient`, `WebClient`) must explicitly configure connect timeouts, read/response timeouts, and connection-pool idle eviction.',
    referenceDoc: 'Release It! — Timeouts Everywhere Pattern'
  },
  {
    id: 'qj3-37',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When exposing a public paginated list endpoint `/api/v1/transactions`, why does returning a structured envelope `{ "items": [...], "nextCursor": "...", "hasMore": true }` outperform returning a bare JSON array `[...]`?',
    options: [
      { id: 'a', text: 'Allows evolving pagination cursors, total hints, and metadata without breaking clients, whereas bare top-level JSON arrays cannot carry pagination metadata cleanly without overloaded custom headers.', rationale: 'Top-level JSON object envelopes remain extensible while bare arrays paint APIs into a corner.' },
      { id: 'b', text: 'Browsers refuse HTTP 200 if JSON starts with `[`.', rationale: 'Browsers parse JSON arrays fine—extensibility and metadata are the API design reason.' },
      { id: 'c', text: 'Top-level arrays prevent HTTPS compression.', rationale: 'Gzip/Brotli compress both.' },
      { id: 'd', text: 'Spring MVC cannot serialize `List<Dto>`.', rationale: 'Spring serializes lists directly; object envelopes are chosen intentionally for evolvability.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'API evolvability & cursor pagination metadata.',
    explanation: 'Wrapping collection endpoints inside an extensible response object avoids breaking schema rewrites when adding cursors, summaries, or warnings later.',
    referenceDoc: 'REST API Design — Collection Envelopes'
  },
  {
    id: 'qj3-38',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an API returning large paginated lists alongside individual detail updates, how do HTTP **`ETag`** + **`If-None-Match`** (and **`If-Match`**) headers help both performance and concurrency?',
    options: [
      { id: 'a', text: '`If-None-Match` lets React/CDNs receive lightweight `304 Not Modified` (saving bandwidth) on unchanged reads, while `If-Match` prevents lost updates on `PUT`/`PATCH` (`412 Precondition Failed`).', rationale: 'HTTP conditional requests unify efficient caching (`304`) with optimistic concurrency control (`412`).' },
      { id: 'b', text: '`ETag` encrypts passwords inside URLs.', rationale: '`ETag` is an opaque entity version tag (like hash or `@Version` number), never an encryption cipher.' },
      { id: 'c', text: '`If-Match` forces Redis to flush all keys.', rationale: 'Applies purely to HTTP resource version checks.' },
      { id: 'd', text: '`304 Not Modified` deletes the browser’s local bundle.', rationale: 'Tells the client its cached representation remains current.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`304 Not Modified` (bandwidth optimization) + `412 Precondition Failed` (HTTP optimistic lock).',
    explanation: 'Mapping JPA `@Version` directly to HTTP `ETag` / `If-Match` cleanly extends backend optimistic concurrency across React SPA `PUT`/`PATCH` updates.',
    referenceDoc: 'MDN HTTP — Conditional Requests (ETag, If-Match, 412)'
  },
  {
    id: 'qj3-39',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-3',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'A B2B portal integrates two microservices synchronously in a checkout UI: Order Service calls Inventory Service, which calls Warehouse Service, which calls Supplier Service. Under 99.9% SLA per service, why does deep synchronous chaining hurt availability?',
    options: [
      { id: 'a', text: 'Availability compounds multiplicatively (`0.999^4 = 99.6%`) AND tail latencies stack additively (`p99` explodes); prefer shallow orchestrators, async Kafka decoupling, or cached projections for non-blocking steps.', rationale: 'Deep synchronous microservice call chains turn minor single-service blips into global outage amplifiers.' },
      { id: 'b', text: 'Chained HTTP calls consume more IP addresses per request.', rationale: 'Availability math and compounded tail latency are the fundamental issues.' },
      { id: 'c', text: 'Spring Cloud strips JSON nested deeper than 3 hops.', rationale: 'No hardcoded hop limit exists.' },
      { id: 'd', text: 'Database connections automatically migrate across services.', rationale: 'Each hop opens independent connections/threads.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Compounded failure probability (`p1 * p2 * p3 * p4`) and tail-at-scale latency.',
    explanation: 'Minimizing synchronous runtime hops (via event-driven local read projections, BFF aggregation, or async queues) keeps microservices independently resilient.',
    referenceDoc: 'Microservices Availability Math & Tail-at-Scale'
  },
  {
    id: 'qj3-40',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When integrating **Circuit Breaker + Fallback** cleanly in Spring Boot, why should a fallback for `GET /api/recommendations` return stale cache / empty list (`200 OK` degraded), whereas a fallback for `POST /api/payments` MUST propagate failure (`503`) rather than returning fake `200 OK`?',
    options: [
      { id: 'a', text: 'Returning fake success on transactional mutations lies to users/callers and loses financial orders; read-only non-critical UI widgets can degrade gracefully, while critical writes must fail explicitly.', rationale: 'Graceful degradation applies ONLY when degraded UX is safe—never mask a failed payment/write as success.' },
      { id: 'b', text: 'Resilience4j forbids fallback methods on `POST` endpoints technically.', rationale: 'Fallbacks compile on any method; transactional integrity dictates failing explicitly on critical writes.' },
      { id: 'c', text: '`503 Service Unavailable` deletes browser cookies.', rationale: '503 cleanly informs clients/gateways to retry safely later.' },
      { id: 'd', text: 'Recommendations always require `SERIALIZABLE` DB locks.', rationale: 'Non-critical personalization reads tolerate stale/empty fallback cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Safe graceful degradation (reads/recommendations) vs explicit fail-fast (payments/writes).',
    explanation: 'Only degrade non-critical enrichment calls (`recommendations`, `banners`); critical financial writes must either fail loudly (`503 Retry-After`) or queue durability explicitly (`202 Accepted` Outbox).',
    referenceDoc: 'Resilience Engineering — Graceful Degradation vs Fail-Loud Writes'
  },
  {
    id: 'qj3-41',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **Event-Driven Architecture**, what distinguishes a **Domain Event** (`OrderPlaced`) from a **Command** (`ChargeCreditCard`)?',
    options: [
      { id: 'a', text: 'A **Domain Event** states an immutable past fact broadcast to zero or many interested subscribers, whereas a **Command** directs a specific receiver to execute an action that can be validated/rejected.', rationale: 'Events decouple producers from subscribers (past tense); commands couple intent to a target handler (imperative).' },
      { id: 'b', text: 'Events always run synchronously over REST; Commands always run on Kafka.', rationale: 'Events typically ride pub/sub brokers; commands can travel via HTTP/gRPC or dedicated point-to-point queues.' },
      { id: 'c', text: 'Commands can never fail validation.', rationale: 'Commands explicitly succeed or fail; events describe facts that already occurred.' },
      { id: 'd', text: 'Events must omit timestamps.', rationale: 'Events routinely carry occurred-at timestamps and event IDs.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Past-tense broadcast fact (`OrderPlaced`) vs imperative directed request (`ChargeCard`).',
    explanation: 'Clear naming (`OrderPlaced` vs `ReserveInventory`) prevents blurry coupling between orchestrator commands and domain event broadcasts.',
    referenceDoc: 'Domain-Driven Design & Event-Driven Messaging'
  },
  {
    id: 'qj3-42',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the **Health Check Endpoint** trap when an API Gateway/load balancer probes `/actuator/health` and `/actuator/health` checks external SMTP + 3rd-party partner APIs?',
    options: [
      { id: 'a', text: 'If the 3rd-party partner blips for 10 seconds, `/actuator/health` flips to `DOWN`, causing the load balancer/K8s to pull ALL healthy pods out of rotation and kill even cached/healthy endpoints!', rationale: 'Reserve readiness/liveness strictly for core local/essential dependencies and track flaky external vendors cleanly via CircuitBreaker metrics.' },
      { id: 'b', text: 'Spring Boot refuses to compile external HealthIndicators.', rationale: 'Spring Auto-Config registers some external HealthIndicators (e.g., Mail/Redis), which is why health groups (`liveness`/`readiness`) must isolate them.' },
      { id: 'c', text: 'Load balancers ignore HTTP 503 on health probes.', rationale: '503 triggers immediate pod deregistration!' },
      { id: 'd', text: 'External checks run only once at startup.', rationale: 'Probes execute every 5–10 seconds continuously.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Never let a flaky third-party vendor take your entire API fleet offline via health checks.',
    explanation: 'Use Spring Boot Actuator **Health Groups** (`/actuator/health/liveness`, `/actuator/health/readiness`) keeping non-critical external vendors excluded from pod readiness.',
    referenceDoc: 'Spring Boot Actuator — Kubernetes Health Groups'
  },

  // j-d4: React 18/19, TypeScript & Frontend Architecture (11 Qs)
  {
    id: 'qj3-43',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When using **React Router v6/v7**, why does wrapping protected routes inside an `<AuthGuard />` layout route calling `<Outlet />` scale cleaner than copying `if (!user) return <Navigate />` inside 25 separate page components?',
    options: [
      { id: 'a', text: 'Centralizes authentication/RBAC checks and fallback redirects in one `<Route element={<RequireAuth roles={["ADMIN"]} />}><Route ... /></Route>` layout wrapper with zero per-page duplication.', rationale: 'Layout route guards keep route access policies declarative and impossible to forget on newly added sub-routes.' },
      { id: 'b', text: '`<Outlet />` bypasses React component rendering completely.', rationale: '`<Outlet />` renders matched nested child route components declaratively.' },
      { id: 'c', text: 'Layout guards enforce security inside PostgreSQL.', rationale: 'Client route guards protect UX cleanly while backend Spring Security enforces real authorization.' },
      { id: 'd', text: 'React Router forbids nested routes.', rationale: 'Nested routes + `<Outlet />` are React Router’s core composition model.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Declarative nested layout guards + remember backend Spring Security still enforces real API AuthZ.',
    explanation: 'Nested layout route guards cleanly separate auth checks from UI pages—and always reinforce that client route guards are UX only, backed by server-side JWT/role validation.',
    referenceDoc: 'React Router Docs — Protected Layout Routes & Outlet'
  },
  {
    id: 'qj3-44',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A team notices that every keystroke in a React search box sends an immediate `GET /api/clients?q=...` call, overwhelming backend APIs. How do you write a clean **debounced value** hook in React without stale closures?',
    options: [
      { id: 'a', text: 'Create `useDebouncedValue(value, delayMs)` using `useEffect` that sets a `setTimeout(() => setDebounced(value), delayMs)` and returns `() => clearTimeout(timer)` on `[value, delayMs]` change.', rationale: 'Each keystroke clears the pending timer until typing pauses for `delayMs`, then triggers a single clean query key change.' },
      { id: 'b', text: 'Block the main thread with a `while (Date.now() < end)` busy loop.', rationale: 'Freezes the browser UI completely.' },
      { id: 'c', text: 'Wrap `setQuery` in `useMemo` with a 300ms delay.', rationale: '`useMemo` is synchronous and cannot delay state updates.' },
      { id: 'd', text: 'Call `clearInterval` without storing the timeout ID in cleanup.', rationale: 'Skipping cleanup fires every single delayed request 300ms later anyway!' }
    ],
    correctOptionIds: ['a'],
    nudge: '`setTimeout` + `clearTimeout` cleanup on `[value, delayMs]`.',
    explanation: 'Debouncing the value (`debouncedQuery`) cleanly pairs with TanStack Query (`queryKey: ["clients", debouncedQuery]`) and `AbortController` cancellation.',
    referenceDoc: 'React Patterns — Clean Custom useDebouncedValue Hook'
  },
  {
    id: 'qj3-45',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should an expensive dashboard chart component avoid subscribing directly to a broad `useAppStore()` selector returning the entire Redux/Zustand store object (`const state = useStore()`), preferring narrow atomic selectors (`const rows = useStore(s => s.filteredRows)`)?',
    options: [
      { id: 'a', text: 'Subscribing to the root store forces the chart to re-render whenever ANY unrelated slice (`sidebarOpen`, `toastCount`) updates; atomic selectors re-render ONLY when `filteredRows` changes.', rationale: 'Granular selectors isolate store updates cleanly to components reading that specific slice.' },
      { id: 'b', text: 'Zustand forbids reading more than 1 property per component.', rationale: 'Multiple atomic selectors work cleanly (or `useShallow` for small objects).' },
      { id: 'c', text: 'Root store selectors flush `localStorage`.', rationale: 'Store selectors govern component re-render subscriptions only.' },
      { id: 'd', text: 'Redux Toolkit throws syntax errors without `useShallow`.', rationale: 'Subscribing broadly simply hurts render performance.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Selective store subscriptions vs re-rendering on unrelated global slices.',
    explanation: 'In Redux Toolkit (`useSelector`) and Zustand, returning whole store objects or freshly built filtered arrays inside selectors without memoization/`useShallow` causes unnecessary re-renders.',
    referenceDoc: 'Redux Toolkit & Zustand — Deriving & Selecting State Efficiently'
  },
  {
    id: 'qj3-46',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What happens in JavaScript / React if you attach `window.addEventListener("resize", handleResize)` inside `useEffect` and forget to call `window.removeEventListener("resize", handleResize)` in the returned cleanup function?',
    options: [
      { id: 'a', text: 'Every remount stacks duplicate event listeners and leaks closures referencing unmounted component trees in memory.', rationale: 'Cleaning up global DOM/WebSocket listeners prevents memory leaks and duplicate handler firing.' },
      { id: 'b', text: 'React automatically removes all `window` listeners after `useEffect` finishes.', rationale: 'React cannot track arbitrary imperative `window.addEventListener` calls without your cleanup return.' },
      { id: 'c', text: 'The browser throws `SyntaxError`.', rationale: 'Silent memory/listener leak occurs instead of syntax errors.' },
      { id: 'd', text: '`handleResize` executes once and stops permanently.', rationale: 'Multiple leaked copies fire on every resize.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Imperative subscriptions (`window`, `WebSocket`, `IntersectionObserver`) require explicit cleanup.',
    explanation: 'Symmetrical setup + cleanup (`addEventListener` / `removeEventListener`) inside `useEffect` guarantees zero listener stacking across route transitions and StrictMode double-mounts.',
    referenceDoc: 'React Docs — Subscribing to Browser Events in Effects'
  },
  {
    id: 'qj3-47',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When rendering a **50,000-row** enterprise audit log table in React, why does `@tanstack/react-virtual` (list virtualization / windowing) keep scrolling smooth at 60 FPS?',
    options: [
      { id: 'a', text: 'It mounts only the ~20–30 rows currently visible in the viewport (plus small overscan) and recycles DOM coordinates on scroll instead of rendering 50,000 DOM nodes.', rationale: 'Keeping DOM node count near ~30 eliminates layout/paint/reconciliation bottlenecks.' },
      { id: 'b', text: 'It downloads all 50,000 rows faster over TCP.', rationale: 'Network pagination is separate; virtualization solves browser DOM rendering cost.' },
      { id: 'c', text: 'It converts React components into SQL stored procedures.', rationale: 'Runs purely in the browser DOM viewport.' },
      { id: 'd', text: 'It deletes off-screen rows from the database.', rationale: 'Only unmounts off-screen DOM nodes.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Windowing = render only visible viewport rows + overscan.',
    explanation: 'Large DOM trees (10,000+ `<tr>` elements) choke browser layout and memory; pairing server keyset pagination with `@tanstack/react-virtual` keeps UI frames crisp.',
    referenceDoc: 'TanStack Virtual — Windowing Large Lists in React'
  },
  {
    id: 'qj3-48',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In React, when should you use **`useReducer`** instead of 5 separate `useState` hooks inside a complex component?',
    options: [
      { id: 'a', text: 'When multiple interrelated fields transition together across complex actions (e.g., multi-step wizard, filter+sort+page reset atomically, or async state machine `IDLE/LOADING/ERROR/READY`).', rationale: 'Centralizing transitions into a pure `(state, action) => nextState` reducer prevents impossible half-updated states and simplifies testing.' },
      { id: 'b', text: 'Whenever you need to persist state globally across browser tabs.', rationale: '`useReducer` is local component state (pair with Context or store for shared state).' },
      { id: 'c', text: 'For every single boolean checkbox (`isOpen`) in the app.', rationale: 'Simple independent flags stay cleaner in `useState`.' },
      { id: 'd', text: 'Because `useState` is deprecated in React 19.', rationale: '`useState` remains fundamental for simple state.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing impossible intermediate states across coupled UI variables.',
    explanation: 'Extracting complex state transitions into a pure `useReducer` eliminates forgotten `setError(null)` / `setPage(1)` synchronization bugs and makes transition logic unit-testable without DOM rendering.',
    referenceDoc: 'React Docs — Extracting State Logic into a Reducer'
  },
  {
    id: 'qj3-49',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In TypeScript + React, what does the **`satisfies`** operator (`const routes = { home: "/", admin: "/admin" } satisfies Record<string, string>;`) give you over annotating `: Record<string, string>` directly?',
    options: [
      { id: 'a', text: 'Validates that every value conforms to `Record<string, string>` WHILE preserving exact literal key autocomplete (`routes.home` type stays `"/"` and unknown `routes.typo` errors at compile time).', rationale: '`: Record<string, string>` widens keys to `string`, losing literal key checking; `satisfies` validates without widening.' },
      { id: 'b', text: 'Strips object keys during runtime minification.', rationale: '`satisfies` is compile-time type checking only.' },
      { id: 'c', text: 'Replaces `as any` casts safely for invalid payloads.', rationale: 'It strictly validates shape without unsafe casting.' },
      { id: 'd', text: 'Auto-generates React Router components.', rationale: 'Provides static TypeScript inference only.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Validate shape conformance WITHOUT losing narrow literal inference.',
    explanation: 'TypeScript 4.9+ `satisfies` catches mismatched values cleanly while retaining exact literal keys and inferred value types for downstream consumers.',
    referenceDoc: 'TypeScript Docs — The satisfies Operator'
  },
  {
    id: 'qj3-50',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In React 19 / modern React apps, why do you pass `ref` vs **`forwardRef`**, and why are DOM callbacks / `useImperativeHandle` used sparingly?',
    options: [
      { id: 'a', text: 'React 19 accepts `ref` directly as a normal function-component prop (removing `forwardRef` boilerplate), and `useImperativeHandle` restricts exposed child APIs cleanly (`focus()`, `scrollIntoView()`) instead of leaking raw DOM nodes.', rationale: 'React 19 simplified `ref` props while keeping declarative props as the primary API over imperative ref handles.' },
      { id: 'b', text: 'Refs trigger automatic network caching.', rationale: 'Refs target DOM elements or non-visual mutable values.' },
      { id: 'c', text: 'Every input field must expose `useImperativeHandle` for `onChange`.', rationale: 'Standard controlled/uncontrolled props handle form values natively.' },
      { id: 'd', text: 'React 19 removed `useRef` altogether.', rationale: '`useRef` remains core; `forwardRef` specifically became unnecessary on new React 19 function components.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'React 19 `ref` as prop simplification + declarative vs imperative escape hatches.',
    explanation: 'React 19 passes `ref` directly to function components (legacy React 18 used `forwardRef`), and `useImperativeHandle` keeps imperative escapes tightly encapsulated.',
    referenceDoc: 'React 19 Release Notes — ref as a Prop'
  },
  {
    id: 'qj3-51',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When handling file downloads or calling protected Spring Boot APIs with **401 Unauthorized** token expiration in Axios / custom `fetch` wrapper, how do you prevent 6 parallel failed dashboard requests from triggering 6 simultaneous `/auth/refresh` calls?',
    options: [
      { id: 'a', text: 'Use a shared **in-flight refresh promise singleton** (`refreshPromise`): when 401 arrives, all concurrent failed requests `await` the single in-progress refresh call before retrying once cleanly.', rationale: 'Single-flight token refresh prevents refresh-token rotation collisions where the 2nd parallel refresh revokes the session!' },
      { id: 'b', text: 'Let every failed request call `/auth/refresh` independently.', rationale: 'With OAuth2 refresh-token rotation enabled, the 2nd concurrent refresh with the old token triggers security token-family revocation and logs the user out!' },
      { id: 'c', text: 'Log the user out immediately without ever calling refresh.', rationale: 'Breaks seamless session renewal.' },
      { id: 'd', text: 'Store raw user password in `sessionStorage` to re-login silently.', rationale: 'Never store plaintext user passwords in browser storage.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Single-flight refresh lock across concurrent 401 responses (critical with Refresh Token Rotation!).',
    explanation: 'Caching one shared `refreshPromise` while queueing concurrent 401 retries avoids refresh-token reuse detection alarms on OAuth2/Spring Authorization Servers.',
    referenceDoc: 'OAuth 2.1 Refresh Token Rotation & Frontend Interceptor Coalescing'
  },
  {
    id: 'qj3-52',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How does **React.lazy(() => import("./AnalyticsPage"))** combined with Vite’s code splitting reduce initial Time-to-Interactive (TTI) on large enterprise portals?',
    options: [
      { id: 'a', text: 'Splits heavy rarely visited pages (charts, PDF viewers, admin settings) into separate on-demand JS chunks downloaded ONLY when the user navigates there, keeping the initial bundle small.', rationale: 'Smaller main JS bundles parse, compile, and hydrate drastically faster on first load.' },
      { id: 'b', text: 'Executes React components inside PostgreSQL.', rationale: 'Bundles stay client-side JS, just split by route/feature.' },
      { id: 'c', text: 'Removes TypeScript types twice.', rationale: 'Code splitting splits bundle files by dynamic `import()`.' },
      { id: 'd', text: 'Turns HTTP requests into GraphQL.', rationale: 'Unrelated to API transport.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Route-level dynamic imports shrinking the critical initial JS bundle.',
    explanation: 'Route- and heavy-widget-level `React.lazy` splitting trims unused chart/editor libraries out of `index.js`, improving LCP and INP on cold loads.',
    referenceDoc: 'React & Vite Docs — Route-Based Code Splitting'
  },
  {
    id: 'qj3-53',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why should you NEVER mutate an array or nested object in React state directly (`items.push(x); setItems(items);`)?',
    options: [
      { id: 'a', text: 'React compares previous and next state with `Object.is`—mutating the same array reference makes `Object.is(prev, next) === true`, so React skips re-rendering AND corrupts previous snapshots/memo checks.', rationale: 'Always create new references (`[...items, x]`, `.map`, `.filter`, or `structuredClone` / Immer) when updating state.' },
      { id: 'b', text: 'JavaScript forbids `.push()` inside functions.', rationale: '`.push()` works in JS; React’s reference-equality diffing misses in-place mutations.' },
      { id: 'c', text: '`setItems(items)` deletes every item in the array.', rationale: 'It silently no-ops or skips child updates.' },
      { id: 'd', text: 'StrictMode converts arrays to Sets automatically.', rationale: 'Array types never change automatically.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Immutability & `Object.is` reference change detection in React state.',
    explanation: 'Immutable updates (`setItems(prev => [...prev, newItem])`) trigger reliable Fiber reconciliation, enable cheap `React.memo` shallow diffs, and prevent subtle stale-ref bugs.',
    referenceDoc: 'React Docs — Updating Arrays & Objects in State'
  },

  // j-d5: SQL, Indexing, Redis Caching & Performance (7 Qs)
  {
    id: 'qj3-54',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When querying JSON documents stored inside a PostgreSQL **`JSONB`** column (`metadata @> \'{"region": "EU"}\'`), which PostgreSQL index type turns sequential scans into millisecond lookups?',
    options: [
      { id: 'a', text: 'A **GIN index** (`CREATE INDEX idx_meta_gin ON events USING GIN (metadata);`, or `jsonb_path_ops` for `@>` containment queries).', rationale: 'GIN (Generalized Inverted Index) indexes nested keys/values inside `JSONB` documents efficiently.' },
      { id: 'b', text: 'A plain default B-Tree index on the entire JSONB blob alone.', rationale: 'Default B-Tree only supports exact whole-document equality `=` or sorting, NOT `@>` containment!' },
      { id: 'c', text: 'A Hash index on primary key `id`.', rationale: 'Primary key index does not index JSONB attributes.' },
      { id: 'd', text: 'PostgreSQL cannot index `JSONB` columns.', rationale: 'GIN indexes on `JSONB` are a flagship PostgreSQL capability.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Recall the specialized PostgreSQL index for `JSONB`, arrays, and full-text search (`tsvector`).',
    explanation: 'Use **GIN** indexes (`jsonb_path_ops` for compact fast `@>` containment, or expression B-Tree indexes on `(metadata->>\'region\')` when equality/sorting on one known key dominates).',
    referenceDoc: 'PostgreSQL Docs — JSONB Indexing (GIN vs Expression B-Tree)'
  },
  {
    id: 'qj3-55',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In PostgreSQL/MySQL, what SQL difference between **`UNION`** and **`UNION ALL`** impacts query speed drastically on large reporting tables?',
    options: [
      { id: 'a', text: '`UNION` performs a costly global deduplication sort/hash pass (`DISTINCT`) across combined rows, whereas `UNION ALL` appends results directly in `O(1)` overhead when duplicates are impossible or unwanted.', rationale: 'Always prefer `UNION ALL` unless duplicate elimination is genuinely required.' },
      { id: 'b', text: '`UNION ALL` drops all NULL rows automatically.', rationale: 'Both keep NULL rows.' },
      { id: 'c', text: '`UNION` locks both tables exclusively.', rationale: 'Both execute read queries; `UNION` simply pays a heavy deduplication sort/hash penalty.' },
      { id: 'd', text: '`UNION ALL` only combines 2 columns max.', rationale: 'Both accept matching column lists.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Hidden deduplication sort/hash overhead.',
    explanation: 'Using `UNION` instead of `UNION ALL` forces unnecessary deduplication memory/temp-disk sorts across combined datasets.',
    referenceDoc: 'SQL Performance — UNION vs UNION ALL'
  },
  {
    id: 'qj3-56',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Compare **Window Functions** (`ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC)`) vs correlated subqueries (`WHERE salary = (SELECT MAX(salary) FROM ... WHERE dept_id = e.dept_id)`) for finding top-N earners per department.',
    options: [
      { id: 'a', text: 'Window functions scan/partition the dataset in a single pass and easily generalize to Top-3 (`rn <= 3`) + ties (`DENSE_RANK`), whereas correlated subqueries trigger repeated nested scans and struggle with Top-N.', rationale: 'Window functions (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `LAG`/`LEAD`) are essential 5-YOE SQL tools.' },
      { id: 'b', text: 'Window functions collapse rows like `GROUP BY` so individual employee IDs disappear.', rationale: 'Unlike `GROUP BY`, Window functions preserve all detail rows while computing group/window ranks.' },
      { id: 'c', text: '`ROW_NUMBER()` and `DENSE_RANK()` produce identical numbers on salary ties.', rationale: '`ROW_NUMBER()` gives `1,2,3` arbitrarily on ties; `RANK()` gives `1,1,3`; `DENSE_RANK()` gives `1,1,2`.' },
      { id: 'd', text: 'PostgreSQL forbids Window functions in CTEs (`WITH ranked AS (...)`).', rationale: 'CTEs + Window functions are the standard SQL idiom for Top-N per group.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Single-pass partitioning + `ROW_NUMBER()` vs `RANK()` vs `DENSE_RANK()`.',
    explanation: 'Wrapping `ROW_NUMBER()` / `DENSE_RANK() OVER (PARTITION BY ... ORDER BY ...)` inside a CTE (`WITH ranked AS (...) SELECT ... WHERE r <= 3`) solves Deloitte Top-N SQL questions cleanly.',
    referenceDoc: 'PostgreSQL Docs — Window Functions'
  },
  {
    id: 'qj3-57',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should an engineer avoid running `CREATE INDEX idx_large ON billion_row_table(status);` without **`CONCURRENTLY`** on a live production PostgreSQL database?',
    options: [
      { id: 'a', text: 'Standard `CREATE INDEX` acquires a `SHARE` lock blocking ALL concurrent `INSERT`, `UPDATE`, and `DELETE` writes for the entire duration of the index build; `CREATE INDEX CONCURRENTLY` allows concurrent writes cleanly.', rationale: 'Blocking writes on a live table for 15 minutes creates a full production outage!' },
      { id: 'b', text: 'Standard `CREATE INDEX` deletes half the table first.', rationale: 'It locks writes cleanly while building, causing application outages.' },
      { id: 'c', text: '`CONCURRENTLY` creates a corrupt non-unique index always.', rationale: 'It builds a valid full index cleanly without write locks (note: requires running outside a multi-statement transaction block, e.g., Flyway non-transactional mode).' },
      { id: 'd', text: '`CREATE INDEX` automatically drops foreign keys.', rationale: 'Foreign keys stay intact.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Non-blocking online DDL (`CREATE INDEX CONCURRENTLY`) in zero-downtime migrations.',
    explanation: 'Always build production PostgreSQL indexes with `CREATE INDEX CONCURRENTLY` (configured outside Flyway’s default single-tx wrapper) so live customer writes never stall.',
    referenceDoc: 'PostgreSQL Docs — Building Indexes Concurrently'
  },
  {
    id: 'qj3-58',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Redis, why is running **`KEYS *`** in production strictly forbidden, and what non-blocking alternative exists?',
    options: [
      { id: 'a', text: 'Redis processes commands single-threadedly, so `KEYS *` scans millions of keys in one blocking call freezing EVERY client; use cursor-based **`SCAN cursor COUNT 100`** incrementally instead.', rationale: '`KEYS *` stalls Redis latency across the entire cluster; `SCAN` yields between small batches.' },
      { id: 'b', text: '`KEYS *` permanently deletes keys matching the glob.', rationale: 'It reads keys, stalling the single-threaded event loop.' },
      { id: 'c', text: '`SCAN` locks PostgreSQL.', rationale: '`SCAN` runs non-blockingly inside Redis.' },
      { id: 'd', text: 'Redis Enterprise disables `SCAN` in favor of `KEYS *`.', rationale: 'Exactly the opposite: `KEYS` is often disabled (`rename-command KEYS ""`) in prod!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Single-threaded Redis event-loop blocking (`O(N)` vs cursor `SCAN`).',
    explanation: 'Never execute `KEYS *` (or giant unbounded `SMEMBERS`/`LRANGE 0 -1` on million-item collections) in production Redis; iterate safely with cursor-based `SCAN` / `SSCAN` / `HSCAN`.',
    referenceDoc: 'Redis Commands — Why SCAN Replaces KEYS in Production'
  },
  {
    id: 'qj3-59',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Compare **Cache-Aside** vs **Write-Through** caching strategies in Spring Boot + Redis.',
    options: [
      { id: 'a', text: 'In **Cache-Aside**, the app reads/populates cache on misses and invalidates/updates around DB writes (caching only actually read keys); in **Write-Through**, writes go synchronously through the cache layer to keep cache warm at the cost of caching cold rarely-read entries and higher write latency.', rationale: 'Cache-Aside keeps Redis focused on hot working sets cleanly; Write-Through adds write latency and caches cold writes unless needed.' },
      { id: 'b', text: 'Write-Through drops writes permanently if Redis restarts.', rationale: 'Write-Through writes synchronously to BOTH cache and backing store (Write-Behind/Write-Back buffers async DB writes with durability risk).' },
      { id: 'c', text: 'Cache-Aside forbids setting TTLs.', rationale: 'Cache-Aside relies heavily on TTL safety nets.' },
      { id: 'd', text: 'PostgreSQL runs inside Redis in Write-Through mode.', rationale: 'They remain separate storage engines.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Contrast lazy Cache-Aside vs synchronous Write-Through vs asynchronous Write-Behind.',
    explanation: 'Know all three patterns crisply: Cache-Aside (app manages miss + afterCommit evict), Write-Through (sync cache + DB write), and Write-Behind (fast async queue flush to DB with durability tradeoffs).',
    referenceDoc: 'Distributed Caching Patterns — Cache-Aside vs Write-Through vs Write-Behind'
  },
  {
    id: 'qj3-60',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When calculating **`COUNT(*)`** over a 50-million-row PostgreSQL table for an admin dashboard summary card, why is `SELECT COUNT(*) FROM events` slow even with a primary key index, and how do teams serve instant counts?',
    options: [
      { id: 'a', text: 'MVCC visibility means PostgreSQL must scan heap/index visibility maps across all 50M rows per transaction snapshot; serve approximate counts from `pg_class.reltuples` or maintain pre-aggregated rollup tables / Redis counters.', rationale: 'MVCC prevents O(1) exact `COUNT(*)` metadata shortcuts across full tables.' },
      { id: 'b', text: 'PostgreSQL stores `COUNT(*)` unsorted on tape.', rationale: 'MVCC per-row visibility checks force full index/table scans.' },
      { id: 'c', text: 'Using `COUNT(1)` instead of `COUNT(*)` makes PostgreSQL `O(1)`.', rationale: '`COUNT(1)` and `COUNT(*)` perform identically in modern PostgreSQL.' },
      { id: 'd', text: 'Adding `ORDER BY id` makes `COUNT(*)` instantaneous.', rationale: '`ORDER BY` doesn’t optimize aggregate counting.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'MVCC visibility prevents constant-time exact `COUNT(*)` in PostgreSQL.',
    explanation: 'Unlike MySQL MyISAM, MVCC databases (PostgreSQL, InnoDB) verify per-tuple visibility. Replace exact full-table `COUNT(*)` on massive UI lists with "Next/Prev" cursor pagination (`limit + 1`) or cached/approximate rollups.',
    referenceDoc: 'PostgreSQL Wiki — Slow Counting & MVCC Visibility'
  }
];
