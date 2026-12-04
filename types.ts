export enum NISTPillar {
  Identify = 'Identify',
  Protect = 'Protect',
  Detect = 'Detect',
  Respond = 'Respond',
  Recover = 'Recover'
}

export interface Question {
  id: string;
  category: NISTPillar | string;
  text: string;
  explanation: string;
  example: string;
}

export interface MaturityLevel {
  level: number;
  title: string;
  description: string;
}

export interface AssessmentResult {
  subject: string;
  score: number;
  fullMark: number;
}

// Full AISMM Types for CMMI x CSA-AISMM Framework
export type AISMMDomain = 'Foundational' | 'Structural' | 'Procedural';
export type DomainType = AISMMDomain;

export type CategoryCode = 
  | 'GOV' 
  | 'ORG' 
  | 'IAM' 
  | 'MON' 
  | 'INF' 
  | 'MOD' 
  | 'APP' 
  | 'DAT' 
  | 'RSK' 
  | 'DEV' 
  | 'CMP' 
  | 'IR';

export type DeploymentType = 'All' | 'Self-Hosted' | 'PaaS' | 'API/SaaS';

export type AssessmentMode = 'Manual' | 'Automated' | 'Either';

export type ControlStatus = 'not_implemented' | 'partially_implemented' | 'implemented' | 'not_applicable';

export type CMMIWorkItemType = 'Requirement' | 'Risk' | 'Change Request' | 'Review' | 'Task';
export type CMMIState = 'Proposed' | 'Active' | 'Resolved' | 'Closed';
export type CMMISeverity = '1 - Critical' | '2 - High' | '3 - Medium' | '4 - Low';

export interface SmartGuidance {
  specific: string;
  measurable: string;
  achievable: string;
  relevant: string;
  timeBound: string;
  suggestedArtifacts: string[];
}

export interface AISMMControl {
  id: string;
  code: CategoryCode;
  category: string;
  domain: AISMMDomain;
  level: number;
  name: string;
  description: string;
  mode: AssessmentMode;
  deploymentTypes: DeploymentType[];
  aicmMapping: string[];
  externalRefs: string;
  cmmiProcessArea?: string; // e.g. 'RSKM', 'PPQA', 'DAR', 'VER', 'VAL', 'TS', 'PI'
  cmmiPractice?: string;
  smartGuidance: SmartGuidance;
}

export interface AISMMCategoryMeta {
  code: CategoryCode;
  name: string;
  domain: AISMMDomain;
  totalControls: number;
  description: string;
}

export interface ControlEvaluation {
  controlId: string;
  status: ControlStatus;
  notes?: string;
  targetLevel?: number;
  evaluatedAt?: string;
  evidenceIds?: string[];
  // CMMI-aligned tracking fields (Azure DevOps Process Guidance)
  cmmiWorkItemType?: CMMIWorkItemType;
  cmmiState?: CMMIState;
  cmmiSeverity?: CMMISeverity;
  cmmiProcessArea?: string;
  implementationPct?: number; // 0 - 100%
  remediationOwner?: string;
  targetDate?: string;
  justification?: string;
}

export interface EvidenceArtifact {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  sha256: string;
  uploadedAt: string;
  controlId?: string;
  categoryCode?: CategoryCode;
  notes?: string;
  dataUrl?: string; // base64 / blob representation for local air-gapped storage
}

export interface CategoryScore {
  code: CategoryCode;
  name: string;
  domain: AISMMDomain;
  score: number; // 0.0 - 5.0
  targetScore: number;
  stagedLevel: number;
  implementedCount: number;
  partialCount: number;
  notImplementedCount: number;
  naCount: number;
  totalApplicable: number;
  levelBreakdown: Record<number, { total: number; implemented: number; partial: number; percentage: number }>;
}

export interface DomainScore {
  domain: AISMMDomain;
  score: number; // 0.0 - 5.0
  targetScore: number;
  categories: CategoryScore[];
}

export interface StagedMaturityResult {
  overallAchievedLevel: number; // 1 to 5
  overallTargetLevel: number;
  levelPassStatus: Record<number, {
    level: number;
    requiredRate: number; // 0.85
    achievedRate: number; // 0.0 - 1.0
    passed: boolean;
    totalControls: number;
    satisfiedControls: number;
  }>;
  continuousScore: number; // 0.0 - 5.0
  domainScores: DomainScore[];
  categoryScores: CategoryScore[];
  totalEvaluated: number;
  totalControls: number;
  completionPercentage: number;
}

export interface RemediationGapItem {
  control: AISMMControl;
  currentStatus: ControlStatus;
  targetLevel: number;
  gapSeverity: 'Critical' | 'High' | 'Medium' | 'Low';
  smartRemediation: SmartGuidance;
  domain: AISMMDomain;
  category: string;
}

export type NistRmfFunction = 'GOVERN' | 'MAP' | 'MEASURE' | 'MANAGE';

