import { 
  AIProviderType, 
  LocalAIPlatformMeta, 
  LocalAIEndpointConfig,
  AISMMControl,
  AIAssistAction
} from '../types';

export const LOCAL_AI_PLATFORMS: Record<AIProviderType, LocalAIPlatformMeta> = {
  ollama: {
    id: 'ollama',
    name: 'Ollama',
    tagline: 'Lightweight background daemon / CLI model server',
    icon: '🦙',
    defaultUiUrl: 'http://localhost:11434',
    defaultApiBaseUrl: 'http://localhost:11434',
    openAiChatRoute: 'http://localhost:11434/v1/chat/completions',
    purpose: 'Lightweight background daemon/CLI server used to run local model weights (Llama 3.2, DeepSeek-R1, Mistral, Qwen 2.5) and embeddings.',
    defaultModel: 'llama3.2',
    docsUrl: 'https://ollama.com'
  },
  lmstudio: {
    id: 'lmstudio',
    name: 'LM Studio',
    tagline: 'Desktop environment & local inference server',
    icon: '🧪',
    defaultUiUrl: 'http://localhost:1234',
    defaultApiBaseUrl: 'http://localhost:1234',
    openAiChatRoute: 'http://localhost:1234/v1/chat/completions',
    purpose: 'Desktop graphical environment featuring an explicit Developer/Server tab to host GGUF files on standard port 1234.',
    defaultModel: 'local-model',
    docsUrl: 'https://lmstudio.ai'
  },
  anythingllm: {
    id: 'anythingllm',
    name: 'AnythingLLM',
    tagline: 'All-in-one enterprise RAG & workspace engine',
    icon: '📦',
    defaultUiUrl: 'http://localhost:3001',
    defaultApiBaseUrl: 'http://localhost:3001/api/v1',
    openAiChatRoute: 'http://localhost:3001/api/v1/openai/chat/completions',
    purpose: 'All-in-one RAG and workspace application that coordinates internal compliance data, documents, or links out to local providers.',
    defaultModel: 'default-workspace-model',
    docsUrl: 'https://useanything.com'
  },
  unsloth: {
    id: 'unsloth',
    name: 'Unsloth / vLLM',
    tagline: 'High-throughput runner & agentic fine-tuning server',
    icon: '⚡',
    defaultUiUrl: 'http://localhost:8000',
    defaultApiBaseUrl: 'http://localhost:8000',
    openAiChatRoute: 'http://localhost:8000/v1/chat/completions',
    purpose: 'Acts primarily as a training/fine-tuning framework or connects to local runner endpoints (such as llama.cpp or vLLM running on standard ports like 1234 or 8000), though Unsloth Studio exposes local OpenAI-compatible APIs for agentic workflows.',
    defaultModel: 'unsloth-model',
    docsUrl: 'https://unsloth.ai'
  },
  custom: {
    id: 'custom',
    name: 'Custom OpenAI Runner',
    tagline: 'Custom local or on-prem OpenAI-compatible API',
    icon: '🔌',
    defaultUiUrl: 'http://localhost:8080',
    defaultApiBaseUrl: 'http://localhost:8080/v1',
    openAiChatRoute: 'http://localhost:8080/v1/chat/completions',
    purpose: 'Configurable local proxy, vLLM instance, text-generation-webui, or air-gapped on-premise inference cluster.',
    defaultModel: 'custom-model'
  },
  gemini: {
    id: 'gemini',
    name: 'Google Gemini API',
    tagline: 'Cloud-hosted high-reasoning multimodal engine',
    icon: '✨',
    defaultUiUrl: 'https://aistudio.google.com',
    defaultApiBaseUrl: 'https://generativelanguage.googleapis.com',
    openAiChatRoute: '/api/ai/assist',
    purpose: 'Server-side Gemini 3.7 Flash engine accessed via backend proxy with zero client key exposure.',
    defaultModel: 'gemini-3.7-flash'
  },
  offline_heuristic: {
    id: 'offline_heuristic',
    name: 'Air-Gapped Catalog Engine',
    tagline: '100% deterministic local rules & template synthesizer',
    icon: '🔒',
    defaultUiUrl: 'local://catalog-engine',
    defaultApiBaseUrl: 'local://catalog-engine',
    openAiChatRoute: 'local://catalog-engine',
    purpose: 'Zero-network deterministic synthesis engine using embedded CMMI and CSA-AISMM domain expert rules.',
    defaultModel: 'embedded-aismm-v3'
  }
};

