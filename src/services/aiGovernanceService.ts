import { 
  OrganizationProfile, 
  ControlEvaluation, 
  AISMMControl,
  AIGovernanceAuditReport,
  SystemArchitectureConfig,
  EUAiActRiskTier,
  GovernanceScorecardItem,
  GovernanceThreatItem,
  RemediationActionItem,
  GovernanceBacklogUserStory
} from '../types';
import { AISMM_CONTROLS, AISMM_CATEGORIES } from '../data/controlsCatalog';
import { NIST_AI_RMF_ITEMS } from '../data/nistAiRmfData';
import { ISO_42001_CLAUSES, EU_AI_ACT_CLASSIFICATIONS, OWASP_LLM_TOP_10 } from '../data/governanceStandardsData';

export class AiGovernanceService {
  /**
   * Determine EU AI Act Risk Tier deterministically from architecture & profile
   */
  public static evaluateEuAiActTier(
    config: SystemArchitectureConfig
  ): { tier: EUAiActRiskTier; justification: string; readinessScore: number } {
    const text = `${config.systemName} ${config.useCase} ${config.industrySector} ${config.dataSensitivity}`.toLowerCase();
    
    // Check for unacceptable risk (Article 5 prohibitions)
    if (
      text.includes('social scoring') || 
      text.includes('subliminal manipulation') || 
      (text.includes('real-time biometric') && text.includes('public space'))
    ) {
      return {
        tier: 'Unacceptable',
        justification: 'System involves potential Article 5 prohibited practices (e.g. social credit scoring, behavioral manipulation, or untargeted public biometric scraping). Strict statutory ban applies.',
        readinessScore: 0
      };
    }

    // High risk checks (Annex III / Safety components)
    const isHighRiskSector = [
      'Banking & Financial Services',
      'Healthcare & Life Sciences',
      'Aviation',
      'Critical Infrastructure',
      'Public Sector & Education'
    ].includes(config.industrySector);

    const isHighRiskUseCase = 
      text.includes('credit') || 
      text.includes('underwriting') || 
      text.includes('diagnostic') || 
      text.includes('recruitment') || 
      text.includes('hiring') || 
      text.includes('biometric') || 
      text.includes('critical') || 
      text.includes('triage') || 
      text.includes('scoring') ||
      config.dataSensitivity === 'Restricted/PII';

    if (isHighRiskSector || isHighRiskUseCase || config.hasToolCallingAgents) {
      const toolBonus = config.hasMcpAgents ? ' Autonomous tool execution (MCP) and state-mutating actions elevate algorithmic exposure.' : '';
      return {
        tier: 'High-Risk',
        justification: `System falls under EU AI Act Annex III high-risk classification due to sectoral scope (${config.industrySector}), high-stakes decision influence (${config.useCase}), and data sensitivity (${config.dataSensitivity}).${toolBonus} Mandatory Article 8-15 conformity and Annex IV technical file required before EU deployment.`,
        readinessScore: 42
      };
    }

    // Limited risk (Chatbots, generative content, user-facing synthetic media)
    if (
      text.includes('chat') || 
      text.includes('bot') || 
      text.includes('support') || 
      text.includes('summar') || 
      config.hasRagVectors || 
      text.includes('generative')
    ) {
      return {
        tier: 'Limited',
        justification: 'System interacts directly with natural persons (Article 50 transparency obligations). Clear disclosure of AI generation and synthetic media watermarking are mandatory.',
        readinessScore: 78
      };
    }

    // Minimal risk default
    return {
      tier: 'Minimal',
      justification: 'System poses minimal risk to fundamental rights and safety. Subject to voluntary codes of conduct and baseline ISO/IEC 42001 best practices.',
      readinessScore: 92
    };
  }

  /**
   * Evaluate CMMI v3.0 Stage-Gate with strict 85% rule
   */
  public static evaluateStageGate(
    evaluations: Record<string, ControlEvaluation>,
    targetLevel: number,
    scope: string
  ): {
    targetLevel: number;
    satisfiedRate: number;
    requiredRate: 0.85;
    isPassed: boolean;
    satisfiedControlsCount: number;
    totalTargetControlsCount: number;
    shortfallCount: number;
    blockerControls: { id: string; name: string; category: string; level: number }[];
  } {
    // Collect all controls up to targetLevel that apply to scope
    const targetControls = AISMM_CONTROLS.filter(c => {
      if (c.level > targetLevel) return false;
      if (scope !== 'All' && !c.deploymentTypes.includes('All') && !c.deploymentTypes.includes(scope as any)) {
        return false;
      }
      return true;
    });

    const totalTargetCount = targetControls.length;
    let satisfiedCount = 0;
    const blockers: { id: string; name: string; category: string; level: number }[] = [];

    for (const ctrl of targetControls) {
      const ev = evaluations[ctrl.id];
      const isImplemented = ev?.status === 'implemented';
      const isPartial = ev?.status === 'partially_implemented';

      if (isImplemented) {
        satisfiedCount += 1.0;
      } else if (isPartial) {
        satisfiedCount += 0.5;
        blockers.push({ id: ctrl.id, name: ctrl.name, category: ctrl.category, level: ctrl.level });
      } else if (!ev || ev.status === 'not_implemented') {
        blockers.push({ id: ctrl.id, name: ctrl.name, category: ctrl.category, level: ctrl.level });
      } else if (ev.status === 'not_applicable') {
        satisfiedCount += 1.0; // N/A doesn't penalize
      }
    }

    const rate = totalTargetCount > 0 ? satisfiedCount / totalTargetCount : 0;
    const requiredSatisfied = Math.ceil(totalTargetCount * 0.85);
    const shortfall = Math.max(0, requiredSatisfied - Math.floor(satisfiedCount));

    return {
      targetLevel,
      satisfiedRate: Math.round(rate * 100) / 100,
      requiredRate: 0.85,
      isPassed: rate >= 0.85,
      satisfiedControlsCount: Math.round(satisfiedCount),
      totalTargetControlsCount: totalTargetCount,
      shortfallCount: shortfall,
      blockerControls: blockers.slice(0, 15)
    };
  }