export interface NistQuickWinRecommendation {
  id: string;
  controlId: string;
  controlName: string;
  category: string;
  domain: AISMMDomain;
  targetLevel: number;
  gapSeverity: 'Critical' | 'High' | 'Medium' | 'Low';
  nistFunction: NistRmfFunction;
  nistSubcategory: string; // e.g. "GV-1.2", "MP-2.3", "ME-2.1", "MG-1.3"
  nistActionTitle: string;
  nistGuidance: string;
  quickWinStrategy: string;
  implementationEffort: 'Low' | 'Medium';
  estimatedTimeToValue: string; // e.g., "1-2 Days", "Immediate (Scripted)", "Within 1 Week"
  scoreImpact: string; // e.g., "+0.45 Score & Unblocks L2 Gate"
  scoreGainValue: number; // e.g. 0.35
  unblocksCMMIGate: boolean;
  concreteSteps: string[];
  suggestedEvidence: string[];
  suggestedNotes: string;
}

export interface NistQuickWinsAnalysisResult {
  executiveSummary: string;
  totalGapsAnalyzed: number;
  quickWinsCount: number;
  potentialContinuousScoreGain: number; // e.g. +1.4
  cmmiStageGateUnblockers: number;
  recommendations: NistQuickWinRecommendation[];
  functionBreakdown: {
    govern: number;
    map: number;
    measure: number;
    manage: number;
  };
  generatedAt: string;
  source: 'gemini_api' | 'offline_catalog_engine';
}

export type IndustrySector =
  | 'Banking & Financial Services'
  | 'Healthcare & Life Sciences'
  | 'Retail & E-Commerce'
  | 'SaaS & Enterprise Software'
  | 'Hotel'
  | 'Aviation'
  | 'Public Sector & Education';

export type SectorRiskTier = 'Critical' | 'High' | 'Moderate-High' | 'High-Regulated';

export interface IndustrySectorRiskProfile {
  id: string;
  name: IndustrySector;
  displayName: string;
  tagline: string;
  icon: string;
  riskTier: SectorRiskTier;
  defaultTargetLevel: number;
  recommendedScope: DeploymentType;
  primaryThreatVectors: string[];
  regulatoryFrameworks: string[];
  priorityCategoryCodes: CategoryCode[];
  sampleWorkloads: string[];
  keyRiskFactors: {
    title: string;
    description: string;
    impact: 'Critical' | 'High' | 'Medium';
    mitigation: string;
  }[];
  dataProtectionConsiderations: {
    area: string;
    concern: string;
    requirement: string;
  }[];
  cmmiGuidanceNotes: string;
}

export interface OrganizationProfile {
  orgName: string;
  assessorName: string;
  assessmentDate: string;
  deploymentScope: DeploymentType;
  targetCMMILevel: number;
  // Enhanced Organizational Context fields
  industrySector?: IndustrySector;
  department?: string;
  aiSystemName?: string;
  aiSystemDescription?: string;
  riskAppetite?: 'Conservative' | 'Moderate' | 'Aggressive';
  regulatoryObligations?: string[];
  primaryHostingModel?: string;
  region?: string;
  onboardingCompleted?: boolean;
  notes?: string;
}

export interface DBHealthMetrics {
  status: 'online' | 'degraded' | 'error';
  engine: string;
  sqliteVersion: string;
  dbPath: string;
  fileSizeBytes: number;
  fileSizeFormatted: string;
  pageSize: number;
  pageCount: number;
  integrityCheck: string;
  isIntegrityOk: boolean;
  journalMode: string;
  tables: {
    name: string;
    rowCount: number;
  }[];
  totalRecords: number;
  benchmarkLatencyMs: number;
  lastOptimizedAt?: string;
}

export interface ServerTelemetry {
  totalRequests: number;
  status2xx: number;
  status4xx: number;
  status5xx: number;
  recentRequests: {
    id: string;
    method: string;
    path: string;
    status: number;
    durationMs: number;
    timestamp: string;
    ip: string;
  }[];
}

export interface ServerHealthData {
  status: 'online' | 'degraded' | 'error';
  timestamp: string;
  server: {
    uptimeSeconds: number;
    uptimeFormatted: string;
    nodeVersion: string;
    pid: number;
    platform: string;
    architecture: string;
    cpuCores: number;
    serverStartedAt: string;
    systemLoadAvg: number[];
    memory: {
      rssBytes: number;
      rssFormatted: string;
      heapTotalBytes: number;
      heapTotalFormatted: string;
      heapUsedBytes: number;
      heapUsedFormatted: string;
      externalBytes: number;
      externalFormatted: string;
      heapUtilizationPercent: number;
    };
  };
  database: DBHealthMetrics;
  telemetry: ServerTelemetry;
}

export interface DBAuditLog {
  id: number;
  timestamp: string;
  eventType: string;
  category: string;
  message: string;
  ipAddress: string;
  details?: string;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  userName: string;
  actionTaken: string;
  statusChange: string;
  severity: 'Critical' | 'Warning' | 'Compliant' | 'Info';
  details?: string;
}

// AI Assist & Local Endpoint Integration Types
export type AIProviderType = 'ollama' | 'lmstudio' | 'anythingllm' | 'unsloth' | 'custom' | 'gemini' | 'offline_heuristic';

