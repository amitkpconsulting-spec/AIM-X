import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip
} from 'recharts';
import { CategoryScore } from '../types';
import { ThemeService, ThemeConfig, CHART_STYLES } from '../services/themeService';
import { StorageService } from '../services/storageService';

interface RadarSpiderChartProps {
  categoryScores: CategoryScore[];
  targetLevel: number;
  size?: number;
  onOpenFullscreenAll?: () => void;
}

export const RadarSpiderChart: React.FC<RadarSpiderChartProps> = ({
  categoryScores,
  targetLevel,
  size = 480,
  onOpenFullscreenAll
}) => {
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(() => ThemeService.getConfig());
  const [previousScores, setPreviousScores] = useState<Record<string, number>>(() => 
    StorageService.getEffectivePreviousScores(categoryScores)
  );
  const [prevMeta, setPrevMeta] = useState<{ date: string; label: string }>(() => 
    StorageService.loadPreviousAssessmentMeta()
  );
  const [snapshotFeedback, setSnapshotFeedback] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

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

  useEffect(() => {
    const unsubscribe = ThemeService.subscribe(newConfig => {
      setThemeConfig(newConfig);
    });
    return unsubscribe;
  }, []);

  // Update previous scores when category scores change
  useEffect(() => {
    setPreviousScores(StorageService.getEffectivePreviousScores(categoryScores));
    setPrevMeta(StorageService.loadPreviousAssessmentMeta());
  }, [categoryScores]);

  const chartSpec = CHART_STYLES[themeConfig.chartStyle] || CHART_STYLES.classic;
  const isFullLabelsOn = themeConfig.radarLabels === 'on';

  // Handler to snapshot current assessment scores as previous baseline
  const handleSaveCurrentAsBaseline = useCallback(() => {
    const currentScoreMap: Record<string, number> = {};
    categoryScores.forEach(c => {
      currentScoreMap[c.code] = Number(c.score.toFixed(2));
    });
    const newMeta = {
      date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
      label: 'Manual Baseline Snapshot'
    };
    StorageService.savePreviousAssessmentSnapshot(currentScoreMap, newMeta);
    setPreviousScores(currentScoreMap);
    setPrevMeta(newMeta);
    setSnapshotFeedback('Baseline snapshot updated!');
    setTimeout(() => setSnapshotFeedback(null), 2500);
  }, [categoryScores]);

  // Transform categoryScores for Recharts RadarChart
  const chartData = useMemo(() => {
    return categoryScores.map(cat => {
      const currentScore = Number(cat.score.toFixed(2));
      const prevScore = previousScores[cat.code] !== undefined ? previousScores[cat.code] : 2.0;
      const delta = Number((currentScore - prevScore).toFixed(2));
      const deltaPct = prevScore > 0 ? Number(((delta / prevScore) * 100).toFixed(1)) : 0;

      return {
        code: cat.code,
        name: cat.name,
        domain: cat.domain,
        score: currentScore,
        prevScore,
        delta,
        deltaPct,
        target: targetLevel,
        fullMark: 5.0
      };
    });
  }, [categoryScores, targetLevel, previousScores]);

  // Overall comparison metrics
  const aggregateDelta = useMemo(() => {
    if (chartData.length === 0) return { avgCurrent: 0, avgPrev: 0, netDelta: 0, improvedCount: 0, regressedCount: 0 };
    const totalCurr = chartData.reduce((acc, d) => acc + d.score, 0);
    const totalPrev = chartData.reduce((acc, d) => acc + d.prevScore, 0);
    const avgCurrent = Number((totalCurr / chartData.length).toFixed(2));
    const avgPrev = Number((totalPrev / chartData.length).toFixed(2));
    const netDelta = Number((avgCurrent - avgPrev).toFixed(2));
    const improvedCount = chartData.filter(d => d.delta > 0.01).length;
    const regressedCount = chartData.filter(d => d.delta < -0.01).length;
    return { avgCurrent, avgPrev, netDelta, improvedCount, regressedCount };
  }, [chartData]);

  // Helper domain color
  const getDomainColor = (domain: string) => {
    switch (domain) {
      case 'Foundational': return 'var(--accent, #38bdf8)';
      case 'Structural': return 'var(--accent-2, #f472b6)';
      case 'Procedural': return 'var(--accent-3, #818cf8)';
      default: return 'var(--ink-muted, #94a3b8)';
    }
  };

  // Helper to map score to CMMI stage name
  const getCMMIStageLabel = (score: number) => {
    if (score >= 4.5) return 'L5: Optimizing';
    if (score >= 3.5) return 'L4: Quantitatively Managed';
    if (score >= 2.5) return 'L3: Defined';
    if (score >= 1.5) return 'L2: Managed';
    return 'L1: Initial';
  };

  // Custom Tick for PolarAngleAxis
  const renderCustomAngleTick = (props: any) => {
    const { x, y, cx, cy, payload } = props;
    const item = chartData.find(d => d.code === payload.value) || {
      code: payload.value,
      name: payload.value,
      domain: 'Foundational',
      score: 0,
      delta: 0
    };

    // Calculate displacement angle
    const angle = Math.atan2(y - cy, x - cx);
    const radiusOffset = isFullLabelsOn ? 20 : 14;
    const finalX = x + Math.cos(angle) * radiusOffset;
    const finalY = y + Math.sin(angle) * radiusOffset;

    let textAnchor: 'middle' | 'start' | 'end' = 'middle';
    if (finalX > cx + 15) textAnchor = 'start';
    else if (finalX < cx - 15) textAnchor = 'end';

    const domainColor = getDomainColor(item.domain);
    const isImproved = item.delta > 0.01;
    const isRegressed = item.delta < -0.01;

    return (
      <g className="select-none cursor-pointer group">
        {/* Line 1: Category Code */}
        <text
          x={finalX}
          y={finalY - (isFullLabelsOn ? 8 : 4)}
          textAnchor={textAnchor}
          fill="var(--ink)"
          fontSize="10"
          fontWeight="700"
          fontFamily="'Geist Mono', monospace"
        >
          {item.code}
        </text>

        {/* Line 2: Full Category Name (if radarLabels is ON) */}
        {isFullLabelsOn && (
          <text
            x={finalX}
            y={finalY + 4}
            textAnchor={textAnchor}
            fill="var(--ink-muted)"
            fontSize="8"
            fontWeight="500"
            fontFamily="var(--font-family, sans-serif)"
          >
            {item.name.length > 14 ? `${item.name.slice(0, 13)}…` : item.name}
          </text>
        )}

        {/* Line 3: Score and delta badge */}
        <text
          x={finalX}
          y={finalY + (isFullLabelsOn ? 16 : 9)}
          textAnchor={textAnchor}
          fill={domainColor}
          fontSize="9"
          fontWeight="600"
          fontFamily="'Geist Mono', monospace"
        >
          {item.score.toFixed(1)}
          {isImproved ? ` (+${item.delta.toFixed(1)})` : isRegressed ? ` (${item.delta.toFixed(1)})` : ''}
        </text>
      </g>
    );
  };

  // Subtle animated active dot on hover
  const CustomActiveDot = (props: any) => {
    const { cx, cy, stroke, payload } = props;
    if (!cx || !cy) return null;
    const domainColor = getDomainColor(payload?.domain);
    const isImproved = (payload?.delta ?? 0) > 0.01;
    const ringColor = isImproved ? '#10b981' : (payload?.delta ?? 0) < -0.01 ? '#ef4444' : (domainColor || stroke || 'var(--accent)');

    return (
      <g className="cursor-pointer">
        {/* Animated expanding outer pulse ring */}
        <circle
          cx={cx}
          cy={cy}
          r={13}
          fill="none"
          stroke={ringColor}
          strokeWidth={1.5}
          strokeDasharray="2 2"
          className="animate-ping origin-center opacity-75"
        />
        {/* Secondary soft aura halo */}
        <circle
          cx={cx}
          cy={cy}
          r={9}
          fill={ringColor}
          fillOpacity={0.25}
          stroke={ringColor}
          strokeWidth={1}
          className="transition-all duration-300"
        />
        {/* Core vertex dot with crisp border */}
        <circle
          cx={cx}
          cy={cy}
          r={5.5}
          fill={domainColor || stroke || 'var(--accent)'}
          stroke="var(--bg)"
          strokeWidth={2}
          className="transition-transform duration-200 filter drop-shadow-[0_0_4px_var(--accent)]"
        />
      </g>
    );
  };

  // Regular vertex dot with subtle hover response
  const CustomDot = (props: any) => {
    const { cx, cy, stroke, payload } = props;
    if (!cx || !cy) return null;
    const domainColor = getDomainColor(payload?.domain);

    return (
      <circle
        cx={cx}
        cy={cy}
        r={chartSpec.dotRadius || 3.5}
        fill={domainColor || stroke || 'var(--accent)'}
        stroke="var(--bg)"
        strokeWidth={1.5}
        className="transition-all duration-200 hover:scale-150"
      />
    );
  };

  // Rich Interactive Tooltip with Category Score & Assessment Delta
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const scoreDiff = data.score - targetLevel;
      const domainColor = getDomainColor(data.domain);
      const isImproved = data.delta > 0.01;
      const isRegressed = data.delta < -0.01;
      const isNeutral = !isImproved && !isRegressed;
      const stageLabel = getCMMIStageLabel(data.score);

      return (
        <div className="bg-[var(--surface)] border border-[var(--border,var(--ink-faint))] p-3.5 rounded-[var(--radius)] shadow-2xl font-mono text-xs z-50 space-y-2.5 min-w-[250px] max-w-[290px] backdrop-blur-md animate-fadeIn">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--ink-faint)] pb-2">
            <span className="font-bold text-[var(--ink)] text-xs flex items-center gap-1.5 truncate">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: domainColor }} />
              [{data.code}] {data.name}
            </span>
          </div>

          <div className="flex items-center justify-between text-[10px] text-[var(--ink-muted)]">
            <span>Domain:</span>
            <span className="text-[var(--ink)] font-semibold">{data.domain}</span>
          </div>

          {/* Current Score & Stage Rating */}
          <div className="bg-[var(--surface-card)] p-2 rounded-[var(--radius)] border border-[var(--ink-faint)] space-y-1">
            <div className="flex items-baseline justify-between">
              <span className="text-[10px] text-[var(--ink-muted)] uppercase">Current Score</span>
              <span className="font-syne font-extrabold text-[var(--accent)] text-sm">
                L{data.score.toFixed(2)} <span className="text-[10px] font-mono text-[var(--ink-muted)]">/ 5.0</span>
              </span>
            </div>
            <div className="text-[9px] text-[var(--accent)] font-semibold flex items-center justify-between">
              <span>{stageLabel}</span>
              <span className="text-[var(--ink-muted)] font-normal">{Math.round((data.score / 5) * 100)}% Cap</span>
            </div>
          </div>

          {/* Previous Assessment Score & Delta */}
          <div className="bg-[var(--surface-card)] p-2 rounded-[var(--radius)] border border-[var(--ink-faint)] space-y-1.5">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-[var(--ink-muted)]">Previous Assessment:</span>
              <span className="font-bold text-[var(--ink)]">L{data.prevScore.toFixed(2)} / 5.0</span>
            </div>

            {/* Delta Badge */}
            <div className="flex items-center justify-between pt-1 border-t border-[var(--ink-faint)]">
              <span className="text-[10px] text-[var(--ink-muted)]">Progress Delta:</span>
              <span
                className={`text-[11px] font-bold px-1.5 py-0.5 rounded-[var(--radius)] flex items-center gap-1 ${
                  isImproved
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : isRegressed
                    ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                    : 'bg-[var(--bg)] text-[var(--ink-muted)] border border-[var(--ink-faint)]'
                }`}
              >
                {isImproved && <span>▲</span>}
                {isRegressed && <span>▼</span>}
                {isNeutral && <span>―</span>}
                <span>
                  {isImproved ? `+${data.delta.toFixed(2)}` : data.delta.toFixed(2)} ({data.deltaPct > 0 ? `+${data.deltaPct}%` : `${data.deltaPct}%`})
                </span>
              </span>
            </div>
            <div className="text-[9px] text-[var(--ink-muted)] text-right">
              ref: {prevMeta.date}
            </div>
          </div>

          {/* Visual Comparison Progress Mini-Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[9px] text-[var(--ink-muted)]">
              <span>L0</span>
              <span className="text-amber-400">Target L{targetLevel}.0</span>
              <span>L5</span>
            </div>
            <div className="w-full bg-[var(--bg)] h-2 rounded-full overflow-hidden relative border border-[var(--ink-faint)]">
              {/* Previous Score Marker Bar */}
              <div
                className="absolute top-0 bottom-0 bg-[var(--ink-muted)] opacity-30"
                style={{ width: `${(data.prevScore / 5) * 100}%` }}
                title={`Previous: L${data.prevScore.toFixed(2)}`}
              />
              {/* Current Score Bar */}
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${(data.score / 5) * 100}%`,
                  backgroundColor: domainColor
                }}
              />
              {/* Target Marker Line */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-amber-400 z-10"
                style={{ left: `${(targetLevel / 5) * 100}%` }}
                title={`Target: L${targetLevel}.0`}
              />
            </div>
          </div>

          {/* Variance vs Target */}
          <div className="flex items-center justify-between pt-1 border-t border-[var(--ink-faint)] text-[10px]">
            <span className="text-[var(--ink-muted)]">Target Variance:</span>
            <span className={`font-bold ${scoreDiff >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {scoreDiff >= 0 ? `+${scoreDiff.toFixed(2)} (Satisfied)` : `${scoreDiff.toFixed(2)} (Gap)`}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-[var(--surface)] rounded-[var(--radius)] border border-[var(--border,var(--ink-faint))] backdrop-blur-sm shadow-inner transition-colors w-full" id="radar-chart-container">
      {/* Chart Header & Delta Overview */}
      <div className="flex flex-wrap items-center justify-between w-full mb-3 px-2 gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ink)] flex items-center gap-2 font-mono">
            <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse shadow-[0_0_8px_var(--accent)]"></span>
            12-Category Capability Spider Radar (Recharts)
          </h3>
          <p className="text-[10px] font-mono text-[var(--ink-muted)] mt-0.5">
            Hover over any data vertex to inspect category score and historical delta vs. {prevMeta.date}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {/* Baseline Delta Summary Pill */}
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-[var(--radius)] bg-[var(--surface-card)] border border-[var(--ink-faint)] text-[11px]">
            <span className="text-[var(--ink-muted)]">Net Delta:</span>
            <span
              className={`font-bold flex items-center gap-0.5 ${
                aggregateDelta.netDelta > 0
                  ? 'text-emerald-400'
                  : aggregateDelta.netDelta < 0
                  ? 'text-rose-400'
                  : 'text-[var(--ink)]'
              }`}
            >
              {aggregateDelta.netDelta > 0 ? `▲ +${aggregateDelta.netDelta}` : `${aggregateDelta.netDelta}`}
            </span>
            <span className="text-[9px] text-[var(--ink-muted)]">
              ({aggregateDelta.improvedCount} ▲ / {aggregateDelta.regressedCount} ▼)
            </span>
          </div>

          {/* Snapshot Action Button */}
          <button
            onClick={handleSaveCurrentAsBaseline}
            className="text-[10px] px-2 py-1 rounded-[var(--radius)] bg-[var(--surface-card)] hover:bg-[var(--accent)] hover:text-[var(--bg)] text-[var(--ink)] border border-[var(--ink-faint)] transition font-mono flex items-center gap-1"
            title="Record current assessment scores as the historical baseline for delta tracking"
            id="radar-snapshot-baseline-btn"
          >
            <span>📸</span>
            <span>{snapshotFeedback || 'Snapshot Baseline'}</span>
          </button>

          {/* Full Screen Pop-up Trigger Button */}
          <button
            onClick={() => {
              if (onOpenFullscreenAll) {
                onOpenFullscreenAll();
              } else {
                setIsFullscreen(true);
              }
            }}
            className="text-[10px] px-2 py-1 rounded-[var(--radius)] bg-[var(--surface-card)] hover:bg-[var(--accent)] hover:text-[var(--bg)] text-[var(--ink)] border border-[var(--ink-faint)] transition font-mono flex items-center gap-1 font-semibold cursor-pointer"
            title="Expand to All Analytics Full Screen View"
            id="radar-fullscreen-btn"
          >
            <span>⛶</span>
            <span>Full Screen</span>
          </button>

          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--ink-faint)] text-[var(--accent)] uppercase font-semibold">
            {chartSpec.label.replace('Chart: ', '')}
          </span>
        </div>
      </div>

      {/* Legend & Target Indicator */}
      <div className="flex flex-wrap items-center justify-between w-full mb-1 px-2 text-xs font-mono text-[var(--ink-muted)]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[var(--accent)]/30 border border-[var(--accent)] inline-block"></span>
            <span className="text-[var(--ink)] text-[11px]">Current Assessment</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-amber-400 border-b border-dashed border-amber-400 inline-block"></span>
            <span className="text-amber-300 text-[11px] font-medium">Target L{targetLevel}</span>
          </div>
        </div>

        <div className="text-[10px] text-[var(--ink-muted)]">
          Baseline: <span className="text-[var(--ink)] font-semibold">{prevMeta.label}</span> ({prevMeta.date})
        </div>
      </div>

      {/* Responsive Recharts Radar Container */}
      <div className="w-full h-[400px] sm:h-[440px] flex items-center justify-center relative">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart
            data={chartData}
            margin={{ top: 25, right: 35, bottom: 25, left: 35 }}
            outerRadius={isFullLabelsOn ? '65%' : '72%'}
          >
            <PolarGrid
              gridType="polygon"
              stroke="var(--ink-faint)"
              strokeOpacity={chartSpec.gridAlpha}
              strokeDasharray={chartSpec.gridDash.length > 0 ? chartSpec.gridDash.join(' ') : undefined}
            />

            <PolarAngleAxis
              dataKey="code"
              tick={renderCustomAngleTick}
            />

            <PolarRadiusAxis
              angle={90}
              domain={[0, 5]}
              tickCount={6}
              stroke="var(--ink-muted)"
              strokeOpacity={0.4}
              tick={{ fill: 'var(--ink-muted)', fontSize: 9, fontFamily: "'Geist Mono', monospace" }}
            />

            <Tooltip content={<CustomTooltip />} />

            {/* Target Level Outline Radar */}
            <Radar
              name={`Target L${targetLevel}`}
              dataKey="target"
              stroke="#f59e0b"
              strokeWidth={1.5}
              strokeDasharray="4 3"
              fill="#f59e0b"
              fillOpacity={0.06}
              isAnimationActive={true}
            />

            {/* Achieved Maturity Radar with Custom Hover Animation Dots */}
            <Radar
              name="Achieved Maturity"
              dataKey="score"
              stroke="var(--accent)"
              strokeWidth={chartSpec.lineWidth}
              fill="var(--accent)"
              fillOpacity={chartSpec.gradient ? 0.35 : 0.15}
              dot={<CustomDot />}
              activeDot={<CustomActiveDot />}
              isAnimationActive={true}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Domain Legend Bar */}
      <div className="flex flex-wrap items-center justify-center gap-4 mt-2 pt-3 border-t border-[var(--ink-faint)] text-xs font-mono text-[var(--ink-muted)] w-full">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[var(--accent)] inline-block"></span>
          Foundational (GOV, ORG, IAM, MON)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[var(--accent-2)] inline-block"></span>
          Structural (INF, MOD, APP, DAT)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[var(--accent-3)] inline-block"></span>
          Procedural (RSK, DEV, CMP, IR)
        </span>
      </div>

      {/* Full Page Pop-up Modal View */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md p-4 sm:p-6 lg:p-8 flex flex-col justify-center items-center overflow-y-auto animate-fadeIn">
          <div className="bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] shadow-2xl p-6 w-full max-w-6xl flex flex-col my-auto max-h-[95vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--ink-faint)] mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[var(--accent)] animate-pulse shadow-[0_0_10px_var(--accent)]" />
                  <h2 className="text-base sm:text-lg font-syne font-extrabold text-[var(--ink)] uppercase tracking-tight">
                    12-Category Capability Spider Radar — Full Page View
                  </h2>
                </div>
                <p className="text-xs font-mono text-[var(--ink-muted)] mt-1">
                  Full interactive capability topology across all 12 CSA-AISMM security and governance domains.
                </p>
              </div>

              {/* Action Controls & Close Button */}
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                {/* Net Delta Pill */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius)] bg-[var(--surface-card)] border border-[var(--ink-faint)]">
                  <span className="text-[var(--ink-muted)]">Net Delta:</span>
                  <span
                    className={`font-bold ${
                      aggregateDelta.netDelta > 0
                        ? 'text-emerald-400'
                        : aggregateDelta.netDelta < 0
                        ? 'text-rose-400'
                        : 'text-[var(--ink)]'
                    }`}
                  >
                    {aggregateDelta.netDelta > 0 ? `▲ +${aggregateDelta.netDelta}` : `${aggregateDelta.netDelta}`}
                  </span>
                  <span className="text-[10px] text-[var(--ink-muted)]">
                    ({aggregateDelta.improvedCount} ▲ / {aggregateDelta.regressedCount} ▼)
                  </span>
                </div>

                {/* Snapshot Baseline */}
                <button
                  onClick={handleSaveCurrentAsBaseline}
                  className="px-3 py-1.5 rounded-[var(--radius)] bg-[var(--surface-card)] hover:bg-[var(--accent)] hover:text-[var(--bg)] text-[var(--ink)] border border-[var(--ink-faint)] transition flex items-center gap-1.5 font-semibold"
                  id="radar-modal-snapshot-btn"
                >
                  <span>📸</span>
                  <span>{snapshotFeedback || 'Snapshot Baseline'}</span>
                </button>

                {/* Print Button */}
                <button
                  onClick={() => window.print()}
                  className="action-outline-btn px-3 py-1.5 rounded-[var(--radius)] font-bold transition flex items-center gap-1.5"
                  id="radar-modal-print-btn"
                >
                  <span>🖨️</span>
                  <span>Print</span>
                </button>

                {/* Exit Fullscreen Button */}
                <button
                  onClick={() => setIsFullscreen(false)}
                  className="action-btn px-4 py-1.5 flex items-center gap-2 text-xs font-mono shadow-md"
                  title="Close Fullscreen (Esc)"
                  id="radar-modal-close-btn"
                >
                  <span>✕</span>
                  <span>Exit Fullscreen</span>
                  <span className="text-[10px] opacity-70 border border-current px-1 rounded">ESC</span>
                </button>
              </div>
            </div>

            {/* Target and Baseline Subheader */}
            <div className="flex flex-wrap items-center justify-between text-xs font-mono text-[var(--ink-muted)] mb-3 px-2">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-sm bg-[var(--accent)]/30 border border-[var(--accent)] inline-block" />
                  <span className="text-[var(--ink)] font-semibold">Current Assessment (Continuous Index)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-0.5 bg-amber-400 border-b border-dashed border-amber-400 inline-block" />
                  <span className="text-amber-300 font-medium">Target CMMI L{targetLevel}.0</span>
                </div>
              </div>
              <div className="text-[11px]">
                Active Baseline: <span className="text-[var(--ink)] font-bold">{prevMeta.label}</span> ({prevMeta.date})
              </div>
            </div>

            {/* Expanded Chart Container */}
            <div className="w-full h-[500px] sm:h-[580px] flex items-center justify-center relative my-2">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart
                  data={chartData}
                  margin={{ top: 30, right: 50, bottom: 30, left: 50 }}
                  outerRadius={isFullLabelsOn ? '75%' : '80%'}
                >
                  <PolarGrid
                    gridType="polygon"
                    stroke="var(--ink-faint)"
                    strokeOpacity={chartSpec.gridAlpha}
                    strokeDasharray={chartSpec.gridDash.length > 0 ? chartSpec.gridDash.join(' ') : undefined}
                  />

                  <PolarAngleAxis
                    dataKey="code"
                    tick={renderCustomAngleTick}
                  />

                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 5]}
                    tickCount={6}
                    stroke="var(--ink-muted)"
                    strokeOpacity={0.4}
                    tick={{ fill: 'var(--ink-muted)', fontSize: 11, fontFamily: "'Geist Mono', monospace" }}
                  />

                  <Tooltip content={<CustomTooltip />} />

                  {/* Target Outline */}
                  <Radar
                    name={`Target L${targetLevel}`}
                    dataKey="target"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    strokeDasharray="5 3"
                    fill="#f59e0b"
                    fillOpacity={0.06}
                    isAnimationActive={true}
                  />

                  {/* Current Maturity */}
                  <Radar
                    name="Achieved Maturity"
                    dataKey="score"
                    stroke="var(--accent)"
                    strokeWidth={chartSpec.lineWidth + 0.5}
                    fill="var(--accent)"
                    fillOpacity={chartSpec.gradient ? 0.4 : 0.2}
                    dot={<CustomDot />}
                    activeDot={<CustomActiveDot />}
                    isAnimationActive={true}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Domain Legend */}
            <div className="flex flex-wrap items-center justify-center gap-6 pt-3 border-t border-[var(--ink-faint)] text-xs font-mono text-[var(--ink-muted)]">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[var(--accent)] inline-block" />
                <span className="text-[var(--ink)] font-semibold">Foundational Domain:</span> GOV, ORG, IAM, MON
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[var(--accent-2)] inline-block" />
                <span className="text-[var(--ink)] font-semibold">Structural Domain:</span> INF, MOD, APP, DAT
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[var(--accent-3)] inline-block" />
                <span className="text-[var(--ink)] font-semibold">Procedural Domain:</span> RSK, DEV, CMP, IR
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