  /**
   * Synthesize Category-by-Category Maturity Scorecard (12 AISMM categories)
   */
  public static buildScorecard(
    evaluations: Record<string, ControlEvaluation>,
    targetLevel: number
  ): GovernanceScorecardItem[] {
    const defaultArtifacts: Record<string, string> = {
      GOV: 'Enterprise AI Governance Charter, ISO 42001 Policy & Risk Appetite Memo',
      ORG: 'AI Safety Training Curriculum & Role Accountability RACI Matrix',
      IAM: 'MCP Agent Scoped Token Policy & Human-in-the-Loop Sign-off Matrix',
      MON: 'Real-time Drift Detection Log (Prometheus/Grafana) & Centralized SIEM Export',
      INF: 'Confidential Computing Enclave Spec & Zero Trust Network Topology Diagram',
      MOD: 'CycloneDX AI-BOM, Base Weights Hash Log & Pre-Deployment Red Team Attestation',
      APP: 'Semantic Firewall Ruleset & OWASP LLM01 Prompt Injection Test Dossier',
      DAT: 'RAG Source Data Protection Impact Assessment (DPIA) & Vector Isolation Audit',
      RSK: 'NIST AI RMF Threat Profile & Third-Party Vendor AI-CAIQ Questionnaire',
      DEV: 'CI/CD Automated Security Gates Report & Python/PyTorch Dependency Bill of Materials',
      CMP: 'EU AI Act Annex IV Technical Documentation File & Algorithmic Bias Audit Log',
      IR: 'AI Hallucination & Prompt Injection Incident Playbook with SOAR Runbook'
    };

    const standardsCrosswalk: Record<string, { iso: string; nist: string; eu: string }> = {
      GOV: { iso: 'ISO 42001 Clause 5.2 / 5.3', nist: 'NIST AI RMF GOVERN 1.1 - 1.4', eu: 'EU AI Act Art 9 & 16' },
      ORG: { iso: 'ISO 42001 Clause 7.2 / 7.3', nist: 'NIST AI RMF GOVERN 2.2 / 3.1', eu: 'EU AI Act Art 4 & 14' },
      IAM: { iso: 'ISO 42001 Annex A.6.2', nist: 'NIST AI RMF MANAGE 2.2', eu: 'EU AI Act Art 14 (HITL)' },
      MON: { iso: 'ISO 42001 Clause 9.1', nist: 'NIST AI RMF MEASURE 2.4 / 2.8', eu: 'EU AI Act Art 12 & 72' },
      INF: { iso: 'ISO 42001 Annex A.7.1', nist: 'NIST AI RMF MEASURE 2.6 / 2.12', eu: 'EU AI Act Art 15' },
      MOD: { iso: 'ISO 42001 Annex A.8.4', nist: 'NIST AI RMF MEASURE 2.1 / MANAGE 3.2', eu: 'EU AI Act Art 11 & 28' },
      APP: { iso: 'ISO 42001 Annex A.9.6', nist: 'NIST AI RMF MEASURE 2.7 / MANAGE 2.2', eu: 'EU AI Act Art 15' },
      DAT: { iso: 'ISO 42001 Annex A.7.2', nist: 'NIST AI RMF MEASURE 2.10', eu: 'EU AI Act Art 10 (Data Gov)' },
      RSK: { iso: 'ISO 42001 Clause 6.1.2', nist: 'NIST AI RMF MAP 1.5 / 5.1', eu: 'EU AI Act Art 9' },
      DEV: { iso: 'ISO 42001 Clause 8.4', nist: 'NIST AI RMF MEASURE 2.1 / GOVERN 6.1', eu: 'EU AI Act Art 15' },
      CMP: { iso: 'ISO 42001 Clause 8.2 / 9.2', nist: 'NIST AI RMF MEASURE 2.11 / GOVERN 1.1', eu: 'EU AI Act Annex IV & Art 27' },
      IR: { iso: 'ISO 42001 Annex A.9.6', nist: 'NIST AI RMF MANAGE 2.4 / 4.3', eu: 'EU AI Act Art 73 (Incidents)' }
    };

    return AISMM_CATEGORIES.map(cat => {
      const catControls = AISMM_CONTROLS.filter(c => c.code === cat.code);
      let implemented = 0;
      let partial = 0;
      let missing = 0;

      for (const ctrl of catControls) {
        const ev = evaluations[ctrl.id];
        if (ev?.status === 'implemented') implemented++;
        else if (ev?.status === 'partially_implemented') partial++;
        else if (!ev || ev.status === 'not_implemented') missing++;
      }

      const total = catControls.length;
      const scoreFraction = total > 0 ? (implemented + partial * 0.5) / total : 0;
      const estimatedCMMI = Math.max(1, Math.min(5, Math.round(scoreFraction * 4 + 1)));

      let status: 'Compliant' | 'Partial' | 'Non-Compliant' = 'Non-Compliant';
      if (scoreFraction >= 0.8) status = 'Compliant';
      else if (scoreFraction >= 0.4) status = 'Partial';

      const gapsSample = catControls
        .filter(c => !evaluations[c.id] || evaluations[c.id].status === 'not_implemented')
        .slice(0, 2)
        .map(c => c.name)
        .join(', ');

      const identifiedGap = gapsSample 
        ? `Lacking formal implementation for: ${gapsSample}.`
        : scoreFraction >= 0.8 
          ? 'Baseline practices operational; requires continuous verification and cryptographic proof storage.'
          : 'Partially institutionalized; requires formal policy codification and automated telemetry.';

      return {
        categoryCode: cat.code,
        categoryName: cat.name,
        domain: cat.domain,
        currentCMMILevel: estimatedCMMI,
        targetLevel,
        status,
        requiredArtifact: defaultArtifacts[cat.code] || 'Formal Compliance Attestation Dossier',
        identifiedGap,
        standardClauses: standardsCrosswalk[cat.code] || {
          iso: 'ISO 42001 Clause 6.1',
          nist: 'NIST AI RMF GOVERN',
          eu: 'EU AI Act Article 9'
        },
        missingControlsCount: missing
      };
    });
  }

