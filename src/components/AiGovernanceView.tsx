import React, { useState, useEffect, useMemo } from 'react';
import { 
  OrganizationProfile, 
  ControlEvaluation, 
  AIGovernanceAuditReport,
  SystemArchitectureConfig,
  EUAiActRiskTier,
  GovernanceBacklogUserStory
} from '../types';
import { AiGovernanceService } from '../services/aiGovernanceService';
import { NIST_AI_RMF_ITEMS, NistAiRmfItem } from '../data/nistAiRmfData';
import { ISO_42001_CLAUSES, EU_AI_ACT_CLASSIFICATIONS, OWASP_LLM_TOP_10 } from '../data/governanceStandardsData';
import { AISMM_CATEGORIES } from '../data/controlsCatalog';

interface AiGovernanceViewProps {
  profile: OrganizationProfile;
  evaluations: Record<string, ControlEvaluation>;
  onNavigateToEvidence: (controlId?: string) => void;
  onNavigateToCatalog: () => void;
  showNotification: (msg: string) => void;
}

type SubTab = 'audit' | 'nist' | 'euiso' | 'director';

export const AiGovernanceView: React.FC<AiGovernanceViewProps> = ({
  profile,
  evaluations,
  onNavigateToEvidence,
  onNavigateToCatalog,
  showNotification
}) => {
  const [subTab, setSubTab] = useState<SubTab>('audit');
  const [isGenerating, setIsGenerating] = useState(false);
  const [report, setReport] = useState<AIGovernanceAuditReport | null>(null);

  // System Under Evaluation form state
  const [systemConfig, setSystemConfig] = useState<SystemArchitectureConfig>({
    systemName: profile.aiSystemName || 'Enterprise Customer Support & RAG Agent',
    useCase: profile.aiSystemDescription || 'Autonomous Customer Support & Intelligent Decision Assist',
    targetCMMILevel: profile.targetCMMILevel || 3,
    industrySector: profile.industrySector || 'Banking & Financial Services',
    deploymentEnvironment: 'Cloud Hybrid',
    modelsUsed: ['Gemini 2.5 Flash', 'Claude 3.5 Sonnet', 'Llama 3.2 8B'],
    hasRagVectors: true,
    hasToolCallingAgents: true,
    hasMcpAgents: false,
    hasExternalDataSources: true,
    dataSensitivity: 'Confidential'
  });

  // NIST AI RMF filter state
  const [nistFilter, setNistFilter] = useState<'ALL' | 'GOVERN' | 'MAP' | 'MEASURE' | 'MANAGE'>('ALL');
  const [nistSearch, setNistSearch] = useState('');
  const [selectedNistItem, setSelectedNistItem] = useState<NistAiRmfItem | null>(null);

  // Initialize report on mount or when profile/evaluations change
  useEffect(() => {
    let isMounted = true;
    const runInitialAudit = async () => {
      try {
        const initialReport = await AiGovernanceService.generateFullAuditReport(profile, evaluations, systemConfig);
        if (isMounted) {
          setReport(initialReport);
        }
      } catch (err) {
        console.error('Initial audit generation error:', err);
      }
    };
    runInitialAudit();
    return () => { isMounted = false; };
  }, [profile.orgName, profile.targetCMMILevel, profile.industrySector, evaluations]);

  // Handle re-running audit with custom config
  const handleRunAudit = async () => {
    setIsGenerating(true);
    try {
      const generated = await AiGovernanceService.generateFullAuditReport(profile, evaluations, systemConfig);
      setReport(generated);
      showNotification('AI Governance Audit & Roadmap successfully synthesized!');
    } catch (err: any) {
      showNotification(`Audit generation notice: ${err.message || 'Updated with deterministic baseline'}`);
    } finally {
      setIsGenerating(false);
    }
  };

  // 1-Click Exports
  const handleCopyMarkdown = () => {
    if (!report) return;
    const md = AiGovernanceService.exportMarkdownReport(report);
    navigator.clipboard.writeText(md);
    showNotification('Audit Dossier copied to clipboard in structured Markdown!');
  };

  const handleDownloadMarkdown = () => {
    if (!report) return;
    const md = AiGovernanceService.exportMarkdownReport(report);
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AI_Governance_Audit_${report.systemConfig.systemName.replace(/\s+/g, '_')}_CMMI_L${report.systemConfig.targetCMMILevel}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Full Governance Audit Dossier downloaded as Markdown!');
  };

  const handleExportAzureDevOpsCsv = () => {
    if (!report) return;
    const csv = AiGovernanceService.exportToAzureDevOpsCsv(report.backlogExport);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AzureDevOps_Backlog_AI_Governance_${report.systemConfig.systemName.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Azure DevOps CSV Backlog exported successfully!');
  };

  const handleExportJiraCsv = () => {
    if (!report) return;
    const csv = AiGovernanceService.exportToJiraCsv(report.backlogExport);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Jira_Backlog_AI_Governance_${report.systemConfig.systemName.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Jira CSV Backlog exported successfully!');
  };

  // Filtered NIST Items
  const filteredNistItems = useMemo(() => {
    return NIST_AI_RMF_ITEMS.filter(item => {
      const matchFunc = nistFilter === 'ALL' || item.function === nistFilter;
      const matchSearch = nistSearch === '' || 
        item.subcategoryTitle.toLowerCase().includes(nistSearch.toLowerCase()) ||
        item.suggestedActions.some(a => a.toLowerCase().includes(nistSearch.toLowerCase())) ||
        item.references.some(r => r.toLowerCase().includes(nistSearch.toLowerCase())) ||
        item.id.toLowerCase().includes(nistSearch.toLowerCase());
      return matchFunc && matchSearch;
    });
  }, [nistFilter, nistSearch]);

  return (
    <div className="space-y-6">
      {/* Top Banner / Hero Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-900/60 rounded-[var(--radius)] p-6 shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                CSA-AISMM 3.0 x CMMI v3.0 Co-Pilot
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                ISO/IEC 42001 & EU AI Act
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-xs font-mono text-slate-400 bg-slate-800/80 border border-slate-700">
                NIST AI RMF 1.0 Aligned
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-syne font-extrabold text-white mt-2 tracking-tight">
              AI Governance & Regulatory Compliance Co-Pilot
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Deterministic, zero-hallucination governance-to-maturity engine. Enforcing the strict CMMI v3.0 
              <span className="text-amber-400 font-semibold"> 85% stage-gate rule</span>, EU AI Act statutory classifications, 
              and client-side SHA-256 evidence locker verification.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleRunAudit}
              disabled={isGenerating}
              className="px-4 py-2 rounded-[var(--radius)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-xs flex items-center gap-2 shadow-sm transition-transform active:scale-95 disabled:opacity-50"
              title="Re-synthesize full audit dossier with current assessments"
            >
              {isGenerating ? (
                <>
                  <svg className="animate-spin h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <span>Synthesizing Audit...</span>
                </>
              ) : (
                <>
                  <span>⚡</span>
                  <span>Synthesize Audit & Roadmap</span>
                </>
              )}
            </button>
            <button
              onClick={handleDownloadMarkdown}
              className="px-3 py-2 rounded-[var(--radius)] bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center gap-1.5 transition-colors"
              title="Download full report as Markdown"
            >
              <span>📄</span>
              <span>Dossier (.md)</span>
            </button>
          </div>
        </div>

        {/* Sub-Tabs Navigation */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-800/80 overflow-x-auto text-xs font-medium">
          <button
            onClick={() => setSubTab('audit')}
            className={`px-3 py-1.5 rounded-[var(--radius)] transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              subTab === 'audit'
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>🎯</span>
            <span>Audit Dossier & Co-Pilot</span>
          </button>
          <button
            onClick={() => setSubTab('nist')}
            className={`px-3 py-1.5 rounded-[var(--radius)] transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              subTab === 'nist'
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>📖</span>
            <span>NIST AI RMF 1.0 Matrix</span>
          </button>
          <button
            onClick={() => setSubTab('euiso')}
            className={`px-3 py-1.5 rounded-[var(--radius)] transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              subTab === 'euiso'
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>⚖️</span>
            <span>EU AI Act & ISO 42001</span>
          </button>
          <button
            onClick={() => setSubTab('director')}
            className={`px-3 py-1.5 rounded-[var(--radius)] transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              subTab === 'director'
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>👔</span>
            <span>Director Operating Model & RACI</span>
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* SUB-TAB 1: AUDIT DOSSIER & CO-PILOT (Prompt 1 & 2 Focus)           */}
      {/* =================================================================== */}
      {subTab === 'audit' && report && (
        <div className="space-y-6">
          {/* System Under Evaluation Configuration Bar */}
          <div className="bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--ink-faint)] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">⚙️</span>
                <h3 className="text-sm font-syne font-bold text-[var(--ink)] uppercase tracking-wider">
                  System Under Evaluation Configuration
                </h3>
              </div>
              <span className="text-xs font-mono text-[var(--ink-muted)]">
                Calibrates Stage-Gate & Risk Classification
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block text-[var(--ink-muted)] font-medium mb-1">AI System Name / Identifier</label>
                <input
                  type="text"
                  value={systemConfig.systemName}
                  onChange={e => setSystemConfig({ ...systemConfig, systemName: e.target.value })}
                  className="w-full bg-[var(--surface-card)] border border-[var(--ink-faint)] rounded p-2 text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] font-medium"
                  placeholder="e.g. Enterprise Customer Support RAG Bot"
                />
              </div>

              <div>
                <label className="block text-[var(--ink-muted)] font-medium mb-1">Target CMMI Maturity Level</label>
                <select
                  value={systemConfig.targetCMMILevel}
                  onChange={e => setSystemConfig({ ...systemConfig, targetCMMILevel: parseInt(e.target.value, 10) })}
                  className="w-full bg-[var(--surface-card)] border border-[var(--ink-faint)] rounded p-2 text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] font-medium"
                >
                  <option value={1}>Level 1 - Initial (Ad-Hoc / Exploratory)</option>
                  <option value={2}>Level 2 - Managed (Work-Unit Governed)</option>
                  <option value={3}>Level 3 - Defined (Enterprise Standardized)</option>
                  <option value={4}>Level 4 - Quantitatively Managed (Statistical)</option>
                  <option value={5}>Level 5 - Optimizing (Continuous Self-Healing)</option>
                </select>
              </div>

              <div>
                <label className="block text-[var(--ink-muted)] font-medium mb-1">Deployment Posture</label>
                <select
                  value={systemConfig.deploymentEnvironment}
                  onChange={e => setSystemConfig({ ...systemConfig, deploymentEnvironment: e.target.value })}
                  className="w-full bg-[var(--surface-card)] border border-[var(--ink-faint)] rounded p-2 text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] font-medium"
                >
                  <option value="Cloud Hybrid">Cloud Hybrid (VPC + Managed AI APIs)</option>
                  <option value="On-Prem Air-Gapped">On-Prem Air-Gapped (Local GPUs / Offline Weights)</option>
                  <option value="Multi-tenant SaaS">Multi-tenant SaaS (Hosted Cloud)</option>
                </select>
              </div>

              <div>
                <label className="block text-[var(--ink-muted)] font-medium mb-1">Data Sensitivity Classification</label>
                <select
                  value={systemConfig.dataSensitivity}
                  onChange={e => setSystemConfig({ ...systemConfig, dataSensitivity: e.target.value as any })}
                  className="w-full bg-[var(--surface-card)] border border-[var(--ink-faint)] rounded p-2 text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] font-medium"
                >
                  <option value="Public">Public Data</option>
                  <option value="Internal">Internal Proprietary</option>
                  <option value="Confidential">Confidential Commercial</option>
                  <option value="Restricted/PII">Restricted / PII / SPII (Annex III Trigger)</option>
                </select>
              </div>
            </div>

            {/* Architecture Capability Toggles */}
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-[var(--ink)]">
              <span className="font-semibold text-[var(--ink-muted)]">Architectural Components:</span>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={systemConfig.hasRagVectors}
                  onChange={e => setSystemConfig({ ...systemConfig, hasRagVectors: e.target.checked })}
                  className="rounded border-[var(--ink-faint)] text-[var(--accent)]"
                />
                <span>RAG Vector Indices</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={systemConfig.hasToolCallingAgents}
                  onChange={e => setSystemConfig({ ...systemConfig, hasToolCallingAgents: e.target.checked })}
                  className="rounded border-[var(--ink-faint)] text-[var(--accent)]"
                />
                <span>Autonomous Tool Calling</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={systemConfig.hasMcpAgents}
                  onChange={e => setSystemConfig({ ...systemConfig, hasMcpAgents: e.target.checked })}
                  className="rounded border-[var(--ink-faint)] text-[var(--accent)]"
                />
                <span>Model Context Protocol (MCP)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={systemConfig.hasExternalDataSources}
                  onChange={e => setSystemConfig({ ...systemConfig, hasExternalDataSources: e.target.checked })}
                  className="rounded border-[var(--ink-faint)] text-[var(--accent)]"
                />
                <span>External Web / API Ingestion</span>
              </label>
            </div>
          </div>

          {/* Section 1: Executive Summary & EU AI Act Risk Tier */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Executive Synthesis Card */}
            <div className="lg:col-span-2 bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">📋</span>
                  <h3 className="text-base font-syne font-extrabold text-[var(--ink)] tracking-tight">
                    1. Executive Summary & Regulatory Appraisal
                  </h3>
                </div>
                <button
                  onClick={handleCopyMarkdown}
                  className="text-xs text-[var(--accent)] hover:underline font-mono"
                  title="Copy executive summary"
                >
                  Copy Summary
                </button>
              </div>

              <div className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed whitespace-pre-line bg-[var(--surface-card)] p-4 rounded border border-[var(--ink-faint)]/60 font-sans">
                {report.executiveSummary}
              </div>

              {/* Justification Box */}
              <div className="p-3 rounded bg-indigo-500/10 border border-indigo-500/20 text-xs">
                <div className="font-semibold text-indigo-300 mb-1">EU AI Act Classification Rationale:</div>
                <div className="text-slate-300 leading-relaxed">{report.euAiActJustification}</div>
              </div>
            </div>

            {/* Stage-Gate & Regulatory Status Badges */}
            <div className="space-y-4">
              {/* CMMI Stage-Gate Card */}
              <div className={`border rounded-[var(--radius)] p-5 shadow-sm ${
                report.cmmiStageGate.isPassed 
                  ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-200'
                  : 'bg-rose-950/20 border-rose-500/40 text-rose-200'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                    CMMI v3.0 Stage-Gate Appraisal
                  </span>
                  <span className={`px-2 py-0.5 rounded text-xs font-bold font-mono ${
                    report.cmmiStageGate.isPassed 
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}>
                    {report.cmmiStageGate.isPassed ? 'PASSED (>= 85%)' : 'BLOCKED / FAILED'}
                  </span>
                </div>

                <div className="text-2xl font-extrabold font-syne text-[var(--ink)] mt-2">
                  {(report.cmmiStageGate.satisfiedRate * 100).toFixed(1)}%
                  <span className="text-xs font-mono font-normal text-slate-400 ml-2">
                    (Req: 85.0% for L{report.cmmiStageGate.targetLevel})
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-800 rounded-full h-2.5 mt-3 overflow-hidden">
                  <div 
                    className={`h-2.5 rounded-full transition-all ${
                      report.cmmiStageGate.isPassed ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.min(100, Math.round(report.cmmiStageGate.satisfiedRate * 100))}%` }}
                  />
                </div>

                <div className="text-xs font-mono text-slate-300 mt-3 flex justify-between">
                  <span>Satisfied: {report.cmmiStageGate.satisfiedControlsCount} / {report.cmmiStageGate.totalTargetControlsCount}</span>
                  {!report.cmmiStageGate.isPassed && (
                    <span className="text-rose-400 font-semibold">Shortfall: {report.cmmiStageGate.shortfallCount} controls</span>
                  )}
                </div>
              </div>

              {/* EU AI Act Statutory Risk Tier Card */}
              <div className="bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-5 shadow-sm">
                <div className="text-xs font-mono font-bold text-[var(--ink-muted)] uppercase tracking-wider mb-2">
                  EU AI Act Statutory Risk Tier
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xl font-syne font-extrabold px-3 py-1 rounded ${
                    report.euAiActRiskTier === 'Unacceptable' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                    report.euAiActRiskTier === 'High-Risk' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                    report.euAiActRiskTier === 'Limited' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' :
                    'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  }`}>
                    {report.euAiActRiskTier.toUpperCase()}
                  </span>
                  <div className="text-xs text-[var(--ink-muted)]">
                    {report.euAiActRiskTier === 'High-Risk' && 'Annex III / Art 6-15 Mandatory Conformity'}
                    {report.euAiActRiskTier === 'Limited' && 'Article 50 Transparency & Watermarking'}
                    {report.euAiActRiskTier === 'Unacceptable' && 'Article 5 Prohibited AI Practice'}
                    {report.euAiActRiskTier === 'Minimal' && 'Voluntary Codes of Conduct (Art 95)'}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--ink-faint)] flex items-center justify-between text-xs font-mono">
                  <span className="text-[var(--ink-muted)]">Annex IV Technical File:</span>
                  <span className="font-bold text-indigo-400">{report.annexIvReadinessScore}% Ready</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Category-by-Category Maturity Scorecard (12 AISMM Categories) */}
          <div className="bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--ink-faint)] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">📊</span>
                <div>
                  <h3 className="text-base font-syne font-extrabold text-[var(--ink)] tracking-tight">
                    2. Category-by-Category Maturity Scorecard (12 CSA-AISMM Practice Areas)
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Evaluated against CMMI v3.0 Staged baseline. Required SHA-256 artifacts link directly into the tamper-proof vault.
                  </p>
                </div>
              </div>
              <button
                onClick={onNavigateToCatalog}
                className="text-xs text-[var(--accent)] hover:underline font-mono self-start sm:self-auto"
              >
                View Full 110 Controls Catalog →
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--ink-faint)] bg-[var(--surface-card)] text-[var(--ink-muted)] font-mono text-[11px] uppercase">
                    <th className="py-2.5 px-3">Category (12 AISMM)</th>
                    <th className="py-2.5 px-3">Domain</th>
                    <th className="py-2.5 px-3 text-center">CMMI Level</th>
                    <th className="py-2.5 px-3">Compliance Status</th>
                    <th className="py-2.5 px-3">Key Evidence / Artifact (SHA-256 Locker)</th>
                    <th className="py-2.5 px-3">Identified Gap & Citations</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ink-faint)]/60 text-[var(--ink)]">
                  {report.scorecard.map(item => (
                    <tr key={item.categoryCode} className="hover:bg-[var(--surface-card)]/40 transition-colors">
                      <td className="py-3 px-3 font-semibold font-mono">
                        <span className="text-[var(--accent)] font-bold">{item.categoryCode}</span>
                        <div className="text-[11px] font-sans font-normal text-slate-300">{item.categoryName}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                        {item.domain}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded font-mono font-bold text-xs ${
                          item.currentCMMILevel >= item.targetLevel 
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                          L{item.currentCMMILevel}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                          item.status === 'Compliant' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          item.status === 'Partial' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <code className="text-[11px] font-mono bg-slate-900/60 text-indigo-300 px-2 py-1 rounded border border-indigo-900/40 block max-w-xs truncate" title={item.requiredArtifact}>
                          {item.requiredArtifact}
                        </code>
                      </td>
                      <td className="py-3 px-3 max-w-sm">
                        <div className="text-[11px] text-slate-300 leading-snug">{item.identifiedGap}</div>
                        <div className="text-[10px] font-mono text-indigo-400/90 mt-1 flex flex-wrap gap-1">
                          <span>{item.standardClauses.iso}</span>
                          <span>•</span>
                          <span>{item.standardClauses.eu}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => {
                            onNavigateToEvidence();
                            showNotification(`Navigated to Evidence Locker for ${item.categoryCode} artifact registration.`);
                          }}
                          className="px-2.5 py-1 rounded bg-indigo-950/60 hover:bg-indigo-900/80 text-indigo-300 border border-indigo-700/50 text-[11px] font-medium transition-colors whitespace-nowrap"
                          title="Register cryptographic artifact in Evidence Locker"
                        >
                          + Locker
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 3: 5x5 Threat Exposure & Risk Prioritization */}
          <div className="bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--ink-faint)] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🛡️</span>
                <div>
                  <h3 className="text-base font-syne font-extrabold text-[var(--ink)] tracking-tight">
                    3. 5x5 Threat Exposure & Adversarial Risk Prioritization
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Correlates lowest-scoring categories with Failure Likelihood and Business Impact, mapped to MITRE ATLAS & OWASP LLM Top 10.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {report.threatPrioritization.slice(0, 6).map(threat => (
                <div 
                  key={threat.categoryCode} 
                  className={`p-4 rounded-[var(--radius)] border flex flex-col justify-between space-y-3 ${
                    threat.riskTier === 'Critical' ? 'bg-red-950/20 border-red-500/40 text-red-200' :
                    threat.riskTier === 'High' ? 'bg-amber-950/20 border-amber-500/40 text-amber-200' :
                    'bg-slate-900/40 border-slate-700/60 text-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-mono font-bold text-[var(--accent)]">{threat.categoryCode}</span>
                      <h4 className="text-sm font-syne font-bold text-white mt-0.5">{threat.categoryName}</h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${
                      threat.riskTier === 'Critical' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
                      threat.riskTier === 'High' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      'bg-slate-800 text-slate-300'
                    }`}>
                      {threat.riskTier.toUpperCase()} ({threat.riskScore}/25)
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-black/30 p-2.5 rounded border border-white/5">
                    <div>
                      <div className="text-slate-400 text-[10px]">FAILURE LIKELIHOOD</div>
                      <div className="text-sm font-bold text-white">{threat.likelihood}/5</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[10px]">BUSINESS IMPACT</div>
                      <div className="text-sm font-bold text-white">{threat.inherentImpact}/5</div>
                    </div>
                  </div>

                  <div className="text-[11px] space-y-1">
                    <div className="text-slate-400 font-mono text-[10px]">MITRE ATLAS / OWASP:</div>
                    <div className="text-slate-200 font-mono bg-black/20 p-1.5 rounded truncate" title={threat.owaspLlmRefs[0]}>
                      {threat.owaspLlmRefs[0] || threat.mitreAtlasTechniques[0]}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: 3-Phase Remediation Blueprint */}
          <div className="bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-6 shadow-sm space-y-6">
            <div className="border-b border-[var(--ink-faint)] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🗺️</span>
                <h3 className="text-base font-syne font-extrabold text-[var(--ink)] tracking-tight">
                  4. 3-Phase Actionable Remediation Blueprint
                </h3>
              </div>
              <p className="text-xs text-[var(--ink-muted)] mt-1">
                Deterministic roadmaps citing ISO 42001, NIST AI RMF, and EU AI Act clauses with required SHA-256 audit artifacts.
              </p>
            </div>

            {/* Phase 1: Immediate Stage-Gate Blockers */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded text-xs font-bold font-mono bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  Phase 1: Immediate / Stage-Gate Blockers (Days 1 - 30)
                </span>
                <span className="text-xs text-[var(--ink-muted)] font-mono">Critical fixes to unblock CMMI baseline</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {report.remediationBlueprint.phase1Immediate.map(item => (
                  <div key={item.id} className="p-4 rounded bg-[var(--surface-card)] border border-rose-500/20 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-[var(--accent)]">[{item.category}] {item.id}</span>
                      <span className="font-mono text-rose-400 text-[11px]">{item.timeframe}</span>
                    </div>
                    <div className="text-xs font-bold text-[var(--ink)]">{item.title}</div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{item.actionDescription}</p>
                    <div className="pt-2 border-t border-[var(--ink-faint)]/60 text-[10px] space-y-1">
                      <div className="text-indigo-400 font-mono">{item.standardClause}</div>
                      <div className="text-slate-400 font-mono">Artifact: <span className="text-slate-200">{item.requiredArtifact}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Phase 2: Process Institutionalization */}
            <div className="space-y-3 pt-4 border-t border-[var(--ink-faint)]">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded text-xs font-bold font-mono bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Phase 2: Process Institutionalization (Months 2 - 4)
                </span>
                <span className="text-xs text-[var(--ink-muted)] font-mono">ISO 42001 AIMS & Automated CI/CD Guardrails</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {report.remediationBlueprint.phase2Institutionalization.map(item => (
                  <div key={item.id} className="p-4 rounded bg-[var(--surface-card)] border border-amber-500/20 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-[var(--accent)]">[{item.category}] {item.id}</span>
                      <span className="font-mono text-amber-400 text-[11px]">{item.timeframe}</span>
                    </div>
                    <div className="text-xs font-bold text-[var(--ink)]">{item.title}</div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{item.actionDescription}</p>
                    <div className="pt-2 border-t border-[var(--ink-faint)]/60 text-[10px] space-y-1">
                      <div className="text-indigo-400 font-mono">{item.standardClause}</div>
                      <div className="text-slate-400 font-mono">Artifact: <span className="text-slate-200">{item.requiredArtifact}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Phase 3: Optimizing / Level 5 */}
            <div className="space-y-3 pt-4 border-t border-[var(--ink-faint)]">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded text-xs font-bold font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Phase 3: Optimizing & Level 5 Capabilities (Months 5+)
                </span>
                <span className="text-xs text-[var(--ink-muted)] font-mono">Continuous Red Teaming & Self-Healing Telemetry</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {report.remediationBlueprint.phase3Optimizing.map(item => (
                  <div key={item.id} className="p-4 rounded bg-[var(--surface-card)] border border-emerald-500/20 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-[var(--accent)]">[{item.category}] {item.id}</span>
                      <span className="font-mono text-emerald-400 text-[11px]">{item.timeframe}</span>
                    </div>
                    <div className="text-xs font-bold text-[var(--ink)]">{item.title}</div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{item.actionDescription}</p>
                    <div className="pt-2 border-t border-[var(--ink-faint)]/60 text-[10px] space-y-1">
                      <div className="text-indigo-400 font-mono">{item.standardClause}</div>
                      <div className="text-slate-400 font-mono">Artifact: <span className="text-slate-200">{item.requiredArtifact}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section 5: Backlog Export Format (Azure DevOps & Jira) */}
          <div className="bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--ink-faint)] pb-4">
              <div className="flex items-center gap-2">
                <span className="text-xl">📦</span>
                <div>
                  <h3 className="text-base font-syne font-extrabold text-[var(--ink)] tracking-tight">
                    5. Backlog Export Format (Azure DevOps & Jira Import-Ready)
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Audit-ready user stories with acceptance criteria, CMMI stage-gate impact, and required SHA-256 artifacts.
                  </p>
                </div>
              </div>

              {/* Backlog Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleExportAzureDevOpsCsv}
                  className="px-3 py-1.5 rounded-[var(--radius)] bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                  title="Export ready-to-import CSV for Azure DevOps Boards"
                >
                  <span>🔷</span>
                  <span>Azure DevOps (.csv)</span>
                </button>
                <button
                  onClick={handleExportJiraCsv}
                  className="px-3 py-1.5 rounded-[var(--radius)] bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                  title="Export ready-to-import CSV for Atlassian Jira"
                >
                  <span>🟦</span>
                  <span>Jira (.csv)</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {report.backlogExport.map(story => (
                <div key={story.id} className="bg-[var(--surface-card)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--ink-faint)]/50 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--accent)]">{story.id}</span>
                      <span className="text-xs font-bold text-[var(--ink)]">{story.title}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        story.severity === 'Critical' ? 'bg-red-500/20 text-red-300' :
                        story.severity === 'High' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700 text-slate-300'
                      }`}>
                        {story.severity}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {story.storyPoints} Pts
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-300 italic bg-black/20 p-2.5 rounded border border-white/5">
                    "{story.userStory}"
                  </div>

                  <div>
                    <div className="text-xs font-mono font-bold text-[var(--ink-muted)] mb-1.5">ACCEPTANCE CRITERIA:</div>
                    <ul className="text-xs text-[var(--ink)] space-y-1 list-disc list-inside">
                      {story.acceptanceCriteria.map((ac, acIdx) => (
                        <li key={acIdx} className="leading-snug">{ac}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2 border-t border-[var(--ink-faint)]/50 grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-mono">
                    <div className="text-indigo-400">
                      <span className="text-slate-400">CMMI Impact:</span> {story.cmmiStageGateImpact}
                    </div>
                    <div className="text-emerald-400">
                      <span className="text-slate-400">Artifact:</span> {story.requiredArtifact}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 2: NIST AI RMF 1.0 REFERENCE MATRIX (Prompt 3 Focus)        */}
      {/* =================================================================== */}
      {subTab === 'nist' && (
        <div className="space-y-5">
          {/* Filter & Search Bar */}
          <div className="bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
            {/* Function Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
              {(['ALL', 'GOVERN', 'MAP', 'MEASURE', 'MANAGE'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setNistFilter(f)}
                  className={`px-3 py-1 rounded-[var(--radius)] transition-colors ${
                    nistFilter === f 
                      ? 'bg-[var(--accent)] text-white font-bold shadow-sm'
                      : 'bg-[var(--surface-card)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="w-full md:w-72">
              <input
                type="text"
                value={nistSearch}
                onChange={e => setNistSearch(e.target.value)}
                placeholder="Search actions, citations, or questions..."
                className="w-full bg-[var(--surface-card)] border border-[var(--ink-faint)] rounded px-3 py-1.5 text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          {/* NIST Items List */}
          <div className="space-y-4">
            {filteredNistItems.map(item => (
              <div 
                key={item.id}
                className="bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-5 shadow-sm space-y-3 hover:border-indigo-500/40 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--ink-faint)]/60 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className={`px-2.5 py-0.5 rounded text-xs font-mono font-bold ${
                      item.function === 'GOVERN' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                      item.function === 'MAP' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                      item.function === 'MEASURE' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {item.id}
                    </span>
                    <h4 className="text-sm font-syne font-bold text-[var(--ink)]">{item.subcategoryTitle}</h4>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                    <span>AISMM: {item.mappedAisMmCategories.join(', ')}</span>
                    {item.iso42001Clause && <span>• {item.iso42001Clause}</span>}
                  </div>
                </div>

                {/* Suggested Actions */}
                <div>
                  <div className="text-xs font-mono font-bold text-[var(--accent)] mb-1">SUGGESTED ACTIONS & AUDIT MEASURES:</div>
                  <ul className="text-xs text-[var(--ink)] space-y-1 list-disc list-inside">
                    {item.suggestedActions.map((act, actIdx) => (
                      <li key={actIdx} className="leading-snug text-slate-200">{act}</li>
                    ))}
                  </ul>
                </div>

                {/* Transparency and Documentation */}
                {item.transparencyAndDocumentation.length > 0 && (
                  <div className="bg-[var(--surface-card)] p-3 rounded border border-[var(--ink-faint)]/60">
                    <div className="text-xs font-mono font-bold text-indigo-400 mb-1">TRANSPARENCY & AUDIT INQUIRIES:</div>
                    <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                      {item.transparencyAndDocumentation.map((doc, docIdx) => (
                        <li key={docIdx} className="leading-snug">{doc}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Academic & Regulatory References */}
                {item.references.length > 0 && (
                  <div className="text-[11px] text-slate-400 font-mono pt-2 border-t border-[var(--ink-faint)]/40 flex flex-wrap gap-2">
                    <span className="text-slate-500">References:</span>
                    {item.references.map((ref, rIdx) => (
                      <span key={rIdx} className="bg-slate-900/60 px-2 py-0.5 rounded border border-slate-800 text-slate-300">
                        {ref}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 3: EU AI ACT & ISO 42001 COMPLIANCE TRACKER                 */}
      {/* =================================================================== */}
      {subTab === 'euiso' && (
        <div className="space-y-6">
          {/* EU AI Act Statutory Classifications */}
          <div className="bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-[var(--ink-faint)] pb-3">
              <span className="text-xl">🇪🇺</span>
              <div>
                <h3 className="text-base font-syne font-extrabold text-[var(--ink)] tracking-tight">
                  EU AI Act Statutory Risk Classification Architecture
                </h3>
                <p className="text-xs text-[var(--ink-muted)]">
                  Regulation (EU) 2024/1689 compliance requirements across four legal risk tiers.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(EU_AI_ACT_CLASSIFICATIONS).map(([key, cls]) => (
                <div key={key} className="p-4 rounded-[var(--radius)] bg-[var(--surface-card)] border border-[var(--ink-faint)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-0.5 rounded text-xs font-mono font-bold ${
                      cls.tier === 'Unacceptable' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
                      cls.tier === 'High-Risk' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      cls.tier === 'Limited' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' :
                      'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {cls.tier.toUpperCase()} RISK
                    </span>
                    <span className="text-xs font-mono text-slate-400">{cls.articles}</span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{cls.description}</p>

                  <div className="text-xs space-y-1.5 pt-2 border-t border-[var(--ink-faint)]/60">
                    <div className="font-mono font-semibold text-[var(--accent)] text-[11px]">STATUTORY OBLIGATIONS:</div>
                    <ul className="text-[11px] text-slate-300 space-y-1 list-disc list-inside">
                      {cls.statutoryObligations.map((ob, idx) => (
                        <li key={idx}>{ob}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="text-[11px] font-mono text-indigo-400 pt-1">
                    <span className="text-slate-400">Required Dossier:</span> {cls.mandatoryTechnicalDossier.join(' • ')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ISO/IEC 42001 (AIMS) Clause Matrix */}
          <div className="bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-[var(--ink-faint)] pb-3">
              <span className="text-xl">🌐</span>
              <div>
                <h3 className="text-base font-syne font-extrabold text-[var(--ink)] tracking-tight">
                  ISO/IEC 42001:2023 (Artificial Intelligence Management System) Clause Alignment
                </h3>
                <p className="text-xs text-[var(--ink-muted)]">
                  Clauses 4 through 10 and Annex A control mapping to CSA-AISMM practice areas and required artifacts.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {ISO_42001_CLAUSES.map(item => (
                <div key={item.clause} className="p-4 rounded-[var(--radius)] bg-[var(--surface-card)] border border-[var(--ink-faint)] space-y-2">
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-bold text-[var(--accent)]">{item.clause}</span>
                    <span className="text-slate-400 text-[10px]">{item.section}</span>
                  </div>
                  <div className="font-bold text-[var(--ink)] text-xs">{item.title}</div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{item.description}</p>
                  <div className="pt-2 border-t border-[var(--ink-faint)]/60 text-[10px] font-mono">
                    <div className="text-indigo-300">Artifact: {item.requiredEvidenceArtifact}</div>
                    <div className="text-slate-400 mt-0.5">AISMM: {item.mappedCategoryCodes.join(', ')}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 4: DIRECTOR'S OPERATING MODEL & RACI (Prompt 4 Focus)      */}
      {/* =================================================================== */}
      {subTab === 'director' && (
        <div className="space-y-6">
          {/* Executive Role Brief Card */}
          <div className="bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-[var(--ink-faint)] pb-3">
              <span className="text-xl">👔</span>
              <div>
                <h3 className="text-base font-syne font-extrabold text-[var(--ink)] tracking-tight">
                  Director of AI Governance: Operating Model & Enterprise Governance Framework
                </h3>
                <p className="text-xs text-[var(--ink-muted)]">
                  Leadership charter, cross-functional risk evaluation, and organizational governance accountability.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded bg-indigo-950/20 border border-indigo-500/30 space-y-2">
                <div className="font-bold font-syne text-indigo-300 text-sm">1. First Line of Defense (1LOD)</div>
                <div className="text-slate-400 text-[11px] font-mono">Data Science & ML Engineering</div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Design, build, train, and maintain models. Implement automated guardrails, token filtering, 
                  unit-level TEVV testing harnesses, and CI/CD CycloneDX AI-BOM generation.
                </p>
              </div>

              <div className="p-4 rounded bg-purple-950/20 border border-purple-500/30 space-y-2">
                <div className="font-bold font-syne text-purple-300 text-sm">2. Second Line of Defense (2LOD)</div>
                <div className="text-slate-400 text-[11px] font-mono">AI Risk, Legal, Privacy & Compliance</div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Led by Director of AI Governance. Set risk appetite policies, independent model testing, 
                  algorithmic fairness audits (Fairlearn/AIF360), EU AI Act classification, and stage-gate approval.
                </p>
              </div>

              <div className="p-4 rounded bg-emerald-950/20 border border-emerald-500/30 space-y-2">
                <div className="font-bold font-syne text-emerald-300 text-sm">3. Third Line of Defense (3LOD)</div>
                <div className="text-slate-400 text-[11px] font-mono">Internal Audit & External Certifiers</div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Periodic independent assurance testing, verification of SHA-256 evidence locker integrity, 
                  formal ISO/IEC 42001 surveillance audits, and Board of Directors reporting.
                </p>
              </div>
            </div>
          </div>

          {/* Governance Core Competencies & Deliverables */}
          <div className="bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-6 shadow-sm space-y-4">
            <h4 className="text-sm font-syne font-bold text-[var(--ink)] uppercase tracking-wider">
              Core Enterprise AI Governance Program Deliverables
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)] space-y-2">
                <div className="font-bold text-[var(--accent)] font-mono">1. Enterprise AI Risk Operating Model</div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Establishes the enterprise-wide charter, defining roles from Board oversight to prompt engineers, 
                  with clear escalation paths for safety incidents and model hallucinations.
                </p>
              </div>
              <div className="p-4 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)] space-y-2">
                <div className="font-bold text-[var(--accent)] font-mono">2. AI Model Testing & Validation Program</div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Oversees rigorous adversarial stress testing, continuous drift observability, disparate impact quantification, 
                  and benchmark comparison against simpler rules-based baselines.
                </p>
              </div>
              <div className="p-4 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)] space-y-2">
                <div className="font-bold text-[var(--accent)] font-mono">3. Non-Technical Executive Translation</div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Translates technical AI vulnerabilities (jailbreaks, weight poisoning, RAG exfiltration) into clear financial 
                  and brand risk impacts for senior leadership and audit committees.
                </p>
              </div>
              <div className="p-4 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)] space-y-2">
                <div className="font-bold text-[var(--accent)] font-mono">4. Cryptographic Audit Proof & Compliance Vault</div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Mandates client-side SHA-256 fingerprinting for every model card, red team log, and DPIA, ensuring immutable 
                  tamper-resistance in compliance with EU AI Act Article 12.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
