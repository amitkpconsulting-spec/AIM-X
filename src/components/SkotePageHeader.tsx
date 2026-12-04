import React from 'react';
import { ActiveTab } from './NavigationHeader';

interface SkotePageHeaderProps {
  activeTab: ActiveTab;
  onOpenExecutiveDeck: () => void;
  onOpenReportModal: () => void;
  onOpenActivityLog?: () => void;
  onNavigateToTab?: (tab: ActiveTab) => void;
  onOpenNistQuickWins?: () => void;
}

const TAB_TITLES: Record<ActiveTab, { title: string; breadcrumb: string; subtitle: string }> = {
  dashboard: {
    title: 'AIM-X Executive Dashboard & 5×5 Risk Matrix',
    breadcrumb: 'AIM-X (AI Maturity Index) / Dashboards / Executive Overview',
    subtitle: 'Consolidated security maturity analytics, strict CMMI gating, and gap risk heatmaps.'
  },
  orgContext: {
    title: 'Organizational Profile & Regulatory Scope',
    breadcrumb: 'AIM-X (AI Maturity Index) / Governance / Organizational Context',
    subtitle: 'System boundaries, regulatory frameworks, jurisdiction, and target CMMI level.'
  },
  assessment: {
    title: 'CSA-AISMM Compliance Questionnaire',
    breadcrumb: 'AIM-X (AI Maturity Index) / Assessments / Control Verification',
    subtitle: 'Comprehensive control evaluation across all 12 domains for Levels 2 through 5.'
  },
  governance: {
    title: 'AI Governance & Statutory Compliance Co-Pilot',
    breadcrumb: 'AIM-X (AI Maturity Index) / Governance / EU AI Act & ISO 42001',
    subtitle: 'Deterministic alignment for EU AI Act Annex IV, ISO/IEC 42001, and NIST AI RMF.'
  },
  catalog: {
    title: 'CSA-AISMM Control Catalog Explorer',
    breadcrumb: 'AIM-X (AI Maturity Index) / Controls / Catalog Explorer',
    subtitle: 'Searchable repository of all security, privacy, and governance specifications.'
  },
  gaps: {
    title: 'SMART Remediation Roadmap & Gap Backlog',
    breadcrumb: 'AIM-X (AI Maturity Index) / Remediation / Action Plan',
    subtitle: 'Risk-prioritized backlog with smart guidance and Azure DevOps / Jira export.'
  },
  evidence: {
    title: 'Cryptographic Evidence Locker',
    breadcrumb: 'AIM-X (AI Maturity Index) / Assurance / SHA-256 Vault',
    subtitle: 'Air-gapped verification locker with immutable cryptographic hash verification.'
  },
  health: {
    title: 'Server & SQLite Database Health Console',
    breadcrumb: 'AIM-X (AI Maturity Index) / System / SQLite Engine',
    subtitle: 'Real-time telemetry, memory utilization, table statistics, and optimization.'
  },
  report: {
    title: 'Audit & Compliance Reports',
    breadcrumb: 'AIM-X (AI Maturity Index) / Reports / Formal Audit',
    subtitle: 'Generate and export audit-ready PDF, CSV, and C-Suite executive briefing reports.'
  }
};

export const SkotePageHeader: React.FC<SkotePageHeaderProps> = ({
  activeTab,
  onOpenExecutiveDeck,
  onOpenReportModal,
  onOpenActivityLog,
  onOpenNistQuickWins
}) => {
  const meta = TAB_TITLES[activeTab] || TAB_TITLES.dashboard;

  return (
    <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div className="text-[11px] font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1 font-mono">
          {meta.breadcrumb}
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)] tracking-tight">
          {meta.title}
        </h1>
        <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
          {meta.subtitle}
        </p>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap">
        {onOpenNistQuickWins && (
          <button
            onClick={onOpenNistQuickWins}
            className="px-3.5 py-2 rounded bg-[var(--primary)] hover:bg-[var(--accent-hover)] text-[var(--primary-foreground)] font-bold text-xs shadow-sm transition active:scale-95 flex items-center gap-1.5"
            title="Launch AI-Driven NIST AI RMF Quick Wins Module"
          >
            <span>⚡</span>
            <span>NIST Quick Wins</span>
          </button>
        )}

        <button
          onClick={onOpenExecutiveDeck}
          className="px-3.5 py-2 rounded bg-[var(--secondary)] hover:opacity-90 text-[var(--secondary-foreground)] font-bold text-xs shadow-sm transition active:scale-95 flex items-center gap-1.5"
          title="Open CISO, CDO, and DPO Executive Summary Presentation"
        >
          <span>🏛️</span>
          <span>Executive Deck</span>
        </button>

        <button
          onClick={onOpenReportModal}
          className="px-3 py-2 rounded bg-[var(--card)] hover:bg-[var(--background)] text-[var(--foreground)] border border-[var(--border)] font-semibold text-xs transition flex items-center gap-1.5 shadow-sm"
          title="Download Formal Audit Report"
        >
          <span>📥</span>
          <span>Audit Report</span>
        </button>

        {onOpenActivityLog && (
          <button
            onClick={onOpenActivityLog}
            className="px-3 py-2 rounded bg-[var(--card)] hover:bg-[var(--background)] text-[var(--foreground)] border border-[var(--border)] font-semibold text-xs transition flex items-center gap-1.5 shadow-sm"
            title="View Activity Logs"
          >
            <span>📜</span>
            <span className="hidden sm:inline">Log</span>
          </button>
        )}
      </div>
    </div>
  );
};
