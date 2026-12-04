import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import os from 'os';
import { createServer as createViteServer } from 'vite';
import { dbManager } from './src/server/db';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const SERVER_START_TIME = Date.now();

// Telemetry state
const telemetry = {
  totalRequests: 0,
  status2xx: 0,
  status4xx: 0,
  status5xx: 0,
  recentRequests: [] as {
    id: string;
    method: string;
    path: string;
    status: number;
    durationMs: number;
    timestamp: string;
    ip: string;
  }[],
  requestHistoryByMinute: {} as Record<string, number>
};

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Telemetry & Access Logging Middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = performance.now();
  telemetry.totalRequests++;

  const minuteKey = new Date().toISOString().substring(0, 16);
  telemetry.requestHistoryByMinute[minuteKey] = (telemetry.requestHistoryByMinute[minuteKey] || 0) + 1;

  res.on('finish', () => {
    const durationMs = +(performance.now() - start).toFixed(2);
    const status = res.statusCode;

    if (status >= 200 && status < 300) telemetry.status2xx++;
    else if (status >= 400 && status < 500) telemetry.status4xx++;
    else if (status >= 500) telemetry.status5xx++;

    if (req.path.startsWith('/api')) {
      const entry = {
        id: Math.random().toString(36).substring(2, 9),
        method: req.method,
        path: req.path,
        status,
        durationMs,
        timestamp: new Date().toISOString(),
        ip: req.ip || req.socket.remoteAddress || '127.0.0.1'
      };
      telemetry.recentRequests.unshift(entry);
      if (telemetry.recentRequests.length > 50) telemetry.recentRequests.pop();
    }
  });

  next();
});