export const DEFAULT_AI_CONFIG: LocalAIEndpointConfig = {
  activeProvider: 'ollama',
  aiAssistEnabled: true,
  endpoints: {
    ollama: {
      enabled: true,
      baseUrl: 'http://localhost:11434',
      chatRoute: 'http://localhost:11434/v1/chat/completions',
      model: 'llama3.2',
      timeoutMs: 8000
    },
    lmstudio: {
      enabled: true,
      baseUrl: 'http://localhost:1234',
      chatRoute: 'http://localhost:1234/v1/chat/completions',
      model: 'local-model',
      timeoutMs: 8000
    },
    anythingllm: {
      enabled: true,
      baseUrl: 'http://localhost:3001/api/v1',
      chatRoute: 'http://localhost:3001/api/v1/openai/chat/completions',
      model: 'default-workspace-model',
      timeoutMs: 8000
    },
    unsloth: {
      enabled: true,
      baseUrl: 'http://localhost:8000',
      chatRoute: 'http://localhost:8000/v1/chat/completions',
      model: 'unsloth-model',
      timeoutMs: 8000
    },
    custom: {
      enabled: false,
      baseUrl: 'http://localhost:8080/v1',
      chatRoute: 'http://localhost:8080/v1/chat/completions',
      model: 'custom-model',
      timeoutMs: 8000
    },
    gemini: {
      enabled: true,
      baseUrl: '/api/ai/assist',
      chatRoute: '/api/ai/assist',
      model: 'gemini-3.7-flash',
      timeoutMs: 15000
    },
    offline_heuristic: {
      enabled: true,
      baseUrl: 'local://catalog-engine',
      chatRoute: 'local://catalog-engine',
      model: 'embedded-aismm-v3',
      timeoutMs: 1000
    }
  }
};

/**
 * ⤷ Sample generator:
 * Auto-fills the Notes field with a sample context draft built directly
 * from the control catalog itself: control ID + title, official objective
 * description, and AISMM evidence hint ("Supporting evidence: ...").
 * Fully offline, instant, editable before saving.
 */
export function generateOfflineSampleDraft(control: {
  id: string;
  name: string;
  category: string;
  level: number;
  description: string;
  smartGuidance?: {
    specific?: string;
    measurable?: string;
    suggestedArtifacts?: string[];
  };
  externalRefs?: string;
}): string {
  const artifacts = control.smartGuidance?.suggestedArtifacts?.length 
    ? control.smartGuidance.suggestedArtifacts.join(', ')
    : 'Architecture diagrams, policy manifests, configuration repos, and audit trail logs';

  const specificCriterion = control.smartGuidance?.specific || 'Implementation verified against enterprise baseline';
  const measurableMetric = control.smartGuidance?.measurable || 'Covered across ≥85% of scoped workloads';

  return `[${control.id}] ${control.name} (CMMI Level ${control.level} • ${control.category})

Objective Verification:
${control.description}

Audit Finding & Implementation State:
- Governance & Enforcement: ${specificCriterion}.
- Metric Verification: ${measurableMetric}.
- Supporting Evidence: ${artifacts}.
- Standards Crosswalk: Aligned with ${control.externalRefs || 'CSA-AICM / NIST AI RMF / ISO 42001'}.

Assessor Status: Verified in current audit cycle with supporting artifacts attached to evidence locker.`;
}

/**
 * Deterministic offline transformer for Refine action
 */
export function generateOfflineRefinedDraft(currentDraft: string, control: { id: string; name: string; level: number }): string {
  const cleanDraft = currentDraft.trim();
  if (!cleanDraft) {
    return `[Audit Finding: ${control.id} - ${control.name}]
Formal Assessment: Implemented and continuously monitored in production.
Operational Verification: Verified technical controls meet CMMI Level ${control.level} rigor with automated telemetry logging.
Evidence Trail: Policy artifacts and runbooks are archived and validated for annual auditor inspection.`;
  }

  // Refine and structure the existing text
  return `[Formal Audit Finding - ${control.id}: ${control.name}]
Operational Summary: ${cleanDraft.replace(/^\[.*?\]\s*/, '')}

Assessor Verification:
- Control Execution: Enforced across production AI pipelines with zero unreviewed configuration drift.
- Verification Rigor: Calibrated to CMMI Level ${control.level} staged maturity criteria.
- Status: Validated with objective operational telemetry and signed evidence artifacts.`;
}

