import type { Lesson } from '../types/certification';

export const JFS_CORE_JAVA_LESSONS: Lesson[] = [
  {
    id: 'j-d1-l0a',
    domainId: 'j-d1',
    moduleStep: 1,
    stageLabel: 'Stage 1 · Core Java Foundations & Error Handling',
    title: 'Core Java Foundations: JVM Runtime, Pass-by-Value, Strings & Immutability',
    durationMinutes: 20,
    summary:
      'Build rock-solid Java fundamentals: classloading, Stack vs Heap frames, strict pass-by-value semantics, String Constant Pool, equals/hashCode contract, and designing truly immutable domain objects.',
    keyTakeaways: [
      'Java is ALWAYS strictly pass-by-value: for primitives it copies the value; for objects it copies the reference pointer, so reassigning the parameter inside a method never changes the caller variable.',
      'String literals live in the String Constant Pool (part of Heap since Java 7); use `StringBuilder` inside loops to avoid O(N²) immutable string copies.',
      'If two objects are equal under `.equals()`, they MUST return the exact same `.hashCode()`, or `HashMap`/`HashSet` lookups silently fail.',
      'True immutability requires `final` class, `private final` fields, no setters, and defensive copying (`List.copyOf()` / `new Date(...)`) on both inputs and outputs.',
    ],
    deepDive: [
      'Every thread gets its own isolated JVM Stack containing method frames (local variables, operand stack, primitive values, and object pointers), while all objects and arrays reside on the shared Heap. Meanwhile, class metadata, static variables, and method bytecode live in native-memory Metaspace. Understanding this split immediately explains why local primitives are thread-safe while shared heap objects require synchronization or immutability.',
      'Immutable classes (like `String`, `BigDecimal`, `Instant`, and properly constructed `record` types) eliminate defensive-locking complexity, serve safely as `HashMap` keys, and prevent accidental state corruption across Spring service boundaries. Remember that `final List<String> tags` only freezes the *reference*—a caller holding the original `ArrayList` can still `.add()` to it unless you clone via `List.copyOf(tags)` in the constructor.',
      'When overriding `equals(Object o)`, respect the 5 contract rules (reflexive, symmetric, transitive, consistent, non-null) and use `Objects.equals()` + `Objects.hash()`. Avoid Hibernate entity trap: basing `equals`/`hashCode` on auto-generated `@Id` breaks `HashSet` membership before and after `entityManager.persist()` transitions the ID from `null` to non-null.',
    ],
    pitfalls: [
      'Checking String equality with `==` instead of `.equals()` compares memory addresses—works accidentally for compile-time pooled literals, fails on runtime `new String()` or HTTP DTO strings.',
      'Concatenating Strings with `+` inside a `for` loop (`result += item`) allocates N intermediate `StringBuilder` + `char[]`/`byte[]` objects.',
      'Returning an internal mutable `List` or `Date` directly from a getter lets callers mutate an "immutable" domain object.',
    ],
    codeExample: {
      title: 'Deeply Immutable Domain Value Object + equals/hashCode',
      language: 'java',
      code: `public final class MoneyAllocation {
    private final String accountId;
    private final BigDecimal amount;
    private final List<String> tags;

    public MoneyAllocation(String accountId, BigDecimal amount, List<String> tags) {
        this.accountId = Objects.requireNonNull(accountId, "accountId required");
        this.amount = Objects.requireNonNull(amount, "amount required");
        // Defensive immutable copy breaks caller aliasing
        this.tags = tags == null ? List.of() : List.copyOf(tags);
    }

    public String getAccountId() { return accountId; }
    public BigDecimal getAmount() { return amount; }
    public List<String> getTags() { return tags; } // unmodifiable List.copyOf

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof MoneyAllocation other)) return false;
        return accountId.equals(other.accountId)
            && amount.compareTo(other.amount) == 0 // handles 10.0 vs 10.00!
            && tags.equals(other.tags);
    }

    @Override
    public int hashCode() {
        return Objects.hash(accountId, amount.stripTrailingZeros(), tags);
    }
}`,
    },
    interviewQuestions: [
      {
        question: 'Why does `new BigDecimal("10.0").equals(new BigDecimal("10.00"))` return false in Java?',
        expectedAnswer:
          '`BigDecimal.equals()` checks BOTH numeric value AND scale (`1` vs `2`). Use `compareTo() == 0` for numeric equality, and normalize with `.stripTrailingZeros()` if included in `hashCode()`.',
      },
      {
        question: 'If you pass a `User` object into a helper method and execute `user = new User("Bob")`, what happens to the caller variable?',
        expectedAnswer:
          'Nothing changes in the caller! Java passes a *copy* of the object reference by value. Mutating `user.setName("Bob")` affects the shared heap object, but reassigning `user = new User(...)` only updates the local stack frame copy.',
      },
    ],
    examTip:
      'In Java interviews, pair `final` class + `List.copyOf()` + `Objects.equals`/`Objects.hash` + explaining why `BigDecimal` should be created from `String`, never `double`.',
  },
  {
    id: 'j-d1-l0b',
    domainId: 'j-d1',
    moduleStep: 2,
    stageLabel: 'Stage 1 · Core Java Foundations & Error Handling',
    prerequisites: ['j-d1-l0a'],
    title: 'Java Error Handling & Exception Architecture (Checked vs Unchecked & TWR)',
    durationMinutes: 18,
    summary:
      'Master the `Throwable` hierarchy, checked vs unchecked exception boundaries, `try-with-resources` suppressed exception semantics, exception chaining, and Spring `@Transactional` rollback implications.',
    keyTakeaways: [
      '`Error` (e.g., `OutOfMemoryError`, `StackOverflowError`) represents unrecoverable JVM failures—never catch it in business code; `Exception` branches into Checked (compile-time enforced) vs Unchecked (`RuntimeException`).',
      'Always wrap and translate low-level infrastructure exceptions (`SQLException`, `IOException`) into meaningful domain `RuntimeException` subclasses while preserving the root cause (`new OrderPersistenceException("msg", ex)`).',
      'Prefer `try-with-resources` (`AutoCloseable`) over manual `try/finally`: if both `try` body and `.close()` throw, TWR preserves the primary exception and attaches `.close()` failures via `getSuppressed()` instead of swallowing the real error.',
      'Never log AND rethrow an exception at intermediate service layers—log once at the boundary (`@RestControllerAdvice` / job runner) with correlation/trace IDs.',
    ],
    deepDive: [
      'Java forces callers to handle or propagate Checked Exceptions (`IOException`, `SQLException`). While well-intentioned, leaking `SQLException` from a repository forces every caller signature to break encapsulation or resort to empty `catch (Exception e) {}` blocks—and breaks lambda streams (`Function<T,R>` does not allow checked exceptions) and Spring `@Transactional` (which defaults to rolling back ONLY on unchecked `RuntimeException` and `Error`!).',
      'When a resource implements `AutoCloseable`, `try-with-resources` invokes `.close()` in reverse declaration order automatically even when exceptions fly. By contrast, a classic `finally { resource.close(); }` throws away the original `try` exception whenever `.close()` also throws—making production post-mortems blind to the true cause.',
      'Design custom exception hierarchies intentionally: keep a clean base `DomainException(ErrorCode code, String message)` with transient vs non-transient classification (`InsufficientFundsException`, `DuplicateIdempotencyException`, `ExternalGatewayTimeoutException`) so both REST `@RestControllerAdvice` and Kafka/Resilience4j retry filters make deterministic HTTP status and retry decisions.',
    ],
    pitfalls: [
      'Swallowing exceptions with empty `catch (Exception e) {}` or `e.printStackTrace()` (writes unindexed stdout outside JSON log appenders).',
      'Returning a value inside a `finally` block silently overrides any exception or `return` from the `try` block.',
      'Throwing `RuntimeException` from a service without preserving `cause` destroys the stack trace of where JDBC or HTTP failed.',
    ],
    codeExample: {
      title: 'Domain Exception Hierarchy + Safe Try-With-Resources Wrapper',
      language: 'java',
      code: `public sealed class PaymentException extends RuntimeException
        permits TransientGatewayException, InsufficientBalanceException {
    private final String errorCode;

    protected PaymentException(String errorCode, String message, Throwable cause) {
        super(message, cause);
        this.errorCode = errorCode;
    }
    public String getErrorCode() { return errorCode; }
}

public byte[] exportLedgerReport(Path outputPath, DataSource ds) {
    // TWR closes Connection -> PreparedStatement -> ResultSet cleanly
    try (Connection conn = ds.getConnection();
         PreparedStatement ps = conn.prepareStatement("SELECT id, amount FROM ledger");
         ResultSet rs = ps.executeQuery()) {
        return serializeCsv(rs, outputPath);
    } catch (SQLException ex) {
        // Wrap checked SQL exception with root cause preserved
        throw new TransientGatewayException("LEDGER_DB_READ_FAILED",
            "Unable to export ledger rows", ex);
    }
}`,
    },
    interviewQuestions: [
      {
        question: 'What happens if an exception is thrown in `try` AND another exception is thrown inside `close()` in try-with-resources?',
        expectedAnswer:
          'Unlike `try/finally` (where the `finally` exception overwrites and hides the primary exception), `try-with-resources` throws the primary `try` exception and attaches the `.close()` exception(s) via `primaryEx.getSuppressed()`.',
      },
      {
        question: 'Why does Spring `@Transactional` NOT roll back automatically on a Checked Exception?',
        expectedAnswer:
          'Spring mirrors EJB convention: checked exceptions are treated as recoverable application outcomes unless configured with `@Transactional(rollbackFor = Exception.class)`. Unchecked `RuntimeException` and `Error` trigger rollback by default.',
      },
    ],
    examTip:
      'Highlight the dual payoff of `try-with-resources` (suppressed exceptions preserved + reverse-order closing) and exception chaining (`super(msg, cause)`).',
  },
  {
    id: 'j-d1-l6',
    domainId: 'j-d1',
    moduleStep: 3,
    stageLabel: 'Stage 1 · Core Java Foundations & Error Handling',
    prerequisites: ['j-d1-l0a', 'j-d1-l0b'],
    title: 'SOLID Principles, Clean Code Smells & Java Refactoring Patterns',
    durationMinutes: 20,
    summary:
      'Spot anti-patterns in legacy Java codebases and refactor systematically toward SRP, OCP, LSP, ISP, DIP, and deterministic testability.',
    keyTakeaways: [
      'SRP: separate orchestration, domain validation, pricing rules, and persistence instead of keeping 800-line God `@Service` classes.',
      'OCP + DIP: replace multi-branch `if/else` or `switch` tax/discount calculators with polymorphic `Strategy` beans auto-wired as `Map<String, PricingStrategy>` by Spring.',
      'LSP: subtypes must honor parent postconditions & exception contracts (`Square` throwing `UnsupportedOperationException` on `setWidth` breaks LSP).',
      'Replace hidden static calls (`LocalDate.now()`, `UUID.randomUUID()`) with injected `Clock` or `IdGenerator` ports for deterministic JUnit 5 unit tests.',
    ],
    deepDive: [
      'Deloitte Technical Round 1 frequently hands you a brittle 60-line method full of nested `if/else`, hardcoded `RestTemplate`, and `LocalDateTime.now()` calls, asking you to identify smells and refactor live. Call out concrete smells clearly: Feature Envy, Primitive Obsession, Divergent Change, and Hidden Temporal Coupling.',
      'Applying Dependency Inversion + Spring Map Injection (`Map<DiscountType, DiscountPolicy>`) lets your team ship a brand-new regional tax or promo rule by adding one `@Component` class without editing a single line of existing tested checkout orchestration.',
    ],
    pitfalls: [
      'Using `@Autowired` field injection hides excessive dependencies (`> 5` constructor args immediately exposes an SRP violation!).',
      'Over-engineering trivial 2-line helpers into 6 interfaces (`FactoryProviderImpl`)—apply patterns only where change vectors actually exist.',
    ],
    codeExample: {
      title: 'OCP Refactoring: Spring Map Strategy Injection + Injected Clock',
      language: 'java',
      code: `public interface FeeStrategy {
    PaymentRail rail();
    BigDecimal calculateFee(BigDecimal amount);
}

@Service
public class FeeCalculatorService {
    private final Map<PaymentRail, FeeStrategy> strategies;
    private final Clock clock;

    public FeeCalculatorService(List<FeeStrategy> beans, Clock clock) {
        this.strategies = beans.stream()
            .collect(Collectors.toMap(FeeStrategy::rail, Function.identity()));
        this.clock = clock;
    }

    public BigDecimal compute(PaymentRail rail, BigDecimal amount) {
        FeeStrategy strategy = Optional.ofNullable(strategies.get(rail))
            .orElseThrow(() -> new UnsupportedRailException(rail));
        return strategy.calculateFee(amount);
    }
}`,
    },
    interviewQuestions: [
      {
        question: 'How does Constructor Injection help detect Single Responsibility Principle violations automatically?',
        expectedAnswer:
          'When a class constructor grows to 7–10 dependencies, the pain becomes immediately visible in tests and PR reviews—signaling the class has too many responsibilities and needs decomposition.',
      },
    ],
    examTip:
      'Explain *why* OCP reduces regression risk (zero edits to existing tested branches) AND how injected `java.time.Clock` eliminates flaky midnight/timezone unit tests.',
  },
  {
    id: 'j-d1-l0c',
    domainId: 'j-d1',
    moduleStep: 4,
    stageLabel: 'Stage 1 · Core Java Foundations & Error Handling',
    prerequisites: ['j-d1-l0a', 'j-d1-l6'],
    title: 'Java Generics Deep Dive: Type Erasure, Bounds & PECS Wildcards',
    durationMinutes: 18,
    summary:
      'Design type-safe reusable Java libraries and avoid subtle runtime surprises from JVM Type Erasure, invariance, and wildcard bounds.',
    keyTakeaways: [
      'Generics are invariant (`List<Integer>` is NOT a subtype of `List<Number>`), whereas Java arrays are covariant (`Integer[]` IS `Number[]` and can fail at runtime with `ArrayStoreException`).',
      'Apply Joshua Bloch’s **PECS** rule: **Producer Extends (`? extends T`)** when reading items out; **Consumer Super (`? super T`)** when putting items in.',
      'Due to Type Erasure, JVM bytecode strips `<T>` down to `Object` (or upper bound `T extends Comparable`), inserting synthetic casts and bridge methods—so `new T()`, `instanceof List<String>`, and overloading by erased type alone are illegal.',
    ],
    deepDive: [
      'Understanding invariance vs covariance resolves one of the most frequent compilation roadblocks when writing generic utilities. If a method accepts `List<Number>` to sum balances, callers holding `List<BigDecimal>` or `List<Integer>` get a compile error unless the parameter uses an upper-bounded wildcard `List<? extends Number>`.',
      'Inside a `List<? extends Number>`, the compiler lets you read `Number` safely (every element is at least a `Number`), but blocks `.add(10)` (because the concrete list at runtime might be `List<Double>`!). Conversely, `Collections.copy(dest, src)` uses `List<? super T> dest` (safe to write `T` values into `List<Number>` or `List<Object>`) and `List<? extends T> src` (safe to read `T` values from).',
    ],
    pitfalls: [
      'Using raw types (`List list = new ArrayList()`) disables compile-time type checks and causes delayed `ClassCastException` during iteration.',
      'Heap pollution from non-reifiable varargs (`T... items`) without `@SafeVarargs` on `final`/`static`/`private` methods.',
    ],
    codeExample: {
      title: 'PECS Bounded Generic Utility + Comparable Recursive Bound',
      language: 'java',
      code: `public final class CollectionUtils {
    // Producer extends -> read Numbers; Consumer super -> write Integers/Numbers
    public static <T> void appendFiltered(
            List<? extends T> producer,
            List<? super T> consumer,
            Predicate<? super T> predicate) {
        for (T item : producer) {
            if (predicate.test(item)) {
                consumer.add(item);
            }
        }
    }

    // Recursive type bound ensures T is comparable to itself or supertype
    public static <T extends Comparable<? super T>> T maxOf(Collection<T> items) {
        return items.stream().max(Comparator.naturalOrder())
            .orElseThrow(NoSuchElementException::new);
    }
}`,
    },
    interviewQuestions: [
      {
        question: 'Why does `Collections.max` declare `<T extends Comparable<? super T>>` instead of `<T extends Comparable<T>>`?',
        expectedAnswer:
          'So subclasses like `ScheduledFuture` (which inherits `Comparable<Delayed>` from parent interface `Delayed` rather than implementing `Comparable<ScheduledFuture>`) remain valid arguments.',
      },
    ],
    examTip:
      'State "Arrays are covariant & reified; Generics are invariant & erased" + **PECS (Producer Extends, Consumer Super)** verbatim in senior Core Java rounds.',
  },
  {
    id: 'j-d1-l0d',
    domainId: 'j-d1',
    moduleStep: 5,
    stageLabel: 'Stage 2 · Collection Framework Deep Dive',
    prerequisites: ['j-d1-l0a', 'j-d1-l0c'],
    title: 'Java Collection Framework Internals: List, Set, HashMap, TreeMap & ArrayDeque',
    durationMinutes: 25,
    summary:
      'Master time/space complexity and internal data structures behind `ArrayList`, `LinkedList`, `ArrayDeque`, `HashMap` (hashing, collisions & Java 8 Red-Black treeification), `LinkedHashMap`, and `TreeMap`.',
    keyTakeaways: [
      'Always prefer `ArrayList` over `LinkedList` (CPU L1/L2 cache locality beats pointer chasing; `ArrayList` grows `1.5x` via `Arrays.copyOf`) and `ArrayDeque` over legacy synchronized `Stack` / `LinkedList` for LIFO/FIFO queues.',
      '`HashMap` computes `(h = key.hashCode()) ^ (h >>> 16)` to mix upper bits before indexing `(n - 1) & hash`; default capacity `16`, load factor `0.75` triggers `2x` resize at `12`.',
      'Since Java 8, when a single `HashMap` bucket reaches `TREEIFY_THRESHOLD = 8` (and table capacity >= `MIN_TREEIFY_CAPACITY = 64`), the linked list converts into a **Red-Black Tree**, bounding worst-case lookup from O(n) to O(log n).',
      'Fail-Fast iterators (`ArrayList`, `HashMap`) track `modCount` and throw `ConcurrentModificationException` on structural mutation outside `iterator.remove()`.',
    ],
    deepDive: [
      'A classic 5-YOE interview question is: "Trace everything that happens when `map.put(key, value)` executes in Java 8+ `HashMap`." Walk through step-by-step: (1) If `key == null`, it maps to bucket `0`. (2) Computes `hash(key)` by XORing upper 16 bits into lower 16 bits so small power-of-2 tables still use high entropy bits. (3) Bucket index = `(table.length - 1) & hash`. (4) Empty bucket -> inserts new `Node`. (5) Collision -> checks first node with `==` then `.equals()`; if matched, overwrites value. Otherwise walks linked list or Red-Black Tree (`TreeNode`); if list length crosses `8` and table length `>= 64`, calls `treeifyBin()`. (6) Increments `size` and doubles capacity if `size > threshold`.',
      'Why does mutating a field used inside `hashCode()` after inserting a key corrupt a `HashMap` or `HashSet`? Because the entry remains parked in the *old* bucket index! Future `.get(key)` and `.remove(key)` hash to the *new* bucket and report `null`, creating a silent memory leak.',
      'For ordered maps: `LinkedHashMap(capacity, 0.75f, true)` maintains access order and gives a clean O(1) **LRU Cache** by overriding `removeEldestEntry()`; `TreeMap` uses a Red-Black Tree (O(log n), no `null` keys, requires `Comparable`/`Comparator` where `compareTo` should align with `equals`); `EnumMap`/`EnumSet` pack bit vectors or flat arrays directly by enum ordinal for extreme speed.',
    ],
    pitfalls: [
      'Removing items inside `for (Item i : list) { list.remove(i); }` throws `ConcurrentModificationException`—use `list.removeIf(...)` or `Iterator.remove()`.',
      'Returning `Arrays.asList(...)` produces a fixed-size backed list (throws `UnsupportedOperationException` on `.add()`), whereas `List.of(...)` forbids `null` elements completely.',
      'Overriding `equals()` on a map key class without `hashCode()` drops keys into separate random buckets (`Object.hashCode()` uses memory identity!).',
    ],
    codeExample: {
      title: 'O(1) LRU Cache via LinkedHashMap + Comparator Chaining',
      language: 'java',
      code: `public final class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int maxEntries;

    public LruCache(int maxEntries) {
        // accessOrder = true moves recently read/written keys to tail
        super(maxEntries, 0.75f, true);
        this.maxEntries = maxEntries;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > maxEntries;
    }
}

// Multi-field null-safe Comparator (replaces brittle subtraction tricks!)
Comparator<Order> ORDER_SORT = Comparator
    .comparing(Order::priority, Comparator.nullsLast(Comparator.reverseOrder()))
    .thenComparing(Order::createdAt);`,
    },
    interviewQuestions: [
      {
        question: 'Why must you NEVER compare ints inside a `Comparator` via `return a.id - b.id;`?',
        expectedAnswer:
          'Signed 32-bit integer overflow! If `a.id = -2_000_000_000` and `b.id = 2_000_000_000`, `a - b` overflows to positive, flipping sort order. Always use `Integer.compare(a.id, b.id)` or `Comparator.comparingInt(...)`.',
      },
      {
        question: 'What happens in Java 7 `HashMap` vs Java 8 `HashMap` during multi-threaded unsynchronized resizing?',
        expectedAnswer:
          'In Java 7, concurrent `transfer()` reversed linked-list nodes and could create an infinite circular loop pinning CPU to 100%. Java 8 preserved insertion order during resize (fixing the circular loop), yet unsynchronized `HashMap` still loses updates and corrupts counts—always use `ConcurrentHashMap`.',
      },
    ],
    examTip:
      'Know the exact `HashMap` constants (`16`, `0.75`, `TREEIFY_THRESHOLD=8`, `UNTREEIFY_THRESHOLD=6`, `MIN_TREEIFY_CAPACITY=64`) and why `ConcurrentHashMap` beats synchronized wrappers.',
  },
  {
    id: 'j-d1-l0e',
    domainId: 'j-d1',
    moduleStep: 6,
    stageLabel: 'Stage 2 · Collection Framework Deep Dive',
    prerequisites: ['j-d1-l0d'],
    title: 'Concurrent Collections: ConcurrentHashMap, CopyOnWriteArrayList & BlockingQueues',
    durationMinutes: 20,
    summary:
      'Replace coarse global-lock collections with high-throughput concurrent structures: Java 8+ `ConcurrentHashMap` CAS + bin locks, `CopyOnWriteArrayList`, and Producer-Consumer `BlockingQueue`s.',
    keyTakeaways: [
      '`Collections.synchronizedMap()` locks the *entire* map on every read and write; Java 8+ `ConcurrentHashMap` uses lock-free `volatile` reads, CAS for empty-bucket inserts, and `synchronized` locking strictly on the single bucket head node.',
      '`ConcurrentHashMap` iterators are **weakly consistent** (never throw `ConcurrentModificationException`) and forbid `null` keys/values so `.get(k) == null` is unambiguous in concurrent lookups.',
      '`CopyOnWriteArrayList` duplicates the entire backing array on every write—ideal ONLY for tiny, read-99% listener/config registries; catastrophic under frequent writes.',
      '`BlockingQueue` (`ArrayBlockingQueue`, `LinkedBlockingQueue`, `PriorityBlockingQueue`) handles thread-safe Producer-Consumer backpressure natively with blocking `.put()` / `.take()`.',
    ],
    deepDive: [
      'In Java 7, `ConcurrentHashMap` divided storage into 16 `Segment` locks (`ReentrantLock`). Java 8 discarded segments completely in favor of per-bin synchronization on `Node<K,V>[]` plus `LongAdder`-style counter cells (`CounterCell[]`) for contention-free `.size()` tracking (`mappingCount()`).',
      'Watch out for two subtle `ConcurrentHashMap` concurrency bugs in production: (1) Compound check-then-act (`if (!map.containsKey(k)) map.put(k, v)`) is NOT atomic—always use `.computeIfAbsent(k, ...)` or `.putIfAbsent(k, v)`. (2) Never mutate or compute another key on the SAME `ConcurrentHashMap` inside `.computeIfAbsent()`—recursive bin locking deadlocks the thread cleanly in Java 9+ (`IllegalStateException: Recursive update`)!',
    ],
    pitfalls: [
      'Writing `if (!cache.containsKey(k)) cache.put(k, build())` on `ConcurrentHashMap` causes race conditions where two threads build and overwrite simultaneously.',
      'Nesting `map.computeIfAbsent(a, k -> map.computeIfAbsent(b, ...))` triggers `IllegalStateException: Recursive update` or hangs if `a` and `b` hash to the same bin.',
      'Using `CopyOnWriteArrayList` for an active session/order log causes massive GC churn under writes.',
    ],
    codeExample: {
      title: 'Atomic ConcurrentHashMap Counters + Bounded BlockingQueue Pipeline',
      language: 'java',
      code: `private final ConcurrentHashMap<String, LongAdder> apiHits = new ConcurrentHashMap<>();
private final BlockingQueue<AuditEvent> auditQueue = new ArrayBlockingQueue<>(10_000);

public void recordHit(String endpoint) {
    // Thread-safe atomic initialization + striped increment (zero lock contention!)
    apiHits.computeIfAbsent(endpoint, k -> new LongAdder()).increment();
}

public boolean enqueueAudit(AuditEvent evt) throws InterruptedException {
    // Bounded backpressure prevents OOM when downstream DB slows down
    return auditQueue.offer(evt, 50, TimeUnit.MILLISECONDS);
}`,
    },
    interviewQuestions: [
      {
        question: 'Why does `ConcurrentHashMap` forbid `null` keys and `null` values while `HashMap` allows them?',
        expectedAnswer:
          'In a concurrent map, if `map.get(key)` returned `null`, you could not tell whether the key was absent or mapped to `null`—another thread could mutate the map before a follow-up `containsKey()` call runs.',
      },
    ],
    examTip:
      'Contrast Fail-Fast (`modCount` -> `ConcurrentModificationException`) vs Weakly Consistent (`ConcurrentHashMap`) vs Snapshot (`CopyOnWriteArrayList`).',
  },
  {
    id: 'j-d1-l0f',
    domainId: 'j-d1',
    moduleStep: 7,
    stageLabel: 'Stage 3 · Java 8 Functional, Optional & Streams',
    prerequisites: ['j-d1-l0c', 'j-d1-l0d'],
    title: 'Java 8 Functional Interfaces, Lambdas, Method References & java.time',
    durationMinutes: 20,
    summary:
      'Master `@FunctionalInterface`, built-in `java.util.function` contracts, higher-order composition, lambda variable capture, method reference forms, and thread-safe `java.time` APIs.',
    keyTakeaways: [
      'A `@FunctionalInterface` defines **exact one abstract method** (SAM)—while permitting any number of `default`, `static`, and `Object`-inherited methods (`equals`, `toString`).',
      'Know the 4 core functional shapes + operators: `Predicate<T>` (`T -> boolean`), `Function<T,R>` (`T -> R`), `Consumer<T>` (`T -> void`), `Supplier<T>` (`() -> T`), plus `UnaryOperator<T>` (`T -> T`) and `BinaryOperator<T>` (`(T,T) -> T`).',
      'Use primitive specializations (`IntPredicate`, `ToDoubleFunction`, `IntUnaryOperator`) in hot loops to eliminate millions of `Integer`/`Double` autoboxing allocations.',
      'Replace legacy mutable/thread-unsafe `java.util.Date` and `SimpleDateFormat` strictly with immutable `Instant`, `ZonedDateTime`, `LocalDate`, `Duration`, and `DateTimeFormatter`.',
    ],
    deepDive: [
      'Lambdas compile via `invokedynamic` (not anonymous inner `.class` files on disk!), giving cleaner stack traces and lower metaspace overhead. Local variables captured inside a lambda must be `final` or *effectively final* because each thread/lambda gets a copy of the stack variable rather than sharing mutable stack slots (note: `this` or instance fields CAN be mutated, though shared mutation still requires thread safety).',
      'Four Method Reference forms eliminate lambda noise cleanly: Static (`Integer::parseInt`), Bound Instance (`logger::info`), Unbound Instance (`String::toLowerCase` — first arg becomes receiver!), and Constructor (`OrderDto::new`).',
      'Higher-order chaining via default methods turns verbose validation blocks into composable pipelines: `Predicate<Order> isHighValueEligible = isPaid.and(isOver1000).and(isVerified.negate().negate());` and `Function.andThen()` vs `compose()`.',
    ],
    pitfalls: [
      'Mutating a local counter `int sum = 0; list.forEach(x -> sum += x);` fails to compile—use `.mapToInt(...).sum()` or `reduce()` cleanly.',
      'Sharing `static final SimpleDateFormat` across Tomcat request threads corrupts dates silently—`DateTimeFormatter` IS immutable and thread-safe.',
      'Confusing `f.andThen(g)` (`g(f(x))`) with `f.compose(g)` (`f(g(x))`).',
    ],
    codeExample: {
      title: 'Composable Validation Pipeline + Primitive Functions + Safe Time',
      language: 'java',
      code: `@FunctionalInterface
public interface OrderRule {
    boolean passes(Order order);

    default OrderRule and(OrderRule next) {
        return o -> this.passes(o) && next.passes(o);
    }
}

public List<OrderSummary> evaluate(List<Order> orders, Instant cutoffUtc) {
    Predicate<Order> recent = o -> o.createdAt().isAfter(cutoffUtc);
    Predicate<Order> validAmount = o -> o.totalCents() > 0;

    return orders.stream()
        .filter(recent.and(validAmount))
        .map(OrderSummary::from) // Static method reference
        .toList();
}`,
    },
    interviewQuestions: [
      {
        question: 'Why must local variables referenced inside a lambda be `final` or effectively final, whereas instance fields do not?',
        expectedAnswer:
          'Local variables live on a thread stack frame that vanishes once the enclosing method returns, so the lambda captures a *copy* of the value—disallowing reassignment prevents confusing divergence between the copy and original. Instance fields live on the shared heap (`this`), so the lambda accesses them via the captured `this` reference.',
      },
    ],
    examTip:
      'Mention `invokedynamic` (why lambdas are lighter than anonymous inner classes), primitive specializations (`IntStream`/`ToIntFunction`), and `DateTimeFormatter` thread-safety.',
  },
  {
    id: 'j-d1-l0g',
    domainId: 'j-d1',
    moduleStep: 8,
    stageLabel: 'Stage 3 · Java 8 Functional, Optional & Streams',
    prerequisites: ['j-d1-l0f'],
    title: 'Java 8 Optional Mastery: Fluent Pipelines, orElseGet Trap & Anti-Patterns',
    durationMinutes: 16,
    summary:
      'Eliminate null checks gracefully with `Optional` monadic pipelines (`map`, `flatMap`, `or`, `stream`), while avoiding `orElse()` eager-evaluation performance bugs.',
    keyTakeaways: [
      'Use `Optional.of(val)` when non-null is guaranteed (fail fast with NPE if violated), `Optional.ofNullable(val)` when input may be null, and `Optional.empty()` for absence.',
      '**`orElse(fn())` ALWAYS evaluates `fn()` even when `Optional` is present!** Use `orElseGet(() -> fn())` whenever the fallback triggers a DB query, HTTP call, or object allocation.',
      'Chain transformations cleanly with `.map()` (value -> value), `.flatMap()` (value -> `Optional<R>`), `.filter()`, Java 9 `.or(() -> fallbackOpt)`, `.ifPresentOrElse()`, and `.stream()`.',
      'Never use `Optional` as a JPA entity field (`NotSerializable`), DTO property, constructor/method parameter, or `List<Optional<T>>`.',
    ],
    deepDive: [
      'Treat `Optional<T>` strictly as a method **return type** communicating "result might legitimately be absent". Calling `.isPresent()` followed immediately by `.get()` replicates ugly `if (x != null)` checks without any safety benefit—and Java 10+ recommends `.orElseThrow()` when an expected invariant is violated.',
      'Notice the difference between `map` and `flatMap`: if `user.getAddress()` returns `Optional<Address>` and `addr.getZipCode()` returns `Optional<String>`, calling `userOpt.map(User::getAddress)` produces `Optional<Optional<Address>>`. Switching to `.flatMap(User::getAddress).flatMap(Address::getZipCode)` flattens cleanly into `Optional<String>`.',
    ],
    pitfalls: [
      'Calling `repo.findById(id).orElse(createDefaultInDb())` inserts a phantom row into the DB on EVERY lookup, even when the record already exists!',
      'Returning `null` from a method whose return type is `Optional<T>`—always return `Optional.empty()`.',
    ],
    codeExample: {
      title: 'Clean Optional Pipeline vs Eager orElse() Bug',
      language: 'java',
      code: `public String resolvePrimaryEmail(String userId) {
    return userRepo.findById(userId)
        .filter(User::isActive)
        .flatMap(User::primaryContact) // returns Optional<Contact>
        .map(Contact::email)           // returns Optional<String>
        .or(() -> legacyLookup(userId)) // Java 9 lazy Optional fallback
        .orElseGet(() -> defaultSupportEmail(userId)); // evaluated ONLY if empty!
}`,
    },
    interviewQuestions: [
      {
        question: 'Why does `Optional` not implement `Serializable`?',
        expectedAnswer:
          'Brian Goetz & the JDK team designed `Optional` purely as a lightweight return-value wrapper, not a general-purpose domain/JPA field or serialization container—storing it in entity fields or DTOs is an explicit anti-pattern.',
      },
    ],
    examTip:
      'Every senior Java interviewer tests `orElse(heavyCall())` vs `orElseGet(this::heavyCall)` and `map` vs `flatMap`.',
  },
  {
    id: 'j-d1-l2',
    domainId: 'j-d1',
    moduleStep: 9,
    stageLabel: 'Stage 3 · Java 8 Functional, Optional & Streams',
    prerequisites: ['j-d1-l0f', 'j-d1-l0g'],
    title: 'Java Streams API Internals: Lazy Pipelines, Collectors & Parallel Traps',
    durationMinutes: 24,
    summary:
      'Understand `Spliterator` lazy execution, stateless vs stateful intermediate ops, advanced `Collectors` (`toMap`, `groupingBy`, `partitioningBy`, `teeing`), and `parallelStream()` `ForkJoinPool` hazards.',
    keyTakeaways: [
      'Streams do zero work on `filter`/`map` until a terminal operation (`collect`, `reduce`, `count`, `anyMatch`) pulls elements vertically one-by-one through the pipeline—enabling short-circuiting (`findFirst`, `limit`).',
      'Stateless ops (`filter`, `map`, `flatMap`) process each element independently; stateful ops (`sorted`, `distinct`) must buffer before downstream stages can proceed.',
      '`Collectors.toMap(k, v)` throws `IllegalStateException` on duplicate keys unless a merge function `(a, b) -> a` is provided; `groupingBy` + downstream collectors (`counting`, `mapping`, `summingBigDecimal`) eliminate manual map loops.',
      '`parallelStream()` shares the global `ForkJoinPool.commonPool()` (size `cores - 1`); running JDBC/HTTP I/O inside `parallelStream()` starves the whole JVM.',
    ],
    deepDive: [
      'A common misconception is that `.filter(...).map(...).findFirst()` filters the *entire* 1-million-element list first, maps the filtered list, and then picks index 0. In reality, Streams execute **depth-first per element** via `Sink` chaining: element 1 goes `filter -> map -> findFirst` and immediately stops the pipeline the instant element 1 matches!',
      'Master `flatMap` (1-to-N flattening, e.g., `orders.stream().flatMap(o -> o.items().stream())`), Java 16 `mapMulti` (zero-stream allocation imperative flattening), and `Collectors.teeing(c1, c2, merger)` (Java 12 single-pass min+max or sum+count computation).',
      'Watch out for side-effect bugs: mutating an external `ArrayList` inside `.forEach()` (`results.add(x)`) breaks thread-safety in parallel streams and violates functional purity—always `.collect(...)` or `.toList()`.',
    ],
    pitfalls: [
      'Reusing an already-consumed `Stream` throws `IllegalStateException: stream has already been operated upon or closed`.',
      'Using `.collect(Collectors.toMap(...))` without a merge function throws on duplicate keys (and throws NPE if value mapper returns `null`).',
      'Putting `.peek()` in production logic relying on execution—`peek()` is skipped completely by short-circuit terminal ops like `.count()` in Java 9+!',
    ],
    codeExample: {
      title: 'Single-Pass Grouping, Duplicate-Safe toMap & Teeing Collector',
      language: 'java',
      code: `// 1. Safe duplicate-handling Collectors.toMap preserving insertion order
Map<String, BigDecimal> totalByCustomer = orders.stream()
    .collect(Collectors.toMap(
        Order::customerId,
        Order::amount,
        BigDecimal::add,
        LinkedHashMap::new
    ));

// 2. Grouping with downstream mapping + filtering (Java 9+)
Map<String, List<String>> highValueSkusByTenant = orders.stream()
    .collect(Collectors.groupingBy(
        Order::tenantId,
        Collectors.flatMapping(
            o -> o.items().stream().filter(i -> i.price().compareTo(MIN) > 0).map(Item::sku),
            Collectors.toList()
        )
    ));

// 3. Java 12 Collectors.teeing: compute min & max in a single stream pass
record Stats(long count, BigDecimal total) {}
Stats stats = orders.stream().collect(Collectors.teeing(
    Collectors.counting(),
    Collectors.reducing(BigDecimal.ZERO, Order::amount, BigDecimal::add),
    Stats::new
));`,
    },
    interviewQuestions: [
      {
        question: 'Why did Java 9 optimize `list.stream().peek(System.out::println).count()` to print NOTHING?',
        expectedAnswer:
          'When a `Stream` has a known exact size (`Spliterator.SIZED`) and no size-changing intermediate operations (`filter`, `flatMap`), `.count()` in Java 9+ reads the size directly in O(1) without traversing elements—proving `peek()` must only be used for debugging.',
      },
      {
        question: 'When does `parallelStream()` actually make code *slower* than sequential `.stream()`?',
        expectedAnswer:
          'Small datasets (<10k trivial items), poorly splittable sources (`LinkedList`, `Stream.iterate`), stateful ops (`sorted`, `limit` ordering overhead), blocking I/O, or boxed primitives saturating `ForkJoinPool.commonPool()`.',
      },
    ],
    examTip:
      'Explain depth-first lazy evaluation (`filter` -> `map` -> short-circuit), duplicate-safe `Collectors.toMap`, and `ForkJoinPool.commonPool()` contention.',
  },
  {
    id: 'j-d1-l1',
    domainId: 'j-d1',
    moduleStep: 10,
    stageLabel: 'Stage 3 · Java 8 Functional, Optional & Streams',
    prerequisites: ['j-d1-l0a', 'j-d1-l2'],
    title: 'Java 17/21 Evolution: Records, Sealed Hierarchies & Switch Pattern Matching',
    durationMinutes: 18,
    summary:
      'Upgrade from Java 8 boilerplate to modern Java 17/21 data-oriented programming: immutable `record`s, `sealed` algebraic domain types, record patterns, and exhaustive `switch`.',
    keyTakeaways: [
      '`record` classes implicitly extend `java.lang.Record` (cannot extend other classes, though they CAN implement interfaces) and auto-generate `equals`, `hashCode`, `toString`, and accessors.',
      'Validate invariants and defensively copy mutable collections inside a Record **compact constructor** (`public OrderCreated { skuIds = List.copyOf(skuIds); }`).',
      '`sealed interface PaymentResult permits Success, Declined, Pending` paired with Java 21 switch pattern matching enables compiler-checked exhaustiveness without fragile `default` branches.',
      'Note the Spring/JPA rule: NEVER make `@Entity` classes Java `record`s—Hibernate requires a no-arg constructor and mutable proxies for dirty checking; reserve `record` strictly for DTOs, events, and Value Objects.',
    ],
    deepDive: [
      'Data-Oriented Programming in Java 21 pairs immutable `record` product types with `sealed` sum types. Whenever someone adds a 4th permitted subtype (`Refunded`), every exhaustive `switch` across the codebase immediately fails to compile until handled—turning runtime enum omissions into compile-time guarantees.',
      'Java 21 adds Record Deconstruction (`case OrderCreated(var id, var skus) when !skus.isEmpty() -> ...`) and guarded `when` clauses directly inside `switch`, eliminating tedious `instanceof` casts and nested `if` blocks.',
    ],
    pitfalls: [
      'Trying to annotate a Java `record` with JPA `@Entity` causes Hibernate instantiation and dirty-tracking failures.',
      'Passing a raw mutable `ArrayList` into a `record` without `List.copyOf()` leaves it shallowly mutable.',
    ],
    codeExample: {
      title: 'Algebraic Sealed Domain Events + Guarded Record Pattern Switch',
      language: 'java',
      code: `public sealed interface OrderEvent permits OrderCreated, OrderCancelled {
    record OrderCreated(String id, List<String> skuIds) implements OrderEvent {
        public OrderCreated {
            Objects.requireNonNull(id, "id required");
            skuIds = List.copyOf(skuIds);
        }
    }
    record OrderCancelled(String id, String reason) implements OrderEvent {}
}

String describe(OrderEvent evt) {
    return switch (evt) {
        case OrderEvent.OrderCreated(var id, var skus) when skus.isEmpty() -> id + ":empty";
        case OrderEvent.OrderCreated(var id, var skus) -> id + ":" + skus.size();
        case OrderEvent.OrderCancelled(var id, var reason) -> id + " -> " + reason;
    };
}`,
    },
    interviewQuestions: [
      {
        question: 'Why shouldn’t you use a Java `record` as a JPA `@Entity`?',
        expectedAnswer:
          'JPA/Hibernate relies on a mutable zero-argument constructor, field mutation during hydration/dirty checking, and runtime subclass proxies (`final` records forbid CGLIB/ByteBuddy proxy subclassing). Use `record` for Spring Data DTO/Interface projections instead!',
      },
    ],
    examTip:
      'Mention shallow vs deep record immutability (`List.copyOf` in compact constructor) and why JPA `@Entity` must remain a class while DTO projections thrive as records.',
  },
  {
    id: 'j-d1-l0h',
    domainId: 'j-d1',
    moduleStep: 11,
    stageLabel: 'Stage 4 · Multithreading, JMM & Java 21 Concurrency',
    prerequisites: ['j-d1-l0e'],
    title: 'Core Multithreading & Java Memory Model (JMM): Threads, volatile, Monitors & Locks',
    durationMinutes: 25,
    summary:
      'Understand thread lifecycle states, race conditions, JMM happens-before guarantees, `volatile` vs `synchronized` vs `AtomicInteger`/`LongAdder`, and `ReentrantLock` / `ReadWriteLock`.',
    keyTakeaways: [
      'A Java `Thread` moves across 6 `Thread.State` values: `NEW` -> `RUNNABLE` -> (`BLOCKED` waiting for monitor / `WAITING` / `TIMED_WAITING`) -> `TERMINATED`. Never call `.run()` directly (runs on caller thread!)—always `.start()`.',
      '`volatile` guarantees **visibility** across CPU cores and disables instruction reordering (happens-before), but does **NOT** make compound `count++` (read-modify-write) atomic!',
      '`synchronized` is a reentrant intrinsic monitor lock guaranteeing BOTH mutual exclusion AND memory visibility on unlock -> lock.',
      'Prefer `ReentrantLock` when you need `tryLock(timeout)` (deadlock avoidance), interruptible lock acquisition (`lockInterruptibly()`), fairness, or multiple `Condition` queues; use `ReadWriteLock` for read-heavy shared state.',
    ],
    deepDive: [
      'Modern multi-core CPUs cache variables in L1/L2 core registers. Without a **happens-before** edge (`volatile` write -> read, monitor unlock -> lock, `Thread.start()`, `Thread.join()`), Thread B can loop forever reading a stale cached `running = true` even after Thread A set `running = false`.',
      'Why does `AtomicInteger.incrementAndGet()` scale better than `synchronized` for single counters, and when does `LongAdder` beat `AtomicInteger`? `AtomicInteger` uses hardware CAS (`Compare-And-Swap`) in a spin loop—under 64 concurrent threads hammering one counter, CAS retries burn CPU. `LongAdder` stripes increments across per-thread `Cell[]` slots and sums only when `.sum()` is read.',
      'When using low-level `wait()` / `notifyAll()` on an intrinsic monitor, ALWAYS call `wait()` inside a `while (!condition)` loop (never `if`) to guard against spurious wakeups and stolen wakeups, and ALWAYS wrap `ReentrantLock.lock()` in `try { ... } finally { lock.unlock(); }`.',
    ],
    pitfalls: [
      'Relying on `volatile int counter; counter++;` drops updates silently under concurrent writes.',
      'Double-checked locking singleton (`if (instance == null) synchronized(...)`) without `volatile` allows another thread to observe a half-constructed object due to constructor reordering!',
      'Using `ReentrantLock` without `finally { lock.unlock(); }` leaks the lock permanently if an exception occurs.',
    ],
    codeExample: {
      title: 'Thread-Safe Bounded Buffer with ReentrantLock + Conditions',
      language: 'java',
      code: `public final class BoundedSignalQueue<T> {
    private final Queue<T> queue = new ArrayDeque<>();
    private final int capacity;
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition notFull = lock.newCondition();
    private final Condition notEmpty = lock.newCondition();

    public BoundedSignalQueue(int capacity) { this.capacity = capacity; }

    public void put(T item) throws InterruptedException {
        lock.lock();
        try {
            while (queue.size() == capacity) { // always 'while' for spurious wakeups!
                notFull.await();
            }
            queue.add(item);
            notEmpty.signal();
        } finally {
            lock.unlock();
        }
    }

    public T take() throws InterruptedException {
        lock.lock();
        try {
            while (queue.isEmpty()) {
                notEmpty.await();
            }
            T item = queue.remove();
            notFull.signal();
            return item;
        } finally {
            lock.unlock();
        }
    }
}`,
    },
    interviewQuestions: [
      {
        question: 'Explain the difference between `BLOCKED` and `WAITING` in a `jstack` thread dump.',
        expectedAnswer:
          '`BLOCKED` means a thread is waiting to acquire an intrinsic `synchronized` monitor lock held by another thread (possible deadlock or heavy lock contention). `WAITING` means it voluntarily paused via `Object.wait()`, `Thread.join()`, or `LockSupport.park()` (`ReentrantLock`/`BlockingQueue`) until signaled.',
      },
      {
        question: 'Why does Double-Checked Locking Singleton require `volatile`?',
        expectedAnswer:
          'Without `volatile`, JIT/CPU reordering can publish the non-null reference *before* the constructor finishes initializing fields, letting a concurrent thread observe zeroed/default fields.',
      },
    ],
    examTip:
      'Pair JMM happens-before (`volatile` = visibility + ordering, NOT atomicity) with `ReentrantLock` `tryLock` and `while` condition guards.',
  },
  {
    id: 'j-d1-l0i',
    domainId: 'j-d1',
    moduleStep: 12,
    stageLabel: 'Stage 4 · Multithreading, JMM & Java 21 Concurrency',
    prerequisites: ['j-d1-l0h'],
    title: 'Thread Pools & Synchronizers: ThreadPoolExecutor, Latches, Semaphores & Deadlocks',
    durationMinutes: 22,
    summary:
      'Configure production `ThreadPoolExecutor`s safely, coordinate multi-thread workflows with `CountDownLatch`, `CyclicBarrier`, and `Semaphore`, and prevent deadlocks deterministically.',
    keyTakeaways: [
      'Never use `Executors.newFixedThreadPool()` (unbounded `LinkedBlockingQueue` -> OOM) or `Executors.newCachedThreadPool()` (unbounded threads -> CPU/OS thread exhaustion) in high-load services—build explicit `ThreadPoolExecutor` with bounded queue + rejection policy.',
      '`ThreadPoolExecutor` execution order: (1) Fill `corePoolSize` threads -> (2) Enqueue into `workQueue` until full -> (3) Scale up to `maximumPoolSize` -> (4) Trigger `RejectedExecutionHandler` (`AbortPolicy`, `CallerRunsPolicy`).',
      '`CountDownLatch` is a one-shot countdown barrier (e.g., await N startup checks); `CyclicBarrier` resets automatically for phased parallel iterations; `Semaphore` bounds concurrent access permits (rate/connection throttling).',
      'Deadlock requires all 4 Coffman conditions (Mutual Exclusion, Hold-and-Wait, No Preemption, Circular Wait)—break Circular Wait via global lock-acquisition ordering or timeouts (`tryLock`).',
    ],
    deepDive: [
      'A classic Spring Boot production mistake is assuming `maximumPoolSize` spins up before the queue fills. With an unbounded `LinkedBlockingQueue`, `ThreadPoolExecutor` NEVER creates thread `corePoolSize + 1`! For CPU-bound pools use `cores + 1` threads; for blocking I/O pools size carefully with `cores * (1 + waitTime / computeTime)` and attach a bounded `ArrayBlockingQueue`. `CallerRunsPolicy` provides natural backpressure by making the caller execute overflow tasks when saturated.',
      'Choose `Callable<V>` + `Future<V>` when tasks return values or throw checked exceptions—exceptions inside `executor.submit(...)` are captured inside the `Future` and rethrown as `ExecutionException` on `future.get()`, whereas uncaught exceptions in `executor.execute(...)` hit the `ThreadFactory` `UncaughtExceptionHandler`.',
    ],
    pitfalls: [
      'Using `Executors.newFixedThreadPool` in Spring services causes silent heap OOM when downstream APIs stall and queue millions of runnables.',
      'Calling `.await()` on `CountDownLatch` without a timeout hangs worker threads indefinitely if one sub-task drops silently without a `finally { latch.countDown(); }`.',
    ],
    codeExample: {
      title: 'Bounded Production ThreadPoolExecutor + Semaphore Rate Limiter',
      language: 'java',
      code: `ThreadFactory namedFactory = Thread.ofPlatform()
    .name("order-worker-", 0)
    .factory();

ExecutorService orderPool = new ThreadPoolExecutor(
    8,                                      // corePoolSize
    16,                                     // maximumPoolSize (triggers ONLY when queue is full!)
    60L, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(200),          // explicit bounded queue prevents OOM
    namedFactory,
    new ThreadPoolExecutor.CallerRunsPolicy() // backpressure slows producer cleanly
);

// Always ensure latch countdown runs in finally
CountDownLatch latch = new CountDownLatch(3);
for (Runnable check : startupChecks) {
    orderPool.execute(() -> {
        try { check.run(); } finally { latch.countDown(); }
    });
}
if (!latch.await(5, TimeUnit.SECONDS)) {
    throw new IllegalStateException("Startup readiness timed out");
}`,
    },
    interviewQuestions: [
      {
        question: 'Compare `CountDownLatch` vs `CyclicBarrier` vs `Semaphore`.',
        expectedAnswer:
          '`CountDownLatch` lets threads wait for N one-time events (cannot be reset). `CyclicBarrier` pauses N peer threads at a mutual checkpoint until all arrive, then resets for the next round. `Semaphore` grants K permits to throttle concurrent access to a resource.',
      },
    ],
    examTip:
      'State the exact `ThreadPoolExecutor` fill sequence (Core -> Queue -> Max -> Rejection) to prove real production tuning experience.',
  },
  {
    id: 'j-d1-l4',
    domainId: 'j-d1',
    moduleStep: 13,
    stageLabel: 'Stage 4 · Multithreading, JMM & Java 21 Concurrency',
    prerequisites: ['j-d1-l0i', 'j-d1-l0f'],
    title: 'CompletableFuture Orchestration, Context Propagation & Timeout Handling',
    durationMinutes: 20,
    summary:
      'Compose parallel microservice calls safely using custom `Executor`s, `thenApply` vs `thenCompose`, `allOf`, `.orTimeout`, graceful `.exceptionally`, and MDC/SecurityContext propagation.',
    keyTakeaways: [
      'Always pass an explicit bounded `Executor` to `supplyAsync(fn, executor)`—omitting it runs on `ForkJoinPool.commonPool()`, risking global starvation.',
      'Use Java 9+ `.orTimeout(2, TimeUnit.SECONDS)` or `.completeOnTimeout(fallback, 2, TimeUnit.SECONDS)` to bound tail latency.',
      '`thenApply` transforms a synchronous value (`map`), whereas `thenCompose` flattens dependent async futures (`flatMap`).',
      'Thread-hopping async tasks lose SLF4J `MDC` trace IDs and Spring `SecurityContext` unless wrapped in a context-propagating `TaskDecorator` / Micrometer `ContextSnapshot`.',
    ],
    deepDive: [
      'Aggregator endpoints at Deloitte commonly call Profile, Balances, and Offers in parallel. Calling `.get()` inside a loop turns 3x300ms parallel calls into 900ms sequential blocking. Launch all futures first, attach independent `.completeOnTimeout()`/`.exceptionally()` degradation to non-critical branches (so a slow Recommendations service never crashes the user Dashboard), and await `CompletableFuture.allOf(...)`.',
      'Know synchronous vs `*Async` callbacks: `thenApply(fn)` executes on whichever thread completed the upstream stage (or caller thread if already done); `thenApplyAsync(fn, executor)` always hands off to your explicit executor.',
    ],
    pitfalls: [
      'Calling `CompletableFuture.supplyAsync(() -> blockingHttpCall())` without a custom Executor.',
      'Forgetting `orTimeout` lets a hung HTTP socket stall `.join()` forever even when Resilience4j isn’t wrapping it.',
    ],
    codeExample: {
      title: 'Resilient Parallel Aggregation with Context Propagation & Fallbacks',
      language: 'java',
      code: `public DashboardDto aggregate(String userId) {
    CompletableFuture<Profile> profileF = CompletableFuture
        .supplyAsync(() -> profileClient.fetch(userId), ioExecutor)
        .orTimeout(800, TimeUnit.MILLISECONDS);

    CompletableFuture<List<Offer>> offersF = CompletableFuture
        .supplyAsync(() -> offerClient.fetch(userId), ioExecutor)
        .completeOnTimeout(List.of(), 500, TimeUnit.MILLISECONDS)
        .exceptionally(ex -> List.of()); // non-critical fallback

    CompletableFuture.allOf(profileF, offersF).join();
    return new DashboardDto(profileF.join(), offersF.join());
}`,
    },
    interviewQuestions: [
      {
        question: 'When do you choose `thenCombine` vs `thenCompose`?',
        expectedAnswer:
          '`thenCompose` chains dependent sequential futures (`Future<A>` -> `A -> Future<B>`, like `flatMap`). `thenCombine` merges TWO independent futures running concurrently once both complete.',
      },
    ],
    examTip:
      'Contrast `thenApply` (`map`) vs `thenCompose` (`flatMap`) vs `thenCombine` (`zip`), and always name custom `Executor` + `.orTimeout()`.',
  },
  {
    id: 'j-d1-l5',
    domainId: 'j-d1',
    moduleStep: 14,
    stageLabel: 'Stage 4 · Multithreading, JMM & Java 21 Concurrency',
    prerequisites: ['j-d1-l0i', 'j-d1-l4'],
    title: 'Java 21 Virtual Threads (Project Loom) & Pinning Hazards',
    durationMinutes: 18,
    summary:
      'Scale Spring Boot blocking I/O cleanly to tens of thousands of concurrent requests with lightweight JVM-scheduled virtual threads—while avoiding pinning and pooling antipatterns.',
    keyTakeaways: [
      'Virtual threads are cheap JVM-managed continuations (~KB heap stack) mounted onto a tiny ForkJoinPool of OS carrier threads; blocking I/O automatically unmounts cleanly.',
      'Never pool Virtual Threads (`Executors.newVirtualThreadPerTaskExecutor()` creates one fresh virtual thread per task)—use `Semaphore` for concurrency limits instead of fixed pools.',
      'In Java 21–23, holding an intrinsic `synchronized` monitor across blocking I/O pins the OS carrier thread; swap hot I/O locks to `ReentrantLock` (note: Java 24 JEP 491 fixes `synchronized` pinning!).',
      'Watch out for `ThreadLocal` heavyweight objects (e.g., pooled regex/buffers): multiplying across 100k virtual threads blows Heap—prefer Java `ScopedValue` or stateless shared singletons.',
    ],
    deepDive: [
      'In Spring Boot 3.2+, enabling `spring.threads.virtual.enabled=true` instructs Tomcat and `@Async` to run requests on virtual threads. Because blocking JDBC, `RestClient`, and Kafka calls automatically park the virtual thread continuation and yield the carrier OS thread, you achieve Netty-level concurrency with plain readable imperative Spring MVC code.',
      'Pinning detection is effortless with `-Djdk.tracePinnedThreads=full` or Java Flight Recorder (`jdk.VirtualThreadPinned` events). Remember also that virtual threads do NOT speed up CPU-bound computation—they purely multiply blocking I/O concurrency.',
    ],
    pitfalls: [
      'Caching fat byte buffers or Jackson `ObjectMapper` inside `ThreadLocal` when spawning 50,000 virtual threads.',
      'Wrapping virtual threads inside an `Executors.newFixedThreadPool(10)` destroys scalability.',
    ],
    codeExample: {
      title: 'Spring Boot Virtual Threads + Semaphore Bulkhead (Zero Pinning)',
      language: 'java',
      code: `// application.yml: spring.threads.virtual.enabled: true
private final ReentrantLock tokenRefreshLock = new ReentrantLock();
private final Semaphore downstreamLimit = new Semaphore(64);

public PartnerResponse fetchSafe(String id) throws InterruptedException {
    downstreamLimit.acquire(); // bounds downstream load without pooling virtual threads!
    try {
        tokenRefreshLock.lock(); // ReentrantLock unmounts cleanly in Java 21 (no carrier pinning!)
        try {
            return restClient.get().uri("/partners/{id}", id).retrieve().body(PartnerResponse.class);
        } finally {
            tokenRefreshLock.unlock();
        }
    } finally {
        downstreamLimit.release();
    }
}`,
    },
    interviewQuestions: [
      {
        question: 'If Virtual Threads support 100,000 concurrent requests, why shouldn’t you remove DB connection pool limits?',
        expectedAnswer:
          'Virtual threads let the JVM wait cheaply, NOT PostgreSQL! Opening 10,000 DB connections overwhelms DB CPU and locks. Keep HikariCP bounded (e.g., 15–25) or throttle upstream calls with a `Semaphore`.',
      },
    ],
    examTip:
      'Explain "mount/unmount on carrier threads", `ReentrantLock` over `synchronized` in Java 21, and using `Semaphore` rather than thread pools for concurrency limits.',
  },
  {
    id: 'j-d1-l3',
    domainId: 'j-d1',
    moduleStep: 15,
    stageLabel: 'Stage 4 · Multithreading, JMM & Java 21 Concurrency',
    prerequisites: ['j-d1-l0a', 'j-d1-l5'],
    title: 'JVM Internals, Heap Generations, Metaspace, Leak Hunting & G1/ZGC Tuning',
    durationMinutes: 20,
    summary:
      'Diagnose `OutOfMemoryError` variants, memory leaks via heap dumps & `jcmd`, and size G1GC vs Generational ZGC cleanly inside Docker/Kubernetes pods.',
    keyTakeaways: [
      'Java 8+ replaced PermGen with native-memory **Metaspace**; dynamic bytecode/CGLIB proxy leaks cause `OOM: Metaspace`, whereas runaway off-heap Netty buffers trigger `OOM: Direct buffer memory`.',
      '**G1GC** (default) divides Heap into ~2048 regions optimizing predictability (~10–200ms pauses); **Generational ZGC (`-XX:+UseZGC -XX:+ZGenerational`)** achieves sub-millisecond pauses via colored pointers and load barriers.',
      'Inside containers, always use `-XX:MaxRAMPercentage=75.0` rather than hardcoded `-Xmx`, leaving 25% of cgroup RAM for Metaspace, thread stacks (`-Xss`), JIT code cache, and OS page cache.',
      '`ThreadLocal` variables attached to pooled Tomcat threads outlive requests and leak memory unless cleared via `.remove()` in a `finally` block.',
    ],
    deepDive: [
      'Senior Deloitte engineers troubleshoot production memory incidents methodically: (1) Identify the exact `OutOfMemoryError` subtype in logs. (2) Capture live diagnostics without restarting blindly (`jcmd <pid> VM.native_memory summary`, `jcmd <pid> GC.heap_dump /tmp/heap.hprof`, JFR recording). (3) Inspect Dominator Tree & GC Roots in Eclipse MAT to pinpoint which static map, cache, or `ThreadLocal` retains unreachable domain objects.',
      'Be ready to walk through G1GC mixed collections, Humongous Allocations (`> 50%` of G1 region size skipping young gen straight to Old regions), and why JVM memory overhead means container RAM limits must always exceed `-Xmx` significantly.',
    ],
    pitfalls: [
      'Setting container limit `512Mi` AND `-Xmx512m` guarantees Kubernetes `OOMKilled (Exit 137)` as soon as Metaspace + stacks exceed 0 MB.',
      'Forgetting `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps` on persistent/diagnostic volumes.',
    ],
    interviewQuestions: [
      {
        question: 'How does `OutOfMemoryError: GC overhead limit exceeded` differ from `Java heap space`?',
        expectedAnswer:
          '`GC overhead limit exceeded` means the JVM spent >98% of CPU time running GC yet recovered <2% of heap over 5 consecutive full GCs—classic symptom of a slow memory leak keeping the heap near 99% full.',
      },
    ],
    examTip:
      'Remember `-XX:MaxRAMPercentage=75.0`, `-XX:+HeapDumpOnOutOfMemoryError`, `jcmd GC.heap_dump`, and clearing `ThreadLocal.remove()` in `finally`.',
  },
];
