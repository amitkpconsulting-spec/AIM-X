import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  Cell
} from 'recharts';
import {
  StagedMaturityResult,
  OrganizationProfile,
  RemediationGapItem,
  ControlEvaluation,
  AISMMDomain
} from '../types';
import { AISMM_CONTROLS, AISMM_CATEGORIES, AISMM_DOMAINS } from '../data/controlsCatalog';
import { ThemeService, ThemeConfig } from '../services/themeService';
import { ContextTooltip } from './ContextTooltip';

interface HeatmapCoverageChartProps {
  maturityResult: StagedMaturityResult;
  profile: OrganizationProfile;
  gaps: RemediationGapItem[];
  evaluations?: Record<string, ControlEvaluation>;
  onNavigateToAssessment: () => void;
  onNavigateToGaps: () => void;
  onOpenFullscreenAll?: () => void;
}

type HeatmapViewType = 'matrix' | 'recharts_stacked' | 'risk_density';

export const HeatmapCoverageChart: React.FC<HeatmapCoverageChartProps> = ({
  maturityResult,
  profile,
  gaps,
  evaluations = {},
  onNavigateToAssessment,
  onNavigateToGaps,
  onOpenFullscreenAll
}) => {
  const [viewType, setViewType] = useState<HeatmapViewType>('matrix');
  const [selectedDomain, setSelectedDomain] = useState<'All' | AISMMDomain>('All');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedCategoryCode, setSelectedCategoryCode] = useState<string | null>(null);
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(() => ThemeService.getConfig());

  useEffect(() => {
    const unsubscribe = ThemeService.subscribe(newConfig => {
      setThemeConfig(newConfig);
    });
    return unsubscribe;
  }, []);

  // Handle ESC key to exit fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    if (isFullscreen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);

  // Compute detailed category level coverage (Levels 2, 3, 4, 5)
  const categoryHeatmapData = useMemo(() => {
    return AISMM_CATEGORIES.map(cat => {
      // Find matching category score from maturityResult
      const catScoreMeta = maturityResult.categoryScores.find(c => c.code === cat.code);
      const score = catScoreMeta ? catScoreMeta.score : 0;
      const stagedLevel = catScoreMeta ? catScoreMeta.stagedLevel : 1;
      const implCount = catScoreMeta ? catScoreMeta.implementedCount : 0;
      const partialCount = catScoreMeta ? catScoreMeta.partialCount : 0;
      const notImplCount = catScoreMeta ? catScoreMeta.notImplementedCount : 0;
      const totalCount = catScoreMeta ? catScoreMeta.totalControls : cat.totalControls;

      // Controls for this category
      const controlsInCat = AISMM_CONTROLS.filter(c => c.category === cat.code);

      // Compute coverage for each CMMI level (2, 3, 4, 5)
      const levelCoverage: Record<number, { total: number; satisfied: number; rate: number; partial: number }> = {};
      [2, 3, 4, 5].forEach(lvl => {
        const levelControls = controlsInCat.filter(c => c.level === lvl);
        const total = levelControls.length;
        let satisfied = 0;
        let partial = 0;

        levelControls.forEach(ctrl => {
          const evalItem = evaluations[ctrl.id];
          const status = evalItem?.status || 'not_implemented';
          if (status === 'implemented') {
            satisfied += 1;
          } else if (status === 'partially_implemented') {
            partial += 1;
            satisfied += 0.5;
          }
        });

        const rate = total > 0 ? satisfied / total : 0;
        levelCoverage[lvl] = { total, satisfied, rate, partial };
      });

      // Filter gaps in this category
      const catGaps = gaps.filter(g => g.control.category === cat.code);
      const criticalGapsCount = catGaps.filter(g => g.gapSeverity === 'Critical').length;
      const highGapsCount = catGaps.filter(g => g.gapSeverity === 'High').length;

      // Risk score calculation: based on score deficiency and critical gaps
      const coverageRate = totalCount > 0 ? (implCount + partialCount * 0.5) / totalCount : 0;
      let riskLevel: 'Critical' | 'High' | 'Medium' | 'Low' = 'Low';
      if (criticalGapsCount > 0 || coverageRate < 0.3) {
        riskLevel = 'Critical';
      } else if (highGapsCount > 0 || coverageRate < 0.6) {
        riskLevel = 'High';
      } else if (coverageRate < 0.85) {
        riskLevel = 'Medium';
      } else {
        riskLevel = 'Low';
      }

      return {
        code: cat.code,
        name: cat.name,
        domain: cat.domain,
        description: cat.description,
        score,
        stagedLevel,
        implementedCount: implCount,
        partialCount,
        notImplementedCount: notImplCount,
        totalControls: totalCount,
        coveragePercentage: Math.round(coverageRate * 100),
        levelCoverage,
        gapsCount: catGaps.length,
        criticalGapsCount,
        highGapsCount,
        riskLevel
      };
    });
  }, [maturityResult.categoryScores, evaluations, gaps]);

  // Filtered categories based on selected domain
  const filteredCategories = useMemo(() => {
    if (selectedDomain === 'All') return categoryHeatmapData;
    return categoryHeatmapData.filter(c => c.domain === selectedDomain);
  }, [categoryHeatmapData, selectedDomain]);

  // Recharts Stacked Data
  const rechartsData = useMemo(() => {
    return filteredCategories.map(c => ({
      code: c.code,
      name: c.name,
      domain: c.domain,
      implemented: c.implementedCount,
      partial: c.partialCount,
      missing: c.notImplementedCount,
      score: Number(c.score.toFixed(2)),
      coverage: c.coveragePercentage,
      riskLevel: c.riskLevel,
      criticalGaps: c.criticalGapsCount
    }));
  }, [filteredCategories]);

  // Helper color map for risk and coverage heat intensity
  const getHeatmapColor = (rate: number) => {
    if (rate >= 0.85) return 'bg-emerald-600/90 text-emerald-100 border-emerald-500';
    if (rate >= 0.65) return 'bg-emerald-700/60 text-emerald-200 border-emerald-600/60';
    if (rate >= 0.45) return 'bg-amber-600/80 text-amber-100 border-amber-500';
    if (rate >= 0.25) return 'bg-orange-600/80 text-orange-100 border-orange-500';
    return 'bg-rose-700/80 text-rose-100 border-rose-500';
  };

  const getRiskBadgeColor = (risk: 'Critical' | 'High' | 'Medium' | 'Low') => {
    switch (risk) {
      case 'Critical':
        return 'bg-rose-950/90 text-rose-300 border-rose-700 shadow-[0_0_8px_rgba(225,29,72,0.4)]';
      case 'High':
        return 'bg-orange-950/90 text-orange-300 border-orange-700';
      case 'Medium':
        return 'bg-amber-950/90 text-amber-300 border-amber-700';
      case 'Low':
        return 'bg-emerald-950/90 text-emerald-300 border-emerald-700';
    }
  };

  const selectedCategoryDetails = useMemo(() => {
    if (!selectedCategoryCode) return null;
    return categoryHeatmapData.find(c => c.code === selectedCategoryCode) || null;
  }, [categoryHeatmapData, selectedCategoryCode]);

  // Custom Tooltip for Recharts Heatmap Stack
  const CustomRechartsTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[var(--surface)] border border-[var(--ink-faint)] p-3.5 rounded-[var(--radius)] shadow-2xl font-mono text-xs z-50 space-y-2 min-w-[260px] backdrop-blur-md animate-fadeIn">
          <div className="flex items-center justify-between border-b border-[var(--ink-faint)] pb-1.5">
            <span className="font-bold text-[var(--ink)] flex items-center gap-1.5">
              <span>🏷️</span>
              <span>{data.code} - {data.name}</span>
            </span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getRiskBadgeColor(data.riskLevel)}`}>
              {data.riskLevel} Risk
            </span>
          </div>

          <div className="space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Domain:</span>
              <span className="font-semibold text-[var(--ink)]">{data.domain}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Continuous Score:</span>
              <span className="font-bold text-[var(--accent)]">{data.score} / 5.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Implementation Coverage:</span>
              <span className="font-bold text-emerald-400">{data.coverage}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Fully Implemented:</span>
              <span className="font-semibold text-emerald-400">{data.implemented} controls</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Partially Implemented:</span>
              <span className="font-semibold text-amber-400">{data.partial} controls</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Missing / High-Risk Gaps:</span>
              <span className="font-semibold text-rose-400">{data.missing} controls</span>
            </div>
          </div>

          <div className="pt-1.5 border-t border-[var(--ink-faint)] text-[10px] text-[var(--ink-muted)]">
            Click bar to highlight category details.
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[var(--bg)]/95 backdrop-blur-2xl p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-5 animate-fadeIn'
          : 'pane p-5 space-y-5 shadow-md'
      }
      id="heatmap-coverage-container"
    >
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-[var(--ink-faint)]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="section-label">
              06 // CMMI CATEGORY IMPLEMENTATION & RISK HEATMAP
            </span>
            <span className="badge-console">
              <span className="status-dot-console" />
              12 CMMI Categories
            </span>
            <span className="badge-console border-emerald-500/40 text-emerald-300">
              Coverage Density Matrix
            </span>
            {isFullscreen && (
              <span className="badge-console border-amber-500/40 text-amber-300">
                Full Page View
              </span>
            )}
          </div>
          <h3 className="text-xl font-syne font-extrabold text-[var(--ink)] mt-1 tracking-tight flex items-center gap-3">
            <span>Control Implementation Heatmap & Risk Distribution</span>
          </h3>
          <p className="text-xs font-mono text-[var(--ink-muted)] mt-0.5">
            Cross-category maturity coverage across CMMI Levels 2–5. Pinpoints deficit concentrations and vulnerable attack surfaces in real time.
          </p>
        </div>

        {/* View Mode & Fullscreen Controls */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {/* View Mode Tabs */}
          <div className="flex items-center bg-[var(--bg)] p-1 rounded-[var(--radius)] border border-[var(--ink-faint)]">
            <button
              onClick={() => setViewType('matrix')}
              className={`px-2.5 py-1 rounded-[var(--radius)] font-bold transition text-[11px] flex items-center gap-1 ${
                viewType === 'matrix'
                  ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
              id="heatmap-view-matrix-btn"
            >
              <span>▦</span>
              <span>Level Matrix</span>
            </button>
            <button
              onClick={() => setViewType('recharts_stacked')}
              className={`px-2.5 py-1 rounded-[var(--radius)] font-bold transition text-[11px] flex items-center gap-1 ${
                viewType === 'recharts_stacked'
                  ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
              id="heatmap-view-recharts-btn"
            >
              <span>📊</span>
              <span>Recharts Stack</span>
            </button>
            <button
              onClick={() => setViewType('risk_density')}
              className={`px-2.5 py-1 rounded-[var(--radius)] font-bold transition text-[11px] flex items-center gap-1 ${
                viewType === 'risk_density'
                  ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
              id="heatmap-view-density-btn"
            >
              <span>🔥</span>
              <span>Risk Density</span>
            </button>
          </div>

          {/* Fullscreen Toggle & Print */}
          {isFullscreen && (
            <button
              onClick={() => window.print()}
              className="action-outline-btn text-[11px] py-1 px-2.5 flex items-center gap-1"
              id="heatmap-print-btn"
            >
              <span>🖨️</span>
              <span>Print</span>
            </button>
          )}

          <button
            onClick={() => {
              if (onOpenFullscreenAll && !isFullscreen) {
                onOpenFullscreenAll();
              } else {
                setIsFullscreen(!isFullscreen);
              }
            }}
            className="action-outline-btn text-[11px] py-1 px-2.5 flex items-center gap-1 cursor-pointer"
            id="heatmap-fullscreen-toggle-btn"
          >
            <span>{isFullscreen ? '✕' : '⛶'}</span>
            <span>{isFullscreen ? 'Exit' : 'Full Screen'}</span>
          </button>
        </div>
      </div>

      {/* Domain Filters & Heatmap Legend */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-xs bg-[var(--bg)] p-3 rounded-[var(--radius)] border border-[var(--ink-faint)]">
        {/* Domain Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[var(--ink-muted)] font-semibold uppercase text-[11px] mr-1">Domain:</span>
          {(['All', 'Foundational', 'Structural', 'Procedural'] as const).map(dom => (
            <button
              key={`filter-${dom}`}
              onClick={() => setSelectedDomain(dom)}
              className={`px-2.5 py-1 rounded-[var(--radius)] text-[11px] font-semibold transition ${
                selectedDomain === dom
                  ? 'bg-[var(--accent)] text-[var(--bg)] font-bold shadow-[0_0_6px_var(--accent)]'
                  : 'bg-[var(--surface-card)] text-[var(--ink-muted)] border border-[var(--ink-faint)] hover:text-[var(--ink)]'
              }`}
            >
              {dom === 'All' ? 'All (12)' : dom}
            </button>
          ))}
        </div>

        {/* Heatmap Legend */}
        <div className="flex items-center gap-2 text-[10px] text-[var(--ink-muted)] flex-wrap">
          <span className="font-semibold uppercase">Coverage Intensity:</span>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-rose-700/80 border border-rose-500 inline-block" />
            <span>&lt;25% (Critical)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-orange-600/80 border border-orange-500 inline-block" />
            <span>25–44%</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-amber-600/80 border border-amber-500 inline-block" />
            <span>45–64%</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-emerald-700/60 border border-emerald-600/60 inline-block" />
            <span>65–84%</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-emerald-600/90 border border-emerald-500 inline-block" />
            <span>≥85% (Target Met)</span>
          </div>
        </div>
      </div>

      {/* VIEW 1: 2D Level Matrix Heatmap */}
      {viewType === 'matrix' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="border border-[var(--ink-faint)] rounded-[var(--radius)] overflow-x-auto bg-[var(--surface-card)]">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="bg-[var(--bg)] border-b border-[var(--ink-faint)] text-[var(--ink-muted)]">
                  <th className="p-3 font-bold w-14">Code</th>
                  <th className="p-3 font-bold min-w-[180px]">Security Category</th>
                  <th className="p-3 font-bold text-center">Level 2 (Managed)</th>
                  <th className="p-3 font-bold text-center">Level 3 (Defined)</th>
                  <th className="p-3 font-bold text-center">Level 4 (Quant.)</th>
                  <th className="p-3 font-bold text-center">Level 5 (Optimizing)</th>
                  <th className="p-3 font-bold text-center">Overall Score</th>
                  <th className="p-3 font-bold text-center">Risk Posture</th>
                  <th className="p-3 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ink-faint)]">
                {filteredCategories.map(cat => {
                  const isSelected = selectedCategoryCode === cat.code;
                  return (
                    <tr
                      key={`heatmap-row-${cat.code}`}
                      onClick={() => setSelectedCategoryCode(isSelected ? null : cat.code)}
                      className={`hover:bg-[var(--bg)]/50 transition cursor-pointer ${
                        isSelected ? 'bg-[var(--accent)]/10 ring-1 ring-[var(--accent)]' : ''
                      }`}
                    >
                      {/* Code */}
                      <td className="p-3 font-bold text-[var(--accent)] font-syne">
                        {cat.code}
                      </td>

                      {/* Name & Domain */}
                      <td className="p-3">
                        <div className="font-bold text-[var(--ink)]">{cat.name}</div>
                        <div className="text-[10px] text-[var(--ink-muted)] flex items-center gap-1.5">
                          <span className="capitalize">{cat.domain}</span>
                          <span>•</span>
                          <span>{cat.totalControls} Controls</span>
                          {cat.criticalGapsCount > 0 && (
                            <span className="text-rose-400 font-bold">({cat.criticalGapsCount} Crit Gaps)</span>
                          )}
                        </div>
                      </td>

                      {/* Level 2 to 5 Cells */}
                      {[2, 3, 4, 5].map(lvl => {
                        const cov = cat.levelCoverage[lvl];
                        const ratePct = Math.round(cov.rate * 100);
                        const isCompliant = ratePct >= 85;
                        const levelTitle =
                          lvl === 2
                            ? 'Level 2: Managed'
                            : lvl === 3
                            ? 'Level 3: Defined'
                            : lvl === 4
                            ? 'Level 4: Quantitatively Managed'
                            : 'Level 5: Optimizing';

                        return (
                          <td key={`cov-cell-${cat.code}-${lvl}`} className="p-2 text-center">
                            <ContextTooltip
                              title={`${cat.code} — ${levelTitle}`}
                              content={`Implementation depth for ${cat.name} at CMMI Level ${lvl}. ${cov.satisfied.toFixed(1)} of ${cov.total} controls verified.`}
                              formula={`Coverage = ${cov.satisfied.toFixed(1)} / ${cov.total} (${ratePct}%)`}
                              rule={isCompliant ? 'Compliant with Level Gate (≥85%)' : 'Deficit below 85% threshold'}
                              badge={isCompliant ? 'COMPLIANT' : ratePct < 25 ? 'CRITICAL RISK' : 'IN PROGRESS'}
                              badgeColor={isCompliant ? 'emerald' : ratePct < 25 ? 'rose' : 'amber'}
                              position="top"
                              className="inline-block w-full"
                            >
                              <div
                                className={`p-2 rounded-[var(--radius)] border text-center transition-all duration-200 font-bold cursor-help ${getHeatmapColor(
                                  cov.rate
                                )}`}
                              >
                                <div className="text-xs">{ratePct}%</div>
                                <div className="text-[9px] opacity-80 font-normal">
                                  {cov.satisfied.toFixed(0)}/{cov.total}
                                </div>
                              </div>
                            </ContextTooltip>
                          </td>
                        );
                      })}

                      {/* Overall Score */}
                      <td className="p-3 text-center">
                        <ContextTooltip
                          title={`${cat.name} Score`}
                          content={`Continuous capability index across all level controls in ${cat.name}.`}
                          formula={`Category Score = ${cat.score.toFixed(2)} / 5.0`}
                          badge="CATEGORY SCORE"
                          position="top"
                        >
                          <div className="cursor-help">
                            <div className="font-bold text-[var(--ink)] text-sm">
                              {cat.score.toFixed(2)}
                            </div>
                            <div className="text-[10px] text-[var(--ink-muted)]">
                              Level {cat.stagedLevel}.0
                            </div>
                          </div>
                        </ContextTooltip>
                      </td>

                      {/* Risk Posture Badge */}
                      <td className="p-3 text-center">
                        <ContextTooltip
                          title={`${cat.riskLevel} Risk Posture`}
                          content={`Risk calculated based on unfulfilled controls and critical remediation blockers in ${cat.name}.`}
                          rule={
                            cat.riskLevel === 'Critical'
                              ? 'Immediate mitigation required before production deployment.'
                              : cat.riskLevel === 'High'
                              ? 'High exposure requiring remediation within 30-60 days.'
                              : cat.riskLevel === 'Medium'
                              ? 'Moderate risk, schedule in next sprint.'
                              : 'Control posture is compliant with established thresholds.'
                          }
                          badge={cat.riskLevel.toUpperCase()}
                          badgeColor={
                            cat.riskLevel === 'Critical'
                              ? 'rose'
                              : cat.riskLevel === 'High'
                              ? 'amber'
                              : cat.riskLevel === 'Medium'
                              ? 'amber'
                              : 'emerald'
                          }
                          position="top"
                        >
                          <span
                            className={`px-2.5 py-1 rounded text-[10px] font-bold border inline-block whitespace-nowrap cursor-help ${getRiskBadgeColor(
                              cat.riskLevel
                            )}`}
                          >
                            {cat.riskLevel} Risk
                          </span>
                        </ContextTooltip>
                      </td>

                      {/* Action */}
                      <td className="p-3 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onNavigateToAssessment();
                          }}
                          className="action-outline-btn text-[10px] py-1 px-2 whitespace-nowrap"
                          title="Open in Assessment Questionnaire"
                        >
                          Evaluate →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Drilldown Drawer when a Category is selected */}
          {selectedCategoryDetails && (
            <div className="pane p-4 border border-[var(--accent)]/50 bg-[var(--bg)] animate-slideDown font-mono text-xs space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--ink-faint)] pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[var(--accent)] text-sm">
                    [{selectedCategoryDetails.code}] {selectedCategoryDetails.name}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getRiskBadgeColor(selectedCategoryDetails.riskLevel)}`}>
                    {selectedCategoryDetails.riskLevel} Risk Classification
                  </span>
                </div>
                <button
                  onClick={() => setSelectedCategoryCode(null)}
                  className="text-[var(--ink-muted)] hover:text-[var(--ink)] text-sm p-1"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs text-[var(--ink-muted)]">
                {selectedCategoryDetails.description}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
                <div className="p-2.5 rounded border border-[var(--ink-faint)] bg-[var(--surface-card)]">
                  <span className="text-[var(--ink-muted)] block text-[10px]">Continuous Score:</span>
                  <strong className="text-[var(--accent)] text-sm font-bold">{selectedCategoryDetails.score.toFixed(2)} / 5.0</strong>
                </div>
                <div className="p-2.5 rounded border border-[var(--ink-faint)] bg-[var(--surface-card)]">
                  <span className="text-[var(--ink-muted)] block text-[10px]">Implementation Rate:</span>
                  <strong className="text-emerald-400 text-sm font-bold">{selectedCategoryDetails.coveragePercentage}%</strong>
                </div>
                <div className="p-2.5 rounded border border-[var(--ink-faint)] bg-[var(--surface-card)]">
                  <span className="text-[var(--ink-muted)] block text-[10px]">Active Gap Actions:</span>
                  <strong className="text-rose-400 text-sm font-bold">{selectedCategoryDetails.gapsCount} Remediation Items</strong>
                </div>
                <div className="p-2.5 rounded border border-[var(--ink-faint)] bg-[var(--surface-card)]">
                  <span className="text-[var(--ink-muted)] block text-[10px]">Staged Maturity Rating:</span>
                  <strong className="text-amber-400 text-sm font-bold">CMMI Level {selectedCategoryDetails.stagedLevel}</strong>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  onClick={onNavigateToGaps}
                  className="action-outline-btn text-xs py-1.5 px-3"
                >
                  View Remediation Actions →
                </button>
                <button
                  onClick={onNavigateToAssessment}
                  className="bg-[var(--accent)] text-[var(--bg)] font-bold text-xs py-1.5 px-3 rounded-[var(--radius)] hover:opacity-90 transition"
                >
                  Audit Category Controls →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: Recharts Stacked Coverage & Risk Breakdown */}
      {viewType === 'recharts_stacked' && (
        <div className="space-y-4 animate-fadeIn font-mono">
          <div className="h-[380px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={rechartsData}
                margin={{ top: 20, right: 20, left: -10, bottom: 25 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--ink-faint)"
                  opacity={0.4}
                  vertical={false}
                />
                <XAxis
                  dataKey="code"
                  stroke="var(--ink-muted)"
                  tick={{ fill: 'var(--ink-muted)', fontSize: 11, fontFamily: 'monospace' }}
                  tickLine={{ stroke: 'var(--ink-faint)' }}
                />
                <YAxis
                  stroke="var(--ink-muted)"
                  tick={{ fill: 'var(--ink-muted)', fontSize: 11, fontFamily: 'monospace' }}
                  tickLine={{ stroke: 'var(--ink-faint)' }}
                  label={{
                    value: 'Number of Controls',
                    angle: -90,
                    position: 'insideLeft',
                    fill: 'var(--ink-muted)',
                    fontSize: 10,
                    style: { textAnchor: 'middle' }
                  }}
                />
                <Tooltip content={<CustomRechartsTooltip />} />
                <Legend
                  wrapperStyle={{ paddingTop: 15, fontSize: 11, fontFamily: 'monospace' }}
                />
                <ReferenceLine
                  y={8.5}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  label={{
                    value: 'Target Benchmark (85%)',
                    fill: '#10b981',
                    fontSize: 10,
                    position: 'top'
                  }}
                />
                <Bar
                  dataKey="implemented"
                  name="Fully Implemented"
                  stackId="a"
                  fill="#10b981"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="partial"
                  name="Partially Implemented"
                  stackId="a"
                  fill="#f59e0b"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="missing"
                  name="Missing / Residual Risk"
                  stackId="a"
                  fill="#f43f5e"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3 border border-[var(--ink-faint)] rounded-[var(--radius)] bg-[var(--bg)] text-xs text-[var(--ink-muted)] flex items-center justify-between">
            <span>
              💡 <strong>High-Risk Alert:</strong> Red sections indicate missing control implementations subject to CMMI stage-gate failure.
            </span>
            <button
              onClick={onNavigateToGaps}
              className="action-outline-btn text-[10px] py-1 px-2.5 whitespace-nowrap"
            >
              Remediate Deficits →
            </button>
          </div>
        </div>
      )}

      {/* VIEW 3: Risk Density Ranking Cards */}
      {viewType === 'risk_density' && (
        <div className="space-y-4 animate-fadeIn font-mono">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredCategories
              .sort((a, b) => {
                // Sort by risk priority (Critical first, then High, Medium, Low)
                const riskOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 };
                return riskOrder[a.riskLevel] - riskOrder[b.riskLevel] || a.score - b.score;
              })
              .map(cat => (
                <div
                  key={`density-card-${cat.code}`}
                  className="p-3.5 rounded-[var(--radius)] border border-[var(--ink-faint)] bg-[var(--surface-card)] hover:border-[var(--accent)] transition-all duration-200 flex flex-col justify-between space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[var(--accent)] font-syne">{cat.code}</span>
                        <span className="text-[10px] text-[var(--ink-muted)]">({cat.domain})</span>
                      </div>
                      <h4 className="font-bold text-xs text-[var(--ink)] mt-0.5">{cat.name}</h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getRiskBadgeColor(cat.riskLevel)}`}>
                      {cat.riskLevel}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-[var(--ink-muted)]">Coverage</span>
                      <span className="font-bold text-[var(--ink)]">{cat.coveragePercentage}%</span>
                    </div>
                    <div className="w-full bg-[var(--bg)] h-2 rounded-full overflow-hidden border border-[var(--ink-faint)]">
                      <div
                        className="h-full transition-all duration-500"
                        style={{
                          width: `${cat.coveragePercentage}%`,
                          backgroundColor:
                            cat.coveragePercentage >= 85
                              ? '#10b981'
                              : cat.coveragePercentage >= 50
                              ? '#f59e0b'
                              : '#f43f5e'
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[var(--ink-faint)]">
                    <span className="text-[var(--ink-muted)]">Score: <strong className="text-[var(--ink)]">{cat.score.toFixed(2)}</strong>/5.0</span>
                    <span className="text-rose-400 font-semibold">{cat.criticalGapsCount + cat.highGapsCount} Pri-1/2 Gaps</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
