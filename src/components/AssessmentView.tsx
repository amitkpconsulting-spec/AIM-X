import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { 
  ControlEvaluation, 
  CategoryCode, 
  AISMMDomain, 
  ControlStatus,
  DeploymentType,
  AssessmentMode,
  CMMIState,
  CMMISeverity,
  CMMIWorkItemType,
  AIProviderType
} from '../types';
import { 
  AISMM_CONTROLS, 
  AISMM_CATEGORIES, 
  AISMM_DOMAINS,
  CMMI_LEVEL_DEFINITIONS
} from '../data/controlsCatalog';
import { NotesAssistBar } from './NotesAssistBar';
import { AIService } from '../services/aiService';
import { LOCAL_AI_PLATFORMS } from '../data/aiEndpoints';

interface AssessmentViewProps {
  evaluations: Record<string, ControlEvaluation>;
  onUpdateEvaluation: (controlId: string, updates: Partial<ControlEvaluation>) => void;
  deploymentScope: DeploymentType;
  industrySector?: string;
  onLinkEvidenceModal?: (controlId: string) => void;
  onNavigateToHealth?: () => void;
  evidenceArtifactsCount: Record<string, number>;
  showNotification?: (msg: string) => void;
}

export const AssessmentView: React.FC<AssessmentViewProps> = ({
  evaluations,
  onUpdateEvaluation,
  deploymentScope,
  industrySector,
  onLinkEvidenceModal,
  onNavigateToHealth,
  evidenceArtifactsCount,
  showNotification
}) => {
  // View mode: 'questionnaire' (interactive step-by-step) vs 'matrix' (comprehensive catalog/grid)
  const [viewMode, setViewMode] = useState<'questionnaire' | 'matrix'>('questionnaire');

  // UX Decision: Progressive disclosure for secondary filter controls & inline non-blocking confirmations
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(false);
  const [confirmingBatchSatisfy, setConfirmingBatchSatisfy] = useState<boolean>(false);
  const [inlineBannerMessage, setInlineBannerMessage] = useState<string | null>(null);

  // AI Assist config state
  const [aiAssistEnabled, setAiAssistEnabled] = useState<boolean>(() => AIService.getConfig().aiAssistEnabled);
  const [activeProvider, setActiveProvider] = useState<AIProviderType>(() => AIService.getConfig().activeProvider);
  const [isProviderMenuOpen, setIsProviderMenuOpen] = useState<boolean>(false);

  const triggerFeedback = useCallback((msg: string) => {
    if (showNotification) {
      showNotification(msg);
    }
    setInlineBannerMessage(msg);
    setTimeout(() => setInlineBannerMessage(null), 3200);
  }, [showNotification]);

  const toggleAIAssist = () => {
    const nextState = !aiAssistEnabled;
    setAiAssistEnabled(nextState);
    AIService.setAIAssistEnabled(nextState);
  };

  const handleSelectProvider = (prov: AIProviderType) => {
    setActiveProvider(prov);
    AIService.setActiveProvider(prov);
    setIsProviderMenuOpen(false);
  };

  const activePlatformMeta = LOCAL_AI_PLATFORMS[activeProvider] || LOCAL_AI_PLATFORMS.ollama;

  // Filter states
  const [selectedDomain, setSelectedDomain] = useState<AISMMDomain | 'All'>('All');
  const [selectedCategory, setSelectedCategory] = useState<CategoryCode | 'All'>('All');
  const [selectedLevel, setSelectedLevel] = useState<number | 'All'>('All');
  const [selectedMode, setSelectedMode] = useState<AssessmentMode | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<ControlStatus | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Questionnaire active question index for step-by-step walkthrough
  const [questionnaireIndex, setQuestionnaireIndex] = useState(0);

  // Expandable sections per control
  const [expandedGuidance, setExpandedGuidance] = useState<Record<string, boolean>>({});
  const [expandedCmmiDrawer, setExpandedCmmiDrawer] = useState<Record<string, boolean>>({});

  // Count active secondary filters for progressive disclosure badge
  const activeSecondaryFilterCount = useMemo(() => {
    let count = 0;
    if (selectedLevel !== 'All') count++;
    if (selectedMode !== 'All') count++;
    if (selectedStatus !== 'All') count++;
    return count;
  }, [selectedLevel, selectedMode, selectedStatus]);

  // Filter applicable controls
  const filteredControls = useMemo(() => {
    return AISMM_CONTROLS.filter(control => {
      // Scope filter
      if (deploymentScope !== 'All') {
        const matchesScope = control.deploymentTypes.includes('All') || control.deploymentTypes.includes(deploymentScope);
        if (!matchesScope) return false;
      }

      // Domain filter
      if (selectedDomain !== 'All' && control.domain !== selectedDomain) {
        return false;
      }

      // Category filter
      if (selectedCategory !== 'All' && control.code !== selectedCategory) {
        return false;
      }

      // Level filter
      if (selectedLevel !== 'All' && control.level !== selectedLevel) {
        return false;
      }

      // Mode filter
      if (selectedMode !== 'All' && control.mode !== selectedMode && control.mode !== 'Either') {
        return false;
      }

      // Status filter
      if (selectedStatus !== 'All') {
        const status = evaluations[control.id]?.status || 'not_implemented';
        if (status !== selectedStatus) return false;
      }

      // Search query
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchesText = 
          control.id.toLowerCase().includes(q) ||
          control.name.toLowerCase().includes(q) ||
          control.description.toLowerCase().includes(q) ||
          control.externalRefs.toLowerCase().includes(q) ||
          (control.cmmiProcessArea && control.cmmiProcessArea.toLowerCase().includes(q)) ||
          control.aicmMapping.some(m => m.toLowerCase().includes(q));
        if (!matchesText) return false;
      }

      return true;
    });
  }, [deploymentScope, selectedDomain, selectedCategory, selectedLevel, selectedMode, selectedStatus, searchQuery, evaluations]);

  // Overall Global Counts
  const totalInScope = useMemo(() => {
    return AISMM_CONTROLS.filter(c => deploymentScope === 'All' || c.deploymentTypes.includes('All') || c.deploymentTypes.includes(deploymentScope)).length;
  }, [deploymentScope]);

  const globalImplemented = useMemo(() => {
    return AISMM_CONTROLS.filter(c => {
      if (deploymentScope !== 'All' && !c.deploymentTypes.includes('All') && !c.deploymentTypes.includes(deploymentScope)) return false;
      return evaluations[c.id]?.status === 'implemented';
    }).length;
  }, [deploymentScope, evaluations]);

  const globalPartial = useMemo(() => {
    return AISMM_CONTROLS.filter(c => {
      if (deploymentScope !== 'All' && !c.deploymentTypes.includes('All') && !c.deploymentTypes.includes(deploymentScope)) return false;
      return evaluations[c.id]?.status === 'partially_implemented';
    }).length;
  }, [deploymentScope, evaluations]);

  const globalNotImplemented = useMemo(() => {
    return AISMM_CONTROLS.filter(c => {
      if (deploymentScope !== 'All' && !c.deploymentTypes.includes('All') && !c.deploymentTypes.includes(deploymentScope)) return false;
      const st = evaluations[c.id]?.status;
      return !st || st === 'not_implemented';
    }).length;
  }, [deploymentScope, evaluations]);

  const globalNA = useMemo(() => {
    return AISMM_CONTROLS.filter(c => {
      if (deploymentScope !== 'All' && !c.deploymentTypes.includes('All') && !c.deploymentTypes.includes(deploymentScope)) return false;
      return evaluations[c.id]?.status === 'not_applicable';
    }).length;
  }, [deploymentScope, evaluations]);

  const globalCompletionPct = totalInScope > 0 
    ? Math.round(((globalImplemented + globalPartial + globalNA) / totalInScope) * 100) 
    : 0;

  // Toggle guidance expansion
  const toggleGuidance = useCallback((controlId: string) => {
    setExpandedGuidance(prev => ({
      ...prev,
      [controlId]: !prev[controlId]
    }));
  }, []);

  // Toggle CMMI work item drawer
  const toggleCmmiDrawer = useCallback((controlId: string) => {
    setExpandedCmmiDrawer(prev => ({
      ...prev,
      [controlId]: !prev[controlId]
    }));
  }, []);

  // Status button helper (Optimistic UI update + automatic CMMI State alignment)
  const handleStatusChange = useCallback((controlId: string, newStatus: ControlStatus) => {
    const existing = evaluations[controlId] || { controlId, status: 'not_implemented' };
    
    let defaultCmmiState: CMMIState = existing.cmmiState || 'Proposed';
    let defaultPct = existing.implementationPct;

    if (newStatus === 'implemented') {
      defaultCmmiState = 'Resolved';
      defaultPct = 100;
    } else if (newStatus === 'partially_implemented') {
      defaultCmmiState = 'Active';
      defaultPct = 50;
    } else if (newStatus === 'not_implemented') {
      defaultCmmiState = 'Proposed';
      defaultPct = 0;
    } else if (newStatus === 'not_applicable') {
      defaultCmmiState = 'Closed';
    }

    onUpdateEvaluation(controlId, {
      status: newStatus,
      cmmiState: defaultCmmiState,
      implementationPct: defaultPct,
      evaluatedAt: new Date().toISOString()
    });
  }, [evaluations, onUpdateEvaluation]);

  const handleUpdateField = (controlId: string, updates: Partial<ControlEvaluation>) => {
    onUpdateEvaluation(controlId, updates);
  };

  // Jump to Next Unassessed Control (Zero window.alert — uses non-intrusive toast feedback)
  const handleJumpNextUnassessed = useCallback(() => {
    const unassessedIdx = filteredControls.findIndex(c => {
      const st = evaluations[c.id]?.status;
      return !st || st === 'not_implemented';
    });

    if (unassessedIdx !== -1) {
      if (viewMode === 'questionnaire') {
        setQuestionnaireIndex(unassessedIdx);
      } else {
        const targetElement = document.getElementById(`control-card-${filteredControls[unassessedIdx].id}`);
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
      triggerFeedback(`Jumped to next unassessed control: ${filteredControls[unassessedIdx].id}`);
    } else {
      triggerFeedback('All controls in the current filtered view have been evaluated!');
    }
  }, [filteredControls, evaluations, viewMode, triggerFeedback]);

  // Batch action: Mark all currently filtered as implemented (Zero window.confirm — uses 2-step inline confirmation)
  const executeBatchMarkImplemented = () => {
    filteredControls.forEach(c => {
      handleStatusChange(c.id, 'implemented');
    });
    setConfirmingBatchSatisfy(false);
    triggerFeedback(`Marked ${filteredControls.length} filtered controls as Implemented (100% weight).`);
  };

  const currentCategoryMeta = selectedCategory !== 'All' 
    ? AISMM_CATEGORIES.find(c => c.code === selectedCategory) 
    : null;

  // Active question in questionnaire mode
  const currentControl = filteredControls[questionnaireIndex] || filteredControls[0];

  // UX Decision: Domain Pragmatism — Keyboard-driven rapid control evaluation in Questionnaire Mode
  // Keys 1-4 set evaluation status, J / ArrowRight advances, K / ArrowLeft goes back, N jumps to next unassessed, G toggles SMART guidance.
  useEffect(() => {
    if (viewMode !== 'questionnaire' || !currentControl) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '1') {
        e.preventDefault();
        handleStatusChange(currentControl.id, 'implemented');
        triggerFeedback(`${currentControl.id} marked Implemented (Key 1)`);
      } else if (e.key === '2') {
        e.preventDefault();
        handleStatusChange(currentControl.id, 'partially_implemented');
        triggerFeedback(`${currentControl.id} marked Partially Met (Key 2)`);
      } else if (e.key === '3') {
        e.preventDefault();
        handleStatusChange(currentControl.id, 'not_implemented');
        triggerFeedback(`${currentControl.id} marked Not Implemented (Key 3)`);
      } else if (e.key === '4') {
        e.preventDefault();
        handleStatusChange(currentControl.id, 'not_applicable');
        triggerFeedback(`${currentControl.id} marked Not Applicable (Key 4)`);
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setQuestionnaireIndex(prev => Math.min(filteredControls.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuestionnaireIndex(prev => Math.max(0, prev - 1));
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleJumpNextUnassessed();
      } else if (e.key.toLowerCase() === 'g') {
        e.preventDefault();
        toggleGuidance(currentControl.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, currentControl, filteredControls.length, handleStatusChange, handleJumpNextUnassessed, toggleGuidance, triggerFeedback]);

  return (
    <div className="space-y-5" id="assessment-view-container">
      {/* Top Banner: CMMI Stage Gate Verification Bar & Progress Metrics */}
      <div className="pane p-5 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">📝</span>
              <h2 className="text-lg font-bold text-[var(--ink)] tracking-tight">
                CMMI x CSA-AISMM Assessment Questionnaire & Verification Engine
              </h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[var(--surface-card)] text-[var(--accent)] border border-[var(--ink-faint)] font-semibold">
                110 Control Objectives
              </span>
            </div>
            <p className="text-xs text-[var(--ink-muted)] mt-1 max-w-3xl leading-relaxed">
              Assess enterprise AI security maturity against the 12 CSA AISMM practice categories mapped to CMMI v3.0 process areas (RSKM, PPQA, VER, VAL, TS, DAR). Conformance requires satisfying &ge;85% of control objectives per maturity level.
            </p>
          </div>

          {/* Top Actions: AI Assist Toggle & View Switcher */}
          <div className="flex flex-wrap items-center gap-3 self-start lg:self-center">
            {/* AI Notes Assist Global Toggle & Active Model Badge */}
            <div className="flex items-center gap-2 bg-[var(--surface-card)] p-1.5 rounded-xl border border-[var(--ink-faint)] relative">
              <button
                type="button"
                onClick={toggleAIAssist}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 ${
                  aiAssistEnabled
                    ? 'bg-[var(--accent)] text-[var(--bg)] shadow-sm'
                    : 'bg-[var(--surface)] text-[var(--ink-muted)] border border-[var(--ink-faint)]'
                }`}
                title="Toggle AI Assist (Refine, Rephrase, Expand). Sample context remains available offline."
              >
                <span>{aiAssistEnabled ? '✨' : '⚪'}</span>
                <span>AI Assist: <strong>{aiAssistEnabled ? 'ON' : 'OFF'}</strong></span>
              </button>

              {aiAssistEnabled && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsProviderMenuOpen(!isProviderMenuOpen)}
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-card)] border border-[var(--ink-faint)] text-[var(--ink)] text-xs flex items-center gap-1.5 transition font-mono"
                    title="Select Local AI Runner / Endpoint"
                  >
                    <span>{activePlatformMeta.icon}</span>
                    <span className="font-semibold">{activePlatformMeta.name}</span>
                    <span className="text-[10px] text-[var(--ink-muted)]">▼</span>
                  </button>

                  {/* Provider Dropdown Popover */}
                  {isProviderMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-64 bg-[var(--surface)] border border-[var(--ink-faint)] rounded-xl shadow-2xl p-2 z-50 space-y-1 text-xs animate-scaleUp">
                      <div className="px-2 py-1 border-b border-[var(--ink-faint)] text-[11px] font-semibold text-[var(--ink-muted)]">
                        Select Active AI Runner:
                      </div>
                      {(['ollama', 'lmstudio', 'anythingllm', 'unsloth', 'custom', 'gemini', 'offline_heuristic'] as AIProviderType[]).map(pKey => {
                        const pMeta = LOCAL_AI_PLATFORMS[pKey];
                        const isSelected = activeProvider === pKey;
                        return (
                          <div
                            key={`provider-opt-${pKey}`}
                            onClick={() => handleSelectProvider(pKey)}
                            className={`p-2 rounded-lg cursor-pointer transition flex items-center justify-between ${
                              isSelected
                                ? 'bg-[var(--accent)] text-[var(--bg)] font-bold'
                                : 'hover:bg-[var(--surface-card)] text-[var(--ink)]'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span>{pMeta.icon}</span>
                              <div>
                                <div className="font-bold">{pMeta.name}</div>
                                <div className="text-[10px] opacity-75 line-clamp-1">{pMeta.defaultModel}</div>
                              </div>
                            </div>
                            {isSelected && <span className="font-bold">✓</span>}
                          </div>
                        );
                      })}

                      {onNavigateToHealth && (
                        <div className="pt-1.5 border-t border-[var(--ink-faint)]">
                          <button
                            type="button"
                            onClick={() => { setIsProviderMenuOpen(false); onNavigateToHealth(); }}
                            className="w-full py-1.5 px-2 text-center bg-[var(--surface-card)] hover:bg-[var(--ink-faint)] text-[var(--accent)] rounded-lg text-[11px] font-medium transition"
                          >
                            ⚙️ Test Local Endpoints in Console
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* View Mode Switcher: Questionnaire vs Grid Matrix */}
            <div className="flex items-center bg-[var(--surface-card)] p-1 rounded-xl border border-[var(--ink-faint)]">
              <button
                onClick={() => setViewMode('questionnaire')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 ${
                  viewMode === 'questionnaire'
                    ? 'bg-[var(--accent)] text-[var(--bg)] shadow'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
                id="switch-questionnaire-mode"
              >
                <span>📋</span>
                <span>Questionnaire Flow</span>
              </button>
              <button
                onClick={() => setViewMode('matrix')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 ${
                  viewMode === 'matrix'
                    ? 'bg-[var(--accent)] text-[var(--bg)] shadow'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
                id="switch-matrix-mode"
              >
                <span>📊</span>
                <span>Full Audit Matrix</span>
              </button>
            </div>
          </div>
        </div>

        {/* Global Progress Bar & 85% Stage Gate Threshold Rule */}
        <div className="space-y-2 pt-2 border-t border-[var(--ink-faint)]">
          <div className="flex flex-wrap items-center justify-between text-xs gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[var(--ink)] font-semibold">Overall Assessment Progress:</span>
              <span className="font-bold text-[var(--accent)]">{globalCompletionPct}% Complete</span>
              <span className="text-[var(--ink-muted)]">({globalImplemented + globalPartial + globalNA} / {totalInScope} in-scope evaluated)</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={handleJumpNextUnassessed}
                className="px-2.5 py-1 bg-[var(--surface-card)] hover:bg-[var(--ink-faint)] text-[var(--accent)] border border-[var(--ink-faint)] rounded-lg transition flex items-center gap-1 font-medium"
                title="Jump to the next unassessed question"
                id="jump-next-unassessed-btn"
              >
                <span>⏩</span>
                <span>Next Unassessed ({globalNotImplemented})</span>
              </button>
            </div>
          </div>

          {/* Progress Bar Container */}
          <div className="w-full bg-[var(--surface-card)] h-3 rounded-full overflow-hidden border border-[var(--ink-faint)] flex relative">
            {/* 85% CMMI Stage Gate Milestone Marker */}
            <div 
              className="absolute top-0 bottom-0 w-0.5 bg-amber-400 z-10 shadow-glow" 
              style={{ left: '85%' }}
              title="85% CMMI Stage Gate Pass Requirement"
            />
            <div 
              className="bg-emerald-500 transition-all duration-500 h-full"
              style={{ width: `${totalInScope > 0 ? (globalImplemented / totalInScope) * 100 : 0}%` }}
              title={`Implemented: ${globalImplemented}`}
            />
            <div 
              className="bg-amber-500 transition-all duration-500 h-full"
              style={{ width: `${totalInScope > 0 ? (globalPartial / totalInScope) * 100 : 0}%` }}
              title={`Partially Implemented: ${globalPartial}`}
            />
            <div 
              className="bg-slate-600 transition-all duration-500 h-full"
              style={{ width: `${totalInScope > 0 ? (globalNA / totalInScope) * 100 : 0}%` }}
              title={`Not Applicable: ${globalNA}`}
            />
          </div>

          {/* Status Breakdown Legend */}
          <div className="flex flex-wrap items-center justify-between text-[11px] text-[var(--ink-muted)] gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-[var(--ink)] font-medium">{globalImplemented} Implemented (100%)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-[var(--ink)] font-medium">{globalPartial} Partial (50%)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                <span className="text-[var(--ink)] font-medium">{globalNotImplemented} Not Met (0%)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                <span className="text-[var(--ink)] font-medium">{globalNA} N/A Exemption</span>
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-amber-500 font-semibold">
              <span>⚠️</span>
              <span>85% Conformance Rule Enforced for Staged Level Advancement</span>
            </div>
          </div>
        </div>
      </div>

      {/* Domain and Category Filter Bar */}
      <div className="pane p-4 shadow-md space-y-3">
        {/* Domain Tabs */}
        <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-[var(--ink-faint)]">
          <span className="text-xs font-semibold text-[var(--ink-muted)] mr-1">Domain:</span>
          <button
            onClick={() => { setSelectedDomain('All'); setSelectedCategory('All'); setQuestionnaireIndex(0); }}
            className={`px-3 py-1 text-xs font-medium rounded-lg transition ${
              selectedDomain === 'All'
                ? 'bg-[var(--accent)] text-[var(--bg)] shadow font-bold'
                : 'bg-[var(--surface-card)] text-[var(--ink)] hover:bg-[var(--ink-faint)]'
            }`}
            id="domain-all-btn"
          >
            All Domains (110)
          </button>
          {AISMM_DOMAINS.map(dom => (
            <button
              key={`dom-btn-${dom.id}`}
              onClick={() => { setSelectedDomain(dom.id); setSelectedCategory('All'); setQuestionnaireIndex(0); }}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition flex items-center gap-1.5 ${
                selectedDomain === dom.id
                  ? 'bg-[var(--accent)] text-[var(--bg)] shadow font-bold'
                  : 'bg-[var(--surface-card)] text-[var(--ink)] hover:bg-[var(--ink-faint)]'
              }`}
              id={`domain-${dom.id}-btn`}
            >
              <span>{dom.icon}</span>
              <span>{dom.name}</span>
            </button>
          ))}
        </div>

        {/* 12 Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            onClick={() => { setSelectedCategory('All'); setQuestionnaireIndex(0); }}
            className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition ${
              selectedCategory === 'All'
                ? 'bg-[var(--accent)] text-[var(--bg)] font-bold shadow'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-card)]'
            }`}
            id="cat-all-btn"
          >
            All Categories
          </button>

          {AISMM_CATEGORIES
            .filter(cat => selectedDomain === 'All' || cat.domain === selectedDomain)
            .map(cat => {
              const isSelected = selectedCategory === cat.code;
              const catControls = AISMM_CONTROLS.filter(c => c.code === cat.code);
              const catEvaluated = catControls.filter(c => evaluations[c.id]?.status && evaluations[c.id]?.status !== 'not_implemented').length;
              
              return (
                <button
                  key={`cat-pill-${cat.code}`}
                  onClick={() => { setSelectedCategory(cat.code); setQuestionnaireIndex(0); }}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-[var(--accent)] text-[var(--bg)] font-bold shadow'
                      : 'bg-[var(--surface-card)] text-[var(--ink)] hover:bg-[var(--ink-faint)]'
                  }`}
                  title={`${cat.name} (${cat.domain})`}
                  id={`cat-${cat.code}-btn`}
                >
                  <span className="font-mono">{cat.code}</span>
                  <span className="hidden sm:inline">{cat.name}</span>
                  <span className={`text-[10px] px-1 py-0.2 rounded-full ${isSelected ? 'bg-[var(--bg)] text-[var(--accent)]' : 'bg-[var(--surface)] text-[var(--ink-muted)]'}`}>
                    {catEvaluated}/{cat.totalControls}
                  </span>
                </button>
              );
            })}
        </div>

        {/* Primary Search & Progressive Disclosure Toggle for Secondary Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {/* Progressive Disclosure Toggle Button */}
            <button
              type="button"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`px-3 py-1.5 rounded-lg border font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                showAdvancedFilters || activeSecondaryFilterCount > 0
                  ? 'bg-[var(--primary)]/10 text-[var(--primary)] border-[var(--primary)]/40'
                  : 'bg-[var(--surface-card)] text-[var(--ink)] border-[var(--ink-faint)] hover:bg-[var(--ink-faint)]'
              }`}
              id="toggle-advanced-filters-btn"
            >
              <span>⚙️</span>
              <span>Advanced Filters</span>
              {activeSecondaryFilterCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-[10px] font-bold">
                  {activeSecondaryFilterCount}
                </span>
              )}
              <span className="text-[10px]">{showAdvancedFilters ? '▲' : '▼'}</span>
            </button>

            {(selectedDomain !== 'All' || selectedCategory !== 'All' || activeSecondaryFilterCount > 0 || searchQuery.trim() !== '') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedDomain('All');
                  setSelectedCategory('All');
                  setSelectedLevel('All');
                  setSelectedMode('All');
                  setSelectedStatus('All');
                  setSearchQuery('');
                  setQuestionnaireIndex(0);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-card)] hover:bg-[var(--ink-faint)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--ink-faint)] font-medium transition cursor-pointer"
              >
                ✕ Clear All
              </button>
            )}

            {/* Inline Status Notification Pill */}
            {inlineBannerMessage && (
              <span className="px-3 py-1 rounded-lg bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/30 font-mono text-[11px] font-bold animate-fadeIn">
                ✓ {inlineBannerMessage}
              </span>
            )}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setQuestionnaireIndex(0); }}
              placeholder="Search controls, AICM, ISO, CMMI..."
              className="w-full bg-[var(--surface-card)] border border-[var(--ink-faint)] rounded-lg px-3 py-1.5 pl-8 text-[var(--ink)] placeholder-[var(--ink-muted)] text-xs focus:outline-none focus:border-[var(--accent)]"
              id="search-controls-input"
            />
            <span className="absolute left-2.5 top-2 text-[var(--ink-muted)]">🔍</span>
          </div>
        </div>

        {/* Collapsible Secondary Filter Drawer (Level, Mode, Status) */}
        {(showAdvancedFilters || activeSecondaryFilterCount > 0) && (
          <div className="flex flex-wrap items-center gap-2.5 pt-2.5 border-t border-[var(--ink-faint)] text-xs animate-fadeIn">
            {/* Level Filter */}
            <div className="flex items-center bg-[var(--surface-card)] rounded-lg border border-[var(--ink-faint)] px-2.5 py-1.5 gap-1.5">
              <span className="text-[var(--ink-muted)] font-semibold">CMMI Level:</span>
              <select
                value={selectedLevel}
                onChange={e => { setSelectedLevel(e.target.value === 'All' ? 'All' : parseInt(e.target.value, 10)); setQuestionnaireIndex(0); }}
                className="bg-transparent text-[var(--ink)] font-bold focus:outline-none cursor-pointer"
                id="filter-level-select"
              >
                <option value="All" className="bg-[var(--surface)] text-[var(--ink)]">All Levels (L2-L5)</option>
                <option value="2" className="bg-[var(--surface)] text-[var(--ink)]">Level 2 (Managed)</option>
                <option value="3" className="bg-[var(--surface)] text-[var(--ink)]">Level 3 (Defined)</option>
                <option value="4" className="bg-[var(--surface)] text-[var(--ink)]">Level 4 (Quantitatively Managed)</option>
                <option value="5" className="bg-[var(--surface)] text-[var(--ink)]">Level 5 (Optimizing)</option>
              </select>
            </div>

            {/* Assessment Mode Filter */}
            <div className="flex items-center bg-[var(--surface-card)] rounded-lg border border-[var(--ink-faint)] px-2.5 py-1.5 gap-1.5">
              <span className="text-[var(--ink-muted)] font-semibold">Mode:</span>
              <select
                value={selectedMode}
                onChange={e => { setSelectedMode(e.target.value as AssessmentMode | 'All'); setQuestionnaireIndex(0); }}
                className="bg-transparent text-[var(--ink)] font-bold focus:outline-none cursor-pointer"
                id="filter-mode-select"
              >
                <option value="All" className="bg-[var(--surface)] text-[var(--ink)]">All Modes</option>
                <option value="Automated" className="bg-[var(--surface)] text-[var(--ink)]">🤖 Automated</option>
                <option value="Manual" className="bg-[var(--surface)] text-[var(--ink)]">👤 Manual</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center bg-[var(--surface-card)] rounded-lg border border-[var(--ink-faint)] px-2.5 py-1.5 gap-1.5">
              <span className="text-[var(--ink-muted)] font-semibold">Status:</span>
              <select
                value={selectedStatus}
                onChange={e => { setSelectedStatus(e.target.value as ControlStatus | 'All'); setQuestionnaireIndex(0); }}
                className="bg-transparent text-[var(--ink)] font-bold focus:outline-none cursor-pointer"
                id="filter-status-select"
              >
                <option value="All" className="bg-[var(--surface)] text-[var(--ink)]">All Statuses</option>
                <option value="implemented" className="bg-[var(--surface)] text-[var(--ink)]">✓ Implemented</option>
                <option value="partially_implemented" className="bg-[var(--surface)] text-[var(--ink)]">◐ Partially Implemented</option>
                <option value="not_implemented" className="bg-[var(--surface)] text-[var(--ink)]">✕ Not Met</option>
                <option value="not_applicable" className="bg-[var(--surface)] text-[var(--ink)]">⚪ N/A</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODE 1: STEP-BY-STEP GUIDED QUESTIONNAIRE VIEW */}
      {/* ========================================================================= */}
      {viewMode === 'questionnaire' && (
        <div className="space-y-4" id="questionnaire-flow-section">
          {/* Keyboard Fast-Triage Accelerator Bar */}
          <div className="bg-[var(--surface-card)] px-4 py-2 rounded-[var(--radius)] border border-[var(--ink-faint)] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--ink-muted)]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[var(--ink)]">⌨️ Fast Keyboard Triage:</span>
              <span className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--ink-faint)] text-[var(--ink)]"><kbd className="font-bold text-[var(--secondary)]">1</kbd> Implemented</span>
              <span className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--ink-faint)] text-[var(--ink)]"><kbd className="font-bold text-[var(--primary)]">2</kbd> Partial</span>
              <span className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--ink-faint)] text-[var(--ink)]"><kbd className="font-bold text-[var(--destructive)]">3</kbd> Not Met</span>
              <span className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--ink-faint)] text-[var(--ink)]"><kbd className="font-bold">4</kbd> N/A</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--ink-faint)] text-[var(--ink)]"><kbd className="font-bold">←/→</kbd> or <kbd className="font-bold">K/J</kbd> Prev/Next</span>
              <span className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--ink-faint)] text-[var(--ink)]"><kbd className="font-bold">N</kbd> Next Unassessed</span>
              <span className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--ink-faint)] text-[var(--ink)]"><kbd className="font-bold">G</kbd> Toggle Guidance</span>
            </div>
          </div>

          {filteredControls.length === 0 ? (
            <div className="text-center py-12 pane text-[var(--ink-muted)]">
              <p className="text-sm font-semibold text-[var(--ink)]">No controls match the current filter criteria.</p>
              <p className="text-xs mt-1">Reset active filters to restore the 110 CSA-AISMM control objectives.</p>
              <button
                onClick={() => { setSelectedDomain('All'); setSelectedCategory('All'); setSelectedLevel('All'); setSelectedMode('All'); setSelectedStatus('All'); setSearchQuery(''); }}
                className="mt-3 px-4 py-1.5 bg-[var(--accent)] text-[var(--bg)] text-xs font-bold rounded-lg shadow transition cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            (() => {
              const control = currentControl;
              const evaluation = evaluations[control.id] || { controlId: control.id, status: 'not_implemented' };
              const isGuidanceOpen = !!expandedGuidance[control.id];
              const isCmmiOpen = !!expandedCmmiDrawer[control.id];
              const evidenceCount = evidenceArtifactsCount[control.id] || 0;

              const levelDef = CMMI_LEVEL_DEFINITIONS.find(l => l.level === control.level);

              const levelBadgeColor = 
                control.level === 2 ? 'bg-[var(--secondary)]/15 text-[var(--secondary)] border-[var(--secondary)]/40' :
                control.level === 3 ? 'bg-[var(--primary)]/15 text-[var(--primary)] border-[var(--primary)]/40' :
                control.level === 4 ? 'bg-[var(--accent-3)]/15 text-[var(--accent-3)] border-[var(--accent-3)]/40' :
                'bg-[var(--accent)]/15 text-[var(--accent)] border-[var(--accent)]/40';

              return (
                <div className="pane rounded-2xl shadow-xl overflow-hidden" id={`question-step-${control.id}`}>
                  {/* Step Navigation Header */}
                  <div className="bg-[var(--surface-card)] px-6 py-3.5 border-b border-[var(--ink-faint)] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[var(--ink-muted)]">Question:</span>
                      <span className="font-bold text-[var(--accent)] bg-[var(--surface)] px-2 py-0.5 rounded border border-[var(--ink-faint)] font-mono">
                        {questionnaireIndex + 1} of {filteredControls.length}
                      </span>
                      <span className="text-[var(--ink-faint)]">|</span>
                      <span className="text-[var(--ink)] font-semibold">{control.domain} &gt; {control.category}</span>
                    </div>

                    {/* Stepper Buttons */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setQuestionnaireIndex(prev => Math.max(0, prev - 1))}
                        disabled={questionnaireIndex === 0}
                        className="px-3 py-1 bg-[var(--surface)] hover:bg-[var(--surface-card)] disabled:opacity-40 disabled:cursor-not-allowed text-[var(--ink)] rounded-lg border border-[var(--ink-faint)] transition flex items-center gap-1 font-medium cursor-pointer"
                        id="prev-question-btn"
                      >
                        <span>◀</span>
                        <span>Previous (K)</span>
                      </button>
                      <button
                        onClick={() => setQuestionnaireIndex(prev => Math.min(filteredControls.length - 1, prev + 1))}
                        disabled={questionnaireIndex === filteredControls.length - 1}
                        className="px-3 py-1 bg-[var(--surface)] hover:bg-[var(--surface-card)] disabled:opacity-40 disabled:cursor-not-allowed text-[var(--ink)] rounded-lg border border-[var(--ink-faint)] transition flex items-center gap-1 font-medium cursor-pointer"
                        id="next-question-btn"
                      >
                        <span>Next (J)</span>
                        <span>▶</span>
                      </button>
                    </div>
                  </div>

                  {/* Main Question Card Body */}
                  <div className="p-6 space-y-6">
                    {/* Control Badges & Title */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-[var(--accent)] px-2.5 py-1 rounded-lg bg-[var(--surface-card)] border border-[var(--ink-faint)] shadow-sm">
                          {control.id}
                        </span>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${levelBadgeColor}`}>
                          CMMI Level {control.level} ({levelDef?.name.split(':')[1]?.trim() || 'Defined'})
                        </span>
                        <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-[var(--surface-card)] text-[var(--ink)] border border-[var(--ink-faint)]">
                          {control.mode === 'Automated' ? '🤖 Automated Assessment' : control.mode === 'Manual' ? '👤 Manual Attestation' : '🔄 Automated / Manual'}
                        </span>
                        {control.deploymentTypes.map(dt => (
                          <span key={`dt-tag-${dt}`} className="text-xs px-2 py-0.5 rounded bg-[var(--surface-card)] text-[var(--ink-muted)] border border-[var(--ink-faint)]">
                            Scope: {dt}
                          </span>
                        ))}
                        {control.cmmiProcessArea && (
                          <span className="text-xs px-2 py-0.5 rounded bg-[var(--surface-card)] text-[var(--accent)] border border-[var(--ink-faint)] font-mono font-bold">
                            CMMI: {control.cmmiProcessArea}
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-bold text-[var(--ink)] pt-1 tracking-tight">
                        {control.name}
                      </h3>

                      <div className="p-4 bg-[var(--surface-card)] rounded-xl border border-[var(--ink-faint)] text-[var(--ink)] text-sm leading-relaxed">
                        {control.description}
                      </div>

                      {/* AI Governance & Regulatory Crosswalk Quick Bar (High-Contrast AstroVista Pills) */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono pt-1">
                        <span className="px-2.5 py-0.5 rounded bg-[var(--secondary)]/10 text-[var(--secondary)] border border-[var(--secondary)]/30 font-semibold flex items-center gap-1" title="ISO/IEC 42001 Clause Alignment">
                          <span>🌐</span>
                          <span>ISO 42001: {control.code === 'GOV' ? 'Clause 5.2' : control.code === 'MOD' ? 'Annex A.8' : control.code === 'APP' ? 'Annex A.9.6' : control.code === 'DAT' ? 'Annex A.7.2' : control.code === 'CMP' ? 'Clause 8.2' : 'Clause 6.1'}</span>
                        </span>
                        <span className="px-2.5 py-0.5 rounded bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/30 font-semibold flex items-center gap-1" title="NIST AI RMF 1.0 Subcategory Mapping">
                          <span>🛡️</span>
                          <span>NIST AI RMF: {control.code === 'GOV' ? 'GOVERN 1.2' : control.code === 'MOD' ? 'MEASURE 2.1' : control.code === 'APP' ? 'MEASURE 2.7' : control.code === 'DAT' ? 'MEASURE 2.10' : control.code === 'CMP' ? 'MEASURE 2.11' : 'MANAGE 2.2'}</span>
                        </span>
                        <span className="px-2.5 py-0.5 rounded bg-[var(--surface-card)] text-[var(--ink)] border border-[var(--ink-faint)] font-semibold flex items-center gap-1" title="EU AI Act Article Statutory Requirement">
                          <span>⚖️</span>
                          <span>EU AI Act: {control.code === 'GOV' ? 'Art 9 / Art 16' : control.code === 'MOD' ? 'Art 11 & 28' : control.code === 'APP' ? 'Art 15' : control.code === 'DAT' ? 'Art 10' : control.code === 'CMP' ? 'Annex IV / Art 27' : 'Art 14'}</span>
                        </span>
                      </div>
                    </div>

                    {/* Interactive Evaluation Choice Selector (Radio Cards with Keyboard Shortcut Badges) */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                        Select Compliance Evaluation Status (or press keys 1–4):
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" id={`evaluation-options-${control.id}`}>
                        {/* Implemented Option */}
                        <label 
                          onClick={() => handleStatusChange(control.id, 'implemented')}
                          className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                            evaluation.status === 'implemented'
                              ? 'bg-[var(--secondary)]/15 border-[var(--secondary)] text-[var(--ink)] shadow-md scale-[1.01]'
                              : 'bg-[var(--surface-card)] border-[var(--ink-faint)] text-[var(--ink)] hover:border-[var(--secondary)] hover:bg-[var(--surface)]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[var(--secondary)] flex items-center gap-1.5">
                              <span>✓</span>
                              <span>Implemented</span>
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--secondary)]/20 text-[var(--secondary)] font-mono font-bold">
                              [1] • 1.0 Wt
                            </span>
                          </div>
                          <p className="text-xs text-[var(--ink-muted)] mt-2">
                            Fully satisfied across &ge;85% of deployments with verifiable objective evidence.
                          </p>
                        </label>

                        {/* Partially Implemented Option */}
                        <label 
                          onClick={() => handleStatusChange(control.id, 'partially_implemented')}
                          className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                            evaluation.status === 'partially_implemented'
                              ? 'bg-[var(--primary)]/15 border-[var(--primary)] text-[var(--ink)] shadow-md scale-[1.01]'
                              : 'bg-[var(--surface-card)] border-[var(--ink-faint)] text-[var(--ink)] hover:border-[var(--primary)] hover:bg-[var(--surface)]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[var(--primary)] flex items-center gap-1.5">
                              <span>◐</span>
                              <span>Partially Met</span>
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--primary)]/20 text-[var(--primary)] font-mono font-bold">
                              [2] • 0.5 Wt
                            </span>
                          </div>
                          <p className="text-xs text-[var(--ink-muted)] mt-2">
                            Policy or pilot in progress; partial rollout not yet meeting the 85% threshold.
                          </p>
                        </label>

                        {/* Not Implemented Option */}
                        <label 
                          onClick={() => handleStatusChange(control.id, 'not_implemented')}
                          className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                            evaluation.status === 'not_implemented' || !evaluation.status
                              ? 'bg-[var(--destructive)]/10 border-[var(--destructive)] text-[var(--ink)] shadow-md scale-[1.01]'
                              : 'bg-[var(--surface-card)] border-[var(--ink-faint)] text-[var(--ink)] hover:border-[var(--destructive)] hover:bg-[var(--surface)]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[var(--destructive)] flex items-center gap-1.5">
                              <span>✕</span>
                              <span>Not Implemented</span>
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--destructive)]/15 text-[var(--destructive)] font-mono font-bold">
                              [3] • 0.0 Pts
                            </span>
                          </div>
                          <p className="text-xs text-[var(--ink-muted)] mt-2">
                            Gap identified. Control objective is absent or ad-hoc with no formal governance.
                          </p>
                        </label>

                        {/* Not Applicable Option */}
                        <label 
                          onClick={() => handleStatusChange(control.id, 'not_applicable')}
                          className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                            evaluation.status === 'not_applicable'
                              ? 'bg-[var(--surface)] border-[var(--accent)] text-[var(--ink)] shadow-md scale-[1.01]'
                              : 'bg-[var(--surface-card)] border-[var(--ink-faint)] text-[var(--ink)] hover:border-[var(--ink-muted)] hover:bg-[var(--surface)]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[var(--ink-muted)] flex items-center gap-1.5">
                              <span>⚪</span>
                              <span>Not Applicable</span>
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface)] text-[var(--ink-muted)] font-mono font-bold">
                              [4] • Exempt
                            </span>
                          </div>
                          <p className="text-xs text-[var(--ink-muted)] mt-2">
                            Formally exempt from target deployment scope (e.g. self-hosted rule in SaaS-only estate).
                          </p>
                        </label>
                      </div>
                    </div>

                    {/* Mappings & Framework Crosswalk Bar */}
                    <div className="p-3 bg-[var(--surface-card)] rounded-xl border border-[var(--ink-faint)] flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[var(--ink-muted)] font-semibold">CSA AICM:</span>
                        {control.aicmMapping.map(m => (
                          <span key={`aicm-pill-${m}`} className="px-2 py-0.5 rounded bg-[var(--surface)] text-[var(--ink)] font-mono text-[11px] border border-[var(--ink-faint)]">
                            {m}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-1 text-[var(--ink-muted)]">
                        <span className="font-medium">Standards Crosswalk:</span>
                        <span className="text-[var(--ink)] font-medium">{control.externalRefs}</span>
                      </div>
                    </div>

                    {/* Primary Assessor Findings, Evidence Notes & AI Assist Block */}
                    <div className="p-4 bg-[var(--surface-card)] rounded-xl border border-[var(--ink-faint)] space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold uppercase tracking-wider text-[var(--ink)] flex items-center gap-1.5">
                          <span>📝</span>
                          <span>Assessor Findings, Implementation Notes & Evidence Context</span>
                        </label>
                        <span className="text-[10px] text-[var(--ink-muted)] font-mono">
                          {evaluation.notes ? `${evaluation.notes.length} characters` : 'No draft notes recorded'}
                        </span>
                      </div>

                      <textarea
                        rows={3}
                        value={evaluation.notes || ''}
                        onChange={e => handleUpdateField(control.id, { notes: e.target.value })}
                        placeholder={`Provide justification, evidence citations, model training/deployment details for ${control.id}... (Click "Sample" below for ready-made baseline context or use AI Refine/Expand)`}
                        className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded-xl p-3 text-[var(--ink)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)] text-xs leading-relaxed transition"
                        id={`questionnaire-notes-input-${control.id}`}
                      />

                      {/* AI & Offline Notes Assist Bar */}
                      <NotesAssistBar
                        control={control}
                        industrySector={industrySector}
                        currentValue={evaluation.notes || ''}
                        onApplyText={(newText) => handleUpdateField(control.id, { notes: newText })}
                        aiAssistEnabled={aiAssistEnabled}
                        activeProvider={activeProvider}
                        onOpenSettings={onNavigateToHealth}
                      />
                    </div>

                    {/* Azure DevOps CMMI Work Item & Auditor Drawer Toggle Buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex items-center gap-2 text-xs">
                        {/* CMMI Work Item Tracking Drawer Toggle */}
                        <button
                          onClick={() => toggleCmmiDrawer(control.id)}
                          className={`px-3 py-1.5 rounded-lg border transition flex items-center gap-1.5 font-medium ${
                            isCmmiOpen
                              ? 'bg-[var(--accent)] text-[var(--bg)] border-[var(--accent)] shadow'
                              : 'bg-[var(--surface-card)] text-[var(--ink)] border-[var(--ink-faint)] hover:bg-[var(--ink-faint)]'
                          }`}
                          id={`toggle-cmmi-drawer-${control.id}`}
                        >
                          <span>📋</span>
                          <span>Azure DevOps CMMI Work Item ({evaluation.cmmiState || 'Proposed'})</span>
                          <span className="text-[10px]">{isCmmiOpen ? '▲' : '▼'}</span>
                        </button>

                        {/* SMART Guidance Toggle */}
                        <button
                          onClick={() => toggleGuidance(control.id)}
                          className={`px-3 py-1.5 rounded-lg border transition flex items-center gap-1.5 font-medium ${
                            isGuidanceOpen
                              ? 'bg-[var(--accent)] text-[var(--bg)] border-[var(--accent)] shadow'
                              : 'bg-[var(--surface-card)] text-[var(--ink)] border-[var(--ink-faint)] hover:bg-[var(--ink-faint)]'
                          }`}
                          id={`toggle-guidance-btn-${control.id}`}
                        >
                          <span>💡</span>
                          <span>SMART Guidance & Audit Criteria</span>
                          <span className="text-[10px]">{isGuidanceOpen ? '▲' : '▼'}</span>
                        </button>
                      </div>

                      {/* Evidence Attachment Button */}
                      <button
                        onClick={() => onLinkEvidenceModal && onLinkEvidenceModal(control.id)}
                        className="px-3 py-1.5 bg-[var(--surface-card)] hover:bg-[var(--ink-faint)] text-[var(--accent)] rounded-lg border border-[var(--ink-faint)] transition flex items-center gap-1.5 text-xs font-semibold"
                        id={`attach-evidence-btn-${control.id}`}
                      >
                        <span>🔒</span>
                        <span>Evidence Locker ({evidenceCount} Artifacts)</span>
                      </button>
                    </div>

                    {/* Collapsible Section: CMMI Work Item Details (Azure DevOps Process Guidance) */}
                    {isCmmiOpen && (
                      <div className="p-4 bg-[var(--surface-card)] rounded-xl border border-[var(--ink-faint)] space-y-4 text-xs animate-fadeIn">
                        <div className="flex items-center justify-between border-b border-[var(--ink-faint)] pb-2">
                          <h4 className="font-bold text-[var(--accent)] flex items-center gap-1.5 text-xs">
                            <span>🏛️</span>
                            <span>Azure DevOps CMMI Work Item Details & Verification State</span>
                          </h4>
                          <span className="text-[10px] text-[var(--ink-muted)] font-mono">
                            CMMI v3.0 Verification Model
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          {/* Work Item Type */}
                          <div className="space-y-1">
                            <label className="text-[var(--ink-muted)] font-medium">Work Item Type:</label>
                            <select
                              value={evaluation.cmmiWorkItemType || 'Requirement'}
                              onChange={e => handleUpdateField(control.id, { cmmiWorkItemType: e.target.value as CMMIWorkItemType })}
                              className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                            >
                              <option value="Requirement" className="bg-[var(--surface)] text-[var(--ink)]">Requirement (Objective)</option>
                              <option value="Risk" className="bg-[var(--surface)] text-[var(--ink)]">Risk (Non-compliance)</option>
                              <option value="Change Request" className="bg-[var(--surface)] text-[var(--ink)]">Change Request</option>
                              <option value="Review" className="bg-[var(--surface)] text-[var(--ink)]">Review / Audit Verification</option>
                              <option value="Task" className="bg-[var(--surface)] text-[var(--ink)]">Remediation Task</option>
                            </select>
                          </div>

                          {/* CMMI State */}
                          <div className="space-y-1">
                            <label className="text-[var(--ink-muted)] font-medium">CMMI Workflow State:</label>
                            <select
                              value={evaluation.cmmiState || 'Proposed'}
                              onChange={e => handleUpdateField(control.id, { cmmiState: e.target.value as CMMIState })}
                              className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded-lg px-2.5 py-1.5 text-[var(--accent)] focus:outline-none focus:border-[var(--accent)] cursor-pointer font-semibold"
                            >
                              <option value="Proposed" className="bg-[var(--surface)] text-[var(--ink)]">Proposed (Identified Gap)</option>
                              <option value="Active" className="bg-[var(--surface)] text-[var(--ink)]">Active (In Progress)</option>
                              <option value="Resolved" className="bg-[var(--surface)] text-[var(--ink)]">Resolved (Implemented)</option>
                              <option value="Closed" className="bg-[var(--surface)] text-[var(--ink)]">Closed (Verified & Signed)</option>
                            </select>
                          </div>

                          {/* Severity */}
                          <div className="space-y-1">
                            <label className="text-[var(--ink-muted)] font-medium">Risk Severity:</label>
                            <select
                              value={evaluation.cmmiSeverity || (control.level <= 2 ? '1 - Critical' : control.level === 3 ? '2 - High' : '3 - Medium')}
                              onChange={e => handleUpdateField(control.id, { cmmiSeverity: e.target.value as CMMISeverity })}
                              className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                            >
                              <option value="1 - Critical" className="bg-[var(--surface)] text-[var(--ink)]">1 - Critical Impact</option>
                              <option value="2 - High" className="bg-[var(--surface)] text-[var(--ink)]">2 - High Impact</option>
                              <option value="3 - Medium" className="bg-[var(--surface)] text-[var(--ink)]">3 - Medium Impact</option>
                              <option value="4 - Low" className="bg-[var(--surface)] text-[var(--ink)]">4 - Low Impact</option>
                            </select>
                          </div>

                          {/* Implementation Percentage */}
                          <div className="space-y-1">
                            <div className="flex justify-between">
                              <label className="text-[var(--ink-muted)] font-medium">Capability Rollout:</label>
                              <span className="font-bold text-[var(--accent)]">{evaluation.implementationPct ?? (evaluation.status === 'implemented' ? 100 : evaluation.status === 'partially_implemented' ? 50 : 0)}%</span>
                            </div>
                            <input
                              type="range"
                              min="0"
                              max="100"
                              step="5"
                              value={evaluation.implementationPct ?? (evaluation.status === 'implemented' ? 100 : evaluation.status === 'partially_implemented' ? 50 : 0)}
                              onChange={e => handleUpdateField(control.id, { implementationPct: parseInt(e.target.value, 10) })}
                              className="w-full h-1.5 bg-[var(--surface)] rounded-lg appearance-none cursor-pointer accent-[var(--accent)]"
                            />
                          </div>
                        </div>

                        {/* Remediation Assignment & Target Date */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[var(--ink-muted)] font-medium">Remediation Owner / Team:</label>
                            <input
                              type="text"
                              value={evaluation.remediationOwner || ''}
                              onChange={e => handleUpdateField(control.id, { remediationOwner: e.target.value })}
                              placeholder="e.g. AI SecOps / Data Engineering Team"
                              className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded-lg px-3 py-1.5 text-[var(--ink)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[var(--ink-muted)] font-medium">Target Remediation Date:</label>
                            <input
                              type="date"
                              value={evaluation.targetDate || ''}
                              onChange={e => handleUpdateField(control.id, { targetDate: e.target.value })}
                              className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded-lg px-3 py-1.5 text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                            />
                          </div>
                        </div>

                        {/* Assessor Verification Notes */}
                        <div className="space-y-1">
                          <label className="text-[var(--ink-muted)] font-medium">Assessor Findings, Evidence Notes & Compliance Justification:</label>
                          <textarea
                            rows={2}
                            value={evaluation.notes || ''}
                            onChange={e => handleUpdateField(control.id, { notes: e.target.value })}
                            placeholder="Enter specific audit observations, config references, policy links, or justification for exemptions..."
                            className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded-lg p-2.5 text-[var(--ink)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)] resize-none text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {/* Collapsible Section: SMART Guidance & Criteria */}
                    {isGuidanceOpen && (
                      <div className="p-4 bg-[var(--surface-card)] rounded-xl border border-[var(--ink-faint)] space-y-3 text-xs animate-fadeIn">
                        <div className="flex items-center justify-between border-b border-[var(--ink-faint)] pb-2">
                          <h4 className="font-bold text-[var(--accent)] flex items-center gap-1.5 text-xs">
                            <span>🎯</span>
                            <span>SMART Implementation & Verification Guidance</span>
                          </h4>
                          <span className="text-[10px] text-[var(--ink-muted)]">Target SLA: {control.smartGuidance.timeBound}</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                          <div className="p-2.5 bg-[var(--surface)] rounded-lg border border-[var(--ink-faint)]">
                            <span className="font-bold text-[var(--accent)]">Specific: </span>
                            <span className="text-[var(--ink)]">{control.smartGuidance.specific}</span>
                          </div>
                          <div className="p-2.5 bg-[var(--surface)] rounded-lg border border-[var(--ink-faint)]">
                            <span className="font-bold text-[var(--accent)]">Measurable: </span>
                            <span className="text-[var(--ink)]">{control.smartGuidance.measurable}</span>
                          </div>
                          <div className="p-2.5 bg-[var(--surface)] rounded-lg border border-[var(--ink-faint)]">
                            <span className="font-bold text-[var(--accent)]">Achievable: </span>
                            <span className="text-[var(--ink)]">{control.smartGuidance.achievable}</span>
                          </div>
                          <div className="p-2.5 bg-[var(--surface)] rounded-lg border border-[var(--ink-faint)]">
                            <span className="font-bold text-[var(--accent)]">Relevant: </span>
                            <span className="text-[var(--ink)]">{control.smartGuidance.relevant}</span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[var(--ink-faint)] flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[var(--ink-muted)]">Suggested Evidence Artifacts:</span>
                          {control.smartGuidance.suggestedArtifacts.map((art, aIdx) => (
                            <span key={`sg-art-${aIdx}`} className="px-2 py-0.5 rounded bg-[var(--surface)] text-[var(--ink)] text-[11px] border border-[var(--ink-faint)]">
                              📄 {art}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Step Footer with Progress Quick Actions */}
                  <div className="bg-[var(--surface-card)] px-6 py-4 border-t border-[var(--ink-faint)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const nextIdx = (questionnaireIndex + 1) % filteredControls.length;
                          setQuestionnaireIndex(nextIdx);
                        }}
                        className="px-4 py-2 bg-[var(--accent)] text-[var(--bg)] font-semibold rounded-lg shadow-md transition flex items-center gap-1.5"
                        id="save-and-continue-btn"
                      >
                        <span>Save &amp; Continue</span>
                        <span>➔</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-[var(--ink-muted)]">
                      <span>Category: {currentCategoryMeta?.name || control.category}</span>
                      <span>•</span>
                      <span>Level {control.level} Objective</span>
                    </div>
                  </div>
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: COMPREHENSIVE AUDIT MATRIX / GRID VIEW */}
      {/* ========================================================================= */}
      {viewMode === 'matrix' && (
        <div className="space-y-4" id="matrix-catalog-section">
          {/* Matrix Actions Header */}
          <div className="pane p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[var(--ink)]">
                  {currentCategoryMeta ? `${currentCategoryMeta.code} - ${currentCategoryMeta.name}` : 'Full Control Objectives Matrix'}
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--surface-card)] text-[var(--ink-muted)] border border-[var(--ink-faint)] font-mono">
                  {filteredControls.length} Filtered Controls
                </span>
              </div>
              {currentCategoryMeta && (
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">{currentCategoryMeta.description}</p>
              )}
            </div>

            {/* Quick Batch Actions (Inline 2-Step Confirmation — Zero window.confirm) */}
            <div className="flex items-center gap-2 text-xs">
              {!confirmingBatchSatisfy ? (
                <button
                  type="button"
                  onClick={() => setConfirmingBatchSatisfy(true)}
                  className="px-3 py-1.5 bg-[var(--secondary)]/15 hover:bg-[var(--secondary)]/25 text-[var(--secondary)] rounded-lg border border-[var(--secondary)]/40 transition flex items-center gap-1 font-bold cursor-pointer"
                  id="batch-mark-implemented-btn"
                >
                  <span>✓</span>
                  <span>Satisfy All Filtered ({filteredControls.length})</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 bg-[var(--surface-card)] px-2.5 py-1 rounded-lg border border-[var(--primary)] animate-fadeIn">
                  <span className="text-[11px] font-bold text-[var(--ink)]">
                    Mark {filteredControls.length} controls Implemented?
                  </span>
                  <button
                    type="button"
                    onClick={executeBatchMarkImplemented}
                    className="px-2.5 py-1 rounded bg-[var(--secondary)] text-white font-bold text-[11px] cursor-pointer hover:opacity-90"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingBatchSatisfy(false)}
                    className="px-2 py-1 rounded bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--ink-faint)] font-semibold text-[11px] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Cards List in Matrix Mode */}
          <div className="space-y-3">
            {filteredControls.length === 0 ? (
              <div className="text-center py-12 pane text-[var(--ink-muted)]">
                <p className="text-sm font-semibold text-[var(--ink)]">No controls found matching current filter and search criteria.</p>
              </div>
            ) : (
              filteredControls.map(control => {
                const evaluation = evaluations[control.id] || { controlId: control.id, status: 'not_implemented' };
                const isGuidanceOpen = !!expandedGuidance[control.id];
                const isCmmiOpen = !!expandedCmmiDrawer[control.id];
                const evidenceCount = evidenceArtifactsCount[control.id] || 0;

                const levelBadgeColor = 
                  control.level === 2 ? 'bg-[var(--secondary)]/15 text-[var(--secondary)] border-[var(--secondary)]/40' :
                  control.level === 3 ? 'bg-[var(--primary)]/15 text-[var(--primary)] border-[var(--primary)]/40' :
                  control.level === 4 ? 'bg-[var(--accent-3)]/15 text-[var(--accent-3)] border-[var(--accent-3)]/40' :
                  'bg-[var(--accent)]/15 text-[var(--accent)] border-[var(--accent)]/40';

                return (
                  <div
                    key={control.id}
                    className={`pane rounded-xl transition shadow-sm ${
                      evaluation.status === 'implemented'
                        ? 'border-[var(--secondary)]/60'
                        : evaluation.status === 'partially_implemented'
                        ? 'border-[var(--primary)]/60'
                        : 'border-[var(--ink-faint)]'
                    }`}
                    id={`control-card-${control.id}`}
                  >
                    {/* Header */}
                    <div className="p-4 border-b border-[var(--ink-faint)] flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[var(--accent)] px-2 py-0.5 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)]">
                            {control.id}
                          </span>
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${levelBadgeColor}`}>
                            Level {control.level}
                          </span>
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--surface-card)] text-[var(--ink)] border border-[var(--ink-faint)]">
                            {control.domain} / {control.category}
                          </span>
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[var(--surface)] text-[var(--ink-muted)] border border-[var(--ink-faint)]">
                            Mode: {control.mode}
                          </span>
                          {control.cmmiProcessArea && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-card)] text-[var(--accent)] border border-[var(--ink-faint)] font-mono">
                              CMMI: {control.cmmiProcessArea}
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-[var(--ink)] pt-1">
                          {control.name}
                        </h4>
                      </div>

                      {/* Status Toggle Buttons */}
                      <div className="flex items-center gap-1.5 self-start md:self-center">
                        <button
                          onClick={() => handleStatusChange(control.id, 'implemented')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1 ${
                            evaluation.status === 'implemented'
                              ? 'bg-emerald-600 text-white shadow-md'
                              : 'bg-[var(--surface-card)] text-[var(--ink-muted)] hover:bg-[var(--ink-faint)] hover:text-[var(--ink)]'
                          }`}
                          title="Fully Implemented"
                        >
                          <span>✓</span>
                          <span>Implemented</span>
                        </button>

                        <button
                          onClick={() => handleStatusChange(control.id, 'partially_implemented')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1 ${
                            evaluation.status === 'partially_implemented'
                              ? 'bg-amber-600 text-white shadow-md'
                              : 'bg-[var(--surface-card)] text-[var(--ink-muted)] hover:bg-[var(--ink-faint)] hover:text-[var(--ink)]'
                          }`}
                          title="Partially Implemented"
                        >
                          <span>◐</span>
                          <span>Partial</span>
                        </button>

                        <button
                          onClick={() => handleStatusChange(control.id, 'not_implemented')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1 ${
                            evaluation.status === 'not_implemented'
                              ? 'bg-rose-600 text-white shadow-md'
                              : 'bg-[var(--surface-card)] text-[var(--ink-muted)] hover:bg-[var(--ink-faint)] hover:text-[var(--ink)]'
                          }`}
                          title="Not Met"
                        >
                          <span>✕</span>
                          <span>Not Met</span>
                        </button>

                        <button
                          onClick={() => handleStatusChange(control.id, 'not_applicable')}
                          className={`px-2 py-1.5 text-xs font-medium rounded-lg transition ${
                            evaluation.status === 'not_applicable'
                              ? 'bg-[var(--accent)] text-[var(--bg)] font-bold'
                              : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-card)]'
                          }`}
                          title="Not Applicable"
                        >
                          N/A
                        </button>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-4 space-y-3">
                      <p className="text-xs text-[var(--ink)] leading-relaxed">
                        {control.description}
                      </p>

                      {/* Framework Mappings */}
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--ink-muted)] pt-1">
                        <div className="flex items-center gap-1">
                          <span className="font-medium">AICM:</span>
                          {control.aicmMapping.map(m => (
                            <span key={`aicm-${m}`} className="px-1.5 py-0.5 rounded bg-[var(--surface-card)] text-[var(--ink)] font-mono text-[10px] border border-[var(--ink-faint)]">
                              {m}
                            </span>
                          ))}
                        </div>
                        <div className="text-[var(--ink-faint)]">|</div>
                        <div className="flex items-center gap-1 text-[var(--ink-muted)]">
                          <span className="font-medium">Standards:</span>
                          <span className="truncate max-w-md text-[var(--ink)]">{control.externalRefs}</span>
                        </div>
                      </div>

                      {/* Assessor Notes & NotesAssistBar in Matrix Mode */}
                      <div className="pt-2 border-t border-[var(--ink-faint)] space-y-2">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[var(--ink)] flex items-center gap-1">
                            <span>📝</span>
                            <span>Findings & Evidence Notes:</span>
                          </span>

                          <div className="flex items-center gap-2 text-xs">
                            <button
                              onClick={() => toggleCmmiDrawer(control.id)}
                              className="px-2.5 py-1 bg-[var(--surface-card)] hover:bg-[var(--ink-faint)] text-[var(--accent)] rounded-lg border border-[var(--ink-faint)] transition flex items-center gap-1"
                            >
                              <span>📋</span>
                              <span>CMMI State: {evaluation.cmmiState || 'Proposed'}</span>
                            </button>

                            <button
                              onClick={() => onLinkEvidenceModal && onLinkEvidenceModal(control.id)}
                              className="px-2.5 py-1 bg-[var(--surface-card)] hover:bg-[var(--ink-faint)] text-[var(--accent)] rounded-lg border border-[var(--ink-faint)] transition flex items-center gap-1"
                            >
                              <span>🔒</span>
                              <span>Evidence ({evidenceCount})</span>
                            </button>

                            <button
                              onClick={() => toggleGuidance(control.id)}
                              className="px-2.5 py-1 bg-[var(--surface-card)] hover:bg-[var(--ink-faint)] text-[var(--ink)] rounded-lg border border-[var(--ink-faint)] transition flex items-center gap-1"
                            >
                              <span>💡</span>
                              <span>Guidance</span>
                              <span className="text-[10px]">{isGuidanceOpen ? '▲' : '▼'}</span>
                            </button>
                          </div>
                        </div>

                        <textarea
                          rows={2}
                          value={evaluation.notes || ''}
                          onChange={e => handleUpdateField(control.id, { notes: e.target.value })}
                          placeholder={`Assessor notes, implementation evidence, or policy citations for ${control.id}...`}
                          className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded-lg p-2.5 text-xs text-[var(--ink)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)] resize-none transition"
                        />

                        {/* Notes Assist Bar for Matrix Mode */}
                        <NotesAssistBar
                          control={control}
                          industrySector={industrySector}
                          currentValue={evaluation.notes || ''}
                          onApplyText={(newText) => handleUpdateField(control.id, { notes: newText })}
                          aiAssistEnabled={aiAssistEnabled}
                          activeProvider={activeProvider}
                          onOpenSettings={onNavigateToHealth}
                        />
                      </div>

                      {/* Expandable Guidance Drawer */}
                      {isGuidanceOpen && (
                        <div className="mt-3 p-4 bg-[var(--surface-card)] rounded-lg border border-[var(--ink-faint)] space-y-2 text-xs text-[var(--ink)] animate-fadeIn">
                          <div className="font-semibold text-[var(--accent)] flex items-center gap-1.5 text-xs">
                            <span>🎯</span>
                            <span>SMART Remediation & Audit Guidance:</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] mt-1">
                            <div><span className="font-semibold text-[var(--accent)]">Specific: </span><span className="text-[var(--ink)]">{control.smartGuidance.specific}</span></div>
                            <div><span className="font-semibold text-[var(--accent)]">Measurable: </span><span className="text-[var(--ink)]">{control.smartGuidance.measurable}</span></div>
                            <div><span className="font-semibold text-[var(--accent)]">Achievable: </span><span className="text-[var(--ink)]">{control.smartGuidance.achievable}</span></div>
                            <div><span className="font-semibold text-[var(--accent)]">Relevant: </span><span className="text-[var(--ink)]">{control.smartGuidance.relevant}</span></div>
                          </div>
                        </div>
                      )}

                      {/* Expandable CMMI Details Drawer */}
                      {isCmmiOpen && (
                        <div className="mt-3 p-4 bg-[var(--surface-card)] rounded-lg border border-[var(--ink-faint)] space-y-3 text-xs animate-fadeIn">
                          <div className="flex items-center justify-between border-b border-[var(--ink-faint)] pb-2">
                            <span className="font-bold text-[var(--accent)]">CMMI Work Item Details:</span>
                            <span className="text-[10px] text-[var(--ink-muted)]">Process Area: {control.cmmiProcessArea || 'TS'}</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <div>
                              <label className="text-[var(--ink-muted)]">Workflow State:</label>
                              <select
                                value={evaluation.cmmiState || 'Proposed'}
                                onChange={e => handleUpdateField(control.id, { cmmiState: e.target.value as CMMIState })}
                                className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded p-1 text-[var(--ink)] text-xs"
                              >
                                <option value="Proposed" className="bg-[var(--surface)] text-[var(--ink)]">Proposed</option>
                                <option value="Active" className="bg-[var(--surface)] text-[var(--ink)]">Active</option>
                                <option value="Resolved" className="bg-[var(--surface)] text-[var(--ink)]">Resolved</option>
                                <option value="Closed" className="bg-[var(--surface)] text-[var(--ink)]">Closed</option>
                              </select>
                            </div>
                            <div>
                              <label className="text-[var(--ink-muted)]">Owner:</label>
                              <input
                                type="text"
                                value={evaluation.remediationOwner || ''}
                                onChange={e => handleUpdateField(control.id, { remediationOwner: e.target.value })}
                                placeholder="Owner name"
                                className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded p-1 text-[var(--ink)] text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[var(--ink-muted)]">Target Date:</label>
                              <input
                                type="date"
                                value={evaluation.targetDate || ''}
                                onChange={e => handleUpdateField(control.id, { targetDate: e.target.value })}
                                className="w-full bg-[var(--surface)] border border-[var(--ink-faint)] rounded p-1 text-[var(--ink)] text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
