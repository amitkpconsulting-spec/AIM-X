import React, { useState, useMemo } from 'react';
import { RemediationGapItem, ControlEvaluation, CategoryCode } from '../types';
import { AISMM_CONTROLS } from '../data/controlsCatalog';
import { BASE_CATEGORY_IMPACT } from './RiskMatrixChart';

interface GapRiskHeatmapProps {
  gaps: RemediationGapItem[];
  evaluations?: Record<string, ControlEvaluation>;
  onUpdateEvaluation?: (controlId: string, updates: Partial<ControlEvaluation>) => void;
  onNavigateToEvidence?: (controlId: string) => void;
  onNavigateToAssessment?: () => void;
}

export interface HeatmapGapItem {
  controlId: string;
  name: string;
  category: string;
  categoryCode: CategoryCode;
  domain: string;
  level: number;
  status: string;
  impact: number;      // 1 to 5
  likelihood: number;  // 1 to 5
  riskScore: number;   // impact * likelihood (1 to 25)
  riskLevel: 'Critical' | 'High' | 'Medium' | 'Low';
  threatScenario: string;
  mitreAtlasRef: string;
  owaspLlmRef: string;
  regulatoryRef: string;
  remediationAdvice: string;
  suggestedArtifact: string;
}

const IMPACT_LABELS: Record<number, { name: string; desc: string }> = {
  5: { name: 'Catastrophic (5)', desc: 'Enterprise data breach, model theft, or severe regulatory shutdown' },
  4: { name: 'Major (4)', desc: 'Broad service degradation, systemic jailbreak, high financial impact' },
  3: { name: 'Moderate (3)', desc: 'Localized data leakage, prompt injection bypass without privilege escalation' },
  2: { name: 'Minor (2)', desc: 'Circumscribed policy non-conformity, low operational disruption' },
  1: { name: 'Insignificant (1)', desc: 'Negligible threat exposure, documentation inconsistency' }
};

const LIKELIHOOD_LABELS: Record<number, { name: string; desc: string }> = {
  5: { name: 'Almost Certain (5)', desc: 'Automated continuous scanner attack or constant public exposure' },
  4: { name: 'Likely (4)', desc: 'Known public exploit vector or common prompt injection methodology' },
  3: { name: 'Moderate (3)', desc: 'Requires tailored attacker effort or internal access privilege' },
  2: { name: 'Unlikely (2)', desc: 'Requires sophisticated multi-stage exploit chain or zero-day' },
  1: { name: 'Rare (1)', desc: 'Strict defense-in-depth, air-gapped enclaves, or comprehensive mitigations' }
};

