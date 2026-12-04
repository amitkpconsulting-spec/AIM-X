import React, { useState, useMemo } from 'react';
import { AISMMControl, ControlEvaluation, OrganizationProfile } from '../types';
import { AISMM_CONTROLS } from '../data/controlsCatalog';
import { ActivityLogService } from '../services/activityLogService';

interface RiskPrioritizedTasksViewProps {
  evaluations: Record<string, ControlEvaluation>;
  onUpdateEvaluation: (controlId: string, updates: Partial<ControlEvaluation>) => void;
  profile: OrganizationProfile;
  showNotification: (msg: string) => void;
  onNavigateToEvidence?: (controlId?: string) => void;
}

interface ActionTaskItem {
  id: string; // control id
  category: string;
  name: string;
  level: number;
  severity: 'Critical' | 'Warning' | 'Compliant';
  singleLineSummary: string;
  specificRegulation: string;
  exactError: string;
  recommendedFix: string;
  requiredArtifact: string;
  status: 'not_implemented' | 'partially_implemented' | 'implemented' | 'not_applicable';
}

export const RiskPrioritizedTasksView: React.FC<RiskPrioritizedTasksViewProps> = ({
  evaluations,
  onUpdateEvaluation,
  profile,
  showNotification,
  onNavigateToEvidence
}) => {
  // Expanded row state (progressive disclosure)
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  // Selection state for bulk actions
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  // Bulk action confirmation modal state
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkActionTargetStatus, setBulkActionTargetStatus] = useState<'implemented' | 'partially_implemented'>('implemented');

  // Category & Status filters
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'CRITICAL_FIRST' | 'OPEN_ONLY' | 'RESOLVED_ONLY'>('CRITICAL_FIRST');

  // Build action task list
  const allTasks: ActionTaskItem[] = useMemo(() => {
    return AISMM_CONTROLS.map(ctrl => {
      const ev = evaluations[ctrl.id];
      const status = ev?.status || 'not_implemented';

      // Severity mapping
      let severity: 'Critical' | 'Warning' | 'Compliant' = 'Warning';
      if (status === 'implemented') {
        severity = 'Compliant';
      } else if (ctrl.level <= 2 || ['GOV', 'DAT', 'MOD', 'APP', 'CMP'].includes(ctrl.code)) {
        severity = 'Critical';
      } else {
        severity = 'Warning';
      }

      // Plain language single line summary
      const singleLineSummary = status === 'implemented'
        ? `[${ctrl.id}] Verified: ${ctrl.name} is fully operationalized and verified with cryptographic evidence.`
        : status === 'partially_implemented'
        ? `[${ctrl.id}] Attention: ${ctrl.name} is partially implemented; lacks continuous validation or complete rollout.`
        : `[${ctrl.id}] Action Required: ${ctrl.name} has not been implemented in the active AI environment.`;

      // Specific regulation citation
      let specificRegulation = 'ISO/IEC 42001 Clause 6.1.2 & NIST AI RMF GOVERN 1.2';
      if (ctrl.code === 'GOV') specificRegulation = 'ISO/IEC 42001 Clause 5.2 | EU AI Act Article 9 & 16 | NIST AI RMF GOVERN 1.1';
      else if (ctrl.code === 'APP') specificRegulation = 'ISO/IEC 42001 Annex A.9.6 | OWASP Top 10 for LLMs (LLM01/LLM02) | EU AI Act Article 15';
      else if (ctrl.code === 'DAT') specificRegulation = 'EU AI Act Article 10 (Data Governance) | GDPR Article 35 (DPIA) | NIST AI RMF MEASURE 2.10';
      else if (ctrl.code === 'MOD') specificRegulation = 'EU AI Act Article 11 & Annex IV | ISO 42001 Annex A.8.4 | NIST AI RMF MEASURE 2.1';
      else if (ctrl.code === 'IAM') specificRegulation = 'ISO/IEC 42001 Annex A.6.2 | EU AI Act Article 14 (Human Oversight) | NIST AI RMF MANAGE 2.2';
      else if (ctrl.code === 'CMP') specificRegulation = 'EU AI Act Annex IV (Technical Documentation) | ISO 42001 Clause 8.2 | NIST AI RMF MEASURE 2.11';
      else if (ctrl.code === 'MON') specificRegulation = 'EU AI Act Article 72 (Post-market Monitoring) | ISO 42001 Clause 9.1 | NIST AI RMF MEASURE 2.4';
      else if (ctrl.code === 'IR') specificRegulation = 'EU AI Act Article 73 (Serious Incident Reporting) | NIST SP 800-61 | NIST AI RMF MANAGE 2.4';

      // Plain language exact error
      const exactError = status === 'implemented'
        ? 'None. Control objective is verified and complies with target maturity criteria.'
        : status === 'partially_implemented'
        ? `Incomplete stage-gate compliance. Automated guardrails or policy enforcement for "${ctrl.name}" are missing required verification test cases or approval sign-offs.`
        : `Non-compliance failure. The AI system lacks active controls for "${ctrl.name}", resulting in open vulnerability to prompt extraction, unauthorized data access, or regulatory sanction.`;

      // Recommended fix
      const recommendedFix = ctrl.smartGuidance?.specific || 
        `Establish formal configuration policy, implement automated gateway filters, and upload verified audit report to Evidence Locker.`;

      const requiredArtifact = ctrl.smartGuidance?.suggestedArtifacts?.[0] || 'Verification Attestation & Audit Log';

      return {
        id: ctrl.id,
        category: ctrl.category,
        name: ctrl.name,
        level: ctrl.level,
        severity,
        singleLineSummary,
        specificRegulation,
        exactError,
        recommendedFix,
        requiredArtifact,
        status
      };
    });
  }, [evaluations]);

  // Strict Epic 2 Sorting: Critical (Red) at Top -> Warnings (Yellow) in Middle -> Compliant (Green) at Bottom
  const sortedTasks = useMemo(() => {
    return [...allTasks].sort((a, b) => {
      const severityOrder: Record<string, number> = {
        Critical: 1, // Red at top
        Warning: 2,  // Yellow in middle
        Compliant: 3 // Green at bottom
      };

      const orderA = severityOrder[a.severity] || 2;
      const orderB = severityOrder[b.severity] || 2;

      if (orderA !== orderB) return orderA - orderB;
      return a.level - b.level;
    });
  }, [allTasks]);

  // Filter tasks
  const filteredTasks = useMemo(() => {
    if (statusFilter === 'OPEN_ONLY') {
      return sortedTasks.filter(t => t.status !== 'implemented');
    }
    if (statusFilter === 'RESOLVED_ONLY') {
      return sortedTasks.filter(t => t.status === 'implemented');
    }
    return sortedTasks;
  }, [sortedTasks, statusFilter]);

  // Checkbox selection helpers
  const toggleSelect = (id: string) => {
    setSelectedIds(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const selectedCount = Object.values(selectedIds).filter(Boolean).length;
  const isAllSelected = filteredTasks.length > 0 && filteredTasks.every(t => !!selectedIds[t.id]);

  const handleSelectAll = (checked: boolean) => {
    if (!checked) {
      setSelectedIds({});
    } else {
      const allMap: Record<string, boolean> = {};
      filteredTasks.forEach(t => { allMap[t.id] = true; });
      setSelectedIds(allMap);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Bulk Apply Fix Action
  const handleConfirmBulkAction = () => {
    const targetIds = Object.keys(selectedIds).filter(id => selectedIds[id]);
    const nowIso = new Date().toISOString();

    targetIds.forEach(id => {
      onUpdateEvaluation(id, {
        controlId: id,
        status: bulkActionTargetStatus,
        evaluatedAt: nowIso,
        cmmiState: bulkActionTargetStatus === 'implemented' ? 'Closed' : 'Active',
        notes: `Bulk remediation applied on ${nowIso.split('T')[0]}: Resolved through standardized enterprise baseline controls.`
      });
    });

    // Record immutable activity log
    ActivityLogService.logActivity(
      profile.assessorName || 'Lead AI Security Assessor',
      `Bulk updated ${targetIds.length} compliance action items`,
      `Changed ${targetIds.length} records to ${bulkActionTargetStatus === 'implemented' ? 'Green (Resolved)' : 'Yellow (Partially Met)'}`,
      bulkActionTargetStatus === 'implemented' ? 'Compliant' : 'Warning',
      `Bulk updated control IDs: ${targetIds.slice(0, 8).join(', ')}${targetIds.length > 8 ? '...' : ''}`
    );

    setIsBulkModalOpen(false);
    setSelectedIds({});
    showNotification(`${targetIds.length} compliance action items updated successfully!`);
  };

  return (
    <div className="space-y-4 font-sans" id="risk-prioritized-tasks-section">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--surface-card)] p-4 rounded-[var(--radius)] border border-[var(--ink-faint)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg">⚡</span>
            <h3 className="text-sm font-syne font-extrabold text-[var(--ink)] tracking-tight uppercase">
              Risk-Prioritized Compliance Tasks & Remediation
            </h3>
          </div>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            Strict hierarchy sorting: <span className="text-rose-400 font-semibold">Critical (Red)</span> &bull; <span className="text-amber-400 font-semibold">Warnings (Yellow)</span> &bull; <span className="text-emerald-400 font-semibold">Compliant (Green)</span>
          </p>
        </div>

        {/* View Filter Buttons */}
        <div className="flex items-center gap-1.5 text-xs font-mono">
          <button
            onClick={() => setStatusFilter('CRITICAL_FIRST')}
            className={`px-3 py-1.5 rounded transition ${
              statusFilter === 'CRITICAL_FIRST'
                ? 'bg-[var(--accent)] text-white font-bold shadow-sm'
                : 'bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--ink-faint)]'
            }`}
          >
            All (Critical First)
          </button>
          <button
            onClick={() => setStatusFilter('OPEN_ONLY')}
            className={`px-3 py-1.5 rounded transition ${
              statusFilter === 'OPEN_ONLY'
                ? 'bg-rose-500 text-white font-bold shadow-sm'
                : 'bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--ink-faint)]'
            }`}
          >
            Open Alerts ({allTasks.filter(t => t.status !== 'implemented').length})
          </button>
          <button
            onClick={() => setStatusFilter('RESOLVED_ONLY')}
            className={`px-3 py-1.5 rounded transition ${
              statusFilter === 'RESOLVED_ONLY'
                ? 'bg-emerald-600 text-white font-bold shadow-sm'
                : 'bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--ink-faint)]'
            }`}
          >
            Resolved ({allTasks.filter(t => t.status === 'implemented').length})
          </button>
        </div>
      </div>

      {/* Select All Row */}
      <div className="flex items-center justify-between px-3 py-2 bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] text-xs font-mono text-[var(--ink-muted)]">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isAllSelected}
            onChange={e => handleSelectAll(e.target.checked)}
            className="rounded border-[var(--ink-faint)] text-[var(--accent)] w-4 h-4 cursor-pointer"
          />
          <span className="font-semibold text-[var(--ink)]">Select All Listed Tasks ({filteredTasks.length})</span>
        </label>
        <span className="text-[11px] text-[var(--ink-muted)]">
          {selectedCount} item{selectedCount === 1 ? '' : 's'} selected for bulk remediation
        </span>
      </div>

      {/* Action Items List */}
      <div className="space-y-2.5">
        {filteredTasks.map(task => {
          const isExpanded = !!expandedIds[task.id];
          const isSelected = !!selectedIds[task.id];

          return (
            <div
              key={task.id}
              className={`rounded-[var(--radius)] border transition-all ${
                isSelected
                  ? 'border-[var(--accent)] bg-[var(--surface-card)]'
                  : 'border-[var(--ink-faint)] bg-[var(--surface)] hover:border-slate-500/50'
              }`}
            >
              {/* Single-Line Summary Row with Unified Status Tag on Top-Right */}
              <div className="p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(task.id)}
                    className="rounded border-[var(--ink-faint)] text-[var(--accent)] w-4 h-4 cursor-pointer shrink-0"
                  />
                  
                  {/* Single-line plain English summary */}
                  <div className="flex-1 min-w-0 text-xs text-[var(--ink)] truncate">
                    <span className="font-mono font-bold mr-1.5 text-[var(--accent)]">{task.id}</span>
                    <span className="font-medium text-slate-200">{task.singleLineSummary}</span>
                  </div>
                </div>

                {/* Top-Right Unified Status Tag (Same Hex Codes & Placement Across All Screens) */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${
                    task.severity === 'Critical' ? 'bg-[#ef4444]/20 text-[#ef4444] border border-[#ef4444]/40' :
                    task.severity === 'Warning' ? 'bg-[#f59e0b]/20 text-[#f59e0b] border border-[#f59e0b]/40' :
                    'bg-[#10b981]/20 text-[#10b981] border border-[#10b981]/40'
                  }`}>
                    {task.severity === 'Critical' ? 'CRITICAL (RED)' :
                     task.severity === 'Warning' ? 'WARNING (YELLOW)' : 'COMPLIANT (GREEN)'}
                  </span>

                  {/* View Details Chevron Button */}
                  <button
                    onClick={() => toggleExpand(task.id)}
                    className="px-2 py-1 text-xs font-mono text-[var(--ink-muted)] hover:text-[var(--ink)] rounded hover:bg-[var(--surface-card)] transition flex items-center gap-1"
                    title={isExpanded ? 'Hide details' : 'View details'}
                  >
                    <span>{isExpanded ? 'Hide Details ▲' : 'View Details ▼'}</span>
                  </button>
                </div>
              </div>

              {/* Progressive Disclosure: Expanded Row */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-1 border-t border-[var(--ink-faint)]/60 bg-[var(--surface-card)]/50 text-xs space-y-3 animate-fadeIn">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                    {/* Legal Regulation */}
                    <div className="p-3 rounded bg-black/20 border border-white/5 space-y-1">
                      <div className="text-[10px] font-mono font-bold text-indigo-300 uppercase">
                        ⚖️ Specific Legal Regulation:
                      </div>
                      <div className="text-slate-200 text-xs font-medium leading-relaxed">
                        {task.specificRegulation}
                      </div>
                    </div>

                    {/* Exact Error */}
                    <div className="p-3 rounded bg-black/20 border border-white/5 space-y-1">
                      <div className="text-[10px] font-mono font-bold text-rose-300 uppercase">
                        ⚠️ Exact Non-Compliance Error:
                      </div>
                      <div className="text-slate-300 text-xs leading-relaxed">
                        {task.exactError}
                      </div>
                    </div>

                    {/* Recommended Fix */}
                    <div className="p-3 rounded bg-black/20 border border-white/5 space-y-1">
                      <div className="text-[10px] font-mono font-bold text-emerald-300 uppercase">
                        🛠️ Recommended Fix & Artifact:
                      </div>
                      <div className="text-slate-300 text-xs leading-relaxed">
                        {task.recommendedFix}
                      </div>
                      <div className="text-[10px] font-mono text-emerald-400 pt-1">
                        Artifact: {task.requiredArtifact}
                      </div>
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-[var(--ink-faint)]/40 text-[11px] font-mono">
                    <span className="text-[var(--ink-muted)]">CMMI Staged Level {task.level} Control</span>
                    <div className="flex items-center gap-2">
                      {task.status !== 'implemented' ? (
                        <button
                          onClick={() => {
                            onUpdateEvaluation(task.id, {
                              controlId: task.id,
                              status: 'implemented',
                              evaluatedAt: new Date().toISOString(),
                              notes: 'Resolved via single-item task action.'
                            });
                            ActivityLogService.logActivity(
                              profile.assessorName,
                              `Resolved compliance issue on ${task.id}`,
                              'Changed from Red/Yellow to Green (Implemented)',
                              'Compliant'
                            );
                            showNotification(`Control ${task.id} marked as Implemented (Compliant)!`);
                          }}
                          className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition"
                        >
                          Mark as Resolved ✓
                        </button>
                      ) : (
                        <span className="text-emerald-400 font-bold">Resolved ✓</span>
                      )}

                      {onNavigateToEvidence && (
                        <button
                          onClick={() => onNavigateToEvidence(task.id)}
                          className="px-2.5 py-1 rounded bg-indigo-950/60 hover:bg-indigo-900 text-indigo-300 border border-indigo-700/50 transition"
                        >
                          + Evidence Locker
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Epic 3: Bulk Actions Floating Menu / Toolbar */}
      {selectedCount > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[var(--surface)] border border-indigo-500/50 shadow-2xl rounded-full px-6 py-3 flex items-center gap-4 animate-slideUp text-xs font-mono backdrop-blur-md">
          <div className="flex items-center gap-2 text-white font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] animate-ping" />
            <span>{selectedCount} item{selectedCount === 1 ? '' : 's'} selected</span>
          </div>

          <div className="h-4 w-px bg-slate-700" />

          <button
            onClick={() => {
              setBulkActionTargetStatus('implemented');
              setIsBulkModalOpen(true);
            }}
            className="px-4 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition shadow-md flex items-center gap-1.5 active:scale-95"
          >
            <span>⚡</span>
            <span>Apply Fix (Resolve All)</span>
          </button>

          <button
            onClick={() => {
              setBulkActionTargetStatus('partially_implemented');
              setIsBulkModalOpen(true);
            }}
            className="px-3 py-1.5 rounded-full bg-amber-600 hover:bg-amber-500 text-white font-semibold transition hidden sm:inline-block"
          >
            Mark Partial
          </button>

          <button
            onClick={() => setSelectedIds({})}
            className="text-slate-400 hover:text-white transition"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Epic 3: Bulk Confirmation Modal */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[var(--surface)] border border-indigo-500/40 rounded-[var(--radius)] p-6 max-w-md w-full shadow-2xl space-y-4 text-[var(--ink)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-xl shrink-0">
                ⚡
              </div>
              <div>
                <h4 className="text-base font-syne font-extrabold text-[var(--ink)]">
                  Confirm Bulk Remediation
                </h4>
                <p className="text-xs text-[var(--ink-muted)]">
                  Simultaneous compliance status update
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-[var(--surface-card)] p-3 rounded border border-[var(--ink-faint)]">
              You are about to update <strong className="text-[var(--accent)] font-bold">{selectedCount}</strong> compliance records to{' '}
              <strong className="text-emerald-400">
                {bulkActionTargetStatus === 'implemented' ? 'Resolved (Green)' : 'Partially Met (Yellow)'}
              </strong>. This will re-calculate CMMI v3.0 stage gates and log an immutable entry in the Activity Ledger. Proceed?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setIsBulkModalOpen(false)}
                className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmBulkAction}
                className="px-5 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-md active:scale-95"
              >
                Yes, Apply Fix to {selectedCount} Records
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