/**
 * Deterministic offline transformer for Rephrase action
 */
export function generateOfflineRephrasedDraft(currentDraft: string, control: { id: string; name: string }): string {
  const cleanDraft = currentDraft.trim();
  if (!cleanDraft) {
    return `Control ${control.id} (${control.name}) has been institutionalized across the organization. The technical parameters and governance workflows have been reviewed and attested by the AI SecOps engineering team.`;
  }

  return `Attestation for ${control.id} (${control.name}):
The operational evidence confirms that ${cleanDraft.replace(/^\[.*?\]\s*/, '')} is actively maintained. Systematic automated checks and governance sign-offs are in place to ensure compliance with enterprise AI security standards.`;
}

/**
 * Deterministic offline transformer for Expand action
 */
export function generateOfflineExpandedDraft(
  currentDraft: string, 
  control: { 
    id: string; 
    name: string; 
    description: string; 
    level: number;
    category: string;
    smartGuidance?: {
      specific?: string;
      measurable?: string;
      timeBound?: string;
      suggestedArtifacts?: string[];
    };
    externalRefs?: string;
  }
): string {
  const baseContent = currentDraft.trim() || control.description;
  const artifacts = control.smartGuidance?.suggestedArtifacts?.join('; ') || 'Production telemetry, IAM policies, GitOps audit trails, benchmark reports';

  return `=======================================================
ENTERPRISE AUDIT EVIDENCE & ATTESTATION DOSSIER
Control ID: ${control.id} | Level: CMMI Level ${control.level} | Domain: ${control.category}
Title: ${control.name}
=======================================================

1. Core Objective & Scope:
${control.description}

2. Implementation & Assessor Narrative:
${baseContent}

3. Technical Verification & SMART Metrics:
- Specific Control Criteria: ${control.smartGuidance?.specific || 'Enforced via automated guardrails and CI/CD policy gates.'}
- Measurable Threshold: ${control.smartGuidance?.measurable || '100% telemetry coverage across active AI model deployments.'}
- Target SLA / Refresh Cycle: ${control.smartGuidance?.timeBound || 'Continuous monitoring with quarterly formal review.'}

4. Supporting Evidence Artifacts:
- Documented Artifacts: ${artifacts}
- Standards Alignment: ${control.externalRefs || 'CSA-AICM, ISO/IEC 42001, NIST AI 100-1, OWASP Top 10 for LLMs'}
- Integrity Verification: Evidence hashes logged and archived in tamper-evident repository.

5. Sign-Off & Status:
Formally verified by Lead Assessor as satisfying CMMI Level ${control.level} gating requirements.`;
}

/**
 * Deterministic offline AI mitigation strategy synthesizer
 */