  /**
   * Build 5x5 Threat Exposure & Risk Prioritization
   */
  public static buildThreatPrioritization(
    scorecard: GovernanceScorecardItem[],
    sector: string
  ): GovernanceThreatItem[] {
    const sectorImpactMultiplier: Record<string, number> = {
      'Banking & Financial Services': 1.2,
      'Healthcare & Life Sciences': 1.3,
      'Critical Infrastructure': 1.3,
      'Aviation': 1.3,
      'SaaS & Enterprise Software': 1.0,
      'Retail & E-Commerce': 0.95
    };

    const multiplier = sectorImpactMultiplier[sector] || 1.0;

    return scorecard.map(item => {
      // Lower CMMI level = higher likelihood of breach
      const likelihood = Math.min(5, Math.max(1, 6 - item.currentCMMILevel));
      
      // Inherent category impact
      let baseImpact = 3.5;
      if (['GOV', 'DAT', 'MOD', 'APP', 'CMP'].includes(item.categoryCode)) baseImpact = 4.5;
      else if (['IAM', 'SEC', 'RSK'].includes(item.categoryCode)) baseImpact = 4.0;
      else if (['MON', 'IR', 'INF'].includes(item.categoryCode)) baseImpact = 3.8;

      const inherentImpact = Math.min(5, Math.max(1, Math.round(baseImpact * multiplier)));
      const riskScore = likelihood * inherentImpact;

      let riskTier: 'Critical' | 'High' | 'Medium' | 'Low' = 'Medium';
      if (riskScore >= 18) riskTier = 'Critical';
      else if (riskScore >= 12) riskTier = 'High';
      else if (riskScore <= 6) riskTier = 'Low';

      // Find mapped OWASP and MITRE
      const owaspItems = OWASP_LLM_TOP_10.filter(o => o.mappedCategory === item.categoryCode);
      const owaspRefs = owaspItems.map(o => `${o.code} (${o.name})`);
      const mitreAtlasTechniques = owaspItems.map(o => o.mitreAtlasId);

      return {
        categoryCode: item.categoryCode,
        categoryName: item.categoryName,
        likelihood,
        inherentImpact,
        riskScore,
        riskTier,
        mitreAtlasTechniques: mitreAtlasTechniques.length > 0 ? mitreAtlasTechniques : ['AML.T0043 (Adversarial Probing)'],
        owaspLlmRefs: owaspRefs.length > 0 ? owaspRefs : ['LLM01 / LLM02 Security Baselines']
      };
    }).sort((a, b) => b.riskScore - a.riskScore);
  }

