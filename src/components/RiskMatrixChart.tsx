import React, { useState, useMemo, useEffect } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  CartesianGrid
} from 'recharts';
import { CategoryScore, RemediationGapItem, OrganizationProfile, CategoryCode, AIProviderType } from '../types';
import { AISMM_CATEGORIES } from '../data/controlsCatalog';
import { AIService, AIMitigationResponse } from '../services/aiService';
import { LOCAL_AI_PLATFORMS } from '../data/aiEndpoints';
import { ThemeService, ThemeConfig, CHART_STYLES } from '../services/themeService';

interface RiskMatrixChartProps {
  categoryScores: CategoryScore[];
  gaps?: RemediationGapItem[];
  profile: OrganizationProfile;
  onNavigateToAssessment?: () => void;
  onNavigateToGaps?: () => void;
}

// Inherent Business Impact rating per AISMM Category (1.0 to 5.0 scale)
// Adjusted dynamically if industry sector emphasizes certain risk vectors
export const BASE_CATEGORY_IMPACT: Record<CategoryCode, { impact: number; rationale: string; threatScenario: string }> = {
  DAT: {
    impact: 5.0,
    rationale: 'Training data poisoning, PII/IP leakage in RAG, vector database unauthorized exfiltration.',
    threatScenario: 'Adversary poisons fine-tuning dataset or extracts proprietary customer IP via RAG injection.'
  },
  APP: {
    impact: 5.0,
    rationale: 'Direct prompt injection, SSRF via agent tools, autonomous AI agent privilege escalation.',
    threatScenario: 'Indirect prompt injection tricks LLM agent into executing arbitrary API calls or data deletion.'
  },
  MOD: {
    impact: 4.8,
    rationale: 'Model weight theft, adversarial evasion, backdoors in open weights, supply chain tampering.',
    threatScenario: 'Trojaned open-source model weights bypass safety filters upon trigger phrase activation.'
  },
  IAM: {
    impact: 4.5,
    rationale: 'Autonomous non-human AI identities, MCP tool authorization abuse, overprivileged tokens.',
    threatScenario: 'AI agent identity tokens stolen to gain lateral access across corporate enterprise cloud resources.'
  },
  INF: {
    impact: 4.2,
    rationale: 'GPU cluster compromise, container breakout in inference runners, cryptojacking on GPU nodes.',
    threatScenario: 'Vulnerability in CUDA runtime or inference server leads to host-level GPU infrastructure takeover.'
  },
  IR: {
    impact: 4.0,
    rationale: 'Lack of automated containment for runaway AI agent loops, delayed incident detection.',
    threatScenario: 'Undetected model inversion attack continuously extracts training records without forensic alerts.'
  },
  RSK: {
    impact: 3.8,
    rationale: 'Unvetted 3rd-party frontier APIs, unmonitored shadow AI adoption, vendor concentration risk.',
    threatScenario: 'Critical enterprise workflow breaks or leaks confidential queries due to unapproved SaaS AI API.'
  },
  CMP: {
    impact: 3.6,
    rationale: 'EU AI Act high-risk violations, ISO/IEC 42001 non-conformities, regulatory fines and audits.',
    threatScenario: 'Regulator imposes statutory penalty and suspension of customer-facing high-risk AI system.'
  },
  DEV: {
    impact: 3.4,
    rationale: 'Poisoned open-source packages in AI pipeline, untracked training scripts, missing AI-BOM.',
    threatScenario: 'Malicious Python package injected into ML training pipeline compromises model checkpoint build.'
  },
  MON: {
    impact: 3.2,
    rationale: 'Silent model performance/safety drift, lack of prompt/response audit telemetry, hallucination.',
    threatScenario: 'Model concept drift causes hallucinations in credit risk decisions without triggering alarms.'
  },
  GOV: {
    impact: 3.0,
    rationale: 'Absence of AI Acceptable Use policy, uncoordinated AI deployments, leadership blind spots.',
    threatScenario: 'Enterprise suffers public reputation damage from rogue hallucinating marketing chatbot.'
  },
  ORG: {
    impact: 2.5,
    rationale: 'Staff lack AI safety training, accidental input of secrets into external chatbots.',
    threatScenario: 'Employees paste unredacted source code and credentials into public frontier chatbots.'
  }
};

