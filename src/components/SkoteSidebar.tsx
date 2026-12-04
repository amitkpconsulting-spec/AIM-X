import React from 'react';
import { ActiveTab } from './NavigationHeader';

interface SkoteSidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  criticalGapsCount: number;
  evidenceCount: number;
  onOpenExecutiveDeck: () => void;
  onOpenReportModal: () => void;
  onOpenActivityLog: () => void;
  onOpenWizard: () => void;
  onOpenNistQuickWins: () => void;
  dbStatus: 'online' | 'checking' | 'offline';
}

export const SkoteSidebar: React.FC<SkoteSidebarProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed,
  criticalGapsCount,
  evidenceCount,
  onOpenExecutiveDeck,
  onOpenReportModal,
  onOpenActivityLog,
  onOpenWizard,
  onOpenNistQuickWins,
  dbStatus
}) => {
  return (
    <aside
      className={`bg-[var(--sidebar-dark)] text-[#c5c8d4] transition-all duration-300 flex flex-col shrink-0 z-30 select-none ${
        isCollapsed ? 'w-[70px]' : 'w-[250px]'
      }`}
      style={{ minHeight: '100vh' }}
    >
      {/* Brand Header */}
      <div className="h-[70px] flex items-center px-5 border-b border-white/10 bg-[var(--sidebar-dark)] justify-between">
        <div
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-3 cursor-pointer overflow-hidden"
        >
          {/* Logo Hexagon / Emblem in AstroVista Primary */}
          <div className="w-9 h-9 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white font-extrabold text-sm shadow-[0_0_12px_rgba(203,99,55,0.45)] shrink-0 font-syne tracking-tighter">
            AX
          </div>

          {!isCollapsed && (
            <div className="animate-fadeIn truncate">
              <div className="font-syne font-extrabold text-white text-base tracking-wider flex items-center gap-1.5">
                <span>AIM-X</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/10 text-[var(--primary)] border border-[var(--primary)]/30">
                  AI-GRC
                </span>
              </div>
              <div className="text-[10px] text-white/60 font-mono uppercase tracking-wider truncate">
                AI Maturity Index
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Menu List */}
      <div className="flex-1 overflow-y-auto py-4 space-y-6 text-xs font-sans no-scrollbar">
        {/* SECTION: MENU / DASHBOARDS */}
        <div className="space-y-1">
          {!isCollapsed && (
            <div className="px-5 text-[11px] font-bold text-white/40 uppercase tracking-wider">
              Menu
            </div>
          )}

          {/* Executive Dashboard */}
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3.5 px-5 py-2.5 transition text-left relative ${
              activeTab === 'dashboard'
                ? 'bg-white/10 text-white font-semibold'
                : 'text-[#c5c8d4] hover:text-white hover:bg-white/5'
            }`}
            title="Executive Dashboard"
          >
            {activeTab === 'dashboard' && (
              <span className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--primary)]" />
            )}
            <span className="text-base shrink-0">📊</span>
            {!isCollapsed && <span>Dashboard Overview</span>}
          </button>

          {/* AI Governance & EU AI Act */}
          <button
            onClick={() => setActiveTab('governance')}
            className={`w-full flex items-center gap-3.5 px-5 py-2.5 transition text-left relative ${
              activeTab === 'governance'
                ? 'bg-white/10 text-white font-semibold'
                : 'text-[#c5c8d4] hover:text-white hover:bg-white/5'
            }`}
            title="AI Governance & EU AI Act"
          >
            {activeTab === 'governance' && (
              <span className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--primary)]" />
            )}
            <span className="text-base shrink-0">⚖️</span>
            {!isCollapsed && (
              <div className="flex-1 flex items-center justify-between">
                <span>AI Governance</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-[var(--primary)]/20 text-[var(--primary)] font-bold border border-[var(--primary)]/30">
                  EU ACT
                </span>
              </div>
            )}
          </button>
        </div>

        {/* SECTION: ASSESSMENT & AUDIT */}
        <div className="space-y-1">
          {!isCollapsed && (
            <div className="px-5 text-[11px] font-bold text-white/40 uppercase tracking-wider">
              Assessment & Controls
            </div>
          )}

          {/* Full Assessment Quest */}
          <button
            onClick={() => setActiveTab('assessment')}
            className={`w-full flex items-center gap-3.5 px-5 py-2.5 transition text-left relative ${
              activeTab === 'assessment'
                ? 'bg-white/10 text-white font-semibold'
                : 'text-[#c5c8d4] hover:text-white hover:bg-white/5'
            }`}
            title="Compliance Quest (60 Controls)"
          >
            {activeTab === 'assessment' && (
              <span className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--primary)]" />
            )}
            <span className="text-base shrink-0">📝</span>
            {!isCollapsed && (
              <div className="flex-1 flex items-center justify-between">
                <span>Compliance Quest</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                  60
                </span>
              </div>
            )}
          </button>

          {/* Control Catalog Explorer */}
          <button
            onClick={() => setActiveTab('catalog')}
            className={`w-full flex items-center gap-3.5 px-5 py-2.5 transition text-left relative ${
              activeTab === 'catalog'
                ? 'bg-white/10 text-white font-semibold'
                : 'text-[#c5c8d4] hover:text-white hover:bg-white/5'
            }`}
            title="CSA Control Catalog"
          >
            {activeTab === 'catalog' && (
              <span className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--primary)]" />
            )}
            <span className="text-base shrink-0">📚</span>
            {!isCollapsed && <span>Control Catalog</span>}
          </button>

          {/* SMART Remediation Roadmap */}
          <button
            onClick={() => setActiveTab('gaps')}
            className={`w-full flex items-center gap-3.5 px-5 py-2.5 transition text-left relative ${
              activeTab === 'gaps'
                ? 'bg-white/10 text-white font-semibold'
                : 'text-[#c5c8d4] hover:text-white hover:bg-white/5'
            }`}
            title="SMART Remediation Roadmap"
          >
            {activeTab === 'gaps' && (
              <span className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--primary)]" />
            )}
            <span className="text-base shrink-0">🛡️</span>
            {!isCollapsed && (
              <div className="flex-1 flex items-center justify-between">
                <span>Remediation Gaps</span>
                {criticalGapsCount > 0 ? (
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-[var(--destructive)]/25 text-[var(--destructive)] font-bold border border-[var(--destructive)]/30">
                    {criticalGapsCount} Crit
                  </span>
                ) : (
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                    ✓
                  </span>
                )}
              </div>
            )}
          </button>

          {/* AI-Driven NIST AI RMF Quick Wins Accelerator */}
          <button
            onClick={onOpenNistQuickWins}
            className="w-full flex items-center gap-3.5 px-5 py-2.5 text-[#c5c8d4] hover:text-white hover:bg-white/5 transition text-left group"
            title="Launch AI-Driven NIST AI RMF Quick Wins Module"
          >
            <span className="text-base shrink-0 text-[var(--primary)] group-hover:scale-110 transition-transform">⚡</span>
            {!isCollapsed && (
              <div className="flex-1 flex items-center justify-between">
                <span className="font-semibold text-[var(--primary)]">NIST Quick Wins</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-[var(--primary)]/20 text-[var(--primary)] font-bold border border-[var(--primary)]/30 animate-pulse">
                  AI BOOST
                </span>
              </div>
            )}
          </button>

          {/* Organizational Context */}
          <button
            onClick={() => setActiveTab('orgContext')}
            className={`w-full flex items-center gap-3.5 px-5 py-2.5 transition text-left relative ${
              activeTab === 'orgContext'
                ? 'bg-white/10 text-white font-semibold'
                : 'text-[#c5c8d4] hover:text-white hover:bg-white/5'
            }`}
            title="Organizational Context"
          >
            {activeTab === 'orgContext' && (
              <span className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--primary)]" />
            )}
            <span className="text-base shrink-0">🏛️</span>
            {!isCollapsed && <span>Organization Scope</span>}
          </button>
        </div>

        {/* SECTION: ASSURANCE & BRIEFINGS */}
        <div className="space-y-1">
          {!isCollapsed && (
            <div className="px-5 text-[11px] font-bold text-white/40 uppercase tracking-wider">
              Assurance & Briefings
            </div>
          )}

          {/* Evidence Locker */}
          <button
            onClick={() => setActiveTab('evidence')}
            className={`w-full flex items-center gap-3.5 px-5 py-2.5 transition text-left relative ${
              activeTab === 'evidence'
                ? 'bg-white/10 text-white font-semibold'
                : 'text-[#c5c8d4] hover:text-white hover:bg-white/5'
            }`}
            title="Cryptographic Evidence Locker"
          >
            {activeTab === 'evidence' && (
              <span className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--primary)]" />
            )}
            <span className="text-base shrink-0">🔒</span>
            {!isCollapsed && (
              <div className="flex-1 flex items-center justify-between">
                <span>Evidence Locker</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-[var(--secondary)]/40 text-[var(--primary)] font-bold border border-[var(--primary)]/30">
                  {evidenceCount} SHA
                </span>
              </div>
            )}
          </button>

          {/* C-Suite Executive Presentation */}
          <button
            onClick={onOpenExecutiveDeck}
            className="w-full flex items-center gap-3.5 px-5 py-2.5 text-[#c5c8d4] hover:text-white hover:bg-white/5 transition text-left"
            title="CISO, CDO, DPO Executive Presentation Deck"
          >
            <span className="text-base shrink-0 text-[var(--primary)]">👑</span>
            {!isCollapsed && (
              <div className="flex-1 flex items-center justify-between">
                <span>Executive Deck</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-[var(--primary)]/20 text-[var(--primary)] font-bold border border-[var(--primary)]/30">
                  CISO/CDO
                </span>
              </div>
            )}
          </button>

          {/* Formal Audit Report */}
          <button
            onClick={onOpenReportModal}
            className="w-full flex items-center gap-3.5 px-5 py-2.5 text-[#c5c8d4] hover:text-white hover:bg-white/5 transition text-left"
            title="Generate Formal Audit Report"
          >
            <span className="text-base shrink-0">📄</span>
            {!isCollapsed && <span>Audit Report</span>}
          </button>
        </div>

        {/* SECTION: SYSTEM & OPERATIONS */}
        <div className="space-y-1">
          {!isCollapsed && (
            <div className="px-5 text-[11px] font-bold text-white/40 uppercase tracking-wider">
              System & Tools
            </div>
          )}

          {/* Server Health Console */}
          <button
            onClick={() => setActiveTab('health')}
            className={`w-full flex items-center gap-3.5 px-5 py-2.5 transition text-left relative ${
              activeTab === 'health'
                ? 'bg-white/10 text-white font-semibold'
                : 'text-[#c5c8d4] hover:text-white hover:bg-white/5'
            }`}
            title="Server & SQLite Health Console"
          >
            {activeTab === 'health' && (
              <span className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--primary)]" />
            )}
            <span className="text-base shrink-0">⚡</span>
            {!isCollapsed && (
              <div className="flex-1 flex items-center justify-between">
                <span>System Health</span>
                <span className={`w-2 h-2 rounded-full ${dbStatus === 'online' ? 'bg-emerald-400 shadow-[0_0_6px_#34d399]' : 'bg-[var(--destructive)]'}`} />
              </div>
            )}
          </button>

          {/* Activity Log */}
          <button
            onClick={onOpenActivityLog}
            className="w-full flex items-center gap-3.5 px-5 py-2.5 text-[#c5c8d4] hover:text-white hover:bg-white/5 transition text-left"
            title="View Immutable Activity Log"
          >
            <span className="text-base shrink-0">📜</span>
            {!isCollapsed && <span>Activity Log</span>}
          </button>

          {/* Setup Wizard */}
          <button
            onClick={onOpenWizard}
            className="w-full flex items-center gap-3.5 px-5 py-2.5 text-[#c5c8d4] hover:text-white hover:bg-white/5 transition text-left"
            title="Open Guided Onboarding Wizard"
          >
            <span className="text-base shrink-0">🚀</span>
            {!isCollapsed && <span>Setup Wizard</span>}
          </button>
        </div>
      </div>

      {/* Sidebar Footer User Card */}
      {!isCollapsed ? (
        <div className="p-4 border-t border-white/10 bg-black/20 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[var(--primary)] text-white font-bold flex items-center justify-center text-xs shrink-0 shadow">
            AV
          </div>
          <div className="truncate">
            <div className="text-xs font-semibold text-white truncate">Alex Vance</div>
            <div className="text-[10px] text-white/50 truncate">Lead Assessor / CISO</div>
          </div>
        </div>
      ) : (
        <div className="p-3 border-t border-white/10 bg-black/20 flex justify-center">
          <div className="w-8 h-8 rounded-full bg-[var(--primary)] text-white font-bold flex items-center justify-center text-xs shadow">
            AV
          </div>
        </div>
      )}
    </aside>
  );
};