  /**
   * Build 3-Phase Remediation Blueprint
   */
  public static buildRemediationBlueprint(
    scorecard: GovernanceScorecardItem[],
    targetLevel: number
  ): {
    phase1Immediate: RemediationActionItem[];
    phase2Institutionalization: RemediationActionItem[];
    phase3Optimizing: RemediationActionItem[];
  } {
    const phase1: RemediationActionItem[] = [];
    const phase2: RemediationActionItem[] = [];
    const phase3: RemediationActionItem[] = [];

    // Phase 1: Critical Stage-Gate Blockers (Level 1-2 Controls)
    phase1.push(
      {
        id: 'REM-P1-01',
        title: 'Establish Enterprise AI Acceptable Use Policy & Risk Appetite Statement',
        category: 'GOV',
        actionDescription: 'Draft, approve, and publish the organization-wide AI policy defining authorized use cases, banned generative scenarios, and mandatory risk thresholds.',
        standardClause: 'ISO 42001 Clause 5.2 | NIST AI RMF GOVERN 1.1 | EU AI Act Art 9',
        requiredArtifact: 'Executive Approved Enterprise AI Policy & Ethics Charter (PDF with SHA-256)',
        cmmiLevel: 2,
        timeframe: 'Days 1 - 14 (Immediate)'
      },
      {
        id: 'REM-P1-02',
        title: 'Implement Semantic Firewalls & OWASP LLM01 Prompt Injection Defenses',
        category: 'APP',
        actionDescription: 'Deploy an AI gateway proxy enforcing bidirectional semantic filtering, input character token constraints, and direct/indirect prompt injection defenses before invocation.',
        standardClause: 'ISO 42001 Annex A.9.6 | NIST AI RMF MEASURE 2.7 | EU AI Act Art 15',
        requiredArtifact: 'Semantic Firewall Ruleset & Penetration Test Report',
        cmmiLevel: 2,
        timeframe: 'Days 1 - 14 (Immediate)'
      },
      {
        id: 'REM-P1-03',
        title: 'Establish Agent Least-Privilege & Scoped MCP Authentication',
        category: 'IAM',
        actionDescription: 'Configure non-human IAM identities for all autonomous agents. Restrict tool calling to least privilege and mandate human sign-off for financial or data modification API calls.',
        standardClause: 'ISO 42001 Annex A.6.2 | NIST AI RMF MANAGE 2.2 | EU AI Act Art 14 (HITL)',
        requiredArtifact: 'Agent IAM Scoped Policy & Human-in-the-Loop Sign-off Matrix',
        cmmiLevel: 2,
        timeframe: 'Days 7 - 21 (Immediate)'
      },
      {
        id: 'REM-P1-04',
        title: 'Conduct Data Protection Impact Assessment (DPIA) on RAG Vectors',
        category: 'DAT',
        actionDescription: 'Scan vector databases and training corpus for sensitive PII/SPII. Ensure tenant isolation and permission-aware chunk retrieval to prevent cross-tenant data leakage.',
        standardClause: 'ISO 42001 Annex A.7.2 | NIST AI RMF MEASURE 2.10 | GDPR Art 35 / EU AI Act Art 10',
        requiredArtifact: 'Vector RAG Data Protection Impact Assessment (DPIA)',
        cmmiLevel: 2,
        timeframe: 'Days 14 - 30 (Immediate)'
      }
    );

    // Phase 2: Process Institutionalization (Level 3 ISO 42001 & CI/CD Guardrails)
    phase2.push(
      {
        id: 'REM-P2-01',
        title: 'Formalize ISO/IEC 42001 AIMS Management System & Annex IV Technical File',
        category: 'CMP',
        actionDescription: 'Institutionalize the Artificial Intelligence Management System (AIMS) according to ISO/IEC 42001 Clauses 4-10. Compile the EU AI Act Annex IV technical dossier.',
        standardClause: 'ISO 42001 Clauses 4-10 | EU AI Act Annex IV & Article 11',
        requiredArtifact: 'Annex IV Technical File Dossier & Statement of Applicability',
        cmmiLevel: 3,
        timeframe: 'Months 2 - 3 (Sprint 3-6)'
      },
      {
        id: 'REM-P2-02',
        title: 'Automate Model Supply Chain Provenance & CycloneDX AI-BOM in CI/CD',
        category: 'MOD',
        actionDescription: 'Integrate cryptographic model signing (Sigstore/Cosign), PyTorch/SafeTensors dependency verification, and CycloneDX AI-BOM generation into GitHub Actions/GitLab CI.',
        standardClause: 'ISO 42001 Annex A.8.4 | NIST AI RMF MAP 4.1 | EU AI Act Art 28',
        requiredArtifact: 'Automated CI/CD CycloneDX AI-BOM & Cosign Verification Log',
        cmmiLevel: 3,
        timeframe: 'Months 2 - 3 (Sprint 4-7)'
      },
      {
        id: 'REM-P2-03',
        title: 'Deploy Automated Drift, Latency & Hallucination Telemetry Monitoring',
        category: 'MON',
        actionDescription: 'Instrument production endpoints with Kolmogorov-Smirnov drift detection, Population Stability Index (PSI), and automated hallucination evaluator jobs.',
        standardClause: 'ISO 42001 Clause 9.1 | NIST AI RMF MEASURE 2.4 | EU AI Act Art 72',
        requiredArtifact: 'Prometheus Drift & Observability Telemetry Exporter Export',
        cmmiLevel: 3,
        timeframe: 'Months 2 - 4 (Sprint 5-8)'
      },
      {
        id: 'REM-P2-04',
        title: 'Establish AI Incident Response Playbook & Automated Break-Glass Kill Switch',
        category: 'IR',
        actionDescription: 'Develop specialized incident response playbooks for prompt injection, model jailbreaks, and hallucinations. Implement circuit breakers that disengage rogue models.',
        standardClause: 'ISO 42001 Annex A.9.6 | NIST AI RMF MANAGE 2.4 | EU AI Act Art 73',
        requiredArtifact: 'AI Incident Response Playbook & Automated Circuit Breaker Runbook',
        cmmiLevel: 3,
        timeframe: 'Months 3 - 4 (Sprint 6-9)'
      }
    );

    // Phase 3: Optimizing & Level 5 Capabilities (Continuous Red Teaming & Self-Healing)
    phase3.push(
      {
        id: 'REM-P3-01',
        title: 'Continuous Adversarial Red Teaming & MITRE ATLAS Synthetic Jailbreak Fuzzing',
        category: 'SEC',
        actionDescription: 'Establish automated continuous red teaming pipelines simulating multi-turn jailbreaks, prompt extraction attacks, and vector inversion probes against production endpoints.',
        standardClause: 'ISO 42001 Annex A.9.6 | NIST AI RMF MEASURE 2.7 / MANAGE 4.1',
        requiredArtifact: 'Continuous Red Team Evaluation Matrix & MITRE ATLAS Heatmap',
        cmmiLevel: 4,
        timeframe: 'Months 5 - 6 (Quarter 2-3)'
      },
      {
        id: 'REM-P3-02',
        title: 'Closed-Loop Statistical Drift Retraining & Automated Shadow Deployment',
        category: 'OPS',
        actionDescription: 'Implement automated canary evaluations where drifted models trigger automated retraining runs in isolated staging, verified against gold-standard benchmark datasets before promotion.',
        standardClause: 'ISO 42001 Clause 10.1 | NIST AI RMF MEASURE 4.3 | CMMI Level 5 Optimizing',
        requiredArtifact: 'Automated Continuous Improvement & Canary Retraining Validation Report',
        cmmiLevel: 5,
        timeframe: 'Months 6+ (Strategic)'
      },
      {
        id: 'REM-P3-03',
        title: 'Algorithmic Fairness 360 Audits & Disaggregated Impact Certification',
        category: 'CMP',
        actionDescription: 'Conduct statistical parity, equalized odds, and disparate impact audits across intersecting demographic groups. Publish transparent model nutrition labels.',
        standardClause: 'ISO 42001 Annex A.8.3 | NIST AI RMF MEASURE 2.11 | EU AI Act Art 10',
        requiredArtifact: 'Independent Algorithmic Fairness Audit Certificate (AIF360/Fairlearn)',
        cmmiLevel: 5,
        timeframe: 'Months 6+ (Strategic)'
      }
    );

    return {
      phase1Immediate: phase1,
      phase2Institutionalization: phase2,
      phase3Optimizing: phase3
    };
  }

