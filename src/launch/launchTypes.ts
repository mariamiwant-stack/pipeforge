/* ──────────────────────────────────────────────
   Launch config types — всё что нужно перед запуском
   ────────────────────────────────────────────── */

export interface TargetCredential {
  role: string;
  login: string;
  password: string;
  token: string;
}

export interface TargetConfig {
  primaryUrl: string;
  additionalUrls: string[];
  targetType: 'web_app' | 'api_only' | 'mobile_backend' | 'full_infra';
  sourceAccess: boolean;
  sourceRepo: string;
  credentials: TargetCredential[];
  knownTechStack: string;
  knownWaf: string;
  apiDocsUrl: string;
}

export interface ScopeConfig {
  whitelist: string[];
  blacklist: string[];
  allowedActions: {
    passiveRecon: boolean;
    activeScan: boolean;
    authTesting: boolean;
    injectionTesting: boolean;
    exploitPoc: boolean;
    exploitFull: boolean;
    dataExtractionProof: boolean;
    destructiveActions: boolean;
  };
  hitlRequiredFor: string[];
  rateLimitRps: number;
  maxLoginAttemptsPerAccount: number;
  timeWindow: {
    enabled: boolean;
    start: string;
    end: string;
    timezone: string;
  };
  specialRules: string;
}

export interface StrategyConfig {
  initialMode: 'speed_run' | 'deep_dive' | 'zero_day_hunt';
  autoEscalate: boolean;
  priorityClasses: string[];
  focusEndpoints: string[];
  maxMutationDepth: number;
  minNovelty: number;
}

export interface BudgetConfig {
  maxLlmCalls: number;
  maxTimeMinutes: number;
  maxRequestsToTarget: number;
  maxOpusCalls: number;
  maxGpt4oCalls: number;
  stopOnFirstCritical: boolean;
  stopOnFindingsCount: number;
  parallelExecutorSlots: number;
  parallelReconWorkers: number;
}

export interface ModelsConfig {
  hypothesisGenerator: string;
  crossSignalCorrelator: string;
  orchestrator: string;
  payloadCrafter: string;
  exploitExecutor: string;
  independentVerifier: string;
  pocBuilder: string;
  reportGenerator: string;
  scopeGuard: string;
  progressTracker: string;
  default: string;
  openaiApiKey: string;
  anthropicApiKey: string;
  localEndpoint: string;
}

export interface ToolsConfig {
  recon: { nmap: boolean; subfinder: boolean; httpx: boolean; gospider: boolean; wappalyzer: boolean; nuclei: boolean };
  exploitation: { httpClient: boolean; headlessBrowser: boolean; sqlmap: boolean };
  observation: { collaboratorServer: string; timingPrecisionMs: number };
  proxy: { enabled: boolean; url: string; logAllTraffic: boolean };
}

export interface ReportConfig {
  format: 'markdown' | 'html' | 'pdf' | 'json';
  language: 'ru' | 'en';
  include: {
    executiveSummary: boolean;
    technicalDetails: boolean;
    pocScripts: boolean;
    curlCommands: boolean;
    remediationAdvice: boolean;
    uncheckedHypotheses: boolean;
    coverageMap: boolean;
    cleanupSteps: boolean;
  };
  outputPath: string;
  notifyEmail: string;
  webhookUrl: string;
}

export interface NotificationsConfig {
  onCriticalFound: boolean;
  onChainFound: boolean;
  onBudget80Percent: boolean;
  onModeSwitch: boolean;
  onScopeViolationAttempt: boolean;
  telegramBotToken: string;
  telegramChatId: string;
  slackWebhook: string;
  email: string;
}

export interface LaunchConfig {
  target: TargetConfig;
  scope: ScopeConfig;
  strategy: StrategyConfig;
  budget: BudgetConfig;
  models: ModelsConfig;
  tools: ToolsConfig;
  reporting: ReportConfig;
  notifications: NotificationsConfig;
}

