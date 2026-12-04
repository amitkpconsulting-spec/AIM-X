import React, { useState } from 'react';
import { RemediationGapItem, AISMMDomain } from '../types';

interface GapAnalysisViewProps {
  gaps: RemediationGapItem[];
  targetLevel: number;
  onNavigateToAssessment: () => void;
  onOpenNistQuickWins?: () => void;
}

export const GapAnalysisView: React.FC<GapAnalysisViewProps> = ({
  gaps,
  targetLevel,
  onNavigateToAssessment,
  onOpenNistQuickWins
}) => {
  const [selectedSeverity, setSelectedSeverity] = useState<string>('All');
  const [selectedDomain, setSelectedDomain] = useState<AISMMDomain | 'All'>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredGaps = gaps.filter(gap => {
    if (selectedSeverity !== 'All' && gap.gapSeverity !== selectedSeverity) return false;
    if (selectedDomain !== 'All' && gap.domain !== selectedDomain) return false;
    if (searchTerm.trim() !== '') {
      const q = searchTerm.toLowerCase();
      return (
        gap.control.id.toLowerCase().includes(q) ||
        gap.control.name.toLowerCase().includes(q) ||
        gap.category.toLowerCase().includes(q) ||
        gap.smartRemediation.specific.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const criticalCount = gaps.filter(g => g.gapSeverity === 'Critical').length;
  const highCount = gaps.filter(g => g.gapSeverity === 'High').length;
  const mediumCount = gaps.filter(g => g.gapSeverity === 'Medium').length;
  const lowCount = gaps.filter(g => g.gapSeverity === 'Low').length;

  // Export Roadmap as Markdown
  const handleExportRoadmap = () => {
    let md = `# CSA-AISMM x CMMI v3.0 SMART Remediation Roadmap\n`;
    md += `Target Maturity Objective: CMMI Level ${targetLevel}\n`;
    md += `Generated: ${new Date().toISOString()}\n\n`;
    md += `## Gap Summary\n- Critical Gaps: ${criticalCount}\n- High Gaps: ${highCount}\n- Medium Gaps: ${mediumCount}\n- Low Gaps: ${lowCount}\n\n`;
    md += `## Remediation Action Items\n\n`;

    gaps.forEach((g, idx) => {
      md += `### ${idx + 1}. [${g.gapSeverity.toUpperCase()}] ${g.control.id} - ${g.control.name} (Level ${g.control.level})\n`;
      md += `- **Domain / Category**: ${g.domain} / ${g.category}\n`;
      md += `- **Current Status**: ${g.currentStatus}\n`;
      md += `- **Specific Objective**: ${g.smartRemediation.specific}\n`;
      md += `- **Measurable KPI**: ${g.smartRemediation.measurable}\n`;
      md += `- **Achievable Path**: ${g.smartRemediation.achievable}\n`;
      md += `- **Strategic Relevance**: ${g.smartRemediation.relevant}\n`;
      md += `- **Time-Bound SLA**: ${g.smartRemediation.timeBound}\n`;
      md += `- **Suggested Evidence Artifacts**: ${g.smartRemediation.suggestedArtifacts.join(', ')}\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AISMM_SMART_Remediation_Roadmap_Target_L${targetLevel}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6" id="gap-analysis-view">
      {/* Header Banner */}
      <div className="pane p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 font-mono">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded-[var(--radius)] bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/30">
              Target CMMI Level {targetLevel} Gap Analysis
            </span>
            <span className="text-xs text-[var(--ink-muted)]">
              {gaps.length} Total Remediation Action Items
            </span>
          </div>
          <h2 className="text-lg font-bold text-[var(--ink)] font-syne mt-1">
            SMART Remediation & Stage-Gate Action Roadmap
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5 font-sans">
            Specific, Measurable, Achievable, Relevant, and Time-bound controls required to satisfy strict CMMI Level {targetLevel} gating.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportRoadmap}
            className="action-outline-btn text-xs flex items-center gap-1.5 cursor-pointer"
            id="export-roadmap-btn"
          >
            <span>📥</span>
            <span>Download Roadmap (.MD)</span>
          </button>

          <button
            onClick={onNavigateToAssessment}
            className="action-btn text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <span>📝</span>
            <span>Update Evaluations</span>
          </button>
        </div>
      </div>

      {/* AI-Driven NIST AI RMF Quick Wins Recommendation Module Banner */}
      {onOpenNistQuickWins && gaps.length > 0 && (
        <div className="p-5 rounded-xl bg-gradient-to-r from-[var(--card)] to-[var(--background)] border-2 border-[var(--primary)]/40 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[var(--primary)] text-[var(--primary-foreground)]">
                ⚡ NIST AI RMF QUICK WINS
              </span>
              <span className="text-xs font-bold text-[var(--primary)]">
                AI Recommendation Module Active
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-[var(--foreground)]">
              Improve maturity scores immediately with NIST AI RMF 'Quick Wins'
            </h3>
            <p className="text-xs text-[var(--muted-foreground)] max-w-2xl">
              AI analysis identified targeted, low-effort interventions across GOVERN, MAP, MEASURE, and MANAGE functions to unblock CMMI Level {targetLevel} stage gates and fast-track compliance.
            </p>
          </div>

          <button
            onClick={onOpenNistQuickWins}
            className="px-4 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--accent-hover)] text-[var(--primary-foreground)] text-xs font-bold transition flex items-center gap-2 shadow-sm shrink-0 active:scale-95"
          >
            <span>⚡</span>
            <span>Launch Quick Wins</span>
          </button>
        </div>
      )}

      {/* Severity Triage Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
        <div
          onClick={() => setSelectedSeverity(selectedSeverity === 'Critical' ? 'All' : 'Critical')}
          className={`p-3.5 rounded-[var(--radius)] border transition cursor-pointer ${
            selectedSeverity === 'Critical'
              ? 'bg-rose-500/20 border-rose-500 ring-2 ring-rose-500/30'
              : 'bg-[var(--surface)] border-[var(--ink-faint)] hover:border-rose-500/50'
          }`}
        >
          <div className="text-xs font-bold text-rose-400 flex items-center justify-between">
            <span>Critical Gaps (L2)</span>
            <span className="text-sm">🔴</span>
          </div>
          <div className="text-2xl font-black text-rose-400 font-syne mt-1">{criticalCount}</div>
          <div className="text-[10px] text-[var(--ink-muted)] mt-0.5">Must satisfy before Level 2 passes</div>
        </div>

        <div
          onClick={() => setSelectedSeverity(selectedSeverity === 'High' ? 'All' : 'High')}
          className={`p-3.5 rounded-[var(--radius)] border transition cursor-pointer ${
            selectedSeverity === 'High'
              ? 'bg-amber-500/20 border-amber-500 ring-2 ring-amber-500/30'
              : 'bg-[var(--surface)] border-[var(--ink-faint)] hover:border-amber-500/50'
          }`}
        >
          <div className="text-xs font-bold text-amber-400 flex items-center justify-between">
            <span>High Gaps (L3)</span>
            <span className="text-sm">🟠</span>
          </div>
          <div className="text-2xl font-black text-amber-400 font-syne mt-1">{highCount}</div>
          <div className="text-[10px] text-[var(--ink-muted)] mt-0.5">Enterprise standard gates</div>
        </div>

        <div
          onClick={() => setSelectedSeverity(selectedSeverity === 'Medium' ? 'All' : 'Medium')}
          className={`p-3.5 rounded-[var(--radius)] border transition cursor-pointer ${
            selectedSeverity === 'Medium'
              ? 'bg-yellow-500/20 border-yellow-500 ring-2 ring-yellow-500/30'
              : 'bg-[var(--surface)] border-[var(--ink-faint)] hover:border-yellow-500/50'
          }`}
        >
          <div className="text-xs font-bold text-yellow-400 flex items-center justify-between">
            <span>Medium Gaps (L4)</span>
            <span className="text-sm">🟡</span>
          </div>
          <div className="text-2xl font-black text-yellow-400 font-syne mt-1">{mediumCount}</div>
          <div className="text-[10px] text-[var(--ink-muted)] mt-0.5">Quantitative runtime controls</div>
        </div>

        <div
          onClick={() => setSelectedSeverity(selectedSeverity === 'Low' ? 'All' : 'Low')}
          className={`p-3.5 rounded-[var(--radius)] border transition cursor-pointer ${
            selectedSeverity === 'Low'
              ? 'bg-sky-500/20 border-sky-500 ring-2 ring-sky-500/30'
              : 'bg-[var(--surface)] border-[var(--ink-faint)] hover:border-sky-500/50'
          }`}
        >
          <div className="text-xs font-bold text-sky-400 flex items-center justify-between">
            <span>Low Gaps (L5)</span>
            <span className="text-sm">🔵</span>
          </div>
          <div className="text-2xl font-black text-sky-400 font-syne mt-1">{lowCount}</div>
          <div className="text-[10px] text-[var(--ink-muted)] mt-0.5">Continuous optimization</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="pane p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[var(--ink-muted)] font-semibold">Filter:</span>
          <button
            onClick={() => { setSelectedSeverity('All'); setSelectedDomain('All'); setSearchTerm(''); }}
            className={`px-2.5 py-1 rounded-[var(--radius)] border transition cursor-pointer ${
              selectedSeverity === 'All' && selectedDomain === 'All' && searchTerm === ''
                ? 'bg-[var(--accent)] text-[var(--bg)] font-bold'
                : 'bg-[var(--surface-card)] text-[var(--ink-muted)] border-[var(--ink-faint)] hover:text-[var(--ink)]'
            }`}
          >
            Show All ({gaps.length})
          </button>
          {['Foundational', 'Structural', 'Procedural'].map(d => (
            <button
              key={`gap-dom-${d}`}
              onClick={() => setSelectedDomain(selectedDomain === d ? 'All' : d as AISMMDomain)}
              className={`px-2.5 py-1 rounded-[var(--radius)] border transition cursor-pointer ${
                selectedDomain === d
                  ? 'bg-[var(--accent)] text-[var(--bg)] font-bold'
                  : 'bg-[var(--surface-card)] text-[var(--ink-muted)] border-[var(--ink-faint)] hover:text-[var(--ink)]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search remediation items..."
            className="w-full bg-[var(--bg)] border border-[var(--ink-faint)] rounded-[var(--radius)] px-3 py-1.5 pl-8 text-[var(--ink)] placeholder-[var(--ink-muted)] text-xs focus:outline-none focus:border-[var(--accent)]"
          />
          <span className="absolute left-2.5 top-2 text-[var(--ink-muted)]">🔍</span>
        </div>
      </div>

      {/* SMART Remediation Item Cards */}
      <div className="space-y-4">
        {filteredGaps.length === 0 ? (
          <div className="pane text-center py-12 text-[var(--ink-muted)] font-mono">
            <span className="text-2xl block mb-2">🎉</span>
            <p className="text-sm font-semibold text-[var(--ink)] font-syne">No matching maturity gaps found!</p>
            <p className="text-xs text-[var(--ink-muted)] mt-1 font-sans">All in-scope controls meet or exceed current target objectives.</p>
          </div>
        ) : (
          filteredGaps.map((gap) => {
            const severityBadge =
              gap.gapSeverity === 'Critical' ? 'bg-rose-500/15 text-rose-400 border-rose-500/30' :
              gap.gapSeverity === 'High' ? 'bg-amber-500/15 text-amber-400 border-amber-500/30' :
              gap.gapSeverity === 'Medium' ? 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30' :
              'bg-sky-500/15 text-sky-400 border-sky-500/30';

            return (
              <div
                key={`gap-item-${gap.control.id}`}
                className="pane p-5 shadow-sm space-y-3 font-mono"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[var(--ink-faint)]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-[var(--radius)] border uppercase ${severityBadge}`}>
                      {gap.gapSeverity} Gap
                    </span>
                    <span className="text-xs font-bold text-[var(--ink)] bg-[var(--surface-card)] px-2 py-0.5 rounded-[var(--radius)] border border-[var(--ink-faint)]">
                      {gap.control.id}
                    </span>
                    <span className="text-xs font-semibold text-[var(--accent)]">
                      Level {gap.control.level}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)]">
                      ({gap.domain} • {gap.category})
                    </span>
                  </div>

                  <div className="text-xs text-[var(--ink-muted)] flex items-center gap-1.5">
                    <span>Status:</span>
                    <span className={`font-semibold ${gap.currentStatus === 'partially_implemented' ? 'text-amber-400' : 'text-rose-400'}`}>
                      {gap.currentStatus === 'partially_implemented' ? 'Partially Implemented' : 'Not Implemented'}
                    </span>
                  </div>
                </div>

                {/* Control Name & Description */}
                <div>
                  <h3 className="text-sm font-bold text-[var(--ink)] font-syne">
                    {gap.control.name}
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed font-sans">
                    {gap.control.description}
                  </p>
                </div>

                {/* SMART Execution Grid */}
                <div className="bg-[var(--surface-card)] rounded-[var(--radius)] p-4 border border-[var(--ink-faint)] space-y-2.5 text-xs">
                  <div className="font-bold text-[var(--accent)] text-xs flex items-center gap-1.5 uppercase">
                    <span>🎯</span>
                    <span>SMART Remediation Plan:</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11.5px]">
                    <div className="p-2.5 bg-[var(--surface)] rounded-[var(--radius)] border border-[var(--ink-faint)]">
                      <span className="font-semibold text-[var(--accent)] block mb-0.5">1. Specific Action:</span>
                      <p className="text-[var(--ink)] font-sans">{gap.smartRemediation.specific}</p>
                    </div>

                    <div className="p-2.5 bg-[var(--surface)] rounded-[var(--radius)] border border-[var(--ink-faint)]">
                      <span className="font-semibold text-[var(--accent)] block mb-0.5">2. Measurable KPI:</span>
                      <p className="text-[var(--ink)] font-sans">{gap.smartRemediation.measurable}</p>
                    </div>

                    <div className="p-2.5 bg-[var(--surface)] rounded-[var(--radius)] border border-[var(--ink-faint)]">
                      <span className="font-semibold text-[var(--accent)] block mb-0.5">3. Achievable Strategy:</span>
                      <p className="text-[var(--ink)] font-sans">{gap.smartRemediation.achievable}</p>
                    </div>

                    <div className="p-2.5 bg-[var(--surface)] rounded-[var(--radius)] border border-[var(--ink-faint)]">
                      <span className="font-semibold text-[var(--accent)] block mb-0.5">4. Strategic Relevance:</span>
                      <p className="text-[var(--ink)] font-sans">{gap.smartRemediation.relevant}</p>
                    </div>
                  </div>

                  {/* Time-bound and Artifacts footer */}
                  <div className="pt-2 border-t border-[var(--ink-faint)] flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-amber-400">Target Timeline:</span>
                      <span className="text-[var(--ink)]">{gap.smartRemediation.timeBound}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      <span className="font-semibold text-[var(--ink-muted)]">Required Artifacts:</span>
                      {gap.smartRemediation.suggestedArtifacts.map((art, aIdx) => (
                        <span key={`gap-art-${aIdx}`} className="px-1.5 py-0.5 bg-[var(--bg)] text-[var(--ink-muted)] rounded text-[10px] border border-[var(--ink-faint)]">
                          {art}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
