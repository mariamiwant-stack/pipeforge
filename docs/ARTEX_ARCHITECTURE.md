# ARtex 0-Day Hunter v4 — Final Architecture

## Статистика
- **25 агентов**
- **74 связи** (data-flow + feedback-loop + control-flow)
- **8 фаз** (Разведка, Моделирование, Гипотезы, Верификация, Цепочки, Отчётность, Оркестрация)
- **3 режима** (Быстрый удар / Глубокое погружение / Охота на 0-day)
- **5 feedback loops** в Generator (Executor, Observer, Correlator, ChainBuilder, Tracker)
- **0 дублей** — каждая связь обоснована

## 25 агентов

### РАЗВЕДКА (5)
| # | Агент | Роль | Входы | Выходы |
|---|---|---|---|---|
| 1 | Картограф периметра | Домены, порты, эндпоинты | ScopeGuard | →TechProfiler, →AuthMapper, →DataFlowTracer, →BizLogic, →Trust, →Scorer, →SideChannel |
| 2 | Профилировщик стека | Фреймворки, WAF, CVE | ←Картограф | →Scorer, →Generator, →Crafter, →Verifier, →PoCBuilder |
| 3 | Маппер аутентификации | Auth endpoints, токены, RBAC | ←Картограф | →BizLogic, →DataFlow, →StateTester, →Crafter |
| 4 | Трассировщик данных | Data flows, reflections, trust crossings | ←Картограф, ←Auth | →Trust, →Scorer |
| 5 | Обновлятор разведки | Delta-scan после находок | ←Executor(fb), ←Orchestrator(ctrl) | →Картограф(ctrl), →TechProfiler(ctrl), →Scorer |

### МОДЕЛИРОВАНИЕ (3)
| # | Агент | Роль | Входы | Выходы |
|---|---|---|---|---|
| 6 | Моделировщик бизнес-логики | Workflows, state machines | ←Картограф, ←Auth | →Scorer(агрегатор), →StateTester, →Correlator |
| 7 | Анализатор границ доверия | Trust boundary graph | ←Картограф, ←DataFlow | →Scorer(агрегатор), →Correlator |
| 8 | Скорер поверхности атаки | **АГРЕГАТОР модели** + ranked hot spots | ←TechProfiler, ←DataFlow, ←Картограф, ←BizLogic, ←Trust | →Generator (единый target_model) |

### ГИПОТЕЗЫ (3)
| # | Агент | Роль | Входы | Выходы |
|---|---|---|---|---|
| 9 | ★ Генератор гипотез (Opus) | ЯДРО: hypothesis-driven | ←Scorer(модель), ←TechProfiler(стек), 5×feedback | →Mutator, →ParallelPool |
| 10 | Мутатор вариантов | Мутация с причиной провала | ←Generator, ←Executor(fb: причина) | →Generator(fb), →Tracker |
| 11 | ★ Коррелятор сигналов (Opus) | info+low=critical chains | ←Executor, ←Observer, ←StateTester, ←BizLogic, ←Trust | →Generator(fb), →Tracker, →Orchestrator(срочный) |

### ВЕРИФИКАЦИЯ (5)
| # | Агент | Роль | Входы | Выходы |
|---|---|---|---|---|
| 12 | Пул параллельного исполнения | N слотов одновременно | ←Generator(batch), ←Orchestrator(ctrl) | →Crafter(ctrl), →StateTester(ctrl) |
| 13 | Крафтер пэйлоадов | Кастомные payload | ←Pool(ctrl), ←TechProfiler, ←Auth | →Executor |
| 14 | Исполнитель проверок | Execute + HITL | ←Crafter, ←ScopeGuard(ctrl) | →Observer, →Generator(fb), →Mutator(fb), →Correlator, →Enricher, →Tracker, →Refresher(fb), →ScopeGuard(fb) |
| 15 | Наблюдатель побочных каналов | Timing, DNS, response diff | ←Executor, ←Картограф(baseline) | →Generator(fb), →Correlator |
| 16 | Тестировщик бизнес-логики | State manipulation | ←Pool(ctrl), ←BizLogic, ←Auth, ←ScopeGuard(ctrl) | →Correlator, →Enricher, →Tracker |