// ── Defaults ──
export const DEFAULT_LAUNCH_CONFIG: LaunchConfig = {
  target: {
    primaryUrl: '',
    additionalUrls: [],
    targetType: 'web_app',
    sourceAccess: false,
    sourceRepo: '',
    credentials: [],
    knownTechStack: '',
    knownWaf: '',
    apiDocsUrl: '',
  },
  scope: {
    whitelist: [],
    blacklist: [],
    allowedActions: {
      passiveRecon: true,
      activeScan: true,
      authTesting: true,
      injectionTesting: true,
      exploitPoc: true,
      exploitFull: false,
      dataExtractionProof: true,
      destructiveActions: false,
    },
    hitlRequiredFor: ['exploitPoc', 'dataExtractionProof'],
    rateLimitRps: 50,
    maxLoginAttemptsPerAccount: 3,
    timeWindow: { enabled: false, start: '22:00', end: '06:00', timezone: 'Europe/Moscow' },
    specialRules: '',
  },
  strategy: {
    initialMode: 'deep_dive',
    autoEscalate: true,
    priorityClasses: ['auth_bypass', 'business_logic', 'injection', 'idor', 'ssrf', 'race_condition', 'configuration'],
    focusEndpoints: [],
    maxMutationDepth: 5,
    minNovelty: 0.3,
  },
  budget: {
    maxLlmCalls: 200,
    maxTimeMinutes: 60,
    maxRequestsToTarget: 10000,
    maxOpusCalls: 40,
    maxGpt4oCalls: 150,
    stopOnFirstCritical: false,
    stopOnFindingsCount: 0,
    parallelExecutorSlots: 5,
    parallelReconWorkers: 4,
  },
  models: {
    hypothesisGenerator: 'claude-opus-4',
    crossSignalCorrelator: 'claude-opus-4',
    orchestrator: 'gpt-4o',
    payloadCrafter: 'gpt-4o',
    exploitExecutor: 'gpt-4o',
    independentVerifier: 'claude-sonnet-4',
    pocBuilder: 'gpt-4o',
    reportGenerator: 'claude-sonnet-4',
    scopeGuard: 'gpt-4o-mini',
    progressTracker: 'gpt-4o-mini',
    default: 'gpt-4o',
    openaiApiKey: '',
    anthropicApiKey: '',
    localEndpoint: '',
  },
  tools: {
    recon: { nmap: true, subfinder: true, httpx: true, gospider: true, wappalyzer: true, nuclei: false },
    exploitation: { httpClient: true, headlessBrowser: true, sqlmap: false },
    observation: { collaboratorServer: '', timingPrecisionMs: 10 },
    proxy: { enabled: false, url: 'http://127.0.0.1:8080', logAllTraffic: true },
  },
  reporting: {
    format: 'markdown',
    language: 'ru',
    include: {
      executiveSummary: true,
      technicalDetails: true,
      pocScripts: true,
      curlCommands: true,
      remediationAdvice: true,
      uncheckedHypotheses: true,
      coverageMap: true,
      cleanupSteps: true,
    },
    outputPath: './reports/',
    notifyEmail: '',
    webhookUrl: '',
  },
  notifications: {
    onCriticalFound: true,
    onChainFound: true,
    onBudget80Percent: true,
    onModeSwitch: true,
    onScopeViolationAttempt: true,
    telegramBotToken: '',
    telegramChatId: '',
    slackWebhook: '',
    email: '',
  },
};

// Validation
export function validateConfig(c: LaunchConfig): string[] {
  const errors: string[] = [];
  if (!c.target.primaryUrl.trim()) errors.push('Укажите URL цели');
  if (c.scope.whitelist.length === 0) errors.push('Добавьте хотя бы один домен в whitelist');
  if (!c.models.openaiApiKey && !c.models.anthropicApiKey && !c.models.localEndpoint) {
    errors.push('Укажите хотя бы один API-ключ или локальный endpoint');
  }
  if (c.budget.maxLlmCalls < 5) errors.push('Минимум 5 LLM-вызовов');
  if (c.budget.maxTimeMinutes < 1) errors.push('Минимум 1 минута');
  if (c.budget.parallelExecutorSlots < 1 || c.budget.parallelExecutorSlots > 20) {
    errors.push('Параллельных слотов: от 1 до 20');
  }
  return errors;
}
