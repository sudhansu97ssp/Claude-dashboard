import type { ExamQuestion } from '../types/certification';

export const QUESTIONS_J5: ExamQuestion[] = [
  // j-d1: Core Java 17/21 & Concurrency (14 Qs)
  {
    id: 'qj5-01',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'During a Java live coding review, a candidate sorts `List<Transaction>` by `amount` descending, using `(a, b) -> (int) (b.amountCents() - a.amountCents())`.',
    prompt: 'What dangerous bug hides in subtraction-based Java comparators on `long` or large `int` values?',
    options: [
      { id: 'a', text: 'Integer/Long subtraction overflows (`Integer.MIN_VALUE - 1` wraps positive) and `(int)` truncation corrupts large `long` diffs; always use `Comparator.comparingLong(Transaction::amountCents).reversed()` or `Long.compare(b, a)`.', rationale: 'Comparison overflows silently corrupt sorting order and even violate `TimSort` transitivity throwing `IllegalArgumentException: Comparison method violates its general contract`!' },
      { id: 'b', text: 'Lambda syntax forbids subtraction.', rationale: 'Compiles fine—overflows at runtime.' },
      { id: 'c', text: 'Sorting lists mutates keys inside `HashMap`.', rationale: 'Unrelated.' },
      { id: 'd', text: 'Subtraction triggers `StackOverflowError`.', rationale: 'Causes overflow wraparound and contract violation.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Comparator integer overflow + `TimSort` general contract exception.',
    explanation: 'Never subtract two numbers inside a `Comparator`! Use `Integer.compare`, `Long.compare`, or `Comparator.comparingLong(...).reversed()`.',
    referenceDoc: 'Effective Java — Never Use Subtraction in Comparators'
  },
  {
    id: 'qj5-02',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens in Java when iterating over an `ArrayList<Order>` with an enhanced `for (Order o : list)` loop and calling `list.remove(o)` directly inside the loop body?',
    options: [
      { id: 'a', text: 'Throws `ConcurrentModificationException` (fail-fast `modCount` mismatch)—even in a single-threaded method! Use `list.removeIf(predicate)` or `Iterator.remove()`.', rationale: 'Fail-fast iterators detect structural modification outside the `Iterator` itself.' },
      { id: 'b', text: 'Only throws in multi-threaded apps.', rationale: 'Throws reliably even on one single thread.' },
      { id: 'c', text: 'Silently skips the rest of the list cleanly.', rationale: 'Throws `ConcurrentModificationException` on the next `next()` step.' },
      { id: 'd', text: 'Reverses the list order.', rationale: 'Does not reverse order.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Single-threaded fail-fast `ConcurrentModificationException` + Java 8 `removeIf()`.',
    explanation: 'Use `list.removeIf(...)` (which runs cleanly in `O(n)` on `ArrayList`—faster than repeated `Iterator.remove()` shifting!) or build a new filtered list.',
    referenceDoc: 'JDK Collection.removeIf & Fail-Fast Iterators'
  },
  {
    id: 'qj5-03',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Java 17+, why is **`Objects.equals(a, b)`** combined with **`Objects.requireNonNullElse`** safer than calling `a.equals(b)` in business logic?',
    options: [
      { id: 'a', text: '`Objects.equals(a, b)` handles `null` cleanly on either operand without throwing `NullPointerException` (and short-circuits `a == b`), unlike `a.equals(b)` when `a` is `null`.', rationale: 'Eliminates brittle null-check boilerplate cleanly.' },
      { id: 'b', text: '`Objects.equals` converts `String` `"10"` equal to `Integer` `10`.', rationale: 'No cross-type coercion occurs.' },
      { id: 'c', text: '`Objects.equals` performs deep reflection across unimplemented `equals()` classes.', rationale: 'Still delegates to `a.equals(b)` once non-null.' },
      { id: 'd', text: '`requireNonNullElse` executes async.', rationale: 'Executes synchronously.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Null-safe equality without throwing NPE when left operand is null.',
    explanation: '`Objects.equals(a, b)` and `Objects.hash(f1, f2)` simplify clean null-safe domain model helpers.',
    referenceDoc: 'JDK java.util.Objects Javadoc'
  },
  {
    id: 'qj5-04',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-5',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When tuning a multi-threaded **Kafka / Batch Java service** experiencing frequent 4-second Stop-The-World pauses under G1GC (`-XX:MaxGCPauseMillis=200`), what does examining GC logs (`-Xlog:gc*`) showing repeated **"To-space exhausted" / Evacuation Failure** mean?',
    options: [
      { id: 'a', text: 'Heap sizing or allocation rate leaves insufficient free regions in G1GC to copy surviving young/old objects during evacuation—increase heap headroom (`MaxRAMPercentage` / pod memory), lower `InitiatingHeapOccupancyPercent`, or eliminate large retention/humongous buffers.', rationale: 'Evacuation Failure stalls G1GC into expensive single-threaded Full GC fallback pauses.' },
      { id: 'b', text: 'CPU cores are idle.', rationale: 'Heap memory headroom & allocation burst pressure are exhausted.' },
      { id: 'c', text: 'Metaspace is empty.', rationale: 'To-space exhaustion happens inside heap region evacuation.' },
      { id: 'd', text: 'Thread stacks overflowed.', rationale: 'Stack overflow throws `StackOverflowError`, not GC evacuation failure.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Diagnosing G1GC `Evacuation Failure` / `To-space exhausted` in `-Xlog:gc*`.',
    explanation: 'When live object retention approaches container heap limits or humongous `byte[]` arrays fragment regions (`G1HeapRegionSize`), G1 hits To-space exhaustion and falls back to slow Full GC.',
    referenceDoc: 'HotSpot G1GC Troubleshooting — Evacuation Failure'
  },
  {
    id: 'qj5-05',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What is the behavior of **`CompletableFuture.supplyAsync(fn)`** followed by **`.thenApplyAsync(fn2)`** vs **`.thenApply(fn2)`**?',
    options: [
      { id: 'a', text: '`.thenApply(fn2)` may run inline on whichever thread completed the prior stage (or caller thread if already complete), whereas `.thenApplyAsync(fn2, customExecutor)` explicitly dispatches `fn2` onto `customExecutor`.', rationale: 'Pass an explicit executor to `*Async` variants whenever `fn2` runs blocking work so caller threads aren’t hijacked.' },
      { id: 'b', text: '`.thenApplyAsync` ignores exceptions completely.', rationale: 'Exceptions still flow cleanly to downstream stages.' },
      { id: 'c', text: '`.thenApply` runs on a separate remote microservice.', rationale: 'Runs inside the same JVM.' },
      { id: 'd', text: 'Both behave identically when passing custom executors.', rationale: '`.thenApply` does not accept an `Executor` parameter!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Thread ownership in non-Async vs `*Async(fn, executor)` completion stages.',
    explanation: 'Non-async callbacks (`thenApply`, `thenAccept`) execute inline on the completing thread (or immediately on the caller thread if already completed); use `*Async(..., ioExecutor)` when chaining extra I/O work.',
    referenceDoc: 'JDK CompletableFuture Threading Rules'
  },
  {
    id: 'qj5-06',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why should `BigDecimal` equality in Java business tests/assertions use **`compareTo(...) == 0`** rather than **`.equals(...)`**?',
    options: [
      { id: 'a', text: '`BigDecimal.equals()` checks BOTH numeric value AND **scale**, so `new BigDecimal("10.0").equals(new BigDecimal("10.00"))` returns **`false`**! `compareTo()` compares mathematical value cleanly (`0`).', rationale: 'Classic Java financial bug: `10.0` vs `10.00` fails `.equals()` cleanly unless `.compareTo() == 0` is used.' },
      { id: 'b', text: '`BigDecimal` throws `UnsupportedOperationException` on `.equals()`.', rationale: 'Compiles and runs—just compares scale (`2` vs `1`) too.' },
      { id: 'c', text: '`compareTo()` rounds decimals to integers.', rationale: '`compareTo()` preserves exact precision.' },
      { id: 'd', text: 'PostgreSQL changes scale to 0 on every read.', rationale: 'Different DB columns or arithmetic (`divide`, JSON parsing) yield different trailing zero scales cleanly caught by `compareTo`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Notice scale sensitivity (`10.0` vs `10.00`) in `BigDecimal.equals()`.',
    explanation: 'Also never store `BigDecimal` inside a `HashSet` or `HashMap` key unless normalized with `.stripTrailingZeros()`, because `hashCode()` varies with scale too!',
    referenceDoc: 'Effective Java — BigDecimal.equals vs compareTo'
  },
  {
    id: 'qj5-07',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How does **`Collectors.partitioningBy(predicate)`** differ from **`Collectors.groupingBy(classifier)`** when classifying boolean conditions like valid vs invalid records?',
    options: [
      { id: 'a', text: '`partitioningBy` always returns a `Map<Boolean, List<T>>` with BOTH `true` and `false` keys pre-populated (even if one list is empty), whereas `groupingBy` omits keys having zero elements.', rationale: 'Avoids null checks on `map.get(false)` or `map.get(true)` when splitting pass/fail batches.' },
      { id: 'b', text: '`partitioningBy` creates Kafka partitions automatically.', rationale: 'Creates a two-bucket Java `Map<Boolean, ...>`.' },
      { id: 'c', text: '`groupingBy` only accepts `Boolean` predicates.', rationale: '`groupingBy` accepts any non-null key classifier.' },
      { id: 'd', text: '`partitioningBy` throws on empty streams.', rationale: 'Returns `{false=[], true=[]}` cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Guaranteed `{true, false}` keys vs omitted empty keys.',
    explanation: '`partitioningBy` guarantees both boolean keys exist in the returned Map (`Collectors.partitioningBy(Order::isValid, Collectors.counting())`), avoiding `NullPointerException` on empty halves.',
    referenceDoc: 'JDK Collectors.partitioningBy vs groupingBy'
  },
  {
    id: 'qj5-08',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Java `try-catch-finally`, what happens if the `try` block executes `return 1;`, AND the `finally` block executes `return 2;` (or throws an exception)?',
    options: [
      { id: 'a', text: 'The `finally` block’s `return 2` (or thrown exception) **silently overrides and swallows** the `try` block’s `return 1` or exception—which is why returning or throwing uncaught from `finally` is a severe anti-pattern.', rationale: 'Never put `return` inside `finally`; use `try-with-resources` so cleanup failures become suppressed exceptions without masking primary errors.' },
      { id: 'b', text: 'Returns `1` and ignores `finally`.', rationale: '`finally` runs before method exit and overrides abrupt/normal completion.' },
      { id: 'c', text: 'Compiler error in Java 17.', rationale: 'Java compiles it cleanly with at most an IDE warning.' },
      { id: 'd', text: 'Returns `[1, 2]`.', rationale: 'Single return value `2`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Why returning from `finally` silently masks real exceptions.',
    explanation: 'Returning or throwing inside a `finally` block masks earlier exceptions completely. Let `try-with-resources` handle `close()` safely.',
    referenceDoc: 'Java Language Spec — Abrupt Completion of try-finally'
  },
  {
    id: 'qj5-09',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When reading **Java Functional Interfaces** cleanly, what distinguishes **`Function<T, R>`**, **`Predicate<T>`**, **`Consumer<T>`**, and **`Supplier<T>`**?',
    options: [
      { id: 'a', text: '`Function<T,R>` maps `T -> R`; `Predicate<T>` tests `T -> boolean`; `Consumer<T>` accepts `T -> void` side effect; `Supplier<T>` produces `() -> T` lazily.', rationale: 'Matches Stream `map` (Function), `filter` (Predicate), `forEach` (Consumer), and `Optional.orElseGet` (Supplier).' },
      { id: 'b', text: '`Supplier<T>` takes 2 arguments and returns `void`.', rationale: '`BiConsumer` takes 2 args returning void; `Supplier` takes 0 args returning `T`.' },
      { id: 'c', text: '`Predicate<T>` returns `Optional<T>`.', rationale: '`Predicate.test(T)` returns primitive `boolean`.' },
      { id: 'd', text: 'None of them work with lambdas.', rationale: 'All four are `@FunctionalInterface` core building blocks.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Stream & Optional functional signatures.',
    explanation: 'Fluency across `java.util.function` (plus `UnaryOperator<T>` and `BiFunction<T,U,R>`) makes custom retry helpers, strategy registries, and stream compositions crisp.',
    referenceDoc: 'JDK java.util.function Package Summary'
  },
  {
    id: 'qj5-10',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens in Java when an **Immutable `final` class** holds a mutable `Date` field (`private final Date createdAt;`) returned directly by `public Date getCreatedAt() { return createdAt; }`?',
    options: [
      { id: 'a', text: 'Broken encapsulation: callers can invoke `obj.getCreatedAt().setTime(0)` to mutate internal state! Either store `java.time.Instant` (immutable) or return a defensive copy (`new Date(createdAt.getTime())`).', rationale: 'Effective Java Item 50: defensively copy mutable parameters on BOTH constructor entry AND getter exit.' },
      { id: 'b', text: '`final` on `private final Date` prevents calling `.setTime()` at runtime.', rationale: '`final` locks the field pointer, NOT internal mutation of the referenced `Date` object.' },
      { id: 'c', text: 'Java clones `Date` automatically on return.', rationale: 'Java passes object references cleanly—no implicit cloning.' },
      { id: 'd', text: '`Date` is immutable in Java 17.', rationale: '`java.util.Date` remains mutable; `java.time.Instant` is immutable.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Defensive copies on constructor entry + getter exit (or replace `Date` with immutable `Instant`).',
    explanation: 'Replacing legacy `java.util.Date` with `java.time.Instant` removes defensive-copy headaches automatically.',
    referenceDoc: 'Effective Java Item 50 — Make Defensive Copies When Needed'
  },
  {
    id: 'qj5-11',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why is **`ConcurrentSkipListMap`** chosen over wrapping a **`TreeMap`** in `Collections.synchronizedSortedMap` for high-concurrency ordered range queries (`subMap(fromTs, toTs)`)?',
    options: [
      { id: 'a', text: '`ConcurrentSkipListMap` provides scalable lock-free concurrent reads and localized writes while preserving sorted `NavigableMap` range lookups without locking the whole map on every access.', rationale: '`synchronizedSortedMap` serializes every read and write under one global lock and requires manual external locking during iteration.' },
      { id: 'b', text: '`ConcurrentSkipListMap` skips sorting keys.', rationale: 'It maintains full `NavigableMap` sorted key ordering.' },
      { id: 'c', text: '`TreeMap` is already lock-free thread-safe.', rationale: '`TreeMap` is unsynchronized.' },
      { id: 'd', text: '`ConcurrentSkipListMap` runs `O(1)` for all operations.', rationale: 'Skip-list lookups run `O(log n)` cleanly with high concurrency.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Concurrent thread-safe `NavigableMap` equivalent of `TreeMap`.',
    explanation: 'Know the concurrent counterparts: `HashMap -> ConcurrentHashMap`, `TreeMap -> ConcurrentSkipListMap`, `TreeSet -> ConcurrentSkipListSet`.',
    referenceDoc: 'JDK ConcurrentSkipListMap Javadoc'
  },
  {
    id: 'qj5-12',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Java 21 **String / Switch / Instanceof** modernization, how does `if (obj instanceof String s && !s.isBlank())` work safely?',
    options: [
      { id: 'a', text: 'Pattern matching for `instanceof` binds `s` strictly in scope when `obj instanceof String` is true (never `null`), allowing immediate short-circuit `&& !s.isBlank()` without redundant `(String) obj` casts.', rationale: 'Eliminates explicit casts and narrows variable scope via flow scoping.' },
      { id: 'b', text: 'If `obj` is `null`, `s` binds to `""` empty string.', rationale: '`null instanceof String` always evaluates to `false`, skipping the right-hand side cleanly.' },
      { id: 'c', text: 'Requires `||` instead of `&&`.', rationale: 'With `||`, `s` wouldn’t be definitely assigned when the left condition was false (`Compile error`!).' },
      { id: 'd', text: 'Creates a copy of `obj` on disk.', rationale: 'Zero copy—simply flow-typed binding.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Flow-scoped pattern variable `s` with short-circuit `&&`.',
    explanation: 'Pattern variables work in `&&` expressions (and negative early-return guards `if (!(obj instanceof Order o)) return;`, keeping `o` in scope for the rest of the method!).',
    referenceDoc: 'JEP 394 — Pattern Matching for instanceof'
  },
  {
    id: 'qj5-13',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What causes a **Livelock** vs a **Deadlock** in concurrent Java systems?',
    options: [
      { id: 'a', text: 'In **Deadlock**, threads wait blocked forever holding cyclic locks (0% CPU progress); in **Livelock**, threads remain actively running (`RUNNABLE`) repeatedly yielding/retrying symmetrically in response to each other without making forward progress (spinning CPU).', rationale: 'Adding randomized backoff/jitter (e.g., `tryLock` with random delay) resolves livelocks cleanly.' },
      { id: 'b', text: 'Livelocks occur only inside SQL databases while Deadlocks occur only in React.', rationale: 'Both occur in threads and distributed protocols.' },
      { id: 'c', text: 'Deadlocks burn 100% CPU busy loops.', rationale: 'Blocked monitor deadlocks consume ~0% CPU; livelocks/spin-waits burn CPU.' },
      { id: 'd', text: 'Deadlocks automatically recover after 1 second.', rationale: 'JVM monitor deadlocks remain stuck permanently until killed (`jcmd` reports them).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Blocked passive waiting (Deadlock) vs active futile ping-pong retrying (Livelock).',
    explanation: 'When avoiding deadlocks with `lock.tryLock()` + `unlock()` loops, always introduce small random backoff jitter so competing threads don’t livelock retrying identically.',
    referenceDoc: 'Java Concurrency — Deadlock vs Livelock vs Starvation'
  },
  {
    id: 'qj5-14',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Which tool ships inside modern JDK 17/21 with `< 1%` continuous overhead to profile CPU hotspots, memory allocation sites, and Virtual Thread pinning in production?',
    options: [
      { id: 'a', text: '**JDK Flight Recorder (`JFR`)** (`jcmd <pid> JFR.start` / `jdk.VirtualThreadPinned` event), analyzed cleanly in JDK Mission Control.', rationale: 'JFR records low-overhead continuous JVM telemetry including allocations, GC pauses, lock contention, and Virtual Thread pinning events.' },
      { id: 'b', text: 'Attaching an interactive IntelliJ breakpoint debugger to a live Kubernetes prod pod.', rationale: 'Remote JDWP debuggers freeze threads across users and expose critical security risks.' },
      { id: 'c', text: '`System.out.println` timestamps around every line.', rationale: 'Adds synchronous I/O lock contention across `PrintStream`!' },
      { id: 'd', text: 'Running `mvn test` inside production.', rationale: 'Never run dev test builds in live production.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Ultra-low-overhead built-in JVM production profiler (`<1%`).',
    explanation: 'JDK Flight Recorder (`JFR`) + `jcmd` gives safe <1% overhead production profiling—even detecting `jdk.VirtualThreadPinned` stack traces automatically.',
    referenceDoc: 'Oracle JDK — Java Flight Recorder (JFR) Production Profiling'
  },

  // j-d2: Spring Boot 3, Security & Data JPA (16 Qs)
  {
    id: 'qj5-15',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Spring Boot 3, how does configuring **`@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)`** compare cleanly with **`@AutoConfigureMockMvc`** + **`MockMvc`**?',
    options: [
      { id: 'a', text: '`MockMvc` tests Spring MVC DispatcherServlet + Security FilterChain fast without starting an embedded Tomcat socket; `RANDOM_PORT` + `TestRestTemplate`/`WebTestClient` spins up a real HTTP servlet port (needed for full end-to-end network/cookie/Tomcat behavior).', rationale: 'Pick fast `MockMvc` (`@WebMvcTest` / full context) for rapid API/validation checks and `RANDOM_PORT` + Testcontainers for real end-to-end servlet tests.' },
      { id: 'b', text: '`RANDOM_PORT` skips running Spring Security filters.', rationale: 'Both execute Spring Security FilterChain cleanly.' },
      { id: 'c', text: '`MockMvc` binds to port 80 publicly.', rationale: '`MockMvc` runs in-memory without opening OS TCP ports.' },
      { id: 'd', text: '`TestRestTemplate` runs only inside browsers.', rationale: '`TestRestTemplate` runs in JUnit JVM integration tests.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'In-process servlet simulation (`MockMvc`) vs real embedded TCP HTTP server (`RANDOM_PORT`).',
    explanation: 'Also note transaction differences: with `RANDOM_PORT`, HTTP requests execute on Tomcat worker threads separate from the JUnit test thread, so `@Transactional` on the test method will NOT roll back data saved by the endpoint!',
    referenceDoc: 'Spring Boot Testing — MockMvc vs RANDOM_PORT'
  },
  {
    id: 'qj5-16',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why does adding **`@Transactional(timeout = 5)`** (or JDBC statement timeouts) protect database resilience on unpredictable search/report endpoints?',
    options: [
      { id: 'a', text: 'Caps how long a runaway slow query or lock-waiting transaction can pin a Hikari connection and worker thread before failing cleanly (`TransactionTimedOutException`).', rationale: 'Bounded transaction and query timeouts prevent slow endpoints from causing cascading Hikari pool exhaustion.' },
      { id: 'b', text: 'Speeds up slow joins by 5x automatically.', rationale: 'Enforces a failure ceiling rather than tuning execution plans.' },
      { id: 'c', text: 'Retries the query 5 times in a row.', rationale: 'Specifies seconds before timeout cancellation, not retry count.' },
      { id: 'd', text: 'Forces PostgreSQL to drop indexes.', rationale: 'Does not modify DDL.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing runaway queries from pinning DB connections forever.',
    explanation: 'Combine Spring `@Transactional(timeout = ...)` with PostgreSQL `statement_timeout` and `lock_timeout` so degraded queries fail cleanly within SLA.',
    referenceDoc: 'Spring Transactions & PostgreSQL Timeouts'
  },
  {
    id: 'qj5-17',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When creating a Spring Boot **Graceful Shutdown** configuration for Kubernetes rolling updates, which two `application.yml` properties ensure active in-flight HTTP requests finish cleanly before Tomcat closes?',
    options: [
      { id: 'a', text: '`server.shutdown: graceful` and `spring.lifecycle.timeout-per-shutdown-phase: 30s` (paired with K8s `terminationGracePeriodSeconds >= 40s` + readiness probe removal/preStop sleep).', rationale: 'Graceful shutdown stops accepting new requests while allowing active in-flight requests up to 30s to complete cleanly.' },
      { id: 'b', text: '`server.shutdown: immediate` and `spring.jpa.open-in-view: true`.', rationale: 'Immediate shutdown kills active requests mid-flight returning HTTP 502s.' },
      { id: 'c', text: '`spring.main.lazy-initialization: true`.', rationale: 'Lazy init delays startup bean creation; unrelated to SIGTERM shutdown draining.' },
      { id: 'd', text: '`logging.level.root: OFF`.', rationale: 'Suppresses diagnostic logs.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Graceful SIGTERM draining in Spring Boot 2.3+/3.x.',
    explanation: 'Without `server.shutdown: graceful`, Kubernetes `SIGTERM` drops in-flight HTTP calls with 502 Bad Gateway during every deploy!',
    referenceDoc: 'Spring Boot Reference — Graceful Shutdown'
  },
  {
    id: 'qj5-18',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'A developer writes a Spring Data JPA repository returning **`Stream<Invoice> streamAllByStatus(Status s)`** to export 1M rows without OOMing.',
    prompt: 'What TWO mandatory requirements apply whenever a Spring Data JPA query returns a `Stream<T>`?',
    options: [
      { id: 'a', text: 'Wrap the caller in an active **`@Transactional(readOnly = true)`** AND consume the stream inside **`try (Stream<Invoice> s = ...)`** so the underlying JDBC ResultSet cursor closes (and set `HINT_FETCH_SIZE` for PostgreSQL cursor streaming!).', rationale: 'Without `try-with-resources`, DB cursors leak connections; without `@Transactional`, the transaction closes before streaming starts; without PostgreSQL fetchSize + autoCommit=false, Postgres JDBC buffers all 1M rows in RAM!' },
      { id: 'b', text: 'Use `parallelStream()` across random threads on the JDBC `Stream<Invoice>`.', rationale: 'Hibernate Session & JDBC ResultSets are NOT thread-safe!' },
      { id: 'c', text: 'Call `.toList()` first before iterating.', rationale: 'Materializing 1M entities into a `List` defeats streaming and triggers OOM.' },
      { id: 'd', text: 'Turn `open-in-view=true` and omit `@Transactional`.', rationale: 'Throws `InvalidDataAccessApiUsageException: You\'re trying to execute a streaming query method without a surrounding transaction`!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Spring Data `Stream<T>`: `@Transactional` + `try-with-resources` + JDBC fetch size.',
    explanation: 'Streaming 1M rows safely via JPA requires `@Transactional(readOnly = true)` + `try-with-resources` + `HINT_FETCH_SIZE` (and periodic `entityManager.detach()`/`clear()` so Hibernate L1 cache doesn’t retain all 1M streamed rows!).',
    referenceDoc: 'Spring Data JPA — Streaming Query Results Safely'
  },
  {
    id: 'qj5-19',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Spring Boot 3, why does using **Java `record` DTOs** (`record CreateOrderDto(@NotBlank String sku, @Min(1) int qty) {}`) work cleanly with Jackson and Jakarta Validation?',
    options: [
      { id: 'a', text: 'Spring Boot registers `ParameterNamesModule` for canonical record constructors, Jackson maps JSON directly into immutable records, and `@NotBlank`/`@Min` validate constructor parameters/fields seamlessly.', rationale: 'Immutable DTO records slash Lombok boilerplate while keeping REST contracts explicit and thread-safe (note: never use `record` for mutable JPA `@Entity` classes!).' },
      { id: 'b', text: 'Java records also make great JPA `@Entity` classes.', rationale: 'JPA entities CANNOT be Java `record`s because Hibernate requires mutable no-arg constructors/proxies and setters!' },
      { id: 'c', text: 'Records require manual `@JsonCreator` annotations on every field in Spring Boot 3.', rationale: 'Jackson 2.12+ + Spring Boot deserializes records automatically without extra annotations.' },
      { id: 'd', text: 'Records bypass Bean Validation.', rationale: 'Validation annotations run normally on record components.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Records = awesome for Spring DTOs & ConfigProperties; forbidden for JPA `@Entity`!',
    explanation: 'Use Java `record`s for API Request/Response DTOs and `@ConfigurationProperties`, while keeping mutable non-final classes with protected no-arg constructors for JPA `@Entity`.',
    referenceDoc: 'Spring Boot 3 + Java 21 Records (DTOs vs Entities)'
  },
  {
    id: 'qj5-20',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the scope lifecycle of a standard Spring **`@Service`** bean by default, and what happens if a developer stores `private int currentUserCartCount;` as a mutable instance field inside that `@Service`?',
    options: [
      { id: 'a', text: 'Default scope is **`SINGLETON`** (one shared instance per `ApplicationContext`), so storing mutable request state in an instance field creates thread-safety race conditions and cross-user data corruption!', rationale: 'Keep Spring `@Service`, `@Controller`, and `@Repository` beans strictly **stateless**!' },
      { id: 'b', text: 'Default scope is **`REQUEST`**, so every HTTP call gets a fresh instance.', rationale: 'Request scope requires explicit `@RequestScope`; default is Singleton.' },
      { id: 'c', text: 'Spring clones `@Service` instances per Tomcat thread automatically.', rationale: 'All Tomcat worker threads share the exact same Singleton bean instance.' },
      { id: 'd', text: 'Spring disables concurrent requests to any `@Service` with instance fields.', rationale: 'No locking occurs—threads corrupt shared state silently.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Default `SINGLETON` scope + stateless bean rule.',
    explanation: 'Spring services/controllers are Singletons shared across all concurrent request threads—keep mutable per-request state strictly inside local method variables or parameters.',
    referenceDoc: 'Spring Framework — Bean Scopes & Stateless Services'
  },
  {
    id: 'qj5-21',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When customizing Spring Boot **Jackson** formatting (`Instant` timestamps, hiding `null` fields conditionally, pretty printing), why should you inject a **`Jackson2ObjectMapperBuilderCustomizer`** bean instead of calling `@Bean @Primary ObjectMapper customMapper() { return new ObjectMapper(); }`?',
    options: [
      { id: 'a', text: '`Jackson2ObjectMapperBuilderCustomizer` extends Spring Boot’s auto-configured `ObjectMapper` safely (preserving `JavaTimeModule`, `ParameterNamesModule`, ProblemDetail mix-ins, and YAML configs), whereas replacing `ObjectMapper` directly wipes out Boot defaults!', rationale: 'Customizers tweak only what you specify without breaking Boot’s built-in modules.' },
      { id: 'b', text: 'Defining `@Bean ObjectMapper` throws `StackOverflowError`.', rationale: 'It disables Boot’s `JacksonAutoConfiguration` (`@ConditionalOnMissingBean`), stripping `JavaTimeModule` etc.' },
      { id: 'c', text: '`Jackson2ObjectMapperBuilderCustomizer` runs only in tests.', rationale: 'Applies globally to Spring Boot’s `ObjectMapper`.' },
      { id: 'd', text: 'Spring Boot 3 removed `ObjectMapper` customization.', rationale: '`Jackson2ObjectMapperBuilderCustomizer` is the clean recommended hook.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Extending Boot auto-config (`Customizer`) vs wiping `@ConditionalOnMissingBean`.',
    explanation: 'Notice how `@ConditionalOnMissingBean` works in Spring Boot: returning raw `new ObjectMapper()` replaces Boot’s entire auto-configured setup; prefer `Jackson2ObjectMapperBuilderCustomizer` (or `application.yml` `spring.jackson.*` properties).',
    referenceDoc: 'Spring Boot Docs — Customize the Jackson ObjectMapper Safely'
  },
  {
    id: 'qj5-22',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Spring Security 6, what is the difference between **`hasAuthority("SCOPE_orders.write")`** / **`hasRole("ADMIN")`** and how do HTTP method/path rules in `authorizeHttpRequests` evaluate?',
    options: [
      { id: 'a', text: '`hasRole("ADMIN")` automatically prepends `"ROLE_"` to check `"ROLE_ADMIN"`, whereas `hasAuthority("...")` checks the exact literal string—and `authorizeHttpRequests` evaluates rules **top-to-bottom**, first match wins!', rationale: 'Order specific allow/role rules ABOVE broad `.anyRequest().authenticated()` / `.denyAll()` rules, and note rules execute top-down!' },
      { id: 'b', text: 'Specific URL rules placed *below* `.anyRequest().authenticated()` override earlier catch-alls.', rationale: 'Spring Security throws an error or matches first-to-last, so `.anyRequest()` MUST come last.' },
      { id: 'c', text: '`hasAuthority("ADMIN")` prepends `"ROLE_"` automatically.', rationale: 'Only `hasRole()` prepends `ROLE_`; `hasAuthority()` matches literally.' },
      { id: 'd', text: 'Rules evaluate from bottom to top.', rationale: 'Rules evaluate strictly top-to-bottom.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`ROLE_` prefix distinction + top-to-bottom matcher ordering.',
    explanation: 'Remember `requestMatchers` are evaluated sequentially in declaration order—always place specific public endpoints (`/actuator/health`, `/error`) above `.anyRequest().authenticated()`, and end with `.anyRequest().denyAll()` in high-security APIs.',
    referenceDoc: 'Spring Security 6 — Authorize HttpServletRequests Ordering'
  },
  {
    id: 'qj5-23',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should `/error` in Spring Boot (`BasicErrorController` / ProblemDetail fallback) allow clean authorization flow or careful configuration in Spring Security 6 so unauthenticated/500 errors don’t unexpectedly turn into misleading `401 Unauthorized` masks?',
    options: [
      { id: 'a', text: 'By default when a controller throws an unhandled error and forwards internally to `DispatcherType.ERROR` (`/error`), Spring Security intercepts the internal forward unless `ERROR` dispatch or `/error` is permitted—masking real 404/500 diagnostics behind 401/403!', rationale: 'In Spring Security 6, `shouldFilterAllDispatcherTypes(false)` / permitting `DispatcherType.ERROR` avoids masking backend 500/400 details as 401/403 (while keeping error body sanitized cleanly).' },
      { id: 'b', text: '`/error` automatically drops database tables.', rationale: 'Never touches database tables.' },
      { id: 'c', text: 'Spring Security 6 forbids `@RestControllerAdvice`.', rationale: '`@RestControllerAdvice` intercepts controller exceptions cleanly *before* forwarding to `/error`.' },
      { id: 'd', text: '`/error` exposes environment variables by default.', rationale: 'That’s `/actuator/env` if misconfigured; `/error` handles fallback Servlet error dispatches.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Servlet `DispatcherType.ERROR` interception trap in Spring Security 6.',
    explanation: 'Both handling exceptions cleanly in `@RestControllerAdvice` AND permitting `DispatcherType.ERROR` safely ensures real 400/404/500 status semantics aren’t accidentally replaced by `401/403` when filter exceptions occur.',
    referenceDoc: 'Spring Security 6 — DispatcherType Authorization'
  },
  {
    id: 'qj5-24',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Spring Data JPA, what happens when **`EntityNotFoundException`** or **`NoSuchElementException`** occurs if you write `repo.findById(id).orElseThrow()` vs a custom domain `ResourceNotFoundException` mapped to `404`?',
    options: [
      { id: 'a', text: 'Plain `orElseThrow()` throws `NoSuchElementException`, which falls through to a **500 Internal Server Error** unless mapped, whereas throwing a typed `OrderNotFoundException(id)` mapped in `@RestControllerAdvice` cleanly returns **404 Not Found** (`ProblemDetail`).', rationale: 'Never return HTTP 500 for normal client "record not found" lookups—alerts trigger on 5xx spikes!' },
      { id: 'b', text: 'Spring Boot maps `NoSuchElementException` automatically to 404.', rationale: 'Unhandled `NoSuchElementException` defaults to `500`!' },
      { id: 'c', text: 'HTTP 404 crashes React Query permanently.', rationale: '404 cleanly informs clients the ID doesn’t exist without triggering 5xx ops alerts.' },
      { id: 'd', text: 'PostgreSQL automatically inserts a blank row on `orElseThrow()`.', rationale: 'Reads never insert rows.' }
    ],
    correctOptionIds: ['a'],
    nudge: '4xx client lookup miss vs 5xx server outage alerts!',
    explanation: 'SRE dashboards page on HTTP 5xx rates—always map domain "not found" exceptions cleanly to `404 Not Found` and domain conflicts to `409 Conflict` via `@RestControllerAdvice`.',
    referenceDoc: 'REST Error Semantics — 404 vs 500 Monitoring Impact'
  },
  {
    id: 'qj5-25',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do you handle **OptimisticLockingFailureException** (`ObjectOptimisticLockingFailureException` from `@Version`) cleanly in a high-concurrency REST `PATCH` endpoint?',
    options: [
      { id: 'a', text: 'Either retry idempotent/safe domain adjustments cleanly with bounded jitter (e.g., `@Retryable(retryFor = OptimisticLockingFailureException.class, maxAttempts = 3)` around the fresh transaction boundary) OR return **`409 Conflict`** (`ProblemDetail` / `If-Match` `412`) so the client refreshes latest version.', rationale: 'Crucial: `@Retryable` MUST wrap *outside* `@Transactional` so the retry starts a fresh transaction and re-reads current DB `@Version`!' },
      { id: 'b', text: 'Put `@Retryable` inside the same `@Transactional` method without opening a new transaction.', rationale: 'Retrying inside the stale L1 persistence context re-uses the stale old `@Version` entity and fails every single retry!' },
      { id: 'c', text: 'Delete the `@Version` column from the table.', rationale: 'Re-introduces silent lost updates.' },
      { id: 'd', text: 'Return `200 OK` and discard the user’s save silently.', rationale: 'Silent data loss is unacceptable.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Retrying `@Version` conflicts requires a **fresh transaction & fresh SELECT** outside `@Transactional`!',
    explanation: 'Either bounce stale client edits with `409 Conflict` (`ETag`/`@Version` mismatch) OR execute `@Retryable` **outside** `@Transactional` (`@Order` higher) so every retry opens a clean L1 session and re-reads latest version.',
    referenceDoc: 'Spring + JPA — Retrying OptimisticLockingFailureException'
  },
  {
    id: 'qj5-26',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When injecting a custom Spring AOP Aspect (`@Aspect @Component`) to log execution timing on `@Service` methods, why must you NEVER mutate `ProceedingJoinPoint.proceed()` return values blindly or log sensitive method arguments (passwords, SSNs, tokens)?',
    options: [
      { id: 'a', text: 'Logging raw `pjp.getArgs()` leaks PII/credentials into log aggregators in clear text, and skipping/forgetting `return pjp.proceed()` breaks service return values completely.', rationale: 'Audit aspects must mask/omit sensitive payloads and always propagate `pjp.proceed()` return values and exceptions cleanly (note: Spring Boot 3 Micrometer `@Observed` handles timing/tracing cleanly out of the box!).' },
      { id: 'b', text: 'Spring AOP automatically strips all `String` arguments before entering `@Around`.', rationale: 'Raw args reach `@Around` unchanged.' },
      { id: 'c', text: '`@Aspect` classes replace `DispatcherServlet`.', rationale: 'Aspects weave proxies around matching beans.' },
      { id: 'd', text: 'Returning `null` from `@Around` automatically returns the real object.', rationale: 'Caller receives `null` and fails with NPE!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Avoid blind `Arrays.toString(pjp.getArgs())` PII leaks in logging aspects.',
    explanation: 'Prefer Spring Boot 3 / Micrometer `@Observed` over homegrown timing `@Aspect`s—and never dump raw method arguments into logs without PII allowlisting.',
    referenceDoc: 'Spring Boot 3 Observability — @Observed & PII Logging Hygiene'
  },
  {
    id: 'qj5-27',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What causes a **BeanCreationException / Circular Dependency** vs **NoUniqueBeanDefinitionException** when Spring injects interfaces?',
    options: [
      { id: 'a', text: '`NoUniqueBeanDefinitionException` occurs when 2+ beans implement the same interface (e.g., `StripeClient` and `AdyenClient` both implement `PaymentClient`) without `@Primary`, `@Qualifier`, or constructor param matching; Circular dependency occurs when Bean A injects B which injects A.', rationale: 'Use `@Qualifier` or `Map<String, PaymentClient>` collection injection for multi-implementation interfaces cleanly.' },
      { id: 'b', text: '`NoUniqueBeanDefinitionException` means zero beans implement the interface.', rationale: 'Zero beans throws `NoSuchBeanDefinitionException`; 2+ beans throws `NoUniqueBeanDefinitionException`.' },
      { id: 'c', text: 'Setting `@Primary` on BOTH beans fixes `NoUniqueBeanDefinitionException`.', rationale: 'Two `@Primary` beans still throw `NoUniqueBeanDefinitionException` ("more than one primary bean found").' },
      { id: 'd', text: 'Interfaces cannot be injected in Spring Boot 3.', rationale: 'Injecting interfaces is fundamental Spring DI.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`NoSuchBean...` (0 found) vs `NoUniqueBean...` (2+ found without `@Primary`/`@Qualifier`).',
    explanation: 'Resolve multi-bean interfaces intentionally via `@Qualifier`, `@Primary` (only one default), `@ConditionalOnProperty`, or `Map<String, Interface>` strategy injection.',
    referenceDoc: 'Spring Framework — @Primary & @Qualifier Disambiguation'
  },
  {
    id: 'qj5-28',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Spring Boot, what does enabling **P6Spy** or **`datasource-proxy`** in local/staging tests reveal immediately that `spring.jpa.show-sql=true` hides?',
    options: [
      { id: 'a', text: 'Shows **actual bound parameter values**, **exact JDBC batch sizes**, connection acquisition delays, and total query counts per request—so N+1 and unbatched inserts cannot hide!', rationale: '`show-sql=true` prints unformatted `?` placeholders to stdout without timing or batch counts; `datasource-proxy` / Hypersistence Utils `SQLStatementCountValidator` asserts query counts directly in JUnit!' },
      { id: 'b', text: '`datasource-proxy` compresses production PostgreSQL tables.', rationale: 'It logs/counts JDBC statements cleanly during dev/testing.' },
      { id: 'c', text: '`show-sql=true` fails JUnit tests automatically on N+1.', rationale: '`show-sql` only prints text—automated `assertSelectCount(1)` via `datasource-proxy` catches regressions in CI!' },
      { id: 'd', text: 'P6Spy replaces Hibernate ORM.', rationale: 'Wraps JDBC `DataSource` transparently.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Automated N+1 regression detection in CI (`SQLStatementCountValidator` / `datasource-proxy`).',
    explanation: 'Deloitte leads love hearing how you *prevent* N+1 regressions automatically in CI: using `datasource-proxy` (`SQLStatementCountValidator.assertSelectCount(2)`) inside JUnit integration tests!',
    referenceDoc: 'Vlad Mihalcea — Asserting SQL Statement Counts in CI Tests'
  },
  {
    id: 'qj5-29',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When exposing file upload endpoints (`MultipartFile`) in Spring Boot 3, which two security/stability protections prevent DoS and path-traversal attacks?',
    options: [
      { id: 'a', text: 'Enforce strict `max-file-size` / `max-request-size`, NEVER trust `file.getOriginalFilename()` as a filesystem path (generate UUID storage keys), and inspect magic bytes/MIME allowlists rather than trusting `.pdf` extension strings.', rationale: 'Attackers pass `../../etc/passwd` in `OriginalFilename` or upload malware disguised as `.png` extensions.' },
      { id: 'b', text: 'Write `file.transferTo(new File("/uploads/" + file.getOriginalFilename()))` directly.', rationale: 'Vulnerable to `../` path traversal overwriting server binaries!' },
      { id: 'c', text: 'Set `max-file-size: -1` (unlimited) so large videos upload cleanly.', rationale: 'Unlimited uploads invite disk/memory DoS outages.' },
      { id: 'd', text: 'Serve uploaded HTML/SVG files inline from the exact same API origin with no `Content-Disposition: attachment`.', rationale: 'Serving inline SVG/HTML on your API domain lets attackers run stored XSS against your users!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'UUID storage keys (vs `OriginalFilename` path traversal) + separate static bucket/Content-Disposition.',
    explanation: 'Generate opaque UUID object keys in S3/Blob storage (never trusting `getOriginalFilename()`), validate magic bytes & byte ceilings, and serve downloads from isolated CDN/S3 signed URLs with `Content-Disposition: attachment`.',
    referenceDoc: 'OWASP File Upload Cheat Sheet'
  },
  {
    id: 'qj5-30',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Spring Data JPA, when fetching entities containing soft-deleted rows across an entire microservice, how does Hibernate 6’s **`@SQLRestriction("deleted_at IS NULL")`** (replacing deprecated `@Where`) behave on native SQL queries vs JPQL?',
    options: [
      { id: 'a', text: '`@SQLRestriction` automatically appends `deleted_at IS NULL` to Hibernate JPQL/entity/association loads, yet **does NOT automatically filter raw `@Query(..., nativeQuery = true)` SQL**—so native analytics queries must include `deleted_at IS NULL` explicitly.', rationale: 'Knowing that Hibernate filters/restrictions don’t touch native SQL queries avoids subtle compliance/soft-delete leaks.' },
      { id: 'b', text: '`@SQLRestriction` rewrites manual `psql` terminal commands too.', rationale: 'Applies strictly within Hibernate ORM entity/JPQL generation.' },
      { id: 'c', text: 'Converts `DELETE` into `DROP TABLE`.', rationale: 'Pair `@SQLRestriction` with `@SQLDelete` if using repository `delete()` for soft-deletes.' },
      { id: 'd', text: 'Throws an exception on `findById`.', rationale: 'Correctly filters out soft-deleted rows on `findById`/`findAll`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Hibernate `@SQLRestriction` vs raw `nativeQuery = true`.',
    explanation: 'Remember both `@SQLDelete` + `@SQLRestriction("deleted_at IS NULL")` (Hibernate 6.3+) AND the caveat that `nativeQuery = true` bypasses Hibernate restrictions unless explicit SQL filters or PostgreSQL Views/RLS apply.',
    referenceDoc: 'Hibernate 6.3+ Docs — @SQLRestriction & Soft Deletes'
  },

  // j-d3: Microservices, REST & Event-Driven Kafka (12 Qs)
  {
    id: 'qj5-31',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Kafka, what happens when a producer has **`retries > 0`** and **`max.in.flight.requests.per.connection = 5`** WITHOUT **`enable.idempotence=true`**?',
    options: [
      { id: 'a', text: 'Batch #1 can fail transiently while Batch #2 succeeds, and Batch #1’s retry arrives AFTER Batch #2—**reordering messages** within the partition and risking duplicates! Setting `enable.idempotence=true` prevents both duplicates and out-of-order retries even with `max.in.flight=5`.', rationale: 'Kafka’s idempotent producer attaches monotonic sequence numbers per partition so brokers preserve exact order and deduplicate retries with `max.in.flight <= 5`!' },
      { id: 'b', text: 'Kafka automatically encrypts partition keys.', rationale: 'Unrelated to encryption.' },
      { id: 'c', text: 'All 5 requests merge into 1 topic automatically.', rationale: 'Independent batches per partition.' },
      { id: 'd', text: '`enable.idempotence=true` restricts `max.in.flight` to `0`.', rationale: 'Kafka idempotent producers support up to `5` pipelined in-flight requests cleanly (default since Kafka 3.0+!).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Pipelined producer retries + sequence numbers (`enable.idempotence=true`, default in Kafka 3+).',
    explanation: 'Since Kafka 3.0+, `enable.idempotence=true` and `acks=all` are defaults specifically so pipelined retries (`max.in.flight <= 5`) never duplicate or reorder within a partition.',
    referenceDoc: 'Apache Kafka Docs — Idempotent Producer Sequence Numbers'
  },
  {
    id: 'qj5-32',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When implementing a **Dead Letter Topic (`.DLT`)** replay workflow in Spring Boot operations, what critical check MUST happen before blindly re-injecting 5,000 DLT messages back into the primary topic?',
    options: [
      { id: 'a', text: 'Diagnose & fix the underlying bug/schema mismatch first, inspect whether stale DLT events would overwrite **newer** state already processed for the same `entityId` (out-of-order replay hazard!), and retain correlation/exception headers.', rationale: 'Blindly replaying a 2-day-old `OrderCreated` DLT event AFTER `OrderCancelled` already processed corrupts current order state unless version/timestamp checks guard consumers!' },
      { id: 'b', text: 'Clear the database before every DLT replay.', rationale: 'Production databases hold active customer records.' },
      { id: 'c', text: 'Change `group.id` to random UUIDs on every restart.', rationale: 'Breaks offset persistence.' },
      { id: 'd', text: 'Delete all DLT headers so provenance disappears.', rationale: 'Headers hold the exact `kafka_dlt-exception-stacktrace` needed for triage.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Stale DLT replay hazard: don’t let an old DLT event overwrite newer state!',
    explanation: 'Guard consumers with optimistic versions or `eventTimestamp > entity.lastEventTimestamp` checks before replaying DLT records so delayed events never regress newer state.',
    referenceDoc: 'Event-Driven Operations — Safe DLT Replay Governance'
  },
  {
    id: 'qj5-33',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-5',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'A microservices architect notices a **Hot Partition Key** problem in Kafka: 75% of daily e-commerce events belong to ONE giant enterprise tenant (`tenantId = "mega-corp"`), saturating Partition #2 while Partitions 0, 1, 3–11 sit mostly idle.',
    prompt: 'How do you fix this Kafka hot-partition skew when per-order FIFO ordering is still required?',
    options: [
      { id: 'a', text: 'Partition by a finer-grained key that still preserves needed entity ordering (e.g., `orderId` or `accountId` rather than coarse `tenantId`), or use salted composite sub-keys (`tenantId#shard(0..N)`) when global tenant order isn’t strictly required.', rationale: 'Finer aggregate keys (`orderId` / `userId`) distribute mega-tenant traffic smoothly across all partitions while keeping entity-level FIFO ordering intact.' },
      { id: 'b', text: 'Shrink the topic down to 1 partition total.', rationale: 'Forces 100% of all tenants onto one bottleneck partition.' },
      { id: 'c', text: 'Double Kubernetes consumer pods without changing the key.', rationale: 'Still only 1 consumer can read Partition #2!' },
      { id: 'd', text: 'Disable producer keys completely even though per-order FIFO is required.', rationale: 'Null keys break per-order event sequencing.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Granular entity key (`orderId`) or salted sharding vs coarse mega-tenant skew.',
    explanation: 'Choose the narrowest partition key that captures true ordering requirements (`orderId` rather than `tenantId` or `country`), avoiding mega-tenant hot partitions cleanly.',
    referenceDoc: 'Kafka Partitioning — Solving Hot Key Skew'
  },
  {
    id: 'qj5-34',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In REST / OpenAPI **API-First Development** (widely practiced in Deloitte enterprise teams with separate React & Java teams), what accelerates parallel frontend + backend delivery?',
    options: [
      { id: 'a', text: 'Co-author and version `openapi.yaml` first in Git, generate strongly typed Java server interfaces (`openapi-generator`) AND TypeScript React types/hooks (`orval`/`openapi-typescript`) + MSW mocks automatically so frontend doesn’t wait 3 weeks on backend.', rationale: 'Contract-first OpenAPI cuts integration bugs at sprint end and unblocks React engineers immediately.' },
      { id: 'b', text: 'Wait until backend finishes coding all controllers, then guess JSON fields in React over Slack messages.', rationale: 'Causes brittle field mismatch bugs right before demo day.' },
      { id: 'c', text: 'Disable TypeScript types on all `fetch` calls.', rationale: 'Loses compile-time contract verification.' },
      { id: 'd', text: 'Expose raw Hibernate `@Entity` classes straight into React components.', rationale: 'Tightly couples DB internals to UI.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Contract-First (`openapi.yaml` -> generated Spring DTOs + TS React clients).',
    explanation: 'OpenAPI contract-first workflows guarantee React TypeScript interfaces and Spring Boot DTOs stay 100% synchronized in CI.',
    referenceDoc: 'API-First Engineering — OpenAPI Generator + TypeScript Client Codegen'
  },
  {
    id: 'qj5-35',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should an enterprise microservice exposing a public `DELETE /api/v1/orders/{id}` or `POST /api/v1/orders/{id}/cancel` handle **already-cancelled** orders idempotently rather than failing unpredictably?',
    options: [
      { id: 'a', text: 'Clients/proxies retrying network timeouts expect idempotent transitions (`200 OK`/`204 No Content` with current `CANCELLED` state if already cancelled via this workflow, or clean `409 Conflict` if shipped and non-cancellable).', rationale: 'Clear state-machine semantics handle network retries cleanly without false failures.' },
      { id: 'b', text: '`DELETE` should uncanceled an order if called twice (toggle behavior).', rationale: 'Toggling on `DELETE` violates idempotency catastrophically.' },
      { id: 'c', text: 'Return `500 Internal Server Error` if already cancelled.', rationale: 'Triggers unnecessary ops alerts on harmless network retries.' },
      { id: 'd', text: '`DELETE` must accept a 2MB file upload.', rationale: 'HTTP DELETE semantics shouldn’t rely on required request bodies.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Idempotent state transitions vs destructive toggle endpoints.',
    explanation: 'Model endpoints as idempotent state assertions (`PUT`/`DELETE`/idempotent transitions) cleanly distinguishing repeatable target states (`CANCELLED`) from invalid transitions (`SHIPPED -> CANCELLED` = `409`).',
    referenceDoc: 'RESTful State Machines & Idempotency'
  },
  {
    id: 'qj5-36',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What problem does a **Dead Letter Queue + Poison Pill Alert + Replay Dashboard** solve over simply logging `log.error("Failed event", ex)` and moving on?',
    options: [
      { id: 'a', text: 'Preserves full failed payloads + failure metadata durably so zero financial/audit records vanish into scrolling log retention and operators can inspect, patch, and selectively replay affected events.', rationale: 'Logs scroll and lack structured deterministic replay workflows.' },
      { id: 'b', text: 'Deletes faulty customers from PostgreSQL.', rationale: 'Preserves events safely for remediation.' },
      { id: 'c', text: 'Eliminates unit tests from CI.', rationale: 'Complementing, never replacing tests.' },
      { id: 'd', text: 'Skips Kafka consumer offsets forever without committing.', rationale: 'DLT lets healthy offsets advance cleanly while quarantining failures.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Auditability & structured recovery vs ephemeral log lines.',
    explanation: 'Treating `.DLT` messages as first-class monitored incidents (Slack/PagerDuty alert on DLT depth > 0 + replay runbook) prevents silent business data loss.',
    referenceDoc: 'Event-Driven Reliability — DLT Monitoring & Recovery'
  },
  {
    id: 'qj5-37',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When calling an external paginated partner API inside a Spring Batch / integration worker, why is **adaptive rate throttling + respecting HTTP `429 Retry-After`** critical?',
    options: [
      { id: 'a', text: 'Prevents hammering the partner into an IP/API-key ban while dynamically pacing throughput to stay cleanly inside external partner quotas.', rationale: 'Good citizens honor `429 Retry-After` with jittered backoff instead of tight-looping.' },
      { id: 'b', text: 'Rotating random fake `X-Forwarded-For` headers to evade partner quotas is enterprise best practice.', rationale: 'Bypassing partner rate limits violates SLAs and gets accounts suspended.' },
      { id: 'c', text: 'Partners increase your quota automatically whenever you send 429 retries with 0ms delay.', rationale: 'Tight retries worsen bans.' },
      { id: 'd', text: '`Retry-After` only applies to SMTP.', rationale: 'HTTP RFC 9110 defines `Retry-After` natively for 429 and 503 responses.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Polite partner API integration & RFC 9110 `Retry-After`.',
    explanation: 'Respect `Retry-After` headers (plus token-bucket client throttling on known partner QPS limits) to achieve predictable batch throughput without triggering bans.',
    referenceDoc: 'HTTP RFC 9110 — 429 Too Many Requests & Retry-After'
  },
  {
    id: 'qj5-38',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens if two Spring microservices communicate asynchronously via events containing **`java.util.Date` serialized as numeric timestamps** vs **ISO-8601 UTC strings (`2026-12-08T19:00:00Z`)**?',
    options: [
      { id: 'a', text: 'ISO-8601 UTC strings (`Instant` with `WRITE_DATES_AS_TIMESTAMPS = false`, Boot’s default!) remain unambiguous, human-readable across Java/JS/Python teams, and avoid seconds-vs-milliseconds epoch confusion.', rationale: 'Standardizing UTC ISO-8601 prevents 1000x unit bugs (`epoch_sec` vs `epoch_ms`) across Java and TypeScript consumers.' },
      { id: 'b', text: 'ISO-8601 strings drop sub-second precision automatically.', rationale: 'ISO-8601 supports fractional milliseconds/nanoseconds cleanly (`...Z`).' },
      { id: 'c', text: 'TypeScript `Date.parse()` cannot parse ISO-8601 UTC strings.', rationale: 'Browser/JS `new Date(isoString)` parses standard ISO-8601 natively.' },
      { id: 'd', text: 'Numeric timestamps always include timezone offsets.', rationale: 'Raw integers carry zero timezone metadata and confuse seconds vs milliseconds.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'ISO-8601 UTC (`Instant`) contract parity between Java & React TypeScript.',
    explanation: 'Keep Spring Boot’s default `WRITE_DATES_AS_TIMESTAMPS = false` so `Instant` fields serialize cleanly as ISO-8601 `Z` strings across both REST and Kafka contracts.',
    referenceDoc: 'API Serialization Standards — ISO-8601 UTC Across Polyglot Stacks'
  },
  {
    id: 'qj5-39',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do **HTTP Compression (`server.compression.enabled=true`)** and **`Accept-Encoding: br, gzip`** benefit React + Spring Boot JSON list endpoints?',
    options: [
      { id: 'a', text: 'Compresses repetitive JSON responses by 70–85% over the wire (cutting mobile latency and cloud egress costs cleanly for payloads >= 1–2 KB), typically configured at the CDN/Ingress or Spring Boot level.', rationale: 'Avoid compressing tiny <1KB responses or already-compressed JPEGs/PDFs where CPU outweighs tiny savings.' },
      { id: 'b', text: 'Compresses SQL storage inside PostgreSQL.', rationale: 'HTTP content encoding shrinks network transfer only.' },
      { id: 'c', text: 'Requires custom base64 decoding inside React.', rationale: 'Browsers decompress `Content-Encoding: gzip/br` transparently at the network layer.' },
      { id: 'd', text: 'Speeds up JPEG images by 90%.', rationale: 'JPEG/PNG/MP4 are already compressed binaries; apply gzip/brotli specifically to text/JSON/JS/CSS (`mime-types`).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'JSON/JS/CSS text compression with minimum payload threshold (`min-response-size`).',
    explanation: 'Configure compression cleanly at API Gateway/CDN or `server.compression.enabled=true` with `min-response-size: 2KB` and text/JSON MIME allowlists.',
    referenceDoc: 'Spring Boot Web Performance — HTTP Response Compression'
  },
  {
    id: 'qj5-40',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-5',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'During an enterprise microservices architecture review, why is **avoiding distributed synchronous transactions (2PC / XA)** across Order DB, Payment Gateway, and Inventory DB standard practice?',
    options: [
      { id: 'a', text: '2PC holds blocking locks across external/heterogeneous participants, collapses availability when any participant blips, and external REST vendors (Stripe, Twilio) don’t support XA prepare/commit anyway—use Outbox + Sagas instead.', rationale: 'Eventual consistency via Outbox + Saga + idempotency scales vastly higher and integrates cleanly with external SaaS APIs.' },
      { id: 'b', text: 'Java forbids connecting to two databases in one JVM.', rationale: 'XA managers exist in Java—their blocking availability and latency penalties in distributed microservices make them unsuitable.' },
      { id: 'c', text: 'Sagas eliminate the need for database backups.', rationale: 'Backups stay essential.' },
      { id: 'd', text: '2PC runs 100x faster than local transactions.', rationale: 'Multiple network prepare/commit sync rounds + cross-system locks make 2PC far slower.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'CAP/PACELC tradeoffs: why Saga + Outbox replaced 2PC/XA in cloud microservices.',
    explanation: '2PC couples participant availability synchronously ("coordinator crash leaves participants locked"); Outbox + Sagas keep every service responsive using local ACID transactions + async compensation.',
    referenceDoc: 'Designing Data-Intensive Applications — 2PC Pitfalls vs Sagas'
  },
  {
    id: 'qj5-41',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens in Spring WebFlux / Kafka consumers if an endpoint logs raw incoming user headers (`X-Debug-Note`) containing `\r\n` newline characters directly into plain single-line text logs?',
    options: [
      { id: 'a', text: '**Log Injection (CWE-117)**: attackers can forge fake log lines (`INFO Payment=SUCCESS`) to mislead analysts or break log parsers; sanitize control/newline chars and emit **structured JSON logging** (e.g., Logstash Logback Encoder / Boot 3.4 structured logs).', rationale: 'Structured JSON logging escapes newlines cleanly and enforces schema boundaries.' },
      { id: 'b', text: 'Newlines delete PostgreSQL logs.', rationale: 'Log forging/injection corrupts SIEM alerts and audit logs.' },
      { id: 'c', text: 'SLF4J automatically removes `\n` from user strings.', rationale: 'Plain pattern layouts print raw embedded `\r\n` unless configured or serialized as JSON.' },
      { id: 'd', text: 'JSON logs double heap size permanently.', rationale: 'Structured logs serialize cleanly per log event.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing CWE-117 Log Injection with structured JSON logs.',
    explanation: 'Spring Boot 3.4+ built-in structured logging (`logging.structured.format.console=ecs|logstash`) prevents log forging, preserves multi-line stack traces cleanly, and improves Splunk/ELK querying.',
    referenceDoc: 'OWASP Log Injection & Spring Boot Structured Logging'
  },
  {
    id: 'qj5-42',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In REST design, why does **`PATCH`** differ from **`PUT`** semantically (`RFC 9110`)?',
    options: [
      { id: 'a', text: '`PUT` replaces the target resource state completely with the supplied representation (naturally idempotent), whereas `PATCH` applies partial modifications (`JSON Merge Patch` / `JSON Patch`) to specific fields.', rationale: 'Sending partial fields to a `PUT` handler risks nulling omitted fields accidentally.' },
      { id: 'b', text: '`PUT` cannot create or update records.', rationale: '`PUT` can idempotently replace (or create at a known URI).' },
      { id: 'c', text: '`PATCH` skips Spring Security authentication.', rationale: 'Security protects all HTTP verbs configured.' },
      { id: 'd', text: '`PATCH` forbids JSON payloads.', rationale: 'Usually uses `application/merge-patch+json` or `application/json`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Full resource replacement (`PUT`) vs partial delta update (`PATCH`).',
    explanation: 'Watch out for the subtle `null` vs omitted-key distinction in `PATCH` DTOs: `{"phone": null}` (clear phone) vs `{}` (leave phone unchanged) if your DTO uses plain `String phone` without `JsonNullable`/Optional wrapper!',
    referenceDoc: 'RFC 9110 & RFC 7396 — PUT vs JSON Merge Patch'
  },

  // j-d4: React 18/19, TypeScript & Frontend Architecture (11 Qs)
  {
    id: 'qj5-43',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A React admin table passes `columns` array `[{ header: "Name", field: "name" }]` inline inside the component body to `<HeavyVirtualizedGrid columns={columns} />` wrapped in `React.memo`.',
    prompt: 'Why does `<HeavyVirtualizedGrid />` re-render on every single parent state tick even though `columns` content never changes?',
    options: [
      { id: 'a', text: 'Declaring `const columns = [...]` inside the component body allocates a brand-new Array reference every render—hoist static `COLUMNS` outside the component module (or memoize with `useMemo` if dynamic).', rationale: 'Hoisting static constants outside component functions guarantees `Object.is` reference stability at zero runtime cost!' },
      { id: 'b', text: '`React.memo` compares array elements deeply by JSON string.', rationale: '`React.memo` compares props with shallow `Object.is` reference equality ONLY.' },
      { id: 'c', text: 'Arrays cannot be passed through JSX props.', rationale: 'Reference stability of array props determines memo hits.' },
      { id: 'd', text: 'Vite resets array pointers every 100ms.', rationale: 'Every component render re-runs local variable assignments inside the function body.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Hoist constant arrays/objects OUTSIDE component functions!',
    explanation: 'Hoisting static `COLUMNS`, default `EMPTY_ARRAY = []`, and style configs outside React component bodies preserves stable identity with zero `useMemo` overhead.',
    referenceDoc: 'React Performance — Stable References & Hoisting Constants'
  },
  {
    id: 'qj5-44',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What subtle bug happens when writing `items.length && <ItemList items={items} />` directly inside JSX when `items` is an empty array `[]`?',
    options: [
      { id: 'a', text: 'JavaScript short-circuits `0 && <ItemList />` to the falsy number **`0`**, rendering a stray `"0"` character right onto the webpage! Write `items.length > 0 && <ItemList />` or a ternary `? ... : null`.', rationale: 'React skips `false`, `null`, and `undefined`, yet faithfully renders the number `0`!' },
      { id: 'b', text: 'React ignores `0` identically to `false`.', rationale: 'JSX renders numeric `0` as text `"0"` (and `0` inside React Native actually crashes text-node checks!).' },
      { id: 'c', text: 'TypeScript refuses `&&` inside JSX.', rationale: 'Both compile cleanly—only strict boolean coercion `items.length > 0` prevents rendering `0`.' },
      { id: 'd', text: 'Short-circuiting deletes the `items` array.', rationale: 'Does not mutate state.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Classic React JSX trap: `0` renders literally (`items.length > 0 && ...`)!',
    explanation: 'Always convert numeric length checks into strict booleans (`items.length > 0 && ...` or ternary `items.length ? ... : null`) so `0` never leaks into the UI.',
    referenceDoc: 'React Docs — Conditional Rendering Pitfall with 0'
  },
  {
    id: 'qj5-45',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When implementing **Custom Hooks** (`useDebounce`, `usePagination`, `useAuth`), why should custom hooks return clean stable shapes (e.g. memoized callbacks via `useCallback`) if callers put those returned functions into `useEffect` dependencies?',
    options: [
      { id: 'a', text: 'If a custom hook returns an un-memoized helper function (`resetFilters`) and a consumer lists `[resetFilters]` inside an effect/memo, every parent render re-creates `resetFilters` and triggers infinite/unnecessary effect re-runs.', rationale: 'Stabilizing callbacks returned from shared library custom hooks via `useCallback` preserves downstream caller `useEffect` and `React.memo` stability.' },
      { id: 'b', text: 'Hooks must always return arrays (`[a, b]`), never objects.', rationale: 'Returning objects works cleanly when property count > 2 (named destructuring); arrays fit pair hooks (`useState`-like).' },
      { id: 'c', text: 'Custom hooks cannot call `useEffect` inside them.', rationale: 'Composability of `useState`/`useEffect` is the entire point of custom hooks.' },
      { id: 'd', text: 'Hooks share single global state across all component instances automatically.', rationale: 'Each component calling a custom hook gets its OWN isolated hook state!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Returned hook function identity stability + confirming custom hooks share logic, NOT state.',
    explanation: 'Remember both rules in interviews: (1) custom hooks share *stateful logic*, NOT shared state between callers; (2) wrap returned action functions in `useCallback` so consumers using them in `useEffect` don’t loop.',
    referenceDoc: 'React Docs — Reusing Logic with Custom Hooks'
  },
  {
    id: 'qj5-46',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the difference between **Controlled** and **Uncontrolled** form inputs in React?',
    options: [
      { id: 'a', text: 'A **Controlled** input derives its value directly from React state (`value={name}` + `onChange`), giving instant keystroke validation/masking; an **Uncontrolled** input lets the DOM hold its own value (`defaultValue` + `ref` / `FormData`), minimizing keystroke re-renders.', rationale: 'Libraries like React Hook Form leverage uncontrolled refs cleanly until submit/validation triggers.' },
      { id: 'b', text: 'Uncontrolled inputs forbid HTML `required` validation.', rationale: 'HTML native constraint attributes (`required`, `minLength`) work natively on uncontrolled inputs.' },
      { id: 'c', text: 'Controlled inputs cannot reset to empty string.', rationale: 'Calling `setName("")` resets controlled inputs directly.' },
      { id: 'd', text: 'Switching an input from `value={undefined}` to `value="abc"` is completely silent.', rationale: 'Switching between uncontrolled (`undefined`) and controlled (`string`) triggers React’s famous warning—always initialize controlled inputs to `""`, never `undefined`!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'React state single source of truth vs DOM ref (`defaultValue`), plus never flip `undefined -> string`!',
    explanation: 'Choose Controlled inputs when other UI reacts live to every keystroke; choose Uncontrolled / React Hook Form on huge multi-field enterprise forms—and always initialize controlled values to `""` rather than `undefined`.',
    referenceDoc: 'React Docs — Sharing State & Controlled vs Uncontrolled Inputs'
  },
  {
    id: 'qj5-47',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In TypeScript React, when wrapping an HTML `<button>` inside `<AppButton variant="primary" ... />`, how do you allow callers to pass standard HTML attributes (`disabled`, `type`, `aria-label`, `onClick`) cleanly without re-declaring 40 attributes manually?',
    options: [
      { id: 'a', text: 'Extend `React.ComponentPropsWithoutRef<"button">` (or `ButtonHTMLAttributes<HTMLButtonElement>`) in `AppButtonProps` and spread `...rest` safely onto `<button {...rest}>`.', rationale: '`ComponentPropsWithoutRef<"button">` (or `ComponentProps<"button">` in React 19) inherits every native `<button>` prop safely with full IntelliSense.' },
      { id: 'b', text: 'Type props as `any`.', rationale: 'Discards type safety across callers.' },
      { id: 'c', text: 'Copy-paste all 45 DOM properties manually by hand.', rationale: 'Fragile and misses new ARIA/HTML attributes.' },
      { id: 'd', text: 'Use `extends Document` interface.', rationale: '`Document` is the DOM root object, not button element attributes.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Standard design-system TypeScript helper `React.ComponentPropsWithoutRef<"button">`.',
    explanation: 'Extending `React.ComponentPropsWithoutRef<"button">` (often omitting/overriding conflicting keys cleanly via `Omit<..., "color">`) keeps UI design-system wrappers idiomatic and type-safe.',
    referenceDoc: 'React TypeScript Cheatsheet — Wrapping Native HTML Elements'
  },
  {
    id: 'qj5-48',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How does **React 19’s `useOptimistic` / Actions (`useActionState`)** pattern simplify form submissions compared to manual `isSubmitting` + `error` + `try/catch` boilerplate?',
    options: [
      { id: 'a', text: 'Actions support async transitions natively (`isPending` automatic, error handling via ErrorBoundary or `useActionState`, and automatic rollback of `useOptimistic` snapshots when the async action settles or fails).', rationale: 'Reduces repetitive loading/error/optimistic rollback boilerplate cleanly while keeping UI responsive.' },
      { id: 'b', text: 'Actions force every form to bypass HTTPS.', rationale: 'Network requests remain standard HTTPS fetch/server functions.' },
      { id: 'c', text: '`useOptimistic` commits unverified state permanently even when the backend returns HTTP 500.', rationale: '`useOptimistic` reverts cleanly back to real source state once the async transition resolves or fails!' },
      { id: 'd', text: 'React 19 deleted `fetch()`.', rationale: 'Standard `fetch()` and TanStack Query work seamlessly alongside React 19 hooks.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'React 19 async Actions + `useActionState` + `useOptimistic` auto-revert.',
    explanation: 'Knowing React 19 enhancements (`ref` as prop, `useActionState`, `useOptimistic`, React Compiler automatic memoization) alongside battle-tested TanStack Query shows up-to-date 2026 frontend mastery.',
    referenceDoc: 'React 19 Docs — Actions, useActionState & useOptimistic'
  },
  {
    id: 'qj5-49',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A React consulting dashboard uses **CSS Custom Properties (`--bg-surface`, `--text-primary`)** for Light/Dark theming (like this studio!) alongside lazy routes. Why do CSS variables switch themes faster than passing a giant JS `theme` object via Context into every styled component?',
    options: [
      { id: 'a', text: 'Flipping `data-theme="dark"` on `document.documentElement` updates CSS tokens natively in the browser’s CSSOM with **zero React component re-renders** across the tree!', rationale: 'Root `data-theme` + CSS custom properties update thousands of elements in <1ms without walking React Fiber nodes.' },
      { id: 'b', text: 'CSS variables encrypt local storage.', rationale: 'They style DOM tokens efficiently.' },
      { id: 'c', text: 'React Context refuses to hold `"dark"` strings.', rationale: 'Context works, yet re-renders every consumer when JS theme values swap unless backed by CSS variables.' },
      { id: 'd', text: 'CSS variables trigger Spring Boot restarts.', rationale: 'Pure browser CSSOM update.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Browser CSSOM token swap vs React subtree re-render storm.',
    explanation: 'Using semantic design tokens (`--bg-surface`, `--text-primary`, `--accent`) keyed on `data-theme` decouples theme switching from React component reconciliation completely.',
    referenceDoc: 'Design Systems Architecture — CSS Custom Property Theming'
  },
  {
    id: 'qj5-50',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In JavaScript/TypeScript, why does **`Promise.allSettled([p1, p2, p3])`** fit multi-widget dashboard bootstrapping better than **`Promise.all([p1, p2, p3])`** when widget #3 (`newsFeed`) is non-critical?',
    options: [
      { id: 'a', text: '`Promise.all` short-circuits and rejects the entire dashboard if `p3` fails, whereas `Promise.allSettled` waits for all 3 and returns per-promise `{ status: "fulfilled" | "rejected" }` outcomes so healthy widgets still render.', rationale: 'Graceful partial dashboard rendering mirrors backend `CompletableFuture` fallback patterns.' },
      { id: 'b', text: '`Promise.allSettled` runs promises sequentially one by one.', rationale: 'All promises execute concurrently in both.' },
      { id: 'c', text: '`Promise.all` ignores rejections silently.', rationale: '`Promise.all` fails fast on the very first rejection.' },
      { id: 'd', text: '`Promise.allSettled` retries rejected promises 3 times automatically.', rationale: 'Retries require explicit wrappers or TanStack Query `retry`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Fail-fast all-or-nothing (`Promise.all`) vs partial-success collection (`Promise.allSettled`).',
    explanation: 'Use `Promise.all` when all inputs are strictly mandatory; use `Promise.allSettled` (or independent `useQueries` hooks) when UI panels can fail and retry independently.',
    referenceDoc: 'MDN JavaScript — Promise.all vs Promise.allSettled'
  },
  {
    id: 'qj5-51',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What security risk arises if a frontend team installs arbitrary npm UI packages without **`package-lock.json`**, **`npm ci`**, or SCA checks (`npm audit` / Dependabot / Snyk)?',
    options: [
      { id: 'a', text: 'Transitive supply-chain drift (`^` semver auto-bumping to malicious patched dependencies during CI builds) and undetected vulnerable packages shipping inside browser JS.', rationale: 'Using `npm ci` against a committed lockfile plus automated SCA/Dependabot scanning keeps client builds deterministic and audited.' },
      { id: 'b', text: '`npm ci` deletes `src/` folders.', rationale: '`npm ci` installs cleanly strictly matching `package-lock.json`.' },
      { id: 'c', text: 'Lockfiles disable Vite hot module replacement.', rationale: 'Lockfiles stabilize dependency versions cleanly in CI and dev.' },
      { id: 'd', text: 'Browsers run `npm install` dynamically at page load.', rationale: 'Dependencies bundle at build time (or load via explicit integrity-checked imports).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Deterministic CI builds (`npm ci`) & frontend supply-chain security.',
    explanation: 'Deloitte security pipelines mandate committed lockfiles (`npm ci` instead of `npm install` in CI) plus Snyk/Trivy/OWASP dependency scanning.',
    referenceDoc: 'OWASP NPM Security & Deterministic CI Builds'
  },
  {
    id: 'qj5-52',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When debugging a slow React interaction with **Chrome DevTools Performance & React DevTools Profiler**, what does enabling **"Highlight updates when components render"** quickly uncover?',
    options: [
      { id: 'a', text: 'Visualizes unexpected cascading re-renders across unrelated sibling panels or navbars whenever a single small input changes—pinpointing missing state colocation, un-memoized Context values, or broad store selectors.', rationale: 'Measure visually with Profiler flamegraphs first instead of guessing blind `useMemo` optimization.' },
      { id: 'b', text: 'Rewrites slow SQL indexes automatically.', rationale: 'Profiles client React Fiber renders only.' },
      { id: 'c', text: 'Increases JVM heap headroom.', rationale: 'Frontend browser devtools only.' },
      { id: 'd', text: 'Forces StrictMode off.', rationale: 'Diagnostic overlay only.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Profile-driven React optimization instead of premature `useMemo` guessing.',
    explanation: 'Measure INP and React commit flamegraphs ("Why did this render?") before refactoring—focusing on pushing state down and fixing context/store selector fan-outs.',
    referenceDoc: 'React DevTools — Profiling Commit Flamegraphs'
  },
  {
    id: 'qj5-53',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In JavaScript Event Loop scheduling, why do **`Promise.then(...)` microtasks** always execute BEFORE **`setTimeout(..., 0)` macrotasks** after the current synchronous call stack finishes?',
    options: [
      { id: 'a', text: 'The JS runtime drains the entire **Microtask Queue** (Promises, `queueMicrotask`) cleanly after each macrotask turn *before* rendering/painting or popping the next macrotask (`setTimeout`), so infinite recursive Promise chains starve UI rendering!', rationale: 'Understanding call stack -> microtasks -> paint -> next macrotask answers async execution-order interview puzzles instantly.' },
      { id: 'b', text: '`setTimeout` runs inside a separate OS thread ahead of Promises.', rationale: '`setTimeout` timers enqueue into the macrotask queue after timer expiration.' },
      { id: 'c', text: 'Microtasks wait 16ms for screen vsync.', rationale: 'Microtasks run immediately before any browser paint.' },
      { id: 'd', text: 'Promises run before synchronous `console.log` statements.', rationale: 'Synchronous top-level statements always finish first before microtasks drain.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Sync Stack -> Drain ALL Microtasks (`Promise.then`) -> Paint -> Next Macrotask (`setTimeout`).',
    explanation: 'Tracing `Sync -> Microtask Queue -> Render/Macrotask` predicts exact JS output ordering and explains why unyielding Promise recursion freezes the UI.',
    referenceDoc: 'MDN & WHATWG HTML Spec — Event Loop & Microtasks'
  },

  // j-d5: SQL, Indexing, Redis Caching & Performance (7 Qs)
  {
    id: 'qj5-54',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What is the difference between **`INNER JOIN` + `WHERE right_table.status = \'ACTIVE\'`** vs **`LEFT JOIN` + `WHERE right_table.status = \'ACTIVE\'`** vs putting **`AND right_table.status = \'ACTIVE\'`** inside the `ON` clause?',
    options: [
      { id: 'a', text: 'Putting `right_table.status = \'ACTIVE\'` inside `WHERE` after a `LEFT JOIN` filters out all unmatched `NULL` left rows—silently turning the `LEFT JOIN` into an `INNER JOIN`! Placing it in `ON` preserves unmatched left rows.', rationale: 'One of the most frequent Deloitte SQL coding interview traps.' },
      { id: 'b', text: '`ON` and `WHERE` produce identical rows on `LEFT JOIN`.', rationale: 'They differ drastically whenever left rows have no matching right rows!' },
      { id: 'c', text: '`LEFT JOIN` always runs faster than `INNER JOIN`.', rationale: '`INNER JOIN` often gives the planner more join-reordering freedom.' },
      { id: 'd', text: '`ON` conditions cannot filter string constants.', rationale: 'Any valid join filter predicate works inside `ON`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Filtering the right-hand table in `WHERE` kills the `LEFT JOIN`’s unmatched rows!',
    explanation: 'Remember: `ON` filters which right rows join *before* emitting unmatched left rows with NULLs; `WHERE` filters *after* the join, dropping NULL right rows unless `OR right_table.id IS NULL` is intended.',
    referenceDoc: 'SQL Fundamentals — LEFT JOIN Filter Placement (ON vs WHERE)'
  },
  {
    id: 'qj5-55',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In PostgreSQL **`CTE` (`WITH active_orders AS (...)`)**, how did behavior change in PostgreSQL 12+ compared to older PostgreSQL versions?',
    options: [
      { id: 'a', text: 'Non-recursive CTEs are no longer automatic **Optimization Fences**—PostgreSQL 12+ can inline CTE predicates cleanly to use indexes on underlying tables (unless `AS MATERIALIZED` is explicitly requested).', rationale: 'Older PostgreSQL always materialized CTEs, blocking index pushdowns; PostgreSQL 12+ inlines cleanly by default.' },
      { id: 'b', text: 'CTEs were removed in PostgreSQL 14.', rationale: 'CTEs remain standard SQL supported cleanly.' },
      { id: 'c', text: 'Recursive CTEs (`WITH RECURSIVE`) stopped working.', rationale: 'Recursive CTEs remain ideal for org charts and BOM trees (remember `CYCLE` detection or depth limits!).' },
      { id: 'd', text: 'CTEs execute inside Redis.', rationale: 'CTEs run strictly inside SQL planner execution.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'PostgreSQL 12+ CTE inlining vs explicit `MATERIALIZED` / `NOT MATERIALIZED`.',
    explanation: 'CTEs make complex multi-step queries readable and clean while PostgreSQL 12+ optimizes/inlines predicate pushdowns automatically (use `AS MATERIALIZED` explicitly only when forcing single evaluation).',
    referenceDoc: 'PostgreSQL 12+ Docs — WITH Queries (CTEs) Inlining'
  },
  {
    id: 'qj5-56',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When tuning a slow PostgreSQL **N+1 / reporting** bottleneck with **PgBouncer** in front of PostgreSQL, why must Spring Boot / JDBC settings be watched carefully if PgBouncer runs in **`transaction` pooling mode**?',
    options: [
      { id: 'a', text: 'In PgBouncer `transaction` pooling mode, connections multiplex across clients per transaction—breaking **session-level features** like prepared statements (older PgBouncer <1.21 without protocol support), `LISTEN/NOTIFY`, session `SET` variables, and advisory session locks!', rationale: 'Use `SET LOCAL` (transaction-scoped!) for RLS `app.tenant_id` variables and verify JDBC `prepareThreshold=0` or PgBouncer 1.21+ prepared-statement support.' },
      { id: 'b', text: 'PgBouncer deletes all B-Tree indexes.', rationale: 'PgBouncer pools client TCP connections transparently.' },
      { id: 'c', text: 'PgBouncer only supports MySQL.', rationale: 'PgBouncer is specifically a PostgreSQL connection pooler.' },
      { id: 'd', text: '`transaction` pooling disables ACID commits.', rationale: 'Transactions remain fully ACID.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`SET LOCAL` (transaction-scoped) vs session-scoped `SET` behind PgBouncer `transaction` pooling.',
    explanation: 'Using `SET LOCAL app.tenant_id = ...` inside each `@Transactional` ensures multi-tenant RLS stays rock-solid behind both HikariCP and PgBouncer transaction pooling!',
    referenceDoc: 'PgBouncer Docs — Transaction Pooling Caveats & SET LOCAL'
  },
  {
    id: 'qj5-57',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Redis, if a cluster scales past single-node RAM using **Redis Cluster** (16,384 hash slots), what breaks when executing a multi-key pipeline command like `MGET user:101:profile user:102:profile` or a Lua script touching two different keys?',
    options: [
      { id: 'a', text: '`CROSSSLOT Keys in request don\'t hash to the same slot`: multi-key atomic commands/Lua scripts require all involved keys to share the same hash slot using **Hash Tags (`{tenant42}:user:101`, `{tenant42}:quota`)**.', rationale: 'Wrapping the shared entity ID in `{...}` forces CRC16 slot hashing onto only the braced substring, co-locating related keys on one shard!' },
      { id: 'b', text: 'Redis Cluster deletes every second key in `MGET`.', rationale: 'It throws `CROSSSLOT` errors unless hash-tagged cleanly.' },
      { id: 'c', text: 'Lua scripts bypass Redis slots by copying all shards into RAM.', rationale: 'Multi-key Lua scripts in Cluster mode strictly enforce single-slot locality via `{hashTag}`.' },
      { id: 'd', text: 'Redis Cluster disables TTL expiration.', rationale: 'TTLs function identically per shard.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Redis Cluster `{hash_tag}` co-location vs `CROSSSLOT` error.',
    explanation: 'When designing Redis keys for clustered deployments (AWS ElastiCache / Azure Managed Redis Cluster), always brace multi-key Lua/atomic entities with `{...}` hash tags—while keeping tags granular enough not to create a hot shard!',
    referenceDoc: 'Redis Cluster Spec — Hash Tags & CROSSSLOT Prevention'
  },
  {
    id: 'qj5-58',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In PostgreSQL, what does **`SELECT ... FOR UPDATE SKIP LOCKED`** do that plain **`SELECT ... FOR UPDATE`** does NOT?',
    options: [
      { id: 'a', text: 'Immediately skips any rows currently locked by another concurrent transaction instead of blocking/waiting, returning only available unlocked rows.', rationale: 'Ideal for concurrent worker queues, ticket/seat claims, or Outbox relays.' },
      { id: 'b', text: 'Ignores all `WHERE` clauses.', rationale: 'Evaluates `WHERE` filters normally on unlocked rows.' },
      { id: 'c', text: 'Commits immediately before returning rows.', rationale: 'Locks hold cleanly until the enclosing transaction commits or rolls back.' },
      { id: 'd', text: 'Throws `PessimisticLockException` instead of waiting (`NOWAIT` does that!).', rationale: '`NOWAIT` errors immediately; `SKIP LOCKED` gracefully skips busy rows.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Contrast default wait vs `NOWAIT` (error fast) vs `SKIP LOCKED` (skip busy rows).',
    explanation: '`FOR UPDATE` waits cleanly; `FOR UPDATE NOWAIT` fails immediately if locked; `FOR UPDATE SKIP LOCKED` grabs the next uncontended rows cleanly.',
    referenceDoc: 'PostgreSQL Docs — FOR UPDATE NOWAIT vs SKIP LOCKED'
  },
  {
    id: 'qj5-59',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens in MySQL InnoDB / PostgreSQL if an `UPDATE` statement runs against a non-indexed `WHERE external_ref = \'EXT-99\'` column inside an explicit transaction?',
    options: [
      { id: 'a', text: 'Because no index narrows the lookup, the engine scans massive row ranges (and in InnoDB `REPEATABLE READ`, next-key/gap locks can lock huge portions or the entire table against concurrent inserts!), causing widespread lock timeouts; index `external_ref` cleanly.', rationale: 'Missing indexes don’t just slow `SELECT`s—under `UPDATE`/`DELETE` locking they escalate row locks into catastrophic blocking/deadlocks!' },
      { id: 'b', text: 'The DB automatically skips updating rows without indexes.', rationale: 'Updates still execute slowly while holding wide locks.' },
      { id: 'c', text: 'InnoDB drops the primary key.', rationale: 'Primary key remains intact.' },
      { id: 'd', text: 'Read Replicas apply the missing index automatically.', rationale: 'Replicas mirror schema/indexes strictly from the primary.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Hidden lock escalation hazard of missing indexes on `UPDATE`/`DELETE` predicates.',
    explanation: 'Missing indexes on `UPDATE`/`DELETE` predicates don’t merely hurt CPU—especially in MySQL InnoDB they lock scanned non-matching ranges, paralyzing concurrent writes!',
    referenceDoc: 'High-Performance MySQL / PostgreSQL — Indexing for Write Locking'
  },
  {
    id: 'qj5-60',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When designing a **Redis Session / JWT Revocation List**, why does storing revoked `jti` token IDs in Redis with `TTL = token.expiresAt - now` scale indefinitely without unbounded database cleanup?',
    options: [
      { id: 'a', text: 'Once a JWT naturally expires anyway, its revocation key auto-expires in Redis automatically (`EX`), keeping active revocation storage strictly proportional to active non-expired logged-out tokens.', rationale: 'Short-lived access tokens + TTL-bounded `jti` deny-list (stored in durable `noeviction` Redis!) give fast stateless verification AND instant logout/revocation.' },
      { id: 'b', text: 'Redis deletes active logged-in users randomly.', rationale: 'Only sets explicit expiration matching the token’s natural expiry.' },
      { id: 'c', text: 'Revoked JWTs mutate their own RSA signature in browser cookies.', rationale: 'Signatures are immutable; the `jti` deny-list blocks reuse server-side until expiry.' },
      { id: 'd', text: 'TTL 0 keeps tokens banned forever.', rationale: 'Match TTL cleanly to remaining token lifetime.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Bounded stateless JWT revocation via `jti` + remaining-lifetime TTL.',
    explanation: 'Combining short-lived access tokens (5–15 min) + `jti` Redis deny-list with matching remaining TTL solves instant revocation cleanly (and note: store critical security deny-lists in persistent Redis, NOT volatile `allkeys-lru` cache!).',
    referenceDoc: 'OAuth2 & JWT Revocation Architecture'
  }
];
