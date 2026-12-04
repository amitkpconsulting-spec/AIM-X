import { 
  LocalAIEndpointConfig, 
  LocalEndpointHealthCheck, 
  AIAssistRequest, 
  AIAssistResponse,
  AIProviderType
} from '../types';
import { 
  DEFAULT_AI_CONFIG, 
  generateOfflineSampleDraft,
  generateOfflineRefinedDraft,
  generateOfflineRephrasedDraft,
  generateOfflineExpandedDraft,
  generateOfflineRiskMitigationStrategy
} from '../data/aiEndpoints';

export interface AIMitigationResponse {
  success: boolean;
  strategy: {
    executiveSummary: string;
    phase1QuickWins: string[];
    phase2Architecture: string[];
    phase3ContinuousMonitoring: string[];
    cmmiProcessAreaGuidance: string;
    estimatedRiskReduction: string;
  };
  providerUsed: AIProviderType | string;
  modelUsed: string;
  latencyMs: number;
  source: 'local_runner' | 'gemini_api' | 'offline_catalog_engine';
}

const STORAGE_KEY = 'aismm_local_ai_config';

export class AIService {
  /**
   * Read config from localStorage or fallback to defaults
   */
  public static getConfig(): LocalAIEndpointConfig {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...DEFAULT_AI_CONFIG,
          ...parsed,
          endpoints: {
            ...DEFAULT_AI_CONFIG.endpoints,
            ...(parsed.endpoints || {})
          }
        };
      }
    } catch (e) {
      console.warn('Failed to load AI config from localStorage, using default.', e);
    }
    return DEFAULT_AI_CONFIG;
  }

  /**
   * Save config to localStorage
   */
  public static saveConfig(config: LocalAIEndpointConfig): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch (e) {
      console.warn('Failed to save AI config to localStorage.', e);
    }
  }

  /**
   * Toggle AI assist on/off
   */
  public static setAIAssistEnabled(enabled: boolean): LocalAIEndpointConfig {
    const config = this.getConfig();
    config.aiAssistEnabled = enabled;
    this.saveConfig(config);
    return config;
  }

  /**
   * Change active provider
   */
  public static setActiveProvider(provider: AIProviderType): LocalAIEndpointConfig {
    const config = this.getConfig();
    config.activeProvider = provider;
    this.saveConfig(config);
    return config;
  }

  /**
   * Fetch health status of local endpoints
   */
  public static async fetchHealth(): Promise<{ endpoints: LocalEndpointHealthCheck[]; activeCount: number; timestamp: string }> {
    const config = this.getConfig();
    const customUrl = encodeURIComponent(config.endpoints.custom?.baseUrl || 'http://localhost:8080/v1/models');
    try {
      const res = await fetch(`/api/ai/health?customUrl=${customUrl}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Backend /api/ai/health unreachable, constructing fallback status');
    }

    // Offline fallback health response
    return {
      timestamp: new Date().toISOString(),
      activeCount: 1,
      endpoints: [
        {
          provider: 'offline_heuristic',
          name: 'Air-Gapped Catalog Engine',
          endpointUrl: 'local://catalog-engine',
          status: 'online',
          latencyMs: 1,
          detectedModels: ['embedded-aismm-v3'],
          checkedAt: new Date().toISOString()
        }
      ]
    };
  }

  /**
   * Execute Note Assist action (sample, refine, rephrase, expand)
   */
  public static async executeAssist(req: AIAssistRequest): Promise<AIAssistResponse> {
    const config = this.getConfig();
    const provider = req.provider || config.activeProvider || 'ollama';
    const endpointSetting = config.endpoints[provider];

    // For 'sample' action, we can generate immediately offline with 0ms latency
    if (req.action === 'sample') {
      const resultText = generateOfflineSampleDraft({
        id: req.controlId,
        name: req.controlName,
        category: req.controlCategory,
        level: req.controlLevel,
        description: req.controlDescription,
        smartGuidance: req.smartGuidance,
        externalRefs: req.externalRefs
      });

      return {
        success: true,
        action: 'sample',
        resultText,
        providerUsed: 'offline_heuristic',
        modelUsed: 'catalog-sample-generator',
        latencyMs: 1,
        source: 'offline_catalog_engine'
      };
    }

    // If active provider is offline heuristic, execute deterministically
    if (provider === 'offline_heuristic') {
      const controlData = {
        id: req.controlId,
        name: req.controlName,
        category: req.controlCategory,
        level: req.controlLevel,
        description: req.controlDescription,
        smartGuidance: req.smartGuidance,
        externalRefs: req.externalRefs
      };

      let resultText = '';
      if (req.action === 'refine') {
        resultText = generateOfflineRefinedDraft(req.currentDraft, controlData);
      } else if (req.action === 'rephrase') {
        resultText = generateOfflineRephrasedDraft(req.currentDraft, controlData);
      } else {
        resultText = generateOfflineExpandedDraft(req.currentDraft, controlData);
      }

      return {
        success: true,
        action: req.action,
        resultText,
        providerUsed: 'offline_heuristic',
        modelUsed: 'embedded-aismm-v3',
        latencyMs: 2,
        source: 'offline_catalog_engine'
      };
    }

    // Attempt to call server proxy
    try {
      const res = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...req,
          provider,
          modelName: endpointSetting?.model,
          customEndpointUrl: config.endpoints.custom?.chatRoute
        })
      });

      if (res.ok) {
        const data = await res.json();
        return data;
      }
    } catch (err: any) {
      console.warn('[AIService] Backend proxy call failed, falling back client-side:', err);
    }

    // Client-side offline fallback if server failed
    const controlData = {
      id: req.controlId,
      name: req.controlName,
      category: req.controlCategory,
      level: req.controlLevel,
      description: req.controlDescription,
      smartGuidance: req.smartGuidance,
      externalRefs: req.externalRefs
    };

    let resultText = '';
    if (req.action === 'refine') {
      resultText = generateOfflineRefinedDraft(req.currentDraft, controlData);
    } else if (req.action === 'rephrase') {
      resultText = generateOfflineRephrasedDraft(req.currentDraft, controlData);
    } else {
      resultText = generateOfflineExpandedDraft(req.currentDraft, controlData);
    }

    return {
      success: true,
      action: req.action,
      resultText,
      providerUsed: 'offline_heuristic',
      modelUsed: 'embedded-aismm-v3',
      latencyMs: 5,
      source: 'offline_catalog_engine'
    };
  }

  /**
   * Generate AI-powered mitigation strategy for a risk node / category
   */
  public static async generateMitigationStrategy(params: {
    categoryCode: string;
    categoryName: string;
    domain: string;
    currentScore: number;
    targetLevel: number;
    impact: number;
    likelihood: number;
    riskScore: number;
    riskTier: string;
    gaps: { id: string; name: string; level: number; severity: string; specificGuidance?: string }[];
    industrySector?: string;
    provider?: AIProviderType;
  }): Promise<AIMitigationResponse> {
    const config = this.getConfig();
    const provider = params.provider || config.activeProvider || 'ollama';
    const endpointSetting = config.endpoints[provider];

    // If offline heuristic selected directly
    if (provider === 'offline_heuristic') {
      const offlineStrategy = generateOfflineRiskMitigationStrategy(params);
      return {
        success: true,
        strategy: offlineStrategy,
        providerUsed: 'offline_heuristic',
        modelUsed: 'embedded-aismm-v3',
        latencyMs: 3,
        source: 'offline_catalog_engine'
      };
    }

    // Try backend proxy
    try {
      const res = await fetch('/api/ai/mitigate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...params,
          provider,
          modelName: endpointSetting?.model,
          customEndpointUrl: config.endpoints.custom?.chatRoute
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data && data.strategy) {
          return data;
        }
      }
    } catch (err) {
      console.warn('[AIService] Backend /api/ai/mitigate unreachable, using offline generator:', err);
    }

    // Fallback to offline heuristic
    const offlineStrategy = generateOfflineRiskMitigationStrategy(params);
    return {
      success: true,
      strategy: offlineStrategy,
      providerUsed: 'offline_heuristic',
      modelUsed: 'embedded-aismm-v3',
      latencyMs: 12,
      source: 'offline_catalog_engine'
    };
  }
}