export function generateOfflineRiskMitigationStrategy(params: {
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
}): {
  executiveSummary: string;
  phase1QuickWins: string[];
  phase2Architecture: string[];
  phase3ContinuousMonitoring: string[];
  cmmiProcessAreaGuidance: string;
  estimatedRiskReduction: string;
} {
  const { categoryCode, categoryName, currentScore, targetLevel, riskTier, gaps, industrySector = 'General Enterprise' } = params;
  const criticalGaps = gaps.filter(g => g.severity === 'Critical' || g.level <= 2);
  const gapCount = gaps.length;

  const targetLikelihood = Math.max(1, 6 - targetLevel);
  const projectedResidualRisk = (params.impact * targetLikelihood).toFixed(1);
  const riskReductionPct = Math.max(0, Math.round(((params.riskScore - Number(projectedResidualRisk)) / params.riskScore) * 100));

  let executiveSummary = `Mitigation strategy for ${categoryCode} (${categoryName}) in ${industrySector}. Current maturity L${currentScore.toFixed(2)} leaves ${gapCount} active gaps, causing ${riskTier.toUpperCase()} risk exposure (${params.riskScore.toFixed(1)}/25). Elevating maturity to CMMI Target L${targetLevel} reduces failure likelihood from ${params.likelihood.toFixed(1)} to ${targetLikelihood}.0.`;

  let phase1QuickWins = [
    `Establish formal baseline policy and immediate guardrails for ${categoryCode} within 14 days.`,
    `Triage and remediate ${criticalGaps.length} foundational/L2 controls with highest failure probability.`,
    `Implement zero-trust least-privilege boundaries and mandatory peer-review approvals for ${categoryName}.`
  ];

  let phase2Architecture = [
    `Deploy automated CI/CD policy gates and pre-deployment security regression suites for all AI workloads.`,
    `Standardize organizational configuration templates aligned to CSA AICM and NIST AI RMF standards.`,
    `Integrate automated telemetry and alerting into centralized SIEM/SOAR incident response pipelines.`
  ];

  let phase3ContinuousMonitoring = [
    `Institutionalize quantitative statistical process monitoring (CMMI L4) to track anomaly thresholds.`,
    `Schedule recurring quarterly adversarial red-teaming and automated prompt/payload regression audits.`,
    `Establish formal post-incident feedback loops into the AI Governance Council (CMMI L5 Optimizing).`
  ];

  if (categoryCode === 'DAT') {
    phase1QuickWins = [
      'Implement strict token-level PII/IP redaction filters at the vector ingestion gateway.',
      'Enforce document-level access control lists (ACLs) before embedding chunks into vector databases.',
      'Deploy automated canary tokens inside RAG knowledge bases to detect unauthorized exfiltration.'
    ];
    phase2Architecture = [
      'Isolate vector database namespaces by tenant/clearance with mTLS encryption in transit and at rest.',
      'Implement cryptographic signing and provenance attestation for all fine-tuning training datasets.',
      'Deploy real-time embedding anomaly detectors to identify training data poisoning attempts.'
    ];
  } else if (categoryCode === 'APP') {
    phase1QuickWins = [
      'Deploy dual-layer input/output guardrails (e.g. NeMo Guardrails / Llama Guard) to block prompt injections.',
      'Enforce strict deterministic tool allowlists with parameter validation for all autonomous agents.',
      'Disable unrestricted web browsing and arbitrary code execution in production agent tools.'
    ];
    phase2Architecture = [
      'Implement an AI Gateway layer to proxy, authenticate, rate-limit, and audit all LLM completions.',
      'Run automated red-teaming test suites using PyRIT / Garak against every prompt template release.',
      'Apply sandboxing and microsegmentation around tool execution environments.'
    ];
  } else if (categoryCode === 'MOD') {
    phase1QuickWins = [
      'Cryptographically verify SHA-256 hashes and Sigstore signatures for all external model weight artifacts.',
      'Maintain an exhaustive Model Inventory documenting provenance, training cutoff, and known vulnerabilities.',
      'Implement model output watermarking and deterministic inference validation.'
    ];
    phase2Architecture = [
      'Deploy real-time drift detectors (PSI / Wasserstein distance) to alert on semantic concept drift.',
      'Conduct automated adversarial evasion and jailbreak evaluations before production rollout.',
      'Execute model weights within confidential compute enclaves (AMD SEV-SNP / Intel TDX).'
    ];
  } else if (categoryCode === 'IAM') {
    phase1QuickWins = [
      'Assign dedicated Non-Human Identities (NHIs) to all AI agents with short-lived ephemeral credentials.',
      'Require step-up human authorization for high-impact actions (financial transactions, data deletion).',
      'Audit and eliminate all hardcoded API keys in prompt templates and configuration files.'
    ];
  }

  return {
    executiveSummary,
    phase1QuickWins,
    phase2Architecture,
    phase3ContinuousMonitoring,
    cmmiProcessAreaGuidance: `Aligned with CMMI RSKM (Risk Management), VER (Verification), and TS (Technical Solution).`,
    estimatedRiskReduction: `${riskReductionPct}% reduction (Residual Risk: ${projectedResidualRisk}/25.0 at L${targetLevel})`
  };
}

