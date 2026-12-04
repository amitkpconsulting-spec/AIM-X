import { 
  RemediationGapItem, 
  NistQuickWinRecommendation, 
  NistQuickWinsAnalysisResult,
  NistRmfFunction,
  OrganizationProfile,
  ControlEvaluation
} from '../types';

/**
 * Expert Crosswalk Knowledge Base: CSA-AISMM to NIST AI RMF 1.0 (AI 100-1)
 */
interface NistControlMapping {
  nistFunction: NistRmfFunction;
  nistSubcategory: string;
  nistTitle: string;
  nistGuidance: string;
  quickWinSummary: string;
  effort: 'Low' | 'Medium';
  timeEstimate: string;
  actionSteps: string[];
  suggestedEvidence: string[];
}

export const NIST_AI_RMF_MAP: Record<string, NistControlMapping> = {
  // Model Governance & Policy
  'GOV-01': {
    nistFunction: 'GOVERN',
    nistSubcategory: 'GV-1.1',
    nistTitle: 'Legal & Regulatory AI Compliance Framework',
    nistGuidance: 'Legal and regulatory requirements involving AI are understood, managed, and integrated into organizational compliance policies.',
    quickWinSummary: 'Adopt and publish the standard AI Acceptable Use Policy & Scope charter across technical teams.',
    effort: 'Low',
    timeEstimate: '1-2 Days',
    actionSteps: [
      'Download and customize the Enterprise AI Acceptable Use Policy template.',
      'Circulate to engineering leads and secure executive sign-off from Legal/Security.',
      'Publish policy in internal engineering handbook / wiki.'
    ],
    suggestedEvidence: ['AI_Acceptable_Use_Policy_v1.pdf', 'Legal_Approval_Signoff.eml']
  },
  'GOV-02': {
    nistFunction: 'GOVERN',
    nistSubcategory: 'GV-2.1',
    nistTitle: 'Roles & Responsibilities for AI Risk Management',
    nistGuidance: 'Roles and responsibilities for AI risk management, governance, and oversight are clearly assigned, documented, and practiced.',
    quickWinSummary: 'Form an AI Governance Steering committee and assign AI system owners for deployed models.',
    effort: 'Low',
    timeEstimate: '2-3 Days',
    actionSteps: [
      'Document AI RACI matrix identifying owners for models, training data, and pipeline security.',
      'Designate primary CISO/DPO contact for AI incident escalation.'
    ],
    suggestedEvidence: ['AI_RACI_Governance_Charter.pdf', 'Steering_Committee_Minutes.pdf']
  },
  'INV-01': {
    nistFunction: 'MAP',
    nistSubcategory: 'MP-1.2',
    nistTitle: 'AI System & Asset Inventory',
    nistGuidance: 'AI system components, algorithms, third-party libraries, and training data sources are inventoried and documented.',
    quickWinSummary: 'Register all current production AI models, APIs, and dependencies in an AI Asset Inventory.',
    effort: 'Low',
    timeEstimate: '1 Day',
    actionSteps: [
      'Export list of deployed model endpoints (OpenAI, Anthropic, HuggingFace, local Ollama).',
      'Document model version, deployment environment, and data classification in an AI Bill of Materials (AIBOM).'
    ],
    suggestedEvidence: ['AI_System_Bill_Of_Materials_AIBOM.json', 'Model_Catalog_Registry.csv']
  },
  'INV-02': {
    nistFunction: 'MAP',
    nistSubcategory: 'MP-2.1',
    nistTitle: 'AI Use-Case Categorization & Risk Classification',
    nistGuidance: 'AI system intended purpose, context of use, deployment mode, and potential societal/operational impacts are documented.',
    quickWinSummary: 'Classify deployed AI systems into risk tiers based on EU AI Act / NIST AI RMF criteria.',
    effort: 'Low',
    timeEstimate: '1-2 Days',
    actionSteps: [
      'Run the 5-minute Risk Classification Matrix for each AI use-case.',
      'Tag systems as Minimal Risk, Specific Transparency Risk, or High Risk.'
    ],
    suggestedEvidence: ['AI_System_Risk_Classification_Dossier.pdf']
  },
  'SEC-01': {
    nistFunction: 'MANAGE',
    nistSubcategory: 'MG-1.1',
    nistTitle: 'AI Threat Modeling & Adversarial Defense',
    nistGuidance: 'AI risks identified during assessment are prioritized, treated, and mitigated with specific security controls.',
    quickWinSummary: 'Deploy an automated Input/Output prompt injection and toxic output firewall filter.',
    effort: 'Low',
    timeEstimate: '1-2 Days',
    actionSteps: [
      'Enable regex/WAF guardrails on user input to block prompt extraction and delimiter escapes.',
      'Enforce strict JSON schema parsing on model outputs before backend ingestion.'
    ],
    suggestedEvidence: ['Prompt_Injection_Firewall_Rules.json', 'Guardrails_Test_Suite_Output.log']
  },
  'SEC-02': {
    nistFunction: 'MEASURE',
    nistSubcategory: 'ME-1.1',
    nistTitle: 'AI Red Teaming & Adversarial Robustness Testing',
    nistGuidance: 'AI systems are evaluated for trustworthy characteristics including safety, security, and robustness against adversarial attacks.',
    quickWinSummary: 'Execute automated OWASP Top 10 for LLMs test battery (prompt injection, data poisoning, SSRF).',
    effort: 'Medium',
    timeEstimate: '3-4 Days',
    actionSteps: [
      'Run automated red-teaming tool (e.g. PyRIT, Garak, or prompt fuzzing scripts).',
      'Log pass/fail metrics on jailbreak resistance and input evasion.'
    ],
    suggestedEvidence: ['Red_Team_LLM_Audit_Report.pdf', 'Garak_Vulnerability_Scan_Results.json']
  },
  'DAT-01': {
    nistFunction: 'GOVERN',
    nistSubcategory: 'GV-4.1',
    nistTitle: 'Training Data Governance & Provenance Tracking',
    nistGuidance: 'Organizational risk tolerances for third-party and internal data sources are established and enforced.',
    quickWinSummary: 'Verify SHA-256 checksums and provenance documentation for all fine-tuning training datasets.',
    effort: 'Low',
    timeEstimate: '1 Day',
    actionSteps: [
      'Generate SHA-256 hashes for all training data corpus files.',
      'Record dataset source, licensing terms, and PII anonymization certification in data manifest.'
    ],
    suggestedEvidence: ['Dataset_SHA256_Checksum_Manifest.sha256', 'PII_Scrubbing_Verification.pdf']
  },
  'DAT-02': {
    nistFunction: 'MEASURE',
    nistSubcategory: 'ME-2.2',
    nistTitle: 'Data Quality & Bias Evaluation',
    nistGuidance: 'Data used for training, testing, and validation are evaluated for representativeness, bias, and noise.',
    quickWinSummary: 'Run automated statistical demographic parity and null-value audits on benchmark datasets.',
    effort: 'Medium',
    timeEstimate: '2-3 Days',
    actionSteps: [
      'Execute distribution comparison on training versus test cohorts.',
      'Store demographic bias and representation metrics report in the evidence locker.'
    ],
    suggestedEvidence: ['Data_Bias_Audit_Report.pdf', 'Fairness_Metrics_Dashboard.png']
  },
  'OPS-01': {
    nistFunction: 'MEASURE',
    nistSubcategory: 'ME-3.1',
    nistTitle: 'Continuous AI Telemetry & Drift Monitoring',
    nistGuidance: 'AI risks and critical operational indicators are monitored continuously after production deployment.',
    quickWinSummary: 'Configure Prometheus/CloudWatch alerts for model latency spikes, token anomalies, and output error rates.',
    effort: 'Low',
    timeEstimate: '1 Day',
    actionSteps: [
      'Set alert threshold for prompt/completion token spikes (>3x average).',
      'Log 4xx/5xx API failure rates to security incident SIEM.'
    ],
    suggestedEvidence: ['Monitoring_Dashboard_Screenshot.png', 'Alert_Rule_Definitions.yaml']
  },
  'OPS-02': {
    nistFunction: 'MANAGE',
    nistSubcategory: 'MG-3.2',
    nistTitle: 'AI Incident Response & Rollback Procedures',
    nistGuidance: 'Mechanisms are in place to address AI safety/security failures, including failover, containment, and rollback.',
    quickWinSummary: 'Script and test an emergency Kill-Switch / Rollback to a safe deterministic fallback model.',
    effort: 'Low',
    timeEstimate: '1 Day',
    actionSteps: [
      'Implement feature flag for instantaneous model endpoint cutover.',
      'Document 3-step runbook for isolating compromised AI models.'
    ],
    suggestedEvidence: ['Emergency_KillSwitch_Runbook.pdf', 'Rollback_Drill_Execution_Log.txt']
  },
  'IAM-01': {
    nistFunction: 'GOVERN',
    nistSubcategory: 'GV-1.2',
    nistTitle: 'AI Access Control & Credential Isolation',
    nistGuidance: 'Access controls and privileges for AI models, weights, and training pipelines are formally established and restricted.',
    quickWinSummary: 'Rotate API keys and isolate model inference credentials in a managed Secrets Vault.',
    effort: 'Low',
    timeEstimate: '1 Day',
    actionSteps: [
      'Migrate hardcoded API keys from env files into KMS / Secrets Manager.',
      'Enforce least-privilege IAM roles for model training cluster nodes.'
    ],
    suggestedEvidence: ['Secrets_Rotation_Confirmation.log', 'IAM_Role_Audit_Summary.json']
  },
  'PRV-01': {
    nistFunction: 'MAP',
    nistSubcategory: 'MP-5.1',
    nistTitle: 'AI Privacy Impact & PII Leakage Assessment',
    nistGuidance: 'Likelihood and magnitude of privacy risks and PII memorization from AI models are evaluated.',
    quickWinSummary: 'Integrate automated PII masking on outbound model prompts (Presidio or regex scrubber).',
    effort: 'Low',
    timeEstimate: '1-2 Days',
    actionSteps: [
      'Install client-side or gateway PII interceptor for SSN, credit cards, and email patterns.',
      'Audit sample query logs to verify zero PII in raw model prompts.'
    ],
    suggestedEvidence: ['PII_Redaction_Verification_Test.log', 'DPIA_Privacy_Assessment.pdf']
  }
};

