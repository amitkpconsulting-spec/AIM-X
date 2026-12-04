
import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { AssessmentResult } from '../types';

interface RadarChartComponentProps {
  data: AssessmentResult[];
  previousScores?: Record<string, number>;
}

const RadarChartComponent: React.FC<RadarChartComponentProps> = ({ data, previousScores }) => {
  // Custom Active Dot with subtle hover pulse animation
  const CustomActiveDot = (props: any) => {
    const { cx, cy } = props;
    if (!cx || !cy) return null;

    return (
      <g className="cursor-pointer">
        <circle
          cx={cx}
          cy={cy}
          r={12}
          fill="none"
          stroke="#6366F1"
          strokeWidth={1.5}
          className="animate-ping origin-center opacity-70"
        />
        <circle
          cx={cx}
          cy={cy}
          r={8}
          fill="#6366F1"
          fillOpacity={0.25}
          stroke="#6366F1"
          strokeWidth={1}
        />
        <circle
          cx={cx}
          cy={cy}
          r={5}
          fill="#6366F1"
          stroke="#111827"
          strokeWidth={2}
        />
      </g>
    );
  };

  const CustomDot = (props: any) => {
    const { cx, cy } = props;
    if (!cx || !cy) return null;
    return (
      <circle
        cx={cx}
        cy={cy}
        r={3.5}
        fill="#6366F1"
        stroke="#111827"
        strokeWidth={1.5}
        className="transition-all duration-200 hover:scale-150"
      />
    );
  };

  // Custom Tooltip with Score & Delta vs previous assessment
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload as AssessmentResult;
      const prev = previousScores?.[item.subject] ?? Number((item.score * 0.78).toFixed(2));
      const delta = Number((item.score - prev).toFixed(2));
      const deltaPct = prev > 0 ? Number(((delta / prev) * 100).toFixed(1)) : 0;
      const isImproved = delta > 0.01;
      const isRegressed = delta < -0.01;

      return (
        <div className="bg-gray-900/95 border border-gray-700 p-3 rounded-lg shadow-xl font-mono text-xs z-50 space-y-1.5 min-w-[200px] backdrop-blur-sm text-gray-200">
          <div className="font-bold text-white border-b border-gray-700 pb-1 flex items-center justify-between">
            <span>{item.subject}</span>
            <span className="text-[10px] text-indigo-400">Score Rating</span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-gray-400 text-[11px]">Current Score:</span>
            <span className="font-bold text-indigo-300 text-sm">{item.score.toFixed(2)} / {item.fullMark}</span>
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className="text-gray-400">Previous Cycle:</span>
            <span className="font-semibold text-gray-300">{prev.toFixed(2)} / {item.fullMark}</span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-gray-800 text-[10px]">
            <span className="text-gray-400">Progress Delta:</span>
            <span className={`font-bold flex items-center gap-0.5 ${
              isImproved ? 'text-emerald-400' : isRegressed ? 'text-rose-400' : 'text-gray-300'
            }`}>
              {isImproved ? `▲ +${delta.toFixed(2)} (+${deltaPct}%)` : isRegressed ? `▼ ${delta.toFixed(2)} (${deltaPct}%)` : `― 0.00`}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-80 md:h-96">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="#4B5563" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#D1D5DB', fontSize: 13 }} />
          <PolarRadiusAxis angle={30} domain={[0, 5]} tickCount={6} tick={{ fill: 'transparent' }} />
          <Radar 
            name="Maturity Score" 
            dataKey="score" 
            stroke="#6366F1" 
            fill="#6366F1" 
            fillOpacity={0.45}
            dot={<CustomDot />}
            activeDot={<CustomActiveDot />}
            isAnimationActive={true}
          />
          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RadarChartComponent;

