import type { Lesson } from '../types/certification';

export const JFS_CORE_LESSONS: Record<string, Lesson[]> = {
  'j-d1': [
    {
      id: 'j-d1-l1',
      domainId: 'j-d1',
      title: 'Java 17/21 Features: Records, Sealed Hierarchies & Pattern Matching',
      durationMinutes: 16,
      summary:
        'Using immutable records, sealed domain models, and exhaustive switch pattern matching cleanly in enterprise DTOs and domain events.',
      keyTakeaways: [
        'Records are implicitly final shallow-immutable data carriers generating equals, hashCode, and toString.',
        'Sealed interfaces + records enable compiler-verified exhaustive switch expressions without fragile default branches.',
        'Watch out for mutable collections passed into record constructors—defensively copy with List.copyOf() inside compact constructors.',
      ],
      deepDive: [
        'In 5-YOE Deloitte technical rounds, interviewers test whether you know the difference between shallow immutability and deep immutability in Java Records. A record holding a plain ArrayList allows callers to mutate the list unless wrapped in List.copyOf().',
        'Combining sealed interfaces (`sealed interface PaymentResult permits Success, Declined, Pending`) with Java 21 switch pattern matching and record deconstruction eliminates visitor boilerplate and prevents silent enum-extension bugs at compile time.',
      ],
      codeExample: {
        title: 'Defensive Record + Exhaustive Java 21 Switch',
        language: 'java',
        code: `public sealed interface OrderEvent permits OrderCreated, OrderCancelled {
  record OrderCreated(String id, List<String> skuIds) implements OrderEvent {
    public OrderCreated {
      skuIds = List.copyOf(skuIds);
    }
  }
  record OrderCancelled(String id, String reason) implements OrderEvent {}
}

String describe(OrderEvent evt) {
  return switch (evt) {
    case OrderEvent.OrderCreated(var id, var skus) -> id + ":" + skus.size();
    case OrderEvent.OrderCancelled(var id, var reason) -> id + " -> " + reason;
  };
}`,
      },
      examTip:
        'When asked why Records cannot extend abstract classes, point out they already implicitly extend java.lang.Record, though they can implement interfaces.',
    },
    {
      id: 'j-d1-l2',
      domainId: 'j-d1',
      title: 'Streams, Collectors, Optional Traps & Parallel Stream Pitfalls',
      durationMinutes: 18,
      summary:
        'Avoiding common Stream pitfalls: shared ForkJoinPool exhaustion, Collectors.toMap key collisions, and lazy evaluation bugs.',
      keyTakeaways: [
        'Collectors.toMap(k, v) throws IllegalStateException on duplicate keys unless a merge function (a, b) -> a is supplied.',
        'parallelStream() shares the global ForkJoinPool.commonPool(); blocking I/O inside parallelStream starves the whole JVM.',
        'Never use Optional as a class field or method parameter—reserve it strictly for explicit return-value absence.',
      ],
      deepDive: [
        'Stream pipelines are lazy until a terminal operation executes, and cannot be reused after a terminal operation closes the stream.',
        'At 5 YOE, explain why parallelStream() helps only CPU-bound large in-memory datasets with easily splittable sources (ArrayList/arrays), whereas network/DB calls belong on dedicated Executors or Java 21 Virtual Threads.',
      ],
      codeExample: {
        title: 'Safe Grouping & Duplicate-Safe Collector',
        language: 'java',
        code: `Map<String, BigDecimal> latestTotalByCustomer = orders.stream()
    .collect(Collectors.toMap(
        Order::customerId,
        Order::amount,
        BigDecimal::add,
        LinkedHashMap::new
    ));`,
      },
      examTip:
        'Always mention merge-function collision handling in Collectors.toMap and global ForkJoinPool contention in parallelStream interviews.',
    },
    {
      id: 'j-d1-l3',
      domainId: 'j-d1',
      title: 'JVM Internals, Heap Generations, Metaspace & G1/ZGC Tuning',
      durationMinutes: 20,
      summary:
        'Diagnosing OutOfMemoryError variants, G1GC vs ZGC tradeoffs, and classloader/ThreadLocal memory leaks in Spring containers.',
      keyTakeaways: [
        'Java 8+ replaced PermGen with native-memory Metaspace; unbounded dynamic proxy generation triggers OOM: Metaspace.',
        'G1GC balances throughput and pause predictability (~10–200ms); Generational ZGC delivers sub-millisecond pauses for ultra-low-latency APIs.',
        'Always configure -XX:MaxRAMPercentage=75.0 rather than hardcoded -Xmx inside containerized Kubernetes pods.',
      ],
      deepDive: [
        'Senior Java interviewers frequently hand you an OutOfMemoryError stack trace: Heap space vs GC overhead limit exceeded vs Metaspace vs Direct buffer memory. Knowing the exact root cause and diagnostic tooling (jcmd, Eclipse MAT, heap dumps on OOM) separates 5-YOE engineers from juniors.',
        'ThreadLocal variables attached to pooled Tomcat or ForkJoin worker threads outlive requests and leak memory unless cleared in a `finally` block.',
      ],
      examTip:
        'Remember -XX:+HeapDumpOnOutOfMemoryError and jcmd GC.heap_dump for live Kubernetes triage scenarios.',
    },
    {
      id: 'j-d1-l4',
      domainId: 'j-d1',
      title: 'CompletableFuture Orchestration, Executor Pools & Timeout Handling',
      durationMinutes: 20,
      summary:
        'Composing parallel microservice calls safely using custom ThreadPoolExecutors, allOf, orTimeout, and exceptionally.',
      keyTakeaways: [
        'Always pass an explicit bounded Executor to supplyAsync()—the default commonPool starves under blocking HTTP calls.',
        'Use Java 9+ .orTimeout(2, TimeUnit.SECONDS) or .completeOnTimeout(fallback, 2, TimeUnit.SECONDS) to bound tail latency.',
        'thenApply runs synchronously/inline on the completing thread; thenCompose flattens nested CompletableFutures (flatMap semantics).',
      ],
      deepDive: [
        'Aggregator APIs in microservices commonly fetch profile, balances, and offers concurrently. Mixing synchronous .get() inside loops destroys parallelism; combine CompletableFuture.allOf(f1, f2, f3) with independent .exceptionally() degradation per branch.',
        'Also preserve MDC logging context and SecurityContext explicitly when hopping threads via a ContextPropagating TaskDecorator.',
      ],
      codeExample: {
        title: 'Resilient Parallel Aggregation',
        language: 'java',
        code: `CompletableFuture<Offers> offersFuture = CompletableFuture
    .supplyAsync(() -> offerClient.fetch(userId), ioExecutor)
    .completeOnTimeout(Offers.empty(), 400, TimeUnit.MILLISECONDS)
    .exceptionally(ex -> Offers.empty());`,
      },
      examTip:
        'Be ready to contrast thenApply (map) vs thenCompose (flatMap) and handle() (runs on both success & error) vs exceptionally() (error only).',
    },
    {
      id: 'j-d1-l5',
      domainId: 'j-d1',
      title: 'Java 21 Virtual Threads (Project Loom) & Pinning Hazards',
      durationMinutes: 18,
      summary:
        'Scaling high-throughput I/O services with Executors.newVirtualThreadPerTaskExecutor while avoiding carrier-thread pinning.',
      keyTakeaways: [
        'Virtual threads mount on OS carrier threads and automatically unmount during blocking JDK I/O (HTTP, JDBC/sockets), cutting memory per thread to KBs.',
        'Do NOT pool virtual threads—create one per task, and throttle scarce downstream DBs with a Semaphore instead.',
        'In Java 21, synchronized blocks executing blocking I/O pin the carrier thread; prefer ReentrantLock (note: JEP 491 resolves pinning in Java 24+).',
      ],
      deepDive: [
        'Deloitte enterprise modernization rounds love asking: "Should we enable spring.threads.virtual.enabled=true everywhere?" Explain that CPU-bound crypto/image tasks still benefit from bounded platform threads, while blocking REST/DB endpoints gain massive concurrency on Virtual Threads.',
        'Crucially, never attach giant ThreadLocal caches to millions of virtual threads; migrate toward Java ScopedValue for safe immutable per-task context.',
      ],
      examTip:
        'Always mention ReentrantLock over synchronized around I/O in Java 21 and using Semaphore for DB connection rate limiting.',
    },
    {
      id: 'j-d1-l6',
      domainId: 'j-d1',
      title: 'SOLID Principles, Clean Code Smells & Java Refactoring Patterns',
      durationMinutes: 20,
      summary:
        'Spotting God classes, switch-statement sprawl, Liskov violations, and refactoring cleanly toward SOLID Strategy, Decorator, and Composition.',
      keyTakeaways: [
        'Single Responsibility (SRP) & Open/Closed (OCP): replace fragile `if/else` payment/pricing type chains with interface strategies auto-wired cleanly via `Map<String, Strategy>`.',
        'Liskov Substitution (LSP) & Interface Segregation (ISP): never throw `UnsupportedOperationException` on half-implemented bloated interfaces—split lean capability interfaces cleanly.',
        'Dependency Inversion (DIP): depend on abstract ports (`PaymentGateway`, `Clock`) rather than concrete `new StripeSdk()` / `Instant.now()` inside core domain logic.',
      ],
      deepDive: [
        'In 4–7 YOE Deloitte code reviews, interviewers present a 100-line procedural service full of static calls, raw `Map<String, Object>` bags, and nested conditionals. Refactor methodically: (1) replace primitive obsession with immutable typed Records/Value Objects, (2) extract Strategy/Factory dispatch, (3) invert static dependencies into constructors, and (4) guard invariants via fail-fast domain validation.',
        'Prefer Composition over fragile Inheritance (`Decorator` / injected delegates) so runtime behavior composes cleanly without brittle deep hierarchies.',
      ],
      codeExample: {
        title: 'OCP Refactoring: Spring Map Strategy Injection',
        language: 'java',
        code: `public interface DiscountStrategy {
  CustomerTier tier();
  BigDecimal apply(BigDecimal total);
}

@Service
public class PricingService {
  private final Map<CustomerTier, DiscountStrategy> strategies;

  public PricingService(List<DiscountStrategy> beans) {
    this.strategies = beans.stream()
        .collect(Collectors.toUnmodifiableMap(DiscountStrategy::tier, Function.identity()));
  }
}`,
      },
      examTip:
        'When refactoring legacy God classes, explain how adding characterization tests BEFORE extracting strategies guarantees zero regression.',
    },
  ],
  'j-d2': [
    {
      id: 'j-d2-l1',
      domainId: 'j-d2',
      title: 'Spring IoC Container, Bean Scopes & AOP Proxy Self-Invocation Traps',
      durationMinutes: 18,
      summary:
        'Understanding Bean lifecycle callbacks, Singleton/Prototype wiring, and why internal `this.method()` skips @Transactional and @Async.',
      keyTakeaways: [
        'Spring implements @Transactional, @Cacheable, and @Async via dynamic JDK/CGLIB proxies wrapping bean references.',
        'Calling a @Transactional method from another method inside the same class (`this.saveAudit()`) bypasses the proxy completely.',
        'Constructor injection is preferred over field @Autowired for immutability, circular dependency detection, and unit testability.',
      ],
      deepDive: [
        'In 9 out of 10 Senior Spring interviews, you will be shown a service where an outer non-transactional method calls an inner `@Transactional(propagation = REQUIRES_NEW)` method via `this`. Explain why `this` bypasses CGLIB proxy interception, and how extracting a separate helper bean (or TransactionTemplate) solves it cleanly.',
        'Also know Singleton + Prototype injection mismatches: injecting a prototype bean directly into a singleton creates it only once unless using ObjectProvider<T> or ScopedProxyMode.',
      ],
      examTip:
        'Know @Transactional defaults: rolls back automatically ONLY on unchecked RuntimeException/Error unless `rollbackFor = Exception.class` is configured.',
    },
    {
      id: 'j-d2-l2',
      domainId: 'j-d2',
      title: 'Spring Data JPA: N+1 Queries, FetchType, EntityGraph & Locking',
      durationMinutes: 22,
      summary:
        'Eliminating N+1 round-trips safely, avoiding pagination + JOIN FETCH OOM bugs, and preventing lost updates with @Version.',
      keyTakeaways: [
        'Default @ManyToOne / @OneToOne are EAGER—change to LAZY explicitly to avoid loading deep object graphs on every query.',
        'Combining Spring Data Pageable pagination with `JOIN FETCH` over a `@OneToMany` forces Hibernate to fetch all rows into memory (`HHH90003004`).',
        'Solve pagination cleanly via a two-step ID query + fetch, or `@BatchSize(size = 50)`.',
      ],
      deepDive: [
        'Vlad Mihalcea’s canonical JPA rules are gold at Deloitte: keep `spring.jpa.open-in-view=false` in production so lazy serialization errors fail fast in tests instead of holding Hikari DB connections across slow network serialization.',
        'Use Optimistic Locking (`@Version`) for high-read/low-contention updates, and Pessimistic Locking (`@Lock(PESSIMISTIC_WRITE)` / `SELECT ... FOR UPDATE`) when financial/inventory contention guarantees frequent retries.',
      ],
      codeExample: {
        title: 'Optimistic Locking + Safe EntityGraph',
        language: 'java',
        code: `@EntityGraph(attributePaths = {"items"})
@Query("SELECT o FROM Order o WHERE o.id = :id")
Optional<Order> findWithItems(@Param("id") UUID id);`,
      },
      examTip:
        'Never recommend `JOIN FETCH` on a `@OneToMany` collection together with SQL `LIMIT/OFFSET` Pageable—explain the Hibernate in-memory pagination warning.',
    },
    {
      id: 'j-d2-l3',
      domainId: 'j-d2',
      title: 'Spring Security 6: SecurityFilterChain, Stateless JWT & CORS/CSRF',
      durationMinutes: 20,
      summary:
        'Configuring modern lambda-DSL SecurityFilterChain, validating JWT signatures/claims, and applying CSRF properly.',
      keyTakeaways: [
        'WebSecurityConfigurerAdapter is removed in Spring Security 6; register `@Bean SecurityFilterChain` using lambda DSL.',
        'Stateless Bearer JWT APIs disable session state (`SessionCreationPolicy.STATELESS`) and CSRF, whereas cookie-backed BFF sessions MUST keep CSRF enabled.',
        'Use `requestMatchers()` carefully and combine route security with `@PreAuthorize` + tenant ownership checks against IDOR.',
      ],
      deepDive: [
        'Many candidates confuse authentication (validating JWT via JwtDecoder / SecurityContextHolder) with authorization (preventing user A from querying `/api/orders/999` owned by user B). Always verify principal tenant/user ID inside service/query predicates.',
        'Ensure CORS configuration explicitly allowlists origins, methods, and headers before Spring Security filters run (`Customizer.withDefaults()`).',
      ],
      examTip:
        'Distinguish 401 Unauthorized (AuthenticationEntryPoint — missing/invalid token) from 403 Forbidden (AccessDeniedHandler — lacks role/permission).',
    },
    {
      id: 'j-d2-l4',
      domainId: 'j-d2',
      title: 'Global Exception Handling, RFC 7807 ProblemDetail & Validation',
      durationMinutes: 15,
      summary:
        'Standardizing REST error contracts using Spring Boot 3 ProblemDetail, Bean Validation groups, and zero-leak error sanitization.',
      keyTakeaways: [
        'Use `@RestControllerAdvice` extending `ResponseEntityExceptionHandler` to emit consistent RFC 7807/9457 `application/problem+json` payloads.',
        'Annotate nested DTO fields with `@Valid` recursively; without `@Valid` on the field, Jakarta constraints inside child objects are ignored.',
        'Never expose raw SQL exception messages or stack traces in 500 API responses—log with traceId and return a correlation reference.',
      ],
      deepDive: [
        'Enterprise APIs at Deloitte require strict API governance: consistent HTTP status semantics (400 validation, 409 optimistic-lock conflict, 422 business rule violation), machine-readable error codes, and trace IDs.',
      ],
      examTip:
        'Watch for missing `@Valid` on nested DTO list/object properties—that is a classic live-coding Spring Boot bug.',
    },
    {
      id: 'j-d2-l5',
      domainId: 'j-d2',
      title: 'HikariCP Connection Pool Math, Spring WebMvc vs WebFlux',
      durationMinutes: 16,
      summary:
        'Sizing database connection pools accurately and choosing WebMvc + Virtual Threads vs Reactive WebFlux.',
      keyTakeaways: [
        'More DB connections slow PostgreSQL/Oracle down due to context switching; Hikari formula ≈ `(core_count * 2) + effective_spindle_count` (often 10–30 per pod).',
        'Set `spring.datasource.hikari.leak-detection-threshold` in staging to catch unclosed manual connections early.',
        'Avoid mixing blocking JDBC/JPA drivers inside WebFlux Netty event-loop threads.',
      ],
      deepDive: [
        'At 5 YOE, interviewers want pragmatic judgment: choose WebFlux only for true end-to-end non-blocking streaming/gateway workloads with R2DBC/WebClient; stick with Spring WebMvc + JPA (+ Java 21 Virtual Threads when needed) for standard enterprise transactional apps.',
      ],
      examTip:
        'Always mention `open-in-view=false` + Hikari `maximum-pool-size` * pod-count must fit comfortably under DB `max_connections`.',
    },
  ],
  'j-d3': [
    {
      id: 'j-d3-l1',
      domainId: 'j-d3',
      title: 'Resilience4j Patterns: Circuit Breaker, Retry, Bulkhead & TimeLimiter',
      durationMinutes: 18,
      summary:
        'Preventing cascading microservice outages with fail-fast circuit breakers, jittered retries, and bulkhead isolation.',
      keyTakeaways: [
        'Retry only idempotent operations and transient failures (502/503/timeouts), NEVER non-idempotent POST payments or 400 validation errors.',
        'Annotation execution priority in Resilience4j: Bulkhead -> TimeLimiter -> RateLimiter -> CircuitBreaker -> Retry (verify aspect order config).',
        'Use ThreadPool/Semaphore Bulkheads so one slow partner endpoint cannot consume every servlet thread for healthy routes.',
      ],
      deepDive: [
        'When an external payment or ERP service degrades from 50ms to 10s latency, naïve retries amplify traffic 3x ("retry storm") and take down your upstream gateway. Pairing bounded connect/read timeouts with CircuitBreaker opens the circuit cleanly and returns degraded fallback responses.',
      ],
      examTip:
        'Know the 3 CircuitBreaker states (CLOSED -> OPEN -> HALF_OPEN) and failureRateThreshold / slidingWindowSize tuning.',
    },
    {
      id: 'j-d3-l2',
      domainId: 'j-d3',
      title: 'Kafka Architecture: Partitions, Consumer Groups, Rebalancing & DLQ',
      durationMinutes: 22,
      summary:
        'Guaranteeing per-key ordering, scaling consumers without duplicate processing, and handling poison pills gracefully.',
      keyTakeaways: [
        'Kafka guarantees strict ordering ONLY within a single partition—use deterministic keys (e.g., `orderId`) to preserve lifecycle order.',
        'Max active consumers in one Consumer Group equals the topic’s partition count; extra consumers sit idle.',
        'Route deserialization or permanent business errors via Dead Letter Topics (`@RetryableTopic` + `.DLT`) rather than blocking the partition forever.',
      ],
      deepDive: [
        'Spring Kafka offers Non-Blocking Retries (`@RetryableTopic(attempts = "4", backoff = ...)`) so one poisoned message moves to retry/DLT topics instead of halting healthy orders behind it.',
        'Enable CooperativeStickyAssignor to avoid stop-the-world consumer group rebalancing storms during Kubernetes rolling deployments.',
      ],
      examTip:
        'Explain why `acks=all`, `enable.idempotence=true`, and `min.insync.replicas=2` work together for zero-data-loss durability.',
    },
    {
      id: 'j-d3-l3',
      domainId: 'j-d3',
      title: 'Transactional Outbox Pattern, Debezium CDC & Idempotent Consumers',
      durationMinutes: 20,
      summary:
        'Solving the dual-write anomaly between PostgreSQL commits and Kafka event publication.',
      keyTakeaways: [
        'Calling `repo.save()` then `kafkaTemplate.send()` is NOT atomic—a crash between them causes phantom events or missing messages.',
        'Outbox Pattern writes the domain entity AND an `outbox_events` row in ONE local ACID transaction.',
        'Consumers must be idempotent (e.g., `processed_events` deduplication table + unique constraint) because Kafka delivery is at-least-once.',
      ],
      deepDive: [
        'Two-Phase Commit (2PC/XA) does not scale across heterogeneous cloud REST/Kafka/DB systems. Outbox + Debezium CDC (or polling relay with `SKIP LOCKED`) paired with an idempotent consumer ledger gives effective exactly-once business processing.',
      ],
      examTip:
        'Always mention `SELECT ... FOR UPDATE SKIP LOCKED` if polling the outbox table across multiple horizontal Spring Boot pods.',
    },
    {
      id: 'j-d3-l4',
      domainId: 'j-d3',
      title: 'Saga Pattern: Choreography vs Orchestration & Compensating Transactions',
      durationMinutes: 18,
      summary:
        'Coordinating distributed workflows across Order, Inventory, Payment, and Shipping microservices cleanly.',
      keyTakeaways: [
        'Choreography reacts via domain events across peer services—great for 2–3 simple steps, risky cyclic spaghetti beyond 4+ services.',
        'Orchestration centralizes workflow state & compensating rollbacks cleanly in a coordinator (e.g., Temporal or Spring State Machine).',
        'Every Saga forward step must define an idempotent semantic undo/compensating action (e.g., Refund / ReleaseReservation).',
      ],
      deepDive: [
        'Unlike ACID rollback, Sagas provide eventual consistency where intermediate states (`PENDING_PAYMENT`) are temporarily visible—design UI and downstream APIs explicitly around pending states and pivot transactions.',
      ],
      examTip:
        'In Deloitte architecture rounds, justify Orchestration when workflow steps exceed 3–4 services or require strict audit state visibility.',
    },
    {
      id: 'j-d3-l5',
      domainId: 'j-d3',
      title: 'API Gateway, BFF Pattern, Versioning & Idempotency Keys',
      durationMinutes: 16,
      summary:
        'Designing resilient REST edge contracts, preventing duplicate POST charges, and evolving APIs without breaking React clients.',
      keyTakeaways: [
        'Require `Idempotency-Key` headers on payment/order `POST` routes backed by atomic cache/DB state (`IN_PROGRESS` / `COMPLETED` snapshot).',
        'Use Backend-for-Frontend (BFF) aggregation to prevent React SPAs from making 8 chatty microservice round-trips or holding raw OAuth refresh tokens.',
        'Version breaking contracts explicitly (`/api/v1/`, `/api/v2/`) while maintaining additive backward compatibility (new optional fields only).',
      ],
      deepDive: [
        'An idempotency store must validate that a retried key matches the original request payload hash (returning `422` if a client accidentally reuses a key for a different cart) and guard concurrent in-flight duplicates cleanly.',
      ],
      examTip:
        'Distinguish HTTP 409 Conflict (concurrent state/idempotency lock collision) from replaying the cached original 201 Created response.',
    },
  ],
  'j-d4': [
    {
      id: 'j-d4-l1',
      domainId: 'j-d4',
      title: 'React Rendering Model, Fiber Reconciliation & Keys Pitfalls',
      durationMinutes: 18,
      summary:
        'Understanding virtual DOM diffing, why array index keys corrupt stateful rows, and avoiding unnecessary subtree re-renders.',
      keyTakeaways: [
        'React triggers re-renders on state updates, context value changes, or parent re-renders unless memoized cleanly.',
        'Using array `index` as `key` on sortable/filterable/deletable lists attaches stale child input state to the wrong items.',
        'Keep state colocation tight and push fast-changing state down to leaf components rather than wrapping root App in volatile context.',
      ],
      deepDive: [
        'During Deloitte React live-coding rounds, candidates often use `key={index}` in editable tables or recreate inline context provider objects (`value={{ user, setUser }}`) on every parent render, forcing every context consumer to re-render unconditionally.',
      ],
      examTip:
        'Wrap shared Context provider values in `useMemo` or split `StateContext` and `DispatchContext` to stop mass consumer re-renders.',
    },
    {
      id: 'j-d4-l2',
      domainId: 'j-d4',
      title: 'Hooks Deep Dive: Stale Closures, useEffect Cleanup & Race Conditions',
      durationMinutes: 20,
      summary:
        'Fixing out-of-order fetch races with AbortController, functional state updates, and avoiding derived-state useEffect antipatterns.',
      keyTakeaways: [
        'Async searches inside `useEffect` MUST pass an `AbortController.signal` and abort in cleanup so slow early responses never overwrite newer queries.',
        'Never mirror props/state into redundant state inside `useEffect`—compute derived values directly during render (or `useMemo` if expensive).',
        'Inside intervals or async callbacks with empty `[]` dependencies, read/update state via functional setter `setCount(c => c + 1)` to avoid stale closures.',
      ],
      deepDive: [
        'React docs emphasize "You Might Not Need an Effect": filtering arrays, formatting totals, and resetting via `key={entityId}` belong directly in render or component keys, eliminating double-render flicker.',
      ],
      codeExample: {
        title: 'Race-Safe Debounced Fetch Effect',
        language: 'tsx',
        code: `useEffect(() => {
  const controller = new AbortController();
  fetch(\`/api/search?q=\${encodeURIComponent(query)}\`, { signal: controller.signal })
    .then((r) => r.json())
    .then(setResults)
    .catch((err) => {
      if (err.name !== 'AbortError') setError(err);
    });
  return () => controller.abort();
}, [query]);`,
      },
      examTip:
        'Mentioning `AbortController` cleanup + `key` reset over derived `useEffect` immediately signals senior React maturity.',
    },
    {
      id: 'j-d4-l3',
      domainId: 'j-d4',
      title: 'State Management Architecture: TanStack Query vs Redux Toolkit vs Context',
      durationMinutes: 18,
      summary:
        'Separating server-cache synchronization from client UI state in scalable enterprise React applications.',
      keyTakeaways: [
        'Treat server data (caching, deduplication, background refetch, optimistic rollback, pagination) as **Server State** via TanStack Query / RTK Query rather than manual Redux thunks.',
        'Reserve Redux Toolkit or Zustand for complex cross-route client workflow state (multi-step wizards, undo stacks, WebSocket streams).',
        'Always invalidate related query keys (`queryClient.invalidateQueries`) or apply optimistic updates with `onError` context rollback.',
      ],
      deepDive: [
        'Interviewers test whether you blindly stuff every API response into global Redux stores (writing endless loading/error boilerplate) vs separating Server Cache (React Query) from pure UI state.',
      ],
      examTip:
        'Explain staleTime vs gcTime (cacheTime) and request deduplication across sibling components using identical query keys.',
    },
    {
      id: 'j-d4-l4',
      domainId: 'j-d4',
      title: 'React 18/19 Concurrency, Code Splitting, Virtualization & Web Vitals',
      durationMinutes: 18,
      summary:
        'Keeping UI typing responsive with useTransition/useDeferredValue, React.lazy bundles, and react-window list virtualization.',
      keyTakeaways: [
        '`useTransition` marks heavy filter/tab renders non-urgent so keyboard input stays 60fps responsive.',
        'Virtualize 5,000+ row tables/logs (`@tanstack/react-virtual`) rather than mounting 5,000 DOM rows.',
        'Split route bundles via `React.lazy` + `<Suspense>` wrapped by an `ErrorBoundary` to guard chunk-load failures.',
      ],
      deepDive: [
        'When asked how to diagnose a sluggish React enterprise portal, outline a concrete profiling workflow: React DevTools Profiler flamegraph + Chrome Performance INP/LCP metrics + bundle analyzer before prematurely slapping `useMemo` everywhere.',
      ],
      examTip:
        'Remind interviewers that wrapping cheap primitives in `React.memo` / `useCallback` without stable child props can add overhead for zero benefit.',
    },
    {
      id: 'j-d4-l5',
      domainId: 'j-d4',
      title: 'TypeScript Patterns, React Testing Library & Frontend Security (XSS/CSRF)',
      durationMinutes: 18,
      summary:
        'Writing strict discriminated-union props, behavior-focused RTL tests, and storing tokens safely outside XSS-accessible Web Storage.',
      keyTakeaways: [
        'Never store long-lived refresh/access JWTs in `localStorage` if XSS risk exists—prefer HttpOnly, Secure, SameSite cookies via a BFF.',
        'Avoid `dangerouslySetInnerHTML`; sanitize rich HTML strictly with DOMPurify and enforce Content-Security-Policy headers.',
        'Query elements in React Testing Library by accessible role (`getByRole`, `findByText`) rather than brittle internal state/class selectors.',
      ],
      deepDive: [
        'Deloitte enterprise security audits routinely flag tokens in `localStorage` or unsanitized markdown rendering. Know both frontend protections (React auto-escaping, HttpOnly BFF cookies, CSP) and MSW (Mock Service Worker) for realistic integration tests.',
      ],
      examTip:
        'Contrast `getBy*` (synchronous, throws), `queryBy*` (for asserting non-existence), and `findBy*` (async await up to timeout).',
    },
    {
      id: 'j-d4-l6',
      domainId: 'j-d4',
      title: 'UI Engineering: HTML5 Semantics, Responsive CSS, WCAG A11y & Browser Compat',
      durationMinutes: 18,
      summary:
        'Building responsive CSS Grid/Flexbox layouts, keyboard-accessible WCAG 2.1 AA UIs, and consistent cross-browser styling.',
      keyTakeaways: [
        'Use native semantic HTML (`<button>`, `<nav>`, `<main>`, `<label for>`, `<dialog>`) before adding ARIA—native elements provide keyboard focus & screen-reader roles automatically.',
        'Master CSS Flexbox (1D row/column alignment) vs CSS Grid (2D dashboards with `minmax(0, 1fr)` avoiding grid blowout) and responsive breakpoints with relative `rem` typography.',
        'Watch cross-browser differences cleanly: Autoprefixer/PostCSS (`browserslist`), `dvh` mobile viewport heights vs `100vh` Safari bar issues, and `focus-visible` keyboard outlines.',
      ],
      deepDive: [
        'Never delete CSS `:focus` outlines globally (`outline: none`) without replacing with clear `:focus-visible` contrast rings—keyboard accessibility audits fail immediately.',
        'Protect modals and drawers with focus trapping, `Escape` closing, `aria-labelledby`, and contrast ratios `>= 4.5:1` verified automatically in CI via `@axe-core/playwright`.',
      ],
      examTip:
        'Contrast `flex: 1` + `min-width: 0` (stops flex child text truncation bugs!) and CSS Grid `minmax(240px, 1fr)` responsive grids.',
    },
    {
      id: 'j-d4-l7',
      domainId: 'j-d4',
      title: 'React Build Tooling (Vite/Webpack), Testing & OpenAPI/GraphQL Contracts',
      durationMinutes: 18,
      summary:
        'Configuring Vite/Webpack chunks, immutable env vars, Jest/Vitest + RTL/Playwright testing, and OpenAPI/GraphQL data fetching.',
      keyTakeaways: [
        'Vite accelerates dev HMR via native ES Modules and bundles optimized production chunks via Rollup/Rolldown (`manualChunks` / `codeSplitting`), while Webpack Module Federation still appears in legacy enterprise MFE setups.',
        'Only `VITE_*` / `REACT_APP_*` env vars compile into public client JS—NEVER put secrets in frontend env files; keep images immutable using relative `/api` routing or runtime `/config.js`.',
        'Pair contract-first OpenAPI codegen (`openapi-typescript` / `orval`) or GraphQL (`DataLoader` + depth caps on server, typed `gql` queries on React) with Vitest/Jest + RTL + MSW + thin Playwright E2E smoke tests.',
      ],
      deepDive: [
        'Serve `index.html` with `Cache-Control: no-cache` and content-hashed `/assets/*.js` with `max-age=31536000, immutable` so browser deploys never suffer stale broken bundle references.',
        'Always verify production builds using `rollup-plugin-visualizer` to catch accidentally bundled CommonJS monolithic imports like full `lodash` or `moment` locales.',
      ],
      examTip:
        'State the Testing Trophy cleanly: static TypeScript/ESLint -> Vitest + RTL + MSW component integration tests -> Spring Testcontainers -> thin Playwright E2E.',
    },
  ],
  'j-d5': [
    {
      id: 'j-d5-l1',
      domainId: 'j-d5',
      title: 'B-Tree Composite Indexes, Leftmost Prefix Rule & EXPLAIN ANALYZE',
      durationMinutes: 18,
      summary:
        'Designing selective multi-column indexes, covering indexes, and eliminating Seq Scans on multi-million row tables.',
      keyTakeaways: [
        'An index `(tenant_id, status, created_at)` accelerates `(tenant_id, status)` and `(tenant_id)` queries, NOT `WHERE status = ?` alone.',
        'Place equality columns BEFORE range columns (`created_at > ?`) in composite indexes so the B-Tree narrows cleanly.',
        'Avoid non-SARGable predicates on indexed columns (`WHERE LOWER(email) = ?` or `YEAR(created_at) = 2026`); use expression/functional indexes or range bounds instead.',
      ],
      deepDive: [
        'When `OFFSET 500000 LIMIT 20` crawls in pagination endpoints, switch to keyset / cursor pagination (`WHERE (created_at, id) < (:ts, :id) ORDER BY created_at DESC, id DESC LIMIT 20`) which runs in constant index seek time.',
      ],
      examTip:
        'Always mention Keyset Pagination to replace deep `OFFSET` scans in large enterprise transaction tables.',
    },
    {
      id: 'j-d5-l2',
      domainId: 'j-d5',
      title: 'ACID Isolation Levels, MVCC Snapshots & Deadlock Prevention',
      durationMinutes: 18,
      summary:
        'Choosing Read Committed vs Repeatable Read vs Serializable and preventing deadlocks in concurrent updates.',
      keyTakeaways: [
        'PostgreSQL default READ COMMITTED sees committed concurrent writes mid-transaction; REPEATABLE READ uses MVCC snapshot isolation preventing non-repeatable reads.',
        'Deadlocks occur when Tx1 locks Account A then B while Tx2 locks B then A—enforce canonical lock ordering (sort IDs ascending) before `SELECT FOR UPDATE`.',
        'Keep transactions ultra-short—never call external HTTP APIs (Stripe/SMTP) inside an open DB transaction.',
      ],
      deepDive: [
        'Interviewers love combining Spring `@Transactional` with DB locking: holding a transaction across a 3-second REST call pins DB row locks and drains HikariCP under modest load.',
      ],
      examTip:
        'Canonical lock-acquisition ordering (lock smallest ID first) eliminates 2-resource cycles deterministically.',
    },
    {
      id: 'j-d5-l3',
      domainId: 'j-d5',
      title: 'Redis Caching Strategies, Cache Stampede & Eviction Policies',
      durationMinutes: 16,
      summary:
        'Implementing Cache-Aside cleanly with TTL jitter, single-flight stampede protection, and safe invalidation.',
      keyTakeaways: [
        'Cache-Aside reads Redis first, falls back to DB on miss, and populates Redis with bounded TTL + random jitter to prevent simultaneous expiry avalanches.',
        'For hot-key stampedes, coalesce concurrent miss rebuilds with a per-key distributed mutex/single-flight lock.',
        'Configure `maxmemory-policy allkeys-lru` (or `volatile-lru`) explicitly so Redis caches never hit OOM write failures.',
      ],
      deepDive: [
        'Dual updates to DB and Redis can leave stale data during concurrent write/miss races; prefer invalidate-on-write with short TTL safety nets, or Spring `@CacheEvict` + transactional commit hooks (`TransactionSynchronization.afterCommit`).',
      ],
      examTip:
        'Never evict cache *before* the DB transaction commits—a concurrent reader will immediately re-cache stale uncommitted data.',
    },
    {
      id: 'j-d5-l4',
      domainId: 'j-d5',
      title: 'RDBMS Normalization (1NF–BCNF) vs NoSQL Modeling (MongoDB / DynamoDB)',
      durationMinutes: 18,
      summary:
        'Balancing 3NF relational integrity against intentional read denormalization, MongoDB embedding, and DynamoDB access-pattern design.',
      keyTakeaways: [
        'Normalize OLTP schemas cleanly to **3NF** (atomic attributes, no partial key dependency, no transitive non-key dependency) to eliminate insert/update/delete anomalies.',
        'Denormalize deliberately ONLY for measured read/reporting bottlenecks (e.g., snapshotting `unit_price_at_purchase` on `order_lines` or CQRS read projections!).',
        'Choose **PostgreSQL + JSONB** cleanly for relational + semi-structured hybrid flexibility; pick **MongoDB** (embed bounded 1:few sub-docs like order items; reference unbounded 1:many logs!) or **DynamoDB** (`PK`/`SK` single-table design driven upfront by exact access patterns) for massive horizontal key-value/document scale.',
      ],
      deepDive: [
        'Beware unbounded array growth inside MongoDB documents (hitting the strict 16MB BSON doc limit and document reallocation churn)—reference unbounded comments/events in separate indexed collections.',
        'In 5-YOE interviews, explain why `unit_price` on an historical invoice row MUST be snapshotted (denormalized copy) rather than merely FK-joined to `products.current_price`: historical invoices must never mutate when tomorrow’s catalog price rises!',
      ],
      examTip:
        'Always give the classic "snapshot historical `price` & `tax_rate` on `order_items`" example when asked about intentional denormalization vs 3NF.',
    },
  ],
};