  /**
   * Build Backlog Export User Stories (formatted for Azure DevOps & Jira import)
   */
  public static buildBacklogStories(
    scorecard: GovernanceScorecardItem[],
    targetLevel: number
  ): GovernanceBacklogUserStory[] {
    return [
      {
        id: 'GOV-STORY-001',
        title: '[GOV] Implement Enterprise AI Governance Policy & Ethics Committee Approval',
        category: 'GOV (AI Security Governance & Strategy)',
        userStory: 'As the Enterprise Chief Risk Officer and AI Governance Director, I want a formalized AI Acceptable Use Policy and Ethics Charter with approved risk appetite thresholds, so that all enterprise generative AI initiatives operate within defined regulatory, ethical, and safety boundaries.',
        acceptanceCriteria: [
          'AI Policy defines authorized, restricted, and prohibited AI use cases aligned with EU AI Act Article 5.',
          'Board-level or Executive AI Risk Committee is formally chartered with quarterly review cadence.',
          'Enterprise Risk Appetite Statement specifies maximum tolerable failure rates and human override requirements.',
          'Signed policy document is uploaded to the Evidence Locker with SHA-256 cryptographic fingerprint.'
        ],
        cmmiStageGateImpact: 'Mandatory CMMI Level 2 Foundational Stage-Gate blocker. Closes GOV.1 & GOV.2 control gaps.',
        standardsCitation: 'ISO/IEC 42001 Clause 5.2 | NIST AI RMF GOVERN 1.1, 1.2 | EU AI Act Article 9',
        requiredArtifact: 'Executive Approved Enterprise AI Policy & Ethics Charter',
        severity: 'Critical',
        devOpsType: 'User Story',
        storyPoints: 5
      },
      {
        id: 'APP-STORY-002',
        title: '[APP] Deploy In-Line Semantic Firewall & Token Sanitization for Prompt Injection Defenses',
        category: 'APP (Application Security & Guardrails)',
        userStory: 'As a Cloud Security Architect, I want all user and system prompts routed through a semantic firewall proxy that inspects inputs for OWASP LLM01 injection patterns, so that attackers cannot bypass system instructions or poison downstream agent tools.',
        acceptanceCriteria: [
          'Ingress gateway intercepts all incoming chat prompts and retrieved RAG chunks before LLM tokenization.',
          'Direct and indirect prompt injection attempts trigger automated sanitization or safe refusal responses.',
          'System prompt leakage tests demonstrate 0% extraction success across 100 adversarial test cases.',
          'Penetration test report and gateway ruleset are cryptographically verified and vaulted in SQLite.'
        ],
        cmmiStageGateImpact: 'Mandatory CMMI Level 2 & Level 3 Structural Stage-Gate requirement. Closes APP.1 & APP.4.',
        standardsCitation: 'ISO/IEC 42001 Annex A.9.6 | NIST AI RMF MEASURE 2.7 | OWASP LLM01 / LLM02',
        requiredArtifact: 'Semantic Firewall Ruleset & Penetration Testing Attestation',
        severity: 'Critical',
        devOpsType: 'User Story',
        storyPoints: 8
      },
      {
        id: 'IAM-STORY-003',
        title: '[IAM] Enforce Non-Human IAM Identity & Scoped MCP Agent Tool Permissions',
        category: 'IAM (Identity, Access & MCP Agent Auth)',
        userStory: 'As a Platform Engineering Lead, I want autonomous MCP agents and tool-calling models to authenticate using short-lived, least-privileged credentials with human approval for destructive actions, so that compromised models cannot execute unauthorized data mutations or exfiltrations.',
        acceptanceCriteria: [
          'Autonomous agents are provisioned dedicated non-human service identities (no shared service accounts).',
          'Model Context Protocol (MCP) tool bindings enforce strict read-only constraints by default.',
          'State-mutating or external financial/API requests require explicit Human-in-the-Loop (HITL) token sign-off.',
          'All tool execution events are immutably logged with caller ID, timestamp, and target parameters.'
        ],
        cmmiStageGateImpact: 'Mandatory CMMI Level 3 Stage-Gate requirement. Closes IAM.3 & IAM.5.',
        standardsCitation: 'ISO/IEC 42001 Annex A.6.2 | NIST AI RMF MANAGE 2.2 | EU AI Act Article 14',
        requiredArtifact: 'Agent IAM Scoped Policy & Human-in-the-Loop Sign-off Matrix',
        severity: 'High',
        devOpsType: 'User Story',
        storyPoints: 8
      },
      {
        id: 'DAT-STORY-004',
        title: '[DAT] RAG Vector Embedding Isolation & Differential Privacy Verification',
        category: 'DAT (Training & Operational Data Security)',
        userStory: 'As a Lead Data Architect, I want strict tenant isolation, permission-aware retrieval, and automated PII redaction across RAG vector embeddings, so that proprietary data and customer PII are never leaked into completions.',
        acceptanceCriteria: [
          'Pre-ingestion pipeline runs automated PII/SPII redaction on all knowledge documents before vectorization.',
          'Vector database queries enforce tenant-level and user-role metadata filtering at the database kernel.',
          'Data unlearning / deletion requests can be fulfilled within 72 hours by purging source chunks and vector indices.',
          'DPIA completed and SHA-256 fingerprint registered in Evidence Locker.'
        ],
        cmmiStageGateImpact: 'Mandatory CMMI Level 3 Stage-Gate requirement. Closes DAT.2 & DAT.4.',
        standardsCitation: 'ISO/IEC 42001 Annex A.7.2 | NIST AI RMF MEASURE 2.10 | GDPR Art 35 / EU AI Act Art 10',
        requiredArtifact: 'Vector RAG Data Protection Impact Assessment (DPIA)',
        severity: 'High',
        devOpsType: 'User Story',
        storyPoints: 5
      },
      {
        id: 'CMP-STORY-005',
        title: '[CMP] Compile EU AI Act Annex IV Technical Documentation Dossier',
        category: 'CMP (Legal, Regulatory & AI Compliance)',
        userStory: 'As a Senior Regulatory Compliance Counsel, I want an automated compiler to generate the complete Annex IV technical file for our AI system, so that our organization maintains continuous audit readiness for European market deployment.',
        acceptanceCriteria: [
          'Annex IV technical dossier includes general description, model architecture, data provenance, and TEVV metrics.',
          'System registration data prepared for the EU Database for High-Risk AI Systems.',
          'Post-market monitoring plan and continuous risk management files cross-referenced.',
          'Full dossier exported in audit-ready PDF/A format and hashed.'
        ],
        cmmiStageGateImpact: 'Required for EU Regulatory Compliance & CMMI Level 3 Process Quality Assurance (PPQA).',
        standardsCitation: 'EU AI Act Article 11 & Annex IV | ISO/IEC 42001 Clause 8.2 / Clause 10',
        requiredArtifact: 'Annex IV Technical File Dossier & Statement of Applicability',
        severity: 'Critical',
        devOpsType: 'User Story',
        storyPoints: 13
      }
    ];
  }