### ЦЕПОЧКИ (5)
| # | Агент | Роль | Входы | Выходы |
|---|---|---|---|---|
| 17 | Обогатитель находок | CVSS, CWE, impact | ←Executor, ←StateTester | →Verifier |
| 18 | Независимый верификатор | Слепая перепроверка | ←Enricher, ←TechProfiler | →PoCBuilder, →ChainBuilder, →Dedup, →Tracker |
| 19 | Сборщик PoC/Эксплоитов | Python PoC + exploit chain + impact proof | ←Verifier, ←ChainBuilder, ←TechProfiler, ←ScopeGuard(ctrl) | →Report, →Tracker |
| 20 | Строитель цепочек | Attack paths, composite severity | ←Verifier | →PoCBuilder, →Dedup, →Generator(fb: расширение), →Tracker |
| 21 | Дедупликатор | Root cause grouping | ←Verifier, ←ChainBuilder | →Report |

### ОТЧЁТНОСТЬ + ОРКЕСТРАЦИЯ (4)
| # | Агент | Роль | Входы | Выходы |
|---|---|---|---|---|
| 22 | Генератор отчёта | Нарратив + PoC + cleanup steps | ←Dedup, ←PoCBuilder, ←Tracker, ←Orchestrator(ctrl) | Финальный артефакт |
| 23 | Трекер прогресса | Память, coverage, fatigue | ←Executor, ←Mutator, ←StateTester, ←Verifier, ←Correlator, ←ChainBuilder, ←PoCBuilder | →Orchestrator, →Generator(fb), →Report |
| 24 | Оркестратор | 3 режима, стратегия, бюджет | ←Tracker, ←Correlator(срочный), ←ScopeGuard | →Generator(ctrl), →Pool(ctrl), →Refresher(ctrl), →Report(ctrl) |
| 25 | Страж скоупа | ВЕТО, scope enforcement, HITL | Scope document (вход от человека) | →Картограф(ctrl), →Executor(ctrl), →StateTester(ctrl), →PoCBuilder(ctrl), →Orchestrator |

## 74 связи по секциям

| Секция | Связей | Назначение |
|---|---|---|
| Scope Guard | 6 | Вето на каждое действие + лог обратно |
| Разведка горизонтальные | 4 | Разведчики кормят друг друга |
| Разведка → Моделирование | 8 | Сырые данные → модель + baseline |
| Моделирование → Генератор | 8 | Агрегированная модель + стек + БЛ → тестер/коррелятор |
| Гипотезы внутренние | 3 | Generator ↔ Mutator + причина провала |
| Гипотезы → Верификация | 7 | Pool → Crafter → Executor → Observer |
| Feedback лупы | 5 | 5 каналов обратно в Generator |
| Находки → Коррелятор | 3 | Executor + Observer + StateTester → Correlator |
| Цепочки pipeline | 10 | Enricher → Verifier → PoC → Chain → Dedup |
| Отчёт | 3 | Dedup + PoC + Tracker → Report |
| Обновлятор разведки | 4 | Delta-scan цикл |
| Оркестрация | 13 | Tracker inputs + Tracker→Orch + urgent + 4 controls |
| **ИТОГО** | **74** | |

## Критический путь (от input до 0-day)

```
Scope document → ScopeGuard
                    ↓
Картограф → TechProfiler → Scorer(агрегатор) → Generator(Opus)
         → AuthMapper  ↗                           ↓
         → DataFlow   ↗                       ParallelPool
         → BizLogic  → Trust ↗                  ↓        ↓
                                           Crafter   StateTester
                                              ↓
                                           Executor ←→ ScopeGuard
                                           ↓    ↓    ↓
                                    Observer  Correlator  Enricher
                                       ↓          ↓         ↓
                                    Generator  Generator  Verifier
                                    (feedback) (feedback)    ↓
                                                          PoCBuilder
                                                             ↓
                                              ChainBuilder → Report
```