export const GapRiskHeatmap: React.FC<GapRiskHeatmapProps> = ({
  gaps,
  evaluations = {},
  onUpdateEvaluation,
  onNavigateToEvidence,
  onNavigateToAssessment
}) => {
  // Filters state
  const [selectedImpact, setSelectedImpact] = useState<number | 'ALL'>('ALL');
  const [selectedLikelihood, setSelectedLikelihood] = useState<number | 'ALL'>('ALL');
  const [selectedRiskTier, setSelectedRiskTier] = useState<'ALL' | 'Critical' | 'High' | 'Medium' | 'Low'>('ALL');
  const [selectedDomain, setSelectedDomain] = useState<string>('ALL');
  const [activeCell, setActiveCell] = useState<{ impact: number; likelihood: number } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedGapId, setExpandedGapId] = useState<string | null>(null);

  // Compute rich gap items with deterministic Impact and Likelihood ratings
  const processedGaps: HeatmapGapItem[] = useMemo(() => {
    return AISMM_CONTROLS.map(ctrl => {
      const evalItem = evaluations[ctrl.id];
      const status = evalItem?.status || 'not_implemented';

      // Base category impact
      const catMeta = BASE_CATEGORY_IMPACT[ctrl.code] || { impact: 3.5, rationale: 'General system risk', threatScenario: 'Unauthorized manipulation' };
      let impact = Math.round(catMeta.impact);

      // Adjust impact by control level and practice area
      if (ctrl.level <= 2 && status !== 'implemented') {
        impact = Math.min(5, Math.max(3, impact));
      }

      // Calculate Likelihood based on implementation status and threat vector exposure
      let likelihood = 2;
      if (status === 'not_implemented') {
        if (['APP', 'DAT', 'MOD', 'IAM'].includes(ctrl.code)) {
          likelihood = 5; // Almost certain to be targeted
        } else if (['INF', 'IR', 'MON', 'CMP'].includes(ctrl.code)) {
          likelihood = 4; // Likely
        } else {
          likelihood = 3; // Moderate
        }
      } else if (status === 'partially_implemented') {
        if (['APP', 'DAT', 'MOD'].includes(ctrl.code)) {
          likelihood = 3;
        } else {
          likelihood = 2;
        }
      } else {
        // Implemented
        likelihood = 1;
      }

      const riskScore = impact * likelihood;
      let riskLevel: 'Critical' | 'High' | 'Medium' | 'Low' = 'Low';
      if (riskScore >= 16 || (impact === 5 && likelihood >= 3)) {
        riskLevel = 'Critical';
      } else if (riskScore >= 10) {
        riskLevel = 'High';
      } else if (riskScore >= 5) {
        riskLevel = 'Medium';
      } else {
        riskLevel = 'Low';
      }

      // References
      let mitreAtlasRef = 'AML.T0051 (LLM Prompt Injection)';
      let owaspLlmRef = 'LLM01: Prompt Injection';
      if (ctrl.code === 'DAT') {
        mitreAtlasRef = 'AML.T0040 (Data Poisoning) & AML.T0024 (Exfiltration)';
        owaspLlmRef = 'LLM06: Sensitive Information Disclosure';
      } else if (ctrl.code === 'MOD') {
        mitreAtlasRef = 'AML.T0010 (ML Model Stealing) & AML.T0043 (Backdoor)';
        owaspLlmRef = 'LLM05: Supply Chain Vulnerabilities';
      } else if (ctrl.code === 'IAM') {
        mitreAtlasRef = 'AML.T0016 (Account Access Removal Bypass)';
        owaspLlmRef = 'LLM08: Excessive Agency';
      } else if (ctrl.code === 'INF') {
        mitreAtlasRef = 'AML.T0038 (Denial of ML Service)';
        owaspLlmRef = 'LLM04: Model Denial of Service';
      } else if (ctrl.code === 'CMP' || ctrl.code === 'GOV') {
        mitreAtlasRef = 'AML.T0048 (Adversarial Policy Evasion)';
        owaspLlmRef = 'LLM09: Overreliance';
      }

      const regulatoryRef = ctrl.code === 'DAT' ? 'EU AI Act Art 10 | GDPR Art 35'
        : ctrl.code === 'APP' ? 'EU AI Act Art 15 | ISO 42001 Annex A.9.6'
        : ctrl.code === 'MOD' ? 'EU AI Act Art 11 & 28 | ISO 42001 Annex A.8.4'
        : ctrl.code === 'IAM' ? 'EU AI Act Art 14 | ISO 42001 Annex A.6.2'
        : 'ISO/IEC 42001 Clause 6.1.2 & NIST AI RMF GOVERN 1.2';

      return {
        controlId: ctrl.id,
        name: ctrl.name,
        category: ctrl.category,
        categoryCode: ctrl.code,
        domain: ctrl.domain,
        level: ctrl.level,
        status,
        impact,
        likelihood,
        riskScore,
        riskLevel,
        threatScenario: catMeta.threatScenario,
        mitreAtlasRef,
        owaspLlmRef,
        regulatoryRef,
        remediationAdvice: ctrl.smartGuidance?.specific || 'Deploy automated guardrails and cryptographically verify evidence.',
        suggestedArtifact: ctrl.smartGuidance?.suggestedArtifacts?.[0] || 'Technical Attestation & Log'
      };
    });
  }, [evaluations]);

  // Aggregate count by grid cell (Impact 1-5, Likelihood 1-5)
  const cellCounts = useMemo(() => {
    const matrix: Record<string, HeatmapGapItem[]> = {};
    for (let imp = 1; imp <= 5; imp++) {
      for (let lk = 1; lk <= 5; lk++) {
        matrix[`${imp}-${lk}`] = [];
      }
    }
    processedGaps.forEach(g => {
      const key = `${g.impact}-${g.likelihood}`;
      if (matrix[key]) {
        matrix[key].push(g);
      }
    });
    return matrix;
  }, [processedGaps]);

  // Filtered gaps list for inspection below the grid
  const filteredGaps = useMemo(() => {
    return processedGaps.filter(g => {
      // Cell filter if active
      if (activeCell) {
        if (g.impact !== activeCell.impact || g.likelihood !== activeCell.likelihood) return false;
      }

      // Impact filter
      if (selectedImpact !== 'ALL' && g.impact !== selectedImpact) return false;

      // Likelihood filter
      if (selectedLikelihood !== 'ALL' && g.likelihood !== selectedLikelihood) return false;

      // Risk tier filter
      if (selectedRiskTier !== 'ALL' && g.riskLevel !== selectedRiskTier) return false;

      // Domain filter
      if (selectedDomain !== 'ALL' && g.domain !== selectedDomain) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const text = `${g.controlId} ${g.name} ${g.category} ${g.threatScenario} ${g.mitreAtlasRef} ${g.owaspLlmRef}`.toLowerCase();
        if (!text.includes(q)) return false;
      }

      return true;
    }).sort((a, b) => b.riskScore - a.riskScore);
  }, [processedGaps, activeCell, selectedImpact, selectedLikelihood, selectedRiskTier, selectedDomain, searchQuery]);

  // Overall statistics
  const stats = useMemo(() => {
    const total = processedGaps.length;
    const criticalCount = processedGaps.filter(g => g.riskLevel === 'Critical').length;
    const highCount = processedGaps.filter(g => g.riskLevel === 'High').length;
    const mediumCount = processedGaps.filter(g => g.riskLevel === 'Medium').length;
    const lowCount = processedGaps.filter(g => g.riskLevel === 'Low').length;
    const avgScore = total > 0 ? (processedGaps.reduce((acc, g) => acc + g.riskScore, 0) / total).toFixed(1) : '0.0';

    return { total, criticalCount, highCount, mediumCount, lowCount, avgScore };
  }, [processedGaps]);

  // Cell color helper
  const getCellStyling = (imp: number, lk: number) => {
    const score = imp * lk;
    const isCritical = score >= 16 || (imp === 5 && lk >= 3);
    const isHigh = !isCritical && score >= 10;
    const isMedium = !isCritical && !isHigh && score >= 5;

    if (isCritical) {
      return {
        bg: 'bg-gradient-to-br from-rose-950/80 to-red-900/60 hover:from-rose-900/90 hover:to-red-800/80',
        border: 'border-rose-500/60 shadow-[0_0_12px_rgba(244,63,94,0.15)]',
        badge: 'bg-rose-500/25 text-rose-300 border-rose-500/40',
        text: 'text-rose-200',
        tier: 'Critical'
      };
    }
    if (isHigh) {
      return {
        bg: 'bg-gradient-to-br from-orange-950/70 to-amber-900/50 hover:from-orange-900/80 hover:to-amber-800/70',
        border: 'border-orange-500/50 shadow-[0_0_8px_rgba(249,115,22,0.1)]',
        badge: 'bg-orange-500/25 text-orange-300 border-orange-500/40',
        text: 'text-orange-200',
        tier: 'High'
      };
    }
    if (isMedium) {
      return {
        bg: 'bg-gradient-to-br from-amber-950/60 to-yellow-950/40 hover:from-amber-900/70 hover:to-yellow-900/60',
        border: 'border-amber-500/40',
        badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        text: 'text-amber-200',
        tier: 'Medium'
      };
    }
    return {
      bg: 'bg-gradient-to-br from-emerald-950/50 to-teal-950/30 hover:from-emerald-900/60 hover:to-teal-900/50',
      border: 'border-emerald-500/30',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      text: 'text-emerald-200',
      tier: 'Low'
    };
  };

  return (
    <div className="space-y-6 font-sans" id="gap-risk-heatmap-component">
      {/* Header Banner */}
      <div className="pane p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-[var(--ink-faint)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🔥</span>
            <h3 className="text-base sm:text-lg font-syne font-extrabold text-[var(--ink)] tracking-tight uppercase">
              5×5 Security Gap Risk Heatmap
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
              THREAT IMPACT vs LIKELIHOOD
            </span>
          </div>
          <p className="text-xs text-[var(--ink-muted)] mt-1 max-w-3xl leading-relaxed">
            Correlates identified security gaps and unverified controls against realistic adversary execution likelihood and enterprise business impact. Click any cell to inspect intersecting controls.
          </p>
        </div>

        {/* Quick Stats Pill Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono w-full md:w-auto">
          <div className="bg-rose-950/40 border border-rose-500/40 p-2.5 rounded-[var(--radius)] text-center">
            <div className="text-[10px] text-rose-400 uppercase font-semibold">Critical</div>
            <div className="text-lg font-bold text-rose-200">{stats.criticalCount}</div>
          </div>
          <div className="bg-orange-950/40 border border-orange-500/40 p-2.5 rounded-[var(--radius)] text-center">
            <div className="text-[10px] text-orange-400 uppercase font-semibold">High</div>
            <div className="text-lg font-bold text-orange-200">{stats.highCount}</div>
          </div>
          <div className="bg-amber-950/40 border border-amber-500/40 p-2.5 rounded-[var(--radius)] text-center">
            <div className="text-[10px] text-amber-400 uppercase font-semibold">Medium</div>
            <div className="text-lg font-bold text-amber-200">{stats.mediumCount}</div>
          </div>
          <div className="bg-emerald-950/40 border border-emerald-500/40 p-2.5 rounded-[var(--radius)] text-center">
            <div className="text-[10px] text-emerald-400 uppercase font-semibold">Low / Met</div>
            <div className="text-lg font-bold text-emerald-200">{stats.lowCount}</div>
          </div>
        </div>
      </div>

      {/* Interactive Filter Bar */}
      <div className="bg-[var(--surface-card)] p-4 rounded-[var(--radius)] border border-[var(--ink-faint)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
        {/* Threat Impact Filter */}
        <div>
          <label className="block text-[var(--ink-muted)] font-mono text-[10px] uppercase mb-1">
            Threat Impact (Y-Axis)
          </label>
          <select
            value={selectedImpact}
            onChange={e => {
              const val = e.target.value;
              setSelectedImpact(val === 'ALL' ? 'ALL' : parseInt(val, 10));
              setActiveCell(null);
            }}
            className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded p-2 text-[var(--ink)] font-medium focus:outline-none focus:border-[var(--accent)]"
          >
            <option value="ALL">All Impact Tiers (1–5)</option>
            <option value={5}>5 - Catastrophic Impact</option>
            <option value={4}>4 - Major Impact</option>
            <option value={3}>3 - Moderate Impact</option>
            <option value={2}>2 - Minor Impact</option>
            <option value={1}>1 - Insignificant Impact</option>
          </select>
        </div>

        {/* Likelihood Filter */}
        <div>
          <label className="block text-[var(--ink-muted)] font-mono text-[10px] uppercase mb-1">
            Likelihood (X-Axis)
          </label>
          <select
            value={selectedLikelihood}
            onChange={e => {
              const val = e.target.value;
              setSelectedLikelihood(val === 'ALL' ? 'ALL' : parseInt(val, 10));
              setActiveCell(null);
            }}
            className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded p-2 text-[var(--ink)] font-medium focus:outline-none focus:border-[var(--accent)]"
          >
            <option value="ALL">All Likelihood Tiers (1–5)</option>
            <option value={5}>5 - Almost Certain</option>
            <option value={4}>4 - Likely</option>
            <option value={3}>3 - Moderate</option>
            <option value={2}>2 - Unlikely</option>
            <option value={1}>1 - Rare</option>
          </select>
        </div>

        {/* Severity Tier Filter */}
        <div>
          <label className="block text-[var(--ink-muted)] font-mono text-[10px] uppercase mb-1">
            Severity Classification
          </label>
          <select
            value={selectedRiskTier}
            onChange={e => {
              setSelectedRiskTier(e.target.value as any);
              setActiveCell(null);
            }}
            className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded p-2 text-[var(--ink)] font-medium focus:outline-none focus:border-[var(--accent)]"
          >
            <option value="ALL">All Risk Levels</option>
            <option value="Critical">Critical Zone (15–25)</option>
            <option value="High">High Zone (10–14)</option>
            <option value="Medium">Medium Zone (5–9)</option>
            <option value="Low">Low Zone (1–4)</option>
          </select>
        </div>

        {/* Domain Filter */}
        <div>
          <label className="block text-[var(--ink-muted)] font-mono text-[10px] uppercase mb-1">
            Practice Area / Domain
          </label>
          <select
            value={selectedDomain}
            onChange={e => setSelectedDomain(e.target.value)}
            className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded p-2 text-[var(--ink)] font-medium focus:outline-none focus:border-[var(--accent)]"
          >
            <option value="ALL">All Domains</option>
            <option value="Governance & Strategy">Governance & Strategy</option>
            <option value="Model Security & Privacy">Model Security & Privacy</option>
            <option value="Application & Platform Security">Application & Platform Security</option>
            <option value="Data & Information Governance">Data & Information Governance</option>
            <option value="Operations & Incident Management">Operations & Incident Management</option>
          </select>
        </div>

        {/* Keyword Search */}
        <div>
          <label className="block text-[var(--ink-muted)] font-mono text-[10px] uppercase mb-1">
            Search Controls / MITRE
          </label>
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search APP.1, prompt injection, RAG..."
            className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded p-2 text-[var(--ink)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      {/* 5x5 Matrix Layout */}
      <div className="pane p-5 overflow-x-auto space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-syne font-bold text-sm text-[var(--ink)]">
              THREAT IMPACT (Y) × LIKELIHOOD (X) GRID
            </span>
            {activeCell && (
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 flex items-center gap-1.5">
                <span>Active Filter: Impact {activeCell.impact} × Likelihood {activeCell.likelihood}</span>
                <button
                  onClick={() => setActiveCell(null)}
                  className="hover:text-white font-bold ml-1"
                >
                  ✕
                </button>
              </span>
            )}
          </div>
          <span className="text-[11px] font-mono text-[var(--ink-muted)]">
            Click any cell to filter the {filteredGaps.length} matched security gaps below
          </span>
        </div>

        {/* Matrix Container */}
        <div className="min-w-[700px]">
          {/* Top Likelihood Column Labels */}
          <div className="grid grid-cols-6 gap-2 mb-2 text-center text-xs font-mono">
            <div className="text-left font-bold text-[var(--ink-muted)] pl-2 flex items-center">
              IMPACT ↓ \ LIKELIHOOD →
            </div>
            {[1, 2, 3, 4, 5].map(lk => (
              <div
                key={`col-head-${lk}`}
                className={`p-1.5 rounded border transition ${
                  selectedLikelihood === lk
                    ? 'bg-[var(--accent)] text-white font-bold border-[var(--accent)]'
                    : 'bg-[var(--surface-card)] text-[var(--ink)] border-[var(--ink-faint)]'
                }`}
              >
                <div className="font-bold">L{lk}</div>
                <div className="text-[10px] text-[var(--ink-muted)] truncate">{LIKELIHOOD_LABELS[lk].name.split(' ')[0]}</div>
              </div>
            ))}
          </div>

          {/* 5 Rows for Impact 5 down to 1 */}
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map(imp => {
              return (
                <div key={`row-imp-${imp}`} className="grid grid-cols-6 gap-2 items-stretch">
                  {/* Left Impact Row Header */}
                  <div
                    className={`p-2 rounded border flex flex-col justify-center transition text-xs font-mono ${
                      selectedImpact === imp
                        ? 'bg-[var(--accent)] text-white font-bold border-[var(--accent)]'
                        : 'bg-[var(--surface-card)] text-[var(--ink)] border-[var(--ink-faint)]'
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between">
                      <span>I{imp}</span>
                      <span className="text-[10px] opacity-75">{IMPACT_LABELS[imp].name.split(' ')[0]}</span>
                    </div>
                    <div className="text-[9px] text-[var(--ink-muted)] mt-0.5 line-clamp-1">
                      {IMPACT_LABELS[imp].desc}
                    </div>
                  </div>

                  {/* 5 Likelihood Cells for this Impact */}
                  {[1, 2, 3, 4, 5].map(lk => {
                    const key = `${imp}-${lk}`;
                    const itemsInCell = cellCounts[key] || [];
                    const styling = getCellStyling(imp, lk);
                    const isSelectedCell = activeCell?.impact === imp && activeCell?.likelihood === lk;

                    return (
                      <div
                        key={`cell-${key}`}
                        onClick={() => {
                          if (isSelectedCell) {
                            setActiveCell(null);
                          } else {
                            setActiveCell({ impact: imp, likelihood: lk });
                          }
                        }}
                        className={`p-3 rounded-[var(--radius)] border cursor-pointer transition-all flex flex-col justify-between min-h-[90px] ${
                          styling.bg
                        } ${
                          isSelectedCell
                            ? 'ring-2 ring-white border-white scale-[1.02] shadow-xl z-10'
                            : styling.border
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${styling.badge}`}>
                            {styling.tier}
                          </span>
                          <span className="font-mono text-xs font-extrabold text-white">
                            Score {imp * lk}
                          </span>
                        </div>

                        {/* Gap Count Counter & Sample Control Badges */}
                        <div className="my-1.5">
                          <div className="flex items-baseline gap-1">
                            <span className="text-xl font-bold font-syne text-white">
                              {itemsInCell.length}
                            </span>
                            <span className="text-[10px] text-slate-300 font-mono">
                              Gap{itemsInCell.length === 1 ? '' : 's'}
                            </span>
                          </div>
                        </div>

                        {/* Top 3 Control IDs in Cell */}
                        <div className="flex flex-wrap gap-1 text-[9px] font-mono">
                          {itemsInCell.slice(0, 3).map(c => (
                            <span
                              key={`chip-${c.controlId}`}
                              className="px-1 py-0.2 rounded bg-black/40 text-slate-200 border border-white/10"
                            >
                              {c.controlId}
                            </span>
                          ))}
                          {itemsInCell.length > 3 && (
                            <span className="text-slate-300 text-[9px]">
                              +{itemsInCell.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--ink-faint)] text-xs font-mono text-[var(--ink-muted)]">
          <div className="flex items-center gap-3">
            <span className="font-bold text-[var(--ink)]">Risk Thresholds:</span>
            <span className="flex items-center gap-1.5 text-rose-300">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>Critical (15–25)</span>
            </span>
            <span className="flex items-center gap-1.5 text-orange-300">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
              <span>High (10–14)</span>
            </span>
            <span className="flex items-center gap-1.5 text-amber-300">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>Medium (5–9)</span>
            </span>
            <span className="flex items-center gap-1.5 text-emerald-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Low (1–4)</span>
            </span>
          </div>

          <div className="text-[11px]">
            Formula: <strong>Risk Score = Threat Impact (1–5) × Likelihood (1–5)</strong>
          </div>
        </div>
      </div>

      {/* Filtered Identified Security Gaps List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-syne font-extrabold text-[var(--ink)] uppercase">
              Identified Security Gaps ({filteredGaps.length} Items)
            </span>
            {activeCell && (
              <span className="text-xs font-mono text-[var(--accent)] font-semibold">
                (Filtered by Impact {activeCell.impact} × Likelihood {activeCell.likelihood})
              </span>
            )}
          </div>
          {onNavigateToAssessment && (
            <button
              onClick={onNavigateToAssessment}
              className="text-xs font-mono text-[var(--accent)] hover:underline flex items-center gap-1"
            >
              <span>Go to Complete Assessment Quest</span>
              <span>→</span>
            </button>
          )}
        </div>

        {filteredGaps.length === 0 ? (
          <div className="text-center py-10 pane text-[var(--ink-muted)] text-xs font-mono">
            No identified security gaps match the selected Impact, Likelihood, or Risk level criteria.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredGaps.map(gap => {
              const isExpanded = expandedGapId === gap.controlId;

              return (
                <div
                  key={gap.controlId}
                  className="pane p-4 rounded-[var(--radius)] border border-[var(--ink-faint)] hover:border-slate-500/50 transition-all text-xs space-y-3"
                >
                  {/* Top Row: Meta + Tags */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-[var(--accent)] text-sm">
                        {gap.controlId}
                      </span>
                      <span className="font-semibold text-slate-200 text-sm">
                        {gap.name}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[var(--surface-card)] text-[var(--ink-muted)] border border-[var(--ink-faint)]">
                        {gap.category}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[var(--surface-card)] text-[var(--ink-muted)] border border-[var(--ink-faint)]">
                        CMMI Level {gap.level}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded font-mono text-[10px] font-bold uppercase ${
                        gap.riskLevel === 'Critical' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                        gap.riskLevel === 'High' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40' :
                        gap.riskLevel === 'Medium' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                        'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      }`}>
                        {gap.riskLevel} (Score: {gap.riskScore})
                      </span>
                      <button
                        onClick={() => setExpandedGapId(isExpanded ? null : gap.controlId)}
                        className="px-2 py-1 rounded bg-[var(--surface-card)] hover:bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] text-[11px] font-mono transition"
                      >
                        {isExpanded ? 'Hide Details ▲' : 'View Threat Analysis ▼'}
                      </button>
                    </div>
                  </div>

                  {/* Impact × Likelihood Indicators Bar */}
                  <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono bg-black/20 p-2.5 rounded border border-white/5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[var(--ink-muted)]">Threat Impact:</span>
                      <span className="font-bold text-rose-300">{IMPACT_LABELS[gap.impact].name}</span>
                    </div>
                    <span className="text-slate-600">•</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[var(--ink-muted)]">Adversary Likelihood:</span>
                      <span className="font-bold text-amber-300">{LIKELIHOOD_LABELS[gap.likelihood].name}</span>
                    </div>
                    <span className="text-slate-600">•</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[var(--ink-muted)]">Current Status:</span>
                      <span className={`font-bold ${gap.status === 'implemented' ? 'text-emerald-400' : gap.status === 'partially_implemented' ? 'text-amber-400' : 'text-rose-400'}`}>
                        {gap.status === 'implemented' ? 'Implemented' : gap.status === 'partially_implemented' ? 'Partially Met' : 'Open Gap'}
                      </span>
                    </div>
                  </div>

                  {/* Progressive Disclosure: In-depth Threat Scenario & Remediation */}
                  {isExpanded && (
                    <div className="pt-2 border-t border-[var(--ink-faint)] space-y-3 animate-fadeIn">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {/* Threat Scenario */}
                        <div className="p-3 rounded bg-black/20 border border-white/5 space-y-1">
                          <div className="text-[10px] font-mono font-bold text-rose-300 uppercase">
                            ⚠️ Inherent Threat Scenario:
                          </div>
                          <p className="text-slate-300 text-xs leading-relaxed">
                            {gap.threatScenario}
                          </p>
                          <div className="text-[10px] font-mono text-slate-400 pt-1">
                            MITRE ATLAS: <span className="text-slate-200">{gap.mitreAtlasRef}</span>
                          </div>
                        </div>

                        {/* OWASP & Statutory Alignment */}
                        <div className="p-3 rounded bg-black/20 border border-white/5 space-y-1">
                          <div className="text-[10px] font-mono font-bold text-indigo-300 uppercase">
                            ⚖️ OWASP & Regulatory Alignment:
                          </div>
                          <div className="text-slate-200 text-xs leading-relaxed">
                            {gap.owaspLlmRef}
                          </div>
                          <div className="text-[10px] font-mono text-indigo-400 pt-1">
                            {gap.regulatoryRef}
                          </div>
                        </div>

                        {/* Remediation & Artifact */}
                        <div className="p-3 rounded bg-black/20 border border-white/5 space-y-1">
                          <div className="text-[10px] font-mono font-bold text-emerald-300 uppercase">
                            🛡️ Prescribed Remediation & Artifact:
                          </div>
                          <p className="text-slate-300 text-xs leading-relaxed">
                            {gap.remediationAdvice}
                          </p>
                          <div className="text-[10px] font-mono text-emerald-400 pt-1">
                            Artifact: {gap.suggestedArtifact}
                          </div>
                        </div>
                      </div>

                      {/* Action Bar */}
                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--ink-faint)]/50">
                        {gap.status !== 'implemented' && onUpdateEvaluation && (
                          <button
                            onClick={() => {
                              onUpdateEvaluation(gap.controlId, {
                                controlId: gap.controlId,
                                status: 'implemented',
                                evaluatedAt: new Date().toISOString(),
                                notes: 'Remediated via Heatmap verification action.'
                              });
                            }}
                            className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition"
                          >
                            Mark as Remediated (Compliant) ✓
                          </button>
                        )}
                        {onNavigateToEvidence && (
                          <button
                            onClick={() => onNavigateToEvidence(gap.controlId)}
                            className="px-3 py-1.5 rounded bg-indigo-950/60 hover:bg-indigo-900 text-indigo-300 border border-indigo-700/50 font-semibold text-xs transition"
                          >
                            + Lock SHA-256 Artifact
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