  /**
   * Run Full AI Governance Audit Synthesis
   */
  public static async generateFullAuditReport(
    profile: OrganizationProfile,
    evaluations: Record<string, ControlEvaluation>,
    customConfig?: Partial<SystemArchitectureConfig>
  ): Promise<AIGovernanceAuditReport> {
    const config: SystemArchitectureConfig = {
      systemName: customConfig?.systemName || profile.aiSystemName || 'Enterprise AI Application',
      useCase: customConfig?.useCase || profile.aiSystemDescription || 'Customer Support RAG & Generative Assistant',
      targetCMMILevel: customConfig?.targetCMMILevel || profile.targetCMMILevel || 3,
      industrySector: customConfig?.industrySector || profile.industrySector || 'Banking & Financial Services',
      deploymentEnvironment: customConfig?.deploymentEnvironment || 'Cloud Hybrid',
      modelsUsed: customConfig?.modelsUsed || ['Gemini 2.5 Flash / Claude 3.5 Sonnet / Llama 3.2 8B'],
      hasRagVectors: customConfig?.hasRagVectors !== undefined ? customConfig.hasRagVectors : true,
      hasToolCallingAgents: customConfig?.hasToolCallingAgents !== undefined ? customConfig.hasToolCallingAgents : true,
      hasMcpAgents: customConfig?.hasMcpAgents !== undefined ? customConfig.hasMcpAgents : false,
      hasExternalDataSources: customConfig?.hasExternalDataSources !== undefined ? customConfig.hasExternalDataSources : true,
      dataSensitivity: customConfig?.dataSensitivity || 'Confidential'
    };

    // Calculate deterministic components
    const euResult = this.evaluateEuAiActTier(config);
    const stageGate = this.evaluateStageGate(evaluations, config.targetCMMILevel, profile.deploymentScope);
    const scorecard = this.buildScorecard(evaluations, config.targetCMMILevel);
    const threatPrioritization = this.buildThreatPrioritization(scorecard, config.industrySector);
    const remediationBlueprint = this.buildRemediationBlueprint(scorecard, config.targetCMMILevel);
    const backlogExport = this.buildBacklogStories(scorecard, config.targetCMMILevel);

    // Compute ISO 42001 readiness
    const iso42001ClauseReadiness = ISO_42001_CLAUSES.map(item => {
      const matchScore = scorecard.find(s => item.mappedCategoryCodes.includes(s.categoryCode));
      const status: 'Implemented' | 'Partial' | 'Gap' = 
        matchScore?.status === 'Compliant' ? 'Implemented' :
        matchScore?.status === 'Partial' ? 'Partial' : 'Gap';
      return {
        clause: item.clause,
        title: item.title,
        status,
        artifact: item.requiredEvidenceArtifact
      };
    });

    // Check if backend API can generate an AI-enhanced executive summary
    let executiveSummary = `This AI Governance & Security Maturity Assessment evaluated "${config.systemName}" (${config.useCase}) operating in a ${config.deploymentEnvironment} posture within ${config.industrySector}. 

Under the CMMI v3.0 Staged Maturity appraisal, the system achieved a satisfaction rate of ${Math.round(stageGate.satisfiedRate * 100)}% across Level 1-${config.targetCMMILevel} controls against the mandatory 85.0% stage-gate certification threshold. As a result, the CMMI Level ${config.targetCMMILevel} stage-gate appraisal is officially classified as: **${stageGate.isPassed ? 'PASSED (Certified)' : 'FAILED / CONDITIONAL (Shortfall: ' + stageGate.shortfallCount + ' controls)'}**.

From a statutory standpoint, the system is classified under the **EU AI Act as ${euResult.tier.toUpperCase()} RISK**, primarily driven by its application domain, data sensitivity (${config.dataSensitivity}), and autonomous tool-calling integrations. Mandatory compliance prerequisites include completion of the Annex IV Technical Documentation dossier (currently estimated at ${euResult.readinessScore}% readiness) and formalizing ISO/IEC 42001 AI management policies.`;

    try {
      const res = await fetch('/api/ai/governance-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config,
          stageGate,
          euResult,
          scorecardSummary: scorecard.map(s => ({
            code: s.categoryCode,
            level: s.currentCMMILevel,
            status: s.status,
            gaps: s.missingControlsCount
          }))
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.executiveSummary) {
          executiveSummary = data.executiveSummary;
        }
      }
    } catch {
      // Use deterministic summary
    }

