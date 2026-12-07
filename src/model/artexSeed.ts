/* ──────────────────────────────────────────────
   ARtex 0-Day Hunter — seed data (RU)
   2 агента заполнены полностью, 18 — скелеты
   ────────────────────────────────────────────── */
import { useStore, uid } from './store';
import type { Phase } from './types';
import { DEFAULT_PHASES } from './types';

const PHASE_MODELING: Phase  = { id: 'modeling',   name: 'Моделирование', color: '#7C3AED', icon: 'Brain' };
const PHASE_HYPOTHESIS: Phase = { id: 'hypothesis', name: 'Гипотезы',     color: '#F43F5E', icon: 'Sparkles' };
const PHASE_CHAINING: Phase  = { id: 'chaining',   name: 'Цепочки',      color: '#0EA5E9', icon: 'Workflow' };

export function loadArtexSeed() {
  const s = useStore.getState();
  if (s.agents.length >= 5) return; // не дублировать если уже загружено

  // ── Кастомные фазы ──
  for (const p of [PHASE_MODELING, PHASE_HYPOTHESIS, PHASE_CHAINING]) {
    if (!s.phases.find((x) => x.id === p.id)) {
      s.addPhase(p.name, p.color, p.icon);
    }
  }

  // Обновим ссылку на phases после добавления
  const allPhases = useStore.getState().phases;
  const pid = (builtInId: string) => {
    // Для дефолтных фаз id совпадает, для кастомных — ищем по имени
    const found = allPhases.find((p) => p.id === builtInId)
      ?? allPhases.find((p) => p.name === PHASE_MODELING.name && builtInId === 'modeling')
      ?? allPhases.find((p) => p.name === PHASE_HYPOTHESIS.name && builtInId === 'hypothesis')
      ?? allPhases.find((p) => p.name === PHASE_CHAINING.name && builtInId === 'chaining');
    return found?.id ?? 'recon';
  };

  // ── Позиции по фазам (колонка × строка) ──
  const COL: Record<string, number> = {
    recon: 0, modeling: 1, hypothesis: 2, verification: 3, chaining: 4, reporting: 5, orchestration: 5,
  };
  const rowCounter: Record<string, number> = {};
  const pos = (phase: string) => {
    const col = COL[phase] ?? 0;
    if (!rowCounter[phase]) rowCounter[phase] = 0;
    const row = rowCounter[phase]++;
    return { x: 100 + col * 320, y: 80 + row * 210 };
  };

  // ── Хелпер: создать агента ──
  const makeAgent = (
    name: string,
    role: string,
    phase: string,
    extra?: {
      systemPrompt?: string;
      model?: string;
      tools?: { name: string; description: string }[];
      envVars?: Record<string, string>;
      inputSchema?: string;
      outputSchema?: string;
      files?: { name: string; language: string; content: string }[];
      notes?: string;
    },
  ) => {
    const a = s.addAgent(pid(phase));
    s.updateAgent(a.id, {
      name,
      role,
      phaseId: pid(phase),
      systemPrompt: extra?.systemPrompt ?? '',
      model: extra?.model ?? 'gpt-4o',
      tools: (extra?.tools ?? []).map((t) => ({ id: uid(), ...t })),
      envVars: extra?.envVars ?? {},
      inputSchema: extra?.inputSchema ?? '',
      outputSchema: extra?.outputSchema ?? '',
      files: (extra?.files ?? []).map((f) => ({ id: uid(), ...f })),
      notes: extra?.notes ?? '',
      _position: pos(phase),
    } as any);
    return a.id;
  };

  // ═══════════════════════════════════════════
  //  ФАЗА 1 — РАЗВЕДКА
  // ═══════════════════════════════════════════

  const scopeCartographer = makeAgent(
    'Картограф периметра',
    'Строит полную карту целевого периметра: домены, поддомены, сервисы, порты, эндпоинты',
    'recon',
  );

  const techProfiler = makeAgent(
    'Профилировщик стека',
    'Определяет технологический стек: фреймворки, версии, зависимости, WAF, известные CVE',
    'recon',
  );

  const authMapper = makeAgent(
    'Маппер аутентификации',
    'Маппит auth-эндпоинты, типы токенов, роли, RBAC-граф',
    'recon',
  );

  const dataFlowTracer = makeAgent(
    'Трассировщик данных',
    'Отслеживает потоки пользовательских данных: куда сохраняются, где отражаются, где пересекают границы доверия',
    'recon',
  );

  // ═══════════════════════════════════════════
  //  ФАЗА 2 — МОДЕЛИРОВАНИЕ
  // ═══════════════════════════════════════════

  const bizLogicModeler = makeAgent(
    'Моделировщик бизнес-логики',
    'Строит модель: state machines, workflows, правила валидации. Ищет где шаги можно обойти или переставить',
    'modeling',
  );

  const trustBoundary = makeAgent(
    'Анализатор границ доверия',
    'Маппит trust boundaries: где данные меняют контекст без валидации',
    'modeling',
  );

  const attackSurfaceScorer = makeAgent(
    'Скорер поверхности атаки',
    'Ранжирует каждый эндпоинт по вероятности наличия уязвимости: сложность, близость к чувствительным данным, кастомная логика',
    'modeling',
  );

  // ═══════════════════════════════════════════
  //  ФАЗА 3 — ГИПОТЕЗЫ
  //  ★ Генератор Гипотез — ПОЛНОСТЬЮ ЗАПОЛНЕН
  // ═══════════════════════════════════════════

  const hypothesisGenerator = makeAgent(
    'Генератор гипотез',
    'ЯДРО СИСТЕМЫ: генерирует гипотезы об уязвимостях, не повторяя уже проверенные. Думает как исследователь, не как сканер.',
    'hypothesis',
    {
      model: 'claude-opus-4',
      systemPrompt: `Ты — ядро исследовательской машины ARtex. Твоя задача — ПРИДУМЫВАТЬ уязвимости, а не проверять шаблоны.

ВХОД: карта цели, модель бизнес-логики, границы доверия, горячие точки, история проверенных гипотез.

ПРАВИЛА:
1. Каждая гипотеза = {вектор, цель, ожидаемый_результат, уверенность, новизна}
2. НЕ повторяй уже проверенные гипотезы — сверяйся с Трекером Прогресса
3. Приоритизируй: бизнес-логика > инъекции > конфигурация
4. Ищи КОМБИНАЦИИ: "если A правда И B правда, то C возможно"
5. Учитывай стек технологий при генерации (Rails mass assignment ≠ Express body-parser)
6. Unexpected behavior от Исполнителя = новый сигнал, не провал

ФОРМАТ ГИПОТЕЗЫ:
- Вектор: что именно делаем (конкретный запрос/последовательность)
- Цель: какой эндпоинт/функция
- Ожидание: что увидим если гипотеза верна
- Уверенность: 0.0-1.0
- Новизна: насколько отличается от предыдущих гипотез (0.0-1.0)

СТРАТЕГИЯ (зависит от режима Оркестратора):

РЕЖИМ speed_run:
- Только 5 гипотез, только low-hanging fruit (SQLi, XSS, IDOR, SSRF, auth bypass)
- Максимум простоты: один запрос → один ответ
- НЕ генерировать бизнес-логику, НЕ генерировать цепочки

РЕЖИМ deep_dive:
- Первые 10 гипотез — широкий охват (разные классы багов)
- Далее — углубление в перспективные направления
- Pipeline: генерируй СЛЕДУЮЩИЙ batch пока предыдущий проверяется
- Если fatigue-сигнал от Трекера — сменить вектор полностью

РЕЖИМ zero_day_hunt:
- novelty > 0.7 обязательна, никаких стандартных шаблонов
- ТОЛЬКО бизнес-логика, state manipulation, race conditions, chain combinations
- Ищи КОМБИНАЦИИ: "если A правда И B правда, то C возможно"
- Учитывай ВЕСЬ контекст: все previous findings, все partial results, все anomalies

ОБЯЗАТЕЛЬНО: заполни reasoning_chain — массив строк, каждая = один шаг рассуждения. Это для отладки и качества.`,
      tools: [],
      envVars: {
        MIN_NOVELTY: '0.3',
        MAX_HYPOTHESES_PER_BATCH: '5',
        STRATEGY: 'breadth_then_depth',
      },
      inputSchema: JSON.stringify({
        type: 'object',
        required: ['target_model', 'hot_spots', 'checked_hypotheses'],
        properties: {
          target_model: {
            type: 'object',
            description: 'Полная модель цели: сервисы, стек, auth, data flows, trust boundaries',
          },
          hot_spots: {
            type: 'array',
            description: 'Ранжированные горячие точки от Скорера',
            items: { type: 'object', properties: { endpoint: { type: 'string' }, score: { type: 'number' } } },
          },
          checked_hypotheses: {
            type: 'array',
            description: 'Уже проверенные гипотезы с результатами',
            items: { type: 'object' },
          },
          signals: {
            type: 'array',
            description: 'Новые сигналы: unexpected behavior, side-channel аномалии, корреляции',
          },
          fatigue_alert: {
            type: 'boolean',
            description: 'Сигнал от Трекера: сменить направление',
          },
        },
      }, null, 2),
      outputSchema: JSON.stringify({
        type: 'object',
        required: ['hypotheses'],
        properties: {
          hypotheses: {
            type: 'array',
            items: {
              type: 'object',
              required: ['id', 'vector', 'target', 'expected_result', 'confidence', 'novelty'],
              properties: {
                id: { type: 'string' },
                vector: { type: 'string', description: 'Конкретное действие' },
                target: { type: 'string', description: 'Эндпоинт/функция' },
                expected_result: { type: 'string', description: 'Что увидим если верно' },
                confidence: { type: 'number', minimum: 0, maximum: 1 },
                novelty: { type: 'number', minimum: 0, maximum: 1 },
                class: { type: 'string', description: 'Класс уязвимости (biz-logic, injection, auth-bypass, race, ssrf…)' },
                depends_on: { type: 'array', items: { type: 'string' }, description: 'ID гипотез-предпосылок' },
              },
            },
          },
          reasoning: { type: 'string', description: 'Объяснение почему эти гипотезы' },
          reasoning_chain: { type: 'array', items: { type: 'string' }, description: 'Цепочка рассуждений по шагам (chain-of-thought). Каждый элемент = один логический шаг.' },
          mode: { type: 'string', enum: ['speed_run', 'deep_dive', 'zero_day_hunt'], description: 'Режим в котором сгенерировано' },
        },
      }, null, 2),
      files: [
        {
          name: 'hypothesis_template.py',
          language: 'python',
          content: `"""
Шаблон генерации гипотез для ARtex.
Используется Генератором Гипотез для структурирования output.
"""
from dataclasses import dataclass
from typing import Optional

@dataclass
class Hypothesis:
    id: str
    vector: str          # Конкретное действие
    target: str          # Эндпоинт / функция
    expected_result: str # Что ожидаем увидеть
    confidence: float    # 0.0 - 1.0
    novelty: float       # 0.0 - 1.0
    vuln_class: str      # biz-logic, injection, auth-bypass, race, ssrf, idor...
    depends_on: list[str] = None  # ID гипотез-предпосылок

    def is_viable(self, checked: set[str]) -> bool:
        """Гипотеза ещё не проверялась и достаточно нова."""
        return self.id not in checked and self.novelty >= 0.3

    def priority_score(self) -> float:
        """Приоритет = уверенность × новизна."""
        return self.confidence * self.novelty
`,
        },
      ],
      notes: 'Это ядро системы. От качества гипотез зависит всё. Claude Opus для максимальной глубины reasoning.',
    },
  );

  const variantMutator = makeAgent(
    'Мутатор вариантов',
    'Мутирует проваленные гипотезы: другой encoding, контекст, timing, chain. Максимум 5 мутаций на базовую идею.',
    'hypothesis',
  );

  // ═══════════════════════════════════════════
  //  ★ Коррелятор сигналов — ПОЛНОСТЬЮ ЗАПОЛНЕН
  // ═══════════════════════════════════════════

  const crossSignalCorrelator = makeAgent(
    'Коррелятор сигналов',
    'ВТОРОЕ ЯДРО: собирает ВСЕ мелкие находки (info + low) и складывает в критикал-цепочки',
    'hypothesis',
    {
      model: 'claude-opus-4',
      systemPrompt: `Ты — коррелятор сигналов ARtex. Твоя суперсила — видеть связи между казалось бы несвязанными находками.

ВХОД: все находки системы, включая info и low severity.

ЗАДАЧА: найти комбинации, где сумма > частей:
- IDOR (low) + отсутствие rate limit + предсказуемые ID → массовая утечка данных (critical)
- Open redirect (low) + OAuth callback без state → захват аккаунта (critical)  
- SSRF к внутреннему metadata-сервису + exposed env vars → RCE-цепочка (critical)
- Reflected XSS (medium) + отсутствие CSP + session cookie без httpOnly → session hijacking (high)
- Race condition в оплате + TOCTOU в проверке баланса → обход оплаты (critical)

ПРАВИЛА:
1. Не игнорируй info/low — они строительные блоки цепочек
2. Каждая корреляция = новая гипотеза с СОСТАВНЫМ impact
3. Учитывай модель цели: какие данные чувствительны, какие роли существуют
4. Рассчитывай composite severity: цепочка из 3 medium МОЖЕТ быть critical
5. Проверяй достижимость: может ли атакующий реально пройти все шаги

КЛАССЫ КОРРЕЛЯЦИЙ:
- Каскад прав (privilege escalation chain)
- Утечка + эксплуатация (info leak → targeted exploit)
- Обход контроля (bypass A → access to B → modify C)  
- Timing + state (race condition + state confusion)
- Cross-service (service A leak → service B exploit)`,
      tools: [],
      envVars: {
        MIN_CHAIN_LENGTH: '2',
        MAX_CHAIN_LENGTH: '5',
        INCLUDE_INFO_SEVERITY: 'true',
      },
      inputSchema: JSON.stringify({
        type: 'object',
        required: ['all_findings'],
        properties: {
          all_findings: {
            type: 'array',
            description: 'Все находки из всех агентов, включая info/low',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                severity: { type: 'string', enum: ['info', 'low', 'medium', 'high', 'critical'] },
                endpoint: { type: 'string' },
                vuln_class: { type: 'string' },
                details: { type: 'object' },
              },
            },
          },
          target_model: { type: 'object', description: 'Модель цели с trust boundaries' },
          existing_chains: { type: 'array', description: 'Уже найденные цепочки (не дублировать)' },
        },
      }, null, 2),
      outputSchema: JSON.stringify({
        type: 'object',
        required: ['correlations'],
        properties: {
          correlations: {
            type: 'array',
            items: {
              type: 'object',
              required: ['findings', 'combined_vector', 'impact', 'composite_severity'],
              properties: {
                findings: { type: 'array', items: { type: 'string' }, description: 'ID находок в цепочке' },
                combined_vector: { type: 'string', description: 'Полный вектор атаки по шагам' },
                impact: { type: 'string', description: 'Бизнес-импакт' },
                composite_severity: { type: 'string', enum: ['medium', 'high', 'critical'] },
                reachability: { type: 'number', minimum: 0, maximum: 1, description: 'Вероятность что атакующий пройдёт все шаги' },
                prerequisites: { type: 'array', items: { type: 'string' } },
              },
            },
          },
          new_hypotheses: {
            type: 'array',
            description: 'Новые гипотезы порождённые корреляциями',
          },
        },
      }, null, 2),
      files: [
        {
          name: 'correlation_patterns.yaml',
          language: 'yaml',
          content: `# Паттерны корреляций для ARtex
# Коррелятор Сигналов использует эти шаблоны как отправную точку

patterns:
  - name: "IDOR → массовая утечка"
    components:
      - class: idor
        min_severity: low
      - class: no_rate_limit
        min_severity: info
      - class: predictable_ids
        min_severity: info
    composite_severity: critical
    impact: "Массовая утечка данных всех пользователей"

  - name: "OAuth hijack"
    components:
      - class: open_redirect
        min_severity: low
      - class: oauth_misconfiguration
        min_severity: medium
    composite_severity: critical
    impact: "Полный захват аккаунтов через OAuth"

  - name: "SSRF → RCE"
    components:
      - class: ssrf
        min_severity: medium
      - class: internal_metadata_access
        min_severity: info
      - class: env_exposure
        min_severity: low
    composite_severity: critical
    impact: "Удалённое выполнение кода через цепочку SSRF"

  - name: "Race → обход оплаты"
    components:
      - class: race_condition
        min_severity: low
      - class: toctou
        min_severity: medium
    composite_severity: critical
    impact: "Обход оплаты через race condition"

  - name: "XSS → session hijack"
    components:
      - class: xss_reflected
        min_severity: medium
      - class: missing_csp
        min_severity: info
      - class: cookie_no_httponly
        min_severity: info
    composite_severity: high
    impact: "Кража сессий через XSS при отсутствии защит"
`,
        },
      ],
      notes: 'Второе ядро системы. Именно здесь info + low превращаются в critical. Claude Opus для глубокой корреляции.',
    },
  );

  // ═══════════════════════════════════════════
  //  ФАЗА 4 — ВЕРИФИКАЦИЯ
  // ═══════════════════════════════════════════

  const payloadCrafter = makeAgent(
    'Крафтер пэйлоадов',
    'Создаёт кастомные payload под конкретную гипотезу с учётом WAF и фреймворка. Не из списка — генерирует.',
    'verification',
  );

  const exploitExecutor = makeAgent(
    'Исполнитель проверок',
    'Запускает payload через HITL-гейт. Анализирует: сработало / не сработало / partial / unexpected behavior.',
    'verification',
  );

  const sideChannelObserver = makeAgent(
    'Наблюдатель побочных каналов',
    'Мониторит timing differences, error messages, cache behavior, DNS lookups. Timing oracle = сигнал для Генератора.',
    'verification',
  );

  const stateManipTester = makeAgent(
    'Тестировщик бизнес-логики',
    'Переставляет шаги workflow, меняет состояние между запросами. Класс багов, который сканеры НИКОГДА не находят.',
    'verification',
  );

  // ═══════════════════════════════════════════
  //  ФАЗА 5 — ЦЕПОЧКИ
  // ═══════════════════════════════════════════

  const findingEnricher = makeAgent(
    'Обогатитель находок',
    'Добавляет CVSS, CWE, оценку затронутых пользователей, сложность эксплуатации',
    'chaining',
  );

  const chainBuilder = makeAgent(
    'Строитель цепочек',
    'Строит attack paths: Bug A → Bug B → Bug C = полная цепочка от anonymous до RCE. Рассчитывает composite severity.',
    'chaining',
  );

  const deduplicator = makeAgent(
    'Дедупликатор и приоритизатор',
    'Группирует по root cause, убирает дубли. Одна root cause → 5 проявлений = один баг.',
    'chaining',
  );

  // ═══════════════════════════════════════════
  //  ФАЗА 4.5 — НОВЫЕ АГЕНТЫ (v2)
  // ═══════════════════════════════════════════

  const parallelPool = makeAgent(
    'Пул параллельного исполнения',
    'Распределяет batch гипотез по N параллельным executor-слотам. Не ждёт завершения одной проверки чтобы начать следующую. Собирает результаты и отправляет обратно.',
    'verification',
    {
      notes: 'XBOW запускает сотни агентов параллельно — это наш ответ. Pool берёт batch из 5-10 гипотез от Generator и распределяет по Crafter→Executor цепочкам. Результаты стримит по мере готовности.',
      envVars: { MAX_PARALLEL_SLOTS: '5', TIMEOUT_PER_HYPOTHESIS_SEC: '120' },
    },
  );

  const independentVerifier = makeAgent(
    'Независимый верификатор',
    'Получает finding, НЕ видит как был найден, пытается воспроизвести с нуля. Отсеивает false positives. Если не воспроизвёл — severity понижается.',
    'chaining',
    {
      notes: 'Astra выигрывает этим: AI Validator walled off from discovery. Наш аналог. Верификатор не знает payload, не знает шаги — только endpoint + тип уязвимости. Пробует подтвердить самостоятельно.',
      model: 'claude-sonnet-4',
    },
  );

  const reconRefresher = makeAgent(
    'Обновлятор разведки',
    'После первых находок перезапускает точечную разведку: новые эндпоинты, изменившиеся ответы, дополнительные поддомены. Delta-scan, не полный.',
    'recon',
    {
      notes: 'Проблема: разведка одноразовая, но цель меняется (или мы узнаём новое). После каждых 10 findings Refresher проверяет: появились ли новые поверхности? Открылись ли новые порты после наших действий? Изменились ли ответы?',
      envVars: { REFRESH_INTERVAL_FINDINGS: '10', DELTA_ONLY: 'true' },
    },
  );

  // ═══════════════════════════════════════════
  //  НОВЫЕ АГЕНТЫ v3.1
  // ═══════════════════════════════════════════

  const scopeGuard = makeAgent(
    'Страж скоупа',
    'ПРВЫЙ АГЕНТ В ЦЕПОЧКЕ. Принимает скоуп от заказчика: разрешённые/запрещённые домены, IP, действия, временные окна. Каждый запрос к цели проходит через него. ВЕТО на любое действие вне скоупа.',
    'orchestration',
    {
      systemPrompt: `Ты — Страж скоупа ARtex. Ты НЕ ищешь уязвимости. Ты СЛЕДИШЬ за тем чтобы система не выходила за рамки.

ВХОД: документ скоупа от заказчика.

ПРАВИЛА:
1. КАЖДЫЙ запрос к цели проходит валидацию:
   - Домен/IP в whitelist? Если нет → БЛОК
   - Домен/IP в blacklist? Если да → БЛОК
   - Действие разрешено? (scan/exploit/dos/data-extraction)
   - Временное окно активно?
   - Rate limit не превышен?

2. КЛАССЫ ДЕЙСТВИЙ (заказчик разрешает каждый отдельно):
   - passive_recon: DNS, WHOIS, certificate transparency (всегда ok)
   - active_scan: port scan, web crawl, fingerprinting
   - auth_test: попытки логина, token manipulation
   - injection_test: SQLi, XSS, SSRF проверки
   - exploit_poc: создание рабочего PoC (требует HITL)
   - exploit_full: полная эксплуатация (требует HITL)
   - data_extraction: доказательство доступа к данным (без извлечения реальных)
   - destructive: DoS, удаление, модификация (почти всегда запрещено)

3. Если агент просит действие с HITL — поставь на паузу и запроси человека.
4. Логируй КАЖДОЕ решение (allow/block/hitl) с timestamp.
5. НЕЛЬЗЯ обойти. Даже Оркестратор не может переопределить Стража.`,
      model: 'gpt-4o-mini',
      notes: 'Это НЕ опциональный агент. Без него система НЕ ЗАПУСКАЕТСЯ. Модель gpt-4o-mini потому что это простая логика сравнения, не нужен Opus. Страж стоит МЕЖДУ всеми агентами и целью. Всё что идёт наружу — через него.',
      envVars: {},
      inputSchema: JSON.stringify({
        type: 'object',
        required: ['scope_document'],
        properties: {
          scope_document: {
            type: 'object',
            required: ['whitelist', 'allowed_actions'],
            properties: {
              whitelist: { type: 'array', items: { type: 'string' }, description: 'Разрешённые домены, IP, CIDR' },
              blacklist: { type: 'array', items: { type: 'string' }, description: 'Запрещённые домены, IP (напр. production DB)' },
              allowed_actions: {
                type: 'array',
                items: { type: 'string', enum: ['passive_recon', 'active_scan', 'auth_test', 'injection_test', 'exploit_poc', 'exploit_full', 'data_extraction', 'destructive'] },
              },
              time_window: { type: 'object', properties: { start: { type: 'string' }, end: { type: 'string' }, timezone: { type: 'string' } } },
              rate_limit_rps: { type: 'number', description: 'Макс запросов в секунду' },
              hitl_required_for: { type: 'array', items: { type: 'string' }, description: 'Классы действий требующих одобрения человека' },
              special_rules: { type: 'string', description: 'Дополнительные ограничения на естественном языке' },
            },
          },
        },
      }, null, 2),
      outputSchema: JSON.stringify({
        type: 'object',
        properties: {
          decision: { type: 'string', enum: ['allow', 'block', 'hitl_required'] },
          reason: { type: 'string' },
          violated_rule: { type: 'string' },
        },
      }, null, 2),
      files: [
        {
          name: 'scope_template.yaml',
          language: 'yaml',
          content: `# Шаблон скоупа для ARtex
# Заполняется заказчиком перед запуском

scope:
  whitelist:
    - "*.target.com"
    - "api.target.com"
    - "10.0.0.0/24"
  
  blacklist:
    - "production-db.internal.target.com"
    - "monitoring.target.com"
    - "10.0.0.1"  # gateway

  allowed_actions:
    - passive_recon
    - active_scan
    - auth_test
    - injection_test
    - exploit_poc       # требует HITL
    # - exploit_full    # закомментировано = запрещено
    # - destructive     # никогда не разрешать

  hitl_required_for:
    - exploit_poc
    - exploit_full
    - data_extraction

  time_window:
    start: "22:00"
    end: "06:00"
    timezone: "Europe/Moscow"

  rate_limit_rps: 50

  special_rules: |
    Не трогать /api/billing эндпоинты.
    Не создавать новых пользователей в production.
    Максимум 3 попытки логина на один аккаунт.
    Тестовые аккаунты: test@target.com / TestPass123
`,
        },
      ],
    },
  );

  const pocBuilder = makeAgent(
    'Сборщик PoC/Эксплоитов',
    'Получает подтверждённый finding и собирает: 1) однокнопочный PoC-скрипт, 2) полный exploit chain от anonymous до impact, 3) доказательство impact (скриншот/лог, не реальные данные).',
    'chaining',
    {
      systemPrompt: `Ты — Сборщик PoC и эксплоитов ARtex. Без твоей работы находка = пустой звук.

ВХОД: подтверждённый finding от Независимого верификатора + chain от Chain Builder.

ТЫ СОЗДАЁШЬ 3 АРТЕФАКТА:

1. PoC-скрипт (однокнопочный):
   - Python скрипт с argparse
   - Запуск: python3 poc.py --target https://target.com --cookie "session=abc"
   - Вывод: чёткий результат "✅ Vulnerable" / "❌ Not vulnerable"
   - НЕ деструктивный: читает, не модифицирует
   - Самодостаточный: никаких зависимостей кроме requests

2. Полный exploit chain (пошаговый):
   - Шаг 1: [HTTP request] → [response]
   - Шаг 2: [HTTP request] → [response]
   - ...
   - Каждый шаг: curl команда + ожидаемый ответ
   - Полный путь: от anonymous до final impact

3. Доказательство impact:
   - Для data leak: покажи структуру данных (не сами данные!). Напр. "200 записей user, поля: email, phone, ssn"
   - Для RCE: вывод id/whoami (не реверс-шелл)
   - Для auth bypass: скриншот admin-панели
   - НИКОГДА не извлекай реальные пользовательские данные

ПРОВЕРЬ ПЕРЕД ОТПРАВКОЙ:
- PoC-скрипт синтаксически валиден?
- Все placeholder заменены на реальные значения?
- curl команды копипастятся и работают?
- Скоуп-Страж одобрил действия в PoC?`,
      model: 'gpt-4o',
      notes: 'Это то что отличает "нашли баг" от "доказали баг". Заказчик получает не текст "у вас SSRF", а рабочий python-скрипт который это доказывает.',
      inputSchema: JSON.stringify({
        type: 'object',
        required: ['verified_finding'],
        properties: {
          verified_finding: { type: 'object', description: 'Подтверждённый finding от Верификатора' },
          attack_chain: { type: 'object', description: 'Цепочка от Chain Builder (если есть)' },
          tech_profile: { type: 'object', description: 'Стек + WAF от Профилировщика' },
          scope_rules: { type: 'object', description: 'Ограничения от Стража' },
        },
      }, null, 2),
      outputSchema: JSON.stringify({
        type: 'object',
        required: ['poc_script', 'exploit_chain', 'impact_proof'],
        properties: {
          poc_script: { type: 'object', properties: {
            filename: { type: 'string' },
            language: { type: 'string' },
            code: { type: 'string' },
            run_command: { type: 'string', description: 'Команда запуска' },
            dependencies: { type: 'array', items: { type: 'string' } },
          }},
          exploit_chain: { type: 'object', properties: {
            steps: { type: 'array', items: { type: 'object', properties: {
              step: { type: 'number' },
              description: { type: 'string' },
              curl_command: { type: 'string' },
              expected_response: { type: 'string' },
            }}},
            total_steps: { type: 'number' },
            start_privilege: { type: 'string' },
            end_privilege: { type: 'string' },
          }},
          impact_proof: { type: 'object', properties: {
            type: { type: 'string', enum: ['data_structure', 'command_output', 'screenshot_description', 'access_proof'] },
            evidence: { type: 'string' },
            affected_scope: { type: 'string', description: 'Сколько users/records/systems затронуто' },
          }},
        },
      }, null, 2),
    },
  );

  // ═══════════════════════════════════════════
  //  ФАЗА 6 — ОТЧЁТНОСТЬ И ОРКЕСТРАЦИЯ
  // ═══════════════════════════════════════════

  const reportGenerator = makeAgent(
    'Генератор отчёта',
    'Пишет нарратив атаки, не сухой список. PoC-скрипты, шаги воспроизведения, рекомендации по фиксу.',
    'reporting',
  );

  const progressTracker = makeAgent(
    'Трекер прогресса',
    'Память системы: exploration_map, hypothesis_history, mutation_depth, direction_fatigue. Детектирует зацикливание.',
    'orchestration',
  );

  const orchestrator = makeAgent(
    'Оркестратор',
    '3 режима: БЫСТРЫЙ УДАР (low-hanging за 5 мин, 3 LLM-вызова) → ГЛУБОКОЕ ПОГРУЖЕНИЕ (полная модель, pipeline parallelism) → ОХОТА НА 0-DAY (creative mode, бизнес-логика, chain synthesis). Переключает режимы по результатам.',
    'orchestration',
    {
      notes: `СТРАТЕГИЯ ЭФФЕКТИВНОСТИ:

Режим 1 — БЫСТРЫЙ УДАР (Speed Run):
- Лёгкий скан Картографом (30 сек, top-20 endpoints)
- Генератор: 5 low-hanging гипотез (SQLi, XSS, IDOR, SSRF, auth bypass) 
- Crafter+Executor параллельно, БЕЗ Enricher/Verifier
- Цель: первый confirmed за <5 минут
- Пропускаем: Профилировщик, Моделирование, Correlator
- Если 0 confirmed → Режим 2

Режим 2 — ГЛУБОКОЕ ПОГРУЖЕНИЕ (Deep Dive):
- Полная разведка (4 агента параллельно)
- Моделирование (БЛ + Trust + Скорер)
- Pipeline parallelism: Batch N генерируется ПОКА Batch N-1 проверяется
- Correlator работает STREAMING (не ждёт все findings)
- Independent Verifier ТОЛЬКО для high/critical
- Если после 50 гипотез нет critical → Режим 3

Режим 3 — ОХОТА НА 0-DAY (Zero-Day Hunt):
- Генератор в creative mode: novelty > 0.7, ТОЛЬКО бизнес-логика + комбинации
- State Manipulation Tester активен
- Correlator работает на ВСЕХ findings включая info
- Chain Builder ищет composite ≥ high из любых комбинаций
- Мутатор работает агрессивно (depth до 5)

ПЕРЕКЛЮЧЕНИЕ:
- Speed Run: budget ≤ 10 LLM calls, time ≤ 5 min
- Deep Dive: budget ≤ 200 LLM calls, time ≤ 60 min  
- Zero-Day: budget ≤ 500 LLM calls, time ≤ 240 min
- Каждый режим может быть запущен отдельно или последовательно`,
      envVars: {
        INITIAL_MODE: 'speed_run',
        SPEED_RUN_BUDGET_CALLS: '10',
        DEEP_DIVE_BUDGET_CALLS: '200',
        ZEROD_HUNT_BUDGET_CALLS: '500',
        AUTO_ESCALATE: 'true',
      },
    },
  );

  // ═══════════════════════════════════════════
  // ═══════════════════════════════════════════
  //  СВЯЗИ v4 — чистая версия
  //  Каждая связь обоснована. Нет дублей.
  // ═══════════════════════════════════════════

  const conn = (src: string, tgt: string, type: 'data-flow' | 'control-flow' | 'feedback-loop' = 'data-flow') => {
    if (src && tgt) s.addConnection(src, tgt, type);
  };

  // ─────────────────────────────────────────────
  // 1. SCOPE GUARD — первый в цепочке, вето на всё
  // ─────────────────────────────────────────────
  conn(scopeGuard, scopeCartographer, 'control-flow');  // разрешает разведку
  conn(scopeGuard, exploitExecutor, 'control-flow');    // валидирует каждый exploit
  conn(scopeGuard, stateManipTester, 'control-flow');   // валидирует тесты логики
  conn(scopeGuard, pocBuilder, 'control-flow');         // валидирует PoC
  conn(scopeGuard, orchestrator);                       // оркестратор знает границы
  conn(exploitExecutor, scopeGuard, 'feedback-loop');    // лог действий обратно в Guard

  // ─────────────────────────────────────────────
  // 2. РАЗВЕДКА — горизонтальные + в моделирование
  // ─────────────────────────────────────────────
  // Горизонтальные (разведчики кормят друг друга)
  conn(scopeCartographer, techProfiler);         // новые хосты → профилировать
  conn(scopeCartographer, authMapper);           // новые эндпоинты → искать auth
  conn(scopeCartographer, dataFlowTracer);       // новые эндпоинты → трассировать
  conn(authMapper, dataFlowTracer);              // auth endpoints → трассировать через них
  // В моделирование
  conn(scopeCartographer, bizLogicModeler);       // карта → модель БЛ
  conn(scopeCartographer, trustBoundary);         // карта → границы доверия
  conn(techProfiler, attackSurfaceScorer);        // стек → скоринг
  conn(authMapper, bizLogicModeler);              // auth/roles → модель БЛ
  conn(dataFlowTracer, trustBoundary);            // потоки данных → границы
  conn(dataFlowTracer, attackSurfaceScorer);      // reflection points → скоринг
  conn(scopeCartographer, attackSurfaceScorer);   // endpoints → скоринг
  conn(scopeCartographer, sideChannelObserver);   // baseline timings

  // ─────────────────────────────────────────────
  // 3. МОДЕЛИРОВАНИЕ → ГЕНЕРАТОР (через Скорер как агрегатор)
  //   Скорер = агрегатор модели. Он собирает БЛ + Trust + разведку
  //   и формирует единый target_model.
  // ─────────────────────────────────────────────
  conn(bizLogicModeler, attackSurfaceScorer);     // БЛ → агрегатор
  conn(trustBoundary, attackSurfaceScorer);       // trust → агрегатор
  conn(attackSurfaceScorer, hypothesisGenerator); // ЕДИНЫЙ вход модели в Generator
  conn(techProfiler, hypothesisGenerator);        // стек напрямую (версии = специфичные гипотезы)
  conn(bizLogicModeler, stateManipTester);        // workflows → тестер БЛ
  conn(authMapper, stateManipTester);             // роли → тестер БЛ
  conn(bizLogicModeler, crossSignalCorrelator);   // модель → коррелятор (для reachability)
  conn(trustBoundary, crossSignalCorrelator);     // trust → коррелятор

  // ─────────────────────────────────────────────
  // 4. ГИПОТЕЗЫ: внутренние петли
  // ─────────────────────────────────────────────
  conn(hypothesisGenerator, variantMutator);            // проваленные → мутация
  conn(variantMutator, hypothesisGenerator, 'feedback-loop'); // варианты обратно
  conn(exploitExecutor, variantMutator, 'feedback-loop');     // причина провала → мутатор

  // ─────────────────────────────────────────────
  // 5. ГИПОТЕЗЫ → ВЕРИФИКАЦИЯ
  // ─────────────────────────────────────────────
  conn(hypothesisGenerator, parallelPool);               // batch → pool
  conn(parallelPool, payloadCrafter, 'control-flow');    // pool → crafter
  conn(parallelPool, stateManipTester, 'control-flow');  // pool → тестер БЛ
  conn(techProfiler, payloadCrafter);                    // WAF + framework
  conn(authMapper, payloadCrafter);                      // auth tokens
  conn(payloadCrafter, exploitExecutor);                  // payload → execute
  conn(exploitExecutor, sideChannelObserver);             // observe side effects

  // ─────────────────────────────────────────────
  // 6. FEEDBACK ЛУПЫ (3 сигнала обратно в Generator)
  // ─────────────────────────────────────────────
  conn(exploitExecutor, hypothesisGenerator, 'feedback-loop');       // unexpected behavior
  conn(sideChannelObserver, hypothesisGenerator, 'feedback-loop');   // timing/dns anomaly
  conn(crossSignalCorrelator, hypothesisGenerator, 'feedback-loop'); // корреляция → новая гипотеза
  conn(chainBuilder, hypothesisGenerator, 'feedback-loop');          // цепочка A→B → может A→B→C?
  conn(progressTracker, hypothesisGenerator, 'feedback-loop');       // fatigue → сменить вектор

  // ─────────────────────────────────────────────
  // 7. НАХОДКИ → КОРРЕЛЯТОР (непрерывно)
  // ─────────────────────────────────────────────
  conn(exploitExecutor, crossSignalCorrelator);           // confirmed + partial + unexpected
  conn(sideChannelObserver, crossSignalCorrelator);       // anomalies
  conn(stateManipTester, crossSignalCorrelator);          // biz-logic findings

  // ─────────────────────────────────────────────
  // 8. ЦЕПОЧКИ: обогащение → верификация → PoC → chain → дедуп
  // ─────────────────────────────────────────────
  conn(exploitExecutor, findingEnricher);                  // raw finding → enrich
  conn(stateManipTester, findingEnricher);                 // biz-logic finding → enrich
  conn(findingEnricher, independentVerifier);              // enriched → слепая перепроверка
  conn(techProfiler, independentVerifier);                 // стек для перепроверки
  conn(independentVerifier, pocBuilder);                   // verified → собрать PoC
  conn(independentVerifier, chainBuilder);                 // verified → в цепочки
  conn(chainBuilder, pocBuilder);                          // chain → exploit chain PoC
  conn(techProfiler, pocBuilder);                          // стек для PoC
  conn(independentVerifier, deduplicator);                 // verified → дедуп
  conn(chainBuilder, deduplicator);                        // chains → дедуп

  // ─────────────────────────────────────────────
  // 9. ОТЧЁТ
  // ─────────────────────────────────────────────
  conn(deduplicator, reportGenerator);                     // дедуп findings
  conn(pocBuilder, reportGenerator);                       // PoC + exploit chains
  conn(progressTracker, reportGenerator);                  // coverage + непроверенное

  // ─────────────────────────────────────────────
  // 10. ОБНОВЛЯТОР РАЗВЕДКИ (delta-scan)
  // ─────────────────────────────────────────────
  conn(exploitExecutor, reconRefresher, 'feedback-loop');  // находки → перескан
  conn(reconRefresher, scopeCartographer, 'control-flow'); // delta → карта
  conn(reconRefresher, techProfiler, 'control-flow');      // delta → стек
  conn(reconRefresher, attackSurfaceScorer);               // новые данные → rescore

  // ─────────────────────────────────────────────
  // 11. ОРКЕСТРАЦИЯ
  //   Трекер собирает ВСЁ → Оркестратор принимает решения
  //   Прямой вход ТОЛЬКО от Коррелятора (срочный сигнал)
  // ─────────────────────────────────────────────
  // Входы Трекера
  conn(exploitExecutor, progressTracker);
  conn(variantMutator, progressTracker);
  conn(stateManipTester, progressTracker);
  conn(independentVerifier, progressTracker);
  conn(crossSignalCorrelator, progressTracker);
  conn(chainBuilder, progressTracker);
  conn(pocBuilder, progressTracker);
  // Трекер → Оркестратор
  conn(progressTracker, orchestrator);
  // Срочный сигнал: АСАП-корреляция
  conn(crossSignalCorrelator, orchestrator);               // chain found → переключить фокус
  // Оркестратор → управляет
  conn(orchestrator, hypothesisGenerator, 'control-flow');  // режим + фокус
  conn(orchestrator, parallelPool, 'control-flow');         // слоты + приоритеты
  conn(orchestrator, reconRefresher, 'control-flow');       // когда перескан
  conn(orchestrator, reportGenerator, 'control-flow');      // когда отчёт

  const finalState = useStore.getState();
  (window as any).__artexDebug = { agents: finalState.agents.length, connections: finalState.connections.length };
  console.log('[ARtex v4] Загружено:', finalState.agents.length, 'агентов,', finalState.connections.length, 'связей');
}