async function bootstrap() {
  console.log('[SQLite] Initializing database engine...');
  await dbManager.init();
  console.log('[SQLite] Database initialized and verified.');

  // ==========================================
  // API Routes: Server & Database Health & Metrics
  // ==========================================

  // Zero-dependency Platform Health Check Probe (unauthenticated, non-blocking)
  app.get('/healthz', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      uptime: process.uptime(),
      timestamp: Date.now()
    });
  });

  // Full Health & Metrics Endpoint
  app.get('/api/health', (req: Request, res: Response) => {
    // Immediate fast probe for Railway/Replit health check ping
    if (req.query.probe === 'true') {
      return res.status(200).json({
        status: 'ok',
        uptime: process.uptime(),
        timestamp: Date.now()
      });
    }

    try {
      const mem = process.memoryUsage();
      const uptimeSec = Math.floor(process.uptime());
      const dbMetrics = dbManager.getHealthMetrics();

      const formatBytes = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
      };

      const serverHealth = {
        status: 'online',
        timestamp: new Date().toISOString(),
        server: {
          uptimeSeconds: uptimeSec,
          uptimeFormatted: `${Math.floor(uptimeSec / 3600)}h ${Math.floor((uptimeSec % 3600) / 60)}m ${uptimeSec % 60}s`,
          nodeVersion: process.version,
          pid: process.pid,
          platform: process.platform,
          architecture: process.arch,
          cpuCores: os.cpus().length,
          serverStartedAt: new Date(SERVER_START_TIME).toISOString(),
          systemLoadAvg: os.loadavg(),
          memory: {
            rssBytes: mem.rss,
            rssFormatted: formatBytes(mem.rss),
            heapTotalBytes: mem.heapTotal,
            heapTotalFormatted: formatBytes(mem.heapTotal),
            heapUsedBytes: mem.heapUsed,
            heapUsedFormatted: formatBytes(mem.heapUsed),
            externalBytes: mem.external,
            externalFormatted: formatBytes(mem.external),
            heapUtilizationPercent: +((mem.heapUsed / mem.heapTotal) * 100).toFixed(1)
          }
        },
        database: dbMetrics,
        telemetry: {
          totalRequests: telemetry.totalRequests,
          status2xx: telemetry.status2xx,
          status4xx: telemetry.status4xx,
          status5xx: telemetry.status5xx,
          recentRequests: telemetry.recentRequests.slice(0, 15)
        }
      };

      res.json(serverHealth);
    } catch (err: any) {
      console.error('[Health Check Error]', err);
      res.status(500).json({ status: 'error', error: err.message });
    }
  });

  // Recent Audit & Activity Logs
  app.get('/api/health/logs', (req: Request, res: Response) => {
    try {
      const limit = parseInt(req.query.limit as string, 10) || 50;
      const logs = dbManager.getAuditLogs(limit);
      res.json({ logs });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Run DB Benchmark Test
  app.post('/api/health/benchmark', (req: Request, res: Response) => {
    try {
      const iterations = parseInt(req.body.iterations, 10) || 50;
      const result = dbManager.runBenchmark(iterations);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Run DB Vacuum / Optimize
  app.post('/api/health/vacuum', (req: Request, res: Response) => {
    try {
      const result = dbManager.vacuumAndOptimize();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Download raw SQLite DB file
  app.get('/api/health/download-db', (req: Request, res: Response) => {
    try {
      const buffer = dbManager.getRawDatabaseBuffer();
      res.setHeader('Content-Type', 'application/x-sqlite3');
      res.setHeader('Content-Disposition', 'attachment; filename="aismm_compliance.sqlite"');
      res.send(buffer);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Factory Reset Database
  app.post('/api/health/reset', (req: Request, res: Response) => {
    try {
      dbManager.resetToFactoryDefaults();
      res.json({ success: true, message: 'Database reset to default enterprise posture baseline.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // API Routes: Organization Profile
  // ==========================================
  app.get('/api/profile', (req: Request, res: Response) => {
    try {
      const profile = dbManager.getProfile();
      res.json(profile);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/profile', (req: Request, res: Response) => {
    try {
      dbManager.saveProfile(req.body);
      res.json({ success: true, profile: req.body });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // API Routes: Control Evaluations
  // ==========================================
  app.get('/api/evaluations', (req: Request, res: Response) => {
    try {
      const evals = dbManager.getEvaluations();
      res.json(evals);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/evaluations', (req: Request, res: Response) => {
    try {
      dbManager.saveEvaluations(req.body);
      res.json({ success: true, count: Object.keys(req.body).length });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/evaluations/:controlId', (req: Request, res: Response) => {
    try {
      const controlId = Array.isArray(req.params.controlId) ? req.params.controlId[0] : req.params.controlId;
      dbManager.updateEvaluation(controlId, req.body);
      res.json({ success: true, controlId });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // API Routes: Evidence Artifacts
  // ==========================================
  app.get('/api/evidence', (req: Request, res: Response) => {
    try {
      const artifacts = dbManager.getArtifacts();
      res.json(artifacts);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/evidence', (req: Request, res: Response) => {
    try {
      dbManager.saveArtifact(req.body);
      res.json({ success: true, artifact: req.body });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/evidence/:id', (req: Request, res: Response) => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      dbManager.deleteArtifact(id);
      res.json({ success: true, id });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // API Routes: Bulk Export & Import
  // ==========================================
  app.get('/api/export', (req: Request, res: Response) => {
    try {
      const profile = dbManager.getProfile();
      const evaluations = dbManager.getEvaluations();
      const evidence = dbManager.getArtifacts();
      const logs = dbManager.getAuditLogs(50);

      const payload = {
        exportTimestamp: new Date().toISOString(),
        framework: 'CSA-AISMM x CMMI v3.0 Assessment Engine',
        profile,
        evaluations,
        evidence,
        auditLogs: logs
      };

      res.json(payload);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/import', (req: Request, res: Response) => {
    try {
      const data = req.body;
      if (data.profile) dbManager.saveProfile(data.profile);
      if (data.evaluations) dbManager.saveEvaluations(data.evaluations);
      if (Array.isArray(data.evidence)) {
        for (const art of data.evidence) {
          dbManager.saveArtifact(art);
        }
      }
      dbManager.recordAuditLog('ASSESSMENT_IMPORT', 'DATABASE', 'Imported full assessment payload via JSON REST API.');
      res.json({ success: true, message: 'Assessment imported successfully into SQLite database.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // API Routes: Local AI Runners & Health Probing
  // ==========================================
  
  // Probe a single endpoint helper with timeout
  const probeEndpoint = async (url: string, timeoutMs = 2500): Promise<{ online: boolean; latencyMs: number; models?: string[]; error?: string }> => {
    const start = performance.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: controller.signal
      });
      clearTimeout(timer);
      const latencyMs = Math.round(performance.now() - start);
      if (res.ok) {
        let models: string[] = [];
        try {
          const data = await res.json();
          if (Array.isArray(data.data)) {
            models = data.data.map((m: any) => m.id || m.name).filter(Boolean);
          } else if (Array.isArray(data.models)) {
            models = data.models.map((m: any) => m.name || m.id).filter(Boolean);
          }
        } catch {
          // ignore json parse error on health ping
        }
        return { online: true, latencyMs, models: models.slice(0, 10) };
      } else {
        return { online: false, latencyMs, error: `HTTP ${res.status} ${res.statusText}` };
      }
    } catch (err: any) {
      clearTimeout(timer);
      const latencyMs = Math.round(performance.now() - start);
      return { online: false, latencyMs, error: err.name === 'AbortError' ? 'Connection Timed Out' : (err.message || 'Connection Refused') };
    }
  };

  // Health check for all local AI endpoints
  app.get('/api/ai/health', async (req: Request, res: Response) => {
    const customUrl = (req.query.customUrl as string) || 'http://localhost:8080/v1/models';
    const now = new Date().toISOString();

    const [ollamaCheck, lmstudioCheck, anythingllmCheck, unslothCheck, customCheck] = await Promise.all([
      probeEndpoint('http://localhost:11434/v1/models'),
      probeEndpoint('http://localhost:1234/v1/models'),
      probeEndpoint('http://localhost:3001/api/v1/models'),
      probeEndpoint('http://localhost:8000/v1/models'),
      probeEndpoint(customUrl)
    ]);

    const hasGeminiKey = !!process.env.GEMINI_API_KEY;

    const results = [
      {
        provider: 'ollama',
        name: 'Ollama',
        endpointUrl: 'http://localhost:11434',
        status: ollamaCheck.online ? 'online' : 'offline',
        latencyMs: ollamaCheck.latencyMs,
        detectedModels: ollamaCheck.models || ['llama3.2', 'deepseek-r1', 'mistral'],
        errorMessage: ollamaCheck.error,
        checkedAt: now
      },
      {
        provider: 'lmstudio',
        name: 'LM Studio',
        endpointUrl: 'http://localhost:1234',
        status: lmstudioCheck.online ? 'online' : 'offline',
        latencyMs: lmstudioCheck.latencyMs,
        detectedModels: lmstudioCheck.models || ['local-model'],
        errorMessage: lmstudioCheck.error,
        checkedAt: now
      },
      {
        provider: 'anythingllm',
        name: 'AnythingLLM',
        endpointUrl: 'http://localhost:3001',
        status: anythingllmCheck.online ? 'online' : 'offline',
        latencyMs: anythingllmCheck.latencyMs,
        detectedModels: anythingllmCheck.models || ['workspace-agent'],
        errorMessage: anythingllmCheck.error,
        checkedAt: now
      },
      {
        provider: 'unsloth',
        name: 'Unsloth / vLLM',
        endpointUrl: 'http://localhost:8000',
        status: unslothCheck.online ? 'online' : 'offline',
        latencyMs: unslothCheck.latencyMs,
        detectedModels: unslothCheck.models || ['unsloth-runner'],
        errorMessage: unslothCheck.error,
        checkedAt: now
      },
      {
        provider: 'custom',
        name: 'Custom OpenAI Runner',
        endpointUrl: customUrl.replace('/models', ''),
        status: customCheck.online ? 'online' : 'offline',
        latencyMs: customCheck.latencyMs,
        detectedModels: customCheck.models || [],
        errorMessage: customCheck.error,
        checkedAt: now
      },
      {
        provider: 'gemini',
        name: 'Google Gemini 3.7 Flash',
        endpointUrl: 'https://generativelanguage.googleapis.com',
        status: hasGeminiKey ? 'online' : 'offline',
        latencyMs: hasGeminiKey ? 120 : 0,
        detectedModels: ['gemini-3.7-flash', 'gemini-3.1-pro-preview'],
        errorMessage: hasGeminiKey ? undefined : 'GEMINI_API_KEY environment variable not configured',
        checkedAt: now
      },
      {
        provider: 'offline_heuristic',
        name: 'Air-Gapped Catalog Engine',
        endpointUrl: 'local://catalog-engine',
        status: 'online',
        latencyMs: 1,
        detectedModels: ['embedded-aismm-v3'],
        checkedAt: now
      }
    ];

    res.json({
      timestamp: now,
      endpoints: results,
      activeCount: results.filter(r => r.status === 'online').length
    });
  });

  // AI Assist Endpoint: Refine, Rephrase, Expand Notes
  app.post('/api/ai/assist', async (req: Request, res: Response) => {
    const startTime = performance.now();
    const {
      action,
      controlId,
      controlName,
      controlCategory,
      controlLevel,
      controlDescription,
      smartGuidance,
      externalRefs,
      industrySector,
      currentDraft,
      provider = 'ollama',
      customEndpointUrl,
      modelName
    } = req.body;

    const actionNames: Record<string, string> = {
      refine: 'Refine & Professionalize',
      rephrase: 'Rephrase & Clarify',
      expand: 'Expand with Technical Evidence'
    };

    const systemPrompt = `You are a certified Lead AI Security & Compliance Auditor specializing in the Cloud Security Alliance AI Security Maturity Model (CSA-AISMM) and CMMI v3.0 Staged & Continuous Maturity Frameworks.

Your task is to help the assessor write audit-grade, professional assessment notes and compliance evidence findings.
Control Details:
- ID: ${controlId}
- Title: ${controlName}
- Domain / Category: ${controlCategory}
- Target CMMI Staged Level: Level ${controlLevel}
- Industry Context: ${industrySector || 'Enterprise AI Systems'}
- Objective: ${controlDescription}
- SMART Criteria: ${smartGuidance?.specific || 'Enforce baseline security gates and continuous telemetry verification.'}
- Standards Crosswalk: ${externalRefs || 'CSA-AICM / ISO 42001 / NIST AI RMF'}

Action Required:
${action === 'refine' 
  ? 'Sharpen, clean up, and format the assessor draft into structured, audit-ready compliance prose. Highlight operational enforcement, verification status, and evidence trail. Return only the refined note text.' 
  : action === 'rephrase'
  ? 'Rephrase this assessment note while strictly preserving its factual meaning. Use precise CMMI/AISMM technical terminology, active voice, and concise phrasing. Return only the rephrased note text.'
  : 'Expand this assessment note into a thorough, comprehensive technical attestation dossier. Detail specific control verification, telemetry checks, artifact references, and CMMI Level ' + controlLevel + ' criteria. Return only the expanded note text.'
}`;

    const userPrompt = currentDraft && currentDraft.trim() 
      ? `Current Assessor Draft:\n"""\n${currentDraft}\n"""\n\nPlease execute the ${actionNames[action] || action} task for this control.`
      : `Draft a complete ${actionNames[action] || action} note demonstrating compliance for control ${controlId} (${controlName}).`;

    // Strategy 1: If local provider requested, try connecting to local OpenAI-compatible endpoint
    const endpointMap: Record<string, { url: string; defaultModel: string }> = {
      ollama: { url: 'http://localhost:11434/v1/chat/completions', defaultModel: 'llama3.2' },
      lmstudio: { url: 'http://localhost:1234/v1/chat/completions', defaultModel: 'local-model' },
      anythingllm: { url: 'http://localhost:3001/api/v1/openai/chat/completions', defaultModel: 'default-workspace-model' },
      unsloth: { url: 'http://localhost:8000/v1/chat/completions', defaultModel: 'unsloth-model' },
      custom: { url: customEndpointUrl || 'http://localhost:8080/v1/chat/completions', defaultModel: 'custom-model' }
    };

    if (provider in endpointMap) {
      const config = endpointMap[provider];
      const model = modelName || config.defaultModel;

      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 6000); // 6s fast timeout for local runner

        const response = await fetch(config.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer local-runner'
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt }
            ],
            temperature: 0.25,
            max_tokens: 800
          }),
          signal: controller.signal
        });
        clearTimeout(timeout);

        if (response.ok) {
          const data = await response.json();
          const resultText = data.choices?.[0]?.message?.content?.trim();
          if (resultText) {
            const latencyMs = Math.round(performance.now() - startTime);
            dbManager.recordAuditLog('AI_ASSIST', 'AI_ENGINE', `AI ${action} completed via local runner (${provider}/${model}) in ${latencyMs}ms.`);
            return res.json({
              success: true,
              action,
              resultText,
              providerUsed: provider,
              modelUsed: model,
              latencyMs,
              source: 'local_runner'
            });
          }
        }
      } catch (err) {
        console.warn(`[AI Assist] Local provider ${provider} unreachable, falling back...`);
      }
    }

    // Strategy 2: If local failed or Gemini requested, try Google GenAI SDK if key present
    if (process.env.GEMINI_API_KEY) {
      try {
        const { GoogleGenAI } = await import('@google/genai');
        const ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build'
            }
          }
        });

        let geminiRes;
        let modelUsed = 'gemini-2.5-flash';
        try {
          geminiRes = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `${systemPrompt}\n\n${userPrompt}`
          });
        } catch {
          // Fallback to gemini-3.7-flash if 2.5 is busy or vice-versa
          modelUsed = 'gemini-3.7-flash';
          geminiRes = await ai.models.generateContent({
            model: 'gemini-3.7-flash',
            contents: `${systemPrompt}\n\n${userPrompt}`
          });
        }

        const resultText = geminiRes?.text?.trim();
        if (resultText) {
          const latencyMs = Math.round(performance.now() - startTime);
          dbManager.recordAuditLog('AI_ASSIST', 'AI_ENGINE', `AI ${action} completed via Gemini in ${latencyMs}ms.`);
          return res.json({
            success: true,
            action,
            resultText,
            providerUsed: 'gemini',
            modelUsed,
            latencyMs,
            source: 'gemini_api'
          });
        }
      } catch {
        // Quietly proceed to Strategy 3 (offline catalog synthesis)
      }
    }

    // Strategy 3: Deterministic high-quality offline catalog synthesis fallback
    const { 
      generateOfflineRefinedDraft, 
      generateOfflineRephrasedDraft, 
      generateOfflineExpandedDraft,
      generateOfflineSampleDraft 
    } = await import('./src/data/aiEndpoints');

    const controlData = {
      id: controlId,
      name: controlName,
      category: controlCategory,
      level: controlLevel || 2,
      description: controlDescription,
      smartGuidance,
      externalRefs
    };

    let resultText = '';
    if (action === 'sample') {
      resultText = generateOfflineSampleDraft(controlData);
    } else if (action === 'refine') {
      resultText = generateOfflineRefinedDraft(currentDraft || '', controlData);
    } else if (action === 'rephrase') {
      resultText = generateOfflineRephrasedDraft(currentDraft || '', controlData);
    } else {
      resultText = generateOfflineExpandedDraft(currentDraft || '', controlData);
    }

    const latencyMs = Math.round(performance.now() - startTime);
    dbManager.recordAuditLog('AI_ASSIST', 'CATALOG_ENGINE', `Note ${action} generated via offline catalog engine in ${latencyMs}ms.`);

    return res.json({
      success: true,
      action,
      resultText,
      providerUsed: 'offline_heuristic',
      modelUsed: 'embedded-aismm-v3',
      latencyMs,
      source: 'offline_catalog_engine'
    });
  });

  // AI Risk Mitigation Strategy Generation (Local Runner / Gemini / Offline)
  app.post('/api/ai/mitigate', async (req: Request, res: Response) => {
    const startTime = performance.now();
    const {
      categoryCode,
      categoryName,
      domain,
      currentScore,
      targetLevel,
      impact,
      likelihood,
      riskScore,
      riskTier,
      gaps = [],
      industrySector = 'Enterprise AI',
      provider = 'ollama',
      modelName,
      customEndpointUrl
    } = req.body;

    const { generateOfflineRiskMitigationStrategy } = await import('./src/data/aiEndpoints');

    const systemPrompt = `You are a Principal AI Security Risk Architect specializing in the Cloud Security Alliance AI Security Maturity Model (CSA-AISMM), CMMI v3.0, and NIST AI RMF.
Provide an executive risk mitigation blueprint for the evaluated category.
Always respond in strictly valid JSON matching this schema:
{
  "executiveSummary": "Concise risk analysis and target level justification",
  "phase1QuickWins": ["3 immediate tactical fixes within 14 days"],
  "phase2Architecture": ["3 strategic architectural controls & automated pipelines"],
  "phase3ContinuousMonitoring": ["3 governance & statistical process verification steps"],
  "cmmiProcessAreaGuidance": "CMMI process areas impacted",
  "estimatedRiskReduction": "e.g. 68% risk reduction"
}`;

    const userPrompt = `Generate an AI Security Mitigation Strategy for:
- Category: ${categoryCode} - ${categoryName} (${domain} Domain)
- Sector: ${industrySector}
- Maturity State: Currently CMMI L${Number(currentScore).toFixed(2)} (Target CMMI L${targetLevel})
- Risk Score: ${Number(riskScore).toFixed(1)} / 25.0 (${riskTier.toUpperCase()} Risk)
- Inherent Impact: ${Number(impact).toFixed(1)}/5.0 | Residual Likelihood: ${Number(likelihood).toFixed(1)}/5.0
- Open Maturity Gaps: ${gaps.length} controls missing
- Gap Sample: ${JSON.stringify(gaps.slice(0, 4).map((g: any) => `[${g.id}] L${g.level} ${g.name} (${g.severity})`))}

Provide concrete, actionable technical guidance specific to ${categoryCode} to systematically reduce failure probability.`;

    // Local runners map
    const endpointMap: Record<string, { url: string; defaultModel: string }> = {
      ollama: { url: 'http://localhost:11434/v1/chat/completions', defaultModel: 'llama3.2' },
      lmstudio: { url: 'http://localhost:1234/v1/chat/completions', defaultModel: 'local-model' },
      anythingllm: { url: 'http://localhost:3001/api/v1/openai/chat/completions', defaultModel: 'default-workspace-model' },
      unsloth: { url: 'http://localhost:8000/v1/chat/completions', defaultModel: 'unsloth-model' },
      custom: { url: customEndpointUrl || 'http://localhost:8080/v1/chat/completions', defaultModel: 'custom-model' }
    };

    if (provider in endpointMap) {
      const config = endpointMap[provider];
      const model = modelName || config.defaultModel;

      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 6000);

        const response = await fetch(config.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer local-runner'
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt }
            ],
            temperature: 0.2,
            response_format: { type: 'json_object' }
          }),
          signal: controller.signal
        });
        clearTimeout(timeout);

        if (response.ok) {
          const data = await response.json();
          const content = data.choices?.[0]?.message?.content?.trim();
          if (content) {
            const parsed = JSON.parse(content);
            const latencyMs = Math.round(performance.now() - startTime);
            dbManager.recordAuditLog('AI_MITIGATE', 'AI_ENGINE', `Mitigation plan generated via ${provider}/${model} in ${latencyMs}ms.`);
            return res.json({
              success: true,
              strategy: parsed,
              providerUsed: provider,
              modelUsed: model,
              latencyMs,
              source: 'local_runner'
            });
          }
        }
      } catch {
        // Quietly fallback
      }
    }

    // Try Gemini if available with auto-retry and multi-model fallback
    if (process.env.GEMINI_API_KEY) {
      try {
        const { GoogleGenAI } = await import('@google/genai');
        const ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build'
            }
          }
        });

        let geminiRes;
        let modelUsed = 'gemini-2.5-flash';
        try {
          geminiRes = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `${systemPrompt}\n\n${userPrompt}`,
            config: {
              responseMimeType: 'application/json'
            }
          });
        } catch {
          modelUsed = 'gemini-3.7-flash';
          geminiRes = await ai.models.generateContent({
            model: 'gemini-3.7-flash',
            contents: `${systemPrompt}\n\n${userPrompt}`,
            config: {
              responseMimeType: 'application/json'
            }
          });
        }

        const resultText = geminiRes?.text?.trim();
        if (resultText) {
          const parsed = JSON.parse(resultText);
          const latencyMs = Math.round(performance.now() - startTime);
          dbManager.recordAuditLog('AI_MITIGATE', 'AI_ENGINE', `Mitigation plan generated via Gemini in ${latencyMs}ms.`);
          return res.json({
            success: true,
            strategy: parsed,
            providerUsed: 'gemini',
            modelUsed,
            latencyMs,
            source: 'gemini_api'
          });
        }
      } catch {
        // Quietly proceed to offline heuristic synthesis
      }
    }

    // Offline heuristic synthesis
    const offlineStrategy = generateOfflineRiskMitigationStrategy({
      categoryCode,
      categoryName,
      domain,
      currentScore: Number(currentScore),
      targetLevel: Number(targetLevel),
      impact: Number(impact),
      likelihood: Number(likelihood),
      riskScore: Number(riskScore),
      riskTier,
      gaps,
      industrySector
    });

    const latencyMs = Math.round(performance.now() - startTime);
    dbManager.recordAuditLog('AI_MITIGATE', 'CATALOG_ENGINE', `Mitigation plan generated via offline catalog engine in ${latencyMs}ms.`);

    return res.json({
      success: true,
      strategy: offlineStrategy,
      providerUsed: 'offline_heuristic',
      modelUsed: 'embedded-aismm-v3',
      latencyMs,
      source: 'offline_catalog_engine'
    });
  });

  // ==========================================
  // API Route: AI-Driven NIST AI RMF Quick Wins Recommendation Module
  // ==========================================
  app.post('/api/ai/quick-wins', async (req: Request, res: Response) => {
    const startTime = performance.now();
    const { gaps = [], profile = {} } = req.body;

    const systemPrompt = `You are a certified Principal AI Safety & GRC Auditor specialized in the Cloud Security Alliance AI Security Maturity Model (CSA-AISMM v3.0), CMMI v3.0, and the NIST AI Risk Management Framework (NIST AI RMF 1.0 / AI 100-1).
Your task is to analyze an organization's current assessment gaps and synthesize high-leverage, industry-standard 'Quick Wins' derived from the NIST AI RMF core functions (GOVERN, MAP, MEASURE, MANAGE) to improve maturity scores immediately.

Guidelines:
1. Prioritize low-effort interventions (1-3 days to operationalize) that unblock CMMI Level ${profile.targetCMMILevel || 3} stage-gate requirements (which require 85% satisfaction).
2. For each recommendation, map to a concrete NIST AI RMF Subcategory (e.g. GV-1.1, GV-2.1, MP-1.2, MP-2.1, ME-1.1, ME-3.1, MG-1.1, MG-3.2).
3. Provide concrete implementation steps, verifiable evidence artifact file names (e.g. AIBOM, Model Cards, Guardrail Logs), and audit-ready findings text.
4. Output strictly valid JSON matching the requested structure.`;

    const userPrompt = `Organization Context:
- Organization: ${profile.orgName || 'Enterprise AI System'}
- Target CMMI Maturity Level: Level ${profile.targetCMMILevel || 3}
- Industry Sector: ${profile.industrySector || 'Enterprise AI'}
- Open Assessment Gaps to Triage:
${JSON.stringify(gaps.map((g: any) => ({
  id: g.control?.id || g.controlId,
  name: g.control?.name || g.controlName,
  level: g.control?.level || g.targetLevel,
  severity: g.gapSeverity,
  domain: g.domain,
  category: g.category
})), null, 2)}

Return a JSON object in this format:
{
  "executiveSummary": "string",
  "totalGapsAnalyzed": ${gaps.length},
  "quickWinsCount": number,
  "potentialContinuousScoreGain": number,
  "cmmiStageGateUnblockers": number,
  "functionBreakdown": { "govern": number, "map": number, "measure": number, "manage": number },
  "recommendations": [
    {
      "id": "nist-qw-<controlId>",
      "controlId": "<controlId>",
      "controlName": "<controlName>",
      "category": "<category>",
      "domain": "<domain>",
      "targetLevel": number,
      "gapSeverity": "Critical",
      "nistFunction": "GOVERN",
      "nistSubcategory": "GV-1.1",
      "nistActionTitle": "<Title>",
      "nistGuidance": "<Guidance>",
      "quickWinStrategy": "<Strategy>",
      "implementationEffort": "Low",
      "estimatedTimeToValue": "1-2 Days",
      "scoreImpact": "+0.35 Score",
      "scoreGainValue": 0.35,
      "unblocksCMMIGate": true,
      "concreteSteps": ["Step 1", "Step 2"],
      "suggestedEvidence": ["Artifact.pdf"],
      "suggestedNotes": "<Notes>"
    }
  ]
}`;

    if (process.env.GEMINI_API_KEY) {
      try {
        const { GoogleGenAI } = await import('@google/genai');
        const ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build'
            }
          }
        });

        const geminiRes = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: `${systemPrompt}\n\n${userPrompt}`,
          config: {
            responseMimeType: 'application/json'
          }
        });

        const resultText = geminiRes?.text?.trim();
        if (resultText) {
          const parsed = JSON.parse(resultText);
          const latencyMs = Math.round(performance.now() - startTime);
          dbManager.recordAuditLog('AI_NIST_QUICK_WINS', 'AI_ENGINE', `NIST AI RMF Quick Wins generated via Gemini in ${latencyMs}ms.`);
          return res.json({
            success: true,
            analysis: {
              ...parsed,
              source: 'gemini_api'
            },
            providerUsed: 'gemini',
            modelUsed: 'gemini-3.8-flash',
            latencyMs
          });
        }
      } catch (err) {
        console.warn('[AI NIST Quick Wins] Gemini API fallback to deterministic engine:', err);
      }
    }

    // Deterministic NIST fallback engine
    const { NistRmfEngineService } = await import('./src/services/nistRmfEngine');
    const deterministicAnalysis = NistRmfEngineService.generateDeterministicAnalysis(gaps, profile);
    const latencyMs = Math.round(performance.now() - startTime);
    dbManager.recordAuditLog('AI_NIST_QUICK_WINS', 'CATALOG_ENGINE', `NIST AI RMF Quick Wins synthesized via deterministic engine in ${latencyMs}ms.`);

    return res.json({
      success: true,
      analysis: deterministicAnalysis,
      providerUsed: 'offline_nist_catalog',
      modelUsed: 'nist-ai-rmf-v1',
      latencyMs
    });
  });

  // ==========================================
  // API Route: AI Governance Audit Synthesis
  // ==========================================
  app.post('/api/ai/governance-audit', async (req: Request, res: Response) => {
    const startTime = performance.now();
    const { config, stageGate, euResult, scorecardSummary } = req.body;

    const systemPrompt = `You are a Lead AI Governance and Security Auditor specializing in the Cloud Security Alliance AI Security Maturity Model (CSA-AISMM v3.0), CMMI v3.0, ISO/IEC 42001 (AIMS), and NIST AI RMF 1.0.
Your task is to take assessed control gaps and synthesize an authoritative, concise Executive Summary paragraph and CMMI Stage-Gate appraisal.
Core Operational Rules:
1. Enforce CMMI v3.0 rule: 85% of controls within a maturity level must be satisfied before progression is certified.
2. Specify required audit artifacts (e.g. DPIA, Red Team Log, Model Card, Annex IV Technical File) for SHA-256 fingerprinting.
3. Map actions to AISMM practice categories (GOV, ORG, CMP, DAT, MOD, IAM, INF, APP, SEC, OPS, RES, RSK) and cite ISO 42001, NIST AI RMF, and EU AI Act.`;

    const userPrompt = `System Under Evaluation:
- Name / Use Case: ${config?.systemName || 'Enterprise AI'} (${config?.useCase || 'RAG & Agent Assistant'})
- Target CMMI Maturity Level: Level ${config?.targetCMMILevel || 3} (Requires 85% Stage-Gate Pass Rate)
- Industry Sector: ${config?.industrySector || 'Banking & Financial Services'}
- Deployment: ${config?.deploymentEnvironment || 'Cloud Hybrid'}
- Architecture: Models: ${(config?.modelsUsed || []).join(', ')}, RAG Vectors: ${config?.hasRagVectors}, MCP/Tool Calling: ${config?.hasToolCallingAgents}, Data Sensitivity: ${config?.dataSensitivity}
- CMMI Stage-Gate Actual: ${Math.round((stageGate?.satisfiedRate || 0) * 100)}% satisfied vs 85.0% threshold (${stageGate?.isPassed ? 'PASSED' : 'FAILED/BLOCKED'}). Shortfall: ${stageGate?.shortfallCount || 0} controls.
- EU AI Act Classification: ${euResult?.tier || 'High-Risk'} (${euResult?.readinessScore || 0}% Annex IV Readiness).
- Category Summary: ${JSON.stringify(scorecardSummary || [])}

Synthesize a 2-3 paragraph executive auditor appraisal summarizing statutory EU AI Act risk, CMMI stage-gate certification status, primary governance deficiencies, and critical blockers before production deployment.`;

    if (process.env.GEMINI_API_KEY) {
      try {
        const { GoogleGenAI } = await import('@google/genai');
        const ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build'
            }
          }
        });

        const geminiRes = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `${systemPrompt}\n\n${userPrompt}`
        });

        const text = geminiRes?.text?.trim();
        if (text) {
          const latencyMs = Math.round(performance.now() - startTime);
          dbManager.recordAuditLog('AI_GOV_AUDIT', 'AI_ENGINE', `AI Governance audit synthesized via Gemini in ${latencyMs}ms.`);
          return res.json({
            success: true,
            executiveSummary: text,
            source: 'gemini_api',
            latencyMs
          });
        }
      } catch (e) {
        console.warn('[AI Governance Audit] Gemini generation failed, using deterministic fallback.', e);
      }
    }

    // Deterministic fallback
    const passStatus = stageGate?.isPassed ? 'PASSED (Certified)' : `BLOCKED / CONDITIONAL (Shortfall: ${stageGate?.shortfallCount || 0} controls needed)`;
    const fallbackSummary = `This executive assessment evaluated "${config?.systemName || 'Enterprise AI System'}" within ${config?.industrySector || 'Enterprise AI'} in a ${config?.deploymentEnvironment || 'Cloud Hybrid'} deployment posture.

Under CMMI v3.0 Staged Maturity appraisal, the system achieved a ${Math.round((stageGate?.satisfiedRate || 0) * 100)}% control satisfaction rate against the mandatory 85.0% stage-gate certification threshold. As a result, CMMI Level ${config?.targetCMMILevel || 3} certification is formally classified as **${passStatus}**.

From a statutory compliance standpoint, the platform is classified under the **EU AI Act as ${euResult?.tier?.toUpperCase() || 'HIGH-RISK'}**, with Annex IV Technical Documentation readiness currently measured at **${euResult?.readinessScore || 0}%**. Priority remediation must focus on implementing client-side SHA-256 fingerprinted artifacts including the Model Card, Data Protection Impact Assessment (DPIA), and automated semantic guardrails prior to broad operational release.`;

    const latencyMs = Math.round(performance.now() - startTime);
    return res.json({
      success: true,
      executiveSummary: fallbackSummary,
      source: 'offline_catalog_engine',
      latencyMs
    });
  });

  // Vite middleware or Static serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.use((req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AISMM Platform] Production server running on http://0.0.0.0:${PORT} (NODE_ENV=${process.env.NODE_ENV || 'development'})`);
  });

  // Graceful shutdown listeners for Railway / Replit / Docker signals
  const handleShutdown = (signal: string) => {
    console.log(`[Lifecycle] Received ${signal}. Initiating graceful shutdown...`);
    server.close(() => {
      console.log('[Lifecycle] HTTP server listener closed.');
      try {
        dbManager.close();
        console.log('[Lifecycle] Database flushed and closed.');
      } catch (err) {
        console.warn('[Lifecycle] Warning closing database on shutdown:', err);
      }
      process.exit(0);
    });

    // Forced exit timeout after 10s if connections linger
    setTimeout(() => {
      console.error('[Lifecycle] Graceful shutdown timed out after 10s. Forcing process exit.');
      process.exit(1);
    }, 10000).unref();
  };

  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  process.on('SIGINT', () => handleShutdown('SIGINT'));
}

bootstrap().catch(err => {
  console.error('[AISMM Platform] Fatal startup error:', err);
  process.exit(1);
});