/**
 * Service to orchestrate AI-driven NIST AI RMF Recommendations
 */
export class NistRmfEngineService {
  /**
   * Synthesize NIST AI RMF quick-win recommendations based on current assessment gaps
   */
  public static async analyzeQuickWins(
    gaps: RemediationGapItem[],
    profile: OrganizationProfile,
    evaluations: Record<string, ControlEvaluation>
  ): Promise<NistQuickWinsAnalysisResult> {
    // Attempt to invoke server-side Gemini AI endpoint first
    try {
      const response = await fetch('/api/ai/quick-wins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gaps: gaps.slice(0, 15), // send prioritized top gaps
          profile,
          evaluationsSummary: {
            totalGaps: gaps.length,
            targetLevel: profile.targetCMMILevel,
            industrySector: profile.industrySector
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.analysis && data.analysis.recommendations?.length > 0) {
          return data.analysis;
        }
      }
    } catch (err) {
      console.warn('[NistRmfEngine] Server AI endpoint unreachable, using deterministic NIST knowledge base.');
    }

    // Fallback: Deterministic Expert NIST AI RMF Crosswalk Engine
    return this.generateDeterministicAnalysis(gaps, profile);
  }

  /**
   * Deterministic NIST AI RMF Quick-Wins Engine
   */
  public static generateDeterministicAnalysis(
    gaps: RemediationGapItem[],
    profile: OrganizationProfile
  ): NistQuickWinsAnalysisResult {
    const recommendations: NistQuickWinRecommendation[] = [];
    const functionCounts: Record<NistRmfFunction, number> = {
      GOVERN: 0,
      MAP: 0,
      MEASURE: 0,
      MANAGE: 0
    };

    let potentialScoreGain = 0;
    let gateUnblockers = 0;

    // Filter gaps that have direct NIST AI RMF quick-win mappings
    for (const gap of gaps) {
      const mapping = NIST_AI_RMF_MAP[gap.control.id] || this.deriveFallbackMapping(gap);
      const isUnblocker = gap.control.level <= profile.targetCMMILevel;
      const scoreGain = isUnblocker ? 0.35 : 0.20;

      potentialScoreGain += scoreGain;
      if (isUnblocker) gateUnblockers++;

      functionCounts[mapping.nistFunction] = (functionCounts[mapping.nistFunction] || 0) + 1;

      recommendations.push({
        id: `nist-qw-${gap.control.id}`,
        controlId: gap.control.id,
        controlName: gap.control.name,
        category: gap.category,
        domain: gap.domain,
        targetLevel: gap.control.level,
        gapSeverity: gap.gapSeverity,
        nistFunction: mapping.nistFunction,
        nistSubcategory: mapping.nistSubcategory,
        nistActionTitle: mapping.nistTitle,
        nistGuidance: mapping.nistGuidance,
        quickWinStrategy: mapping.quickWinSummary,
        implementationEffort: mapping.effort,
        estimatedTimeToValue: mapping.timeEstimate,
        scoreImpact: `+${scoreGain.toFixed(2)} Score ${isUnblocker ? `(Unblocks L${gap.control.level} CMMI Gate)` : ''}`,
        scoreGainValue: scoreGain,
        unblocksCMMIGate: isUnblocker,
        concreteSteps: mapping.actionSteps,
        suggestedEvidence: mapping.suggestedEvidence,
        suggestedNotes: `[NIST AI RMF ${mapping.nistSubcategory} Quick Win]: Implemented ${mapping.quickWinSummary.toLowerCase()}. Operationalized controls with verification artifacts: ${mapping.suggestedEvidence.join(', ')}.`
      });
    }

    // Sort: Critical/High gaps + Low effort first (maximum ROI)
    recommendations.sort((a, b) => {
      const severityScore = { Critical: 4, High: 3, Medium: 2, Low: 1 };
      const effortScore = { Low: 2, Medium: 1 };
      const scoreA = (severityScore[a.gapSeverity] || 1) * 2 + effortScore[a.implementationEffort];
      const scoreB = (severityScore[b.gapSeverity] || 1) * 2 + effortScore[b.implementationEffort];
      return scoreB - scoreA;
    });

    const topRecommendations = recommendations.slice(0, 8);
    const calculatedGain = Math.min(+(potentialScoreGain).toFixed(2), 2.2);

    return {
      executiveSummary: `Analysis of ${gaps.length} current assessment gaps against the NIST AI Risk Management Framework (AI 100-1) identified ${topRecommendations.length} high-leverage 'Quick Wins'. Executing these low-effort interventions will unblock ${gateUnblockers} CMMI Level ${profile.targetCMMILevel} stage-gates and deliver an immediate projected continuous maturity gain of +${calculatedGain.toFixed(2)}.`,
      totalGapsAnalyzed: gaps.length,
      quickWinsCount: topRecommendations.length,
      potentialContinuousScoreGain: calculatedGain,
      cmmiStageGateUnblockers: gateUnblockers,
      recommendations: topRecommendations,
      functionBreakdown: {
        govern: functionCounts.GOVERN,
        map: functionCounts.MAP,
        measure: functionCounts.MEASURE,
        manage: functionCounts.MANAGE
      },
      generatedAt: new Date().toISOString(),
      source: 'offline_catalog_engine'
    };
  }