export const RiskMatrixChart: React.FC<RiskMatrixChartProps> = ({
  categoryScores,
  gaps = [],
  profile,
  onNavigateToAssessment,
  onNavigateToGaps
}) => {
  const [viewFormat, setViewFormat] = useState<'matrix' | 'scatter'>('matrix');
  const [selectedCategoryCode, setSelectedCategoryCode] = useState<CategoryCode | null>(null);
  const [hoveredCategoryCode, setHoveredCategoryCode] = useState<CategoryCode | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{ impact: number; likelihood: number } | null>(null);

  // Dynamic Theme Subscription
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(() => ThemeService.getConfig());

  useEffect(() => {
    const unsubscribe = ThemeService.subscribe(newConfig => {
      setThemeConfig(newConfig);
    });
    return unsubscribe;
  }, []);

  const chartSpec = CHART_STYLES[themeConfig.chartStyle] || CHART_STYLES.classic;

  // Domain theme color resolver (Foundational: accent, Structural: accent-2, Procedural: accent-3)
  const getDomainColor = (domain?: string) => {
    if (domain === 'Foundational') return 'var(--accent)';
    if (domain === 'Structural') return 'var(--accent-2)';
    if (domain === 'Procedural') return 'var(--accent-3)';
    return 'var(--accent)';
  };

  // AI Mitigation Generator State
  const [selectedAiProvider, setSelectedAiProvider] = useState<AIProviderType>('ollama');
  const [aiMitigationState, setAiMitigationState] = useState<{
    loading: boolean;
    data: AIMitigationResponse | null;
    error: string | null;
  }>({ loading: false, data: null, error: null });
  const [copiedStrategy, setCopiedStrategy] = useState(false);

  // Calculate sector impact modifier
  const sector = profile.industrySector || 'Banking & Financial Services';

  // Load default provider on mount
  useEffect(() => {
    const config = AIService.getConfig();
    if (config.activeProvider) {
      setSelectedAiProvider(config.activeProvider);
    }
  }, []);

  // Compute calculated risk mappings for all 12 categories
  const categoryRiskData = useMemo(() => {
    return categoryScores.map(cat => {
      const meta = AISMM_CATEGORIES.find(c => c.code === cat.code);
      const baseInfo = BASE_CATEGORY_IMPACT[cat.code] || {
        impact: 3.0,
        rationale: 'General AI system exposure',
        threatScenario: 'Unanticipated security failure'
      };

      // Sector-specific impact adjustments
      let adjustedImpact = baseInfo.impact;
      if (sector.includes('Banking') || sector.includes('Financial')) {
        if (cat.code === 'DAT' || cat.code === 'CMP' || cat.code === 'IAM') adjustedImpact = Math.min(5.0, adjustedImpact + 0.3);
      } else if (sector.includes('Healthcare')) {
        if (cat.code === 'DAT' || cat.code === 'MOD' || cat.code === 'CMP') adjustedImpact = Math.min(5.0, adjustedImpact + 0.3);
      } else if (sector.includes('Aviation')) {
        if (cat.code === 'INF' || cat.code === 'APP' || cat.code === 'IR') adjustedImpact = Math.min(5.0, adjustedImpact + 0.4);
      }

      // Likelihood calculation derived inversely from Maturity Score:
      // Score 5.0 (Optimizing) -> Likelihood = 1.0 (Rare)
      // Score 4.0 (Quant-Managed) -> Likelihood = 2.0 (Unlikely)
      // Score 3.0 (Defined) -> Likelihood = 3.0 (Possible)
      // Score 2.0 (Managed) -> Likelihood = 4.0 (Likely)
      // Score 1.0 (Initial) -> Likelihood = 5.0 (Almost Certain)
      const exactLikelihood = Math.max(1.0, Math.min(5.0, 6.0 - cat.score));
      const discreteLikelihood = Math.max(1, Math.min(5, Math.round(exactLikelihood)));
      const discreteImpact = Math.max(1, Math.min(5, Math.round(adjustedImpact)));

      // Composite Risk Score = Impact * Likelihood (1.0 to 25.0)
      const riskScore = adjustedImpact * exactLikelihood;

      // Risk Tier classification
      let riskTier: 'Critical' | 'High' | 'Medium' | 'Low';
      let tierColor: string;
      let tierBg: string;

      if (riskScore >= 16.0) {
        riskTier = 'Critical';
        tierColor = '#ef4444'; // red
        tierBg = 'rgba(239, 68, 68, 0.15)';
      } else if (riskScore >= 10.0) {
        riskTier = 'High';
        tierColor = '#f97316'; // orange
        tierBg = 'rgba(249, 115, 22, 0.15)';
      } else if (riskScore >= 5.0) {
        riskTier = 'Medium';
        tierColor = '#eab308'; // yellow
        tierBg = 'rgba(234, 179, 8, 0.15)';
      } else {
        riskTier = 'Low';
        tierColor = '#10b981'; // emerald
        tierBg = 'rgba(16, 185, 129, 0.15)';
      }

      // Count category gaps
      const categoryGaps = gaps.filter(g => g.control.code === cat.code);

      // Target risk calculation
      const targetLikelihood = Math.max(1, 6 - profile.targetCMMILevel);
      const projectedRisk = (adjustedImpact * targetLikelihood).toFixed(1);

      return {
        ...cat,
        fullName: meta?.name || cat.name,
        categoryDescription: meta?.description || '',
        impact: adjustedImpact,
        discreteImpact,
        likelihood: exactLikelihood,
        discreteLikelihood,
        riskScore,
        riskTier,
        tierColor,
        tierBg,
        rationale: baseInfo.rationale,
        threatScenario: baseInfo.threatScenario,
        categoryGaps,
        gapsCount: categoryGaps.length,
        criticalGapsCount: categoryGaps.filter(g => g.gapSeverity === 'Critical').length,
        projectedRisk
      };
    });
  }, [categoryScores, gaps, sector, profile.targetCMMILevel]);

  // Summary Metrics
  const summaryMetrics = useMemo(() => {
    const totalCurrentRisk = categoryRiskData.reduce((sum, item) => sum + item.riskScore, 0);
    const avgRiskScore = totalCurrentRisk / 12;

    // Inherent risk assumes baseline likelihood of 5.0 (Initial maturity)
    const inherentRisk = categoryRiskData.reduce((sum, item) => sum + (item.impact * 5.0), 0);
    const riskMitigatedPct = Math.max(0, Math.round(((inherentRisk - totalCurrentRisk) / inherentRisk) * 100));

    const criticalCount = categoryRiskData.filter(i => i.riskTier === 'Critical').length;
    const highCount = categoryRiskData.filter(i => i.riskTier === 'High').length;
    const mediumCount = categoryRiskData.filter(i => i.riskTier === 'Medium').length;
    const lowCount = categoryRiskData.filter(i => i.riskTier === 'Low').length;

    // Highest risk category
    const highestRisk = [...categoryRiskData].sort((a, b) => b.riskScore - a.riskScore)[0];

    // Risk appetite alignment
    const appetite = profile.riskAppetite || 'Moderate';
    let appetiteThreshold = 12.0; // Moderate
    if (appetite === 'Conservative') appetiteThreshold = 7.5;
    if (appetite === 'Aggressive') appetiteThreshold = 16.0;

    const isAppetiteCompliant = avgRiskScore <= appetiteThreshold;

    return {
      avgRiskScore,
      totalCurrentRisk,
      inherentRisk,
      riskMitigatedPct,
      criticalCount,
      highCount,
      mediumCount,
      lowCount,
      highestRisk,
      appetite,
      appetiteThreshold,
      isAppetiteCompliant
    };
  }, [categoryRiskData, profile.riskAppetite]);

  const selectedCategoryData = useMemo(() => {
    if (!selectedCategoryCode) return null;
    return categoryRiskData.find(c => c.code === selectedCategoryCode) || null;
  }, [categoryRiskData, selectedCategoryCode]);

  // Automatically trigger AI strategy generation when user clicks a category
  useEffect(() => {
    if (selectedCategoryData) {
      handleGenerateAiMitigation(selectedCategoryData, selectedAiProvider);
    } else {
      setAiMitigationState({ loading: false, data: null, error: null });
    }
  }, [selectedCategoryCode]);

  const handleGenerateAiMitigation = async (categoryData: any, provider: AIProviderType) => {
    setAiMitigationState({ loading: true, data: null, error: null });
    setCopiedStrategy(false);

    try {
      const response = await AIService.generateMitigationStrategy({
        categoryCode: categoryData.code,
        categoryName: categoryData.fullName,
        domain: categoryData.domain,
        currentScore: categoryData.score,
        targetLevel: profile.targetCMMILevel,
        impact: categoryData.impact,
        likelihood: categoryData.likelihood,
        riskScore: categoryData.riskScore,
        riskTier: categoryData.riskTier,
        gaps: categoryData.categoryGaps.map((g: any) => ({
          id: g.control.id,
          name: g.control.name,
          level: g.control.level,
          severity: g.gapSeverity,
          specificGuidance: g.control.smartGuidance?.specific
        })),
        industrySector: sector,
        provider
      });

      setAiMitigationState({
        loading: false,
        data: response,
        error: null
      });
    } catch (err: any) {
      setAiMitigationState({
        loading: false,
        data: null,
        error: err?.message || 'Failed to generate AI mitigation strategy.'
      });
    }
  };

  const handleCopyStrategy = () => {
    if (!aiMitigationState.data?.strategy) return;
    const s = aiMitigationState.data.strategy;
    const text = `=======================================================
AI SECURITY MITIGATION STRATEGY: [${selectedCategoryData?.code}] ${selectedCategoryData?.fullName}
=======================================================
Executive Summary:
${s.executiveSummary}

Phase 1: Tactical Quick Wins (14 Days):
${s.phase1QuickWins.map((q, idx) => `${idx + 1}. ${q}`).join('\n')}

Phase 2: Strategic Architecture & CI/CD Guardrails:
${s.phase2Architecture.map((a, idx) => `${idx + 1}. ${a}`).join('\n')}

Phase 3: Continuous Monitoring & Statistical Control:
${s.phase3ContinuousMonitoring.map((m, idx) => `${idx + 1}. ${m}`).join('\n')}

CMMI Alignment: ${s.cmmiProcessAreaGuidance}
Projected Reduction: ${s.estimatedRiskReduction}
(Generated via ${aiMitigationState.data.providerUsed} / ${aiMitigationState.data.modelUsed} in ${aiMitigationState.data.latencyMs}ms)`;

    navigator.clipboard.writeText(text);
    setCopiedStrategy(true);
    setTimeout(() => setCopiedStrategy(false), 3000);
  };

  // Color mapper for 5x5 heatmap cell based on coordinates (Impact Y: 1-5, Likelihood X: 1-5)
  const getCellSeverity = (impact: number, likelihood: number) => {
    const score = impact * likelihood;
    if (score >= 16) return { tier: 'Critical', bg: 'bg-rose-950/40 border-rose-600/60 text-rose-400', label: 'CRITICAL' };
    if (score >= 10) return { tier: 'High', bg: 'bg-amber-950/40 border-amber-600/60 text-amber-400', label: 'HIGH' };
    if (score >= 5) return { tier: 'Medium', bg: 'bg-yellow-950/30 border-yellow-600/40 text-yellow-300', label: 'MEDIUM' };
    return { tier: 'Low', bg: 'bg-emerald-950/30 border-emerald-600/40 text-emerald-400', label: 'LOW' };
  };

  const impactLabels = [
    { level: 5, label: '5 - Catastrophic', desc: 'Critical enterprise disruption, massive IP/data leak, regulatory shutdown' },
    { level: 4, label: '4 - Major', desc: 'Severe compromise of model weights or identity, significant breach' },
    { level: 3, label: '3 - Moderate', desc: 'Localized model drift, single component exploit, audit non-conformance' },
    { level: 2, label: '2 - Minor', desc: 'Limited unauthorized queries, isolated prompt leakage, prompt injection block' },
    { level: 1, label: '1 - Negligible', desc: 'Inconsequential anomaly, quickly self-remediated via standard guardrails' }
  ];

  const likelihoodLabels = [
    { level: 1, label: '1 - Rare', desc: 'CMMI L5 (Optimizing) · Continuous verification & automated fail-safe' },
    { level: 2, label: '2 - Unlikely', desc: 'CMMI L4 (Quant-Managed) · Statistical process monitoring & automated gates' },
    { level: 3, label: '3 - Possible', desc: 'CMMI L3 (Defined) · Standardized organizational procedures in place' },
    { level: 4, label: '4 - Likely', desc: 'CMMI L2 (Managed) · Project-level ad-hoc controls, notable gaps exist' },
    { level: 5, label: '5 - Almost Certain', desc: 'CMMI L1 (Initial) · Unmanaged, unverified, manual trial & error' }
  ];

  // Custom Tooltip for Recharts Scatter
  const CustomScatterTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[var(--surface)] border border-[var(--border,var(--ink-faint))] p-3.5 rounded-[var(--radius)] shadow-2xl font-mono text-xs z-50 space-y-2 max-w-[340px] backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-[var(--ink-faint)] pb-1.5">
            <span className="font-bold text-[var(--ink)] flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.tierColor }} />
              [{data.code}] {data.fullName}
            </span>
            <span
              className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase"
              style={{ backgroundColor: data.tierBg, color: data.tierColor }}
            >
              {data.riskTier} RISK
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
            <div className="bg-[var(--surface-card)] p-1.5 rounded border border-[var(--ink-faint)]">
              <span className="text-[var(--ink-muted)] block">Impact × Likelihood</span>
              <span className="font-bold text-[var(--ink)]">{data.impact.toFixed(1)} × {data.likelihood.toFixed(1)}</span>
            </div>
            <div className="bg-[var(--surface-card)] p-1.5 rounded border border-[var(--ink-faint)]">
              <span className="text-[var(--ink-muted)] block">Composite Risk</span>
              <span className="font-bold text-sm" style={{ color: data.tierColor }}>{data.riskScore.toFixed(1)} / 25.0</span>
            </div>
          </div>

          {/* Maturity Gap Summary */}
          <div className="bg-[var(--bg)] p-2 rounded border border-[var(--ink-faint)] space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-rose-400 font-bold">⚠ Maturity Gaps: {data.gapsCount} Open</span>
              <span className="text-[var(--accent)] font-semibold">L{data.score.toFixed(1)} → L{profile.targetCMMILevel}</span>
            </div>
            {data.categoryGaps.slice(0, 2).map((gap: any) => (
              <div key={gap.control.id} className="text-[10px] text-[var(--ink-muted)] truncate flex items-center gap-1">
                <span className="text-rose-400">•</span>
                <span className="font-semibold text-[var(--ink)]">[{gap.control.id}]</span>
                <span>{gap.control.name}</span>
              </div>
            ))}
          </div>

          {/* Suggested Mitigation Strategy in Tooltip */}
          <div className="p-2 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)] space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-amber-400 font-bold uppercase flex items-center gap-1">
                <span>🛡️</span> Suggested Mitigation Strategy
              </span>
              <span className="text-[9px] text-emerald-400 font-semibold">Target: L{profile.targetCMMILevel}</span>
            </div>
            <p className="text-[10px] text-[var(--ink)] leading-snug font-sans">
              Implement L2-L{profile.targetCMMILevel} baseline controls to drive likelihood from {data.likelihood.toFixed(1)} down to {Math.max(1, 6 - profile.targetCMMILevel)}.0.
            </p>
          </div>

          <div className="text-[10px] text-[var(--accent)] text-center font-bold pt-0.5">
            ⚡ Click node to open full AI Mitigation Blueprint
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div
      className="space-y-4"
      id="risk-matrix-component"
    >
      {/* Component Header & View Switcher */}
      <div className="pane p-4 shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-[var(--ink-faint)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="section-label">
                04 // AI SECURITY RISK & MATURITY MATRIX
              </span>
              <span className="badge-console">
                <span className="status-dot-console" />
                Impact vs Likelihood
              </span>
            </div>
            <h3 className="text-lg font-syne font-extrabold text-[var(--ink)] mt-0.5 tracking-tight">
              Threat Exposure & Maturity-Driven Risk Heatmap
            </h3>
            <p className="text-xs font-mono text-[var(--ink-muted)]">
              Low maturity directly elevates failure likelihood. Hover or click any risk node to inspect specific maturity gaps and suggested AI mitigation strategies from local endpoints.
            </p>
          </div>

          {/* View Mode Toggle & Fullscreen Buttons */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <button
              onClick={() => setViewFormat('matrix')}
              className={`px-3 py-1.5 rounded-[var(--radius)] font-bold transition flex items-center gap-1.5 ${
                viewFormat === 'matrix'
                  ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_8px_var(--accent)]'
                  : 'bg-[var(--surface-card)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--ink-faint)]'
              }`}
              id="risk-matrix-grid-view-btn"
            >
              <span>▦</span>
              <span>5×5 Heatmap Grid</span>
            </button>

            <button
              onClick={() => setViewFormat('scatter')}
              className={`px-3 py-1.5 rounded-[var(--radius)] font-bold transition flex items-center gap-1.5 ${
                viewFormat === 'scatter'
                  ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_8px_var(--accent)]'
                  : 'bg-[var(--surface-card)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--ink-faint)]'
              }`}
              id="risk-matrix-scatter-view-btn"
            >
              <span>☍</span>
              <span>Recharts Scatter Plot</span>
            </button>
          </div>
        </div>

        {/* Executive Risk Posture Banner Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 font-mono text-xs">
          {/* Card 1: Residual Risk Index */}
          <div className="bg-[var(--surface-card)] p-3 rounded-[var(--radius)] border border-[var(--ink-faint)]">
            <span className="text-[10px] text-[var(--ink-muted)] uppercase block">Residual Risk Index</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span
                className="text-2xl font-syne font-extrabold"
                style={{
                  color:
                    summaryMetrics.avgRiskScore >= 16
                      ? '#ef4444'
                      : summaryMetrics.avgRiskScore >= 10
                      ? '#f97316'
                      : summaryMetrics.avgRiskScore >= 5
                      ? '#eab308'
                      : '#10b981'
                }}
              >
                {summaryMetrics.avgRiskScore.toFixed(1)}
              </span>
              <span className="text-[10px] text-[var(--ink-muted)]">/ 25.0</span>
            </div>
            <div className="text-[10px] text-[var(--ink-muted)] mt-1">
              {summaryMetrics.criticalCount > 0 ? (
                <span className="text-rose-400 font-semibold">{summaryMetrics.criticalCount} Critical exposure zones</span>
              ) : (
                <span className="text-emerald-400 font-semibold">No critical exposure</span>
              )}
            </div>
          </div>

          {/* Card 2: Risk Mitigation Rate */}
          <div className="bg-[var(--surface-card)] p-3 rounded-[var(--radius)] border border-[var(--ink-faint)]">
            <span className="text-[10px] text-[var(--ink-muted)] uppercase block">Risk Mitigated via CMMI</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-syne font-extrabold text-[var(--accent)]">
                {summaryMetrics.riskMitigatedPct}%
              </span>
              <span className="text-[10px] text-[var(--ink-muted)]">mitigated</span>
            </div>
            <div className="w-full bg-[var(--bg)] h-1.5 rounded-full overflow-hidden mt-1.5 border border-[var(--ink-faint)]">
              <div
                className="bg-[var(--accent)] h-full transition-all duration-500"
                style={{ width: `${summaryMetrics.riskMitigatedPct}%` }}
              />
            </div>
          </div>

          {/* Card 3: Top Risk Blocker */}
          <div className="bg-[var(--surface-card)] p-3 rounded-[var(--radius)] border border-[var(--ink-faint)]">
            <span className="text-[10px] text-[var(--ink-muted)] uppercase block">Highest Exposure Area</span>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-lg font-syne font-bold text-rose-400">
                [{summaryMetrics.highestRisk.code}]
              </span>
              <span className="text-[11px] font-semibold text-[var(--ink)] truncate">
                {summaryMetrics.highestRisk.fullName}
              </span>
            </div>
            <div className="text-[10px] text-rose-300/80 mt-1">
              Score: {summaryMetrics.highestRisk.riskScore.toFixed(1)} · {summaryMetrics.highestRisk.gapsCount} gaps
            </div>
          </div>

          {/* Card 4: Risk Appetite Compliance */}
          <div className="bg-[var(--surface-card)] p-3 rounded-[var(--radius)] border border-[var(--ink-faint)]">
            <span className="text-[10px] text-[var(--ink-muted)] uppercase block">Appetite Alignment</span>
            <div className="flex items-center gap-2 mt-1">
              <span
                className={`text-lg font-bold ${
                  summaryMetrics.isAppetiteCompliant ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {summaryMetrics.isAppetiteCompliant ? '✓ Compliant' : '⚠ Action Req'}
              </span>
            </div>
            <div className="text-[10px] text-[var(--ink-muted)] mt-1">
              Target: <span className="text-[var(--ink)] font-semibold">{summaryMetrics.appetite}</span> (≤{summaryMetrics.appetiteThreshold.toFixed(1)})
            </div>
          </div>
        </div>

        {/* Severity Legend Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-[var(--ink-faint)] text-xs font-mono">
          <div className="flex flex-wrap items-center gap-4 text-[11px]">
            <span className="text-[var(--ink-muted)] font-semibold">RISK SEVERITY TIERS:</span>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-rose-500/80 border border-rose-400 inline-block" />
              <span className="text-rose-400 font-bold">Critical (16 - 25)</span>
              <span className="text-[10px] text-[var(--ink-muted)]">[{summaryMetrics.criticalCount}]</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-amber-500/80 border border-amber-400 inline-block" />
              <span className="text-amber-400 font-bold">High (10 - 15)</span>
              <span className="text-[10px] text-[var(--ink-muted)]">[{summaryMetrics.highCount}]</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-yellow-500/80 border border-yellow-400 inline-block" />
              <span className="text-yellow-300 font-bold">Medium (5 - 9)</span>
              <span className="text-[10px] text-[var(--ink-muted)]">[{summaryMetrics.mediumCount}]</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-emerald-500/80 border border-emerald-400 inline-block" />
              <span className="text-emerald-400 font-bold">Low (1 - 4)</span>
              <span className="text-[10px] text-[var(--ink-muted)]">[{summaryMetrics.lowCount}]</span>
            </div>
          </div>

          <div className="text-[11px] text-[var(--ink-muted)] flex items-center gap-1">
            <span>💡 Click any node for AI Mitigation Strategy</span>
          </div>
        </div>
      </div>

      {/* Main Visualizer Body */}
      {viewFormat === 'matrix' ? (
        /* 5x5 Heatmap Matrix Grid */
        <div className="pane p-5 shadow-lg relative" id="risk-matrix-grid-container">
          <div className="grid grid-cols-12 gap-3">
            {/* Y-Axis Label & Levels (Impact: 5 down to 1) */}
            <div className="col-span-12 md:col-span-3 flex flex-col justify-between py-2 text-xs font-mono space-y-2">
              <div className="flex items-center gap-1 text-[var(--accent)] font-bold uppercase text-[11px] pb-1 border-b border-[var(--ink-faint)]">
                <span>▲ INHERENT IMPACT</span>
              </div>
              {impactLabels.map(imp => (
                <div
                  key={`impact-label-${imp.level}`}
                  className="bg-[var(--surface-card)] p-2 rounded-[var(--radius)] border border-[var(--ink-faint)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--ink)] text-xs">{imp.label}</span>
                    <span className="text-[10px] text-[var(--ink-muted)]">Level {imp.level}</span>
                  </div>
                  <p className="text-[10px] text-[var(--ink-muted)] mt-0.5 line-clamp-2 leading-tight">
                    {imp.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* The 5x5 Grid (Rows = Impact 5 to 1, Cols = Likelihood 1 to 5) */}
            <div className="col-span-12 md:col-span-9 flex flex-col">
              <div className="grid grid-rows-5 gap-2 flex-1">
                {[5, 4, 3, 2, 1].map(impactLevel => (
                  <div key={`row-${impactLevel}`} className="grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map(likelihoodLevel => {
                      const sev = getCellSeverity(impactLevel, likelihoodLevel);
                      const categoriesInCell = categoryRiskData.filter(
                        c => c.discreteImpact === impactLevel && c.discreteLikelihood === likelihoodLevel
                      );
                      const isHovered = hoveredCell?.impact === impactLevel && hoveredCell?.likelihood === likelihoodLevel;

                      return (
                        <div
                          key={`cell-${impactLevel}-${likelihoodLevel}`}
                          onMouseEnter={() => setHoveredCell({ impact: impactLevel, likelihood: likelihoodLevel })}
                          onMouseLeave={() => setHoveredCell(null)}
                          className={`min-h-[82px] p-2 rounded-[var(--radius)] border transition-all duration-200 flex flex-col justify-between relative group ${sev.bg} ${
                            isHovered ? 'ring-2 ring-[var(--accent)] shadow-lg' : ''
                          }`}
                        >
                          {/* Cell Header: Score Coordinates & Severity Pill */}
                          <div className="flex items-center justify-between text-[9px] font-mono opacity-80 mb-1">
                            <span className="font-bold">
                              {impactLevel} × {likelihoodLevel} = {impactLevel * likelihoodLevel}
                            </span>
                            <span className="px-1 py-0.2 rounded text-[8px] font-extrabold uppercase tracking-wider bg-black/40">
                              {sev.label}
                            </span>
                          </div>

                          {/* Categories mapped to this cell */}
                          <div className="flex flex-wrap gap-1.5 z-10">
                            {categoriesInCell.map(cat => {
                              const isSelected = selectedCategoryCode === cat.code;
                              const isHoveredCat = hoveredCategoryCode === cat.code;

                              return (
                                <div key={`cat-pill-${cat.code}`} className="relative">
                                  <button
                                    onClick={() => setSelectedCategoryCode(isSelected ? null : cat.code)}
                                    onMouseEnter={() => setHoveredCategoryCode(cat.code)}
                                    onMouseLeave={() => setHoveredCategoryCode(null)}
                                    className={`px-2 py-1 rounded-[var(--radius)] font-syne font-extrabold text-xs transition transform hover:scale-105 shadow-md flex items-center gap-1 ${
                                      isSelected
                                        ? 'bg-[var(--accent)] text-[var(--bg)] ring-2 ring-white scale-110'
                                        : 'bg-[var(--surface)] text-[var(--ink)] border border-[var(--ink-faint)] hover:border-[var(--accent)]'
                                    }`}
                                    id={`risk-matrix-pill-${cat.code}`}
                                  >
                                    <span>{cat.code}</span>
                                    {cat.gapsCount > 0 && (
                                      <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
                                    )}
                                  </button>

                                  {/* Hover Tooltip with Suggested Mitigation Strategy */}
                                  {isHoveredCat && !selectedCategoryCode && (
                                    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-72 p-3 bg-[var(--surface)] border border-[var(--border,var(--ink-faint))] rounded-[var(--radius)] shadow-2xl font-mono text-xs z-50 space-y-2 pointer-events-none animate-fadeIn backdrop-blur-md">
                                      <div className="flex items-center justify-between border-b border-[var(--ink-faint)] pb-1">
                                        <span className="font-bold text-[var(--ink)]">[{cat.code}] {cat.fullName}</span>
                                        <span
                                          className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase"
                                          style={{ backgroundColor: cat.tierBg, color: cat.tierColor }}
                                        >
                                          {cat.riskTier} ({cat.riskScore.toFixed(1)})
                                        </span>
                                      </div>

                                      <div className="text-[10px] text-[var(--ink-muted)]">
                                        Maturity: <span className="text-[var(--accent)] font-bold">L{cat.score.toFixed(2)}</span> · Gaps: <span className="text-rose-400 font-bold">{cat.gapsCount} open</span>
                                      </div>

                                      {/* Suggested Mitigation Box */}
                                      <div className="bg-[var(--surface-card)] p-2 rounded border border-[var(--ink-faint)] space-y-1">
                                        <div className="flex items-center justify-between text-[10px]">
                                          <span className="text-amber-400 font-bold uppercase flex items-center gap-1">
                                            <span>🛡️</span> Suggested Mitigation:
                                          </span>
                                          <span className="text-emerald-400 font-semibold">L{profile.targetCMMILevel} Target</span>
                                        </div>
                                        <p className="text-[10px] text-[var(--ink)] font-sans leading-snug">
                                          Remediate {cat.gapsCount} open controls to reduce likelihood from {cat.likelihood.toFixed(1)} to {Math.max(1, 6 - profile.targetCMMILevel)}.0.
                                        </p>
                                      </div>

                                      <div className="text-[9px] text-[var(--accent)] text-center font-bold">
                                        ⚡ Click to generate AI mitigation blueprint
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {/* Empty state hint */}
                          {categoriesInCell.length === 0 && (
                            <span className="text-[10px] text-[var(--ink-muted)] opacity-30 italic">
                              -
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* X-Axis Label & Levels (Likelihood: 1 to 5) */}
              <div className="pt-3 border-t border-[var(--ink-faint)] mt-3">
                <div className="grid grid-cols-5 gap-2 text-xs font-mono">
                  {likelihoodLabels.map(lik => (
                    <div
                      key={`lik-label-${lik.level}`}
                      className="bg-[var(--surface-card)] p-2 rounded-[var(--radius)] border border-[var(--ink-faint)] text-center"
                    >
                      <div className="font-bold text-[var(--ink)] text-[11px]">{lik.label}</div>
                      <div className="text-[9px] text-[var(--ink-muted)] mt-0.5 line-clamp-1">{lik.desc.split('·')[0]}</div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-1 text-[var(--accent)] font-bold uppercase text-[11px] mt-2 font-mono">
                  <span>► FAILURE LIKELIHOOD (DERIVED FROM MATURITY GAPS)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Recharts Scatter Plot Visualizer - Theme Color Palettes Compliant */
        <div className="pane p-5 shadow-lg space-y-4" id="risk-matrix-scatter-chart">
          {/* Theme-Adaptive Legend & Domain Palette Indicator */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--ink-faint)] text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="text-[var(--ink-muted)] uppercase text-[10px] font-bold">Theme Domain Palette:</span>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)] text-[10px]">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                  <span className="text-[var(--ink)] font-semibold">Foundational</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)] text-[10px]">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent-2)' }} />
                  <span className="text-[var(--ink)] font-semibold">Structural</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)] text-[10px]">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent-3)' }} />
                  <span className="text-[var(--ink)] font-semibold">Procedural</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[10px] text-[var(--ink-muted)]">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" /> Open Gaps Indicator
              </span>
              <span className="text-[var(--ink-faint)]">|</span>
              <span>Active Theme: <strong className="text-[var(--accent)] uppercase">{themeConfig.theme}</strong> ({themeConfig.mode})</span>
            </div>
          </div>

          <div className="w-full h-[450px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 35, bottom: 45, left: 35 }}>
                {/* Theme-Adaptive Grid Lines */}
                <CartesianGrid
                  stroke="var(--ink-faint)"
                  strokeOpacity={chartSpec.gridAlpha}
                  strokeDasharray={chartSpec.gridDash.length ? chartSpec.gridDash.join(' ') : undefined}
                />

                {/* Theme-Adaptive Quadrant Reference Backgrounds */}
                {/* Critical Zone: Top-Right (X: 3.5 to 5.2, Y: 3.5 to 5.2) */}
                <ReferenceArea
                  x1={3.5}
                  x2={5.2}
                  y1={3.5}
                  y2={5.2}
                  shape={(props: any) => (
                    <g>
                      <rect {...props} fill="var(--accent-2)" fillOpacity={0.08} stroke="var(--ink-faint)" strokeDasharray="3 3" />
                      <text x={props.x + 8} y={props.y + 16} fill="var(--accent-2)" fontSize={9} fontFamily="'Geist Mono', monospace" fontWeight="bold" opacity={0.8}>
                        CRITICAL EXPOSURE ZONE
                      </text>
                    </g>
                  )}
                />
                {/* High Zone: Top-Left & Mid */}
                <ReferenceArea
                  x1={1.0}
                  x2={3.5}
                  y1={3.5}
                  y2={5.2}
                  shape={(props: any) => (
                    <rect {...props} fill="var(--accent-3)" fillOpacity={0.05} stroke="var(--ink-faint)" strokeDasharray="3 3" />
                  )}
                />
                <ReferenceArea
                  x1={3.5}
                  x2={5.2}
                  y1={1.0}
                  y2={3.5}
                  shape={(props: any) => (
                    <rect {...props} fill="var(--accent-3)" fillOpacity={0.05} stroke="var(--ink-faint)" strokeDasharray="3 3" />
                  )}
                />
                {/* Low Zone: Bottom-Left (X: 1.0 to 2.5, Y: 1.0 to 2.5) */}
                <ReferenceArea
                  x1={1.0}
                  x2={2.5}
                  y1={1.0}
                  y2={2.5}
                  shape={(props: any) => (
                    <g>
                      <rect {...props} fill="var(--accent)" fillOpacity={0.08} stroke="var(--ink-faint)" strokeDasharray="3 3" />
                      <text x={props.x + 8} y={props.y + props.height - 8} fill="var(--accent)" fontSize={9} fontFamily="'Geist Mono', monospace" fontWeight="bold" opacity={0.8}>
                        HIGH MATURITY / LOW RISK
                      </text>
                    </g>
                  )}
                />

                <XAxis
                  type="number"
                  dataKey="likelihood"
                  name="Failure Likelihood"
                  domain={[0.8, 5.2]}
                  ticks={[1, 2, 3, 4, 5]}
                  tickFormatter={val => `L${val} Likelihood`}
                  stroke="var(--border, var(--ink-muted))"
                  tick={{ fill: 'var(--ink-muted)', fontSize: 10, fontFamily: "'Geist Mono', monospace" }}
                  label={{
                    value: '► FAILURE LIKELIHOOD (DERIVED INVERSELY FROM MATURITY GAPS: L1 RARE → L5 ALMOST CERTAIN)',
                    position: 'bottom',
                    offset: 25,
                    fill: 'var(--ink)',
                    fontSize: 10,
                    fontFamily: "'Geist Mono', monospace",
                    fontWeight: 600
                  }}
                />

                <YAxis
                  type="number"
                  dataKey="impact"
                  name="Business Impact"
                  domain={[0.8, 5.2]}
                  ticks={[1, 2, 3, 4, 5]}
                  tickFormatter={val => `L${val} Impact`}
                  stroke="var(--border, var(--ink-muted))"
                  tick={{ fill: 'var(--ink-muted)', fontSize: 10, fontFamily: "'Geist Mono', monospace" }}
                  label={{
                    value: '▲ INHERENT BUSINESS IMPACT (1=NEGLIGIBLE → 5=CATASTROPHIC)',
                    angle: -90,
                    position: 'left',
                    offset: 20,
                    fill: 'var(--ink)',
                    fontSize: 10,
                    fontFamily: "'Geist Mono', monospace",
                    fontWeight: 600
                  }}
                />

                <ZAxis type="number" dataKey="riskScore" range={[250, 750]} name="Risk Score" />

                <Tooltip content={<CustomScatterTooltip />} />

                <Scatter
                  name="Categories"
                  data={categoryRiskData}
                  cursor="pointer"
                  shape={(props: any) => {
                    const { cx, cy, payload } = props;
                    if (!cx || !cy || !payload) return null;
                    const isSelected = payload.code === selectedCategoryCode;
                    const isHovered = payload.code === hoveredCategoryCode;
                    const domainColor = getDomainColor(payload.domain);
                    const baseRadius = 10 + (payload.riskScore / 25) * 5;

                    return (
                      <g
                        className="cursor-pointer transition-all duration-200"
                        onMouseEnter={() => setHoveredCategoryCode(payload.code)}
                        onMouseLeave={() => setHoveredCategoryCode(null)}
                        onClick={() => setSelectedCategoryCode(isSelected ? null : payload.code)}
                      >
                        {/* Hover & Active Glowing Halo */}
                        {(isSelected || isHovered) && (
                          <>
                            <circle
                              cx={cx}
                              cy={cy}
                              r={baseRadius + 12}
                              fill="none"
                              stroke={domainColor}
                              strokeWidth={1.5}
                              className="animate-ping origin-center opacity-60"
                            />
                            <circle
                              cx={cx}
                              cy={cy}
                              r={baseRadius + 6}
                              fill={domainColor}
                              fillOpacity={0.25}
                            />
                          </>
                        )}

                        {/* Main Node Circle styled by Theme Color Palette */}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={baseRadius}
                          fill={domainColor}
                          fillOpacity={0.88}
                          stroke={isSelected ? 'var(--ink)' : 'var(--bg)'}
                          strokeWidth={isSelected ? 3 : 1.5}
                        />

                        {/* Category Code Label inside Node */}
                        <text
                          x={cx}
                          y={cy + 3.5}
                          textAnchor="middle"
                          fill="var(--bg)"
                          fontSize={baseRadius >= 12 ? 9 : 8}
                          fontWeight="800"
                          fontFamily="'Geist Mono', monospace"
                          pointerEvents="none"
                        >
                          {payload.code}
                        </text>

                        {/* Open Gaps Warning Indicator */}
                        {payload.gapsCount > 0 && (
                          <circle
                            cx={cx + baseRadius - 2}
                            cy={cy - baseRadius + 2}
                            r={3.5}
                            fill="#ef4444"
                            stroke="var(--bg)"
                            strokeWidth={1}
                          />
                        )}
                      </g>
                    );
                  }}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-center font-mono text-[11px] text-[var(--ink-muted)] pt-2 border-t border-[var(--ink-faint)]">
            <span>* Point size scales with composite Risk Score (Impact × Likelihood).</span>
            <span className="text-[var(--accent)] font-semibold">Click any scatter node to generate AI mitigation blueprint</span>
          </div>
        </div>
      )}

      {/* Selected Category Deep Dive Panel & AI Mitigation Blueprint */}
      {selectedCategoryData && (
        <div className="pane p-5 border-l-4 border-l-[var(--accent)] shadow-2xl animate-fadeIn space-y-5" id="risk-category-deep-dive">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-3 border-b border-[var(--ink-faint)]">
            <div className="flex items-center gap-3">
              <span
                className="w-12 h-12 rounded-[var(--radius)] flex items-center justify-center font-syne font-extrabold text-lg shadow-lg"
                style={{ backgroundColor: selectedCategoryData.tierBg, color: selectedCategoryData.tierColor }}
              >
                {selectedCategoryData.code}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-lg font-syne font-bold text-[var(--ink)]">
                    {selectedCategoryData.fullName}
                  </h4>
                  <span
                    className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded uppercase"
                    style={{ backgroundColor: selectedCategoryData.tierBg, color: selectedCategoryData.tierColor }}
                  >
                    {selectedCategoryData.riskTier} RISK ({selectedCategoryData.riskScore.toFixed(1)} / 25.0)
                  </span>
                </div>
                <p className="text-xs font-mono text-[var(--ink-muted)] mt-0.5">
                  Domain: <span className="text-[var(--ink)] font-semibold">{selectedCategoryData.domain}</span> · Current Maturity: <span className="text-[var(--accent)] font-bold">L{selectedCategoryData.score.toFixed(2)}/5.0</span> · Target: <span className="text-emerald-400 font-bold">L{profile.targetCMMILevel}.0</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyStrategy}
                disabled={!aiMitigationState.data}
                className="action-outline-btn text-xs py-1.5 px-3 flex items-center gap-1.5"
                id="copy-ai-mitigation-btn"
              >
                <span>{copiedStrategy ? '✓' : '📋'}</span>
                <span>{copiedStrategy ? 'Copied Blueprint!' : 'Copy Strategy'}</span>
              </button>

              <button
                onClick={() => setSelectedCategoryCode(null)}
                className="text-xs font-mono text-[var(--ink-muted)] hover:text-[var(--ink)] px-2.5 py-1.5 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)]"
                id="close-risk-inspector-btn"
              >
                ✕ Close
              </button>
            </div>
          </div>

          {/* Threat & Gap Breakdown Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
            {/* Column 1: Impact & Threat Scenario */}
            <div className="bg-[var(--surface-card)] p-3.5 rounded-[var(--radius)] border border-[var(--ink-faint)] space-y-2">
              <span className="text-[10px] text-amber-400 font-bold uppercase flex items-center gap-1">
                <span>▲</span> Inherent Impact (Level {selectedCategoryData.impact.toFixed(1)}/5.0)
              </span>
              <p className="text-xs text-[var(--ink)] leading-relaxed font-sans">
                {selectedCategoryData.rationale}
              </p>
              <div className="pt-2 border-t border-[var(--ink-faint)] text-[11px] text-[var(--ink-muted)]">
                <span className="font-semibold text-[var(--ink)]">Worst-Case Threat: </span>
                {selectedCategoryData.threatScenario}
              </div>
            </div>

            {/* Column 2: Likelihood & Specific Gaps */}
            <div className="bg-[var(--surface-card)] p-3.5 rounded-[var(--radius)] border border-[var(--ink-faint)] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-rose-400 font-bold uppercase flex items-center gap-1">
                  <span>►</span> Failure Likelihood ({selectedCategoryData.likelihood.toFixed(1)}/5.0)
                </span>
                <span className="text-[10px] text-rose-400 font-bold">{selectedCategoryData.gapsCount} Gaps</span>
              </div>
              <p className="text-xs text-[var(--ink)] leading-relaxed font-sans">
                Elevated likelihood stems from {selectedCategoryData.gapsCount} open controls in this category ({selectedCategoryData.criticalGapsCount} Critical).
              </p>
              <div className="pt-2 border-t border-[var(--ink-faint)] text-[10px] text-[var(--ink-muted)] space-y-1">
                <span className="font-semibold text-[var(--ink)] block">Top Root Cause Controls:</span>
                {selectedCategoryData.categoryGaps.slice(0, 3).map((gap: any) => (
                  <div key={gap.control.id} className="truncate flex items-center justify-between gap-1 text-[10px]">
                    <span className="text-[var(--ink)] font-semibold truncate">[{gap.control.id}] {gap.control.name}</span>
                    <span className="text-rose-400 font-bold">L{gap.control.level}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 3: Recommended Quick Actions */}
            <div className="bg-[var(--surface-card)] p-3.5 rounded-[var(--radius)] border border-[var(--ink-faint)] flex flex-col justify-between space-y-2">
              <div>
                <span className="text-[10px] text-[var(--accent)] font-bold uppercase flex items-center gap-1">
                  <span>★</span> Target Maturity Outcome
                </span>
                <p className="text-xs text-[var(--ink)] font-sans mt-1">
                  Elevating maturity to Target L{profile.targetCMMILevel} drives failure likelihood down to {Math.max(1, 6 - profile.targetCMMILevel)}.0, yielding a residual risk of {selectedCategoryData.projectedRisk}/25.0.
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[var(--ink-faint)]">
                {onNavigateToGaps && (
                  <button
                    onClick={onNavigateToGaps}
                    className="action-outline-btn text-[10px] py-1 px-2.5 flex-1 text-center"
                  >
                    View Category Gaps →
                  </button>
                )}
                {onNavigateToAssessment && (
                  <button
                    onClick={onNavigateToAssessment}
                    className="action-btn text-[10px] py-1 px-2.5 flex-1 text-center"
                  >
                    Assess Controls →
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* AI-Powered Suggested Mitigation Strategy Section (Local Endpoints) */}
          <div className="p-4 rounded-[var(--radius)] bg-[var(--surface)] border border-[var(--border,var(--ink-faint))] shadow-md space-y-4" id="ai-mitigation-blueprint-container">
            {/* AI Controls Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-[var(--ink-faint)]">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-[var(--radius)] bg-[var(--surface-card)] border border-[var(--border,var(--ink-faint))] flex items-center justify-center text-[var(--accent)] font-bold text-sm shadow-sm">
                  ⚡
                </div>
                <div>
                  <h5 className="font-syne font-bold text-sm text-[var(--ink)]">
                    AI Suggested Mitigation Blueprint
                  </h5>
                  <p className="text-[10px] font-mono text-[var(--ink-muted)]">
                    Generated via local LLM runner / offline CMMI reasoning engine for {selectedCategoryData.fullName}
                  </p>
                </div>
              </div>

              {/* Local Endpoint Selector & Regenerate & Copy */}
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs w-full sm:w-auto justify-start sm:justify-end">
                <span className="text-[10px] text-[var(--ink-muted)] uppercase tracking-wider font-semibold">Provider:</span>
                <select
                  value={selectedAiProvider}
                  onChange={e => {
                    const prov = e.target.value as AIProviderType;
                    setSelectedAiProvider(prov);
                    handleGenerateAiMitigation(selectedCategoryData, prov);
                  }}
                  className="bg-[var(--surface-card)] text-[var(--ink)] text-[11px] font-mono px-3 py-1.5 rounded-[var(--radius)] border border-[var(--border,var(--ink-faint))] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] shadow-sm cursor-pointer"
                  id="risk-matrix-ai-provider-select"
                >
                  <option value="ollama" className="bg-[var(--surface)] text-[var(--ink)] py-1">🦙 Ollama (http://localhost:11434)</option>
                  <option value="lmstudio" className="bg-[var(--surface)] text-[var(--ink)] py-1">🧪 LM Studio (http://localhost:1234)</option>
                  <option value="anythingllm" className="bg-[var(--surface)] text-[var(--ink)] py-1">📦 AnythingLLM (http://localhost:3001)</option>
                  <option value="unsloth" className="bg-[var(--surface)] text-[var(--ink)] py-1">⚡ Unsloth / vLLM (http://localhost:8000)</option>
                  <option value="gemini" className="bg-[var(--surface)] text-[var(--ink)] py-1">✨ Gemini Cloud (Auto Fallback)</option>
                  <option value="offline_heuristic" className="bg-[var(--surface)] text-[var(--ink)] py-1">🔒 Air-Gapped Catalog Engine</option>
                </select>

                <button
                  onClick={() => handleGenerateAiMitigation(selectedCategoryData, selectedAiProvider)}
                  disabled={aiMitigationState.loading}
                  className="action-btn text-[11px] py-1.5 px-3 flex items-center gap-1.5 shadow-sm"
                  id="regenerate-ai-mitigation-btn"
                >
                  <span>{aiMitigationState.loading ? '⏳' : '⚡'}</span>
                  <span>{aiMitigationState.loading ? 'Synthesizing...' : 'Regenerate'}</span>
                </button>

                {aiMitigationState.data?.strategy && (
                  <button
                    onClick={() => {
                      if (!aiMitigationState.data?.strategy) return;
                      const s = aiMitigationState.data.strategy;
                      const text = `=== AI MITIGATION BLUEPRINT: ${selectedCategoryData.code} - ${selectedCategoryData.fullName} ===\n\nEXECUTIVE SUMMARY:\n${s.executiveSummary}\n\nPHASE 1: TACTICAL QUICK WINS (14 Days)\n${s.phase1QuickWins.map((w, i) => `[${i+1}] ${w}`).join('\n')}\n\nPHASE 2: ARCHITECTURE & CI/CD GATES\n${s.phase2Architecture.map((a, i) => `[${i+1}] ${a}`).join('\n')}\n\nPHASE 3: CONTINUOUS VERIFICATION\n${s.phase3ContinuousMonitoring.map((m, i) => `[${i+1}] ${m}`).join('\n')}\n\nCMMI GUIDANCE: ${s.cmmiProcessAreaGuidance}\nPROJECTED RISK REDUCTION: ${s.estimatedRiskReduction}\nPROVIDER: ${aiMitigationState.data.providerUsed} (${aiMitigationState.data.modelUsed})`;
                      navigator.clipboard.writeText(text);
                      setCopiedStrategy(true);
                      setTimeout(() => setCopiedStrategy(false), 2000);
                    }}
                    className="action-outline-btn text-[11px] py-1.5 px-2.5 flex items-center gap-1"
                    title="Copy Full Mitigation Blueprint to Clipboard"
                    id="copy-ai-mitigation-btn"
                  >
                    <span>{copiedStrategy ? '✓' : '📋'}</span>
                    <span>{copiedStrategy ? 'Copied' : 'Copy'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* AI Content Display */}
            {aiMitigationState.loading ? (
              <div className="py-8 flex flex-col items-center justify-center text-center space-y-3 font-mono text-xs text-[var(--ink-muted)]">
                <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
                <p>Generating tailored CMMI risk mitigation strategy via {LOCAL_AI_PLATFORMS[selectedAiProvider]?.name || selectedAiProvider}...</p>
              </div>
            ) : aiMitigationState.error ? (
              <div className="p-3 bg-[var(--surface-card)] border border-rose-500/40 rounded-[var(--radius)] text-xs font-mono text-rose-400">
                ⚠ {aiMitigationState.error}
              </div>
            ) : aiMitigationState.data?.strategy ? (
              <div className="space-y-4 font-mono text-xs animate-fadeIn">
                {/* Meta Badge & Executive Summary */}
                <div className="bg-[var(--surface-card)] p-3.5 rounded-[var(--radius)] border border-[var(--border,var(--ink-faint))] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                    <div className="flex items-center gap-2">
                      <span className="badge-console">
                        <span>{LOCAL_AI_PLATFORMS[aiMitigationState.data.providerUsed as AIProviderType]?.icon || '⚡'}</span>
                        <span>{aiMitigationState.data.providerUsed} ({aiMitigationState.data.modelUsed})</span>
                      </span>
                      <span className="text-[var(--ink-muted)]">⏱ {aiMitigationState.data.latencyMs}ms latency</span>
                    </div>
                    <span className="text-[var(--accent)] font-bold bg-[var(--surface)] px-2.5 py-0.5 rounded-[var(--radius)] border border-[var(--border,var(--ink-faint))] shadow-sm">
                      🎯 Projected: {aiMitigationState.data.strategy.estimatedRiskReduction}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--ink)] font-sans leading-relaxed pt-1">
                    {aiMitigationState.data.strategy.executiveSummary}
                  </p>
                </div>

                {/* 3-Phase Structured Mitigation Blueprint */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Phase 1: Quick Wins */}
                  <div className="bg-[var(--surface-card)] p-3.5 rounded-[var(--radius)] border border-[var(--border,var(--ink-faint))] hover:border-[var(--accent-2)] transition-colors space-y-2">
                    <div className="flex items-center justify-between pb-1 border-b border-[var(--ink-faint)]">
                      <span className="text-[10px] font-bold text-[var(--accent-2)] uppercase flex items-center gap-1">
                        <span>1️⃣</span> Phase 1: Tactical Quick Wins (14 Days)
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-[11px] text-[var(--ink)] font-sans">
                      {aiMitigationState.data.strategy.phase1QuickWins.map((win, i) => (
                        <li key={`win-${i}`} className="flex items-start gap-1.5 leading-snug">
                          <span className="text-[var(--accent-2)] font-mono font-bold">•</span>
                          <span>{win}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Phase 2: Strategic Architecture */}
                  <div className="bg-[var(--surface-card)] p-3.5 rounded-[var(--radius)] border border-[var(--border,var(--ink-faint))] hover:border-[var(--accent)] transition-colors space-y-2">
                    <div className="flex items-center justify-between pb-1 border-b border-[var(--ink-faint)]">
                      <span className="text-[10px] font-bold text-[var(--accent)] uppercase flex items-center gap-1">
                        <span>2️⃣</span> Phase 2: Architecture & CI/CD Gates
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-[11px] text-[var(--ink)] font-sans">
                      {aiMitigationState.data.strategy.phase2Architecture.map((arch, i) => (
                        <li key={`arch-${i}`} className="flex items-start gap-1.5 leading-snug">
                          <span className="text-[var(--accent)] font-mono font-bold">•</span>
                          <span>{arch}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Phase 3: Quantitative Process Monitoring */}
                  <div className="bg-[var(--surface-card)] p-3.5 rounded-[var(--radius)] border border-[var(--border,var(--ink-faint))] hover:border-[var(--accent-3)] transition-colors space-y-2">
                    <div className="flex items-center justify-between pb-1 border-b border-[var(--ink-faint)]">
                      <span className="text-[10px] font-bold text-[var(--accent-3)] uppercase flex items-center gap-1">
                        <span>3️⃣</span> Phase 3: Continuous Verification
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-[11px] text-[var(--ink)] font-sans">
                      {aiMitigationState.data.strategy.phase3ContinuousMonitoring.map((mon, i) => (
                        <li key={`mon-${i}`} className="flex items-start gap-1.5 leading-snug">
                          <span className="text-[var(--accent-3)] font-mono font-bold">•</span>
                          <span>{mon}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Footer CMMI Alignment */}
                <div className="text-[10px] text-[var(--ink-muted)] flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--ink-faint)]">
                  <span>🏛️ {aiMitigationState.data.strategy.cmmiProcessAreaGuidance}</span>
                  <span className="text-[var(--accent)] font-semibold">Source: {aiMitigationState.data.source.replace('_', ' ')}</span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
