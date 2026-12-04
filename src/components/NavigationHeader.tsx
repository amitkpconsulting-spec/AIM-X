import React, { useState, useEffect } from 'react';
import { DeploymentType, OrganizationProfile } from '../types';
import { StorageService } from '../services/storageService';

export type ActiveTab = 'dashboard' | 'orgContext' | 'assessment' | 'governance' | 'catalog' | 'gaps' | 'evidence' | 'health' | 'report';

interface NavigationHeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  profile: OrganizationProfile;
  setProfile: (profile: OrganizationProfile) => void;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  onOpenReport: () => void;
  achievedLevel: number;
  continuousScore: number;
}

export const NavigationHeader: React.FC<NavigationHeaderProps> = ({
  activeTab,
  setActiveTab,
  profile,
  setProfile,
  onExportJSON,
  onImportJSON,
  onOpenReport,
  achievedLevel,
  continuousScore
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const tabsContainerRef = React.useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [dbStatus, setDbStatus] = useState<'online' | 'checking' | 'offline'>('online');
  const [dbSize, setDbSize] = useState<string>('240 KB');

  const checkScroll = React.useCallback(() => {
    if (tabsContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = tabsContainerRef.current;
      setCanScrollLeft(scrollLeft > 4);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 4);
    }
  }, []);

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [checkScroll]);

  const scrollTabs = (direction: 'left' | 'right') => {
    if (tabsContainerRef.current) {
      const scrollAmount = direction === 'left' ? -220 : 220;
      tabsContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      setTimeout(checkScroll, 250);
    }
  };

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const health = await StorageService.fetchHealth();
        if (health && health.database) {
          setDbStatus(health.database.status === 'online' ? 'online' : 'checking');
          setDbSize(health.database.fileSizeFormatted);
        }
      } catch (e) {
        setDbStatus('offline');
      }
    };
    checkStatus();
    const timer = setInterval(checkStatus, 8000);
    return () => clearInterval(timer);
  }, []);

  const handleScopeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setProfile({
      ...profile,
      deploymentScope: e.target.value as DeploymentType
    });
  };

  const handleTargetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setProfile({
      ...profile,
      targetCMMILevel: parseInt(e.target.value, 10)
    });
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImportJSON(e.target.files[0]);
    }
  };

  const tabs: { id: ActiveTab; label: string; shortLabel: string; icon: string }[] = [
    { id: 'dashboard', label: 'Executive Dashboard', shortLabel: 'Dashboard', icon: '📊' },
    { id: 'orgContext', label: 'Organizational Context', shortLabel: 'Context', icon: '🏛️' },
    { id: 'assessment', label: 'Questionnaire & Assessment', shortLabel: 'Quest', icon: '📝' },
    { id: 'governance', label: 'AI Governance Co-Pilot', shortLabel: 'Governance', icon: '⚖️' },
    { id: 'catalog', label: '12-Category Catalog', shortLabel: 'Catalog', icon: '📚' },
    { id: 'gaps', label: 'Gap Analysis & Roadmap', shortLabel: 'Roadmap', icon: '🎯' },
    { id: 'evidence', label: 'Evidence Locker (SHA-256)', shortLabel: 'Evidence', icon: '🔒' },
    { id: 'health', label: 'Server & DB Health Console', shortLabel: 'Health', icon: '🖥️' }
  ];

  return (
    <header className="bg-[var(--surface)]/90 backdrop-blur-md border-b border-[var(--ink-faint)] sticky top-0 z-40 shadow-sm" id="main-navigation-header">
      {/* Top Console Banner */}
      <div className="w-full px-4 sm:px-6 xl:px-10 py-3 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand & Technical Engine Badge */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <button
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-3 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-[var(--radius)] transition-opacity hover:opacity-95"
            title="Return to Home / Default Launching Dashboard"
            id="header-home-brand-btn"
          >
            <div className="w-9 h-9 rounded-[var(--radius)] bg-[var(--accent)] text-[var(--bg)] flex items-center justify-center font-syne font-extrabold text-base shadow-[0_0_12px_var(--accent)] group-hover:scale-105 transition-transform">
              AI
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-syne font-extrabold text-[var(--ink)] tracking-tight uppercase group-hover:text-[var(--accent)] transition-colors cursor-pointer">
                  CSA-AISMM <span className="text-[var(--accent)]">3.0</span>
                </h1>
              </div>
              <p className="text-[10px] sm:text-[11px] font-mono tracking-wider text-[var(--ink-muted)] flex items-center gap-1.5">
                <span className="font-bold text-[var(--accent)] normal-case">by Technoscope</span>
                <span className="opacity-40">//</span>
                <span className="uppercase text-[10px]">Verification Engine</span>
              </p>
            </div>
          </button>
        </div>

        {/* Global Controls & Status (Right Top Corner) */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono w-full md:w-auto justify-end">
          {/* Reactive Server & DB Health Indicator Pill */}
          <button
            onClick={() => setActiveTab('health')}
            className={`flex items-center rounded-[var(--radius)] border px-2.5 py-1 gap-1.5 transition text-[11px] font-bold ${
              dbStatus === 'online'
                ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-400 hover:bg-emerald-900/50 shadow-sm'
                : dbStatus === 'checking'
                ? 'bg-amber-950/70 border-amber-500/50 text-amber-300 hover:bg-amber-900/50'
                : 'bg-rose-950/80 border-rose-600 text-rose-300 hover:bg-rose-900/60'
            }`}
            title={`Server & SQLite Engine Health: ${
              dbStatus === 'online'
                ? `Operational & Healthy (${dbSize})`
                : dbStatus === 'checking'
                ? 'Checking Connection...'
                : 'Service Issues / Disconnected'
            } — Click to open Health Console`}
            id="server-health-status-btn"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                dbStatus === 'online'
                  ? 'bg-emerald-400 animate-pulse shadow-[0_0_8px_#10b981]'
                  : dbStatus === 'checking'
                  ? 'bg-amber-400 animate-pulse shadow-[0_0_6px_#f59e0b]'
                  : 'bg-rose-500 shadow-[0_0_8px_#f43f5e]'
              }`}
            />
            <span className="uppercase tracking-wider">
              {dbStatus === 'online' ? 'Server OK' : dbStatus === 'checking' ? 'Server Sync' : 'Server Issue'}
            </span>
          </button>

          {/* Sector Badge Button */}
          <button
            onClick={() => setActiveTab('orgContext')}
            className={`flex items-center rounded-[var(--radius)] border px-2.5 py-1 gap-1.5 transition text-[11px] ${
              activeTab === 'orgContext'
                ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
                : 'bg-[var(--bg)] hover:border-[var(--accent)] text-[var(--ink)] border-[var(--ink-faint)]'
            }`}
            title={`Click to view Organizational Context & Sector Defaults (${profile.industrySector || 'Banking & Financial Services'})`}
            id="industry-header-btn"
          >
            <span>🏛️</span>
            <span className="font-semibold uppercase">Sector Defaults</span>
          </button>

          {/* Quick Metrics Badge */}
          <div className="flex items-center bg-[var(--bg)] rounded-[var(--radius)] border border-[var(--ink-faint)] px-2 py-1 gap-2 text-[11px]">
            <span className="text-[var(--ink-muted)]">CMMI:</span>
            <span className="font-bold text-[var(--accent)] px-1 py-0.2 rounded bg-[var(--accent)]/10">
              L{achievedLevel}
            </span>
            <span className="text-[var(--ink-faint)]">|</span>
            <span className="text-[var(--ink-muted)]">SCORE:</span>
            <span className="font-bold text-[var(--ink)]">{continuousScore.toFixed(2)}</span>
          </div>

          {/* Scope Selector */}
          <div className="hidden lg:flex items-center bg-[var(--bg)] rounded-[var(--radius)] border border-[var(--ink-faint)] px-2 py-1 gap-1 text-[11px]">
            <span className="text-[var(--ink-muted)]">SCOPE:</span>
            <select
              id="scope-select"
              value={profile.deploymentScope}
              onChange={handleScopeChange}
              className="bg-transparent text-[var(--ink)] font-mono font-semibold focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-[var(--surface)] text-[var(--ink)]">All (Complete)</option>
              <option value="Self-Hosted" className="bg-[var(--surface)] text-[var(--ink)]">Self-Hosted</option>
              <option value="PaaS" className="bg-[var(--surface)] text-[var(--ink)]">PaaS</option>
              <option value="API/SaaS" className="bg-[var(--surface)] text-[var(--ink)]">API/SaaS</option>
            </select>
          </div>

          {/* Target Level */}
          <div className="hidden lg:flex items-center bg-[var(--bg)] rounded-[var(--radius)] border border-[var(--ink-faint)] px-2 py-1 gap-1 text-[11px]">
            <span className="text-[var(--ink-muted)]">TARGET:</span>
            <select
              id="target-select"
              value={profile.targetCMMILevel}
              onChange={handleTargetChange}
              className="bg-transparent text-amber-400 font-mono font-bold focus:outline-none cursor-pointer"
            >
              <option value="2" className="bg-[var(--surface)] text-[var(--ink)]">L2</option>
              <option value="3" className="bg-[var(--surface)] text-[var(--ink)]">L3</option>
              <option value="4" className="bg-[var(--surface)] text-[var(--ink)]">L4</option>
              <option value="5" className="bg-[var(--surface)] text-[var(--ink)]">L5</option>
            </select>
          </div>

          {/* Action Button: Audit Report */}
          <button
            onClick={onOpenReport}
            className="action-btn py-1 px-2.5 text-[11px]"
            id="open-report-btn"
          >
            Report
          </button>

          {/* JSON Export & Import */}
          <div className="hidden sm:flex items-center gap-1">
            <button
              onClick={onExportJSON}
              className="action-outline-btn py-1 px-2 text-[10px]"
              title="Export Assessment as JSON"
              id="export-json-btn"
            >
              JSON ↓
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileImport}
              accept=".json"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="action-outline-btn py-1 px-2 text-[10px]"
              title="Import Assessment JSON"
              id="import-json-btn"
            >
              JSON ↑
            </button>
          </div>
        </div>
      </div>

      {/* Tabs Navigation Bar with Scroll Buttons on both sides */}
      <div className="border-t border-[var(--ink-faint)] bg-[var(--surface)] relative" id="header-tabs-navigation-wrapper">
        <div className="w-full px-2 sm:px-6 xl:px-10 flex items-center gap-1">
          {/* Left Scroll Button */}
          <button
            onClick={() => scrollTabs('left')}
            className={`w-7 h-7 flex-shrink-0 flex items-center justify-center text-sm font-mono font-bold transition rounded-[var(--radius)] border ${
              canScrollLeft
                ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent)]/10 hover:bg-[var(--accent)]/20 cursor-pointer shadow-sm'
                : 'border-transparent text-[var(--ink-faint)] opacity-30 cursor-not-allowed'
            }`}
            disabled={!canScrollLeft}
            title="Scroll tabs left (‹)"
            id="nav-tabs-scroll-left-btn"
          >
            ‹
          </button>

          {/* Scrollable Tabs List */}
          <div
            ref={tabsContainerRef}
            onScroll={checkScroll}
            className="flex-1 flex overflow-x-auto no-scrollbar scroll-smooth gap-1 py-0.5"
          >
            {tabs.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 sm:px-4 py-2 text-[11px] sm:text-xs font-mono font-semibold uppercase tracking-wider whitespace-nowrap transition flex items-center gap-1.5 flex-shrink-0 ${
                    isActive
                      ? 'border-t-2 border-[var(--accent)] text-[var(--accent)] bg-[var(--surface-card)] font-bold'
                      : 'border-t-2 border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--ink-faint)]'
                  }`}
                  id={`nav-tab-${tab.id}`}
                >
                  <span>{tab.icon}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  {tab.id === 'health' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse ml-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Scroll Button */}
          <button
            onClick={() => scrollTabs('right')}
            className={`w-7 h-7 flex-shrink-0 flex items-center justify-center text-sm font-mono font-bold transition rounded-[var(--radius)] border ${
              canScrollRight
                ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent)]/10 hover:bg-[var(--accent)]/20 cursor-pointer shadow-sm'
                : 'border-transparent text-[var(--ink-faint)] opacity-30 cursor-not-allowed'
            }`}
            disabled={!canScrollRight}
            title="Scroll tabs right (›)"
            id="nav-tabs-scroll-right-btn"
          >
            ›
          </button>
        </div>
      </div>
    </header>
  );
};
