import type { ExamQuestion } from '../types/certification';

export const QUESTIONS_J2: ExamQuestion[] = [
  // j-d1: Core Java 17/21 & Concurrency (14 Qs)
  {
    id: 'qj2-01',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens in Java when an object stored as a key inside a `HashMap` has one of its `hashCode()`/`equals()` fields mutated AFTER insertion?',
    options: [
      { id: 'a', text: '`map.get(key)` hashes to the new bucket and returns `null`, effectively leaking the entry inside the original bucket unreachable via normal lookups.', rationale: 'HashMap never re-buckets existing keys automatically when a mutable key’s state changes.' },
      { id: 'b', text: 'HashMap automatically re-hashes the key on setter invocation.', rationale: 'Keys do not notify enclosing HashMaps of field edits.' },
      { id: 'c', text: 'Java throws `ConcurrentModificationException` on `map.get()`.', rationale: 'Mutation of an entry key’s internal field does not increment `modCount`.' },
      { id: 'd', text: 'Garbage collector deletes the entry immediately.', rationale: 'The bucket array still holds a strong reference to the node.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Why must HashMap keys always be immutable (Strings, UUIDs, Records)?',
    explanation: 'Mutating fields used in `hashCode()` orphans the entry in its original bucket—always use immutable key types such as `String`, `UUID`, or deeply immutable `record`s.',
    referenceDoc: 'Effective Java — Immutable Map Keys'
  },
  {
    id: 'qj2-02',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A developer writes `Stream<Order> s = orders.stream().filter(Order::isPaid); long count = s.count(); List<Order> list = s.toList();`.',
    prompt: 'What occurs on the `s.toList()` line?',
    options: [
      { id: 'a', text: '`IllegalStateException: stream has already been operated upon or closed` because Java Streams are single-use after a terminal operation.', rationale: 'A Stream cannot be consumed twice once `count()` (a terminal operation) closes it.' },
      { id: 'b', text: '`list` returns all paid orders accurately.', rationale: 'Streams cannot be re-iterated after closure.' },
      { id: 'c', text: '`toList()` blocks forever waiting for new elements.', rationale: 'Standard finite Collection streams terminate immediately.' },
      { id: 'd', text: 'Compile error because `count()` returns `void`.', rationale: '`count()` returns `long` and compiles cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Terminal operations consume and close a Java Stream permanently.',
    explanation: 'Streams are single-pass pipelines. Compute multiple aggregations in one pass via `Collectors.teeing` or build a fresh `.stream()` from the backing `orders` collection.',
    referenceDoc: 'JDK Stream API — Single-Use Streams'
  },
  {
    id: 'qj2-03',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-2',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'You switch a Spring Boot 3.2 microservice running on Java 21 to `spring.threads.virtual.enabled=true` and inspect thread behavior under load hitting a downstream MySQL connection pool of 20 connections.',
    prompt: 'How should concurrency against the 20-connection MySQL pool be throttled when 5,000 Virtual Threads arrive concurrently?',
    options: [
      { id: 'a', text: 'Guard expensive downstream/non-pooled resources with a `Semaphore` rather than creating a fixed thread pool of virtual threads.', rationale: 'Virtual threads should NEVER be pooled; use a `Semaphore` to bound concurrent access to scarce external resources.' },
      { id: 'b', text: 'Wrap Virtual Threads inside `Executors.newFixedThreadPool(20)` using a virtual ThreadFactory.', rationale: 'Pooling virtual threads defeats lightweight thread-per-task semantics.' },
      { id: 'c', text: 'Wrap every JDBC call in a global `synchronized static` method.', rationale: 'A static `synchronized` lock pins carrier threads AND serializes the entire app to 1 thread!' },
      { id: 'd', text: 'Set Hikari `maximum-pool-size: 5000`.', rationale: '5,000 connections crash MySQL.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'How do you rate-limit concurrency with Virtual Threads without pooling them?',
    explanation: 'Oracle Virtual Threads guidelines explicitly say: "Do not pool virtual threads; limit concurrency to scarce external resources using `Semaphore` (and HikariCP already queues connection borrows safely)."',
    referenceDoc: 'JEP 444 — Using Semaphores Instead of Thread Pools'
  },
  {
    id: 'qj2-04',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Java 17/21 `ConcurrentHashMap`, why are `null` keys and `null` values forbidden—unlike `HashMap`?',
    options: [
      { id: 'a', text: 'To prevent ambiguity in concurrent code: if `map.get(k)` returns `null`, you cannot distinguish "key absent" from "key mapped to null" without atomic check-then-act.', rationale: 'With concurrent threads, `containsKey` + `get` is non-atomic, so null values would make `get()` ambiguous.' },
      { id: 'b', text: 'Java 17 removed `null` from the JVM.', rationale: 'Standard references and `HashMap` still allow `null`.' },
      { id: 'c', text: '`ConcurrentHashMap` serializes every key to JSON internally.', rationale: 'It hashes Java object references directly.' },
      { id: 'd', text: 'It uses a linked list instead of buckets.', rationale: 'It uses CAS-synchronized bin heads and tree bins.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Think `if (map.containsKey(k)) return map.get(k)` race conditions.',
    explanation: 'Doug Lea designed `ConcurrentHashMap` to forbid `null` keys/values specifically because `get(k) == null` must unambiguously mean "not present" in lock-free concurrent reads.',
    referenceDoc: 'JDK ConcurrentHashMap Design Rationale'
  },
  {
    id: 'qj2-05',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A developer writes a lazy singleton using Double-Checked Locking (`if (instance == null) { synchronized(Cls.class) { if (instance == null) instance = new Cls(); } }`) WITHOUT marking `instance` as `volatile`.',
    prompt: 'What rare production bug can occur on multi-core CPUs without `volatile`?',
    options: [
      { id: 'a', text: 'Instruction reordering can publish a partially constructed non-null `instance` reference before `Cls` constructor fields finish initializing, causing another thread to observe zeroed/default fields.', rationale: '`volatile` establishes a happens-before barrier preventing reference publication before constructor completion.' },
      { id: 'b', text: 'The `synchronized` keyword deadlocks on a single lock.', rationale: 'A single lock cannot deadlock against itself in Java (monitors are reentrant).' },
      { id: 'c', text: 'Java throws `NullPointerException` inside `new Cls()`.', rationale: 'The outer thread observes partial object state, not NPE inside allocation.' },
      { id: 'd', text: 'JVM disables Garbage Collection for that class.', rationale: 'GC still operates normally.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Compiler/CPU reordering in unsafe double-checked locking.',
    explanation: 'Without `volatile` (or better yet, static initialization-on-demand holder / `enum` singleton), `new Cls()` allocation + reference assignment can reorder ahead of field initialization.',
    referenceDoc: 'Effective Java Item 83 — Lazy Initialization & volatile'
  },
  {
    id: 'qj2-06',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the output/behavior of Java 21’s `switch` pattern matching with a guarded `when` clause when `obj` is `null` and no `case null` branch is provided?',
    options: [
      { id: 'a', text: 'Throws `NullPointerException` (matching traditional Java `switch` semantics) unless `case null -> ...` or `case null, default -> ...` is explicitly included.', rationale: 'Adding `case null` is an explicit opt-in in Java 21 pattern switches; otherwise `switch(null)` throws NPE.' },
      { id: 'b', text: 'Silently enters `default` without an exception.', rationale: 'Pattern switches keep backward NPE consistency unless `case null` appears.' },
      { id: 'c', text: 'Skips the entire switch block and returns `null`.', rationale: 'Uninitialized null throws NPE before matching cases.' },
      { id: 'd', text: 'Matches `case String s` with `s = null`.', rationale: 'Type patterns never match `null`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'How does Java 21 handle `null` in enhanced `switch` expressions?',
    explanation: 'Java 21 pattern matching supports explicit `case null -> ...`, while preserving `NullPointerException` when `case null` is absent so existing `switch` semantics never break silently.',
    referenceDoc: 'JEP 441 — Pattern Matching for switch (Null Handling)'
  },
  {
    id: 'qj2-07',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should monetary calculations in a Deloitte banking backend NEVER use `double` or `float`, preferring `BigDecimal` (or integer minor units like `long cents`)?',
    options: [
      { id: 'a', text: 'IEEE 754 binary floating-point cannot represent base-10 decimals like `0.1` or `0.2` exactly (`0.1 + 0.2 != 0.3`), accumulating penny drift over transactions.', rationale: '`BigDecimal` (constructed via `new BigDecimal("0.10")`, NOT `new BigDecimal(0.1)`) or integer minor units preserve exact decimal arithmetic.' },
      { id: 'b', text: '`double` overflows at 32,767.', rationale: '`double` range is huge (~1e308); base-10 precision loss is the issue.' },
      { id: 'c', text: 'PostgreSQL JDBC drivers refuse `BigDecimal` columns.', rationale: 'PostgreSQL `NUMERIC`/`DECIMAL` maps directly to Java `BigDecimal`.' },
      { id: 'd', text: '`double` is thread-unsafe inside records.', rationale: 'Record components are final.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Base-2 floating point representation error + `BigDecimal(String)` constructor.',
    explanation: 'Always store money in `BigDecimal` with explicit `RoundingMode` (and instantiate from `String` or `BigDecimal.valueOf`, never `new BigDecimal(double)`) or integer minor units.',
    referenceDoc: 'Effective Java Item 60 — Avoid float and double for Exact Answers'
  },
  {
    id: 'qj2-08',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In `ThreadPoolExecutor(corePoolSize=4, maxPoolSize=20, queue=new LinkedBlockingQueue<>())` (unbounded capacity), when does the executor spawn thread #5 through #20?',
    options: [
      { id: 'a', text: '**Never!** An unbounded `LinkedBlockingQueue` absorbs infinite queued tasks, so `maxPoolSize=20` is completely ignored and threads remain capped at `4`.', rationale: '`ThreadPoolExecutor` only grows above `corePoolSize` AFTER the work queue is completely full.' },
      { id: 'b', text: 'Immediately as soon as 5 tasks arrive.', rationale: 'Tasks queue into `workQueue` first before spawning extra threads up to `maxPoolSize`.' },
      { id: 'c', text: 'Whenever heap memory reaches 50%.', rationale: 'Thread scaling inspects queue capacity, not heap %.' },
      { id: 'd', text: 'Only when CPU utilization exceeds 90%.', rationale: 'It is driven strictly by queue fullness.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Classic ThreadPoolExecutor queue-first trap.',
    explanation: '`ThreadPoolExecutor` spawns threads > `corePoolSize` ONLY when `workQueue.offer()` returns false (queue full). Always pass a bounded capacity (e.g., `new ArrayBlockingQueue<>(200)`) and an explicit `RejectedExecutionHandler`.',
    referenceDoc: 'JDK ThreadPoolExecutor — Queuing & Scaling Semantics'
  },
  {
    id: 'qj2-09',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Which diagnostic command extracts live thread states and lock owners from a hung Java 21 process inside a Kubernetes container without restarting it?',
    options: [
      { id: 'a', text: '`jcmd <pid> Thread.print` (or `jstack <pid>`), showing RUNNABLE/BLOCKED/WAITING stacks and monitor deadlocks.', rationale: '`jcmd` is built into modern JDKs for zero-restart live thread dumps, GC histograms, and JFR recording.' },
      { id: 'b', text: '`javac --thread-dump`', rationale: '`javac` is the compiler, not a runtime diagnostics tool.' },
      { id: 'c', text: '`mvn dependency:tree`', rationale: 'Inspects Maven dependencies statically.' },
      { id: 'd', text: '`kill -9 <pid>`', rationale: 'SIGKILL terminates the process immediately without emitting diagnostics.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Standard JDK runtime diagnostic CLI tool (`jcmd`).',
    explanation: '`jcmd <pid> Thread.print`, `jcmd <pid> GC.heap_dump`, and Java Flight Recorder (`JFR.start`) allow safe live production triage with minimal overhead.',
    referenceDoc: 'Oracle JDK Diagnostics — jcmd & JFR'
  },
  {
    id: 'qj2-10',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why should `Collections.unmodifiableList(sourceList)` NOT be treated as an immutable snapshot if callers still hold a reference to `sourceList`?',
    options: [
      { id: 'a', text: 'It creates an unmodifiable *view* backed by `sourceList`—mutations via `sourceList.add()` still appear in the view (unlike `List.copyOf(sourceList)`).', rationale: '`unmodifiableList` wraps the original list; `List.copyOf()` creates an independent immutable copy.' },
      { id: 'b', text: '`unmodifiableList` throws `UnsupportedOperationException` even on `.get(0)`.', rationale: 'Read methods like `.get(0)` work normally.' },
      { id: 'c', text: '`List.copyOf()` allows calling `.set(0, val)`.', rationale: '`List.copyOf()` forbids all mutation methods.' },
      { id: 'd', text: '`unmodifiableList` copies the list twice.', rationale: 'It performs zero copying.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'View wrapper (`unmodifiableList`) vs true defensive copy (`List.copyOf`).',
    explanation: 'Since Java 10, `List.copyOf()` creates an independent shallow-immutable copy (and avoids re-copying if already an immutable `List.of` / `copyOf`), closing the caller-mutation loophole.',
    referenceDoc: 'JDK Collection Factory Methods — List.copyOf vs unmodifiableList'
  },
  {
    id: 'qj2-11',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens if `CompletableFuture.allOf(f1, f2, f3).join()` runs when `f2` fails with an exception?',
    options: [
      { id: 'a', text: '`allOf` still waits for `f1` and `f3` to complete, then throws `CompletionException` wrapping `f2`’s failure; attach `.exceptionally()` per branch if partial results are desired.', rationale: '`allOf` does not short-circuit sibling tasks automatically on first failure.' },
      { id: 'b', text: 'All sibling threads immediately receive `SIGKILL`.', rationale: 'Remaining futures continue unless explicitly cancelled.' },
      { id: 'c', text: '`allOf` suppresses `f2`’s exception silently.', rationale: 'Calling `.join()` rethrows `CompletionException`.' },
      { id: 'd', text: '`allOf` returns `f1` directly.', rationale: '`allOf` returns `CompletableFuture<Void>`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Handling partial failures across parallel CompletableFuture calls.',
    explanation: 'If non-critical downstream futures (like Offers or Recommendations) should degrade gracefully rather than failing `allOf().join()`, chain `.completeOnTimeout(...).exceptionally(...)` individually before `allOf`.',
    referenceDoc: 'CompletableFuture.allOf Partial Degradation Pattern'
  },
  {
    id: 'qj2-12',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When implementing custom `try-with-resources` locks or clients, what interface must the resource implement?',
    options: [
      { id: 'a', text: '`AutoCloseable` (closing deterministically in reverse declaration order, even when exceptions occur inside the `try` block, preserving primary exceptions + suppressed exceptions).', rationale: '`AutoCloseable` underpins try-with-resources deterministic cleanup.' },
      { id: 'b', text: '`Cloneable`', rationale: 'Controls `Object.clone()`, not resource cleanup.' },
      { id: 'c', text: '`finalize()` on `Object`', rationale: '`Object.finalize()` is deprecated for removal due to unpredictable GC delays.' },
      { id: 'd', text: '`Comparable`', rationale: 'Defines natural sort ordering.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Try-with-resources contract & exception suppression.',
    explanation: 'Implementing `AutoCloseable` guarantees `close()` runs deterministically in a `finally`-equivalent block and attaches cleanup failures as suppressed exceptions without masking the primary throw.',
    referenceDoc: 'Effective Java Item 9 — Prefer try-with-resources to try-finally'
  },
  {
    id: 'qj2-13',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What Java 21 API helps calculate top-N, counts, and averages over one single stream pass cleanly without streaming the collection twice?',
    options: [
      { id: 'a', text: '`Collectors.teeing(collector1, collector2, merger)` (plus `summaryStatistics()` for min/max/sum/avg/count).', rationale: '`Collectors.teeing` splits each stream item into two downstream collectors simultaneously in one pass.' },
      { id: 'b', text: 'Nesting `parallelStream()` inside `forEach()`.', rationale: 'Causes contention and non-thread-safe side effects.' },
      { id: 'c', text: 'Calling `.distinct().sorted()` twice on the same Stream variable.', rationale: 'Cannot reuse a closed Stream.' },
      { id: 'd', text: 'Using `Thread.yield()` inside `map()`.', rationale: 'Irrelevant to single-pass reduction.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Combine two collectors over a single stream pass.',
    explanation: '`Collectors.teeing` (Java 12+) feeds every element through two collectors simultaneously and merges their results cleanly without materializing intermediate lists.',
    referenceDoc: 'JDK Collectors.teeing Reference'
  },
  {
    id: 'qj2-14',
    trackId: 'JFS-CORE',
    domainId: 'j-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an immutable domain design, why do Java teams prefer `java.time.Instant` / `OffsetDateTime` in UTC for backend storage and API payloads over legacy `java.util.Date` or `Calendar`?',
    options: [
      { id: 'a', text: '`java.time` classes are immutable, thread-safe, nanosecond-capable, and avoid timezone-implicit drift or `SimpleDateFormat` thread-corruption bugs.', rationale: '`SimpleDateFormat` and `java.util.Date` are mutable and notoriously thread-unsafe.' },
      { id: 'b', text: '`java.util.Date` cannot represent years after 2025.', rationale: 'Thread safety, mutability, and confusing zero-indexed months are the defects.' },
      { id: 'c', text: '`Instant` stores local daylight savings rules inside the JVM heap.', rationale: '`Instant` represents a pure UTC epoch timeline point; `ZonedDateTime` applies zone rules at display boundaries.' },
      { id: 'd', text: 'Jackson throws errors on `java.util.Date` always.', rationale: 'Jackson supports both, though `Instant` ISO-8601 UTC is cleaner.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Thread safety + immutability + UTC clarity.',
    explanation: '`java.time` (`Instant` for backend timestamps, `DateTimeFormatter` for thread-safe formatting, `ZonedDateTime` only for user-locale display) eliminates `SimpleDateFormat` concurrency corruption and timezone drift.',
    referenceDoc: 'Java 8+ Date-Time API Best Practices'
  },

  // j-d2: Spring Boot 3, Security & Data JPA (16 Qs)
  {
    id: 'qj2-15',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A developer catches `DataIntegrityViolationException` inside a `@Transactional` service method `registerUser()` (`try { repo.saveAndFlush(u); } catch (Exception e) { log.warn("duplicate"); }`), and expects Spring to cleanly continue saving a fallback metric right afterward in the same transaction.',
    prompt: 'When `registerUser()` exits cleanly without rethrowing, why does Spring still throw `UnexpectedRollbackException: Transaction silently rolled back because it has been marked as rollback-only`?',
    options: [
      { id: 'a', text: 'When the inner Spring Data `SimpleJpaRepository.saveAndFlush()` (itself `@Transactional`) threw a `RuntimeException`, it marked the shared physical transaction `rollbackOnly=true`—so catching it in the caller still fails on outer commit.', rationale: 'Swallowing exceptions from `REQUIRED` sub-calls leaves the shared transaction poisoned with `rollbackOnly`.' },
      { id: 'b', text: 'Spring disables `log.warn` inside `@Transactional`.', rationale: 'Logging has no effect on rollback flags.' },
      { id: 'c', text: 'PostgreSQL resets the transaction automatically after every catch block.', rationale: 'PostgreSQL aborts the whole current transaction on constraint errors until rollback or `SAVEPOINT`.' },
      { id: 'd', text: '`@Transactional` methods cannot have `try/catch` blocks in Java.', rationale: 'Java allows try/catch anywhere; Spring’s shared transaction propagation state causes the commit exception.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Shared `PROPAGATION_REQUIRED` transaction + `rollbackOnly` poisoning.',
    explanation: 'Because `saveAndFlush` joined the outer `REQUIRED` transaction, its `RuntimeException` flagged the shared transaction `rollback-only` (and PostgreSQL itself aborts the tx on SQL errors). Use `REQUIRES_NEW`, pre-check / `ON CONFLICT`, or separate transactions.',
    referenceDoc: 'Spring Transactions — UnexpectedRollbackException Deep Dive'
  },
  {
    id: 'qj2-16',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Spring Data JPA, what is the difference between `JpaRepository.findById(id)` and `JpaRepository.getReferenceById(id)`?',
    options: [
      { id: 'a', text: '`findById` eagerly executes a `SELECT` returning `Optional<T>`, whereas `getReferenceById` returns a lazy proxy without hitting the DB until a non-ID property is accessed (ideal for assigning foreign keys).', rationale: '`getReferenceById` avoids an extra `SELECT` when only attaching a parent FK like `order.setCustomer(customerRepo.getReferenceById(id))`.' },
      { id: 'b', text: '`getReferenceById` deletes the row after reading.', rationale: 'It is a read-proxy lookup.' },
      { id: 'c', text: '`findById` skips the persistence context.', rationale: 'Both inspect the Hibernate first-level L1 cache.' },
      { id: 'd', text: '`getReferenceById` bypasses PostgreSQL completely on insert.', rationale: 'DB foreign key constraints still validate on `INSERT`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Avoiding wasted `SELECT` queries when linking foreign-key associations.',
    explanation: 'Using `getReferenceById(customerId)` lets you link a `@ManyToOne` association with zero unnecessary `SELECT` round-trips when you already have a valid foreign key.',
    referenceDoc: 'Vlad Mihalcea — getReferenceById vs findById'
  },
  {
    id: 'qj2-17',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'An API endpoint saves 10,000 imported CSV ledger rows inside a loop calling `repository.save(row)`. Profiling shows 10,000 individual `INSERT` round-trips taking 14 seconds.',
    prompt: 'Which two JPA + JDBC configurations turn those 10,000 inserts into fast batched round-trips (< 400ms)?',
    options: [
      { id: 'a', text: 'Configure `hibernate.jdbc.batch_size=50` + `order_inserts=true`, call `saveAll()`, AND avoid `GenerationType.IDENTITY` (use `SEQUENCE` with `allocationSize` or client-generated `UUIDv7`).', rationale: 'Hibernate automatically DISABLES JDBC insert batching for `GenerationType.IDENTITY` because it must execute each `INSERT` immediately to learn the auto-increment PK!' },
      { id: 'b', text: 'Keep `GenerationType.IDENTITY` and add `@Async` to `save()`.', rationale: '`IDENTITY` still blocks batching, and `@Async` spawns 10,000 concurrent threads exhausting HikariCP.' },
      { id: 'c', text: 'Set `open-in-view=true`.', rationale: 'OSIV slows transactions; it does not batch JDBC inserts.' },
      { id: 'd', text: 'Turn on `FetchType.EAGER` on all relationships.', rationale: 'Eager fetches add extra queries.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Why does `GenerationType.IDENTITY` silently break Hibernate JDBC batching?',
    explanation: 'Because `IDENTITY` columns assign IDs only after `INSERT` executes, Hibernate disables insert batching completely. Switch to `SEQUENCE` (pooled/hi-lo) or application-generated UUIDs + `batch_size` + PostgreSQL `reWriteBatchedInserts=true`.',
    referenceDoc: 'Hibernate Batching Guide — Why IDENTITY Disables Batching'
  },
  {
    id: 'qj2-18',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A Spring `@Async("taskExecutor")` method runs inside an API request, and logs inside the async worker lose the caller’s `traceId` / `tenantId` stored in SLF4J MDC (`MDC.get("traceId")`). How do you preserve MDC across `@Async` threads cleanly?',
    options: [
      { id: 'a', text: 'Configure a `TaskDecorator` on your `ThreadPoolTaskExecutor` that captures `MDC.getCopyOfContextMap()` on the caller thread and restores/clears it inside the worker runnable’s `try/finally`.', rationale: '`TaskDecorator` transparently propagates MDC and SecurityContext across thread hops without polluting business code.' },
      { id: 'b', text: 'Pass `MDC` inside a static global `String` field.', rationale: 'A static field overwrites concurrently across multiple requests.' },
      { id: 'c', text: 'Remove `@Async` permanently.', rationale: 'Async execution works cleanly once context propagation is wired.' },
      { id: 'd', text: 'Set `ThreadLocal` initialValue to `"default"`.', rationale: 'Does not transfer request-specific `traceId`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'How does Spring `ThreadPoolTaskExecutor` copy thread-bound context across threads safely?',
    explanation: 'Implementing `TaskDecorator` copies caller `MDC` (and optionally `SecurityContext`) before task submission and clears it in `finally` when the worker returns to the pool.',
    referenceDoc: 'Spring Framework — TaskDecorator for MDC Propagation'
  },
  {
    id: 'qj2-19',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should read-only list REST endpoints return **DTO Projections** (`SELECT new com.app.OrderSummaryDto(o.id, o.total)`) or Spring Data Interface Projections instead of serializing raw `@Entity` graphs directly in Jackson?',
    options: [
      { id: 'a', text: 'Avoids triggering lazy-loading N+1 queries during Jackson serialization, fetches only needed columns from DB, prevents accidental leakage of sensitive entity fields, and decouples DB schema from API contracts.', rationale: 'DTO projections slash SQL/network overhead and eliminate accidental entity coupling or passwordHash leaks.' },
      { id: 'b', text: 'Jackson refuses to serialize any `@Entity` annotated class.', rationale: 'Jackson can serialize entities, often triggering unintended lazy loads or infinite JSON cycles (`@OneToMany` back-refs).' },
      { id: 'c', text: 'Entities cannot have `UUID` primary keys.', rationale: 'Entities handle UUIDs natively.' },
      { id: 'd', text: 'DTO projections disable SQL indexes.', rationale: 'Select-column pruning often *enables* faster Index-Only Scans!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Separation of DB schema vs API contract + query projection efficiency.',
    explanation: 'DTO / Record constructor projections eliminate Jackson infinite recursion, hide internal entity fields, and transfer only required columns.',
    referenceDoc: 'Vlad Mihalcea — Best Way to Map JPA Projections'
  },
  {
    id: 'qj2-20',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Spring Boot 3, what is the subtle ordering risk if you use `@Order` vs `@Priority` or `FilterRegistrationBean` when adding a custom `OncePerRequestFilter` alongside Spring Security filters?',
    options: [
      { id: 'a', text: 'Declaring a Filter as a `@Component` / `@Bean` auto-registers it in the root Servlet filter chain *AND* possibly inside `SecurityFilterChain`—running it twice unless suppressed with `FilterRegistrationBean.setEnabled(false)`.', rationale: 'If a custom JWT/correlation filter is both a Spring `@Bean` and added to `http.addFilterBefore(...)`, Servlet container registration executes it twice!' },
      { id: 'b', text: '`OncePerRequestFilter` always disables CORS automatically.', rationale: 'CORS requires explicit configuration.' },
      { id: 'c', text: 'Spring Security ignores all `OncePerRequestFilter` subclasses.', rationale: 'Custom security filters routinely extend `OncePerRequestFilter`.' },
      { id: 'd', text: 'Servlet filters run after `@RestController` returns.', rationale: 'Filters wrap before and after DispatcherServlet.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Double filter execution trap when mixing `@Bean` + `http.addFilterBefore()`.',
    explanation: 'Registering a security `Filter` as a `@Component`/`@Bean` causes Spring Boot to mount it onto Tomcat’s outer filter chain automatically even if you also wire it into `SecurityFilterChain`. Instantiate it directly or disable `FilterRegistrationBean`.',
    referenceDoc: 'Spring Security Docs — Custom Filter Double-Registration Pitfall'
  },
  {
    id: 'qj2-21',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What does `spring.boot` `@ConditionalOnProperty` vs `@Profile` achieve when toggling a production payment gateway adapter?',
    options: [
      { id: 'a', text: '`@ConditionalOnProperty` binds bean registration cleanly to explicit feature configuration flags (`app.payments.provider=stripe`), keeping environment profiles clean while allowing per-feature toggles.', rationale: 'Conditional annotations decouple fine-grained capabilities from broad `dev`/`prod` profiles.' },
      { id: 'b', text: '`@Profile` can only take `"test"`.', rationale: '`@Profile` accepts any arbitrary profile name.' },
      { id: 'c', text: '`@ConditionalOnProperty` swaps beans dynamically on every HTTP request without restart.', rationale: 'Spring `@Conditional*` evaluates at `ApplicationContext` startup.' },
      { id: 'd', text: 'Profiles cannot coexist inside `application-prod.yml`.', rationale: 'Multiple profiles compose cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Feature-level auto-configuration flags vs coarse environment profiles.',
    explanation: 'Using `@ConditionalOnProperty` lets infrastructure/feature adapters activate cleanly from environment variables or ConfigMaps without overloading `@Profile` combinations.',
    referenceDoc: 'Spring Boot Docs — Auto-Configuration Conditions'
  },
  {
    id: 'qj2-22',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A developer writes `@Cacheable(value = "users", key = "#id")` on `UserService.findUser(UUID id)` AND updates the database in `updateUser(UserDto dto)` without `@CacheEvict` or `@CachePut`.',
    prompt: 'What production incident occurs immediately after `updateUser()` runs?',
    options: [
      { id: 'a', text: 'Stale reads: `findUser(id)` keeps returning outdated user roles/email from Redis until TTL expires (or forever if no TTL is set).', rationale: 'Every `@Cacheable` needs an explicit TTL safety net plus `@CacheEvict`/`@CachePut` (ideally `afterCommit`) on mutations.' },
      { id: 'b', text: 'Spring Data JPA automatically scans `@Cacheable` caches and evicts them.', rationale: 'Spring Cache abstraction is decoupled from JPA repositories.' },
      { id: 'c', text: 'Redis deletes the cache entry on every `GET`.', rationale: 'Reads hit cache without evicting.' },
      { id: 'd', text: '`@Cacheable` throws `CacheMissException`.', rationale: 'Cache misses simply execute the method and populate cache.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Missing invalidation on mutations + missing Redis TTL.',
    explanation: 'Pair `@Cacheable` with `afterCommit` `@CacheEvict`/`@CachePut` on write paths and always configure a bounded TTL on RedisCacheConfiguration.',
    referenceDoc: 'Spring Cache Abstraction — Cacheable & CacheEvict'
  },
  {
    id: 'qj2-23',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When enabling `@EnableMethodSecurity` in Spring Security 6, what distinguishes `@PreAuthorize("#userId == authentication.principal.claims[\'sub\']")` from `@Secured("ROLE_ADMIN")`?',
    options: [
      { id: 'a', text: '`@PreAuthorize` evaluates full SpEL expressions (supporting method parameter ownership checks against the authenticated principal), whereas `@Secured` only checks static role strings.', rationale: 'SpEL access control lets method security verify both roles AND object ownership.' },
      { id: 'b', text: '`@Secured` runs inside PostgreSQL triggers.', rationale: 'Both run in Spring AOP security interceptors.' },
      { id: 'c', text: '`@PreAuthorize` bypasses `SecurityFilterChain`.', rationale: 'Method security complements URL security in `SecurityFilterChain`.' },
      { id: 'd', text: '`@Secured` supports async Flux return types automatically.', rationale: 'Reactive method security requires `@PreAuthorize` on reactive publishers.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Static role checks vs dynamic SpEL parameter/ownership rules.',
    explanation: '`@EnableMethodSecurity` enables `@PreAuthorize` / `@PostAuthorize` by default, enabling expressive SpEL authorization comparing method arguments against the authenticated user.',
    referenceDoc: 'Spring Security 6 — Method Security with @PreAuthorize'
  },
  {
    id: 'qj2-24',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Hibernate, what does the **First-Level (Persistence Context) Cache** guarantee within a single `@Transactional` method?',
    options: [
      { id: 'a', text: 'Calling `findById(id)` twice for the same ID in one transaction executes only ONE SQL `SELECT` and returns the exact same Java object reference (`a == b`).', rationale: 'The `EntityManager` L1 cache enforces repeatable object identity within one transaction.' },
      { id: 'b', text: 'Shares cached entities globally across all Kubernetes pods via Redis.', rationale: 'Distributed shared caching is L2 cache (e.g., Redisson/Ehcache), not L1 Persistence Context.' },
      { id: 'c', text: 'Persists across HTTP requests even with `open-in-view=false`.', rationale: 'L1 cache lives and clears strictly with the transaction/Session.' },
      { id: 'd', text: 'Automatically skips dirty checking on transaction commit.', rationale: 'Hibernate dirty-checks managed entities inside L1 before flushing.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Session-scoped L1 cache vs cross-request L2 cache.',
    explanation: 'Hibernate’s L1 Persistence Context guarantees one object instance per primary key per Session, reducing redundant `findById` queries within one transaction—though holding huge loops in one transaction can bloat L1 memory unless periodically flushed/cleared.',
    referenceDoc: 'Hibernate ORM Guide — Persistence Context (L1 Cache)'
  },
  {
    id: 'qj2-25',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A Spring Batch / data-import service loads 500,000 entities sequentially inside ONE giant `@Transactional` loop using `repo.save(entity)`, causing `OutOfMemoryError: Java heap space` around row 180,000.',
    prompt: 'Why did the heap fill up, and how do you fix it?',
    options: [
      { id: 'a', text: 'Every saved entity remained pinned inside Hibernate’s L1 Persistence Context until transaction end; chunk work into smaller transactions (e.g., 500 rows per chunk via Spring Batch or `entityManager.flush(); entityManager.clear();`) or use `JdbcTemplate` batching.', rationale: 'Flushing and clearing L1 (or using chunked `JdbcTemplate.batchUpdate`) prevents unbounded Persistence Context retention.' },
      { id: 'b', text: 'Increase Hikari `maximum-pool-size` to 200.', rationale: 'The single thread uses 1 DB connection; Hibernate’s L1 Session map caused heap exhaustion.' },
      { id: 'c', text: 'Change `@Version` from `Long` to `Integer`.', rationale: 'Does not clear L1 Persistence Context entries.' },
      { id: 'd', text: 'Use `FetchType.EAGER` on parent references.', rationale: 'Pulls even more objects into L1 memory.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'L1 Persistence Context retains every managed entity until `clear()` or commit.',
    explanation: 'Long-running loops inside one JPA transaction accumulate every entity in Hibernate’s L1 session map. Use chunked transactions (`TransactionTemplate`/Spring Batch), `flush()+clear()`, or `JdbcTemplate` for bulk loads.',
    referenceDoc: 'Hibernate Bulk Processing — Flush and Clear Pattern'
  },
  {
    id: 'qj2-26',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Spring Boot 3, why is storing database passwords or third-party API keys directly in `application-prod.yml` checked into Git a severe compliance failure?',
    options: [
      { id: 'a', text: 'Git history retains plaintext secrets permanently across clones; inject secrets dynamically at runtime via environment variables backed by Vault / AWS Secrets Manager / Azure Key Vault (with rotation).', rationale: 'Committed secrets leak via repo history, forks, and container layers.' },
      { id: 'b', text: 'Spring Boot refuses to boot if `application-prod.yml` contains strings.', rationale: 'Boot allows YAML strings; security governance forbids plaintext secrets in VCS.' },
      { id: 'c', text: 'YAML files are automatically served publicly at `/actuator/env` without auth.', rationale: 'Actuator masks/restricts env by default, though keeping secrets out of Git & images is mandatory.' },
      { id: 'd', text: '`@Value` cannot read environment variables.', rationale: 'Spring Environment resolves OS env vars cleanly (`SPRING_DATASOURCE_PASSWORD`).' }
    ],
    correctOptionIds: ['a'],
    nudge: '12-Factor config & dynamic secret stores.',
    explanation: 'Externalize secrets cleanly out of Git into AWS Secrets Manager / Azure Key Vault / HashiCorp Vault integrated via IAM/OIDC workload identity.',
    referenceDoc: '12-Factor App & Spring Boot Externalized Config'
  },
  {
    id: 'qj2-27',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When mapping JPA inheritance or `@Embeddable` Value Objects (`Money(BigDecimal amount, String currency)`), why must `@EqualsAndHashCode` on `@Entity` classes NEVER include mutable fields or lazy `@OneToMany` associations?',
    options: [
      { id: 'a', text: 'Including mutable fields breaks `Set`/`Map` equality after persist (null ID -> assigned ID), and including lazy collections triggers accidental SQL N+1 loads or `LazyInitializationException` inside `hashCode()`.', rationale: 'Lombok’s naive `@Data` on `@Entity` generates dangerous `equals`/`hashCode`/`toString` touching lazy relations.' },
      { id: 'b', text: 'Hibernate requires every `@Entity` to implement `Comparable`.', rationale: 'Entities do not need `Comparable`.' },
      { id: 'c', text: 'JPA ignores `equals()` completely inside Java Sets.', rationale: 'Collection associations like `Set<OrderItem>` actively rely on `equals()` and `hashCode()`.' },
      { id: 'd', text: 'Lombok `@Data` improves SQL index selectivity.', rationale: 'Lombok generates Java bytecode methods, unrelated to SQL indexes.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Why is `@Data` on JPA `@Entity` classes a famous 5-YOE antipattern?',
    explanation: 'Never slap Lombok `@Data` blindly onto `@Entity` classes: `@ToString` / `@EqualsAndHashCode` walk lazy associations triggering `LazyInitializationException` or N+1 SQL, and ID generation breaks Set hashes unless keyed properly (natural key or Hibernate-safe `getClass()`/`id` rules).',
    referenceDoc: 'Thorben Janssen / Vlad Mihalcea — Don’t Use Lombok @Data on JPA Entities'
  },
  {
    id: 'qj2-28',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Spring MVC, when should you choose `ResponseEntity<T>` vs throwing a domain exception caught by `@RestControllerAdvice`?',
    options: [
      { id: 'a', text: 'Return `ResponseEntity<T>` for normal valid outcomes needing custom headers/status (`201 Created` + `Location` header), and throw typed domain exceptions (`InsufficientFundsException`) mapped centrally to `ProblemDetail` inside `@RestControllerAdvice`.', rationale: 'Centralizing error serialization keeps controllers clean and guarantees uniform RFC 7807 API contracts.' },
      { id: 'b', text: 'Catch every exception inside every controller method manually with duplicate `try/catch` blocks.', rationale: 'Duplicates error formatting across dozens of endpoints.' },
      { id: 'c', text: 'Return `200 OK` with `{ "error": true }` inside the body.', rationale: 'Hiding errors under HTTP 200 breaks client/gateway retry, monitoring, and REST semantics.' },
      { id: 'd', text: 'Throw raw `java.lang.Error` on validation failures.', rationale: '`Error` signals fatal JVM issues.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Clean happy-path controllers + centralized error contract mapping.',
    explanation: 'Keeping controllers lean by returning `ResponseEntity` on success (e.g., `201 Created`) and delegating business/validation errors to `@RestControllerAdvice` ensures consistent `ProblemDetail` responses.',
    referenceDoc: 'Spring Boot REST Best Practices — ControllerAdvice'
  },
  {
    id: 'qj2-29',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens if `@Modifying` is placed on a Spring Data JPA bulk update (`@Query("UPDATE Order o SET o.status = \'EXPIRED\' WHERE ...")`) WITHOUT `clearAutomatically = true`?',
    options: [
      { id: 'a', text: 'Existing `Order` entities already loaded in the L1 Persistence Context retain stale pre-update field values during the remainder of that transaction.', rationale: 'Bulk JPQL `UPDATE`/`DELETE` bypasses L1 in-memory entity state unless `clearAutomatically = true` flushes and clears L1.' },
      { id: 'b', text: 'The SQL `UPDATE` runs inside a read replica.', rationale: 'Executes on the current transactional datasource.' },
      { id: 'c', text: 'Hibernate automatically disables PostgreSQL WAL logging.', rationale: 'Database WAL logging is unaffected.' },
      { id: 'd', text: 'Throws `QueryTimeoutException` immediately.', rationale: 'Runs normally unless locked.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'L1 cache synchronization on JPQL bulk `UPDATE`/`DELETE` statements.',
    explanation: 'JPQL bulk queries run directly against the database, leaving stale entities in Hibernate’s L1 cache; set `@Modifying(flushAutomatically = true, clearAutomatically = true)` so subsequent reads see updated state.',
    referenceDoc: 'Spring Data JPA Reference — Modifying Queries'
  },
  {
    id: 'qj2-30',
    trackId: 'JFS-CORE',
    domainId: 'j-d2',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Which HTTP CORS trap occurs in Chrome when a Spring Boot API sets `.allowCredentials(true)` alongside `.allowedOrigins("*")`?',
    options: [
      { id: 'a', text: 'The CORS spec forbids wildcard `*` origin when credentials/cookies are allowed (Spring throws an `IllegalArgumentException` at startup). Use explicit origins or `allowedOriginPatterns`.', rationale: 'Credentialed cross-origin requests require explicit origin matching.' },
      { id: 'b', text: 'Spring disables HTTPS automatically.', rationale: 'TLS is unrelated.' },
      { id: 'c', text: 'Chrome upgrades `GET` requests to `DELETE`.', rationale: 'HTTP verbs never mutate automatically.' },
      { id: 'd', text: 'Spring Security strips JWT bodies.', rationale: 'Fails fast at CORS configuration validation.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`allowCredentials(true)` + `allowedOrigins("*")` spec violation.',
    explanation: 'When cookies or Authorization credentials are permitted (`allowCredentials(true)`), browsers and Spring Security reject literal `"*"` origins; configure exact origins (or explicit domain patterns like `https://*.deloitte-client.com`).',
    referenceDoc: 'Spring Framework CORS — Credentials & Origin Patterns'
  },

  // j-d3: Microservices, REST & Event-Driven Kafka (12 Qs)
  {
    id: 'qj2-31',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should an enterprise microservice polling a PostgreSQL `outbox_events` table across 4 replicas use `SELECT ... FOR UPDATE SKIP LOCKED LIMIT 50`?',
    options: [
      { id: 'a', text: 'Each replica atomically claims a disjoint batch of unpublished rows without blocking or duplicating work already locked by sibling replicas.', rationale: '`SKIP LOCKED` turns a relational table into a safe multi-worker queue without lock contention.' },
      { id: 'b', text: '`SKIP LOCKED` deletes the outbox table automatically at midnight.', rationale: 'Retention cleanup requires an explicit archival/delete step.' },
      { id: 'c', text: 'It bypasses ACID transactions completely.', rationale: 'Executes strictly inside an ACID transaction holding locks until relayed & marked sent.' },
      { id: 'd', text: 'It forces Kafka consumers to read SQL directly.', rationale: 'Relays rows to Kafka topics cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing 4 outbox worker pods from publishing duplicate Kafka events simultaneously.',
    explanation: '`FOR UPDATE SKIP LOCKED` ensures concurrent polling pods skip locked rows claimed by peers—or use Debezium CDC reading Postgres WAL directly with a single logical stream.',
    referenceDoc: 'PostgreSQL — SKIP LOCKED Work Queues & Outbox Relays'
  },
  {
    id: 'qj2-32',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'During a high-volume holiday sale, a `Notification` Kafka consumer takes 7 minutes to process a single batch of 500 emails (`max.poll.records=500`) exceeding `max.poll.interval.ms` (5 minutes).',
    prompt: 'What destructive loop begins in the Kafka Consumer Group?',
    options: [
      { id: 'a', text: 'The broker assumes the consumer died, kicks it out, triggers a rebalance, and another pod re-processes the same uncommitted batch repeatedly ("livelock / duplicate storm").', rationale: 'Exceeding `max.poll.interval.ms` triggers rebalance eviction and infinite redelivery of uncommitted offsets.' },
      { id: 'b', text: 'Kafka pauses all producers globally.', rationale: 'Producers remain unaffected.' },
      { id: 'c', text: 'Consumer offsets commit automatically halfway through the 500 emails.', rationale: 'Auto-commit only fires inside `poll()` cycles.' },
      { id: 'd', text: 'The topic shrinks down to 1 partition.', rationale: 'Partition counts stay fixed.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`max.poll.interval.ms` vs batch processing time.',
    explanation: 'Lower `max.poll.records` (e.g., `20–50`), offload slow SMTP calls asynchronously or tune `max.poll.interval.ms` appropriately so every batch completes well inside the poll interval.',
    referenceDoc: 'Apache Kafka Consumer Tuning — max.poll.interval.ms vs max.poll.records'
  },
  {
    id: 'qj2-33',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-2',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'In Spring Cloud / Resilience4j, why is a **Bulkhead** (semaphore or thread pool cap) paired alongside a `CircuitBreaker` when calling 3 external third-party partners (Tax, Shipping, Fraud)?',
    options: [
      { id: 'a', text: 'Before the CircuitBreaker even opens, a Bulkhead bounds how many Tomcat threads a slow Fraud vendor can occupy so Tax and Checkout health stay insulated.', rationale: 'Like ship compartments, Bulkheads contain latency failures to one dependency pool.' },
      { id: 'b', text: 'Bulkhead encrypts HTTP headers between pods.', rationale: 'Encryption is TLS/mTLS.' },
      { id: 'c', text: 'Bulkhead doubles the Kafka partition count.', rationale: 'Applies to resource isolation inside service callers.' },
      { id: 'd', text: 'Bulkhead caches responses in browser cookies.', rationale: 'Caches are unrelated to Bulkhead concurrency limits.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Containing blast radius before slow dependencies exhaust all worker threads.',
    explanation: 'A CircuitBreaker tracks error/slow ratios over a window; a Bulkhead immediately caps concurrent in-flight slots for one partner so unrelated routes never starve.',
    referenceDoc: 'Microsoft Azure & Resilience4j — Bulkhead Pattern'
  },
  {
    id: 'qj2-34',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When implementing a **Webhook** receiver from Stripe/Adyen in Spring Boot, what two checks guarantee security and zero duplicate processing?',
    options: [
      { id: 'a', text: 'Verify the HMAC cryptographic signature header (`X-Signature`) against the raw request body bytes AND deduplicate the provider `eventId` atomically in a `processed_webhooks` unique table.', rationale: 'HMAC signature verification blocks spoofed requests; event ID deduplication handles Stripe’s at-least-once retries safely.' },
      { id: 'b', text: 'Allowlist only the `User-Agent: Stripe` HTTP header.', rationale: 'User-Agent strings are trivially spoofed by attackers.' },
      { id: 'c', text: 'Require a React browser JWT cookie on Stripe’s server-to-server webhook POST.', rationale: 'External webhooks arrive server-to-server without user browser cookies.' },
      { id: 'd', text: 'Wait 10 minutes before replying HTTP 200.', rationale: 'Slow responses trigger webhook timeouts and extra retries; enqueue/persist fast and reply `200 OK` immediately.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Cryptographic authenticity + at-least-once webhook deduplication.',
    explanation: 'Verify webhook HMAC signatures over raw bytes (constant-time comparison), enqueue/persist idempotently by `eventId`, and return `200 OK` fast.',
    referenceDoc: 'Webhook Engineering — Signature Verification & Idempotency'
  },
  {
    id: 'qj2-35',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why should microservice events published to Kafka avoid sending minimal "thin" IDs ONLY if high scale allows self-contained **Event-Carried State Transfer**—or inversely, why might regulated PII domains prefer thin notification IDs?',
    options: [
      { id: 'a', text: 'Fat state-transfer events reduce synchronous callback traffic back to the producer, whereas thin ID-only events ("claim check") avoid broadcasting sensitive PII/huge payloads across topics and always fetch fresh state.', rationale: 'Knowing when to send fat events vs Claim-Check / thin IDs is a key distributed architecture tradeoff.' },
      { id: 'b', text: 'Kafka forbids JSON objects larger than 100 bytes.', rationale: 'Default Kafka message limit is ~1MB (far above 100 bytes).' },
      { id: 'c', text: 'Thin events run synchronously over HTTP instead of Kafka.', rationale: 'Both travel asynchronously over Kafka topics.' },
      { id: 'd', text: 'Fat events require PostgreSQL foreign keys across microservices.', rationale: 'Microservices keep separate databases.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Coupling/chattiness tradeoff vs stale-read/PII-compliance tradeoff.',
    explanation: 'Event-Carried State Transfer eliminates callback storms; Claim-Check / thin events keep large blobs or regulated PII off shared message buses and guarantee up-to-date authorization checks.',
    referenceDoc: 'Enterprise Integration Patterns — Event-Carried State vs Claim Check'
  },
  {
    id: 'qj2-36',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens if a Kafka **schema evolution** adds a brand-new field to an Avro/Protobuf/JSON Schema event without providing a **default value**, while older consumers haven’t deployed yet?',
    options: [
      { id: 'a', text: 'Breaks **Backward/Forward Compatibility** in Confluent Schema Registry, causing either registry rejection at CI/publish time or consumer deserialization failures.', rationale: 'Adding optional fields with explicit defaults preserves safe independent microservice rollouts.' },
      { id: 'b', text: 'Kafka converts Avro automatically into XML.', rationale: 'Kafka treats values as byte arrays.' },
      { id: 'c', text: 'Schema Registry silently deletes old topics.', rationale: 'Schema Registry rejects incompatible schema evolution rather than deleting topics.' },
      { id: 'd', text: 'All consumer offsets rewind to 0.', rationale: 'Offsets do not rewind on schema updates.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Schema Registry compatibility rules (`BACKWARD`, `FULL`).',
    explanation: 'Independent microservice deployments require backward/forward-compatible schemas: add new fields as optional with defaults, never rename/delete required fields incompatibly in place.',
    referenceDoc: 'Confluent Schema Registry — Schema Evolution & Compatibility'
  },
  {
    id: 'qj2-37',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In a Saga with Order -> Inventory -> Payment, why is the **Pivot Transaction** (the point of no return, e.g. non-refundable external charge or irreversible shipment) placed carefully after reversible reservations?',
    options: [
      { id: 'a', text: 'Steps before the pivot transaction can be cleanly compensated/rolled back on failure; once the pivot succeeds, downstream steps must retry forward until eventual completion.', rationale: 'Every Saga divides into Compensable steps -> Pivot Transaction -> Retriable steps.' },
      { id: 'b', text: 'The pivot transaction runs inside the browser JavaScript thread.', rationale: 'Sagas run reliably on backend orchestration/event systems.' },
      { id: 'c', text: 'Pivot transactions lock every table across all microservices simultaneously.', rationale: 'Sagas avoid distributed two-phase locking.' },
      { id: 'd', text: 'Pivot transactions automatically cancel customer notifications.', rationale: 'Retriable notifications fire after pivot completion.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Compensable -> Pivot -> Retriable Saga structure.',
    explanation: 'Ordering Saga steps as Compensable (reserve inventory) -> Pivot (capture payment) -> Retriable (schedule shipping, send receipt) minimizes messy external refunds.',
    referenceDoc: 'Chris Richardson — Saga Compensable, Pivot & Retriable Transactions'
  },
  {
    id: 'qj2-38',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should internal Spring Boot microservices pass **Correlation / Trace IDs** (`traceparent`, `X-Correlation-ID`) across both synchronous `RestClient` hops AND asynchronous Kafka message headers?',
    options: [
      { id: 'a', text: 'Enables reconstructing a single end-to-end customer request across async broker hops and dozens of pods inside Kibana/Splunk/OpenTelemetry during Sev-1 incidents.', rationale: 'Without async header propagation, traces break the moment an event hits Kafka.' },
      { id: 'b', text: 'Kafka requires correlation IDs to assign partition keys.', rationale: 'Partitioning uses the Kafka record key, whereas tracing uses Kafka headers.' },
      { id: 'c', text: 'Replaces JWT authentication completely.', rationale: 'Correlation IDs are observability metadata, not security credentials.' },
      { id: 'd', text: 'Compresses JSON payloads by 50%.', rationale: 'Headers add tiny tracing metadata.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'End-to-end distributed tracing across sync HTTP + async Kafka.',
    explanation: 'Micrometer Tracing / OpenTelemetry automatically injects W3C `traceparent` into `RestClient` and `KafkaTemplate` headers so traces connect seamlessly across asynchronous queues.',
    referenceDoc: 'Spring Boot 3 Observability — Kafka Trace Propagation'
  },
  {
    id: 'qj2-39',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What HTTP response status code + header pattern is cleanest when an expensive report generation API (`POST /api/reports/export`) offloads execution asynchronously to a background worker?',
    options: [
      { id: 'a', text: '`202 Accepted` with a `Location: /api/reports/jobs/{jobId}` polling URI (or WebSocket/SSE progress stream) instead of blocking an HTTP thread for 90 seconds.', rationale: '202 Accepted cleanly separates job submission from long-running async execution.' },
      { id: 'b', text: '`200 OK` while hanging the HTTP socket open for 3 minutes.', rationale: 'API Gateways/ALBs routinely time out idle sockets at 60s and exhaust Tomcat threads.' },
      { id: 'c', text: '`404 Not Found` until the PDF finishes.', rationale: '404 misleads clients into assuming the API route failed.' },
      { id: 'd', text: '`301 Moved Permanently`', rationale: '301 caches permanent URL redirects in browsers.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Asynchronous Request-Reply REST pattern.',
    explanation: 'Returning `202 Accepted` with a status-check `Location` endpoint (plus `Retry-After` guidance) prevents gateway timeouts and frees web worker threads.',
    referenceDoc: 'REST API Design — Async Request-Reply (202 Accepted)'
  },
  {
    id: 'qj2-40',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why is **Exponential Backoff with Full Jitter** essential when retrying transient 503/429 responses from a recovering downstream microservice?',
    options: [
      { id: 'a', text: 'Spread-out randomized retry delays prevent synchronized client herds ("thundering herd") from crashing the downstream service again the instant it restarts.', rationale: 'Without random jitter, 1,000 clients that timed out together all retry at the exact same millisecond.' },
      { id: 'b', text: 'Jitter randomizes the HTTP payload fields to bypass validation.', rationale: 'Jitter randomizes wait durations, not request payloads.' },
      { id: 'c', text: 'Backoff forces TCP sockets to skip TLS handshakes.', rationale: 'TLS security remains active.' },
      { id: 'd', text: 'Exponential backoff disables HTTP status checks.', rationale: 'Retries still inspect status codes or `Retry-After` headers.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing synchronized thundering-herd retries.',
    explanation: 'Adding random jitter (`sleep(random(0, min(cap, base * 2^attempt)))`) distributes retry spikes smoothly across time so recovering services stabilize.',
    referenceDoc: 'AWS Architecture Blog — Exponential Backoff And Jitter'
  },
  {
    id: 'qj2-41',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'multi',
    prompt: 'Which TWO practices prevent Spring Boot **API Gateway** routes from becoming a brittle "distributed monolith" bottleneck? (Choose 2)',
    options: [
      { id: 'a', text: 'Keep cross-cutting edge concerns (auth/JWT validation, rate limiting, routing, TLS, correlation headers) at the Gateway while keeping domain business logic inside services.', rationale: 'Smart endpoints and dumb pipes prevent coupling business logic inside gateway configs.' },
      { id: 'b', text: 'Ensure downstream service teams own their OpenAPI contracts and route registrations rather than one central bottleneck team approving every endpoint edit.', rationale: 'Federated route ownership preserves microservice deployment autonomy.' },
      { id: 'c', text: 'Put JPA `@Entity` classes and direct PostgreSQL SQL joins inside Spring Cloud Gateway.', rationale: 'Putting DB connections/business joins inside the API Gateway turns it into a slow single-point-of-failure monolith.' },
      { id: 'd', text: 'Set infinite read timeouts on all Gateway routes.', rationale: 'Unbounded timeouts let one failing downstream service hang the entire gateway.' }
    ],
    correctOptionIds: ['a', 'b'],
    nudge: 'Cross-cutting edge concerns only — keep domain logic out of the API Gateway.',
    explanation: 'API Gateways belong strictly to edge routing, authentication, rate limits, and telemetry; embedding business logic or shared DB access recreates monolithic coupling.',
    referenceDoc: 'Microservices Architecture — API Gateway Boundaries'
  },
  {
    id: 'qj2-42',
    trackId: 'JFS-CORE',
    domainId: 'j-d3',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When implementing soft deletes (`deleted_at IS NOT NULL`) on a PostgreSQL `users` table with a `UNIQUE (email)` constraint, what breaks when a deleted user tries to re-register with the same email?',
    options: [
      { id: 'a', text: 'A plain `UNIQUE(email)` constraint blocks re-registration of soft-deleted emails unless replaced with a **Partial Unique Index**: `CREATE UNIQUE INDEX uq_active_email ON users(email) WHERE deleted_at IS NULL`.', rationale: 'Partial unique indexes enforce uniqueness strictly among active non-deleted rows.' },
      { id: 'b', text: 'PostgreSQL automatically ignores soft-deleted rows in unique indexes.', rationale: 'PostgreSQL has no special knowledge of a custom `deleted_at` column without `WHERE deleted_at IS NULL`.' },
      { id: 'c', text: 'Spring Data JPA deletes the old row permanently on `@SQLRestriction`.', rationale: '`@SQLRestriction` only appends a `WHERE` filter to queries; it does not modify DDL unique constraints.' },
      { id: 'd', text: 'B-Tree indexes refuse nullable columns.', rationale: 'Nullable columns work normally in indexes.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Soft deletes + database uniqueness constraints.',
    explanation: 'Partial unique indexes (`WHERE deleted_at IS NULL`) let deleted historical audit rows coexist cleanly while enforcing uniqueness for active users.',
    referenceDoc: 'PostgreSQL Docs — Partial Unique Indexes for Soft Deletes'
  },

  // j-d4: React 18/19, TypeScript & Frontend Architecture (11 Qs)
  {
    id: 'qj2-43',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A parent `<Dashboard />` passes `onSelect={(id) => openDrawer(id)}` into `<MemoizedDataGrid rows={rows} onSelect={onSelect} />` where `MemoizedDataGrid` is wrapped in `React.memo`.',
    prompt: 'Why does `<MemoizedDataGrid />` STILL re-render every time an unrelated header clock ticks every second in `<Dashboard />`?',
    options: [
      { id: 'a', text: 'The inline arrow function `onSelect={(id) => ...}` creates a brand-new function identity on every `<Dashboard />` render, failing shallow prop equality in `React.memo` unless wrapped in `useCallback`.', rationale: '`React.memo` compares props with `Object.is`; unstable inline callbacks break memoization unless `useCallback` stabilizes them.' },
      { id: 'b', text: '`React.memo` ignores array props like `rows`.', rationale: '`React.memo` checks all props including `rows` by reference.' },
      { id: 'c', text: 'React forbids passing callbacks into memoized children.', rationale: 'Callbacks stabilized with `useCallback` work seamlessly with `React.memo`.' },
      { id: 'd', text: 'Browser `setInterval` skips `React.memo` caches.', rationale: 'The unstable inline function reference in parent re-renders causes the cache miss.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`React.memo` shallow equality requires stable `rows` AND stable `onSelect` references.',
    explanation: '`React.memo` only skips re-rendering when ALL props preserve `Object.is` identity. Stabilize `onSelect` with `useCallback` (or push the ticking clock down into an isolated `<HeaderClock />` child so `<Dashboard />` doesn’t re-render at all!).',
    referenceDoc: 'React Docs — React.memo & Skipping Re-renders'
  },
  {
    id: 'qj2-44',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an enterprise consulting workspace, why does isolating a ticking clock or fast hover state down into a small leaf component `<LiveClock />` often beat `useMemo` + `useCallback` across a huge parent?',
    options: [
      { id: 'a', text: 'State colocation limits re-renders cleanly to `<LiveClock />` alone without triggering reconciliation or allocating memo closures across the parent dashboard.', rationale: 'Pushing fast-changing state down (or passing stable `children`) is the simplest, fastest React optimization.' },
      { id: 'b', text: 'Leaf components automatically persist state into PostgreSQL.', rationale: 'Component placement optimizes render trees only.' },
      { id: 'c', text: 'React prohibits `useState` inside root components.', rationale: 'Root components can hold state, though isolating volatile state saves subtree work.' },
      { id: 'd', text: '`useMemo` stops working in React 19.', rationale: '`useMemo` remains supported alongside the React Compiler.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Before adding `useMemo` everywhere, push volatile state down or lift static JSX (`children`).',
    explanation: 'Good composition (moving ticking/input state into leaf components or passing expensive trees as `children`) stops parent re-renders cleanly with zero memoization boilerplate.',
    referenceDoc: 'Dan Abramov / React Docs — Moving State Down & Component Composition'
  },
  {
    id: 'qj2-45',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In React 18 development mode, `<StrictMode>` intentionally mounts, unmounts, and remounts components twice on load. Why does React do this, and what bug does it catch immediately?',
    options: [
      { id: 'a', text: 'It verifies that effects are pure and resilient by catching missing `useEffect` cleanups (unclosed WebSockets, uncancelled `fetch` requests, leaked `setInterval` timers) before production.', rationale: 'If an effect works cleanly across double mount/cleanup/remount in dev, back/forward navigation and Fast Refresh won’t leak.' },
      { id: 'b', text: 'It doubles network throughput in production builds.', rationale: 'StrictMode double-invocation runs strictly in development builds, never in production.' },
      { id: 'c', text: 'It forces Redux stores to serialize into cookies.', rationale: 'Unrelated to Redux cookies.' },
      { id: 'd', text: 'It disables TypeScript type checking.', rationale: 'Does not touch TypeScript compilation.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Never delete `<StrictMode>` to "fix" duplicate API calls—fix missing effect cleanup!',
    explanation: 'StrictMode intentionally stress-tests effect setup + cleanup pairs during local dev so missing `AbortController.abort()`, `ws.close()`, or `clearInterval()` bugs get caught immediately.',
    referenceDoc: 'React Docs — StrictMode Effect Resiliency Checks'
  },
  {
    id: 'qj2-46',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When implementing an **Optimistic Update** in TanStack Query (e.g., toggling a task’s "Approved" badge immediately before the Spring Boot `PATCH` finishes), what must `onMutate` and `onError` handle cleanly?',
    options: [
      { id: 'a', text: 'In `onMutate`, cancel active refetches (`cancelQueries`), snapshot previous cache data, and apply the optimistic patch; in `onError`, roll back to the snapshot; in `onSettled`, `invalidateQueries` to sync server truth.', rationale: 'Cancel -> Snapshot -> Optimistic Patch -> Rollback on Error -> Invalidate on Settled guarantees zero UI drift.' },
      { id: 'b', text: 'Skip snapshot rollback and simply reload the browser tab on server errors.', rationale: 'Reloads destroy user context.' },
      { id: 'c', text: 'Delete all browser cookies inside `onMutate`.', rationale: 'Clears user auth unexpectedly.' },
      { id: 'd', text: 'Disable `retry` globally on every query.', rationale: 'Unnecessary for clean optimistic mutation rollbacks.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Cancel in-flight queries -> Snapshot -> Optimistically update -> Roll back on error.',
    explanation: 'Following TanStack Query’s canonical `onMutate` / `onError` / `onSettled` lifecycle gives snappy instant UI updates while recovering gracefully on 409/500 API rejections.',
    referenceDoc: 'TanStack Query Docs — Optimistic Updates & Rollback'
  },
  {
    id: 'qj2-47',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why does React escape string text children (`<p>{userComment}</p>`) automatically against Cross-Site Scripting (XSS), and which JSX escape hatch re-introduces XSS risk if misused?',
    options: [
      { id: 'a', text: 'JSX escapes strings safely by default; passing unsanitized HTML into `dangerouslySetInnerHTML` (or unvalidated `href="javascript:..."` links) re-opens XSS vulnerabilities.', rationale: 'Always sanitize raw HTML with DOMPurify and reject non-`http(s)` link protocols.' },
      { id: 'b', text: 'React compiles JSX directly to PostgreSQL stored procedures.', rationale: 'JSX compiles to `React.createElement` / `jsx` JS calls.' },
      { id: 'c', text: '`useState` blocks XSS even inside `eval()`.', rationale: '`eval()` executes arbitrary scripts regardless of React.' },
      { id: 'd', text: 'CSS Modules execute untrusted `<script>` tags.', rationale: 'Plain CSS classes don’t execute JS.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`dangerouslySetInnerHTML` and `javascript:` URLs.',
    explanation: 'Treat `dangerouslySetInnerHTML` with extreme caution (sanitize strictly via DOMPurify) and validate user-supplied link protocols (`https:` / `http:` only) so `javascript:alert(...)` cannot execute.',
    referenceDoc: 'OWASP React Security Cheat Sheet'
  },
  {
    id: 'qj2-48',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When tuning **Core Web Vitals** (`LCP` Largest Contentful Paint, `CLS` Cumulative Layout Shift, `INP` Interaction to Next Paint) on a React enterprise app, what prevents a sharp **CLS** layout jump when dynamic cards/images load?',
    options: [
      { id: 'a', text: 'Reserve explicit `width`/`height` or `aspect-ratio` dimensions and fixed-height skeleton placeholders before async images/charts render.', rationale: 'Reserved geometry prevents content below from violently shifting down once data arrives.' },
      { id: 'b', text: 'Wait to render the entire `<body>` until all 12 microservices return.', rationale: 'Blocking first paint wrecks LCP.' },
      { id: 'c', text: 'Remove all CSS Flexbox/Grid layouts.', rationale: 'Modern CSS grids paired with sized skeletons keep CLS near `0.00`.' },
      { id: 'd', text: 'Increase JWT expiration to 30 days.', rationale: 'Token TTL has zero impact on DOM layout shifts.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Fixing layout jumps (CLS) during async rendering.',
    explanation: 'Setting explicit container dimensions/aspect ratios on images, fonts (`font-display: swap` + fallback metrics), and skeleton loaders eliminates jarring CLS jumps.',
    referenceDoc: 'web.dev — Optimizing Cumulative Layout Shift (CLS) & INP'
  },
  {
    id: 'qj2-49',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In React Hook Form + Zod, how do you enforce both crisp field-level UI messages AND exact backend DTO parity without validating only on the client?',
    options: [
      { id: 'a', text: 'Validate fast interactively with Zod schema resolver in React Hook Form, ALSO validate authoritatively with Jakarta `@Valid` on the Spring Boot DTO, and map backend 400 field errors cleanly via `setError()`.', rationale: 'Client validation is UX; server validation is security; `setError()` seamlessly bridges server rule errors onto UI inputs.' },
      { id: 'b', text: 'Disable Spring Boot validation once Zod is added to React.', rationale: 'Attackers bypass React completely via `curl` or Postman.' },
      { id: 'c', text: 'Hide validation rules inside CSS `:invalid` without showing messages.', rationale: 'Hurts accessibility and error clarity.' },
      { id: 'd', text: 'Call `onChange` with `fetch` on every single character typed to validate required fields.', rationale: 'DDoSes your backend on every keystroke.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Client Zod = fast UX; Server `@Valid` = security; `setError` = seamless server error surfacing.',
    explanation: 'Never rely solely on frontend form checks. Combine fast Zod UX validation with authoritative Spring Bean Validation, mapping 400 `ProblemDetail` field errors back into `setError(field, ...)`.',
    referenceDoc: 'React Hook Form — Server-Side Validation Error Mapping'
  },
  {
    id: 'qj2-50',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When building an accessible modal dialog or dropdown menu in React, why should you prefer headless primitives (Radix UI / React Aria) or semantic `<dialog>` + keyboard handling over plain `<div onClick={...}>`?',
    options: [
      { id: 'a', text: 'They handle focus trapping, `Escape` closing, `aria-modal`/`aria-expanded` attributes, focus restoration on close, and Enter/Space keyboard navigation out of the box.', rationale: 'Clicking `<div>` elements breaks keyboard accessibility and screen readers cleanly solved by headless primitives.' },
      { id: 'b', text: '`<div>` tags do not render in React 19.', rationale: '`<div>` renders fine—just lacks native interactive semantics and keyboard support.' },
      { id: 'c', text: 'ARIA attributes speed up Vite builds by 3x.', rationale: 'ARIA serves screen readers and assistive tech.' },
      { id: 'd', text: 'Radix UI includes an embedded PostgreSQL client.', rationale: 'Radix provides accessible unstyled UI primitives.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Enterprise Deloitte accessibility compliance (WCAG 2.1 AA) + keyboard traps.',
    explanation: 'Deloitte government and enterprise portals enforce strict WCAG 2.1 AA compliance. Headless accessible primitives guarantee focus management, ARIA roles, and keyboard support.',
    referenceDoc: 'WAI-ARIA Authoring Practices & React Accessibility'
  },
  {
    id: 'qj2-51',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What problem does `React.useRef()` solve WITHOUT causing component re-renders?',
    options: [
      { id: 'a', text: 'Holding mutable instance references across renders—such as DOM element handles (`inputRef.current.focus()`), active timer IDs, or previous prop snapshots—without triggering a render on `.current` writes.', rationale: 'Updating `ref.current` mutates a persistent container synchronously without scheduling a React render.' },
      { id: 'b', text: 'Automatically persisting state in `localStorage`.', rationale: 'Refs live in component memory until unmount.' },
      { id: 'c', text: 'Replacing `useState` for visible counter UI numbers.', rationale: 'Updating a ref does not re-render JSX text on screen; visible UI data belongs in `useState`.' },
      { id: 'd', text: 'Sharing authenticated JWTs globally across browser tabs.', rationale: 'Refs are scoped to one mounted component instance.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Mutable persistent escape hatch vs render-triggering UI state.',
    explanation: 'Use `useRef` for DOM node handles, timer/socket IDs, and non-visual flags; avoid reading or writing `ref.current` unpredictably during the render body itself.',
    referenceDoc: 'React Docs — Referencing Values with Refs'
  },
  {
    id: 'qj2-52',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When using **MSW (Mock Service Worker)** alongside Vitest/Jest + React Testing Library, what advantage does MSW offer over mocking `global.fetch` manually in every test?',
    options: [
      { id: 'a', text: 'MSW intercepts real HTTP requests at the network boundary using realistic REST handlers, letting your actual TanStack Query / `fetch` client, headers, and error handling execute authentically.', rationale: 'Mocking at the network layer tests real client serialization/error logic without brittle `jest.spyOn(axios)` mocks.' },
      { id: 'b', text: 'MSW starts a full production Oracle database locally.', rationale: 'MSW intercepts HTTP calls in Node/browser cleanly without external databases.' },
      { id: 'c', text: 'MSW automatically fixes Spring Boot N+1 queries.', rationale: 'MSW runs strictly for frontend/JS HTTP interception.' },
      { id: 'd', text: 'MSW disables React Testing Library cleanup.', rationale: 'RTL cleanup still resets DOM cleanly between tests.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Testing authentic network client + query logic via request interception.',
    explanation: 'MSW lets your components run their real `fetch`/Axios/TanStack Query code paths while deterministically simulating 200, 401, 409, and 500 backend responses.',
    referenceDoc: 'MSW Docs — Network-Level Mocking with React Testing Library'
  },
  {
    id: 'qj2-53',
    trackId: 'JFS-CORE',
    domainId: 'j-d4',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In TypeScript, what makes `unknown` safer than `any` when parsing untrusted JSON responses or error payloads in `catch (err: unknown)`?',
    options: [
      { id: 'a', text: '`unknown` forces explicit type narrowing (`if (err instanceof Error)` or Zod schema parsing) before accessing properties, whereas `any` silently disables all type checking.', rationale: 'Strict TypeScript (`useUnknownInCatchVariables`) prevents unchecked `err.response.data.msg` crashes.' },
      { id: 'b', text: '`unknown` coerces strings automatically into numbers.', rationale: 'TypeScript performs zero runtime coercion.' },
      { id: 'c', text: '`any` throws a compile error whenever imported.', rationale: '`any` compiles permissively—which is the danger.' },
      { id: 'd', text: '`unknown` strips properties from JSON at runtime.', rationale: 'Types vanish at runtime; `unknown` enforces compile-time guards.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Type-safe narrowing vs disabling the compiler.',
    explanation: '`unknown` is the type-safe top type: you must narrow or validate values before reading methods/fields, catching runtime undefined bugs early.',
    referenceDoc: 'TypeScript Handbook — unknown vs any'
  },

  // j-d5: SQL, Indexing, Redis Caching & Performance (7 Qs)
  {
    id: 'qj2-54',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When reading a PostgreSQL `EXPLAIN (ANALYZE, BUFFERS)` plan, what does seeing `actual rows=1` alongside `estimated rows=45000` (and `Seq Scan` instead of `Index Scan`) usually indicate?',
    options: [
      { id: 'a', text: 'Outdated table statistics (`ANALYZE` needed) or correlated skew across columns, causing the query planner to pick a bad plan; run `ANALYZE` or add `CREATE STATISTICS` / adjust indexes.', rationale: 'Stale cardinality estimates mislead the cost-based optimizer into picking Sequential Scans or bad Join orders.' },
      { id: 'b', text: 'PostgreSQL RAM is physically faulty.', rationale: 'Row misestimation is a planner statistics issue, not faulty RAM.' },
      { id: 'c', text: 'The index is stored inside Redis.', rationale: 'Postgres plans locally over its own storage/indexes.' },
      { id: 'd', text: '`BUFFERS` deleted the primary key.', rationale: '`EXPLAIN ANALYZE` measures I/O; it never deletes constraints.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Compare `estimated` vs `actual` row counts in `EXPLAIN ANALYZE`.',
    explanation: 'Massive mismatches between estimated and actual row counts expose stale table stats (`autovacuum`/`ANALYZE`) or multi-column correlation skew—fixing stats restores clean Index Scans and Hash/Nested Loop join choices.',
    referenceDoc: 'PostgreSQL Docs — Using EXPLAIN ANALYZE & Planner Statistics'
  },
  {
    id: 'qj2-55',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How does a **Covering Index** (`CREATE INDEX idx_inv_cover ON invoices(tenant_id, status) INCLUDE (total_amount, due_date)`) speed up read-heavy dashboards?',
    options: [
      { id: 'a', text: 'Satisfies the query completely via an **Index-Only Scan** directly from index leaf pages without random disk lookups back into the main table heap (when visibility map allows).', rationale: 'Avoiding heap fetches cuts random disk I/O dramatically on hot queries.' },
      { id: 'b', text: 'Deletes the underlying `invoices` table to save disk space.', rationale: 'The table stays intact; `INCLUDE` stores extra payload columns inside index leaf nodes.' },
      { id: 'c', text: 'Makes `INSERT` statements 10x faster.', rationale: 'Extra indexes slightly slow writes in exchange for huge read speedups.' },
      { id: 'd', text: 'Converts PostgreSQL into a document database.', rationale: 'Still standard relational B-Tree storage.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Eliminating random heap lookups with `INCLUDE` covering columns.',
    explanation: 'Covering indexes (`INCLUDE`) place non-key projected columns in index leaf pages so PostgreSQL serves high-QPS list/summary queries via fast Index-Only Scans.',
    referenceDoc: 'PostgreSQL Docs — Index-Only Scans & INCLUDE Clause'
  },
  {
    id: 'qj2-56',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why is adding 15 redundant indexes onto a high-write `transactions` table harmful?',
    options: [
      { id: 'a', text: 'Every `INSERT`, `UPDATE` (non-HOT), and `DELETE` must maintain all 15 B-Tree structures and emit extra WAL writes, throttling write throughput and bloating RAM/disk.', rationale: 'Indexes accelerate reads at the direct expense of write amplification and vacuum/WAL overhead.' },
      { id: 'b', text: 'PostgreSQL crashes if a table has more than 4 indexes.', rationale: 'Postgres allows many indexes; write amplification is the bottleneck.' },
      { id: 'c', text: 'Indexes force all queries to run sequentially.', rationale: 'Excessive indexes hurt writes and bloat planner analysis time.' },
      { id: 'd', text: 'B-Tree indexes disable primary key uniqueness.', rationale: 'Primary keys remain enforced.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Read amplification win vs Write amplification cost.',
    explanation: 'Audit `pg_stat_user_indexes` regularly to prune unused indexes—especially overlapping prefixes where `(a, b)` already covers single-column `(a)` lookups.',
    referenceDoc: 'PostgreSQL Performance — Index Write Amplification'
  },
  {
    id: 'qj2-57',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When querying **non-existent keys** repeatedly (e.g., an attacker scanning `/api/users/unknown-uuid-1..100000`), every Redis Cache-Aside lookup misses and hits PostgreSQL (**Cache Penetration**). How do you shield PostgreSQL?',
    options: [
      { id: 'a', text: 'Cache short-TTL **Null / Empty Sentinel** entries in Redis (`ttl=60s`) for missing keys AND/OR front-load a lightweight **Bloom Filter** in Redis/memory to reject impossible IDs in `O(1)`.', rationale: 'Negative caching and Bloom filters block non-existent-ID floods from hammering the database.' },
      { id: 'b', text: 'Disable Redis completely so Postgres takes 100% of reads directly.', rationale: 'Exposes PostgreSQL directly to the flood.' },
      { id: 'c', text: 'Set Redis TTL to 10 years on valid keys only.', rationale: 'Valid-key TTL does nothing for non-existent miss keys.' },
      { id: 'd', text: 'Use `READ UNCOMMITTED` isolation.', rationale: 'Irrelevant to non-existent key scans.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Cache Penetration (missing-key floods) defense.',
    explanation: 'Negative caching (short TTL sentinel in Redis) + optional Bloom Filters stop scanners requesting non-existent keys from bypassing Redis straight into DB connections.',
    referenceDoc: 'Redis Caching Architecture — Cache Penetration, Avalanche & Breakdown'
  },
  {
    id: 'qj2-58',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Redis configured as an ephemeral application cache (`2 GB` limit), what happens under traffic burst if `maxmemory-policy` is left at default **`noeviction`**?',
    options: [
      { id: 'a', text: 'Once Redis hits 2 GB, ALL `SET` / write commands fail with `OOM command not allowed when used memory > maxmemory`, crashing cache writes and session creation.', rationale: 'Caches should explicitly configure `allkeys-lru` (or `allkeys-lfu` / `volatile-lru`) so stale entries evict gracefully instead of rejecting writes.' },
      { id: 'b', text: 'Redis automatically deletes the oldest keys cleanly.', rationale: '`noeviction` refuses writes rather than evicting!' },
      { id: 'c', text: 'Redis expands onto infinite cloud swap transparently.', rationale: 'Bounded memory triggers `OOM` errors under `noeviction`.' },
      { id: 'd', text: 'PostgreSQL deletes matching tables.', rationale: 'Redis errors stay isolated to Redis calls unless unhandled.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Note `noeviction` vs `allkeys-lru` (use `noeviction` ONLY when Redis acts as durable queue/rate-limiter state you cannot lose, `allkeys-lru` for pure caches).',
    explanation: 'Separating pure volatile cache Redis (`allkeys-lru`) from durable session/Outbox/rate-limit Redis (`noeviction` + AOF/persistence) prevents accidental eviction of critical tokens or OOM crashes on caches.',
    referenceDoc: 'Redis Docs — Key Eviction Policies (maxmemory-policy)'
  },
  {
    id: 'qj2-59',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Compare `DELETE FROM audit_logs WHERE created_at < \'2025-01-01\'` (20M old rows) vs **PostgreSQL Declarative Range Partitioning** (`PARTITION BY RANGE (created_at)`) for purging historical audit logs.',
    options: [
      { id: 'a', text: 'Range partitioning lets you run `DROP TABLE audit_logs_2024_01` (or `DETACH PARTITION`) in milliseconds with zero table bloat, whereas mass `DELETE` generates huge WAL spikes and heavy `VACUUM` overhead.', rationale: 'Dropping an expired monthly partition reclaims storage instantaneously with minimal I/O lock.' },
      { id: 'b', text: 'Mass `DELETE` frees OS disk space immediately without `VACUUM`.', rationale: '`DELETE` marks dead tuples internally; disk space isn’t returned to OS without `VACUUM FULL`/table rewrite.' },
      { id: 'c', text: 'Partitioning disables SQL `WHERE created_at` queries.', rationale: 'Query planner partition-prunes directly on `created_at` filters!' },
      { id: 'd', text: 'Range partitioning removes ACID guarantees.', rationale: 'Partitioned tables remain 100% ACID.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Instant partition drop vs 20M-row WAL + VACUUM bloat.',
    explanation: 'Time-series/audit tables benefit enormously from monthly `PARTITION BY RANGE (created_at)`: partition pruning accelerates recent queries and dropping expired partitions is instantaneous.',
    referenceDoc: 'PostgreSQL Docs — Declarative Table Partitioning'
  },
  {
    id: 'qj2-60',
    trackId: 'JFS-CORE',
    domainId: 'j-d5',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In PostgreSQL MVCC, why does leaving a long-running idle-in-transaction session open (`BEGIN; SELECT ...` forgotten for 3 hours) hurt overall database performance even if it writes nothing?',
    options: [
      { id: 'a', text: 'It pins the oldest snapshot horizon (`xmin`), preventing `autovacuum` from reclaiming dead row tuples across heavily updated tables—causing severe table/index bloat.', rationale: 'Long-lived transactions block dead tuple cleanup globally, inflating table scans.' },
      { id: 'b', text: 'It logs out all React SPA users immediately.', rationale: 'Does not touch JWTs or cookies.' },
      { id: 'c', text: 'It converts B-Tree indexes into Hash indexes.', rationale: 'Index types remain unchanged.' },
      { id: 'd', text: 'PostgreSQL stops writing WAL files after 5 minutes.', rationale: 'WAL writes continue normally.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'MVCC snapshot horizon + `autovacuum` dead-tuple bloat + `idle_in_transaction_session_timeout`.',
    explanation: 'Configure `idle_in_transaction_session_timeout` in PostgreSQL and keep `@Transactional` scopes tight so forgotten transactions never freeze `autovacuum` cleanup.',
    referenceDoc: 'PostgreSQL Operations — MVCC Bloat & idle_in_transaction_session_timeout'
  }
];