    return {
      systemConfig: config,
      executiveSummary,
      euAiActRiskTier: euResult.tier,
      euAiActJustification: euResult.justification,
      annexIvReadinessScore: euResult.readinessScore,
      cmmiStageGate: stageGate,
      scorecard,
      threatPrioritization,
      remediationBlueprint,
      backlogExport,
      iso42001ClauseReadiness,
      generatedAt: new Date().toISOString(),
      engineVersion: 'CSA-AISMM 3.0 x CMMI v3.0 Gov-Engine'
    };
  }

  /**
   * Export backlog to Azure DevOps CSV
   */
  public static exportToAzureDevOpsCsv(stories: GovernanceBacklogUserStory[]): string {
    const headers = [
      'ID',
      'Work Item Type',
      'Title',
      'Area Path',
      'Iteration Path',
      'Severity',
      'Story Points',
      'Description',
      'Acceptance Criteria',
      'Standards Citation',
      'Required SHA-256 Artifact',
      'CMMI Stage-Gate Impact'
    ];

    const rows = stories.map(s => [
      `"${s.id}"`,
      `"${s.devOpsType}"`,
      `"${s.title.replace(/"/g, '""')}"`,
      '"Enterprise AI Governance"',
      '"Release 1.0\\Sprint 1"',
      `"${s.severity}"`,
      s.storyPoints.toString(),
      `"${s.userStory.replace(/"/g, '""')}"`,
      `"${s.acceptanceCriteria.map(c => `• ${c}`).join('\n').replace(/"/g, '""')}"`,
      `"${s.standardsCitation.replace(/"/g, '""')}"`,
      `"${s.requiredArtifact.replace(/"/g, '""')}"`,
      `"${s.cmmiStageGateImpact.replace(/"/g, '""')}"`
    ]);

    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  }

  /**
   * Export backlog to Jira CSV
   */
  public static exportToJiraCsv(stories: GovernanceBacklogUserStory[]): string {
    const headers = [
      'Issue Key',
      'Issue Type',
      'Summary',
      'Component',
      'Priority',
      'Story Points',
      'Description',
      'Environment',
      'Labels'
    ];

    const rows = stories.map(s => [
      `"${s.id}"`,
      '"Story"',
      `"${s.title.replace(/"/g, '""')}"`,
      `"${s.category.split(' ')[0]}"`,
      s.severity === 'Critical' ? '"Highest"' : s.severity === 'High' ? '"High"' : '"Medium"',
      s.storyPoints.toString(),
      `"${s.userStory}\n\n*Acceptance Criteria:*\n${s.acceptanceCriteria.map(c => `* ${c}`).join('\n')}\n\n*Required SHA-256 Artifact:* ${s.requiredArtifact}\n*CMMI Impact:* ${s.cmmiStageGateImpact}".replace(/"/g, '""')`,
      '"Enterprise AI Production"',
      '"csa-aismm,cmmi-v3,iso42001,eu-ai-act,nist-ai-rmf"'
    ]);

    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  }

  /**
   * Export formatted Markdown Audit Report
   */
  public static exportMarkdownReport(report: AIGovernanceAuditReport): string {
    return `# AI Governance & Compliance Audit Dossier
**Framework**: CSA-AISMM v3.0 x CMMI v3.0 x ISO/IEC 42001 x NIST AI RMF
**Evaluation Date**: ${report.generatedAt}
**Engine**: ${report.engineVersion}

---

## 1. System Under Evaluation
- **System Name**: ${report.systemConfig.systemName}
- **Use Case**: ${report.systemConfig.useCase}
- **Target CMMI Maturity Level**: Level ${report.systemConfig.targetCMMILevel} (Requires 85% Stage-Gate Pass Rate)
- **Industry Sector**: ${report.systemConfig.industrySector}
- **Deployment Posture**: ${report.systemConfig.deploymentEnvironment}
- **System Architecture**:
  - Models: ${report.systemConfig.modelsUsed.join(', ')}
  - RAG Vector Index: ${report.systemConfig.hasRagVectors ? 'Yes' : 'No'}
  - Autonomous Tool Calling / MCP: ${report.systemConfig.hasToolCallingAgents ? 'Yes' : 'No'}
  - Data Sensitivity: ${report.systemConfig.dataSensitivity}

---

## 2. Executive Summary & EU AI Act Risk Tier
${report.executiveSummary}

- **EU AI Act Risk Tier**: **${report.euAiActRiskTier.toUpperCase()}**
- **Classification Justification**: ${report.euAiActJustification}
- **Annex IV Technical File Readiness**: ${report.annexIvReadinessScore}%
- **CMMI Stage-Gate Status**: **${report.cmmiStageGate.isPassed ? 'PASSED (>= 85%)' : 'FAILED (< 85%)'}**
  - Satisfied Rate: ${(report.cmmiStageGate.satisfiedRate * 100).toFixed(1)}% (Required: 85.0%)
  - Satisfied Controls: ${report.cmmiStageGate.satisfiedControlsCount} / ${report.cmmiStageGate.totalTargetControlsCount}
  - Control Shortfall to Gate: ${report.cmmiStageGate.shortfallCount} controls

---

## 3. 12-Category Maturity Scorecard
| Category | Domain | Current CMMI | Status | Key Evidence / Artifact Needed (SHA-256 Locker) | Identified Gap |
|---|---|---|---|---|---|
${report.scorecard.map(s => `| **${s.categoryCode}** - ${s.categoryName} | ${s.domain} | Level ${s.currentCMMILevel} | ${s.status} | \`${s.requiredArtifact}\` | ${s.identifiedGap} |`).join('\n')}

