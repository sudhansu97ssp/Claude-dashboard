import type { Lesson } from '../types/certification';

export const JFS_SPRING_LESSONS: Lesson[] = [
  {
    id: 'j-d2-l1',
    domainId: 'j-d2',
    moduleStep: 16,
    stageLabel: 'Stage 5 · Spring Framework Core, Spring Boot & Error Handling',
    prerequisites: ['j-d1-l6', 'j-d1-l0b'],
    title: 'Spring Framework Core: IoC Container, Full Bean Lifecycle, Scopes & AOP Proxies',
    durationMinutes: 25,
    summary:
      'Master the Spring IoC Container (`BeanFactory` vs `ApplicationContext`), the complete 10-step Bean lifecycle, Dependency Injection strategies, Singleton-Prototype proxy mismatches, and Spring AOP internals.',
    keyTakeaways: [
      '`ApplicationContext` extends `BeanFactory` with eager singleton pre-instantiation, `BeanPostProcessor` auto-registration, i18n `MessageSource`, event publishing (`ApplicationEventPublisher`), and Spring AOP support.',
      'Exact Bean Lifecycle: Instantiate constructor -> Populate dependencies -> `*Aware` callbacks -> `BeanPostProcessor.postProcessBeforeInitialization` -> `@PostConstruct` / `InitializingBean` -> `BeanPostProcessor.postProcessAfterInitialization` (wraps AOP proxies!) -> Ready -> `@PreDestroy`.',
      'Always use Constructor Injection (`private final` fields, no `@Autowired` needed on single constructor): ensures immutability, fails fast at startup on circular dependencies, and allows POJO unit tests without Spring.',
      'Spring AOP implements `@Transactional`, `@Async`, `@Cacheable`, and `@PreAuthorize` via JDK Dynamic Proxies (interface-based) or CGLIB subclasses (default in Boot)—so internal `this.method()` self-invocation completely bypasses proxies!',
    ],
    deepDive: [
      'A classic Spring architecture question asks: "At which exact lifecycle step does `@Transactional` or `@Aspect` get applied, and why does calling `@PostConstruct` inside a transactional method NOT open a transaction?" Answer: `@PostConstruct` executes BEFORE `BeanPostProcessor.postProcessAfterInitialization()`, where `AnnotationAwareAspectJAutoProxyCreator` / `InfrastructureAdvisorAutoProxyCreator` creates the dynamic proxy wrapping your target bean! Move startup transactional initialization to `ApplicationReadyEvent` or inject an explicit collaborator bean.',
      'Know the **Singleton-with-Prototype injection trap**: if a `singleton` `@RestController` injects a `prototype` bean directly via constructor, Spring injects that prototype instance ONCE at startup and reuses it for every HTTP request! Fix it cleanly by injecting `ObjectProvider<MyPrototype>` (`provider.getObject()`) or `@Scope(proxyMode = ScopedProxyMode.TARGET_CLASS)`.',
      'Compare AspectJ vs Spring AOP: Spring AOP only intercepts public/package Spring bean method executions via runtime dynamic proxies (lightweight, zero compiler weaving needed), whereas full AspectJ weaves bytecode directly (supporting private methods, constructors, and `this.` self-calls). In Spring Boot, solve self-invocation idiomatically by extracting the `@Transactional(REQUIRES_NEW)` / `@Async` method into a dedicated collaborating `@Service` or injecting `TransactionTemplate`.',
    ],
    pitfalls: [
      'Using `@Autowired` field injection makes fields non-`final`, hides SRP bloat, and forces `ReflectionTestUtils` or `@SpringBootTest` in simple unit tests.',
      'Calling `this.saveAuditLog()` inside the same `@Service` expects `@Transactional(propagation = REQUIRES_NEW)` or `@Async` to activate—it silently executes on the caller thread/transaction because `this` is the unwrapped target object, not the Spring proxy!',
      'Using `@Aspect` `@Around` advice and forgetting `return joinPoint.proceed();` silently returns `null` to every controller.',
    ],
    codeExample: {
      title: 'AOP Execution Timer Aspect + Safe Prototype Injection via ObjectProvider',
      language: 'java',
      code: `@Aspect
@Component
public class LatencyAspect {
    private static final Logger log = LoggerFactory.getLogger(LatencyAspect.class);

    @Around("@annotation(TrackLatency)")
    public Object measure(ProceedingJoinPoint pjp) throws Throwable {
        long start = System.nanoTime();
        try {
            return pjp.proceed(); // MUST forward return value and rethrow exceptions!
        } finally {
            long ms = (System.nanoTime() - start) / 1_000_000;
            log.info("method={} elapsedMs={}", pjp.getSignature().toShortString(), ms);
        }
    }
}

@Service // Singleton safely obtaining a fresh Prototype per operation
public class ReportDispatcher {
    private final ObjectProvider<BatchContext> contextProvider;

    public ReportDispatcher(ObjectProvider<BatchContext> contextProvider) {
        this.contextProvider = contextProvider;
    }

    public void runReport(String tenantId) {
        BatchContext ctx = contextProvider.getObject(); // fresh prototype instance every call
        ctx.process(tenantId);
    }
}`,
    },
    interviewQuestions: [
      {
        question: 'When Spring creates a Singleton bean vs Prototype bean, who handles `@PreDestroy` cleanup?',
        expectedAnswer:
          'Spring manages the full lifecycle including `@PreDestroy` ONLY for Singleton (and request/session) beans. For `prototype` beans, Spring instantiates, injects, runs `@PostConstruct`, and hands the object over—the client code is responsible for cleanup; Spring NEVER calls `@PreDestroy` on prototype beans.',
      },
      {
        question: 'How does Spring Boot break circular dependencies (`A -> B -> A`), and why is it disabled by default in Boot 2.6+?',
        expectedAnswer:
          'Setter/field injection used 3-level singleton early-reference caches (`singletonFactories`) to resolve cycles at runtime. Spring Boot 2.6+ forbids circular references by default to promote clean acyclic design (`BeanCurrentlyInCreationException`); fix via refactoring shared logic into service `C`, event publishing, or constructor `@Lazy` only as a last resort.',
      },
    ],
    examTip:
      'Trace the BeanPostProcessor proxy step (`postProcessAfterInitialization`) to explain self-invocation, `@PostConstruct` transaction limits, and `ObjectProvider<T>` cleanly.',
  },
  {
    id: 'j-d2-l0a',
    domainId: 'j-d2',
    moduleStep: 17,
    stageLabel: 'Stage 5 · Spring Framework Core, Spring Boot & Error Handling',
    prerequisites: ['j-d2-l1'],
    title: 'Spring Boot 3 Internals: Auto-Configuration, Starters, Properties & Actuator',
    durationMinutes: 20,
    summary:
      'Look under the hood of `@SpringBootApplication`: `AutoConfiguration.imports`, `@Conditional*` evaluation, validated `@ConfigurationProperties`, Profiles, Actuator probes, and `RestClient`.',
    keyTakeaways: [
      '`@SpringBootApplication` combines `@SpringBootConfiguration`, `@EnableAutoConfiguration`, and `@ComponentScan`.',
      'Spring Boot 3 discovers auto-configuration classes via `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` (replacing legacy `spring.factories`) gated by `@ConditionalOnClass`, `@ConditionalOnMissingBean`, and `@ConditionalOnProperty`.',
      'Prefer `@ConfigurationProperties(prefix = "app.stripe")` + `@Validated` + Java `record` over scattered `@Value("${...}")` strings for type-safe fail-fast config validation at startup.',
      'Expose Actuator `/actuator/health/liveness` and `/actuator/health/readiness` (`management.endpoint.health.probes.enabled=true`) in Kubernetes, keeping sensitive `/env` / `/heapdump` locked down.',
    ],
    deepDive: [
      'Why does adding `spring-boot-starter-data-jpa` immediately bootstrap HikariCP, Hibernate `EntityManagerFactory`, and `JpaTransactionManager`—yet immediately step back the moment you declare your own custom `@Bean DataSource`? Because `DataSourceAutoConfiguration` checks `@ConditionalOnClass(DataSource.class)` AND wraps its default bean with `@ConditionalOnMissingBean(DataSource.class)`. Pass `--debug` on startup to inspect the full Condition Evaluation Report (`Positive matches` vs `Negative matches`).',
      'Notice the Spring Boot 3 HTTP client evolution: `RestTemplate` is in maintenance mode (`WebClient` brings Project Reactor Netty dependencies). Spring Boot 3.2+ introduced **`RestClient`**—a fluent synchronous HTTP client that runs seamlessly with Java 21 Virtual Threads without forcing reactive WebFlux onto imperative MVC services!',
    ],
    pitfalls: [
      'Defining `@Value("${stripe.timeout}")` without default or validation fails lazily or binds invalid values silently.',
      'Exposing `management.endpoints.web.exposure.include: "*"` publicly leaks environment config, beans, and heap dumps (`CVE` audit failure at Deloitte).',
      'Forgetting `@ConfigurationPropertiesScan` or `@EnableConfigurationProperties` when placing config records outside simple `@Component` registration.',
    ],
    codeExample: {
      title: 'Type-Safe Validated ConfigurationProperties Record + Custom Starter AutoConfig',
      language: 'java',
      code: `@Validated
@ConfigurationProperties(prefix = "app.payment")
public record PaymentProperties(
    @NotBlank String gatewayUrl,
    @Min(100) @Max(30_000) int timeoutMs,
    boolean sandboxMode
) {}

@AutoConfiguration
@EnableConfigurationProperties(PaymentProperties.class)
@ConditionalOnClass(RestClient.class)
public class PaymentClientAutoConfig {

    @Bean
    @ConditionalOnMissingBean
    RestClient paymentRestClient(RestClient.Builder builder, PaymentProperties props) {
        return builder
            .baseUrl(props.gatewayUrl())
            .requestFactory(ClientHttpRequestFactories.get(
                ClientHttpRequestFactorySettings.DEFAULTS
                    .withReadTimeout(Duration.ofMillis(props.timeoutMs()))))
            .build();
    }
}`,
    },
    interviewQuestions: [
      {
        question: 'What changed in Spring Boot 3 regarding `spring.factories` auto-configuration discovery?',
        expectedAnswer:
          'Spring Boot 2.7 deprecated `EnableAutoConfiguration` keys in `META-INF/spring.factories` and Spring Boot 3 removed support completely—custom starters MUST register auto-configuration classes in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` using `@AutoConfiguration`.',
      },
    ],
    examTip:
      'Explain `@ConditionalOnMissingBean` ordering + `@ConfigurationProperties` startup `@Validated` fail-fast + Boot 3.2 `RestClient` with Virtual Threads.',
  },
  {
    id: 'j-d2-l4',
    domainId: 'j-d2',
    moduleStep: 18,
    stageLabel: 'Stage 5 · Spring Framework Core, Spring Boot & Error Handling',
    prerequisites: ['j-d1-l0b', 'j-d2-l0a'],
    title: 'REST API Design, Bean Validation & Global Exception Handling (ProblemDetail)',
    durationMinutes: 18,
    summary:
      'Standardize enterprise Spring Boot 3 error responses using `@RestControllerAdvice`, RFC 9457 `ProblemDetail`, recursive Jakarta Bean Validation (`@Valid`), and custom validators.',
    keyTakeaways: [
      'Extend `ResponseEntityExceptionHandler` in a `@RestControllerAdvice` class to emit uniform RFC 7807/9457 `application/problem+json` responses (`type`, `title`, `status`, `detail`, `instance`, plus custom `traceId`/`errors`).',
      'Annotate nested DTO object and `List<Item>` fields with `@Valid` recursively—otherwise Jakarta constraints (`@NotNull`, `@Positive`) inside nested children silently NEVER execute.',
      'Distinguish `@Valid` (standard Jakarta Validation on method arguments/fields) vs `@Validated` (Spring stereotype enabling class-level parameter checks on `@Service` & validation groups like `OnCreate.class` vs `OnUpdate.class`).',
      'Sanitize 500 internal errors: log full stack trace once with OpenTelemetry `traceId`, and return an opaque safe message to React callers—never leak raw SQL table names or class names.',
    ],
    deepDive: [
      'Spring Boot 3 natively supports `ProblemDetail` (`spring.mvc.problemdetails.enabled=true`). Instead of inventing ad-hoc `{ "err": "...", "code": 12 }` wrappers differently per microservice, overriding `handleMethodArgumentNotValid` in `@RestControllerAdvice` lets your Java backend map `FieldError` lists cleanly into structured `ProblemDetail` properties consumed consistently by React Axios/Fetch interceptors.',
      'Be deliberate with HTTP status codes in interviews: `400 Bad Request` (malformed JSON / syntax / validation errors), `404 Not Found` (missing resource), `409 Conflict` (duplicate idempotency / optimistic `@Version` conflict), `422 Unprocessable Entity` (syntactically valid request violating business invariants like insufficient credit), `429 Too Many Requests` (`Retry-After`), `503 Service Unavailable`.',
    ],
    pitfalls: [
      'Forgetting `@Valid` on a `List<OrderLineDto>` property inside `CreateOrderRequest` skips line-item validation silently.',
      'Adding `spring.jackson` / `server.error.include-stacktrace=always` in production leaks internal class hierarchies to attackers.',
    ],
    codeExample: {
      title: 'Spring Boot 3 @RestControllerAdvice with RFC 9457 ProblemDetail',
      language: 'java',
      code: `@RestControllerAdvice
public class GlobalApiExceptionHandler extends ResponseEntityExceptionHandler {

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex, HttpHeaders headers,
            HttpStatusCode status, WebRequest request) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(
            HttpStatus.BAD_REQUEST, "Input validation failed");
        pd.setTitle("Validation Error");
        pd.setProperty("fieldErrors", ex.getBindingResult().getFieldErrors().stream()
            .collect(Collectors.groupingBy(
                FieldError::getField,
                Collectors.mapping(FieldError::getDefaultMessage, Collectors.toList())
            )));
        return ResponseEntity.badRequest().body(pd);
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    ProblemDetail handleConflict(OptimisticLockingFailureException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(
            HttpStatus.CONFLICT, "Resource was updated concurrently; refresh and retry.");
        pd.setTitle("Concurrent Modification Conflict");
        return pd;
    }
}`,
    },
    interviewQuestions: [
      {
        question: 'When do you use `@Valid` vs `@Validated` in Spring Boot?',
        expectedAnswer:
          '`@Valid` (Jakarta `jakarta.validation`) works on controller params and recursively triggers nested object/collection field validation. `@Validated` (Spring) enables method-level validation on `@Service`/`@Component` classes and supports Validation Groups (e.g., `OnCreate` vs `OnUpdate`).',
      },
    ],
    examTip:
      'Watch for missing nested `@Valid` in live coding and know exact HTTP status semantics (`400` vs `409` vs `422`) paired with `ProblemDetail`.',
  },
  {
    id: 'j-d2-l0b',
    domainId: 'j-d2',
    moduleStep: 19,
    stageLabel: 'Stage 6 · Spring Data JPA & Enterprise Persistence',
    prerequisites: ['j-d2-l1', 'j-d2-l4'],
    title: 'Spring Data JPA Foundations: Entity Lifecycle, Persistence Context & @Transactional',
    durationMinutes: 24,
    summary:
      'Understand Hibernate’s 4 entity lifecycle states, L1 Persistence Context & Dirty Checking, Spring `@Transactional` propagation/isolation/rollback rules, and DTO/Record projections.',
    keyTakeaways: [
      'Every JPA entity transitions across 4 lifecycle states inside `EntityManager`: **Transient** (new object, no DB identity) -> **Managed** (tracked in L1 Persistence Context; Hibernate auto-flushes mutations via **Dirty Checking** without calling `save()`!) -> **Detached** (after transaction closes) -> **Removed**.',
      '`@Transactional` Propagation modes: `REQUIRED` (default—joins caller tx or starts one), `REQUIRES_NEW` (suspends outer tx cleanly for independent audit logging—requires separate connection from HikariCP!), `MANDATORY`, `SUPPORTS`.',
      'Mark read-only query methods with `@Transactional(readOnly = true)`: skips Hibernate snapshot dirty-checking overhead and allows Spring/DB routing to read replicas.',
      'Prefer **Spring Data DTO / Record or Interface Projections** (`SELECT new com.acme.OrderSummary(o.id, o.total)`) on read-only endpoints instead of hydrating full JPA entities + lazy proxies.',
    ],
    deepDive: [
      'Because Hibernate maintains a 1st-Level Cache (Persistence Context) scoped to each transaction, loading `Order` twice in the same transaction returns the identical Java instance and executes only one `SELECT`. Furthermore, mutating `order.setStatus(PAID)` inside a `@Transactional` method triggers **automatic dirty checking** at commit flush—no explicit `orderRepository.save(order)` call is needed (calling `.save()` on an existing managed entity is redundant; calling `.save()` on a detached entity invokes `entityManager.merge()`, emitting an extra `SELECT`!).',
      'Watch out for connection pool deadlocks with `Propagation.REQUIRES_NEW`: pausing an outer transaction holding Connection #1 while opening an inner `REQUIRES_NEW` transaction needing Connection #2 can exhaust a small HikariCP pool if 10 threads wait for a 2nd connection simultaneously!',
      'Keep `@Transactional` STRICTLY around fast DB operations—never perform external HTTP calls (`Stripe`, `OpenAI`), email sending, or file uploads inside an open DB transaction.',
    ],
    pitfalls: [
      'Calling a `REQUIRES_NEW` method via `this.audit()` inside the same bean executes inside the caller’s transaction instead of opening a new one.',
      'Putting `@Transactional` on private methods (Spring proxy ignores it) or expecting Checked Exceptions (`IOException`) to auto-rollback without `rollbackFor = Exception.class`.',
      'Returning raw `@Entity` objects straight from `@RestController` exposes schema internals and causes infinite JSON recursion (`StackOverflowError` on bidirectional `@OneToMany` <-> `@ManyToOne`) or `LazyInitializationException`.',
    ],
    codeExample: {
      title: 'Dirty Checking, Read-Only Queries & Record DTO Projection',
      language: 'java',
      code: `public interface OrderRepository extends JpaRepository<OrderEntity, UUID> {
    // Constructor projection returns lightweight immutable Record directly!
    @Query("""
        SELECT new com.acme.dto.OrderSummary(o.id, o.status, o.totalAmount)
        FROM OrderEntity o
        WHERE o.tenantId = :tenantId
        ORDER BY o.createdAt DESC
        """)
    Page<OrderSummary> findSummariesByTenant(@Param("tenantId") UUID tenantId, Pageable page);
}

@Service
public class OrderCommandService {
    private final OrderRepository orders;
    private final AuditTrailService auditService; // separate bean so REQUIRES_NEW proxy fires!

    public OrderCommandService(OrderRepository orders, AuditTrailService auditService) {
        this.orders = orders;
        this.auditService = auditService;
    }

    @Transactional(rollbackFor = Exception.class)
    public void cancelOrder(UUID orderId, String reason) {
        OrderEntity order = orders.findById(orderId).orElseThrow();
        order.markCancelled(reason); // Managed entity: Hibernate dirty-checking flushes on commit!
        auditService.recordAttempt(orderId, "CANCEL_REQUESTED"); // REQUIRES_NEW survives rollback
    }
}`,
    },
    interviewQuestions: [
      {
        question: 'What is the difference between `repository.save()` on a brand-new entity vs `getReferenceById()` vs `findById()`?',
        expectedAnswer:
          '`save()` inspects `@Id` (`null` -> calls `persist()`, non-null -> calls `merge()` triggering an extra `SELECT`). `findById()` executes an immediate `SELECT`. `getReferenceById()` returns an uninitialized lazy proxy with only the ID set—ideal for setting a `@ManyToOne` foreign key without hitting the DB.',
      },
    ],
    examTip:
      'Know the 4 Entity Lifecycle states, why `@Transactional(readOnly = true)` skips dirty checks, and why `REQUIRES_NEW` needs a separate bean + extra HikariCP connection.',
  },
  {
    id: 'j-d2-l2',
    domainId: 'j-d2',
    moduleStep: 20,
    stageLabel: 'Stage 6 · Spring Data JPA & Enterprise Persistence',
    prerequisites: ['j-d2-l0b'],
    title: 'Spring Data JPA Performance: N+1 Queries, FetchType, EntityGraph & Locking',
    durationMinutes: 22,
    summary:
      'Eliminate N+1 SQL round-trips safely, avoid `Pageable` + `JOIN FETCH` OOM disasters, prevent bidirectional relation bugs, and protect concurrent updates with `@Version` vs `PESSIMISTIC_WRITE`.',
    keyTakeaways: [
      'Default `@ManyToOne` and `@OneToOne` associations in JPA are `FetchType.EAGER`—override EVERY single one to `FetchType.LAZY` so Hibernate never pulls hidden ancestor graphs.',
      'Fixing N+1 naively by combining Spring Data `Pageable` with `JOIN FETCH` over a `@OneToMany` collection forces Hibernate to drop SQL `LIMIT/OFFSET` and paginate millions of rows in JVM heap (`HHH90003004`)!',
      'Solve paginated parent+children cleanly using a two-step query (fetch Page of parent IDs first -> fetch Parents with `JOIN FETCH WHERE o.id IN :ids`) or `@BatchSize(size = 50)`.',
      'Use Optimistic Locking (`@Version`) for high-read/low-contention updates, and Pessimistic Locking (`@Lock(PESSIMISTIC_WRITE)` -> `SELECT ... FOR UPDATE`) for hot financial/inventory contention.',
    ],
    deepDive: [
      'Set `spring.jpa.open-in-view=false` in every production service! Open-Session-In-View (enabled by default in Spring Boot with only a startup WARN!) keeps a valuable HikariCP database connection checked out during slow JSON view serialization—AND hides N+1 lazy loads occurring inside Jackson getters. Turning it `false` forces clean service-layer DTO mapping.',
      'Always manage bidirectional `@OneToMany` / `@ManyToOne` associations with helper methods (`addItem(OrderItem item)` updating both parent collection and `item.setOrder(this)`), prefer `Set` or `@OrderColumn` when fetching multiple child bags (`MultipleBagFetchException`), and avoid `CascadeType.REMOVE` on `@ManyToMany` relations.',
    ],
    pitfalls: [
      'Adding `@OneToMany(fetch = FetchType.EAGER)` turns every simple query into massive Cartesian joins.',
      'Using `JOIN FETCH` + `Pageable` together on a `@OneToMany` prints `HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory!` and crashes pods under prod data.',
      'Not validating `ObjectOptimisticLockingFailureException` handling (return `409 Conflict` or idempotent retry!).',
    ],
    codeExample: {
      title: 'Optimistic Locking + Safe Two-Step Paginated EntityGraph',
      language: 'java',
      code: `@Entity
public class InventoryItem {
    @Id private UUID id;
    @Version private Long version; // Hibernate appends: WHERE id = ? AND version = ?
    private int availableQty;
}

// Repository avoiding HHH90003004 in-memory pagination trap:
public interface OrderRepo extends JpaRepository<Order, UUID> {
    @Query("SELECT o.id FROM Order o WHERE o.status = :status")
    Page<UUID> findIdsByStatus(@Param("status") OrderStatus status, Pageable pageable);

    @EntityGraph(attributePaths = {"items"})
    @Query("SELECT DISTINCT o FROM Order o WHERE o.id IN :ids")
    List<Order> findWithItemsByIdIn(@Param("ids") List<UUID> ids);
}`,
    },
    interviewQuestions: [
      {
        question: 'Why does `spring.jpa.open-in-view=true` (Boot’s default!) hurt high-concurrency microservices?',
        expectedAnswer:
          'OSIV binds the Hibernate Session + Hikari JDBC Connection for the *entire* HTTP controller lifecycle until response serialization completes, starving the DB connection pool during slow client downloads and masking accidental N+1 lazy queries during Jackson JSON serialization.',
      },
    ],
    examTip:
      'Quote `HHH90003004` (`JOIN FETCH` + `Pageable`), `open-in-view=false`, `FetchType.LAZY` on `@ManyToOne`, and `@Version` optimistic locking.',
  },
  {
    id: 'j-d2-l5',
    domainId: 'j-d2',
    moduleStep: 21,
    stageLabel: 'Stage 6 · Spring Data JPA & Enterprise Persistence',
    prerequisites: ['j-d2-l2', 'j-d1-l5'],
    title: 'HikariCP Connection Pool Math, Spring WebMvc vs WebFlux',
    durationMinutes: 16,
    summary:
      'Size HikariCP pools using PostgreSQL core math instead of cargo-culting 200 connections, detect leaked connections, and choose WebMvc + Virtual Threads vs Reactive WebFlux pragmatically.',
    keyTakeaways: [
      'PostgreSQL/Oracle slow down dramatically with hundreds of concurrent active queries due to CPU context switching & lock contention; Hikari formula ≈ `(core_count * 2) + effective_spindle_count` (typically **10–25 connections per pod**).',
      'Always verify `(max_pool_size * max_k8s_replicas) + admin_margin <= db_max_connections`.',
      'Enable `spring.datasource.hikari.leak-detection-threshold: 5000` in staging to flag held/unclosed JDBC connections or long external calls inside `@Transactional`.',
      'Avoid mixing blocking JDBC/JPA drivers inside WebFlux Netty event-loop threads (blocks the tiny `N=CPU` event loop!).',
    ],
    deepDive: [
      'At 5 YOE, interviewers test pragmatic technology choices over resume-driven development: choose **Spring WebFlux** strictly for end-to-end non-blocking reactive pipelines (API Gateways, high-fanout SSE/WebSocket hubs using R2DBC/WebClient); choose **Spring WebMvc + JPA (+ Java 21 Virtual Threads)** for 90% of enterprise CRUD/transactional systems where team debugging velocity, JDBC maturity, and stack trace clarity matter.',
    ],
    pitfalls: [
      'Setting `maximum-pool-size: 200` on 10 pods (`2,000` connections!) saturates PostgreSQL and causes worse tail latency than `pool-size: 15`.',
      'Calling `.block()` or JPA `repository.findById()` inside a WebFlux `Mono`/`Flux` handler freezes Netty event loops.',
    ],
    codeExample: {
      title: 'Production HikariCP + Virtual-Thread-Safe Tomcat Tuning',
      language: 'yaml',
      code: `spring:
  threads:
    virtual:
      enabled: true
  jpa:
    open-in-view: false
    properties:
      hibernate.jdbc.batch_size: 50
      hibernate.order_inserts: true
  datasource:
    hikari:
      maximum-pool-size: 20
      minimum-idle: 10
      connection-timeout: 3000      # fail fast in 3s rather than queuing forever
      max-lifetime: 1740000         # 29 min (< DB/firewall 30m idle timeout)
      leak-detection-threshold: 5000`,
    },
    interviewQuestions: [
      {
        question: 'Why must HikariCP `max-lifetime` be shorter than the database or NAT gateway idle connection timeout?',
        expectedAnswer:
          'So Hikari proactively retires stale idle connections BEFORE the DB/firewall silently kills the TCP socket—preventing random `Connection reset` / broken-pipe errors on production requests.',
      },
    ],
    examTip:
      'State the Hikari sizing formula `(cores * 2) + 1`, verify `(pool * maxPods) < dbMaxConns`, and set `max-lifetime` 30–60s shorter than infrastructure idle timeouts.',
  },
  {
    id: 'j-d2-l3',
    domainId: 'j-d2',
    moduleStep: 22,
    stageLabel: 'Stage 7 · Spring Security 6 & Authentication',
    prerequisites: ['j-d2-l0a', 'j-d2-l4'],
    title: 'Spring Security 6 Architecture: FilterChain, Auth Manager, JWT, OAuth2 & RBAC',
    durationMinutes: 25,
    summary:
      'Trace Spring Security end-to-end: `DelegatingFilterProxy` -> `FilterChainProxy` -> `SecurityFilterChain`, `AuthenticationManager`, Stateless JWT filters, OAuth2 Resource Server, CORS/CSRF, and BOLA/IDOR defense.',
    keyTakeaways: [
      'Servlet requests enter `DelegatingFilterProxy` -> `FilterChainProxy` -> matching `SecurityFilterChain`; `WebSecurityConfigurerAdapter` is gone in Security 6—configure via `@Bean SecurityFilterChain` lambda DSL.',
      'Core Auth flow: Login hits `AuthenticationManager` (`ProviderManager`) -> `DaoAuthenticationProvider` -> `UserDetailsService` + `BCryptPasswordEncoder` (adaptive work factor).',
      'Stateless Bearer JWT APIs disable HTTP sessions (`SessionCreationPolicy.STATELESS`) and CSRF, validate signatures/exp/`iss`/`aud` in a `OncePerRequestFilter` (or Spring `oauth2ResourceServer().jwt()`), and populate `SecurityContextHolder`.',
      'Never rely solely on URL `hasRole()` checks—enforce `@EnableMethodSecurity` (`@PreAuthorize`) AND verify `tenantId`/`ownerId` predicates in queries to prevent BOLA/IDOR (#1 OWASP API flaw).',
    ],
    deepDive: [
      'Understand the crucial ordering between **CORS and Spring Security**: browser preflight `OPTIONS` requests arrive with NO `Authorization` header. If Spring Security intercepts `OPTIONS` before `CorsFilter` runs, browsers receive `401/403` and block every API call from React! Calling `.cors(Customizer.withDefaults())` inside `HttpSecurity` wires `CorsFilter` ahead of authentication filters cleanly.',
      'Know when CSRF stays ON vs OFF: CSRF exploits **ambient browser cookies** (`Session` / BFF cookie). If React uses pure `Authorization: Bearer <token>` in memory, browsers don’t auto-attach headers cross-origin, so disabling CSRF is safe. However, in an enterprise **HttpOnly Cookie BFF**, cookies ARE auto-sent—you MUST enable `CookieCsrfTokenRepository.withHttpOnlyFalse()` + `SameSite=Lax/Strict`.',
      'Distinguish `AuthenticationEntryPoint` (`401 Unauthorized` when missing/invalid/expired credentials) from `AccessDeniedHandler` (`403 Forbidden` when authenticated user lacks role/scope/ownership).',
    ],
    pitfalls: [
      'Registering a custom `OncePerRequestFilter` with `@Component` AND ALSO `.addFilterBefore(filter, ...)` runs the filter TWICE (once on Tomcat’s outer chain, once inside Security)! Either omit `@Component` or register a `FilterRegistrationBean` with `enabled = false`.',
      'Storing roles inside JWT without checking token revocation/password-change timestamp or short 5–15 min access TTL + HttpOnly refresh rotation.',
    ],
    codeExample: {
      title: 'Spring Security 6 Stateless OAuth2/JWT + Method Security + CORS',
      language: 'java',
      code: `@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain apiChain(HttpSecurity http) throws Exception {
        return http
            .cors(Customizer.withDefaults()) // runs CorsFilter BEFORE auth filters!
            .csrf(csrf -> csrf.disable())     // safe ONLY for non-cookie Bearer JWT APIs
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health/**", "/api/v1/auth/**").permitAll()
                .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt.jwtAuthenticationConverter(customRolesConverter()))
            )
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(new BearerTokenAuthenticationEntryPoint()) // 401
                .accessDeniedHandler(new BearerTokenAccessDeniedHandler())           // 403
            )
            .build();
    }
}`,
    },
    interviewQuestions: [
      {
        question: 'Why does annotating a custom Spring Security `OncePerRequestFilter` with `@Component` cause it to run twice per request?',
        expectedAnswer:
          'Spring Boot auto-registers any servlet `Filter` bean onto the root Tomcat filter chain AND `.addFilterBefore()` ALSO mounts it inside `FilterChainProxy`. Keep `@Component` off security-only filters or disable auto-registration via `FilterRegistrationBean.setEnabled(false)`.',
      },
      {
        question: 'How does Spring Security prevent BOLA/IDOR even when a user holds a valid `ROLE_USER` JWT?',
        expectedAnswer:
          'Bind resource access to the authenticated principal: `@PreAuthorize("@orderGuard.isOwner(#orderId, authentication.name)")` AND include `WHERE o.id = :id AND o.tenantId = :tenantId` from the verified JWT claim (never trusting client-supplied `userId`/`tenantId` body params).',
      },
    ],
    examTip:
      'Walk interviewers cleanly through `DelegatingFilterProxy -> FilterChainProxy -> SecurityFilterChain`, `OncePerRequestFilter` double-registration trap, and `401` vs `403`.',
  },
  {
    id: 'j-d2-l6',
    domainId: 'j-d2',
    moduleStep: 23,
    stageLabel: 'Stage 8 · Spring AI: Enterprise LLM & Agentic Java',
    prerequisites: ['j-d2-l0a', 'j-d1-l1'],
    title: 'Spring AI Core: ChatClient, Prompt Templates, Model Portability & Structured Outputs',
    durationMinutes: 22,
    summary:
      'Build vendor-portable Generative AI features directly in Spring Boot using Spring AI: `ChatClient` fluent API, `PromptTemplate`, Java `record` Structured Outputs (`BeanOutputConverter`), and streaming SSE responses.',
    keyTakeaways: [
      'Spring AI provides clean portability across **OpenAI, Anthropic Claude, Google Vertex AI Gemini, Azure OpenAI, AWS Bedrock, and local Ollama** via consistent `ChatModel` / `ChatClient` abstractions—swap models via `pom.xml` starter + `application.yml` without rewriting Java business logic.',
      '`ChatClient` (built from `ChatClient.Builder`) mirrors Spring Boot `RestClient` ergonomics: configure `defaultSystem(...)` instructions once and chain `.prompt().user(...).call()`.',
      'Use **`.entity(MyRecord.class)`** (backed automatically by `BeanOutputConverter` + JSON Schema generation) to extract strongly-typed Java 21 `record` DTOs safely from LLM responses instead of brittle regex parsing.',
      'Stream token-by-token responses to React portals via `.stream().content()` returning `Flux<String>` over Server-Sent Events (`text/event-stream`) so Time-to-First-Token feels instant.',
    ],
    deepDive: [
      'Enterprise teams migrating from ad-hoc Python scripts to Java microservices love **Spring AI (`spring-ai-bom` / 1.0+)** because it embeds LLM orchestration natively inside Spring Boot DI, Micrometer observability, Spring Security, and JPA transactions. Instead of tightly coupling services to proprietary HTTP JSON payloads, configure `ChatClient` with `defaultOptions` (model ID, conservative `temperature: 0.2` for deterministic enterprise extraction, `maxTokens`) and keep prompts parameterized via `PromptTemplate` / `.user(u -> u.text("Summarize {topic}").param("topic", topic))` rather than naive string concatenation.',
      'Structured Output Reliability: when returning JSON from an LLM, `.entity(RiskAssessment.class)` injects a strict JSON Schema into the system/format instructions and deserializes the reply directly via Jackson into your immutable Java `record`. Pair this with `@Valid` / deterministic Java post-validation before persisting AI output into PostgreSQL.',
    ],
    pitfalls: [
      'Concatenating untrusted user input directly into the `system()` prompt allows trivial **Prompt Injection**—always isolate instructions in `.system(...)` and untrusted text inside `.user(...)` parameters.',
      'Blocking a slow 8-second `.call().content()` inside synchronous React flows without loading feedback or SSE `.stream()` triggers HTTP gateway timeouts (`504`).',
      'Ignoring token budgets (`maxTokens`) and high `temperature` (0.9+) on structured extraction causes malformed truncated JSON or hallucinated enum fields.',
    ],
    codeExample: {
      title: 'Vendor-Portable Spring AI ChatClient + Typed Record Structured Output & SSE Stream',
      language: 'java',
      code: `public record IncidentTriage(
    String severity,          // CRITICAL | HIGH | MEDIUM
    String probableRootCause,
    List<String> recommendedSteps
) {}

@Service
public class AiTriageService {
    private final ChatClient chatClient;

    public AiTriageService(ChatClient.Builder builder) {
        this.chatClient = builder
            .defaultSystem("""
                You are an enterprise SRE assistant. Analyze incident logs strictly based
                on provided telemetry. Output concise, actionable remediation steps.
                """)
            .build();
    }

    // 1. Strongly-typed Java Record extraction via BeanOutputConverter
    public IncidentTriage classifyIncident(String stackTrace) {
        return chatClient.prompt()
            .user(u -> u.text("Classify this exception log:\\n{trace}")
                        .param("trace", stackTrace))
            .call()
            .entity(IncidentTriage.class);
    }

    // 2. Non-blocking SSE token stream straight to React EventSource / fetch reader
    public Flux<String> streamExplanation(String question) {
        return chatClient.prompt()
            .user(question)
            .stream()
            .content();
    }
}`,
    },
    interviewQuestions: [
      {
        question: 'How does Spring AI’s `.entity(MyRecord.class)` ensure reliable JSON parsing from an LLM?',
        expectedAnswer:
          'Under the hood, `BeanOutputConverter` generates a JSON Schema from `MyRecord.class` (using Jackson), appends format instructions (or uses native model Structured Output / JSON mode where supported), and parses the returned JSON straight into the immutable Java record.',
      },
      {
        question: 'How does Spring AI prevent vendor lock-in when moving from OpenAI in dev to Ollama locally or Azure/Anthropic in enterprise prod?',
        expectedAnswer:
          'Business code talks solely to Spring AI’s unified `ChatClient` / `EmbeddingModel` / `VectorStore` interfaces. Switching providers requires swapping only the Spring AI starter dependency and `spring.ai.*` configuration properties.',
      },
    ],
    examTip:
      'Highlight vendor portability (`ChatClient` + `spring.ai.*`), typed `.entity(Record.class)` extraction, and `Flux<String>` SSE streaming to React.',
  },
  {
    id: 'j-d2-l7',
    domainId: 'j-d2',
    moduleStep: 24,
    stageLabel: 'Stage 8 · Spring AI: Enterprise LLM & Agentic Java',
    prerequisites: ['j-d2-l6', 'j-d2-l3'],
    title: 'Spring AI Production: RAG Vector Stores, @Tool Calling, ChatMemory & Guardrails',
    durationMinutes: 25,
    summary:
      'Engineer production-grade Spring AI systems: pgvector/Redis RAG pipelines (`QuestionAnswerAdvisor`), multi-tenant metadata filters, `@Tool` function calling, `MessageChatMemoryAdvisor`, and GenAI observability/evaluation.',
    keyTakeaways: [
      'Build Ingestion ETL pipelines with `DocumentReader` (PDF/Markdown/Tika) -> `TokenTextSplitter` -> `EmbeddingModel` -> `VectorStore` (`PgVectorStore`, Redis, Pinecone, Qdrant).',
      'Always pass **per-tenant `filterExpression` metadata filters** (`tenantId == \'acme\'`) into `QuestionAnswerAdvisor` / `SearchRequest` so User A’s RAG search can NEVER leak User B’s confidential PDFs!',
      'Expose deterministic backend actions to the LLM cleanly using **`@Tool`** + **`@ToolParam`** methods on Spring `@Service` beans—and validate authorization inside the Java tool method before executing mutations.',
      'Persist multi-turn conversations with `MessageChatMemoryAdvisor` (`JdbcChatMemory` / Cassandra / Redis) keyed by `conversationId`, apply `SafeGuardAdvisor` for policy guardrails, and track token/latency via Micrometer GenAI metrics + `RelevancyEvaluator`.',
    ],
    deepDive: [
      'Deloitte enterprise AI projects rarely stop at a raw chatbot—clients demand **Grounded RAG + Safe Tool Calling**. With Spring AI Advisors (an AOP-like interceptor pipeline around `ChatClient` calls!), you compose cross-cutting AI concerns declaratively: `SafeGuardAdvisor` (ordered first to block forbidden terms), `MessageChatMemoryAdvisor` (loads/saves last K messages per `CONVERSATION_ID`), `QuestionAnswerAdvisor` (retrieves top-K semantically similar chunks from `PgVectorStore` scoped by `FILTER_EXPRESSION`), and `SimpleLoggerAdvisor`.',
      'Tool Calling (`@Tool`) is where Spring AI shines for Java backend engineers: annotate a Spring service method (`@Tool(description = "Look up live order status by order ID")`)—Spring AI sends its JSON schema to the LLM, parses the model’s `tool_call` request, executes your strongly-typed Java method safely with Spring Data JPA / security context checks, and feeds the real database result back to the model to synthesize a grounded final answer!',
      'Never trust an AI agent blindly in prod: keep sensitive state-changing tools read-only or human-approved, redact PII before sending prompts to external cloud APIs, monitor `gen_ai.client.token.usage` counters in Prometheus/Grafana to cap runaway spend, and test prompt regressions in CI using Spring AI’s `RelevancyEvaluator` & `FactCheckingEvaluator`.',
    ],
    pitfalls: [
      'Deploying shared multi-tenant `VectorStore` RAG WITHOUT mandatory `SearchRequest` `filterExpression` tenant isolation causes catastrophic cross-client data leaks!',
      'Stuffing 200 raw un-chunked pages or unbounded full conversation history into every prompt triggers context-window overflow and huge token bills—chunk cleanly (`500–800` tokens with overlap) and window `ChatMemory`.',
      'Allowing an `@Tool` method (`deleteInvoice(id)`) to rely on prompt instructions ("only delete your own") instead of checking Spring Security principal ownership in Java code!',
    ],
    codeExample: {
      title: 'Tenant-Isolated RAG + Stateful Memory + Authorized @Tool Service',
      language: 'java',
      code: `@Component
public class OrderLookupTools {
    private final OrderRepository orders;
    public OrderLookupTools(OrderRepository orders) { this.orders = orders; }

    @Tool(description = "Get current shipping status and ETA for an order ID")
    public String getOrderStatus(
            @ToolParam(description = "UUID of the order") UUID orderId,
            ToolContext ctx) {
        String tenantId = (String) ctx.getContext().get("tenantId");
        // Enforce tenant ownership deterministically in Java, NEVER trust prompt alone!
        return orders.findByIdAndTenantId(orderId, tenantId)
            .map(o -> o.getStatus() + " (ETA: " + o.getEstimatedDelivery() + ")")
            .orElse("Order not found for tenant");
    }
}

@Service
public class EnterpriseCopilotService {
    private final ChatClient chatClient;

    public EnterpriseCopilotService(ChatClient.Builder builder,
                                    VectorStore vectorStore,
                                    ChatMemory chatMemory,
                                    OrderLookupTools orderTools) {
        this.chatClient = builder
            .defaultAdvisors(
                new SafeGuardAdvisor(List.of("DROP TABLE", "SSN_DUMP")),
                MessageChatMemoryAdvisor.builder(chatMemory).build(),
                QuestionAnswerAdvisor.builder(vectorStore).build()
            )
            .defaultTools(orderTools)
            .build();
    }

    public String ask(String tenantId, String conversationId, String question) {
        return chatClient.prompt()
            .user(question)
            .advisors(a -> a
                .param(ChatMemory.CONVERSATION_ID, conversationId)
                .param(QuestionAnswerAdvisor.FILTER_EXPRESSION, "tenantId == '" + tenantId + "'"))
            .toolContext(Map.of("tenantId", tenantId))
            .call()
            .content();
    }
}`,
    },
    interviewQuestions: [
      {
        question: 'How do Spring AI Advisors (`QuestionAnswerAdvisor`, `MessageChatMemoryAdvisor`) mirror Servlet Filters or Spring AOP?',
        expectedAnswer:
          'Advisors wrap every `ChatClient` call in an ordered chain (`Ordered`) that intercepts the prompt before sending to the LLM (injecting retrieved RAG chunks or chat history) and intercepts the response afterwards (persisting assistant messages or enforcing output checks).',
      },
      {
        question: 'How do you guarantee a multi-tenant Spring AI RAG assistant never leaks Client A’s policy PDF to Client B?',
        expectedAnswer:
          'Stamp every `Document` with `tenantId` metadata during ETL ingestion into `PgVectorStore`, and derive `QuestionAnswerAdvisor.FILTER_EXPRESSION` strictly from the verified JWT/SecurityContext principal (`tenantId == ...`)—never from user prompt input.',
      },
    ],
    examTip:
      'In Spring AI interviews, hit the 4 production pillars: (1) ETL + `VectorStore` tenant `FILTER_EXPRESSION`, (2) `@Tool` calling with Java ownership checks, (3) `MessageChatMemoryAdvisor` + `SafeGuardAdvisor`, and (4) Micrometer `gen_ai` token observability + `RelevancyEvaluator`.',
  },
];