export type AIAssistAction = 'sample' | 'refine' | 'rephrase' | 'expand';

export interface LocalAIPlatformMeta {
  id: AIProviderType;
  name: string;
  tagline: string;
  icon: string;
  defaultUiUrl: string;
  defaultApiBaseUrl: string;
  openAiChatRoute: string;
  purpose: string;
  defaultModel: string;
  docsUrl?: string;
}

export interface LocalAIEndpointConfig {
  activeProvider: AIProviderType;
  aiAssistEnabled: boolean;
  endpoints: Record<AIProviderType, {
    enabled: boolean;
    baseUrl: string;
    chatRoute: string;
    model: string;
    apiKey?: string;
    timeoutMs: number;
  }>;
}

export interface LocalEndpointHealthCheck {
  provider: AIProviderType;
  name: string;
  endpointUrl: string;
  status: 'online' | 'offline' | 'unreachable' | 'checking';
  latencyMs?: number;
  detectedModels?: string[];
  errorMessage?: string;
  checkedAt: string;
}

export interface AIAssistRequest {
  action: AIAssistAction;
  controlId: string;
  controlName: string;
  controlCategory: string;
  controlLevel: number;
  controlDescription: string;
  smartGuidance?: SmartGuidance;
  externalRefs?: string;
  industrySector?: string;
  currentDraft: string;
  provider?: AIProviderType;
  customEndpointUrl?: string;
  modelName?: string;
}

export interface AIAssistResponse {
  success: boolean;
  action: AIAssistAction;
  resultText: string;
  providerUsed: AIProviderType;
  modelUsed: string;
  latencyMs: number;
  source: 'local_runner' | 'gemini_api' | 'offline_catalog_engine';
  error?: string;
}

// =========================================================================
// AI Governance & Compliance Co-Pilot Types (ISO 42001, NIST AI RMF, EU AI Act)
// =========================================================================

export type EUAiActRiskTier = 'Unacceptable' | 'High-Risk' | 'Limited' | 'Minimal';

export interface SystemArchitectureConfig {
  systemName: string;
  useCase: string;
  targetCMMILevel: number;
  industrySector: IndustrySector | string;
  deploymentEnvironment: 'On-Prem Air-Gapped' | 'Cloud Hybrid' | 'Multi-tenant SaaS' | string;
  modelsUsed: string[];
  hasRagVectors: boolean;
  hasToolCallingAgents: boolean;
  hasMcpAgents: boolean;
  hasExternalDataSources: boolean;
  dataSensitivity: 'Public' | 'Internal' | 'Confidential' | 'Restricted/PII';
}

export interface GovernanceScorecardItem {
  categoryCode: CategoryCode | string;
  categoryName: string;
  domain: AISMMDomain;
  currentCMMILevel: number;
  targetLevel: number;
  status: 'Compliant' | 'Partial' | 'Non-Compliant';
  requiredArtifact: string;
  identifiedGap: string;
  standardClauses: {
    iso: string;
    nist: string;
    eu: string;
  };
  missingControlsCount: number;
}

export interface GovernanceThreatItem {
  categoryCode: string;
  categoryName: string;
  likelihood: number; // 1-5
  inherentImpact: number; // 1-5
  riskScore: number;
  riskTier: 'Critical' | 'High' | 'Medium' | 'Low';
  mitreAtlasTechniques: string[];
  owaspLlmRefs: string[];
}

export interface RemediationActionItem {
  id: string;
  title: string;
  category: string;
  actionDescription: string;
  standardClause: string;
  requiredArtifact: string;
  cmmiLevel: number;
  timeframe: string;
}

export interface GovernanceBacklogUserStory {
  id: string;
  title: string;
  category: string;
  userStory: string;
  acceptanceCriteria: string[];
  cmmiStageGateImpact: string;
  standardsCitation: string;
  requiredArtifact: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  devOpsType: 'User Story' | 'Task' | 'Feature';
  storyPoints: number;
}

export interface AIGovernanceAuditReport {
  systemConfig: SystemArchitectureConfig;
  executiveSummary: string;
  euAiActRiskTier: EUAiActRiskTier;
  euAiActJustification: string;
  annexIvReadinessScore: number; // 0-100%
  cmmiStageGate: {
    targetLevel: number;
    satisfiedRate: number; // e.g. 0.72
    requiredRate: number; // 0.85
    isPassed: boolean;
    satisfiedControlsCount: number;
    totalTargetControlsCount: number;
    shortfallCount: number;
    blockerControls: { id: string; name: string; category: string; level: number }[];
  };
  scorecard: GovernanceScorecardItem[];
  threatPrioritization: GovernanceThreatItem[];
  remediationBlueprint: {
    phase1Immediate: RemediationActionItem[];
    phase2Institutionalization: RemediationActionItem[];
    phase3Optimizing: RemediationActionItem[];
  };
  backlogExport: GovernanceBacklogUserStory[];
  iso42001ClauseReadiness: {
    clause: string;
    title: string;
    status: 'Implemented' | 'Partial' | 'Gap';
    artifact: string;
  }[];
  generatedAt: string;
  engineVersion: string;
}

