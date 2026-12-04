import React, { useState, useEffect } from 'react';
import {
  StagedMaturityResult,
  OrganizationProfile,
  RemediationGapItem,
  ControlEvaluation
} from '../types';
import { RadarSpiderChart } from './RadarSpiderChart';
import { RiskMatrixChart } from './RiskMatrixChart';
import { RoadmapTimelineChart } from './RoadmapTimelineChart';
import { HeatmapCoverageChart } from './HeatmapCoverageChart';
import { ContextTooltip } from './ContextTooltip';

interface AllAnalyticsFullscreenModalProps {
  isOpen: boolean;
  onClose: () => void;
  maturityResult: StagedMaturityResult;
  profile: OrganizationProfile;
  gaps: RemediationGapItem[];
  evaluations?: Record<string, ControlEvaluation>;
  initialFocus?: 'all' | 'radar' | 'risk' | 'timeline' | 'heatmap';
  onNavigateToAssessment: () => void;
  onNavigateToGaps: () => void;
  onOpenReportModal?: () => void;
}

export const AllAnalyticsFullscreenModal: React.FC<AllAnalyticsFullscreenModalProps> = ({
  isOpen,
  onClose,
  maturityResult,
  profile,
  gaps,
  evaluations = {},
  initialFocus = 'all',
  onNavigateToAssessment,
  onNavigateToGaps,
  onOpenReportModal
}) => {
  const [activeView, setActiveView] = useState<'all' | 'radar' | 'risk' | 'timeline' | 'heatmap'>(initialFocus);
  const [layoutMode, setLayoutMode] = useState<'grid' | 'stacked'>('grid');

  useEffect(() => {
    setActiveView(initialFocus);
  }, [initialFocus, isOpen]);

  // Handle ESC key to exit
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const { overallAchievedLevel, overallTargetLevel, domainScores, categoryScores } = maturityResult;

  // Print direct handler
  const handlePrintFullscreen = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)] text-[var(--ink)] overflow-hidden font-mono select-text animate-fadeIn"
      id="all-analytics-fullscreen-container"
    >
      {/* Top Presentation Bar */}
      <header className="flex flex-wrap items-center justify-between px-6 py-3 bg-[var(--surface-card)] border-b border-[var(--ink-faint)] shadow-lg no-print z-10 flex-shrink-0 gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-[var(--radius)] bg-[var(--accent)] text-[var(--bg)] font-bold text-sm shadow-[0_0_10px_var(--accent)]">
            ☲
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-syne font-extrabold text-base text-[var(--ink)] tracking-tight">
                All Analytics & Visualizers Showcase
              </h2>
              <span className="badge-console text-[9px]">FULL SCREEN SHOWCASE</span>
            </div>
            <p className="text-[11px] text-[var(--ink-muted)]">
              {profile.orgName} • System: {profile.aiSystemName || 'Production AI'} • Achieved: L{overallAchievedLevel} (Target: L{overallTargetLevel})
            </p>
          </div>
        </div>

        {/* View Switcher / Focus Filters */}
        <div className="flex items-center bg-[var(--bg)] p-1 rounded-[var(--radius)] border border-[var(--ink-faint)] text-xs">
          <button
            onClick={() => setActiveView('all')}
            className={`px-3 py-1 rounded-[var(--radius)] font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeView === 'all'
                ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
            id="fullscreen-tab-all"
          >
            <span>☲</span>
            <span>All Charts</span>
          </button>

          <button
            onClick={() => setActiveView('radar')}
            className={`px-3 py-1 rounded-[var(--radius)] font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeView === 'radar'
                ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
            id="fullscreen-tab-radar"
          >
            <span>📊</span>
            <span>Spider Radar</span>
          </button>

          <button
            onClick={() => setActiveView('risk')}
            className={`px-3 py-1 rounded-[var(--radius)] font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeView === 'risk'
                ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
            id="fullscreen-tab-risk"
          >
            <span>▦</span>
            <span>Risk Matrix</span>
          </button>

          <button
            onClick={() => setActiveView('timeline')}
            className={`px-3 py-1 rounded-[var(--radius)] font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeView === 'timeline'
                ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
            id="fullscreen-tab-timeline"
          >
            <span>⏱️</span>
            <span>Timeline</span>
          </button>

          <button
            onClick={() => setActiveView('heatmap')}
            className={`px-3 py-1 rounded-[var(--radius)] font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeView === 'heatmap'
                ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
            id="fullscreen-tab-heatmap"
          >
            <span>🔥</span>
            <span>Heatmap</span>
          </button>
        </div>

        {/* Action Controls: Layout, Print, PDF & Exit */}
        <div className="flex items-center gap-2">
          {activeView === 'all' && (
            <button
              onClick={() => setLayoutMode(prev => (prev === 'grid' ? 'stacked' : 'grid'))}
              className="action-outline-btn px-2.5 py-1.5 text-xs flex items-center gap-1"
              title={`Switch to ${layoutMode === 'grid' ? 'Stacked Full-Width' : '2-Column Grid'} layout`}
            >
              <span>{layoutMode === 'grid' ? '📑 Stacked' : '▦ Grid'}</span>
            </button>
          )}

          {/* Dedicated Print Button on Full Screen Page */}
          <button
            onClick={handlePrintFullscreen}
            className="action-outline-btn px-3 py-1.5 text-xs flex items-center gap-1.5 font-bold hover:border-[var(--accent)] hover:text-[var(--accent)]"
            id="fullscreen-print-btn"
            title="Print all charts on paper or export as clean browser PDF"
          >
            <span>🖨️</span>
            <span>Print Analytics</span>
          </button>

          {/* Custom PDF Report Modal trigger */}
          {onOpenReportModal && (
            <button
              onClick={onOpenReportModal}
              className="bg-[var(--accent)] text-[var(--bg)] px-3 py-1.5 rounded-[var(--radius)] text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer shadow-md"
              id="fullscreen-export-pdf-btn"
              title="Open full customizable Multi-Page PDF report builder"
            >
              <span>📥</span>
              <span>Report PDF</span>
            </button>
          )}

          {/* Exit Fullscreen */}
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-[var(--radius)] bg-[var(--surface)] border border-[var(--ink-faint)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--accent)] flex items-center justify-center text-sm ml-1 cursor-pointer transition"
            title="Exit Full Screen View (Esc)"
            id="fullscreen-close-btn"
          >
            ✕
          </button>
        </div>
      </header>

      {/* Main Fullscreen Scrollable Body */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6" id="fullscreen-analytics-canvas">
        {/* Printable Document Banner */}
        <div className="hidden print:block mb-4 p-4 border-b-2 border-slate-900">
          <h1 className="text-xl font-bold">CSA-AISMM 3.0 • ALL ANALYTICS & VISUALIZERS DOSSIER</h1>
          <p className="text-xs text-slate-600">
            {profile.orgName} • AI System: {profile.aiSystemName || 'Production AI'} • Date: {profile.assessmentDate} • Achieved Maturity: Level {overallAchievedLevel}
          </p>
        </div>

        {/* 1. SPIDER RADAR & DOMAIN BREAKDOWN */}
        {(activeView === 'all' || activeView === 'radar') && (
          <section className="print-page space-y-4 animate-fadeIn" id="fullscreen-section-radar">
            <div className="flex items-center justify-between pb-1 border-b border-[var(--ink-faint)]">
              <span className="section-label">
                01 // CAPABILITY SPIDER RADAR & 3-DOMAIN BREAKDOWN
              </span>
              <span className="badge-console text-[9px]">12 CSA-AISMM CATEGORIES</span>
            </div>

            <div className={`grid ${layoutMode === 'grid' && activeView === 'all' ? 'grid-cols-1 xl:grid-cols-12' : 'grid-cols-1'} gap-5`}>
              <div className={`${layoutMode === 'grid' && activeView === 'all' ? 'xl:col-span-7' : 'w-full'}`}>
                <RadarSpiderChart
                  categoryScores={categoryScores}
                  targetLevel={overallTargetLevel}
                  onOpenFullscreenAll={() => setActiveView('radar')}
                />
              </div>

              {/* Domain Breakdown */}
              <div className={`${layoutMode === 'grid' && activeView === 'all' ? 'xl:col-span-5' : 'w-full'} space-y-3`}>
                <div className="pane p-4 shadow-md space-y-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="section-label">3-DOMAIN CAPABILITY SUMMARY</span>
                    <span className="badge-console">TRIAD SCORE</span>
                  </div>

                  {domainScores.map(dom => {
                    const domainAccent =
                      dom.domain === 'Foundational'
                        ? 'var(--accent)'
                        : dom.domain === 'Structural'
                        ? 'var(--accent-2)'
                        : 'var(--accent-3)';

                    return (
                      <div
                        key={`fullscreen-dom-${dom.domain}`}
                        className="p-3.5 rounded-[var(--radius)] border border-[var(--ink-faint)] bg-[var(--surface-card)] space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[var(--ink)]">{dom.domain} Domain</span>
                          <span className="font-bold" style={{ color: domainAccent }}>
                            {dom.score.toFixed(2)} / 5.0
                          </span>
                        </div>

                        <div className="w-full bg-[var(--bg)] h-2 rounded-full overflow-hidden border border-[var(--ink-faint)]">
                          <div
                            className="h-full transition-all duration-500"
                            style={{
                              width: `${(dom.score / 5.0) * 100}%`,
                              backgroundColor: domainAccent
                            }}
                          />
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-[10px]">
                          {dom.categories.map(cat => (
                            <div
                              key={`fs-mini-${cat.code}`}
                              className="bg-[var(--bg)] px-2 py-1 rounded border border-[var(--ink-faint)] flex justify-between items-center"
                            >
                              <span className="font-bold text-[var(--ink)]">{cat.code}</span>
                              <span className="font-semibold" style={{ color: domainAccent }}>
                                {cat.score.toFixed(1)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 2. 5×5 RISK & VULNERABILITY MATRIX */}
        {(activeView === 'all' || activeView === 'risk') && (
          <section className="print-page space-y-4 animate-fadeIn pt-2" id="fullscreen-section-risk">
            <div className="flex items-center justify-between pb-1 border-b border-[var(--ink-faint)]">
              <span className="section-label">
                02 // 5×5 RISK & VULNERABILITY MATRIX (LIKELIHOOD VS. IMPACT)
              </span>
              <span className="badge-console text-[9px]">ISO 42001 & NIST AI RMF</span>
            </div>

            <RiskMatrixChart
              categoryScores={categoryScores}
              gaps={gaps}
              profile={profile}
              onNavigateToAssessment={onNavigateToAssessment}
              onNavigateToGaps={onNavigateToGaps}
            />
          </section>
        )}

        {/* 3. ROADMAP & TIMELINE CHART */}
        {(activeView === 'all' || activeView === 'timeline') && (
          <section className="print-page space-y-4 animate-fadeIn pt-2" id="fullscreen-section-timeline">
            <div className="flex items-center justify-between pb-1 border-b border-[var(--ink-faint)]">
              <span className="section-label">
                03 // REMEDIATION ROADMAP & TRAJECTORY FORECAST
              </span>
              <span className="badge-console text-[9px]">CMMI HORIZON VELOCITY</span>
            </div>

            <RoadmapTimelineChart
              maturityResult={maturityResult}
              profile={profile}
              gaps={gaps}
              onNavigateToAssessment={onNavigateToAssessment}
              onNavigateToGaps={onNavigateToGaps}
              onOpenFullscreenAll={() => setActiveView('timeline')}
            />
          </section>
        )}

        {/* 4. CMMI IMPLEMENTATION COVERAGE HEATMAP */}
        {(activeView === 'all' || activeView === 'heatmap') && (
          <section className="print-page space-y-4 animate-fadeIn pt-2" id="fullscreen-section-heatmap">
            <div className="flex items-center justify-between pb-1 border-b border-[var(--ink-faint)]">
              <span className="section-label">
                04 // CMMI IMPLEMENTATION COVERAGE HEATMAP & RISK DENSITY
              </span>
              <span className="badge-console text-[9px]">LEVELS 2–5 MATRIX</span>
            </div>

            <HeatmapCoverageChart
              maturityResult={maturityResult}
              profile={profile}
              gaps={gaps}
              evaluations={evaluations}
              onNavigateToAssessment={onNavigateToAssessment}
              onNavigateToGaps={onNavigateToGaps}
              onOpenFullscreenAll={() => setActiveView('heatmap')}
            />
          </section>
        )}
      </main>
    </div>
  );
};
