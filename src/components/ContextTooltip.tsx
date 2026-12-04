import React, { useState, useRef, useEffect, useCallback } from 'react';

export interface ContextTooltipProps {
  title: string;
  content: string;
  formula?: string;
  rule?: string;
  badge?: string;
  badgeColor?: 'accent' | 'emerald' | 'amber' | 'rose' | 'slate';
  position?: 'top' | 'bottom' | 'left' | 'right';
  children?: React.ReactNode;
  inlineIcon?: boolean;
  className?: string;
}

export const ContextTooltip: React.FC<ContextTooltipProps> = ({
  title,
  content,
  formula,
  rule,
  badge,
  badgeColor = 'accent',
  position = 'top',
  children,
  inlineIcon = false,
  className = ''
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    actualPosition: 'top' | 'bottom';
    arrowLeft: number;
  }>({
    top: 0,
    left: 0,
    actualPosition: 'top',
    arrowLeft: 140
  });

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipWidth = Math.min(320, window.innerWidth - 24);
    const tooltipEstHeight = 190; // estimated maximum height

    // Calculate horizontal center
    const triggerCenterX = triggerRect.left + triggerRect.width / 2;
    let targetLeft = triggerCenterX - tooltipWidth / 2;

    // Clamp horizontally to stay inside viewport with 12px margin
    const minLeft = 12;
    const maxLeft = window.innerWidth - tooltipWidth - 12;
    targetLeft = Math.max(minLeft, Math.min(targetLeft, maxLeft));

    // Arrow pointer relative to tooltip box
    const arrowX = Math.max(16, Math.min(triggerCenterX - targetLeft, tooltipWidth - 16));

    // Vertical placement & auto-flip if near top edge
    let actualPos: 'top' | 'bottom' = position === 'bottom' ? 'bottom' : 'top';
    let targetTop = 0;

    if (actualPos === 'top') {
      if (triggerRect.top < tooltipEstHeight + 16) {
        actualPos = 'bottom'; // flip down if too close to viewport top
      }
    } else {
      if (triggerRect.bottom + tooltipEstHeight + 16 > window.innerHeight && triggerRect.top > tooltipEstHeight + 16) {
        actualPos = 'top'; // flip up if too close to viewport bottom
      }
    }

    if (actualPos === 'top') {
      targetTop = triggerRect.top - 8;
    } else {
      targetTop = triggerRect.bottom + 8;
    }

    setCoords({
      top: targetTop,
      left: targetLeft,
      actualPosition: actualPos,
      arrowLeft: arrowX
    });
  }, [position]);

  useEffect(() => {
    if (isVisible) {
      updatePosition();
      const handleScrollOrResize = () => updatePosition();
      window.addEventListener('scroll', handleScrollOrResize, true);
      window.addEventListener('resize', handleScrollOrResize);
      return () => {
        window.removeEventListener('scroll', handleScrollOrResize, true);
        window.removeEventListener('resize', handleScrollOrResize);
      };
    }
  }, [isVisible, updatePosition]);

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node) &&
        tooltipRef.current &&
        !tooltipRef.current.contains(e.target as Node)
      ) {
        setIsVisible(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsVisible(false);
      }
    };

    if (isVisible) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isVisible]);

  const getBadgeStyle = () => {
    switch (badgeColor) {
      case 'emerald':
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40';
      case 'amber':
        return 'bg-amber-950/80 text-amber-300 border-amber-500/40';
      case 'rose':
        return 'bg-rose-950/80 text-rose-300 border-rose-500/40';
      case 'slate':
        return 'bg-slate-800 text-slate-200 border-slate-600';
      case 'accent':
      default:
        return 'bg-[var(--accent)]/15 text-[var(--accent)] border-[var(--accent)]/40';
    }
  };

  return (
    <div
      ref={triggerRef}
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => {
        setIsVisible(true);
        updatePosition();
      }}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => {
        setIsVisible(true);
        updatePosition();
      }}
      onBlur={() => setIsVisible(false)}
      tabIndex={0}
      role="button"
      aria-haspopup="dialog"
      aria-expanded={isVisible}
    >
      {/* Trigger element */}
      {children}

      {/* Optional inline info icon pill */}
      {inlineIcon && (
        <span
          className="ml-1.5 inline-flex items-center justify-center w-3.5 h-3.5 rounded-full text-[9px] font-mono font-bold bg-[var(--ink-faint)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--bg)] transition cursor-help border border-[var(--ink-faint)]"
          title="Click or hover for CMMI guidance"
        >
          i
        </span>
      )}

      {/* Floating Popover Tooltip using Fixed Positioning to prevent clipping and page spill */}
      {isVisible && (
        <div
          ref={tooltipRef}
          role="tooltip"
          style={{
            position: 'fixed',
            top: coords.actualPosition === 'top' ? undefined : `${coords.top}px`,
            bottom: coords.actualPosition === 'top' ? `${window.innerHeight - coords.top}px` : undefined,
            left: `${coords.left}px`,
            maxWidth: 'calc(100vw - 24px)',
            width: '320px',
            zIndex: 99999
          }}
          className="p-3.5 rounded-[var(--radius)] bg-[var(--surface)] border border-[var(--border,var(--ink-faint))] text-[var(--ink)] shadow-2xl font-mono text-xs backdrop-blur-md animate-fadeIn pointer-events-auto select-none"
        >
          {/* Header with Title and Badge */}
          <div className="flex items-start justify-between gap-2 pb-2 border-b border-[var(--ink-faint)] mb-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[var(--accent)] text-sm shrink-0">💡</span>
              <span className="font-bold font-syne text-[var(--ink)] text-xs tracking-tight truncate">
                {title}
              </span>
            </div>
            {badge && (
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider shrink-0 ${getBadgeStyle()}`}>
                {badge}
              </span>
            )}
          </div>

          {/* Main Description Content */}
          <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed font-sans font-normal mb-2">
            {content}
          </p>

          {/* Optional Formula / Gating Calculation */}
          {formula && (
            <div className="bg-[var(--surface-card)] p-2 rounded-[calc(var(--radius)/2)] border border-[var(--ink-faint)] text-[10px] text-[var(--ink)] space-y-0.5 mb-1.5">
              <span className="text-[9px] uppercase tracking-wider text-[var(--accent)] font-bold block">
                Calculation Formula:
              </span>
              <span className="font-mono text-[var(--accent)]">{formula}</span>
            </div>
          )}

          {/* Optional Rule / CMMI Benchmark */}
          {rule && (
            <div className="bg-[var(--accent)]/10 p-2 rounded-[calc(var(--radius)/2)] border border-[var(--accent)]/30 text-[10px] text-[var(--ink)] space-y-0.5">
              <span className="text-[9px] uppercase tracking-wider text-[var(--accent)] font-bold block">
                CMMI Benchmark Rule:
              </span>
              <span className="font-sans text-[var(--ink)]">{rule}</span>
            </div>
          )}

          {/* Dynamic Arrow Indicator */}
          <div
            style={{
              left: `${coords.arrowLeft}px`,
              [coords.actualPosition === 'top' ? 'top' : 'bottom']: '100%'
            }}
            className={`absolute w-0 h-0 -translate-x-1/2 pointer-events-none ${
              coords.actualPosition === 'top'
                ? 'border-t-[var(--surface)] border-t-[6px] border-x-transparent border-x-[6px] border-b-0'
                : 'border-b-[var(--surface)] border-b-[6px] border-x-transparent border-x-[6px] border-t-0 -top-[6px]'
            }`}
          />
        </div>
      )}
    </div>
  );
};
