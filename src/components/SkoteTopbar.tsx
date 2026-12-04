import React, { useState, useEffect } from 'react';
import { DeploymentType, OrganizationProfile } from '../types';
import { StorageService } from '../services/storageService';
import { ThemeService, ThemeMode } from '../services/themeService';

interface SkoteTopbarProps {
  onToggleSidebar: () => void;
  isSidebarCollapsed: boolean;
  profile: OrganizationProfile;
  setProfile: (profile: OrganizationProfile) => void;
  criticalGapsCount: number;
  onOpenExecutiveDeck: () => void;
  onOpenReportModal: () => void;
  onOpenActivityLog: () => void;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  onNavigateToTab: (tab: any) => void;
  onOpenNistQuickWins?: () => void;
}

export const SkoteTopbar: React.FC<SkoteTopbarProps> = ({
  onToggleSidebar,
  profile,
  setProfile,
  criticalGapsCount,
  onOpenExecutiveDeck,
  onOpenReportModal,
  onOpenActivityLog,
  onExportJSON,
  onImportJSON,
  onNavigateToTab,
  onOpenNistQuickWins
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [dbStatus, setDbStatus] = useState<'online' | 'checking' | 'offline'>('online');
  const [dbSize, setDbSize] = useState<string>('240 KB');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => ThemeService.getConfig().mode);

  useEffect(() => {
    return ThemeService.subscribe(cfg => setThemeMode(cfg.mode));
  }, []);

  // Poll SQLite server health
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
    const timer = setInterval(checkStatus, 10000);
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

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <header className="h-[70px] bg-[var(--card)] border-b border-[var(--border)] px-4 sm:px-6 flex items-center justify-between z-20 shrink-0 select-none shadow-sm">
      {/* Left Area: Toggle & Search & Quick links */}
      <div className="flex items-center gap-3 md:gap-4 flex-1 max-w-xl">
        {/* Sidebar Hamburger */}
        <button
          onClick={onToggleSidebar}
          className="w-9 h-9 rounded flex items-center justify-center text-[var(--foreground)] hover:bg-[var(--background)] hover:text-[var(--primary)] transition text-lg"
          title="Toggle Navigation Sidebar"
          id="skote-sidebar-toggle"
        >
          ☰
        </button>

        {/* Global Search Bar */}
        <div className="relative w-full max-w-xs hidden sm:block">
          <span className="absolute left-3 top-2.5 text-xs text-[var(--muted-foreground)]">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search controls, threats, MITRE..."
            className="w-full pl-8 pr-3 py-1.5 rounded-full bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:bg-[var(--card)] focus:outline-none focus:border-[var(--primary)] transition"
          />
        </div>

        {/* Quick Mega Links */}
        <div className="hidden lg:flex items-center gap-1.5 text-xs font-semibold">
          <button
            onClick={onOpenExecutiveDeck}
            className="px-2.5 py-1 rounded text-[var(--foreground)] hover:text-[var(--primary)] hover:bg-[var(--background)] transition flex items-center gap-1"
          >
            <span>👑</span>
            <span>Executive Deck</span>
          </button>
          <button
            onClick={() => onNavigateToTab('dashboard')}
            className="px-2.5 py-1 rounded text-[var(--foreground)] hover:text-[var(--primary)] hover:bg-[var(--background)] transition flex items-center gap-1"
          >
            <span>🔥</span>
            <span>Risk Heatmap</span>
          </button>
          {onOpenNistQuickWins && (
            <button
              onClick={onOpenNistQuickWins}
              className="px-2.5 py-1 rounded bg-[var(--primary)]/10 text-[var(--primary)] hover:bg-[var(--primary)]/20 transition flex items-center gap-1 font-bold border border-[var(--primary)]/20"
              title="Launch AI-Driven NIST AI RMF Quick Wins Module"
            >
              <span>⚡</span>
              <span>Quick Wins</span>
            </button>
          )}
        </div>
      </div>

      {/* Right Area: Controls, Status & User Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Scope Selector */}
        <div className="hidden xl:flex items-center gap-1.5 text-xs text-[var(--foreground)]">
          <span className="text-[var(--muted-foreground)] font-semibold text-[11px] uppercase">Scope:</span>
          <select
            value={profile.deploymentScope || 'All'}
            onChange={handleScopeChange}
            className="bg-[var(--background)] border border-[var(--border)] rounded px-2 py-1 text-xs font-semibold text-[var(--foreground)] focus:outline-none cursor-pointer"
          >
            <option value="All">All Deployments</option>
            <option value="Cloud/SaaS">Cloud / SaaS API</option>
            <option value="Internal On-Prem">Internal On-Prem</option>
            <option value="Edge / Embedded AI">Edge / Embedded</option>
            <option value="Hybrid Frontier">Hybrid Multi-Cloud</option>
          </select>
        </div>

        {/* Target CMMI Level Selector */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-[var(--foreground)]">
          <span className="text-[var(--muted-foreground)] font-semibold text-[11px] uppercase">Goal:</span>
          <select
            value={profile.targetCMMILevel || 3}
            onChange={handleTargetChange}
            className="bg-[var(--background)] border border-[var(--border)] rounded px-2 py-1 text-xs font-bold text-[var(--primary)] focus:outline-none cursor-pointer"
          >
            <option value={1}>L1 Initial</option>
            <option value={2}>L2 Managed</option>
            <option value={3}>L3 Defined (Standard)</option>
            <option value={4}>L4 Quant-Managed</option>
            <option value={5}>L5 Optimizing</option>
          </select>
        </div>

        {/* SQLite Database Status indicator */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--background)] border border-[var(--border)] text-[11px] font-mono text-[var(--muted-foreground)]">
          <span className={`w-2 h-2 rounded-full ${dbStatus === 'online' ? 'bg-emerald-500 shadow-[0_0_6px_#10b981]' : 'bg-[var(--destructive)]'}`} />
          <span className="font-semibold text-[var(--foreground)]">{dbStatus === 'online' ? 'SQLite Online' : 'Offline'}</span>
          <span className="text-[var(--muted-foreground)]">({dbSize})</span>
        </div>

        {/* Notifications Bell Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
            className="w-9 h-9 rounded-full hover:bg-[var(--background)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--primary)] transition relative"
            title="Notifications & GRC Alerts"
          >
            <span className="text-base">🔔</span>
            {criticalGapsCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[var(--destructive)] text-white text-[9px] font-bold flex items-center justify-center">
                {criticalGapsCount}
              </span>
            )}
          </button>

          {isNotificationOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-xl p-3 z-50 animate-fadeIn text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
                <span className="font-bold text-[var(--foreground)]">Security &amp; Gap Alerts</span>
                <span className="text-[10px] font-bold text-[var(--primary)] cursor-pointer" onClick={() => setIsNotificationOpen(false)}>Close</span>
              </div>
              <div className="py-2 space-y-2">
                {criticalGapsCount > 0 ? (
                  <div className="p-2 rounded bg-[var(--destructive)]/10 border border-[var(--destructive)]/30 flex items-start gap-2">
                    <span className="text-[var(--destructive)] font-bold text-sm">⚠️</span>
                    <div>
                      <div className="font-bold text-[var(--foreground)]">{criticalGapsCount} Critical Gaps Pending</div>
                      <div className="text-[10px] text-[var(--muted-foreground)] mt-0.5">Application Security and Model weights require immediate remediation before stage-gate pass.</div>
                    </div>
                  </div>
                ) : (
                  <div className="p-2 text-center text-[var(--muted-foreground)] text-xs">No active critical blockers.</div>
                )}
                <div className="p-2 rounded bg-[var(--background)] border border-[var(--border)] flex items-start gap-2">
                  <span className="text-[var(--primary)] font-bold text-sm">ℹ️</span>
                  <div>
                    <div className="font-bold text-[var(--foreground)]">Audit Trail Active</div>
                    <div className="text-[10px] text-[var(--muted-foreground)] mt-0.5">SQLite transactions cryptographically verified and recorded.</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Theme Mode Toggle Button (AstroVista Dark / Light) */}
        <button
          type="button"
          onClick={() => ThemeService.toggleMode()}
          className="w-9 h-9 rounded-full hover:bg-[var(--background)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--primary)] transition text-sm cursor-pointer"
          title={themeMode === 'dark' ? 'Switch to AstroVista Light Mode' : 'Switch to AstroVista Dark Mode'}
          id="skote-theme-mode-toggle"
        >
          {themeMode === 'dark' ? '☀️' : '🌙'}
        </button>

        {/* Fullscreen Button */}
        <button
          onClick={toggleFullscreen}
          className="w-9 h-9 rounded-full hover:bg-[var(--background)] hidden sm:flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--primary)] transition text-sm"
          title="Toggle Fullscreen"
        >
          ⛶
        </button>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[var(--background)] transition"
          >
            <div className="w-8 h-8 rounded-full bg-[var(--primary)] text-white font-bold flex items-center justify-center text-xs shadow-sm">
              AV
            </div>
            <div className="text-left hidden lg:block leading-tight">
              <div className="text-xs font-bold text-[var(--foreground)]">{profile.assessorName || 'Alex Vance'}</div>
              <div className="text-[10px] text-[var(--muted-foreground)]">CISO / Assessor</div>
            </div>
            <span className="text-[10px] text-[var(--muted-foreground)]">▼</span>
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-xl p-1.5 z-50 animate-fadeIn text-xs">
              <div className="px-3 py-2 border-b border-[var(--border)]">
                <div className="font-bold text-[var(--foreground)]">{profile.orgName}</div>
                <div className="text-[10px] text-[var(--muted-foreground)]">{profile.industrySector} • {profile.region}</div>
              </div>

              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  onOpenReportModal();
                }}
                className="w-full text-left px-3 py-2 rounded hover:bg-[var(--background)] text-[var(--foreground)] flex items-center gap-2 transition"
              >
                <span>📄</span>
                <span>Generate Audit Report</span>
              </button>

              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  onOpenActivityLog();
                }}
                className="w-full text-left px-3 py-2 rounded hover:bg-[var(--background)] text-[var(--foreground)] flex items-center gap-2 transition"
              >
                <span>📜</span>
                <span>Activity &amp; Audit Trail</span>
              </button>

              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  onExportJSON();
                }}
                className="w-full text-left px-3 py-2 rounded hover:bg-[var(--background)] text-[var(--foreground)] flex items-center gap-2 transition"
              >
                <span>💾</span>
                <span>Backup State JSON</span>
              </button>

              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  fileInputRef.current?.click();
                }}
                className="w-full text-left px-3 py-2 rounded hover:bg-[var(--background)] text-[var(--foreground)] flex items-center gap-2 transition border-t border-[var(--border)] mt-1 pt-1.5"
              >
                <span>📥</span>
                <span>Restore from JSON</span>
              </button>
            </div>
          )}
        </div>

        {/* Hidden File Input for JSON Restore */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileImport}
          className="hidden"
        />
      </div>
    </header>
  );
};
