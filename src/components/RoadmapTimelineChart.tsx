import React, { useState, useMemo, useEffect } from 'react';
import {
  ComposedChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend
} from 'recharts';
import { StagedMaturityResult, OrganizationProfile, RemediationGapItem } from '../types';
import { ThemeService, ThemeConfig, CHART_STYLES } from '../services/themeService';

interface RoadmapTimelineChartProps {
  maturityResult: StagedMaturityResult;
  profile: OrganizationProfile;
  gaps: RemediationGapItem[];
  onNavigateToAssessment: () => void;
  onNavigateToGaps: () => void;
  onOpenFullscreenAll?: () => void;
}

export type TimelinePace = 'accelerated' | 'standard' | 'phased';

interface TimelineMilestone {
  horizonKey: string;
  timeLabel: string;
  days: number;
  month: string;
  phaseName: string;
  projectedScore: number;
  targetScore: number;
  remainingGaps: number;
  resolvedGaps: number;
  achievedLevel: number;
  targetLevel: number;
  keyActions: string[];
  cmmiGate: string;
  focusDomains: string[];
}

export const RoadmapTimelineChart: React.FC<RoadmapTimelineChartProps> = ({
  maturityResult,
  profile,
  gaps,
  onNavigateToAssessment,
  onNavigateToGaps,
  onOpenFullscreenAll
}) => {
  const [pace, setPace] = useState<TimelinePace>('standard');
  const [selectedMilestone, setSelectedMilestone] = useState<string | null>('m1');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(() => ThemeService.getConfig());
  const [justRecalculated, setJustRecalculated] = useState(false);
  const [scoreDelta, setScoreDelta] = useState<number | null>(null);

  const prevScoreRef = React.useRef(maturityResult.continuousScore);
  const prevGapsCountRef = React.useRef(gaps.length);

  // Trigger pulse whenever assessment updates change continuous score or gap counts
  useEffect(() => {
    const scoreDiff = maturityResult.continuousScore - prevScoreRef.current;
    if (prevScoreRef.current !== maturityResult.continuousScore || prevGapsCountRef.current !== gaps.length) {
      if (Math.abs(scoreDiff) > 0.001) {
        setScoreDelta(scoreDiff);
      }
      prevScoreRef.current = maturityResult.continuousScore;
      prevGapsCountRef.current = gaps.length;
      setJustRecalculated(true);
      const timer = setTimeout(() => {
        setJustRecalculated(false);
        setScoreDelta(null);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [maturityResult.continuousScore, gaps.length]);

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

  const { overallAchievedLevel, overallTargetLevel, continuousScore } = maturityResult;
  const criticalGaps = useMemo(() => gaps.filter(g => g.gapSeverity === 'Critical'), [gaps]);
  const highGaps = useMemo(() => gaps.filter(g => g.gapSeverity === 'High'), [gaps]);
  const mediumGaps = useMemo(() => gaps.filter(g => g.gapSeverity === 'Medium'), [gaps]);
  const lowGaps = useMemo(() => gaps.filter(g => g.gapSeverity === 'Low'), [gaps]);

  const totalGapsCount = gaps.length;

  // Generate dynamic time-series milestone points based on pace & current maturity
  const timelineData: TimelineMilestone[] = useMemo(() => {
    const baseScore = Number(continuousScore.toFixed(2));
    const targetScore = overallTargetLevel;
    const scoreDiff = Math.max(0, targetScore - baseScore);

    // Pace multipliers for time horizons
    const timeLabels =
      pace === 'accelerated'
        ? [
            { key: 'm0', label: 'Baseline', days: 0, month: 'Day 0', name: 'Current Assessment' },
            { key: 'm1', label: 'Sprint 1', days: 15, month: 'Day 15', name: 'Critical Zero-Tolerance' },
            { key: 'm2', label: 'Sprint 2', days: 30, month: 'Day 30', name: 'Structural Hardening' },
            { key: 'm3', label: 'Sprint 3', days: 60, month: 'Day 60', name: 'Quantitative Process' },
            { key: 'm4', label: 'Target Goal', days: 90, month: 'Day 90', name: `CMMI L${overallTargetLevel} Verification` }
          ]
        : pace === 'phased'
        ? [
            { key: 'm0', label: 'Baseline', days: 0, month: 'M0', name: 'Current Assessment' },
            { key: 'm1', label: 'Phase 1', days: 60, month: 'M2', name: 'Foundational Baseline' },
            { key: 'm2', label: 'Phase 2', days: 120, month: 'M4', name: 'Architecture & CI/CD' },
            { key: 'm3', label: 'Phase 3', days: 240, month: 'M8', name: 'Automated Telemetry' },
            { key: 'm4', label: 'Target Goal', days: 360, month: 'M12', name: `CMMI L${overallTargetLevel} Institutionalized` }
          ]
        : [
            { key: 'm0', label: 'Baseline', days: 0, month: 'M0', name: 'Current Assessment' },
            { key: 'm1', label: 'Phase 1 (30d)', days: 30, month: 'M1', name: 'Tactical Quick Wins' },
            { key: 'm2', label: 'Phase 2 (90d)', days: 90, month: 'M3', name: 'Structural CI/CD Hardening' },
            { key: 'm3', label: 'Phase 3 (180d)', days: 180, month: 'M6', name: 'Continuous Monitoring & IR' },
            { key: 'm4', label: 'Phase 4 (360d)', days: 360, month: 'M12', name: `Target CMMI L${overallTargetLevel} Audit Ready` }
          ];

    return [
      {
        horizonKey: timeLabels[0].key,
        timeLabel: timeLabels[0].label,
        days: timeLabels[0].days,
        month: timeLabels[0].month,
        phaseName: timeLabels[0].name,
        projectedScore: baseScore,
        targetScore: overallTargetLevel,
        remainingGaps: totalGapsCount,
        resolvedGaps: 0,
        achievedLevel: overallAchievedLevel,
        targetLevel: overallTargetLevel,
        cmmiGate: `Stage Gate: Level ${overallAchievedLevel} Certified`,
        focusDomains: ['Assessment Baseline'],
        keyActions: [
          `Document baseline findings for ${profile.orgName}`,
          `Prioritize ${criticalGaps.length} Critical and ${highGaps.length} High severity gaps`,
          `Establish cryptographic evidence repository in SQLite`
        ]
      },
      {
        horizonKey: timeLabels[1].key,
        timeLabel: timeLabels[1].label,
        days: timeLabels[1].days,
        month: timeLabels[1].month,
        phaseName: timeLabels[1].name,
        projectedScore: Number(Math.min(5.0, baseScore + scoreDiff * 0.35).toFixed(2)),
        targetScore: overallTargetLevel,
        remainingGaps: Math.max(0, totalGapsCount - criticalGaps.length),
        resolvedGaps: criticalGaps.length,
        achievedLevel: Math.max(overallAchievedLevel, Math.min(overallTargetLevel, 2)),
        targetLevel: overallTargetLevel,
        cmmiGate: 'Stage Gate: CMMI Level 2 (Managed) Requirements',
        focusDomains: ['Foundational Domain (GOV, ORG, IAM)'],
        keyActions: criticalGaps.slice(0, 3).map(g => `[${g.control.id}] ${g.smartRemediation.specific}`)
          .concat(criticalGaps.length === 0 ? ['Enforce strict AI identity and API key separation'] : [])
      },
      {
        horizonKey: timeLabels[2].key,
        timeLabel: timeLabels[2].label,
        days: timeLabels[2].days,
        month: timeLabels[2].month,
        phaseName: timeLabels[2].name,
        projectedScore: Number(Math.min(5.0, baseScore + scoreDiff * 0.7).toFixed(2)),
        targetScore: overallTargetLevel,
        remainingGaps: Math.max(0, totalGapsCount - criticalGaps.length - highGaps.length),
        resolvedGaps: criticalGaps.length + highGaps.length,
        achievedLevel: Math.max(overallAchievedLevel, Math.min(overallTargetLevel, 3)),
        targetLevel: overallTargetLevel,
        cmmiGate: 'Stage Gate: CMMI Level 3 (Defined) Standard Process',
        focusDomains: ['Structural Domain (DEV, APP, DAT)'],
        keyActions: highGaps.slice(0, 3).map(g => `[${g.control.id}] ${g.smartRemediation.specific}`)
          .concat(highGaps.length === 0 ? ['Implement automated model vulnerability scanning in CI/CD pipeline'] : [])
      },
      {
        horizonKey: timeLabels[3].key,
        timeLabel: timeLabels[3].label,
        days: timeLabels[3].days,
        month: timeLabels[3].month,
        phaseName: timeLabels[3].name,
        projectedScore: Number(Math.min(5.0, baseScore + scoreDiff * 0.9).toFixed(2)),
        targetScore: overallTargetLevel,
        remainingGaps: Math.max(0, lowGaps.length),
        resolvedGaps: totalGapsCount - lowGaps.length,
        achievedLevel: Math.max(overallAchievedLevel, Math.min(overallTargetLevel, 4)),
        targetLevel: overallTargetLevel,
        cmmiGate: 'Stage Gate: CMMI Level 4 (Quantitatively Managed)',
        focusDomains: ['Procedural & Monitoring (MON, IR, CMP)'],
        keyActions: mediumGaps.slice(0, 3).map(g => `[${g.control.id}] ${g.smartRemediation.specific}`)
          .concat(mediumGaps.length === 0 ? ['Establish real-time prompt telemetry and drift thresholds'] : [])
      },
      {
        horizonKey: timeLabels[4].key,
        timeLabel: timeLabels[4].label,
        days: timeLabels[4].days,
        month: timeLabels[4].month,
        phaseName: timeLabels[4].name,
        projectedScore: Number(Math.max(baseScore, overallTargetLevel).toFixed(2)),
        targetScore: overallTargetLevel,
        remainingGaps: 0,
        resolvedGaps: totalGapsCount,
        achievedLevel: overallTargetLevel,
        targetLevel: overallTargetLevel,
        cmmiGate: `Stage Gate: CMMI Level ${overallTargetLevel} Institutionalized`,
        focusDomains: ['Continuous AI Optimization & Verification'],
        keyActions: [
          `Achieve 100% verification across all Level ${overallTargetLevel} controls`,
          `Validate ISO/IEC 42001 & NIST AI RMF compliance cross-walks`,
          `Formalize executive audit evidence packages for external assessors`
        ]
      }
    ];
  }, [continuousScore, overallAchievedLevel, overallTargetLevel, gaps, pace, criticalGaps, highGaps, mediumGaps, lowGaps, totalGapsCount, profile.orgName]);

  const activeMilestoneData = useMemo(() => {
    return timelineData.find(m => m.horizonKey === selectedMilestone) || timelineData[1];
  }, [timelineData, selectedMilestone]);

  // Custom Recharts Tooltip for Timeline Trajectory
  const CustomTimelineTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data: TimelineMilestone = payload[0].payload;
      return (
        <div className="bg-[var(--surface)] border border-[var(--ink-faint)] p-3.5 rounded-[var(--radius)] shadow-2xl font-mono text-xs z-50 space-y-2 min-w-[260px] max-w-[300px] backdrop-blur-md animate-fadeIn">
          <div className="flex items-center justify-between border-b border-[var(--ink-faint)] pb-1.5">
            <span className="font-bold text-[var(--ink)] flex items-center gap-1.5">
              <span>🎯</span>
              <span>{data.phaseName}</span>
            </span>
            <span className="text-[10px] text-[var(--accent)] font-bold">{data.month}</span>
          </div>

          <div className="space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Projected Continuous:</span>
              <span className="font-bold text-[var(--accent)]">{data.projectedScore.toFixed(2)} / 5.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Stage Gate Rating:</span>
              <span className="font-bold text-amber-400">Level {data.achievedLevel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Resolved Gaps:</span>
              <span className="font-bold text-emerald-400">+{data.resolvedGaps}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Remaining Gaps:</span>
              <span className="font-bold text-rose-400">{data.remainingGaps}</span>
            </div>
          </div>

          <div className="pt-1.5 border-t border-[var(--ink-faint)] text-[10px] text-[var(--ink-muted)]">
            Click node to view action blueprint below.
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
      id="roadmap-timeline-container"
    >
      {/* Component Header & Implementation Pace Selector */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-[var(--ink-faint)]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="section-label">
              05 // CMMI MATURITY ROADMAP & TARGET TRAJECTORY
            </span>
            <span
              className={`badge-console transition-all duration-300 ${
                justRecalculated
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500 shadow-[0_0_10px_#10b981]'
                  : ''
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  justRecalculated ? 'bg-emerald-400 animate-ping' : 'status-dot-console'
                }`}
              />
              {justRecalculated
                ? `Live Recalculated ${scoreDelta !== null ? `(${scoreDelta > 0 ? '+' : ''}${scoreDelta.toFixed(2)})` : ''}`
                : 'Real-Time Auto-Sync Active'}
            </span>
            {isFullscreen && (
              <span className="badge-console border-amber-500/40 text-amber-300">
                Full Page View
              </span>
            )}
          </div>
          <h3 className="text-xl font-syne font-extrabold text-[var(--ink)] mt-1 tracking-tight flex items-center gap-3">
            <span>Recommended Target Trajectory & Implementation Timeline</span>
          </h3>
          <p className="text-xs font-mono text-[var(--ink-muted)] mt-0.5">
            Projected maturity progression from Baseline (Score: {continuousScore.toFixed(2)}) to Target CMMI Level {overallTargetLevel}.0 across time-bound milestone gates. Synchronizes instantly with Questionnaire updates.
          </p>
        </div>

        {/* Implementation Pace Controls & Fullscreen */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <div className="flex items-center bg-[var(--bg)] p-1 rounded-[var(--radius)] border border-[var(--ink-faint)]">
            <button
              onClick={() => setPace('accelerated')}
              className={`px-2.5 py-1 rounded-[var(--radius)] font-bold transition text-[11px] ${
                pace === 'accelerated'
                  ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
              title="90-Day Rapid Remediation Sprint"
              id="pace-accelerated-btn"
            >
              90d Sprint
            </button>
            <button
              onClick={() => setPace('standard')}
              className={`px-2.5 py-1 rounded-[var(--radius)] font-bold transition text-[11px] ${
                pace === 'standard'
                  ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
              title="Standard 180-Day Enterprise Roadmap"
              id="pace-standard-btn"
            >
              180d Enterprise
            </button>
            <button
              onClick={() => setPace('phased')}
              className={`px-2.5 py-1 rounded-[var(--radius)] font-bold transition text-[11px] ${
                pace === 'phased'
                  ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
              title="Phased 360-Day Multi-Quarter Plan"
              id="pace-phased-btn"
            >
              360d Phased
            </button>
          </div>

          {/* Fullscreen Toggle & Print */}
          {isFullscreen && (
            <button
              onClick={() => window.print()}
              className="action-outline-btn px-2.5 py-1.5 rounded-[var(--radius)] font-bold transition flex items-center gap-1 text-[11px]"
              title="Print Roadmap Timeline"
              id="roadmap-print-btn"
            >
              <span>🖨️</span>
              <span>Print</span>
            </button>
          )}

          {!isFullscreen ? (
            <button
              onClick={() => {
                if (onOpenFullscreenAll) {
                  onOpenFullscreenAll();
                } else {
                  setIsFullscreen(true);
                }
              }}
              className="px-2.5 py-1.5 rounded-[var(--radius)] font-bold transition flex items-center gap-1 bg-[var(--surface-card)] hover:bg-[var(--accent)] hover:text-[var(--bg)] text-[var(--ink)] border border-[var(--ink-faint)] text-[11px] cursor-pointer"
              title="Expand Roadmap to All Analytics Full Screen View"
              id="roadmap-fullscreen-btn"
            >
              <span>⛶</span>
              <span>Full Screen</span>
            </button>
          ) : (
            <button
              onClick={() => setIsFullscreen(false)}
              className="action-btn px-3 py-1 flex items-center gap-1.5 text-xs font-mono shadow-md"
              title="Exit Fullscreen (Esc)"
              id="roadmap-exit-fullscreen-btn"
            >
              <span>✕</span>
              <span>Exit Fullscreen</span>
              <span className="text-[10px] opacity-70 border border-current px-1 rounded">ESC</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Trajectory Recharts Visualization (ComposedChart with Area + Line + Bar) */}
      <div className="w-full bg-[var(--surface-card)] p-4 rounded-[var(--radius)] border border-[var(--ink-faint)]">
        <div className="flex flex-wrap items-center justify-between mb-3 text-xs font-mono text-[var(--ink-muted)]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[var(--accent)] inline-block"></span>
              <span className="text-[var(--ink)] font-semibold">Continuous Score Trajectory</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-amber-400 border-b border-dashed border-amber-400 inline-block"></span>
              <span className="text-amber-300 font-semibold">Target Goal: CMMI L{overallTargetLevel}.0</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/40 inline-block"></span>
              <span>Remaining Gaps</span>
            </span>
          </div>

          <div className="text-[11px]">
            Current: <span className="font-bold text-[var(--accent)]">{continuousScore.toFixed(2)}</span> → Target:{' '}
            <span className="font-bold text-amber-400">{overallTargetLevel}.00</span>
          </div>
        </div>

        <div className="w-full h-[280px] sm:h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={timelineData}
              margin={{ top: 20, right: 30, bottom: 20, left: 10 }}
              onClick={(e: any) => {
                if (e && e.activePayload && e.activePayload.length) {
                  setSelectedMilestone(e.activePayload[0].payload.horizonKey);
                }
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-faint)" opacity={0.5} />

              <XAxis
                dataKey="timeLabel"
                stroke="var(--ink-muted)"
                tick={{ fill: 'var(--ink-muted)', fontSize: 11, fontFamily: "'Geist Mono', monospace" }}
              />

              <YAxis
                yAxisId="left"
                domain={[0, 5]}
                ticks={[0, 1, 2, 3, 4, 5]}
                stroke="var(--ink-muted)"
                tick={{ fill: 'var(--ink-muted)', fontSize: 11, fontFamily: "'Geist Mono', monospace" }}
                label={{
                  value: 'Continuous Score (0-5)',
                  angle: -90,
                  position: 'insideLeft',
                  fill: 'var(--ink-muted)',
                  fontSize: 10,
                  fontFamily: "'Geist Mono', monospace"
                }}
              />

              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, Math.max(10, totalGapsCount + 2)]}
                stroke="var(--ink-muted)"
                tick={{ fill: 'var(--ink-muted)', fontSize: 10, fontFamily: "'Geist Mono', monospace" }}
                label={{
                  value: 'Remaining Gaps',
                  angle: 90,
                  position: 'insideRight',
                  fill: 'var(--ink-muted)',
                  fontSize: 10,
                  fontFamily: "'Geist Mono', monospace"
                }}
              />

              <Tooltip content={<CustomTimelineTooltip />} />

              {/* Target CMMI Goal Reference Line */}
              <ReferenceLine
                yAxisId="left"
                y={overallTargetLevel}
                stroke="#f59e0b"
                strokeDasharray="4 4"
                strokeWidth={2}
                label={{
                  value: `Target L${overallTargetLevel}.0`,
                  fill: '#f59e0b',
                  fontSize: 11,
                  position: 'top',
                  fontFamily: "'Geist Mono', monospace"
                }}
              />

              {/* Remaining Gaps Bar in Background */}
              <Bar
                yAxisId="right"
                dataKey="remainingGaps"
                name="Remaining Gaps"
                fill="#f43f5e"
                fillOpacity={0.2}
                radius={[4, 4, 0, 0]}
                barSize={32}
              />

              {/* Projected Continuous Maturity Trajectory Area */}
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="projectedScore"
                name="Projected Maturity Index"
                fill="var(--accent)"
                fillOpacity={0.25}
                stroke="var(--accent)"
                strokeWidth={3}
                dot={{ r: 5, fill: 'var(--accent)', stroke: 'var(--bg)', strokeWidth: 2 }}
                activeDot={{ r: 8, fill: 'var(--accent)', stroke: 'var(--ink)', strokeWidth: 2 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Milestone Cards Grid: Clickable Time-Bound Recommended Targets */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-[var(--ink-muted)] font-semibold uppercase">
            Achievable Recommended Action Milestones (Click to inspect):
          </span>
          <span className="text-[10px] text-[var(--ink-muted)]">
            Total Remediation Scope: {totalGapsCount} Controls
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 font-mono text-xs">
          {timelineData.map(milestone => {
            const isSelected = selectedMilestone === milestone.horizonKey;
            const isTarget = milestone.achievedLevel === overallTargetLevel;

            return (
              <div
                key={milestone.horizonKey}
                onClick={() => setSelectedMilestone(milestone.horizonKey)}
                className={`p-3.5 rounded-[var(--radius)] border transition cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[var(--accent)]/15 border-[var(--accent)] shadow-[0_0_10px_var(--accent)]'
                    : 'bg-[var(--surface-card)] hover:border-[var(--accent)]/60 border-[var(--ink-faint)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] text-[var(--ink-muted)] mb-1">
                    <span className="font-bold text-[var(--accent)] uppercase">{milestone.timeLabel}</span>
                    <span>{milestone.month}</span>
                  </div>

                  <div className="font-bold text-[var(--ink)] text-xs line-clamp-1">
                    {milestone.phaseName}
                  </div>

                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-xl font-syne font-extrabold text-[var(--ink)]">
                      L{milestone.projectedScore.toFixed(1)}
                    </span>
                    <span className="text-[10px] text-[var(--ink-muted)]">/ 5.0</span>
                  </div>

                  <div className="text-[10px] text-amber-400 font-semibold mt-0.5">
                    {milestone.cmmiGate.split(':')[1]?.trim() || milestone.cmmiGate}
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-[var(--ink-faint)] flex items-center justify-between text-[10px]">
                  <span className="text-rose-400 font-semibold">{milestone.remainingGaps} Gaps Left</span>
                  {isSelected && <span className="text-[var(--accent)] font-bold">● Active</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Milestone Deep-Dive: Action Items & SMART Deliverables */}
      {activeMilestoneData && (
        <div className="p-4 bg-[var(--surface-card)] rounded-[var(--radius)] border border-[var(--accent)]/40 font-mono space-y-3 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--ink-faint)] pb-2.5">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] animate-pulse" />
                <span className="text-xs font-bold text-[var(--ink)] uppercase">
                  {activeMilestoneData.timeLabel}: {activeMilestoneData.phaseName}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  {activeMilestoneData.cmmiGate}
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink-muted)] mt-1">
                Targeted capability horizon: {activeMilestoneData.focusDomains.join(', ')}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onNavigateToGaps}
                className="action-outline-btn text-[10px] py-1 px-2.5 whitespace-nowrap"
                id="milestone-view-gaps-btn"
              >
                Inspect All Gaps →
              </button>
              <button
                onClick={onNavigateToAssessment}
                className="action-btn text-[10px] py-1 px-2.5 whitespace-nowrap"
                id="milestone-resume-quest-btn"
              >
                Assess Controls →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="md:col-span-2 space-y-2">
              <span className="text-[10px] text-[var(--ink-muted)] uppercase block font-semibold">
                Priority Execution Deliverables for this Horizon:
              </span>
              <ul className="space-y-1.5 text-[11px] text-[var(--ink)]">
                {activeMilestoneData.keyActions.map((act, i) => (
                  <li key={`act-${i}`} className="flex items-start gap-2 bg-[var(--bg)] p-2 rounded border border-[var(--ink-faint)]">
                    <span className="text-[var(--accent)] font-bold">›</span>
                    <span className="font-sans leading-relaxed">{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[var(--bg)] p-3 rounded border border-[var(--ink-faint)] space-y-2 text-[11px] flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-[var(--ink-muted)] uppercase block font-semibold mb-1">
                  Expected Progress Impact:
                </span>
                <div className="flex justify-between py-1 border-b border-[var(--ink-faint)]">
                  <span className="text-[var(--ink-muted)]">Target Continuous:</span>
                  <span className="font-bold text-[var(--accent)]">{activeMilestoneData.projectedScore.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[var(--ink-faint)]">
                  <span className="text-[var(--ink-muted)]">Gaps Remediated:</span>
                  <span className="font-bold text-emerald-400">+{activeMilestoneData.resolvedGaps} Controls</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[var(--ink-muted)]">Remaining Gaps:</span>
                  <span className="font-bold text-rose-400">{activeMilestoneData.remainingGaps} Controls</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--ink-faint)] text-[10px] text-[var(--ink-muted)]">
                Cryptographic evidence stored in local SQLite ensures non-repudiation for audit certification.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
