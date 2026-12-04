import React, { useState, useEffect, useMemo } from 'react';
import { 
  RemediationGapItem, 
  OrganizationProfile, 
  ControlEvaluation,
  NistQuickWinRecommendation,
  NistQuickWinsAnalysisResult,
  NistRmfFunction
} from '../types';
import { NistRmfEngineService } from '../services/nistRmfEngine';

interface NistQuickWinsModalProps {
  isOpen: boolean;
  onClose: () => void;
  gaps: RemediationGapItem[];
  profile: OrganizationProfile;
  evaluations: Record<string, ControlEvaluation>;
  onUpdateEvaluation: (controlId: string, updates: Partial<ControlEvaluation>) => void;
  showNotification: (msg: string) => void;
}

export const NistQuickWinsModal: React.FC<NistQuickWinsModalProps> = ({
  isOpen,
  onClose,
  gaps,
  profile,
  evaluations,
  onUpdateEvaluation,
  showNotification
}) => {
  const [analysisResult, setAnalysisResult] = useState<NistQuickWinsAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFunction, setSelectedFunction] = useState<NistRmfFunction | 'ALL' | 'LOW_EFFORT'>('ALL');
  const [appliedQuickWins, setAppliedQuickWins] = useState<Set<string>>(new Set());
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);

  // Load analysis whenever modal opens or gaps change
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const runAnalysis = async () => {
      setIsLoading(true);
      try {
        const result = await NistRmfEngineService.analyzeQuickWins(gaps, profile, evaluations);
        if (isMounted) {
          setAnalysisResult(result);
          if (result.recommendations.length > 0) {
            setExpandedCardId(result.recommendations[0].id);
          }
        }
      } catch (err) {
        console.error('[NistQuickWinsModal] Failed to load analysis:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    runAnalysis();

    return () => {
      isMounted = false;
    };
  }, [isOpen, gaps, profile, evaluations]);

  // Track already implemented controls
  const activeRecommendations = useMemo(() => {
    if (!analysisResult) return [];
    return analysisResult.recommendations.map(rec => {
      const currentEval = evaluations[rec.controlId];
      const isApplied = appliedQuickWins.has(rec.controlId) || currentEval?.status === 'fully_implemented';
      return {
        ...rec,
        isApplied
      };
    });
  }, [analysisResult, evaluations, appliedQuickWins]);

  // Filtered by function tab
  const filteredRecommendations = useMemo(() => {
    return activeRecommendations.filter(rec => {
      if (selectedFunction === 'ALL') return true;
      if (selectedFunction === 'LOW_EFFORT') return rec.implementationEffort === 'Low';
      return rec.nistFunction === selectedFunction;
    });
  }, [activeRecommendations, selectedFunction]);

  // Apply Quick Win handler: immediately upgrades control status in state & database!
  const handleApplyQuickWin = (rec: NistQuickWinRecommendation) => {
    const existing = evaluations[rec.controlId] || { controlId: rec.controlId, status: 'not_implemented' };
    const newNotes = existing.notes 
      ? `${existing.notes}\n\n${rec.suggestedNotes}`
      : rec.suggestedNotes;

    onUpdateEvaluation(rec.controlId, {
      status: 'fully_implemented',
      notes: newNotes,
      score: 1.0,
      implementationConfidence: 95
    });

    setAppliedQuickWins(prev => new Set(prev).add(rec.controlId));
    showNotification(`⚡ Quick Win Applied: ${rec.controlId} - ${rec.nistActionTitle}! Score improved.`);
  };

  // Copy guidance to clipboard
  const handleCopyNotes = (rec: NistQuickWinRecommendation) => {
    navigator.clipboard.writeText(rec.suggestedNotes);
    showNotification(`Copied audit evidence notes for ${rec.controlId} to clipboard.`);
  };

  // Export NIST Plan as Markdown
  const handleExportPlan = () => {
    if (!analysisResult) return;
    let md = `# NIST AI RMF 1.0 Quick-Wins & Maturity Acceleration Plan\n`;
    md += `**Organization**: ${profile.orgName} | **Sector**: ${profile.industrySector || 'AI Systems'}\n`;
    md += `**Target CMMI Level**: Level ${profile.targetCMMILevel} | **Generated**: ${new Date().toLocaleDateString()}\n\n`;
    md += `## Executive Summary\n${analysisResult.executiveSummary}\n\n`;
    md += `### Impact Metrics\n`;
    md += `- **Projected Continuous Score Gain**: +${analysisResult.potentialContinuousScoreGain}\n`;
    md += `- **CMMI Stage-Gate Unblockers**: ${analysisResult.cmmiStageGateUnblockers} Critical Controls\n`;
    md += `- **High-Velocity Quick Wins**: ${analysisResult.quickWinsCount}\n\n`;
    md += `## Prioritized NIST AI RMF Interventions\n\n`;

    analysisResult.recommendations.forEach((r, idx) => {
      md += `### ${idx + 1}. [NIST ${r.nistFunction} ${r.nistSubcategory}] ${r.controlId}: ${r.nistActionTitle}\n`;
      md += `- **Control Target**: CMMI Level ${r.targetLevel} (${r.domain} / ${r.category})\n`;
      md += `- **Maturity ROI**: ${r.scoreImpact} | **Implementation Effort**: ${r.implementationEffort} (${r.estimatedTimeToValue})\n`;
      md += `- **Strategic Quick Win**: ${r.quickWinStrategy}\n`;
      md += `- **NIST Guidance**: ${r.nistGuidance}\n`;
      md += `- **Action Steps**:\n`;
      r.concreteSteps.forEach(s => { md += `  - [ ] ${s}\n`; });
      md += `- **Suggested Evidence Artifacts**: ${r.suggestedEvidence.join(', ')}\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NIST_AI_RMF_Quick_Wins_Plan_${profile.orgName.replace(/\s+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Exported NIST AI RMF Action Plan as Markdown.');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="bg-[var(--card)] border border-[var(--border)] rounded-xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden font-sans text-[var(--foreground)]"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[var(--border)] bg-[var(--card)] flex items-start justify-between gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/30">
                ⚡ NIST AI RMF 1.0 ACCELERATOR
              </span>
              <span className="text-[10px] font-mono text-[var(--muted-foreground)]">
                AI 100-1 Crosswalk Engine
              </span>
              {analysisResult?.source === 'gemini_api' && (
                <span className="px-2 py-0.2 rounded text-[10px] font-mono bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/20">
                  ✨ Gemini 3.8 Flash Synthesized
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--foreground)] mt-1 tracking-tight">
              AI-Driven NIST AI RMF Quick Wins &amp; Maturity Booster
            </h2>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              Targeted, low-effort interventions derived from the NIST AI Risk Management Framework to resolve gaps and unblock CMMI stage gates immediately.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportPlan}
              disabled={!analysisResult}
              className="px-3 py-1.5 rounded bg-[var(--background)] hover:bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] text-xs font-semibold transition flex items-center gap-1.5 shadow-sm"
              title="Export Markdown Action Plan"
            >
              <span>📥</span>
              <span className="hidden sm:inline">Export Plan</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-[var(--background)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition text-lg"
              title="Close Modal"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 no-scrollbar bg-[var(--background)]">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-10 h-10 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
              <p className="font-bold text-sm text-[var(--foreground)]">
                Analyzing Assessment Gaps via NIST AI RMF Engine...
              </p>
              <p className="text-xs text-[var(--muted-foreground)] max-w-md">
                Correlating unfulfilled controls with NIST AI RMF (GOVERN, MAP, MEASURE, MANAGE) to calculate maximum ROI maturity quick wins.
              </p>
            </div>
          ) : analysisResult ? (
            <>
              {/* Executive Summary & ROI Bento Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-lg bg-[var(--card)] border border-[var(--border)] shadow-sm">
                  <div className="text-[10px] font-mono uppercase text-[var(--muted-foreground)] font-bold">
                    Projected Gain
                  </div>
                  <div className="text-2xl font-bold text-[var(--primary)] mt-0.5">
                    +{analysisResult.potentialContinuousScoreGain.toFixed(2)}
                  </div>
                  <div className="text-[10px] text-[var(--muted-foreground)] mt-0.5">
                    Continuous Maturity Boost
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[var(--card)] border border-[var(--border)] shadow-sm">
                  <div className="text-[10px] font-mono uppercase text-[var(--muted-foreground)] font-bold">
                    Stage-Gate Pass
                  </div>
                  <div className="text-2xl font-bold text-emerald-500 mt-0.5">
                    {analysisResult.cmmiStageGateUnblockers} Controls
                  </div>
                  <div className="text-[10px] text-[var(--muted-foreground)] mt-0.5">
                    Unblocks CMMI L{profile.targetCMMILevel}
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[var(--card)] border border-[var(--border)] shadow-sm">
                  <div className="text-[10px] font-mono uppercase text-[var(--muted-foreground)] font-bold">
                    Quick Wins
                  </div>
                  <div className="text-2xl font-bold text-[var(--foreground)] mt-0.5">
                    {analysisResult.quickWinsCount} Available
                  </div>
                  <div className="text-[10px] text-[var(--muted-foreground)] mt-0.5">
                    1-3 Days to Value
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[var(--card)] border border-[var(--border)] shadow-sm">
                  <div className="text-[10px] font-mono uppercase text-[var(--muted-foreground)] font-bold">
                    Gaps Triaged
                  </div>
                  <div className="text-2xl font-bold text-[var(--foreground)] mt-0.5">
                    {analysisResult.totalGapsAnalyzed}
                  </div>
                  <div className="text-[10px] text-[var(--muted-foreground)] mt-0.5">
                    From 60-Control Audit
                  </div>
                </div>
              </div>

              {/* Executive Summary Callout */}
              <div className="p-4 rounded-lg bg-[var(--card)] border-l-4 border-[var(--primary)] border-t border-r border-b border-[var(--border)] shadow-sm">
                <div className="text-xs font-bold text-[var(--foreground)] flex items-center gap-1.5 mb-1">
                  <span>🧠</span>
                  <span>AI-Driven Executive GRC Assessment</span>
                </div>
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                  {analysisResult.executiveSummary}
                </p>
              </div>

              {/* Function Filter Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar border-b border-[var(--border)]">
                <button
                  onClick={() => setSelectedFunction('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
                    selectedFunction === 'ALL'
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
                      : 'bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] border border-[var(--border)]'
                  }`}
                >
                  All ({activeRecommendations.length})
                </button>

                <button
                  onClick={() => setSelectedFunction('LOW_EFFORT')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 flex items-center gap-1 ${
                    selectedFunction === 'LOW_EFFORT'
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
                      : 'bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] border border-[var(--border)]'
                  }`}
                >
                  <span>⚡</span>
                  <span>Low Effort First</span>
                </button>

                <button
                  onClick={() => setSelectedFunction('GOVERN')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
                    selectedFunction === 'GOVERN'
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
                      : 'bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] border border-[var(--border)]'
                  }`}
                >
                  GOVERN (GV)
                </button>

                <button
                  onClick={() => setSelectedFunction('MAP')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
                    selectedFunction === 'MAP'
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
                      : 'bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] border border-[var(--border)]'
                  }`}
                >
                  MAP (MP)
                </button>

                <button
                  onClick={() => setSelectedFunction('MEASURE')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
                    selectedFunction === 'MEASURE'
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
                      : 'bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] border border-[var(--border)]'
                  }`}
                >
                  MEASURE (ME)
                </button>

                <button
                  onClick={() => setSelectedFunction('MANAGE')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
                    selectedFunction === 'MANAGE'
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
                      : 'bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] border border-[var(--border)]'
                  }`}
                >
                  MANAGE (MG)
                </button>
              </div>

              {/* Recommendations Cards Grid */}
              <div className="space-y-4">
                {filteredRecommendations.length === 0 ? (
                  <div className="p-8 text-center bg-[var(--card)] rounded-lg border border-[var(--border)] text-xs text-[var(--muted-foreground)]">
                    No recommendations match this filter criteria.
                  </div>
                ) : (
                  filteredRecommendations.map((rec) => {
                    const isExpanded = expandedCardId === rec.id;
                    return (
                      <div
                        key={rec.id}
                        className={`rounded-xl border transition-all ${
                          rec.isApplied
                            ? 'bg-emerald-500/5 border-emerald-500/30'
                            : 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--primary)]/50 shadow-sm'
                        }`}
                      >
                        {/* Card Header Row */}
                        <div 
                          onClick={() => setExpandedCardId(isExpanded ? null : rec.id)}
                          className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[var(--secondary)]/15 text-[var(--secondary)] border border-[var(--secondary)]/30">
                                NIST {rec.nistFunction} • {rec.nistSubcategory}
                              </span>

                              <span className="font-mono text-xs font-bold text-[var(--primary)]">
                                {rec.controlId}
                              </span>

                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-[var(--muted)] text-[var(--muted-foreground)] font-mono">
                                CMMI L{rec.targetLevel}
                              </span>

                              {rec.unblocksCMMIGate && (
                                <span className="text-[10px] px-2 py-0.2 rounded bg-amber-500/15 text-amber-500 font-bold border border-amber-500/30">
                                  Gate Unblocker
                                </span>
                              )}

                              {rec.isApplied && (
                                <span className="text-[10px] px-2 py-0.2 rounded bg-emerald-500/20 text-emerald-500 font-bold flex items-center gap-1">
                                  <span>✓</span>
                                  <span>Applied</span>
                                </span>
                              )}
                            </div>

                            <h3 className="text-sm sm:text-base font-bold text-[var(--foreground)] tracking-tight">
                              {rec.nistActionTitle}
                            </h3>

                            <p className="text-xs text-[var(--muted-foreground)] mt-0.5 line-clamp-1">
                              {rec.quickWinStrategy}
                            </p>
                          </div>

                          {/* Quick Stats Badges */}
                          <div className="flex items-center gap-2 shrink-0">
                            <div className="text-right hidden sm:block">
                              <div className="text-xs font-bold text-[var(--primary)]">
                                {rec.scoreImpact}
                              </div>
                              <div className="text-[10px] text-[var(--muted-foreground)]">
                                Effort: {rec.implementationEffort} ({rec.estimatedTimeToValue})
                              </div>
                            </div>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApplyQuickWin(rec);
                              }}
                              disabled={rec.isApplied}
                              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shrink-0 shadow-sm ${
                                rec.isApplied
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                                  : 'bg-[var(--primary)] hover:bg-[var(--accent-hover)] text-[var(--primary-foreground)] active:scale-95'
                              }`}
                            >
                              <span>{rec.isApplied ? '✓' : '⚡'}</span>
                              <span>{rec.isApplied ? 'Implemented' : 'Apply Quick Win'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Collapsible Actionable Steps Detail */}
                        {isExpanded && (
                          <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-[var(--border)] text-xs space-y-4 animate-fadeIn">
                            {/* Strategy details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="p-3 rounded-lg bg-[var(--background)] border border-[var(--border)] space-y-1">
                                <span className="font-bold text-[var(--foreground)] flex items-center gap-1">
                                  <span>🎯</span>
                                  <span>Specific Quick Win Strategy:</span>
                                </span>
                                <p className="text-[var(--muted-foreground)] leading-relaxed">
                                  {rec.quickWinStrategy}
                                </p>
                              </div>

                              <div className="p-3 rounded-lg bg-[var(--background)] border border-[var(--border)] space-y-1">
                                <span className="font-bold text-[var(--foreground)] flex items-center gap-1">
                                  <span>📜</span>
                                  <span>NIST AI RMF 1.0 Objective:</span>
                                </span>
                                <p className="text-[var(--muted-foreground)] leading-relaxed">
                                  {rec.nistGuidance}
                                </p>
                              </div>
                            </div>

                            {/* Implementation Steps Checklist */}
                            <div>
                              <div className="font-bold text-[var(--foreground)] mb-2 flex items-center gap-1.5">
                                <span>🛠️</span>
                                <span>Tactical Implementation Steps (1-3 Days):</span>
                              </div>
                              <div className="space-y-1.5">
                                {rec.concreteSteps.map((step, idx) => (
                                  <div key={idx} className="flex items-start gap-2 p-2 rounded bg-[var(--background)] border border-[var(--border)]">
                                    <span className="text-[var(--primary)] font-bold">Step {idx + 1}:</span>
                                    <span className="text-[var(--foreground)]">{step}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Suggested Evidence Artifacts */}
                            <div>
                              <div className="font-bold text-[var(--foreground)] mb-1.5 flex items-center gap-1.5">
                                <span>🔒</span>
                                <span>Cryptographic Evidence Artifacts to Lock:</span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {rec.suggestedEvidence.map((art, idx) => (
                                  <span key={idx} className="px-2 py-1 rounded bg-[var(--muted)] border border-[var(--border)] font-mono text-[11px] text-[var(--primary)]">
                                    {art}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Card Footer Actions */}
                            <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                              <button
                                onClick={() => handleCopyNotes(rec)}
                                className="px-3 py-1.5 rounded bg-[var(--background)] hover:bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] border border-[var(--border)] text-xs font-semibold transition flex items-center gap-1"
                              >
                                <span>📋</span>
                                <span>Copy Audit Finding Notes</span>
                              </button>

                              {!rec.isApplied && (
                                <button
                                  onClick={() => handleApplyQuickWin(rec)}
                                  className="px-4 py-1.5 rounded-lg bg-[var(--primary)] hover:bg-[var(--accent-hover)] text-[var(--primary-foreground)] text-xs font-bold transition flex items-center gap-1.5"
                                >
                                  <span>⚡</span>
                                  <span>Apply and Mark Control Implemented</span>
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-xs text-[var(--muted-foreground)]">
              No assessment gaps currently identified. All controls are compliant!
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-[var(--border)] bg-[var(--card)] flex items-center justify-between shrink-0 text-xs">
          <div className="flex items-center gap-2 text-[var(--muted-foreground)]">
            <span>CSA-AISMM 3.0</span>
            <span>•</span>
            <span>NIST AI RMF 1.0 (AI 100-1)</span>
            <span>•</span>
            <span>CMMI v3.0 Staged Appraisal</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[var(--background)] hover:bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] font-semibold transition text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
