import React, { useState } from 'react';
import { StagedMaturityResult, OrganizationProfile, RemediationGapItem, ControlEvaluation } from '../types';
import { RadarSpiderChart } from './RadarSpiderChart';
import { RiskMatrixChart } from './RiskMatrixChart';
import { RoadmapTimelineChart } from './RoadmapTimelineChart';
import { HeatmapCoverageChart } from './HeatmapCoverageChart';
import { AllAnalyticsFullscreenModal } from './AllAnalyticsFullscreenModal';
import { ContextTooltip } from './ContextTooltip';
import { CMMI_LEVEL_DEFINITIONS } from '../data/controlsCatalog';
import { RiskPrioritizedTasksView } from './RiskPrioritizedTasksView';
import { QuickExportService } from '../services/quickExportService';
import { GapRiskHeatmap } from './GapRiskHeatmap';
import { ExecutivePresentationModal } from './ExecutivePresentationModal';

interface DashboardViewProps {
  maturityResult: StagedMaturityResult;
  profile: OrganizationProfile;
  setProfile: (profile: OrganizationProfile) => void;
  gaps: RemediationGapItem[];
  evaluations?: Record<string, ControlEvaluation>;
  onNavigateToAssessment: () => void;
  onNavigateToGaps: () => void;
  onNavigateToEvidence: () => void;
  onNavigateToOrgContext?: () => void;
  evidenceCount: number;
  onOpenReportModal?: () => void;
  onNavigateToGovernance?: () => void;
  onOpenWizard?: () => void;
  onOpenActivityLog?: () => void;
  onUpdateEvaluation?: (controlId: string, updates: Partial<ControlEvaluation>) => void;
  showNotification?: (msg: string) => void;
  onOpenNistQuickWins?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  maturityResult,
  profile,
  setProfile,
  gaps,
  evaluations = {},
  onNavigateToAssessment,
  onNavigateToGaps,
  onNavigateToEvidence,
  onNavigateToOrgContext,
  evidenceCount,
  onOpenReportModal,
  onNavigateToGovernance,
  onOpenWizard,
  onOpenActivityLog,
  onUpdateEvaluation,
  showNotification,
  onOpenNistQuickWins
}) => {
  // UX Decision: Default to 'radar' (Spider Radar + Domain Triad) instead of stacking all 5 charts at once ('both').
  // This enforces progressive disclosure, eliminates scroll fatigue, and speeds up initial visual scan.
  const [visualizerMode, setVisualizerMode] = useState<'both' | 'gap_heatmap' | 'radar' | 'risk' | 'timeline' | 'heatmap'>('radar');
  const [showGuidanceModal, setShowGuidanceModal] = useState(false);
  const [isAllAnalyticsFullscreen, setIsAllAnalyticsFullscreen] = useState(false);
  const [fullscreenInitialFocus, setFullscreenInitialFocus] = useState<'all' | 'gap_heatmap' | 'radar' | 'risk' | 'timeline' | 'heatmap'>('all');
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const [isExecutivePresentationOpen, setIsExecutivePresentationOpen] = useState(false);

  const {
    overallAchievedLevel,
    overallTargetLevel,
    levelPassStatus,
    continuousScore,
    domainScores,
    categoryScores,
    totalEvaluated,
    totalControls,
    completionPercentage
  } = maturityResult;

  const currentLevelMeta = CMMI_LEVEL_DEFINITIONS.find(d => d.level === overallAchievedLevel);
  const targetLevelMeta = CMMI_LEVEL_DEFINITIONS.find(d => d.level === overallTargetLevel);

  const criticalGapsCount = gaps.filter(g => g.gapSeverity === 'Critical').length;
  const highGapsCount = gaps.filter(g => g.gapSeverity === 'High').length;

  // UX Decision: Map the 7-Step Core Pipeline from README.md into an interactive, dependency-aware node flow
  // so assessors always see where they are in the end-to-end audit lifecycle and can jump in 1 click.
  const workflowPipelineNodes = [
    {
      step: '01',
      title: 'Org Profile',
      subtitle: `${profile.industrySector?.split(' ')[0] || 'Financial'} • Target L${overallTargetLevel}`,
      status: profile.onboardingCompleted ? 'complete' : 'active',
      badge: profile.deploymentScope,
      onClick: onNavigateToOrgContext || onOpenWizard || (() => {})
    },
    {
      step: '02',
      title: 'Control Assessment',
      subtitle: `${totalEvaluated}/${totalControls} Evaluated`,
      status: completionPercentage >= 85 ? 'complete' : completionPercentage > 0 ? 'active' : 'pending',
      badge: `${completionPercentage}%`,
      onClick: onNavigateToAssessment
    },
    {
      step: '03',
      title: 'Evidence Locker',
      subtitle: `${evidenceCount} SHA-256 Artifacts`,
      status: evidenceCount > 0 ? 'complete' : 'pending',
      badge: 'SHA-256',
      onClick: onNavigateToEvidence
    },
    {
      step: '04',
      title: 'Staged Maturity',
      subtitle: `Achieved L${overallAchievedLevel} / L${overallTargetLevel}`,
      status: overallAchievedLevel >= overallTargetLevel ? 'complete' : 'active',
      badge: `${continuousScore.toFixed(2)} Idx`,
      onClick: () => setVisualizerMode('radar')
    },
    {
      step: '05',
      title: '5×5 Threat Heatmap',
      subtitle: `${criticalGapsCount} Crit • ${highGapsCount} High`,
      status: criticalGapsCount === 0 ? 'complete' : 'warning',
      badge: `${gaps.length} Gaps`,
      onClick: () => setVisualizerMode('gap_heatmap')
    },
    {
      step: '06',
      title: 'NIST AI Quick Wins',
      subtitle: 'AI RMF 1.0 Mitigations',
      status: 'active',
      badge: 'AI RMF',
      onClick: onOpenNistQuickWins || onNavigateToGaps
    },
    {
      step: '07',
      title: 'Audit & Executive Deck',
      subtitle: 'PDF / CSV / C-Suite',
      status: completionPercentage >= 50 ? 'complete' : 'pending',
      badge: 'Export',
      onClick: () => setIsExecutivePresentationOpen(true)
    }
  ];

  return (
    <div className="space-y-5" id="dashboard-view">
      {/* Onboarding Wizard Pending Notification Banner (High-Contrast AstroVista Alert) */}
      {!profile.onboardingCompleted && onOpenWizard && (
        <div className="bg-[var(--card)] border-2 border-[var(--primary)] rounded-[var(--radius)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-sm animate-fadeIn">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-[var(--primary)]/15 text-[var(--primary)] flex items-center justify-center font-bold text-base shrink-0">
              ⚡
            </span>
            <div>
              <div className="font-bold text-[var(--foreground)] font-syne text-sm">
                Quick-Start Calibration Available: Regional Jurisdiction &amp; Industry Baseline
              </div>
              <p className="text-[var(--muted-foreground)] text-xs mt-0.5">
                Run the 3-step setup wizard to pre-calibrate EU AI Act, NIST AI RMF, and CMMI target gates for your deployment scope.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenWizard}
            className="px-4 py-2 rounded-[var(--radius)] bg-[var(--primary)] hover:opacity-90 text-[var(--primary-foreground)] font-bold text-xs shrink-0 shadow-sm transition active:scale-95 flex items-center gap-1.5 cursor-pointer"
          >
            <span>🚀</span>
            <span>Calibrate Baseline</span>
          </button>
        </div>
      )}

      {/* UX Refactor: Interactive 7-Stage End-to-End GRC Workflow Pipeline (Node-Based Visual Flow) */}
      <div className="pane p-4 shadow-sm" aria-label="End-to-End Assessment Workflow Pipeline">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="section-label">00 // END-TO-END GRC WORKFLOW PIPELINE</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/30 font-bold">
              CSA-AISMM 3.0 × CMMI v3.0
            </span>
          </div>
          <span className="text-[11px] font-mono text-[var(--ink-muted)]">
            Click any pipeline stage node to execute or inspect dependencies
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {workflowPipelineNodes.map((node, idx) => {
            const isWarning = node.status === 'warning';
            const isComplete = node.status === 'complete';
            return (
              <button
                key={node.step}
                type="button"
                onClick={node.onClick}
                className={`group relative text-left p-2.5 rounded-[var(--radius)] border transition-all cursor-pointer flex flex-col justify-between ${
                  isWarning
                    ? 'bg-[var(--surface-card)] border-[var(--primary)]/60 hover:border-[var(--primary)]'
                    : isComplete
                    ? 'bg-[var(--surface-card)] border-[var(--secondary)]/50 hover:border-[var(--secondary)]'
                    : 'bg-[var(--surface-card)] border-[var(--ink-faint)] hover:border-[var(--primary)]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="font-mono text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[var(--bg)] text-[var(--ink)] border border-[var(--ink-faint)]">
                    {node.step}
                  </span>
                  <span
                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      isWarning
                        ? 'bg-[var(--primary)]/15 text-[var(--primary)]'
                        : isComplete
                        ? 'bg-[var(--secondary)]/15 text-[var(--secondary)]'
                        : 'bg-[var(--bg)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {node.badge}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-bold text-[var(--ink)] group-hover:text-[var(--primary)] transition truncate">
                    {node.title}
                  </div>
                  <div className="text-[10px] font-mono text-[var(--ink-muted)] truncate mt-0.5">
                    {node.subtitle}
                  </div>
                </div>
                {idx < workflowPipelineNodes.length - 1 && (
                  <span className="hidden lg:block absolute -right-2 top-1/2 -translate-y-1/2 text-[10px] text-[var(--ink-muted)] z-10 pointer-events-none">
                    →
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Top Console Banner: Organization Context & Focused Primary Actions */}
      <div className="pane p-5 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge-console">
              <span>🏛️</span>
              <span>{profile.industrySector || 'Banking & Financial Services'}</span>
            </span>
            {profile.region && (
              <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-[var(--radius)] bg-[var(--secondary)]/15 text-[var(--secondary)] border border-[var(--secondary)]/30">
                REGION: {profile.region}
              </span>
            )}
            <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-[var(--radius)] bg-[var(--surface-card)] text-[var(--ink)] border border-[var(--ink-faint)]">
              SCOPE: {profile.deploymentScope}
            </span>
            <span className="text-[11px] font-mono text-[var(--ink-muted)]">
              ASSESSED: {profile.assessmentDate}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-syne font-extrabold text-[var(--ink)] mt-1.5 tracking-tight">
            {profile.orgName}
          </h2>
          <p className="text-xs font-mono text-[var(--ink-muted)] mt-0.5">
            SYSTEM: <span className="text-[var(--ink)] font-semibold">{profile.aiSystemName || 'Production AI Platform'}</span> // LEAD ASSESSOR: <span className="text-[var(--ink)] font-semibold">{profile.assessorName}</span> // TARGET GATE: <span className="text-[var(--primary)] font-bold">CMMI L{overallTargetLevel} ({targetLevelMeta?.name.split(':')[1]?.trim()})</span>
          </p>
        </div>

        {/* Streamlined Progress Metric & High-Value Actions (Eliminated duplicate buttons from SkotePageHeader) */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <ContextTooltip
            title="Catalog Verification Progress"
            content="Percentage of CSA-AISMM security controls evaluated. Staged CMMI scoring requires assessing all controls within the targeted maturity level."
            formula="Evaluated Controls / Total In-Scope Controls × 100%"
            badge="PROGRESS METRIC"
            position="bottom"
            className="w-full sm:w-auto"
          >
            <div className="bg-[var(--surface-card)] px-3.5 py-2.5 rounded-[var(--radius)] border border-[var(--ink-faint)] font-mono text-xs w-full sm:w-52 cursor-help transition hover:border-[var(--accent)]/50">
              <div className="flex justify-between text-[var(--ink)] mb-1 font-bold text-[11px]">
                <span className="flex items-center gap-1">
                  <span>AUDIT COVERAGE</span>
                  <span className="text-[9px] text-[var(--accent)]">ⓘ</span>
                </span>
                <span className="text-[var(--accent)]">{completionPercentage}%</span>
              </div>
              <div className="w-full bg-[var(--bg)] h-2 rounded-full overflow-hidden border border-[var(--ink-faint)]">
                <div
                  className="bg-[var(--accent)] h-full transition-all duration-500"
                  style={{ width: `${completionPercentage}%` }}
                ></div>
              </div>
              <div className="text-[10px] text-[var(--ink-muted)] mt-1 text-right">
                {totalEvaluated} / {totalControls} Controls Verified
              </div>
            </div>
          </ContextTooltip>

          {/* Export Report Dropdown (.PDF / .CSV) */}
          <div className="relative">
            <button
              onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
              className="px-3.5 py-2.5 rounded-[var(--radius)] bg-[var(--surface-card)] hover:bg-[var(--ink-faint)] text-[var(--ink)] border border-[var(--ink-faint)] font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              id="dashboard-export-report-btn"
              title="Export compliance audit report in standard PDF or CSV formats"
            >
              <span>📥</span>
              <span>Quick Export</span>
              <span className="text-[10px]">▼</span>
            </button>

            {isExportDropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] shadow-xl p-1 z-50 text-xs font-mono animate-fadeIn">
                <button
                  onClick={() => {
                    setIsExportDropdownOpen(false);
                    QuickExportService.exportToPdf(profile, evaluations, maturityResult);
                    showNotification && showNotification('PDF Audit Report exported with Critical-first risk hierarchy!');
                  }}
                  className="w-full text-left px-3 py-2 rounded hover:bg-[var(--surface-card)] text-[var(--ink)] flex items-center gap-2 transition cursor-pointer"
                >
                  <span className="text-[var(--primary)] font-bold">📄</span>
                  <div>
                    <div className="font-bold">Download .PDF</div>
                    <div className="text-[10px] text-[var(--ink-muted)]">Audit-ready document</div>
                  </div>
                </button>
                <button
                  onClick={() => {
                    setIsExportDropdownOpen(false);
                    QuickExportService.exportToCsv(profile, evaluations);
                    showNotification && showNotification('CSV Compliance Audit exported with Critical-first risk hierarchy!');
                  }}
                  className="w-full text-left px-3 py-2 rounded hover:bg-[var(--surface-card)] text-[var(--ink)] flex items-center gap-2 transition cursor-pointer"
                >
                  <span className="text-[var(--secondary)] font-bold">📊</span>
                  <div>
                    <div className="font-bold">Download .CSV</div>
                    <div className="text-[10px] text-[var(--ink-muted)]">Structured audit dataset</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => setShowGuidanceModal(true)}
            className="px-3.5 py-2.5 rounded-[var(--radius)] bg-[var(--surface-card)] hover:bg-[var(--ink-faint)] text-[var(--ink)] border border-[var(--ink-faint)] font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
            id="dashboard-open-guidance-btn"
            title="View CMMI 85% Stage Gating formulas and heatmap guide"
          >
            <span>📖</span>
            <span>Scoring Rules</span>
          </button>

          <button
            onClick={onNavigateToAssessment}
            className="action-btn px-4 py-2.5 flex items-center justify-center gap-2 cursor-pointer"
            id="dashboard-resume-assessment-btn"
          >
            <span>📝</span>
            <span>Evaluate Controls</span>
          </button>
        </div>
      </div>

      {/* Hero Grid: Staged Maturity Gating + Continuous Scores + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Card 1: Staged Maturity Level & Strict Gate Ladder */}
        <div className="lg:col-span-2 pane p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <span className="section-label">
                  01 // ENTERPRISE MATURITY RATING
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <ContextTooltip
                    title="Overall Achieved CMMI Level"
                    content="The highest consecutive CMMI level that satisfies the ≥85% implementation threshold across all lower and current stage gates."
                    rule="Strict Stage Gating: Achieving Level N requires Level 2 through Level N to each attain ≥85% implementation rate."
                    badge="STAGED CMMI"
                    badgeColor="accent"
                    position="bottom"
                  >
                    <h3 className="text-2xl sm:text-3xl font-syne font-extrabold text-[var(--ink)] flex items-center gap-3 cursor-help group">
                      <span className="text-[var(--accent)] group-hover:underline">
                        CMMI Level {overallAchievedLevel}
                      </span>
                      <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-[var(--radius)] bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/40 uppercase">
                        {currentLevelMeta?.name.split(':')[1]?.trim() || 'Initial'}
                      </span>
                      <span className="text-xs text-[var(--ink-muted)]">ⓘ</span>
                    </h3>
                  </ContextTooltip>
                </div>
              </div>
              <div className="text-right font-mono">
                <ContextTooltip
                  title="Target CMMI Goal"
                  content="The desired CMMI capability target established for the assessed AI system based on regulatory constraints and risk appetite."
                  badge="TARGET"
                  badgeColor="amber"
                  position="left"
                >
                  <div className="cursor-help">
                    <span className="text-[10px] uppercase text-[var(--ink-muted)] block flex items-center justify-end gap-1">
                      <span>Target Goal</span>
                      <span className="text-[9px] text-[var(--primary)]">ⓘ</span>
                    </span>
                    <div className="text-lg font-bold text-[var(--primary)]">Level {overallTargetLevel}</div>
                  </div>
                </ContextTooltip>
              </div>
            </div>

            <p className="text-xs text-[var(--ink-muted)] mt-2.5 bg-[var(--surface-card)] p-3 rounded-[var(--radius)] border border-[var(--ink-faint)] leading-relaxed font-sans">
              {currentLevelMeta?.description}
            </p>

            {/* Stage Gating Requirements Ladder (L2 -> L3 -> L4 -> L5) */}
            <div className="mt-4 space-y-2.5 font-mono">
              <div className="text-xs font-bold text-[var(--ink)] flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span>CMMI STAGE GATING (Requires ≥ 85% per Level):</span>
                  <ContextTooltip
                    title="CMMI 85% Stage Gating Rule"
                    content="In CMMI appraisal, maturity levels are cumulative. Even if 100% of Level 4 controls are implemented, Level 4 is not achieved unless Level 2 and Level 3 both meet or exceed the 85% threshold."
                    formula="Pass Condition: Level Achieved Rate ≥ 0.85"
                    badge="CMMI RULE"
                    badgeColor="accent"
                    inlineIcon={true}
                  />
                </div>
                <span className="text-[10px] text-[var(--ink-muted)] uppercase">Sequential Verification</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[2, 3, 4, 5].map(lvl => {
                  const passData = levelPassStatus[lvl];
                  const percentage = Math.round(passData.achievedRate * 100);
                  const isPassed = passData.passed;
                  const isTarget = lvl === overallTargetLevel;

                  const lvlTitle =
                    lvl === 2
                      ? 'CMMI Level 2: Managed'
                      : lvl === 3
                      ? 'CMMI Level 3: Defined'
                      : lvl === 4
                      ? 'CMMI Level 4: Quantitatively Managed'
                      : 'CMMI Level 5: Optimizing';

                  const lvlDescription =
                    lvl === 2
                      ? 'Project-level governance, baseline IAM, monitoring, and initial threat models are established and tracked.'
                      : lvl === 3
                      ? 'Organization-wide standard AI engineering, centralized security logging, prompt validation, and SDLC compliance.'
                      : lvl === 4
                      ? 'Telemetry-driven metrics, automated model drift detection, prompt injection attack pattern modeling, and statistical controls.'
                      : 'Continuous automated defense adaptation, AI red-teaming, self-healing controls, and feedback loop optimization.';

                  return (
                    <ContextTooltip
                      key={`level-gate-${lvl}`}
                      title={lvlTitle}
                      content={lvlDescription}
                      formula={`${passData.satisfiedControls} satisfied / ${passData.totalControls} level controls (${percentage}%)`}
                      rule={`Must achieve ≥ 85% to clear Stage Gate L${lvl}. Current: ${isPassed ? 'PASSED ✓' : 'INCOMPLETE'}`}
                      badge={isPassed ? 'PASSED' : isTarget ? 'TARGET GATE' : 'REQUIRED'}
                      badgeColor={isPassed ? 'emerald' : isTarget ? 'amber' : 'slate'}
                      position="top"
                      className="w-full"
                    >
                      <div
                        className={`p-3 rounded-[var(--radius)] border transition cursor-help w-full text-left ${
                          isPassed
                            ? 'bg-[var(--secondary)]/10 border-[var(--secondary)]/50 hover:bg-[var(--secondary)]/15'
                            : isTarget
                            ? 'bg-[var(--primary)]/10 border-[var(--primary)]/60 hover:bg-[var(--primary)]/15'
                            : 'bg-[var(--surface-card)] border-[var(--ink-faint)] hover:border-[var(--ink-muted)]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5 text-xs">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${isPassed ? 'bg-[var(--secondary)]' : isTarget ? 'bg-[var(--primary)]' : 'bg-[var(--ink-muted)]'}`}></span>
                            <span className="font-bold text-[var(--ink)]">
                              L{lvl}: {lvl === 2 ? 'Managed' : lvl === 3 ? 'Defined' : lvl === 4 ? 'Quant-Managed' : 'Optimizing'}
                            </span>
                          </div>
                          <span className={`font-bold ${isPassed ? 'text-[var(--secondary)]' : isTarget ? 'text-[var(--primary)]' : 'text-[var(--ink-muted)]'}`}>
                            {percentage}% {isPassed ? '✓ PASSED' : '(REQ 85%)'}
                          </span>
                        </div>

                        <div className="w-full bg-[var(--bg)] h-1.5 rounded-full overflow-hidden border border-[var(--ink-faint)]">
                          <div
                            className={`h-full ${isPassed ? 'bg-[var(--secondary)]' : percentage >= 50 ? 'bg-[var(--primary)]' : 'bg-[var(--ink-muted)]'}`}
                            style={{ width: `${Math.min(100, percentage)}%` }}
                          ></div>
                        </div>

                        <div className="flex justify-between text-[10px] text-[var(--ink-muted)] mt-1.5">
                          <span>{passData.satisfiedControls} / {passData.totalControls} Controls Met</span>
                          {isTarget && <span className="text-[var(--primary)] font-bold">★ Target Gate</span>}
                        </div>
                      </div>
                    </ContextTooltip>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--ink-faint)] flex items-center justify-between text-[11px] font-mono text-[var(--ink-muted)]">
            <span>* Strict CMMI Gating: Higher levels cannot be attained if foundational stages have incomplete controls.</span>
          </div>
        </div>

        {/* Card 2: Continuous Capability Metric & Action Highlights */}
        <div className="pane p-5 flex flex-col justify-between space-y-4">
          <div>
            <span className="section-label">
              02 // CONTINUOUS CAPABILITY SCORE
            </span>
            <ContextTooltip
              title="Continuous Capability Score (1.00 - 5.00)"
              content="A non-gated, continuous index calculated as the weighted average score across all 12 CSA-AISMM security categories. Shows ongoing engineering progress independently of stage-gate thresholds."
              formula="Score = Sum of 12 Category Scores / 12 Categories"
              badge="CONTINUOUS INDEX"
              position="bottom"
            >
              <div className="flex items-baseline gap-2 mt-1 cursor-help group">
                <span className="text-4xl sm:text-5xl font-syne font-extrabold text-[var(--accent)] group-hover:underline">
                  {continuousScore.toFixed(2)}
                </span>
                <span className="font-mono text-[var(--ink-muted)] text-sm">/ 5.0 INDEX</span>
                <span className="text-xs text-[var(--accent)]">ⓘ</span>
              </div>
            </ContextTooltip>
            <p className="text-xs font-mono text-[var(--ink-muted)] mt-1 leading-relaxed">
              Granular weighted index across all 12 CSA-AISMM security and governance categories.
            </p>
          </div>

          {/* Remediation & Audit Callouts (High-Contrast AstroVista Status Surfaces) */}
          <div className="space-y-2.5 font-mono">
            <ContextTooltip
              title="Priority Remediation Blockers"
              content="Critical and High severity gaps identified in the CSA-AISMM evaluation that prevent reaching your target CMMI level. Click to open the SMART remediation roadmap."
              badge="ACTION REQUIRED"
              badgeColor="rose"
              position="top"
              className="w-full"
            >
              <div
                onClick={onNavigateToGaps}
                className="p-3 bg-[var(--primary)]/10 border border-[var(--primary)]/50 rounded-[var(--radius)] cursor-pointer hover:border-[var(--primary)] transition flex items-center justify-between w-full"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-[var(--primary)] font-bold text-sm">⚠️</span>
                  <div>
                    <div className="text-xs font-bold text-[var(--ink)] uppercase">
                      {criticalGapsCount + highGapsCount} Priority Blockers
                    </div>
                    <div className="text-[10px] text-[var(--ink-muted)]">
                      {criticalGapsCount} Critical, {highGapsCount} High severity gaps
                    </div>
                  </div>
                </div>
                <span className="text-xs text-[var(--primary)] font-bold">Roadmap →</span>
              </div>
            </ContextTooltip>

            <ContextTooltip
              title="SHA-256 Cryptographic Evidence Vault"
              content="Air-gapped verification locker where configuration files, audit logs, and test reports are cryptographically hashed and tied directly to evaluated controls."
              badge="INTEGRITY LOCK"
              badgeColor="emerald"
              position="top"
              className="w-full"
            >
              <div
                onClick={onNavigateToEvidence}
                className="p-3 bg-[var(--surface-card)] border border-[var(--ink-faint)] rounded-[var(--radius)] cursor-pointer hover:border-[var(--accent)] transition flex items-center justify-between w-full"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-[var(--accent)] font-bold text-sm">🔒</span>
                  <div>
                    <div className="text-xs font-bold text-[var(--ink)] uppercase">
                      Evidence Vault ({evidenceCount} Items)
                    </div>
                    <div className="text-[10px] text-[var(--ink-muted)]">
                      SHA-256 cryptographic verification active
                    </div>
                  </div>
                </div>
                <span className="text-xs text-[var(--accent)] font-bold">Vault →</span>
              </div>
            </ContextTooltip>

            {onNavigateToGovernance && (
              <ContextTooltip
                title="AI Governance & Regulatory Co-Pilot"
                content="Deterministic synthesis for ISO/IEC 42001, EU AI Act statutory classification, NIST AI RMF, and Azure DevOps / Jira export."
                badge="GOVERNANCE CO-PILOT"
                badgeColor="indigo"
                position="top"
                className="w-full"
              >
                <div
                  onClick={onNavigateToGovernance}
                  className="p-3 bg-[var(--secondary)]/10 border border-[var(--secondary)]/40 rounded-[var(--radius)] cursor-pointer hover:border-[var(--secondary)] transition flex items-center justify-between w-full"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-[var(--secondary)] font-bold text-sm">⚖️</span>
                    <div>
                      <div className="text-xs font-bold text-[var(--ink)] uppercase">
                        AI Governance Co-Pilot
                      </div>
                      <div className="text-[10px] text-[var(--ink-muted)]">
                        ISO 42001 • EU AI Act • 85% Stage-Gate
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-[var(--secondary)] font-bold">Audit →</span>
                </div>
              </ContextTooltip>
            )}
          </div>
        </div>
      </div>

      {/* Visualizer Mode Selection Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pane p-3">
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-[var(--ink-muted)] font-semibold uppercase">Visualizer Focus:</span>
          <div className="flex items-center bg-[var(--bg)] p-1 rounded-[var(--radius)] border border-[var(--ink-faint)]">
            <ContextTooltip
              title="All Analytics Multi-View"
              content="Simultaneously displays Spider Radar, Domain breakdown, Risk Matrix, Roadmap Timeline, and Category Heatmap."
              badge="UNIFIED VIEW"
              position="top"
            >
              <button
                onClick={() => setVisualizerMode('both')}
                className={`px-3 py-1 rounded-[var(--radius)] font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  visualizerMode === 'both'
                    ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
                id="visualizer-toggle-both"
              >
                <span>☲</span>
                <span>All Analytics</span>
              </button>
            </ContextTooltip>

            <ContextTooltip
              title="Spider Radar Polygon"
              content="Radial multi-axis plot comparing your achieved capability score across all 12 CSA-AISMM categories against your Target CMMI level."
              badge="RADIAL PLOT"
              position="top"
            >
              <button
                onClick={() => setVisualizerMode('radar')}
                className={`px-3 py-1 rounded-[var(--radius)] font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  visualizerMode === 'radar'
                    ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
                id="visualizer-toggle-radar"
              >
                <span>📊</span>
                <span>Spider Radar</span>
              </button>
            </ContextTooltip>

            <ContextTooltip
              title="5×5 Risk Matrix"
              content="Maps security gaps and control deficits across Likelihood and Impact quadrants to prioritize critical threat exposures."
              badge="RISK MATRIX"
              position="top"
            >
              <button
                onClick={() => setVisualizerMode('risk')}
                className={`px-3 py-1 rounded-[var(--radius)] font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  visualizerMode === 'risk'
                    ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
                id="visualizer-toggle-risk"
              >
                <span>▦</span>
                <span>Risk Matrix</span>
              </button>
            </ContextTooltip>

            <ContextTooltip
              title="5×5 Security Gap Risk Heatmap"
              content="Interactive 5×5 threat impact vs. likelihood heatmap matrix mapping all identified security gaps into Critical, High, Medium, and Low risk quadrants."
              badge="GAP HEATMAP"
              position="top"
            >
              <button
                onClick={() => setVisualizerMode('gap_heatmap')}
                className={`px-3 py-1 rounded-[var(--radius)] font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  visualizerMode === 'gap_heatmap'
                    ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
                id="visualizer-toggle-gap-heatmap"
              >
                <span>🔥</span>
                <span>Gap Risk Heatmap (5×5)</span>
              </button>
            </ContextTooltip>

            <ContextTooltip
              title="Roadmap Timeline (Recharts)"
              content="Forecasts milestone target achievement across time based on remediation velocity and control implementation status."
              badge="ROADMAP"
              position="top"
            >
              <button
                onClick={() => setVisualizerMode('timeline')}
                className={`px-3 py-1 rounded-[var(--radius)] font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  visualizerMode === 'timeline'
                    ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
                id="visualizer-toggle-timeline"
              >
                <span>⏱️</span>
                <span>Roadmap Timeline</span>
              </button>
            </ContextTooltip>

            <ContextTooltip
              title="CMMI Implementation Heatmap"
              content="2D matrix and risk density visualizer displaying control implementation depth across all 12 categories for Levels 2 through 5."
              badge="HEATMAP"
              position="top"
            >
              <button
                onClick={() => setVisualizerMode('heatmap')}
                className={`px-3 py-1 rounded-[var(--radius)] font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  visualizerMode === 'heatmap'
                    ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
                id="visualizer-toggle-heatmap"
              >
                <span>🔥</span>
                <span>Coverage Heatmap</span>
              </button>
            </ContextTooltip>
          </div>

          {/* Dedicated Full Screen Button on Dashboard Visualizer Bar */}
          <ContextTooltip
            title="All Analytics Full Screen"
            content="Opens a full screen presentation showcase of all chart parts (Spider Radar, Risk Matrix, Roadmap Timeline, and Heatmap) with dedicated print function."
            badge="PRESENTATION MODE"
            position="top"
          >
            <button
              onClick={() => {
                setFullscreenInitialFocus('all');
                setIsAllAnalyticsFullscreen(true);
              }}
              className="action-outline-btn px-3 py-1 text-xs font-bold flex items-center gap-1.5 hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
              id="visualizer-toggle-fullscreen"
              title="Open All Analytics Full Screen Page with Print function"
            >
              <span>⛶</span>
              <span>Full Screen</span>
            </button>
          </ContextTooltip>
        </div>

        <div className="text-[11px] font-mono text-[var(--ink-muted)] flex items-center gap-2">
          <span>Target CMMI L{overallTargetLevel}</span>
          <span>•</span>
          <span>12 AISMM Categories</span>
          <span>•</span>
          <span className="text-[var(--accent)] font-semibold">Real-time Synchronization</span>
        </div>
      </div>

      {/* Middle Section: Radar Spider Visualizer & Domain Score Breakdown */}
      {(visualizerMode === 'both' || visualizerMode === 'radar') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fadeIn">
          {/* Left: Native Spider Radar Chart (7 cols) */}
          <div className="lg:col-span-7">
            <RadarSpiderChart
              categoryScores={categoryScores}
              targetLevel={overallTargetLevel}
              onOpenFullscreenAll={() => {
                setFullscreenInitialFocus('radar');
                setIsAllAnalyticsFullscreen(true);
              }}
            />
          </div>

          {/* Right: Domain Breakdown Cards (5 cols) */}
          <div className="lg:col-span-5 space-y-3 flex flex-col justify-between">
            <div className="pane p-4 shadow-md">
              <div className="flex items-center justify-between mb-3">
                <span className="section-label flex items-center gap-1.5">
                  <span>03 // DOMAIN CAPABILITY BREAKDOWN</span>
                  <ContextTooltip
                    title="CSA-AISMM Domain Triad"
                    content="The 12 security categories are grouped into 3 domains: Foundational (Governance, IAM, Logging), Structural (Infrastructure, Data, Models, Apps), and Procedural (Risk, SDLC, Compliance, IR)."
                    badge="3 DOMAINS"
                    inlineIcon={true}
                  />
                </span>
                <span className="badge-console">3 DOMAINS</span>
              </div>

              <div className="space-y-3 font-mono">
                {domainScores.map(dom => {
                  const domainAccent = dom.domain === 'Foundational'
                    ? 'var(--accent)'
                    : dom.domain === 'Structural'
                    ? 'var(--accent-2)'
                    : 'var(--accent-3)';

                  const domDescription = dom.domain === 'Foundational'
                    ? 'Foundational policies, identity governance, access boundaries, and audit logging infrastructure.'
                    : dom.domain === 'Structural'
                    ? 'AI model pipelines, runtime sandboxing, training data lineage, and vector database security.'
                    : 'Risk assessments, security development lifecycle (SDLC), compliance audits, and incident containment.';

                  return (
                    <ContextTooltip
                      key={`dom-${dom.domain}`}
                      title={`${dom.domain} Domain (Score: ${dom.score.toFixed(2)}/5.0)`}
                      content={domDescription}
                      formula={`Average of ${dom.categories.map(c => c.code).join(', ')} categories`}
                      badge="DOMAIN INDEX"
                      position="left"
                      className="w-full block"
                    >
                      <div className="p-3 rounded-[var(--radius)] border border-[var(--ink-faint)] bg-[var(--surface-card)] cursor-help hover:border-[var(--accent)]/40 transition">
                        <div className="flex items-center justify-between mb-1.5 text-xs">
                          <span className="font-bold text-[var(--ink)]">{dom.domain} Domain</span>
                          <span className="font-bold" style={{ color: domainAccent }}>{dom.score.toFixed(2)} / 5.0</span>
                        </div>

                        <div className="w-full bg-[var(--bg)] h-2 rounded-full overflow-hidden mb-2 border border-[var(--ink-faint)]">
                          <div
                            className="h-full transition-all duration-500"
                            style={{ width: `${(dom.score / 5.0) * 100}%`, backgroundColor: domainAccent }}
                          ></div>
                        </div>

                        {/* Category mini pills */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-[10px]">
                          {dom.categories.map(cat => (
                            <div
                              key={`mini-${cat.code}`}
                              className="bg-[var(--bg)] px-1.5 py-0.5 rounded border border-[var(--ink-faint)] flex justify-between items-center text-[var(--ink-muted)]"
                            >
                              <span className="font-bold text-[var(--ink)]">{cat.code}</span>
                              <span className="font-semibold" style={{ color: domainAccent }}>{cat.score.toFixed(1)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </ContextTooltip>
                  );
                })}
              </div>
            </div>

            <div className="p-3.5 pane border text-xs font-mono flex items-center justify-between gap-3">
              <div>
                <span className="font-bold text-[var(--ink)] uppercase">ISO 42001 & NIST AI RMF</span>
                <p className="text-[10px] text-[var(--ink-muted)]">Cross-referenced to CSA AICM, NIST AI RMF, and CMMI v3.0.</p>
              </div>
              <button
                onClick={onNavigateToGaps}
                className="action-outline-btn whitespace-nowrap text-[10px] py-1.5 px-3"
              >
                SMART Roadmap →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Risk Matrix Component (Impact vs Likelihood) */}
      {(visualizerMode === 'both' || visualizerMode === 'risk') && (
        <div className="animate-fadeIn">
          <RiskMatrixChart
            categoryScores={categoryScores}
            gaps={gaps}
            profile={profile}
            onNavigateToAssessment={onNavigateToAssessment}
            onNavigateToGaps={onNavigateToGaps}
          />
        </div>
      )}

      {/* 5x5 Security Gap Risk Heatmap (Threat Impact vs Likelihood) */}
      {(visualizerMode === 'both' || visualizerMode === 'gap_heatmap') && (
        <div className="animate-fadeIn">
          <GapRiskHeatmap
            gaps={gaps}
            evaluations={evaluations}
            onUpdateEvaluation={onUpdateEvaluation}
            onNavigateToEvidence={onNavigateToEvidence}
            onNavigateToAssessment={onNavigateToAssessment}
          />
        </div>
      )}

      {/* Target Trajectory & Implementation Timeline Component (Recharts) */}
      {(visualizerMode === 'both' || visualizerMode === 'timeline') && (
        <div className="animate-fadeIn">
          <RoadmapTimelineChart
            maturityResult={maturityResult}
            profile={profile}
            gaps={gaps}
            onNavigateToAssessment={onNavigateToAssessment}
            onNavigateToGaps={onNavigateToGaps}
            onOpenFullscreenAll={() => {
              setFullscreenInitialFocus('timeline');
              setIsAllAnalyticsFullscreen(true);
            }}
          />
        </div>
      )}

      {/* Control Implementation Coverage Heatmap & Risk Distribution Component */}
      {(visualizerMode === 'both' || visualizerMode === 'heatmap') && (
        <div className="animate-fadeIn">
          <HeatmapCoverageChart
            maturityResult={maturityResult}
            profile={profile}
            gaps={gaps}
            evaluations={evaluations}
            onNavigateToAssessment={onNavigateToAssessment}
            onNavigateToGaps={onNavigateToGaps}
            onOpenFullscreenAll={() => {
              setFullscreenInitialFocus('heatmap');
              setIsAllAnalyticsFullscreen(true);
            }}
          />
        </div>
      )}

      {/* Epic 2 & 3: Risk-Prioritized Action Items & Bulk Remediation Section */}
      <RiskPrioritizedTasksView
        evaluations={evaluations}
        onUpdateEvaluation={onUpdateEvaluation || (() => {})}
        profile={profile}
        showNotification={showNotification || (() => {})}
        onNavigateToEvidence={onNavigateToEvidence}
      />

      {/* Full Screen All Analytics Showcase Modal */}
      <AllAnalyticsFullscreenModal
        isOpen={isAllAnalyticsFullscreen}
        onClose={() => setIsAllAnalyticsFullscreen(false)}
        maturityResult={maturityResult}
        profile={profile}
        gaps={gaps}
        evaluations={evaluations}
        initialFocus={fullscreenInitialFocus}
        onNavigateToAssessment={onNavigateToAssessment}
        onNavigateToGaps={onNavigateToGaps}
        onOpenReportModal={onOpenReportModal}
      />

      {/* CISO, CDO, DPO Executive Summary Presentation Modal */}
      <ExecutivePresentationModal
        isOpen={isExecutivePresentationOpen}
        onClose={() => setIsExecutivePresentationOpen(false)}
        maturityResult={maturityResult}
        profile={profile}
        gaps={gaps}
        evaluations={evaluations}
      />

      {/* Comprehensive CMMI & Heatmap Guidance Modal */}
      {showGuidanceModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn"
          onClick={() => setShowGuidanceModal(false)}
        >
          <div
            className="pane p-6 max-w-3xl w-full max-h-[85vh] overflow-y-auto space-y-5 font-mono text-xs shadow-2xl border border-[var(--accent)]/50"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--ink-faint)] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">📖</span>
                <div>
                  <h3 className="font-syne font-bold text-lg text-[var(--ink)]">
                    CMMI Maturity & Heatmap Guidance Reference
                  </h3>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Official evaluation rules, scoring formulas, and visualizer interpretation guide.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGuidanceModal(false)}
                className="w-8 h-8 rounded-[var(--radius)] bg-[var(--surface-card)] text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center justify-center text-sm border border-[var(--ink-faint)]"
              >
                ✕
              </button>
            </div>

            {/* Section 1: CMMI 5 Maturity Levels */}
            <div className="space-y-3">
              <span className="section-label text-[var(--accent)]">
                01 // CMMI MATURITY LEVELS (L1 – L5)
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CMMI_LEVEL_DEFINITIONS.map(def => (
                  <div
                    key={`cmmi-guide-${def.level}`}
                    className="p-3 bg-[var(--surface-card)] rounded-[var(--radius)] border border-[var(--ink-faint)] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[var(--ink)] text-xs">
                        Level {def.level}: {def.name.split(':')[1]?.trim() || def.name}
                      </span>
                      <span className="badge-console text-[9px]">L{def.level}</span>
                    </div>
                    <p className="text-[11px] text-[var(--ink-muted)] font-sans leading-relaxed">
                      {def.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: Stage Gating vs Continuous Score */}
            <div className="space-y-3 pt-3 border-t border-[var(--ink-faint)]">
              <span className="section-label text-[var(--accent)]">
                02 // STAGE GATING VS. CONTINUOUS SCORING
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 bg-[var(--surface-card)] rounded-[var(--radius)] border border-[var(--ink-faint)] space-y-1.5">
                  <div className="font-bold text-[var(--accent)]">
                    Strict CMMI Stage Gating Rule (≥ 85%)
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)] font-sans leading-relaxed">
                    Staged maturity levels cannot be unlocked out of sequence. To achieve CMMI Level 3, the organization must attain ≥ 85% of Level 2 controls AND ≥ 85% of Level 3 controls.
                  </p>
                  <div className="bg-[var(--bg)] p-2 rounded text-[10px] text-[var(--accent)] border border-[var(--ink-faint)]">
                    Formula: Gate Passed = (Satisfied Controls / Total Controls at Level) ≥ 0.85
                  </div>
                </div>

                <div className="p-3 bg-[var(--surface-card)] rounded-[var(--radius)] border border-[var(--ink-faint)] space-y-1.5">
                  <div className="font-bold text-[var(--accent)]">
                    Continuous Capability Index (1.0 – 5.0)
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)] font-sans leading-relaxed">
                    A non-gated, continuous mathematical average of performance across all 12 CSA-AISMM categories. Represents real-time incremental hardening progress.
                  </p>
                  <div className="bg-[var(--bg)] p-2 rounded text-[10px] text-[var(--accent)] border border-[var(--ink-faint)]">
                    Formula: Continuous Score = Sum of 12 Category Scores / 12 Categories
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Heatmap Interpretation Guide */}
            <div className="space-y-3 pt-3 border-t border-[var(--ink-faint)]">
              <span className="section-label text-[var(--accent)]">
                03 // HEATMAP & RISK COVERAGE COLOR SCALE
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
                <div className="p-2.5 rounded border border-rose-500 bg-rose-950/40 text-rose-200">
                  <div className="font-bold text-xs mb-0.5">Critical Risk (&lt;25%)</div>
                  <p className="text-[10px] text-rose-300/80 font-sans">
                    Severe deficiency. Missing foundational controls exposing the AI system to catastrophic exploit.
                  </p>
                </div>
                <div className="p-2.5 rounded border border-orange-500 bg-orange-950/40 text-orange-200">
                  <div className="font-bold text-xs mb-0.5">High Risk (25–44%)</div>
                  <p className="text-[10px] text-orange-300/80 font-sans">
                    Early ad-hoc efforts without formal policy or automated enforcement tooling.
                  </p>
                </div>
                <div className="p-2.5 rounded border border-amber-500 bg-amber-950/40 text-amber-200">
                  <div className="font-bold text-xs mb-0.5">Moderate (45–64%)</div>
                  <p className="text-[10px] text-amber-300/80 font-sans">
                    Partially implemented controls with active progress toward formal standardization.
                  </p>
                </div>
                <div className="p-2.5 rounded border border-emerald-500 bg-emerald-950/40 text-emerald-200">
                  <div className="font-bold text-xs mb-0.5">Compliant (≥85%)</div>
                  <p className="text-[10px] text-emerald-300/80 font-sans">
                    Satisfies CMMI appraisal threshold for the specific level gate.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-[var(--ink-faint)]">
              <button
                onClick={() => setShowGuidanceModal(false)}
                className="action-btn px-4 py-2"
              >
                Close Guidance
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
