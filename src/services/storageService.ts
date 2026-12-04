import { ControlEvaluation, OrganizationProfile, ServerHealthData, DBAuditLog, IndustrySector } from '../types';
import { AISMM_CONTROLS } from '../data/controlsCatalog';
import { getIndustryProfileByName } from '../data/industryProfiles';

export class StorageService {
  private static EVALS_KEY = 'aismm_evaluations_v2';
  private static PROFILE_KEY = 'aismm_org_profile_v2';

  public static loadProfile(): OrganizationProfile {
    try {
      const raw = localStorage.getItem(this.PROFILE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Could not load profile from localStorage', e);
    }
    return {
      orgName: 'Enterprise AI Systems Inc.',
      assessorName: 'Lead AI Security Assessor',
      assessmentDate: new Date().toISOString().split('T')[0],
      deploymentScope: 'All',
      targetCMMILevel: 4,
      industrySector: 'Banking & Financial Services',
      department: 'Enterprise AI Governance',
      aiSystemName: 'Production GenAI & ML Platform',
      aiSystemDescription: 'Enterprise conversational LLMs, underwriting models & agentic tools',
      riskAppetite: 'Conservative',
      regulatoryObligations: ['Federal Reserve SR 11-7', 'GLBA Safeguards', 'DORA'],
      primaryHostingModel: 'Hybrid Cloud & Enclaves',
      notes: ''
    };
  }

  public static async fetchProfileFromDB(): Promise<OrganizationProfile> {
    try {
      const res = await fetch('/api/profile');
      if (res.ok) {
        const profile = await res.json();
        this.saveProfileLocal(profile);
        return profile;
      }
    } catch (e) {
      console.warn('Could not fetch profile from SQLite API, using local cache', e);
    }
    return this.loadProfile();
  }

  public static saveProfileLocal(profile: OrganizationProfile): void {
    try {
      localStorage.setItem(this.PROFILE_KEY, JSON.stringify(profile));
    } catch (e) {
      console.error('Could not save profile to localStorage', e);
    }
  }

  public static saveProfile(profile: OrganizationProfile): void {
    this.saveProfileLocal(profile);
    // Asynchronously synchronize with SQLite backend
    fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile)
    }).catch(err => {
      console.warn('Profile sync to SQLite failed (will retry on next change):', err);
    });
  }

  public static loadEvaluations(): Record<string, ControlEvaluation> {
    try {
      const raw = localStorage.getItem(this.EVALS_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('Could not load evaluations from localStorage', e);
    }
    return this.getPreSeededEvaluations();
  }

  public static async fetchEvaluationsFromDB(): Promise<Record<string, ControlEvaluation>> {
    try {
      const res = await fetch('/api/evaluations');
      if (res.ok) {
        const evals = await res.json();
        this.saveEvaluationsLocal(evals);
        return evals;
      }
    } catch (e) {
      console.warn('Could not fetch evaluations from SQLite API, using local cache', e);
    }
    return this.loadEvaluations();
  }

  public static saveEvaluationsLocal(evaluations: Record<string, ControlEvaluation>): void {
    try {
      localStorage.setItem(this.EVALS_KEY, JSON.stringify(evaluations));
    } catch (e) {
      console.error('Could not save evaluations to localStorage', e);
    }
  }

  public static saveEvaluations(evaluations: Record<string, ControlEvaluation>): void {
    this.saveEvaluationsLocal(evaluations);
    fetch('/api/evaluations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(evaluations)
    }).catch(err => {
      console.warn('Evaluations batch sync to SQLite failed:', err);
    });
  }

  public static updateEvaluation(controlId: string, updates: Partial<ControlEvaluation>): void {
    fetch(`/api/evaluations/${encodeURIComponent(controlId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    }).catch(err => {
      console.warn(`Evaluation update for ${controlId} failed to sync to SQLite:`, err);
    });
  }

  /**
   * Pre-seed with a realistic initial enterprise posture (showing mix of L2/L3 implemented, L4 in progress)
   */
  public static getPreSeededEvaluations(): Record<string, ControlEvaluation> {
    const evals: Record<string, ControlEvaluation> = {};

    AISMM_CONTROLS.forEach(control => {
      let status: 'implemented' | 'partially_implemented' | 'not_implemented' = 'not_implemented';
      let notes = '';

      if (control.level === 2) {
        const isPart = control.id === 'APP-02.2' || control.id === 'DAT-02.2';
        status = isPart ? 'partially_implemented' : 'implemented';
        notes = status === 'implemented'
          ? 'Fully established and attested across all operating units.'
          : 'Partially rolled out; undergoing final configuration check.';
      } else if (control.level === 3) {
        if (['GOV-03.1', 'GOV-03.2', 'ORG-03.1', 'IAM-03.1', 'INF-03.1', 'MOD-03.2'].includes(control.id)) {
          status = 'implemented';
          notes = 'Enterprise standard defined and actively operationalized.';
        } else if (['MON-03.1', 'MOD-03.1', 'APP-03.1', 'DAT-03.1', 'RSK-03.1', 'DEV-03.1'].includes(control.id)) {
          status = 'partially_implemented';
          notes = 'Pilot deployment active in primary cloud account; expanding to secondary.';
        } else {
          status = 'not_implemented';
          notes = 'Scheduled for implementation in next remediation sprint.';
        }
      } else if (control.level === 4) {
        if (['ORG-04.3', 'APP-04.1', 'DAT-04.1'].includes(control.id)) {
          status = 'partially_implemented';
          notes = 'Initial gateway and network boundary rules enabled in staging.';
        } else {
          status = 'not_implemented';
          notes = 'Identified as gap towards Level 4 Quantitatively Managed target.';
        }
      } else {
        status = 'not_implemented';
        notes = 'Targeted for long-term Level 5 optimization phase.';
      }

      evals[control.id] = {
        controlId: control.id,
        status,
        notes,
        evaluatedAt: '2026-08-15T12:00:00Z'
      };
    });

    return evals;
  }

  /**
   * Generates a tailored or clean slate baseline of evaluations for a specific industry sector
   */
  public static generateIndustryEvaluations(
    industryName: IndustrySector,
    mode: 'tailored' | 'blank' = 'tailored'
  ): Record<string, ControlEvaluation> {
    const profile = getIndustryProfileByName(industryName);
    const evals: Record<string, ControlEvaluation> = {};
    const nowIso = new Date().toISOString();

    AISMM_CONTROLS.forEach(control => {
      if (mode === 'blank') {
        evals[control.id] = {
          controlId: control.id,
          status: 'not_implemented',
          notes: '',
          evaluatedAt: nowIso,
          cmmiWorkItemType: 'Requirement',
          cmmiState: 'Proposed',
          cmmiSeverity: '3 - Medium'
        };
        return;
      }

      // Tailored mode: set baseline aligned with industry sector priorities
      const isPriorityCategory = profile.priorityCategoryCodes.includes(control.code);
      let status: 'implemented' | 'partially_implemented' | 'not_implemented' = 'not_implemented';
      let notes = '';
      let cmmiState: 'Proposed' | 'Active' | 'Resolved' | 'Closed' = 'Proposed';
      let cmmiSeverity: '1 - Critical' | '2 - High' | '3 - Medium' | '4 - Low' = '3 - Medium';

      if (control.level === 2) {
        if (isPriorityCategory) {
          status = 'implemented';
          notes = `Fully implemented and verified against ${industryName} baseline specifications.`;
          cmmiState = 'Closed';
          cmmiSeverity = '4 - Low';
        } else {
          status = control.id.endsWith('.1') ? 'implemented' : 'partially_implemented';
          notes = `Foundational control established for ${industryName} operating environment.`;
          cmmiState = status === 'implemented' ? 'Closed' : 'Active';
          cmmiSeverity = '3 - Medium';
        }
      } else if (control.level === 3) {
        if (isPriorityCategory && (control.id.endsWith('.1') || control.id.endsWith('.2'))) {
          status = 'implemented';
          notes = `Defined standard operationalized and mapped to ${profile.regulatoryFrameworks[0] || 'regulatory standard'}.`;
          cmmiState = 'Resolved';
          cmmiSeverity = '3 - Medium';
        } else if (isPriorityCategory) {
          status = 'partially_implemented';
          notes = `In progress; undergoing formal verification for ${industryName} risk compliance.`;
          cmmiState = 'Active';
          cmmiSeverity = '2 - High';
        } else {
          status = 'not_implemented';
          notes = `Targeted for upcoming remediation sprint in ${industryName} governance roadmap.`;
          cmmiState = 'Proposed';
          cmmiSeverity = '3 - Medium';
        }
      } else if (control.level === 4) {
        if (isPriorityCategory && control.id.endsWith('.1') && profile.defaultTargetLevel >= 4) {
          status = 'partially_implemented';
          notes = `Quantitative telemetry & metric thresholds undergoing pilot validation for ${industryName}.`;
          cmmiState = 'Active';
          cmmiSeverity = '2 - High';
        } else {
          status = 'not_implemented';
          notes = `Identified as quantitative gap towards Level 4 target.`;
          cmmiState = 'Proposed';
          cmmiSeverity = isPriorityCategory ? '2 - High' : '3 - Medium';
        }
      } else {
        // Level 5
        status = 'not_implemented';
        notes = `Targeted for long-term Level 5 continuous optimization phase.`;
        cmmiState = 'Proposed';
        cmmiSeverity = profile.defaultTargetLevel === 5 ? '2 - High' : '4 - Low';
      }

      evals[control.id] = {
        controlId: control.id,
        status,
        notes,
        evaluatedAt: nowIso,
        cmmiWorkItemType: status === 'not_implemented' ? 'Risk' : 'Requirement',
        cmmiState,
        cmmiSeverity,
        cmmiProcessArea: control.cmmiProcessArea || 'RSKM'
      };
    });

    return evals;
  }

  /**
   * Export all assessment data as formatted JSON
   */
  public static async exportFullAssessmentJSON(): Promise<string> {
    try {
      const res = await fetch('/api/export');
      if (res.ok) {
        const payload = await res.json();
        return JSON.stringify(payload, null, 2);
      }
    } catch (e) {
      console.warn('Export from backend failed, falling back to local storage', e);
    }

    const profile = this.loadProfile();
    const evaluations = this.loadEvaluations();
    const evidence = localStorage.getItem('aismm_evidence_artifacts');
    
    const payload = {
      exportTimestamp: new Date().toISOString(),
      framework: 'CSA-AISMM x CMMI v3.0 Assessment Engine',
      profile,
      evaluations,
      evidence: evidence ? JSON.parse(evidence) : []
    };

    return JSON.stringify(payload, null, 2);
  }

  /**
   * Import assessment JSON
   */
  public static async importAssessmentJSON(jsonString: string): Promise<boolean> {
    try {
      const data = JSON.parse(jsonString);
      if (data.profile) this.saveProfile(data.profile);
      if (data.evaluations) this.saveEvaluations(data.evaluations);
      if (data.evidence) localStorage.setItem('aismm_evidence_artifacts', JSON.stringify(data.evidence));

      await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: jsonString
      });

      return true;
    } catch (e) {
      console.error('Import failed', e);
      return false;
    }
  }

  // --- Health, Diagnostics & Telemetry API Calls ---
  public static async fetchHealth(): Promise<ServerHealthData> {
    const res = await fetch('/api/health');
    if (!res.ok) throw new Error(`Health check failed with HTTP ${res.status}`);
    return res.json();
  }

  public static async fetchAuditLogs(limit = 50): Promise<DBAuditLog[]> {
    const res = await fetch(`/api/health/logs?limit=${limit}`);
    if (!res.ok) throw new Error(`Fetch logs failed with HTTP ${res.status}`);
    const data = await res.json();
    return data.logs || [];
  }

  public static async runBenchmark(iterations = 50): Promise<{ operations: number; totalTimeMs: number; opsPerSecond: number; avgLatencyMs: number }> {
    const res = await fetch('/api/health/benchmark', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ iterations })
    });
    if (!res.ok) throw new Error(`Benchmark failed with HTTP ${res.status}`);
    return res.json();
  }

  public static async runVacuum(): Promise<{ success: boolean; reclaimedBytes: number; message: string }> {
    const res = await fetch('/api/health/vacuum', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    if (!res.ok) throw new Error(`Vacuum failed with HTTP ${res.status}`);
    return res.json();
  }

  public static resetDatabase(): Promise<{ success: boolean; message: string }> {
    return fetch('/api/health/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }).then(res => {
      if (!res.ok) throw new Error(`Reset failed with HTTP ${res.status}`);
      return res.json();
    });
  }

  // --- Previous Assessment & Historical Delta Baseline Storage ---
  private static PREVIOUS_SCORES_KEY = 'aismm_previous_assessment_scores_v1';
  private static PREVIOUS_META_KEY = 'aismm_previous_assessment_meta_v1';

  public static loadPreviousAssessmentScores(): Record<string, number> | null {
    try {
      const raw = localStorage.getItem(this.PREVIOUS_SCORES_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Could not load previous assessment scores from localStorage', e);
    }
    return null;
  }

  public static loadPreviousAssessmentMeta(): { date: string; label: string } {
    try {
      const raw = localStorage.getItem(this.PREVIOUS_META_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Could not load previous assessment meta', e);
    }
    return {
      date: 'Prior Audit Cycle (Q1 2026)',
      label: 'Baseline Assessment'
    };
  }

  public static savePreviousAssessmentSnapshot(
    scores: Record<string, number>,
    meta: { date: string; label: string } = { date: new Date().toISOString().split('T')[0], label: 'Recorded Assessment Baseline' }
  ): void {
    try {
      localStorage.setItem(this.PREVIOUS_SCORES_KEY, JSON.stringify(scores));
      localStorage.setItem(this.PREVIOUS_META_KEY, JSON.stringify(meta));
    } catch (e) {
      console.error('Could not save previous assessment snapshot', e);
    }
  }

  public static getEffectivePreviousScores(categoryScores: { code: string; domain: string; score: number }[]): Record<string, number> {
    const customPrevious = this.loadPreviousAssessmentScores();
    if (customPrevious && Object.keys(customPrevious).length > 0) {
      return customPrevious;
    }

    // Default realistic baseline scores derived from prior audit baseline
    const baselineMap: Record<string, number> = {
      GOV: 2.30,
      ORG: 2.15,
      IAM: 2.00,
      MON: 1.85,
      INF: 2.40,
      MOD: 1.90,
      APP: 1.75,
      DAT: 2.10,
      RSK: 1.95,
      DEV: 2.20,
      CMP: 2.50,
      IR: 1.80
    };

    // If category scores exist, ensure every code is mapped
    categoryScores.forEach(cat => {
      if (!(cat.code in baselineMap)) {
        baselineMap[cat.code] = Math.max(1.0, Number((cat.score * 0.75).toFixed(2)));
      }
    });

    return baselineMap;
  }
}