---

## 4. 5x5 Threat Exposure & Risk Prioritization
| Category | Failure Likelihood (1-5) | Business Impact (1-5) | Risk Score (1-25) | Risk Tier | Primary MITRE ATLAS / OWASP Threat |
|---|---|---|---|---|---|
${report.threatPrioritization.map(t => `| **${t.categoryCode}** - ${t.categoryName} | ${t.likelihood}/5 | ${t.inherentImpact}/5 | **${t.riskScore}** | **${t.riskTier}** | ${t.owaspLlmRefs[0] || t.mitreAtlasTechniques[0]} |`).join('\n')}

---

## 5. 3-Phase Remediation Blueprint

### Phase 1: Immediate Stage-Gate Blockers (Days 1 - 30)
${report.remediationBlueprint.phase1Immediate.map(a => `#### [${a.category}] ${a.title}
- **Action**: ${a.actionDescription}
- **Standard Clause**: ${a.standardClause}
- **Required Artifact**: \`${a.requiredArtifact}\`
- **Target Timeline**: ${a.timeframe}
`).join('\n')}

### Phase 2: Process Institutionalization (Months 2 - 4)
${report.remediationBlueprint.phase2Institutionalization.map(a => `#### [${a.category}] ${a.title}
- **Action**: ${a.actionDescription}
- **Standard Clause**: ${a.standardClause}
- **Required Artifact**: \`${a.requiredArtifact}\`
- **Target Timeline**: ${a.timeframe}
`).join('\n')}

### Phase 3: Optimizing / Level 5 Capabilities (Months 5+)
${report.remediationBlueprint.phase3Optimizing.map(a => `#### [${a.category}] ${a.title}
- **Action**: ${a.actionDescription}
- **Standard Clause**: ${a.standardClause}
- **Required Artifact**: \`${a.requiredArtifact}\`
- **Target Timeline**: ${a.timeframe}
`).join('\n')}

---

## 6. Backlog Export Format (Azure DevOps / Jira)
${report.backlogExport.map((s, idx) => `### Story ${idx + 1}: ${s.title}
- **ID**: \`${s.id}\` | **Severity**: ${s.severity} | **Points**: ${s.storyPoints}
- **User Story**: ${s.userStory}
- **Acceptance Criteria**:
${s.acceptanceCriteria.map(c => `  - [ ] ${c}`).join('\n')}
- **CMMI Stage-Gate Impact**: ${s.cmmiStageGateImpact}
- **Standards Citation**: ${s.standardsCitation}
- **Required Artifact**: \`${s.requiredArtifact}\`
`).join('\n')}
`;
  }
}
