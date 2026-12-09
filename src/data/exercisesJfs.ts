import type { BuildExercise } from '../types/certification';

export const JFS_EXERCISES: BuildExercise[] = [
  {
    id: 'ex-jfs-1',
    trackId: 'JFS-CORE',
    domainCode: 'D2',
    title: 'Lab 1: Fix Spring Data JPA N+1, Self-Invocation & Optimistic Locking',
    difficulty: 'Applied',
    estimatedMinutes: 12,
    brief:
      'The OrderService below suffers from three classic 5-YOE Spring traps: (1) Pageable + JOIN FETCH loading all rows in memory, (2) `this.writeAudit()` silently bypassing `@Transactional(REQUIRES_NEW)` due to proxy self-invocation, and (3) lost inventory updates under concurrent requests. Refactor the repository & service cleanly.',
    constraints: [
      'Split pagination (ID fetch or @BatchSize) from @EntityGraph item loading—never combine Pageable with JOIN FETCH over @OneToMany',
      'Delegate audit logging to a separate Spring bean (`AuditService`) instead of `this.writeAudit()`',
      'Protect concurrent order state transitions using JPA `@Version` optimistic locking',
      'Keep `open-in-view=false` compatibility by loading required associations before leaving service tx',
    ],
    language: 'java',
    starterCode: `@Service
public class OrderService {
  private final OrderRepository orderRepo;

  public OrderService(OrderRepository orderRepo) {
    this.orderRepo = orderRepo;
  }

  @Transactional
  public Page<OrderDto> listPending(Pageable pageable) {
    // BUG 1: JOIN FETCH + Pageable forces Hibernate HHH90003004 in-memory pagination!
    return orderRepo.findPendingWithItemsJoinFetch(pageable).map(OrderDto::from);
  }

  @Transactional
  public void confirmOrder(UUID orderId) {
    Order order = orderRepo.findById(orderId).orElseThrow();
    order.markConfirmed();
    // BUG 2: Self-invocation bypasses Spring AOP proxy! REQUIRES_NEW never starts!
    this.writeAudit(orderId, "CONFIRMED");
  }

  @Transactional(propagation = Propagation.REQUIRES_NEW)
  public void writeAudit(UUID orderId, String event) {
    // audit log save...
  }
}`,
    checks: [
      {
        id: 'chk-j1-audit-bean',
        label: 'Inject separate AuditService bean instead of self-invocation (`this.`)',
        hint: 'Inject `AuditService` via constructor and call `auditService.writeAudit(...)`.',
        requiredPatterns: ['AuditService', 'auditService.writeAudit'],
        forbiddenPatterns: ['this.writeAudit'],
      },
      {
        id: 'chk-j1-batch-paging',
        label: 'Replace JOIN FETCH pagination with 2-step ID fetch / EntityGraph or @BatchSize',
        hint: 'Fetch page of IDs first (`findPendingIds(pageable)`), then load with `@EntityGraph` / `IN :ids`.',
        requiredPatterns: ['findPendingIds', 'EntityGraph'],
        forbiddenPatterns: ['findPendingWithItemsJoinFetch'],
      },
      {
        id: 'chk-j1-version',
        label: 'Annotate Order entity with @Version for optimistic locking',
        hint: 'Include `@Version` on the entity version field.',
        requiredPatterns: ['@Version'],
      },
    ],
    referenceSolution: `@Entity
class Order {
  @Id UUID id;
  @Version Long version;
  @OneToMany(mappedBy = "order")
  @BatchSize(size = 50)
  List<OrderItem> items;
}

public interface OrderRepository extends JpaRepository<Order, UUID> {
  @Query("SELECT o.id FROM Order o WHERE o.status = 'PENDING'")
  Page<UUID> findPendingIds(Pageable pageable);

  @EntityGraph(attributePaths = {"items"})
  List<Order> findByIdIn(List<UUID> ids);
}

@Service
public class OrderService {
  private final OrderRepository orderRepo;
  private final AuditService auditService;

  public OrderService(OrderRepository orderRepo, AuditService auditService) {
    this.orderRepo = orderRepo;
    this.auditService = auditService;
  }

  @Transactional(readOnly = true)
  public Page<OrderDto> listPending(Pageable pageable) {
    Page<UUID> idPage = orderRepo.findPendingIds(pageable);
    Map<UUID, Order> loaded = orderRepo.findByIdIn(idPage.getContent()).stream()
        .collect(Collectors.toMap(Order::getId, Function.identity()));
    return idPage.map(id -> OrderDto.from(loaded.get(id)));
  }

  @Transactional
  public void confirmOrder(UUID orderId) {
    Order order = orderRepo.findById(orderId).orElseThrow();
    order.markConfirmed();
    auditService.writeAudit(orderId, "CONFIRMED");
  }
}`,
    architecturalNotes:
      'Deloitte interviewers test this exact combo because Hibernate warns rather than failing fast in dev, causing production OOMs on large datasets.',
  },
  {
    id: 'ex-jfs-2',
    trackId: 'JFS-CORE',
    domainCode: 'D1',
    title: 'Lab 2: Resilient Java 21 CompletableFuture Parallel Aggregator',
    difficulty: 'Applied',
    estimatedMinutes: 10,
    brief:
      'An account-summary BFF endpoint fetches Profile, Account Balances, and Personalized Offers sequentially—taking 950ms p95. Refactor using Java `CompletableFuture` on a dedicated `Executor`, enforcing a hard per-call timeout (`completeOnTimeout`) so flaky Offers never fail the core balance response.',
    constraints: [
      'Execute Profile, Balance, and Offers concurrently on an explicit bounded `Executor` (never ForkJoinPool.commonPool())',
      'Bound Offers with `.completeOnTimeout(...)` and `.exceptionally(...)` graceful fallback',
      'Bound core Profile/Balances with `.orTimeout(...)` before `.join()`',
    ],
    language: 'java',
    starterCode: `public AccountSummary loadSummary(String customerId) {
  // BUG: Sequential blocking calls (~950ms) and no Offers degradation
  CustomerProfile profile = profileClient.fetch(customerId);
  List<Balance> balances = balanceClient.fetch(customerId);
  List<Offer> offers = offerClient.fetch(customerId);
  return new AccountSummary(profile, balances, offers);
}`,
    checks: [
      {
        id: 'chk-j2-executor',
        label: 'Supply explicit bounded Executor to CompletableFuture.supplyAsync',
        hint: 'Pass `ioExecutor` as the 2nd argument to `CompletableFuture.supplyAsync(..., ioExecutor)`.',
        requiredPatterns: ['supplyAsync', 'Executor'],
      },
      {
        id: 'chk-j2-timeout',
        label: 'Apply completeOnTimeout + exceptionally fallback for non-critical Offers',
        hint: 'Chain `.completeOnTimeout(List.of(), 300, TimeUnit.MILLISECONDS)` and `.exceptionally(...)`.',
        requiredPatterns: ['completeOnTimeout', 'exceptionally'],
      },
      {
        id: 'chk-j2-allof',
        label: 'Coordinate completion cleanly with orTimeout + allOf / join',
        hint: 'Use `orTimeout` on critical calls and `CompletableFuture.allOf(...)`.',
        requiredPatterns: ['orTimeout', 'allOf'],
      },
    ],
    referenceSolution: `public AccountSummary loadSummary(String customerId, Executor ioExecutor) {
  var profileFut = CompletableFuture.supplyAsync(() -> profileClient.fetch(customerId), ioExecutor)
      .orTimeout(500, TimeUnit.MILLISECONDS);
  var balanceFut = CompletableFuture.supplyAsync(() -> balanceClient.fetch(customerId), ioExecutor)
      .orTimeout(500, TimeUnit.MILLISECONDS);
  var offersFut = CompletableFuture.supplyAsync(() -> offerClient.fetch(customerId), ioExecutor)
      .completeOnTimeout(List.of(), 300, TimeUnit.MILLISECONDS)
      .exceptionally(ex -> List.of());

  CompletableFuture.allOf(profileFut, balanceFut, offersFut).join();
  return new AccountSummary(profileFut.join(), balanceFut.join(), offersFut.join());
}`,
    architecturalNotes:
      'In Java 21 with Virtual Threads enabled, `Executors.newVirtualThreadPerTaskExecutor()` wrapped with an optional downstream Semaphore is a clean drop-in `ioExecutor`.',
  },
  {
    id: 'ex-jfs-3',
    trackId: 'JFS-CORE',
    domainCode: 'D3',
    title: 'Lab 3: Atomic Transactional Outbox + Idempotent Kafka Consumer',
    difficulty: 'Architectural',
    estimatedMinutes: 14,
    brief:
      'The payment handler below publishes directly to Kafka inside `@Transactional`—creating phantom events if DB commit rolls back, or lost events if Kafka blips after commit. Fix the producer using Transactional Outbox (`outboxRepository.save`) and harden the consumer using a `processed_events` deduplication guard.',
    constraints: [
      'Remove direct `kafkaTemplate.send(...)` from the write transaction',
      'Persist `OutboxEvent` inside the exact same `@Transactional` boundary as `Payment`',
      'Use `processedEventRepository` (unique `eventId`) inside the consumer for idempotent at-least-once handling',
    ],
    language: 'java',
    starterCode: `@Transactional
public void capturePayment(CaptureCmd cmd) {
  Payment payment = paymentRepo.save(Payment.captured(cmd));
  // BUG 1: Dual-write race! If DB rollback happens after send(), Kafka leaks ghost event.
  kafkaTemplate.send("payment-captured", payment.getId().toString(), new PaymentEvent(payment));
}

@KafkaListener(topics = "payment-captured")
public void onPaymentCaptured(PaymentEvent evt) {
  // BUG 2: No deduplication check! Redelivery double-credits loyalty points.
  loyaltyService.creditPoints(evt.customerId(), evt.amount());
}`,
    checks: [
      {
        id: 'chk-j3-outbox',
        label: 'Save OutboxEvent in the same transaction instead of direct kafkaTemplate.send',
        hint: 'Replace `kafkaTemplate.send` inside `capturePayment` with `outboxRepository.save(OutboxEvent.of(...))`.',
        requiredPatterns: ['outboxRepository.save', 'OutboxEvent'],
        forbiddenPatterns: ['kafkaTemplate.send'],
      },
      {
        id: 'chk-j3-idempotent',
        label: 'Guard Kafka listener with processedEventRepository deduplication check',
        hint: 'Check `if (processedEventRepository.existsById(evt.eventId())) return;` or insert unique key first.',
        requiredPatterns: ['processedEventRepository', 'eventId'],
      },
    ],
    referenceSolution: `@Transactional
public void capturePayment(CaptureCmd cmd) {
  Payment payment = paymentRepo.save(Payment.captured(cmd));
  outboxRepository.save(OutboxEvent.of("payment-captured", payment.getId().toString(), payment));
}

@KafkaListener(topics = "payment-captured", groupId = "loyalty-workers")
@Transactional
public void onPaymentCaptured(PaymentEvent evt) {
  if (processedEventRepository.existsById(evt.eventId())) {
    return;
  }
  processedEventRepository.save(new ProcessedEvent(evt.eventId(), Instant.now()));
  loyaltyService.creditPoints(evt.customerId(), evt.amount());
}`,
    architecturalNotes:
      'For high-throughput tables, prefer `INSERT ... ON CONFLICT DO NOTHING` (returning affected rows = 0) over `existsById` to eliminate concurrent check-then-insert races.',
  },
  {
    id: 'ex-jfs-4',
    trackId: 'JFS-CORE',
    domainCode: 'D4',
    title: 'Lab 4: Fix React Search Race Conditions, Stale State & Key Bugs',
    difficulty: 'Applied',
    estimatedMinutes: 10,
    brief:
      'This React 18/19 employee directory search widget suffers from three bugs regularly tested in Deloitte frontend interviews: (1) slow early fetches overwriting newer search results, (2) redundant `useEffect` derived state syncing filtered count, and (3) `key={idx}` breaking row selection on filter changes.',
    constraints: [
      'Abort superseded requests cleanly using `AbortController` in `useEffect` cleanup',
      'Ignore `AbortError` in catch blocks without setting error banner',
      'Derive `filteredCount` directly during render (remove extra `useEffect` state)',
      'Use stable domain ID `key={emp.id}` instead of array index',
    ],
    language: 'tsx',
    starterCode: `export function EmployeeSearch() {
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<Employee[]>([]);
  const [count, setCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // BUG 1: Slow earlier request overwrites newer keystroke results!
    fetch('/api/employees?q=' + encodeURIComponent(query))
      .then((r) => r.json())
      .then((data) => setRows(data))
      .catch((e) => setError(e.message));
  }, [query]);

  // BUG 2: Redundant derived state Effect causing double render!
  useEffect(() => {
    setCount(rows.length);
  }, [rows]);

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <span>{count}</span>
      {error && <p>{error}</p>}
      {/* BUG 3: Index key corrupts row input/selection state! */}
      <ul>{rows.map((emp, idx) => <EmployeeRow key={idx} emp={emp} />)}</ul>
    </div>
  );
}`,
    checks: [
      {
        id: 'chk-j4-abort',
        label: 'Wire AbortController signal and abort() in useEffect cleanup',
        hint: 'Create `const controller = new AbortController()`, pass `{ signal: controller.signal }`, return `() => controller.abort()`.',
        requiredPatterns: ['AbortController', 'controller.signal', 'controller.abort'],
      },
      {
        id: 'chk-j4-aborterror',
        label: 'Ignore AbortError so cancelled typing fetches never flash an error banner',
        hint: 'Check `if (err.name !== "AbortError")` before calling `setError`.',
        requiredPatterns: ['AbortError'],
      },
      {
        id: 'chk-j4-key-derived',
        label: 'Remove redundant derived count state and fix stable emp.id key',
        hint: 'Use `const count = rows.length` directly and `key={emp.id}`.',
        requiredPatterns: ['key={emp.id}'],
        forbiddenPatterns: ['key={idx}', 'setCount(rows.length)'],
      },
    ],
    referenceSolution: `export function EmployeeSearch() {
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<Employee[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/employees?q=' + encodeURIComponent(query), { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error('Request failed');
        return r.json();
      })
      .then((data) => {
        setError(null);
        setRows(data);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      });
    return () => controller.abort();
  }, [query]);

  const count = rows.length;
  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <span>{count}</span>
      {error && <p>{error}</p>}
      <ul>{rows.map((emp) => <EmployeeRow key={emp.id} emp={emp} />)}</ul>
    </div>
  );
}`,
    architecturalNotes:
      'In production apps, TanStack Query (`useQuery({ queryKey: ["employees", query], queryFn: ({ signal }) => ... })`) gives AbortController cancellation + caching + deduplication out of the box.',
  },
  {
    id: 'ex-jfs-5',
    trackId: 'JFS-ARCH',
    domainCode: 'D1',
    title: 'Lab 5: Atomic Redis Lua Token-Bucket Rate Limiter',
    difficulty: 'Architectural',
    estimatedMinutes: 14,
    brief:
      'The naive Spring Gateway filter below runs separate Redis `GET` and `DECR` network calls across 10 Kubernetes pods, letting bursts bypass tenant limits under race conditions. Refactor to execute refill + consume atomically inside a Redis Lua script and return `429` with `Retry-After`.',
    constraints: [
      'Execute refill + decrement inside an atomic `DefaultRedisScript<Long>` Lua script via `stringRedisTemplate.execute(...)`',
      'Return HTTP 429 (`HttpStatus.TOO_MANY_REQUESTS`) with `Retry-After` header when denied',
      'Include explicit fail-open exception fallback if Redis times out',
    ],
    language: 'java',
    starterCode: `public boolean allowRequest(String tenantId) {
  String key = "rl:" + tenantId;
  // BUG: Non-atomic GET then DECR across concurrent pods leaks extra burst traffic!
  String val = redisTemplate.opsForValue().get(key);
  long remaining = val == null ? 100 : Long.parseLong(val);
  if (remaining <= 0) return false;
  redisTemplate.opsForValue().decrement(key);
  return true;
}`,
    checks: [
      {
        id: 'chk-j5-lua',
        label: 'Use atomic Redis Lua script execution (`DefaultRedisScript`)',
        hint: 'Define `DefaultRedisScript<Long>` and run via `redisTemplate.execute(script, List.of(key), ...)`.',
        requiredPatterns: ['DefaultRedisScript', 'redisTemplate.execute'],
        forbiddenPatterns: ['opsForValue().decrement'],
      },
      {
        id: 'chk-j5-429',
        label: 'Emit HTTP 429 status and Retry-After header when quota exhausted',
        hint: 'Return/set `TOO_MANY_REQUESTS` and `Retry-After`.',
        requiredPatterns: ['TOO_MANY_REQUESTS', 'Retry-After'],
      },
    ],
    referenceSolution: `private static final DefaultRedisScript<Long> BUCKET_SCRIPT = new DefaultRedisScript<>("""
  local tokens = tonumber(redis.call('HGET', KEYS[1], 'tokens') or ARGV[1])
  if tokens <= 0 then return 0 end
  redis.call('HSET', KEYS[1], 'tokens', tokens - 1)
  redis.call('EXPIRE', KEYS[1], ARGV[2])
  return 1
""", Long.class);

public ResponseEntity<Void> enforceRateLimit(String tenantId) {
  try {
    Long allowed = redisTemplate.execute(BUCKET_SCRIPT, List.of("rl:" + tenantId), "100", "60");
    if (Long.valueOf(0L).equals(allowed)) {
      return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
          .header("Retry-After", "10")
          .build();
    }
    return ResponseEntity.ok().build();
  } catch (RedisConnectionFailureException ex) {
    // Fail-open on transient Redis outage for read routes
    return ResponseEntity.ok().build();
  }
}`,
    architecturalNotes:
      'Redis executes Lua scripts single-threadedly and atomically, preventing check-then-act race conditions across dozens of stateless Spring Boot pods.',
  },
  {
    id: 'ex-jfs-6',
    trackId: 'JFS-ARCH',
    domainCode: 'D3',
    title: 'Lab 6: Harden Spring Security 6 Tenant IDOR + Zero-Secret Config',
    difficulty: 'Applied',
    estimatedMinutes: 10,
    brief:
      'A financial invoice controller trusts `?tenantId=` from query parameters and relies on a hardcoded JWT secret string in code. Harden it using Spring Security 6 `SecurityFilterChain`, injecting secret keys cleanly via config/Vault and deriving `tenantId` exclusively from the verified `JwtAuthenticationToken` claim.',
    constraints: [
      'Derive `tenantId` strictly from authenticated `@AuthenticationPrincipal Jwt` claim rather than query params',
      'Enforce `@Bean SecurityFilterChain` with stateless policy and `.authenticated()`',
      'Externalize secrets (`@Value` / environment / Vault)—remove any hardcoded literal secret',
    ],
    language: 'java',
    starterCode: `@RestController
public class InvoiceController {
  private static final String JWT_SECRET = "hardcoded-prod-secret-123"; // BUG 1

  @GetMapping("/api/invoices/{id}")
  public InvoiceDto getInvoice(@PathVariable UUID id, @RequestParam String tenantId) {
    // BUG 2: IDOR! Any authenticated user can pass tenantId=victim-corp!
    return invoiceRepo.findByIdAndTenantId(id, tenantId).orElseThrow();
  }
}`,
    checks: [
      {
        id: 'chk-j6-jwt-claim',
        label: 'Bind tenantId from authenticated @AuthenticationPrincipal Jwt claim',
        hint: 'Inject `@AuthenticationPrincipal Jwt jwt` and read `jwt.getClaimAsString("tenant_id")`.',
        requiredPatterns: ['AuthenticationPrincipal', 'getClaimAsString'],
        forbiddenPatterns: ['@RequestParam String tenantId', 'hardcoded-prod-secret'],
      },
      {
        id: 'chk-j6-filterchain',
        label: 'Configure stateless Spring Security 6 SecurityFilterChain',
        hint: 'Define `@Bean SecurityFilterChain` using `SessionCreationPolicy.STATELESS`.',
        requiredPatterns: ['SecurityFilterChain', 'STATELESS'],
      },
    ],
    referenceSolution: `@Configuration
public class SecurityConfig {
  @Bean
  SecurityFilterChain apiChain(HttpSecurity http) throws Exception {
    return http
        .csrf(csrf -> csrf.disable())
        .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
        .oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))
        .build();
  }
}

@RestController
public class InvoiceController {
  private final InvoiceRepository invoiceRepo;

  public InvoiceController(InvoiceRepository invoiceRepo) {
    this.invoiceRepo = invoiceRepo;
  }

  @GetMapping("/api/invoices/{id}")
  public InvoiceDto getInvoice(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt) {
    String verifiedTenantId = jwt.getClaimAsString("tenant_id");
    return invoiceRepo.findByIdAndTenantId(id, verifiedTenantId)
        .map(InvoiceDto::from)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
  }
}`,
    architecturalNotes:
      'Returning 404 (not 403) when a tenant queries an unknown ID avoids leaking whether another tenant’s invoice UUID exists.',
  },
  {
    id: 'ex-jfs-7',
    trackId: 'JFS-CORE',
    domainCode: 'D1',
    title: 'Lab 7: Refactor God-Class Pricing Service Using SOLID Strategy + Clock Injection',
    difficulty: 'Applied',
    estimatedMinutes: 12,
    brief:
      'The starter `PricingCalculator` below violates SOLID (SRP, OCP, DIP): it hardcodes growing `if/else` tier branches, uses `double` money arithmetic, calls `Instant.now()` statically (untestable!), and embeds raw tax logic. Refactor toward Open/Closed `DiscountStrategy` map injection, `BigDecimal`, and injected `Clock`.',
    constraints: [
      'Replace `if/else` tier strings with a `DiscountStrategy` interface + `Map<CustomerTier, DiscountStrategy>` constructor injection',
      'Replace `double` money arithmetic with `BigDecimal`',
      'Inject `java.time.Clock` via constructor instead of calling `LocalDate.now()` statically',
    ],
    language: 'java',
    starterCode: `@Service
public class PricingCalculator {
  // BUG 1: double money + untestable static LocalDate.now() + rigid OCP if/else chain!
  public double calculate(String tier, double subtotal) {
    if (LocalDate.now().getDayOfWeek() == DayOfWeek.FRIDAY) {
      subtotal = subtotal * 0.95;
    }
    if ("GOLD".equals(tier)) {
      return subtotal * 0.85;
    } else if ("PLATINUM".equals(tier)) {
      return subtotal * 0.75;
    }
    return subtotal;
  }
}`,
    checks: [
      {
        id: 'chk-j7-strategy',
        label: 'Extract DiscountStrategy interface injected as Map or List via constructor (OCP)',
        hint: 'Define `DiscountStrategy` and inject `List<DiscountStrategy>` or `Map<CustomerTier, DiscountStrategy>`.',
        requiredPatterns: ['DiscountStrategy', 'Map<'],
      },
      {
        id: 'chk-j7-money-clock',
        label: 'Use BigDecimal for exact monetary math and inject Clock for testability (DIP)',
        hint: 'Replace `double` with `BigDecimal` and inject `Clock` via constructor.',
        requiredPatterns: ['BigDecimal', 'Clock'],
        forbiddenPatterns: ['double calculate', 'LocalDate.now()'],
      },
    ],
    referenceSolution: `public enum CustomerTier { STANDARD, GOLD, PLATINUM }

public interface DiscountStrategy {
  CustomerTier tier();
  BigDecimal apply(BigDecimal amount);
}

@Service
public class PricingCalculator {
  private final Map<CustomerTier, DiscountStrategy> strategies;
  private final Clock clock;

  public PricingCalculator(List<DiscountStrategy> strategyBeans, Clock clock) {
    this.strategies = strategyBeans.stream()
        .collect(Collectors.toUnmodifiableMap(DiscountStrategy::tier, Function.identity()));
    this.clock = clock;
  }

  public BigDecimal calculate(CustomerTier tier, BigDecimal subtotal) {
    BigDecimal base = LocalDate.now(clock).getDayOfWeek() == DayOfWeek.FRIDAY
        ? subtotal.multiply(new BigDecimal("0.95"))
        : subtotal;
    DiscountStrategy strategy = strategies.get(tier);
    BigDecimal result = strategy != null ? strategy.apply(base) : base;
    return result.setScale(2, RoundingMode.HALF_UP);
  }
}`,
    architecturalNotes:
      'Adding a new `ENTERPRISE` tier now requires zero edits to `PricingCalculator`—just add a new `@Component` implementing `DiscountStrategy`!',
  },
  {
    id: 'ex-jfs-8',
    trackId: 'JFS-ARCH',
    domainCode: 'D3',
    title: 'Lab 8: React Role-Based Route Guard + Accessible Modal + Contract Safe List',
    difficulty: 'Applied',
    estimatedMinutes: 12,
    brief:
      'Harden this React admin view: (1) guard admin routes declaratively with a `<RequireRole>` wrapper checking `roles.includes`, (2) render delete triggers as semantic accessible `<button type="button">` with `aria-label` instead of `<div onClick>`, and (3) key rows cleanly by `invoice.id` with cursor pagination button.',
    constraints: [
      'Wrap privileged routes/sections using declarative role guard (`roles.includes(...)`)',
      'Replace `<div onClick>` clickable action with accessible `<button type="button" aria-label=...>`',
      'Use stable `key={inv.id}` (not index) and render empty/nextCursor pagination cleanly',
    ],
    language: 'tsx',
    starterCode: `export function AdminInvoices({ user, pageData, onLoadNext, onDelete }: Props) {
  return (
    <div>
      {pageData.items.map((inv, idx) => (
        <div key={idx} className="row">
          <span>{inv.number}</span>
          {/* BUG: Non-semantic clickable div inaccessible to keyboard/screen readers */}
          <div onClick={() => onDelete(inv.id)}>Delete</div>
        </div>
      ))}
    </div>
  );
}`,
    checks: [
      {
        id: 'chk-j8-rbac',
        label: 'Enforce role-based UI gating via user.roles.includes(...) / Navigate guard',
        hint: 'Check `if (!user?.roles.includes("ADMIN")) return <Navigate to="/unauthorized" replace />;`.',
        requiredPatterns: ['roles.includes', 'ADMIN'],
      },
      {
        id: 'chk-j8-a11y-btn',
        label: 'Use accessible <button type="button" aria-label=...> and stable key={inv.id}',
        hint: 'Replace `<div onClick>` with `<button type="button" aria-label={...}>` and use `key={inv.id}`.',
        requiredPatterns: ['<button', 'type="button"', 'aria-label', 'key={inv.id}'],
        forbiddenPatterns: ['<div onClick', 'key={idx}'],
      },
      {
        id: 'chk-j8-cursor',
        label: 'Wire cursor pagination control when pageData.nextCursor exists',
        hint: 'Render Next Page button disabled/hidden cleanly unless `pageData.nextCursor` exists.',
        requiredPatterns: ['nextCursor', 'onLoadNext'],
      },
    ],
    referenceSolution: `export function AdminInvoices({ user, pageData, onLoadNext, onDelete }: Props) {
  if (!user?.roles.includes('ADMIN')) {
    return <Navigate to="/unauthorized" replace />;
  }

  return (
    <section aria-label="Admin Invoices">
      <ul>
        {pageData.items.map((inv) => (
          <li key={inv.id} className="row">
            <span>{inv.number}</span>
            <button
              type="button"
              aria-label={\`Delete invoice \${inv.number}\`}
              onClick={() => onDelete(inv.id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      {pageData.nextCursor && (
        <button type="button" onClick={() => onLoadNext(pageData.nextCursor!)}>
          Load More
        </button>
      )}
    </section>
  );
}`,
    architecturalNotes:
      'Remember UI role guards are strictly for clean UX/navigation—always back `/api/admin/**` routes with Spring `@PreAuthorize("hasRole(\'ADMIN\')")` on the backend!',
  },
  {
    id: 'ex-jfs-9',
    trackId: 'JFS-CORE',
    domainCode: 'D1',
    title: 'Lab 9: Fix Java 8 Streams, Optional.orElseGet & Bounded ThreadPoolExecutor',
    difficulty: 'Applied',
    estimatedMinutes: 14,
    brief:
      'Fix three production bugs in this Java 8–21 service: (1) `Collectors.toMap` crashes on duplicate `customerId` keys without a merge function, (2) `.orElse(createFallbackInDb(id))` runs eagerly on cache hits instead of `.orElseGet(...)`, and (3) `Executors.newFixedThreadPool(8)` uses an unbounded `LinkedBlockingQueue` that risks OOM.',
    constraints: [
      'Supply a merge function (`BigDecimal::add` or `(a, b) -> a`) inside `Collectors.toMap(...)`',
      'Replace eager `.orElse(...)` with lazy `.orElseGet(() -> ...)`',
      'Replace `Executors.newFixedThreadPool` with an explicit `ThreadPoolExecutor` using bounded `ArrayBlockingQueue` + `CallerRunsPolicy`',
    ],
    language: 'java',
    starterCode: `@Service
public class BillingAnalyticsService {
    // BUG 1: Unbounded LinkedBlockingQueue risks OOM under slow DB stalls
    private final ExecutorService pool = Executors.newFixedThreadPool(8);

    public Map<String, BigDecimal> sumByCustomer(List<Invoice> invoices) {
        // BUG 2: Crashes with IllegalStateException when a customer has >1 invoice!
        return invoices.stream()
            .collect(Collectors.toMap(Invoice::customerId, Invoice::amount));
    }

    public BillingProfile getOrProvision(String customerId) {
        // BUG 3: Always executes createDefaultProfileInDb even when profile exists!
        return profileRepo.findByCustomerId(customerId)
            .orElse(createDefaultProfileInDb(customerId));
    }
}`,
    checks: [
      {
        id: 'chk-j9-pool',
        label: 'Replace Executors.newFixedThreadPool with bounded ThreadPoolExecutor + CallerRunsPolicy',
        hint: 'Instantiate `new ThreadPoolExecutor(..., new ArrayBlockingQueue<>(...), new ThreadPoolExecutor.CallerRunsPolicy())`.',
        requiredPatterns: ['ThreadPoolExecutor', 'ArrayBlockingQueue', 'CallerRunsPolicy'],
        forbiddenPatterns: ['Executors.newFixedThreadPool'],
      },
      {
        id: 'chk-j9-tomap',
        label: 'Add merge function inside Collectors.toMap',
        hint: 'Pass `BigDecimal::add` (or `(a, b) -> a.add(b)`) as the 3rd argument to `Collectors.toMap`.',
        requiredPatterns: ['Collectors.toMap', 'add'],
      },
      {
        id: 'chk-j9-orelseget',
        label: 'Replace eager .orElse(...) with lazy .orElseGet(...)',
        hint: 'Use `.orElseGet(() -> createDefaultProfileInDb(customerId))`.',
        requiredPatterns: ['orElseGet'],
        forbiddenPatterns: ['.orElse(createDefaultProfileInDb'],
      },
    ],
    referenceSolution: `@Service
public class BillingAnalyticsService {
    private final ExecutorService pool = new ThreadPoolExecutor(
        8, 16, 60L, TimeUnit.SECONDS,
        new ArrayBlockingQueue<>(500),
        new ThreadPoolExecutor.CallerRunsPolicy()
    );

    public Map<String, BigDecimal> sumByCustomer(List<Invoice> invoices) {
        return invoices.stream()
            .collect(Collectors.toMap(
                Invoice::customerId,
                Invoice::amount,
                BigDecimal::add,
                LinkedHashMap::new
            ));
    }

    public BillingProfile getOrProvision(String customerId) {
        return profileRepo.findByCustomerId(customerId)
            .orElseGet(() -> createDefaultProfileInDb(customerId));
    }
}`,
    architecturalNotes:
      'Combining bounded `ThreadPoolExecutor` backpressure, merge-safe `Collectors.toMap`, and lazy `orElseGet` eliminates three silent production reliability hazards tested heavily in Deloitte Java technical rounds.',
  },
  {
    id: 'ex-jfs-10',
    trackId: 'JFS-CORE',
    domainCode: 'D2',
    title: 'Lab 10: Spring AI ChatClient + Tenant-Isolated RAG + Authorized @Tool',
    difficulty: 'Architectural',
    estimatedMinutes: 15,
    brief:
      'Harden this Spring AI copilot service: (1) isolate retrieved chunks per tenant via `QuestionAnswerAdvisor.FILTER_EXPRESSION` derived from verified JWT `tenantId`, (2) register `MessageChatMemoryAdvisor` with `ChatMemory.CONVERSATION_ID`, and (3) enforce `tenantId` ownership inside the `@Tool` method rather than trusting the LLM prompt.',
    constraints: [
      'Filter RAG `QuestionAnswerAdvisor` strictly using `FILTER_EXPRESSION` scoped to `tenantId`',
      'Pass `ChatMemory.CONVERSATION_ID` in `.advisors(...)` for multi-turn memory isolation',
      'Verify `tenantId` from `ToolContext` inside the `@Tool` repository query (`findByIdAndTenantId`)',
    ],
    language: 'java',
    starterCode: `@Component
class PolicyTools {
    @Tool(description = "Fetch claim details by claim ID")
    public String lookupClaim(UUID claimId) {
        // BUG: Unscoped findById allows cross-tenant IDOR if prompt asks for another ID!
        return claimRepo.findById(claimId).map(Claim::summary).orElse("Not found");
    }
}

@Service
public class ClaimsCopilotService {
    private final ChatClient chatClient;

    public ClaimsCopilotService(ChatClient.Builder builder, VectorStore vs, PolicyTools tools) {
        // BUG: Missing QuestionAnswerAdvisor + MessageChatMemoryAdvisor
        this.chatClient = builder.defaultTools(tools).build();
    }

    public String ask(String tenantId, String conversationId, String prompt) {
        return chatClient.prompt().user(prompt).call().content();
    }
}`,
    checks: [
      {
        id: 'chk-j10-rag',
        label: 'Attach QuestionAnswerAdvisor + tenant FILTER_EXPRESSION',
        hint: 'Add `QuestionAnswerAdvisor` in builder/call and set `QuestionAnswerAdvisor.FILTER_EXPRESSION` with `tenantId`.',
        requiredPatterns: ['QuestionAnswerAdvisor', 'FILTER_EXPRESSION', 'tenantId'],
      },
      {
        id: 'chk-j10-memory',
        label: 'Attach MessageChatMemoryAdvisor + CONVERSATION_ID',
        hint: 'Wire `MessageChatMemoryAdvisor` and pass `ChatMemory.CONVERSATION_ID`.',
        requiredPatterns: ['MessageChatMemoryAdvisor', 'CONVERSATION_ID'],
      },
      {
        id: 'chk-j10-tool',
        label: 'Enforce tenantId in ToolContext inside @Tool method',
        hint: 'Read `tenantId` from `ToolContext` and call `findByIdAndTenantId(claimId, tenantId)`.',
        requiredPatterns: ['@Tool', 'ToolContext', 'findByIdAndTenantId'],
      },
    ],
    referenceSolution: `@Component
class PolicyTools {
    @Tool(description = "Fetch claim details by claim ID")
    public String lookupClaim(UUID claimId, ToolContext ctx) {
        String tenantId = (String) ctx.getContext().get("tenantId");
        return claimRepo.findByIdAndTenantId(claimId, tenantId)
            .map(Claim::summary)
            .orElse("Claim not found for tenant");
    }
}

@Service
public class ClaimsCopilotService {
    private final ChatClient chatClient;

    public ClaimsCopilotService(
            ChatClient.Builder builder,
            VectorStore vs,
            ChatMemory memory,
            PolicyTools tools) {
        this.chatClient = builder
            .defaultAdvisors(
                MessageChatMemoryAdvisor.builder(memory).build(),
                QuestionAnswerAdvisor.builder(vs).build()
            )
            .defaultTools(tools)
            .build();
    }

    public String ask(String tenantId, String conversationId, String prompt) {
        return chatClient.prompt()
            .user(prompt)
            .advisors(a -> a
                .param(ChatMemory.CONVERSATION_ID, conversationId)
                .param(QuestionAnswerAdvisor.FILTER_EXPRESSION, "tenantId == '" + tenantId + "'"))
            .toolContext(Map.of("tenantId", tenantId))
            .call()
            .content();
    }
}`,
    architecturalNotes:
      'LLMs must never be treated as an authorization boundary. Enforcing tenant metadata filters on `VectorStore` retrieval AND checking authenticated `tenantId` inside Java `@Tool` methods guarantees strict multi-tenant data isolation.',
  },
];