  /**
   * Derive dynamic NIST fallback mapping for any unmapped control
   */
  private static deriveFallbackMapping(gap: RemediationGapItem): NistControlMapping {
    const category = (gap.category || '').toLowerCase();
    const id = (gap.control.id || '').toUpperCase();

    if (category.includes('sec') || category.includes('threat') || category.includes('app') || category.includes('inf') || id.startsWith('SEC') || id.startsWith('IAM')) {
      return {
        nistFunction: 'MANAGE',
        nistSubcategory: 'MG-1.2',
        nistTitle: 'Technical AI Risk Mitigation Controls',
        nistGuidance: 'Appropriate technical mitigations are applied to address identified AI operational vulnerabilities.',
        quickWinSummary: `Deploy baseline technical guardrails and verification telemetry for ${gap.control.name}.`,
        effort: 'Low',
        timeEstimate: '2-3 Days',
        actionSteps: [
          `Implement automated input sanitization and authorization checks for ${gap.control.id}.`,
          `Document testing logs demonstrating successful mitigation of potential threats.`
        ],
        suggestedEvidence: [`${gap.control.id}_Verification_Test.log`, 'Security_Review_Approval.pdf']
      };
    } else if (category.includes('gov') || category.includes('leg') || category.includes('org') || category.includes('cmp') || id.startsWith('GOV') || id.startsWith('CMP')) {
      return {
        nistFunction: 'GOVERN',
        nistSubcategory: 'GV-1.2',
        nistTitle: 'Governance Documentation & Alignment',
        nistGuidance: 'Organizational policies and oversight practices are aligned with standard AI risk frameworks.',
        quickWinSummary: `Formulate standard operating procedure (SOP) for ${gap.control.name}.`,
        effort: 'Low',
        timeEstimate: '1-2 Days',
        actionSteps: [
          `Draft standard operating procedure for ${gap.control.name}.`,
          `Upload policy draft into the evidence vault.`
        ],
        suggestedEvidence: [`${gap.control.id}_SOP_Policy.pdf`]
      };
    } else if (category.includes('dat') || category.includes('priv') || id.startsWith('DAT') || id.startsWith('PRV')) {
      return {
        nistFunction: 'MAP',
        nistSubcategory: 'MP-3.1',
        nistTitle: 'Data Context & Impact Mapping',
        nistGuidance: 'Data flows, third-party ingestion, and privacy parameters are formally mapped and tracked.',
        quickWinSummary: `Document training and inference data flows for ${gap.control.name}.`,
        effort: 'Low',
        timeEstimate: '1-2 Days',
        actionSteps: [
          `Generate data lineage diagram for AI pipeline inputs and outputs.`,
          `Enforce retention limits on prompt history logs.`
        ],
        suggestedEvidence: [`${gap.control.id}_Data_Flow_Diagram.png`, 'Privacy_Checklist.pdf']
      };
    } else {
      return {
        nistFunction: 'MEASURE',
        nistSubcategory: 'ME-2.1',
        nistTitle: 'AI Trustworthiness & Performance Verification',
        nistGuidance: 'AI systems are evaluated for accuracy, reliability, and security prior to release.',
        quickWinSummary: `Institute automated pass/fail verification criteria for ${gap.control.name}.`,
        effort: 'Low',
        timeEstimate: '2 Days',
        actionSteps: [
          `Define benchmark test assertions for ${gap.control.name}.`,
          `Record automated test results into the assessment repository.`
        ],
        suggestedEvidence: [`${gap.control.id}_Automated_Test_Report.json`]
      };
    }
  }
}
