import React from 'react';

export const SkoteFooter: React.FC = () => {
  return (
    <footer className="h-[60px] bg-[var(--card)] border-t border-[var(--border)] px-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--muted-foreground)] shrink-0 font-sans">
      <div className="flex items-center gap-2">
        <span>2026 © AIM-X (AI Maturity Index).</span>
        <span className="hidden sm:inline">•</span>
        <span className="hidden sm:inline">CSA-AISMM 3.0 × CMMI v3.0 Enterprise Architecture</span>
      </div>

      <div className="flex items-center gap-3">
        <span>
          Developed by{' '}
          <a
            href="https://www.technoscope.co.in"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--primary)] font-semibold hover:underline"
          >
            Technoscope Pandey
          </a>
        </span>
        <span>•</span>
        <span className="text-emerald-500 font-semibold">AIR-GAPPED VERIFIED</span>
      </div>
    </footer>
  );
};
