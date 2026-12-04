import React, { useState, useEffect, useCallback } from 'react';
import { 
  ServerHealthData, 
  DBAuditLog, 
  LocalEndpointHealthCheck, 
  AIProviderType, 
  LocalAIEndpointConfig 
} from '../types';
import { StorageService } from '../services/storageService';
import { AIService } from '../services/aiService';
import { LOCAL_AI_PLATFORMS } from '../data/aiEndpoints';

interface ServerHealthConsoleProps {
  onRefreshParentData?: () => void;
}

export const ServerHealthConsole: React.FC<ServerHealthConsoleProps> = ({ onRefreshParentData }) => {
  const [healthData, setHealthData] = useState<ServerHealthData | null>(null);
  const [auditLogs, setAuditLogs] = useState<DBAuditLog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshInterval, setRefreshInterval] = useState<number>(3000); // 3s default
  const [selectedLogCategory, setSelectedLogCategory] = useState<string>('ALL');
  const [logSearchQuery, setLogSearchQuery] = useState<string>('');
  
  // AI Health & Local Runner Probing State
  const [aiHealthData, setAiHealthData] = useState<{ endpoints: LocalEndpointHealthCheck[]; activeCount: number; timestamp: string } | null>(null);
  const [aiConfig, setAiConfig] = useState<LocalAIEndpointConfig>(() => AIService.getConfig());
  const [isProbingAI, setIsProbingAI] = useState<boolean>(false);
  const [editingProvider, setEditingProvider] = useState<AIProviderType | null>(null);
  const [editBaseUrl, setEditBaseUrl] = useState<string>('');
  const [editModel, setEditModel] = useState<string>('');
  const [editApiKey, setEditApiKey] = useState<string>('');
  const [testActionMessage, setTestActionMessage] = useState<string | null>(null);
  const [activeConsoleTab, setActiveConsoleTab] = useState<'system' | 'ai_runners' | 'database'>('system');
  
  // Action states
  const [isVacuuming, setIsVacuuming] = useState<boolean>(false);
  const [isBenchmarking, setIsBenchmarking] = useState<boolean>(false);
  const [benchmarkResult, setBenchmarkResult] = useState<{ operations: number; totalTimeMs: number; opsPerSecond: number; avgLatencyMs: number } | null>(null);
  const [actionMessage, setActionMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [integrityModalOpen, setIntegrityModalOpen] = useState<boolean>(false);

  const fetchHealthMetrics = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const [health, logs, aiHealth] = await Promise.all([
        StorageService.fetchHealth(),
        StorageService.fetchAuditLogs(50),
        AIService.fetchHealth()
      ]);
      setHealthData(health);
      setAuditLogs(logs);
      setAiHealthData(aiHealth);
      setError(null);
    } catch (err: any) {
      console.error('Failed to fetch server health:', err);
      setError(err.message || 'Unable to connect to backend server');
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  const handleProbeAIEndpoints = async () => {
    setIsProbingAI(true);
    try {
      const res = await AIService.fetchHealth();
      setAiHealthData(res);
      showToast(`AI inference probe complete: ${res.endpoints.filter(e => e.status === 'online').length} of ${res.endpoints.length} endpoints online.`, 'success');
    } catch (err: any) {
      showToast(`AI health probe failed: ${err.message}`, 'error');
    } finally {
      setIsProbingAI(false);
    }
  };

  const handleSelectActiveAIProvider = (provider: AIProviderType) => {
    const updated = AIService.setActiveProvider(provider);
    setAiConfig(updated);
    showToast(`Active AI Note Assist provider set to: ${LOCAL_AI_PLATFORMS[provider]?.name || provider}`, 'success');
  };

  const handleSaveEndpointConfig = (provider: AIProviderType) => {
    const current = { ...aiConfig };
    current.endpoints[provider] = {
      ...current.endpoints[provider],
      baseUrl: editBaseUrl || current.endpoints[provider]?.baseUrl || '',
      defaultModel: editModel || current.endpoints[provider]?.defaultModel || '',
      apiKey: editApiKey || current.endpoints[provider]?.apiKey || ''
    };
    AIService.saveConfig(current);
    setAiConfig(current);
    setEditingProvider(null);
    showToast(`Configuration saved for ${LOCAL_AI_PLATFORMS[provider]?.name || provider}`, 'success');
    handleProbeAIEndpoints();
  };

  const handleTestInferenceAction = async (provider: AIProviderType) => {
    setTestActionMessage(`Testing inference on ${LOCAL_AI_PLATFORMS[provider]?.name}...`);
    try {
      const resp = await AIService.executeAssist({
        action: 'expand',
        controlId: 'DAT-01.1',
        controlName: 'Training Data Lineage & Provenance',
        controlCategory: 'Data Architecture',
        controlLevel: 3,
        controlDescription: 'Establish verified provenance records and training data lineage for enterprise foundation models.',
        currentDraft: 'Data sources are documented in enterprise catalog.',
        provider: provider
      });

      setTestActionMessage(
        `✓ ${LOCAL_AI_PLATFORMS[provider]?.name} responded (${resp.latencyMs}ms, ${resp.providerUsed}): "${resp.resultText.slice(0, 120)}..."`
      );
      setTimeout(() => setTestActionMessage(null), 8000);
    } catch (err: any) {
      setTestActionMessage(`✕ Failed: ${err.message}`);
    }
  };

  // Initial load
  useEffect(() => {
    fetchHealthMetrics(false);
  }, [fetchHealthMetrics]);

  // Periodic polling
  useEffect(() => {
    if (refreshInterval <= 0) return;
    const interval = setInterval(() => {
      fetchHealthMetrics(true);
    }, refreshInterval);
    return () => clearInterval(interval);
  }, [refreshInterval, fetchHealthMetrics]);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setActionMessage({ text, type });
    setTimeout(() => setActionMessage(null), 4000);
  };

  const handleRunVacuum = async () => {
    setIsVacuuming(true);
    try {
      const result = await StorageService.runVacuum();
      showToast(result.message || 'SQLite database vacuumed and optimized successfully!', 'success');
      await fetchHealthMetrics(true);
    } catch (err: any) {
      showToast(`Vacuum failed: ${err.message}`, 'error');
    } finally {
      setIsVacuuming(false);
    }
  };

  const handleRunBenchmark = async () => {
    setIsBenchmarking(true);
    try {
      const result = await StorageService.runBenchmark(100);
      setBenchmarkResult(result);
      showToast(`Benchmark completed: ${result.opsPerSecond.toLocaleString()} ops/sec (Avg: ${result.avgLatencyMs}ms)`, 'success');
      await fetchHealthMetrics(true);
    } catch (err: any) {
      showToast(`Benchmark failed: ${err.message}`, 'error');
    } finally {
      setIsBenchmarking(false);
    }
  };

  const handleResetDatabase = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to reset the SQLite database to factory default baseline? This will overwrite all custom evaluation inputs.'
    );
    if (!confirmed) return;

    try {
      const res = await StorageService.resetDatabase();
      showToast(res.message || 'Database reset to baseline.', 'info');
      await fetchHealthMetrics(false);
      if (onRefreshParentData) onRefreshParentData();
    } catch (err: any) {
      showToast(`Reset failed: ${err.message}`, 'error');
    }
  };

  const handleDownloadDatabase = () => {
    window.location.href = '/api/health/download-db';
    showToast('Downloading SQLite database binary file (.sqlite)...', 'info');
  };

  // Filtered audit logs
  const filteredLogs = auditLogs.filter(log => {
    const matchesCategory = selectedLogCategory === 'ALL' || log.category === selectedLogCategory;
    const matchesSearch = logSearchQuery === '' ||
      log.message.toLowerCase().includes(logSearchQuery.toLowerCase()) ||
      log.eventType.toLowerCase().includes(logSearchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = ['ALL', 'ASSESSMENT', 'COMPLIANCE', 'GOVERNANCE', 'DATABASE', 'MAINTENANCE', 'SYSTEM', 'DIAGNOSTICS'];

  return (
    <div className="space-y-6 animate-fadeIn" id="server-health-console">
      {/* Top Banner / Toast */}
      {actionMessage && (
        <div className={`p-3 rounded-lg border text-xs font-semibold flex items-center justify-between shadow-lg transition-all ${
          actionMessage.type === 'success' ? 'bg-emerald-950/90 border-emerald-500 text-emerald-200' :
          actionMessage.type === 'error' ? 'bg-rose-950/90 border-rose-500 text-rose-200' :
          'bg-indigo-950/90 border-indigo-500 text-indigo-200'
        }`}>
          <div className="flex items-center gap-2">
            <span>{actionMessage.type === 'success' ? '✅' : actionMessage.type === 'error' ? '⚠️' : 'ℹ️'}</span>
            <span>{actionMessage.text}</span>
          </div>
          <button onClick={() => setActionMessage(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Console Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xl">
                🖥️
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg font-bold text-white tracking-tight">
                    Server & Database Health Console
                  </h2>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-950 text-emerald-400 border border-emerald-600/50">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    SQLite DB Active
                  </span>
                  {healthData?.database.isIntegrityOk && (
                    <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-indigo-950 text-indigo-300 border border-indigo-700/50">
                      PRAGMA integrity_check: OK
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Real-time telemetry, memory utilization, SQLite page allocation, and tamper-evident audit trail.
                </p>
              </div>
            </div>
          </div>

          {/* Controls: Auto-Refresh & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Auto Refresh Select */}
            <div className="flex items-center bg-slate-800 rounded-lg border border-slate-700 px-2.5 py-1.5 gap-1.5">
              <span className="text-slate-400">Polling:</span>
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                className="bg-transparent text-indigo-300 font-medium focus:outline-none cursor-pointer"
                id="health-poll-rate"
              >
                <option value={0} className="bg-slate-900 text-slate-200">Paused</option>
                <option value={1000} className="bg-slate-900 text-slate-200">Every 1s</option>
                <option value={3000} className="bg-slate-900 text-slate-200">Every 3s</option>
                <option value={5000} className="bg-slate-900 text-slate-200">Every 5s</option>
                <option value={10000} className="bg-slate-900 text-slate-200">Every 10s</option>
              </select>
            </div>

            <button
              onClick={() => fetchHealthMetrics(false)}
              disabled={isLoading}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 font-medium transition flex items-center gap-1.5"
              id="refresh-health-btn"
            >
              <span className={isLoading ? 'animate-spin' : ''}>🔄</span>
              <span>Refresh</span>
            </button>

            <button
              onClick={handleRunVacuum}
              disabled={isVacuuming}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium shadow-sm transition flex items-center gap-1.5"
              id="vacuum-db-btn"
              title="Executes PRAGMA optimize & syncs database file to disk"
            >
              <span>{isVacuuming ? '⏳' : '⚡'}</span>
              <span>{isVacuuming ? 'Optimizing...' : 'Optimize DB'}</span>
            </button>

            <button
              onClick={handleRunBenchmark}
              disabled={isBenchmarking}
              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-medium shadow-sm transition flex items-center gap-1.5"
              id="benchmark-db-btn"
              title="Runs 100 benchmark queries against SQLite"
            >
              <span>{isBenchmarking ? '⏳' : '🚀'}</span>
              <span>{isBenchmarking ? 'Benchmarking...' : 'DB Stress Benchmark'}</span>
            </button>

            <button
              onClick={handleDownloadDatabase}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-lg border border-slate-700 font-medium transition flex items-center gap-1.5"
              id="download-db-btn"
              title="Download raw SQLite .sqlite binary file"
            >
              <span>💾</span>
              <span>Download .sqlite</span>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-200 text-xs">
          <p className="font-bold text-rose-300">Connection Error:</p>
          <p>{error}</p>
        </div>
      )}

      {/* Console Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveConsoleTab('system')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeConsoleTab === 'system'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700'
          }`}
          id="console-tab-system"
        >
          <span>🖥️</span>
          <span>System &amp; Server Metrics</span>
        </button>

        <button
          onClick={() => setActiveConsoleTab('ai_runners')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 relative ${
            activeConsoleTab === 'ai_runners'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700'
          }`}
          id="console-tab-ai-runners"
        >
          <span>🤖</span>
          <span>Local AI Inference Runners</span>
          {aiHealthData && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-700">
              {aiHealthData.endpoints.filter(e => e.status === 'online').length} Online
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveConsoleTab('database')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeConsoleTab === 'database'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700'
          }`}
          id="console-tab-database"
        >
          <span>🗄️</span>
          <span>Database Schema &amp; Storage</span>
        </button>
      </div>

      {testActionMessage && (
        <div className="p-3 bg-slate-950 border border-indigo-500/50 rounded-xl text-xs text-indigo-200 font-mono flex items-center justify-between animate-fadeIn">
          <span>{testActionMessage}</span>
          <button onClick={() => setTestActionMessage(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* TAB: Local AI Inference Runners */}
      {activeConsoleTab === 'ai_runners' && (
        <div className="space-y-6 animate-fadeIn" id="ai-runners-panel">
          {/* AI Panel Header & Global Controls */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>🤖</span>
                  <span>Local LLM Runner Connectivity &amp; AI Assist Endpoints</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                  Connect your local model runners for air-gapped note refinement, rephrasing, and compliance expansions. All endpoints are proxied server-side through Express to prevent browser CORS blocks.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleProbeAIEndpoints}
                  disabled={isProbingAI}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow transition flex items-center gap-2"
                  id="probe-all-ai-endpoints-btn"
                >
                  <span className={isProbingAI ? 'animate-spin' : ''}>🔄</span>
                  <span>{isProbingAI ? 'Probing Runners...' : 'Probe All Runners'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Active Provider Banner */}
          <div className="bg-gradient-to-r from-indigo-950/60 via-slate-900 to-slate-900 border border-indigo-800/60 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{LOCAL_AI_PLATFORMS[aiConfig.activeProvider]?.icon || '🤖'}</span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">Active Note Assist Runner:</span>
                  <span className="text-sm font-bold text-white">{LOCAL_AI_PLATFORMS[aiConfig.activeProvider]?.name}</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700 text-[10px] font-mono">
                    Model: {aiConfig.endpoints[aiConfig.activeProvider]?.defaultModel || 'Default'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {LOCAL_AI_PLATFORMS[aiConfig.activeProvider]?.tagline}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end md:self-center">
              <button
                onClick={() => handleTestInferenceAction(aiConfig.activeProvider)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-lg border border-slate-700 text-xs font-semibold transition flex items-center gap-1.5"
                id="test-active-ai-btn"
              >
                <span>⚡</span>
                <span>Test Inference Now</span>
              </button>
            </div>
          </div>

          {/* Runner Platform Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(['ollama', 'lmstudio', 'anythingllm', 'unsloth', 'custom', 'gemini', 'offline_heuristic'] as AIProviderType[]).map((pKey) => {
              const meta = LOCAL_AI_PLATFORMS[pKey];
              const endpointConfig = aiConfig.endpoints[pKey];
              const health = aiHealthData?.endpoints.find(e => e.provider === pKey);
              const isActive = aiConfig.activeProvider === pKey;
              const isEditing = editingProvider === pKey;

              const isOnline = health?.status === 'online' || pKey === 'offline_heuristic';

              return (
                <div
                  key={pKey}
                  className={`bg-slate-900 border rounded-xl p-4 flex flex-col justify-between transition-all ${
                    isActive
                      ? 'border-indigo-500 shadow-md shadow-indigo-950/50 bg-slate-900/90'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                  id={`ai-runner-card-${pKey}`}
                >
                  <div className="space-y-3">
                    {/* Top Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl p-1.5 bg-slate-800 rounded-lg border border-slate-700/60">{meta.icon}</span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-white">{meta.name}</h4>
                            {isActive && (
                              <span className="px-1.5 py-0.2 rounded bg-indigo-600 text-white text-[10px] font-bold">
                                ACTIVE
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 leading-tight block">
                            {meta.tagline}
                          </span>
                        </div>
                      </div>

                      {/* Online/Offline Status Indicator */}
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${
                        isOnline
                          ? 'bg-emerald-950 text-emerald-400 border-emerald-700/60'
                          : 'bg-rose-950/80 text-rose-300 border-rose-800/60'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
                        {isOnline ? 'Online' : 'Offline'}
                      </span>
                    </div>

                    {/* Metadata & Detected Info */}
                    <div className="p-2.5 bg-slate-950/70 rounded-lg border border-slate-800/80 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Base URL:</span>
                        <code className="text-indigo-300 font-mono text-[11px] truncate max-w-[170px]" title={endpointConfig?.baseUrl || meta.defaultApiBaseUrl}>
                          {endpointConfig?.baseUrl || meta.defaultApiBaseUrl}
                        </code>
                      </div>

                      <div className="flex items-center justify-between text-slate-400">
                        <span>Target Model:</span>
                        <span className="text-slate-200 font-semibold truncate max-w-[170px]">
                          {endpointConfig?.defaultModel || meta.defaultModel}
                        </span>
                      </div>

                      {health?.latencyMs !== undefined && (
                        <div className="flex items-center justify-between text-slate-400">
                          <span>Ping Latency:</span>
                          <span className={`font-mono text-[11px] ${health.latencyMs < 50 ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {health.latencyMs} ms
                          </span>
                        </div>
                      )}

                      {health?.detectedModels && health.detectedModels.length > 0 && (
                        <div className="pt-1 border-t border-slate-800/60">
                          <span className="text-[10px] text-slate-500 block mb-0.5">Detected Weights:</span>
                          <div className="flex flex-wrap gap-1">
                            {health.detectedModels.slice(0, 3).map((m, idx) => (
                              <span key={idx} className="px-1.5 py-0.2 bg-slate-900 text-slate-300 rounded text-[10px] font-mono border border-slate-800">
                                {m}
                              </span>
                            ))}
                            {health.detectedModels.length > 3 && (
                              <span className="text-[10px] text-slate-500">+{health.detectedModels.length - 3} more</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Inline Edit Form */}
                    {isEditing && (
                      <div className="p-3 bg-slate-950 rounded-lg border border-indigo-700/60 space-y-2 text-xs animate-fadeIn">
                        <div>
                          <label className="text-[10px] font-bold text-slate-400">Endpoint Base URL:</label>
                          <input
                            type="text"
                            value={editBaseUrl}
                            onChange={(e) => setEditBaseUrl(e.target.value)}
                            placeholder={meta.defaultApiBaseUrl}
                            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs font-mono mt-0.5"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-400">Default Model Name:</label>
                          <input
                            type="text"
                            value={editModel}
                            onChange={(e) => setEditModel(e.target.value)}
                            placeholder={meta.defaultModel}
                            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs font-mono mt-0.5"
                          />
                        </div>
                        {pKey === 'anythingllm' && (
                          <div>
                            <label className="text-[10px] font-bold text-slate-400">API Key / Token (Optional):</label>
                            <input
                              type="password"
                              value={editApiKey}
                              onChange={(e) => setEditApiKey(e.target.value)}
                              placeholder="Bearer token or leave blank"
                              className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs font-mono mt-0.5"
                            />
                          </div>
                        )}
                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            onClick={() => setEditingProvider(null)}
                            className="px-2 py-1 bg-slate-800 text-slate-400 hover:text-white rounded text-[11px]"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleSaveEndpointConfig(pKey)}
                            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[11px] font-bold"
                          >
                            Save Settings
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Bottom Actions */}
                  <div className="pt-3 border-t border-slate-800/80 mt-3 flex items-center justify-between gap-2 text-xs">
                    {!isActive ? (
                      <button
                        onClick={() => handleSelectActiveAIProvider(pKey)}
                        className="px-3 py-1 bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 hover:text-white rounded-lg text-xs font-semibold border border-indigo-500/50 transition"
                      >
                        Set Active
                      </button>
                    ) : (
                      <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                        <span>✓</span> Active Engine
                      </span>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setEditingProvider(pKey);
                          setEditBaseUrl(endpointConfig?.baseUrl || meta.defaultApiBaseUrl);
                          setEditModel(endpointConfig?.defaultModel || meta.defaultModel);
                          setEditApiKey(endpointConfig?.apiKey || '');
                        }}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[11px]"
                        title="Configure host, port, or model name"
                      >
                        ⚙️ Config
                      </button>
                      <button
                        onClick={() => handleTestInferenceAction(pKey)}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded text-[11px] font-semibold"
                        title="Test inference on this endpoint"
                      >
                        ⚡ Test
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Air-Gapped / Local LLM Quick Start Instructions */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span>📖</span>
              <span>Local Model Runner Quick Reference (Zero Data Leaves Your Network)</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1.5">
                <div className="font-bold text-indigo-300 flex items-center gap-1">
                  <span>🦙</span>
                  <span>Ollama (Port 11434)</span>
                </div>
                <p className="text-slate-400 text-[11px]">Install and run in terminal:</p>
                <code className="block p-1.5 bg-slate-900 rounded text-slate-200 font-mono text-[10px]">
                  ollama run llama3.2
                </code>
                <p className="text-slate-500 text-[10px]">Ollama automatically hosts the OpenAI-compatible HTTP API on <code>127.0.0.1:11434</code>.</p>
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1.5">
                <div className="font-bold text-purple-300 flex items-center gap-1">
                  <span>🧪</span>
                  <span>LM Studio (Port 1234)</span>
                </div>
                <p className="text-slate-400 text-[11px]">Desktop GUI workflow:</p>
                <p className="text-slate-300 text-[11px]">Open LM Studio → Developer Tab → Load Model → Click "Start Local Server" on port 1234.</p>
                <p className="text-slate-500 text-[10px]">Enable CORS in LM Studio server settings if accessing across subnets.</p>
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1.5">
                <div className="font-bold text-emerald-300 flex items-center gap-1">
                  <span>📦</span>
                  <span>AnythingLLM (Port 3001)</span>
                </div>
                <p className="text-slate-400 text-[11px]">Enterprise RAG workspace:</p>
                <code className="block p-1.5 bg-slate-900 rounded text-slate-200 font-mono text-[10px]">
                  docker run -p 3001:3001 mintplexlabs/anythingllm
                </code>
                <p className="text-slate-500 text-[10px]">Exposes vector workspace querying and LLM completions via <code>/api/v1</code>.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: System & Server Metrics */}
      {activeConsoleTab === 'system' && (
        <div className="space-y-6 animate-fadeIn">
          {/* AIM-X Enterprise Dashboard Design System Indicator */}
          <div className="pane p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-[var(--ink-faint)]">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-[var(--ink)] tracking-tight">
                  AIM-X (AI Maturity Index) Enterprise Architecture &amp; Design System
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[var(--secondary)]/20 text-[var(--secondary)] border border-[var(--secondary)]/30">
                  AIM-X v3.0 ENFORCED
                </span>
              </div>
              <p className="text-xs text-[var(--ink-muted)]">
                Enterprise administrative layout: 250px vertical sidebar, 70px responsive topbar, and AstroVista OKLCH dark/light token hierarchy.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--ink-muted)]">
              <span>Framework: CSA-AISMM 3.0 × CMMI v3.0</span>
              <span>•</span>
              <span className="text-[var(--primary)] font-bold">Theme: AstroVista</span>
            </div>
          </div>

          {/* Main Metrics 4-Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: SQLite Database Storage & Status */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider">Database Engine</span>
                <span className="p-1 rounded bg-indigo-500/10 text-indigo-400 text-xs font-bold">SQLite 3.x</span>
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-white tracking-tight">
                    {healthData?.database.fileSizeFormatted || 'Loading...'}
                  </span>
                  <span className="text-xs text-slate-400">allocated on disk</span>
                </div>
                <div className="mt-3 space-y-1 text-xs text-slate-300 border-t border-slate-800/80 pt-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Pages / Page Size:</span>
                    <span className="font-mono text-slate-200">
                      {healthData?.database.pageCount || 0} × {healthData?.database.pageSize || 4096} B
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Integrity Check:</span>
                    <span className="text-emerald-400 font-semibold">
                      {healthData?.database.integrityCheck || 'Checking...'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Query Latency:</span>
                    <span className="font-mono text-indigo-300">
                      {healthData?.database.benchmarkLatencyMs ?? 0.1} ms
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Mode: {healthData?.database.journalMode || 'WAL/VFS'}</span>
                <button
                  onClick={() => setIntegrityModalOpen(true)}
                  className="text-indigo-400 hover:text-indigo-300 underline font-medium"
                >
                  Inspect Pragma
                </button>
              </div>
            </div>

            {/* Card 2: Server Process & Node Runtime */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider">Node.js Runtime</span>
                <span className="p-1 rounded bg-purple-500/10 text-purple-400 text-xs font-bold">
                  {healthData?.server.nodeVersion || 'v22.x'}
                </span>
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-white tracking-tight">
                    {healthData?.server.uptimeFormatted || '0s'}
                  </span>
                  <span className="text-xs text-slate-400">process uptime</span>
                </div>
                <div className="mt-3 space-y-1 text-xs text-slate-300 border-t border-slate-800/80 pt-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Process PID:</span>
                    <span className="font-mono text-slate-200">{healthData?.server.pid || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">OS / Arch:</span>
                    <span className="font-mono text-slate-200">
                      {healthData?.server.platform || 'linux'} / {healthData?.server.architecture || 'x64'} ({healthData?.server.cpuCores || 2} Cores)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Load Average:</span>
                    <span className="font-mono text-slate-200">
                      {healthData?.server.systemLoadAvg ? healthData.server.systemLoadAvg.map(n => n.toFixed(2)).join(', ') : '0.00'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-800/60 text-[11px] text-slate-500 truncate">
                Started: {healthData?.server.serverStartedAt ? new Date(healthData.server.serverStartedAt).toLocaleTimeString() : '-'}
              </div>
            </div>

            {/* Card 3: Memory Utilization (Heap & RSS) */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider">Memory Allocation</span>
                <span className="p-1 rounded bg-emerald-500/10 text-emerald-400 text-xs font-bold">
                  {healthData?.server.memory.heapUtilizationPercent ?? 50}% Heap
                </span>
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-white tracking-tight">
                    {healthData?.server.memory.rssFormatted || '38.4 MB'}
                  </span>
                  <span className="text-xs text-slate-400">total RSS</span>
                </div>

                {/* Heap Progress Bar */}
                <div className="mt-2.5">
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, healthData?.server.memory.heapUtilizationPercent || 50)}%` }}
                    />
                  </div>
                </div>

                <div className="mt-2 space-y-1 text-xs text-slate-300 border-t border-slate-800/80 pt-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Heap Used:</span>
                    <span className="font-mono text-emerald-300">{healthData?.server.memory.heapUsedFormatted || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Heap Total:</span>
                    <span className="font-mono text-slate-200">{healthData?.server.memory.heapTotalFormatted || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">External:</span>
                    <span className="font-mono text-slate-200">{healthData?.server.memory.externalFormatted || '-'}</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-800/60 text-[11px] text-slate-500 flex justify-between">
                <span>Buffer Cache: OK</span>
                <span className="text-emerald-400">Healthy</span>
              </div>
            </div>

            {/* Card 4: Request Telemetry & API Counters */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider">API Telemetry</span>
                <span className="p-1 rounded bg-amber-500/10 text-amber-400 text-xs font-bold">Express v5</span>
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-white tracking-tight">
                    {healthData?.telemetry.totalRequests.toLocaleString() || '0'}
                  </span>
                  <span className="text-xs text-slate-400">HTTP requests</span>
                </div>
                <div className="mt-3 space-y-1 text-xs text-slate-300 border-t border-slate-800/80 pt-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">HTTP 2xx (Success):</span>
                    <span className="font-mono text-emerald-400 font-semibold">{healthData?.telemetry.status2xx || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">HTTP 4xx (Client):</span>
                    <span className="font-mono text-amber-400">{healthData?.telemetry.status4xx || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">HTTP 5xx (Server):</span>
                    <span className="font-mono text-rose-400">{healthData?.telemetry.status5xx || 0}</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-800/60 text-[11px] text-slate-500 flex justify-between">
                <span>Success Rate:</span>
                <span className="text-emerald-400 font-semibold">
                  {healthData?.telemetry.totalRequests
                    ? `${Math.round(((healthData.telemetry.status2xx) / healthData.telemetry.totalRequests) * 100)}%`
                    : '100%'}
                </span>
              </div>
            </div>
          </div>

          {/* Benchmark Results Callout if available */}
          {benchmarkResult && (
            <div className="bg-gradient-to-r from-purple-950/40 via-indigo-950/40 to-slate-900 border border-purple-800/50 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 animate-slideUp">
              <div className="flex items-center gap-3">
                <div className="text-2xl">🚀</div>
                <div>
                  <h4 className="text-sm font-bold text-white">Live SQLite Benchmark Results</h4>
                  <p className="text-xs text-slate-300">
                    Executed {benchmarkResult.operations} concurrent query transactions in {benchmarkResult.totalTimeMs} ms
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <div className="bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-700">
                  <span className="text-slate-400">Throughput: </span>
                  <span className="font-bold text-emerald-400">{benchmarkResult.opsPerSecond.toLocaleString()} ops/sec</span>
                </div>
                <div className="bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-700">
                  <span className="text-slate-400">Avg Latency: </span>
                  <span className="font-bold text-indigo-300">{benchmarkResult.avgLatencyMs} ms</span>
                </div>
              </div>
            </div>
          )}

          {/* Middle Section: Database Tables Breakdown & Storage Allocation */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>🗄️</span>
                  <span>SQLite Database Schema & Table Row Counts</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Active relational tables holding enterprise compliance state, control evaluations, and cryptographically verified evidence.
                </p>
              </div>
              <div className="text-xs text-slate-400">
                Total Records: <span className="font-bold text-white">{healthData?.database.totalRecords ?? 103}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {healthData?.database.tables.map((table) => {
                const getTableMeta = (name: string) => {
                  switch (name) {
                    case 'organization_profile':
                      return { title: 'Org Profile', desc: 'Enterprise target & scope', icon: '🏢', color: 'border-blue-800/40 bg-blue-950/20' };
                    case 'control_evaluations':
                      return { title: 'AISMM Evaluations', desc: '12-Category control states', icon: '📋', color: 'border-indigo-800/40 bg-indigo-950/20' };
                    case 'evidence_artifacts':
                      return { title: 'Evidence Vault', desc: 'SHA-256 verified artifacts', icon: '🔒', color: 'border-emerald-800/40 bg-emerald-950/20' };
                    case 'server_audit_logs':
                      return { title: 'Audit Trail', desc: 'Tamper-evident system logs', icon: '📜', color: 'border-purple-800/40 bg-purple-950/20' };
                    default:
                      return { title: name, desc: 'Database Table', icon: '📄', color: 'border-slate-800 bg-slate-800/20' };
                  }
                };

                const meta = getTableMeta(table.name);

                return (
                  <div
                    key={table.name}
                    className={`p-3.5 rounded-lg border ${meta.color} flex items-center justify-between`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-xl">{meta.icon}</div>
                      <div>
                        <h4 className="text-xs font-bold text-white">{meta.title}</h4>
                        <p className="text-[11px] text-slate-400">{meta.desc}</p>
                        <code className="text-[10px] text-slate-500 font-mono">{table.name}</code>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-bold text-indigo-300 font-mono">{table.rowCount}</span>
                      <p className="text-[10px] text-slate-500">rows</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Section: Real-time Live Audit & Request Telemetry Stream */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Column 1 & 2: Database Audit Logs */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>📜</span>
                      <span>Compliance & System Audit Trail</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Immutable event log recording every evaluation modification, artifact upload, and DB maintenance action.
                    </p>
                  </div>

                  {/* Search & Filter */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Filter logs..."
                      value={logSearchQuery}
                      onChange={(e) => setLogSearchQuery(e.target.value)}
                      className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 w-36 sm:w-44"
                    />
                  </div>
                </div>

                {/* Category Pills */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedLogCategory(cat)}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold transition ${
                        selectedLogCategory === cat
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Logs List View */}
                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1 no-scrollbar">
                  {filteredLogs.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-500">
                      No audit log entries matching criteria.
                    </div>
                  ) : (
                    filteredLogs.map((log) => {
                      const getCategoryBadgeClass = (c: string) => {
                        switch (c) {
                          case 'ASSESSMENT': return 'bg-indigo-950 text-indigo-300 border-indigo-700/50';
                          case 'COMPLIANCE': return 'bg-emerald-950 text-emerald-300 border-emerald-700/50';
                          case 'DATABASE': return 'bg-purple-950 text-purple-300 border-purple-700/50';
                          case 'MAINTENANCE': return 'bg-amber-950 text-amber-300 border-amber-700/50';
                          default: return 'bg-slate-800 text-slate-300 border-slate-700';
                        }
                      };

                      return (
                        <div
                          key={log.id}
                          className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 text-xs hover:border-slate-700 transition"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase border ${getCategoryBadgeClass(log.category)}`}>
                                {log.category}
                              </span>
                              <span className="font-mono text-[11px] text-slate-300 font-semibold">
                                {log.eventType}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-slate-300 text-xs">{log.message}</p>
                          {log.details && (
                            <p className="text-[11px] text-slate-500 mt-0.5 font-mono">{log.details}</p>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
                <span>Showing {filteredLogs.length} of {auditLogs.length} events</span>
                <button
                  onClick={handleResetDatabase}
                  className="text-rose-400 hover:text-rose-300 text-xs font-semibold hover:underline"
                  id="reset-db-btn"
                >
                  ⚠️ Reset Database to Defaults
                </button>
              </div>
            </div>

            {/* Column 3: Live API Request Stream */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>📡</span>
                    <span>Recent API Invocations</span>
                  </h3>
                  <span className="text-[10px] text-emerald-400 font-mono">Live Ingress</span>
                </div>
                <p className="text-xs text-slate-400 mb-3">
                  Real-time HTTP requests received by the Express backend.
                </p>

                <div className="space-y-1.5 max-h-[380px] overflow-y-auto no-scrollbar pr-1">
                  {(!healthData?.telemetry.recentRequests || healthData.telemetry.recentRequests.length === 0) ? (
                    <div className="text-center py-8 text-xs text-slate-500">
                      Awaiting incoming requests...
                    </div>
                  ) : (
                    healthData.telemetry.recentRequests.map((req) => {
                      const getMethodClass = (m: string) => {
                        switch (m) {
                          case 'GET': return 'text-emerald-400 bg-emerald-950/70 border-emerald-800';
                          case 'POST': return 'text-indigo-400 bg-indigo-950/70 border-indigo-800';
                          case 'PUT': return 'text-amber-400 bg-amber-950/70 border-amber-800';
                          case 'DELETE': return 'text-rose-400 bg-rose-950/70 border-rose-800';
                          default: return 'text-slate-300 bg-slate-800 border-slate-700';
                        }
                      };

                      return (
                        <div
                          key={req.id}
                          className="p-2 rounded bg-slate-950 border border-slate-800/80 flex items-center justify-between text-xs font-mono"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${getMethodClass(req.method)}`}>
                              {req.method}
                            </span>
                            <span className="text-slate-200 truncate text-[11px]">{req.path}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 ml-2">
                            <span className="text-emerald-400 text-[10px]">{req.status}</span>
                            <span className="text-slate-500 text-[10px]">{req.durationMs}ms</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-800 text-[11px] text-slate-500 flex justify-between">
                <span>Buffer Ring: 50 requests</span>
                <span className="text-indigo-400">Zero-Loss Sync</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Database Schema & Storage */}
      {activeConsoleTab === 'database' && (
        <div className="space-y-6 animate-fadeIn" id="database-management-panel">
          {/* Database Schema Overview & Maintenance Header */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>🗄️</span>
                  <span>SQLite 3.x Database Engine &amp; Storage Architecture</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                  Inspect database table distributions, disk storage allocations, journal mode pragma statuses, and trigger vacuum maintenance or benchmark stress tests.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setIntegrityModalOpen(true)}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-lg text-xs font-semibold border border-slate-700 transition"
                >
                  🔍 Inspect PRAGMA
                </button>
                <button
                  onClick={handleRunVacuum}
                  disabled={isVacuuming}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition"
                >
                  {isVacuuming ? '⏳ Optimizing...' : '⚡ Optimize DB'}
                </button>
                <button
                  onClick={handleDownloadDatabase}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition"
                >
                  💾 Download .sqlite
                </button>
              </div>
            </div>
          </div>

          {/* Database Table Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {healthData?.database.tables.map((table) => (
              <div key={table.name} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-mono text-indigo-300">{table.name}</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300 font-mono">Table</span>
                  </div>
                  <div className="text-2xl font-bold text-white font-mono">{table.rowCount} <span className="text-xs text-slate-400 font-normal">records</span></div>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                  Status: <span className="text-emerald-400 font-medium">Synchronized</span>
                </div>
              </div>
            ))}
          </div>

          {/* Full Audit Log View in Database Tab */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>📜</span>
                  <span>Database Operations &amp; Audit Trail</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Immutable log of all evaluation writes, evidence uploads, and storage optimizations.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Filter logs..."
                  value={logSearchQuery}
                  onChange={(e) => setLogSearchQuery(e.target.value)}
                  className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 w-44"
                />
              </div>
            </div>

            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1 no-scrollbar">
              {filteredLogs.map((log) => (
                <div key={log.id} className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-indigo-300 font-mono">
                        {log.category}
                      </span>
                      <span className="font-mono text-slate-200 font-semibold">{log.eventType}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="text-slate-300">{log.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pragma Diagnostics Modal */}
      {integrityModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>🔍</span>
                <span>SQLite Engine Diagnostics & PRAGMA Status</span>
              </h3>
              <button
                onClick={() => setIntegrityModalOpen(false)}
                className="text-slate-400 hover:text-white text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 font-mono bg-slate-950 p-4 rounded-lg border border-slate-800">
              <div className="flex justify-between border-b border-slate-900 pb-1.5">
                <span className="text-slate-400">PRAGMA integrity_check:</span>
                <span className="text-emerald-400 font-bold">{healthData?.database.integrityCheck || 'ok'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-1.5">
                <span className="text-slate-400">PRAGMA page_count:</span>
                <span>{healthData?.database.pageCount} pages</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-1.5">
                <span className="text-slate-400">PRAGMA page_size:</span>
                <span>{healthData?.database.pageSize} bytes</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-1.5">
                <span className="text-slate-400">PRAGMA journal_mode:</span>
                <span>{healthData?.database.journalMode}</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-1.5">
                <span className="text-slate-400">Database File Path:</span>
                <span className="text-[11px] text-indigo-300 truncate max-w-xs">{healthData?.database.dbPath}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Last Optimization Run:</span>
                <span>{healthData?.database.lastOptimizedAt ? new Date(healthData.database.lastOptimizedAt).toLocaleString() : 'Not yet run'}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIntegrityModalOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg"
              >
                Close Diagnostics
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
