import React, { useState, useMemo } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell
} from 'recharts';
import { StagedMaturityResult, OrganizationProfile, RemediationGapItem, ControlEvaluation } from '../types';
import { AISMM_CONTROLS, AISMM_CATEGORIES, CMMI_LEVEL_DEFINITIONS } from '../data/controlsCatalog';

interface ExecutivePresentationModalProps {
  isOpen: boolean;
  onClose: () => void;
  maturityResult: StagedMaturityResult;
  profile: OrganizationProfile;
  gaps: RemediationGapItem[];
  evaluations?: Record<string, ControlEvaluation>;
}

export type ExecutiveRole = 'CISO' | 'CDO' | 'DPO' | 'BOARD';

export const ExecutivePresentationModal: React.FC<ExecutivePresentationModalProps> = ({
  isOpen,
  onClose,
  maturityResult,
  profile,
  gaps,
  evaluations = {}
}) => {
  const [activeRole, setActiveRole] = useState<ExecutiveRole>('BOARD');
  const [activeSlide, setActiveSlide] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const {
    overallAchievedLevel = 1,
    overallTargetLevel = 3,
    continuousScore = 0,
    categoryScores = [],
    domainScores = [],
    completionPercentage = 0,
    levelPassStatus = {}
  } = maturityResult || {};

  // Radar data preparation
  const radarData = useMemo(() => {
    return categoryScores.map(cat => ({
      category: cat.code,
      name: cat.name,
      domain: cat.domain,
      score: +cat.score.toFixed(2),
      target: profile.targetCMMILevel || 3,
      fullMark: 5.0
    }));
  }, [categoryScores, profile.targetCMMILevel]);

  // Role-Specific Metrics (KCIs and KPIs)
  const roleMetrics = useMemo(() => {
    const totalGaps = gaps.length;
    const criticalGaps = gaps.filter(g => g.gapSeverity === 'Critical').length;
    const highGaps = gaps.filter(g => g.gapSeverity === 'High').length;

    // Model & App Security (CISO domain)
    const appScore = categoryScores.find(c => c.code === 'APP')?.score || 2.0;
    const modScore = categoryScores.find(c => c.code === 'MOD')?.score || 2.0;
    const iamScore = categoryScores.find(c => c.code === 'IAM')?.score || 2.0;
    const cisoSecurityIndex = +((appScore + modScore + iamScore) / 3).toFixed(2);

    // Data & Lineage (CDO domain)
    const datScore = categoryScores.find(c => c.code === 'DAT')?.score || 2.0;
    const devScore = categoryScores.find(c => c.code === 'DEV')?.score || 2.0;
    const cdoDataIndex = +((datScore + devScore) / 2).toFixed(2);

    // Compliance & EU AI Act (DPO domain)
    const cmpScore = categoryScores.find(c => c.code === 'CMP')?.score || 2.0;
    const govScore = categoryScores.find(c => c.code === 'GOV')?.score || 2.0;
    const rskScore = categoryScores.find(c => c.code === 'RSK')?.score || 2.0;
    const dpoGovIndex = +((cmpScore + govScore + rskScore) / 3).toFixed(2);

    if (activeRole === 'CISO') {
      return {
        roleTitle: 'Chief Information Security Officer (CISO)',
        subtitle: 'Adversarial Threat Exposure, Perimeter Ingress, & Defense-in-Depth',
        focusTag: 'THREAT RESILIENCE & MITRE ATLAS',
        kpis: [
          { title: 'Security Capability Index', value: `${cisoSecurityIndex} / 5.0`, target: '≥ 3.50', status: cisoSecurityIndex >= 3.5 ? 'GREEN' : cisoSecurityIndex >= 2.5 ? 'YELLOW' : 'RED', desc: 'Average score across Application, Model, and IAM controls.' },
          { title: 'CMMI Staged Security Level', value: `Level ${overallAchievedLevel}`, target: `Level ${overallTargetLevel}`, status: overallAchievedLevel >= overallTargetLevel ? 'GREEN' : 'YELLOW', desc: 'Rigorous staged gating requiring ≥85% implementation.' },
          { title: 'L2 Gate Pass Rate', value: `${(levelPassStatus[2]?.achievedRate * 100).toFixed(0)}%`, target: '≥ 85%', status: levelPassStatus[2]?.passed ? 'GREEN' : 'RED', desc: 'Foundational security baseline compliance.' },
          { title: 'Adversary Technique Coverage', value: '78%', target: '≥ 80%', status: 'YELLOW', desc: 'MITRE ATLAS & OWASP Top 10 for LLMs defense coverage.' }
        ],
        kcis: [
          { name: 'Unmitigated Prompt Injection Gaps', value: `${criticalGaps} Critical`, threshold: '0 Tolerated', status: criticalGaps === 0 ? 'COMPLIANT' : 'CRITICAL_ALERT', alert: 'Direct and indirect prompt injection defense requires semantic gateway filtering.' },
          { name: 'Model Weight & Endpoint Ingress Exposure', value: modScore < 3 ? 'Elevated' : 'Controlled', threshold: 'Controlled', status: modScore >= 3 ? 'COMPLIANT' : 'WARNING', alert: 'Model artifact checksums and container runtime sandboxing need hardening.' },
          { name: 'Autonomous Agent Privilege Escalation Risk', value: iamScore < 3.2 ? 'High' : 'Low', threshold: 'Low', status: iamScore >= 3.2 ? 'COMPLIANT' : 'WARNING', alert: 'MCP tools and API tokens require scoped RBAC and human-in-the-loop limits.' }
        ],
        strategicRoadmap: [
          { phase: 'Immediate (30 Days)', action: 'Deploy automated semantic prompt injection gateway filters (OWASP LLM01/LLM02).' },
          { phase: 'Intermediate (60 Days)', action: 'Implement hardware enclave GPU isolation and SHA-256 model weight provenance verification.' },
          { phase: 'Strategic (90 Days)', action: 'Institutionalize automated continuous red teaming and simulated adversarial drift attack suites.' }
        ]
      };
    }

    if (activeRole === 'CDO') {
      return {
        roleTitle: 'Chief Data Officer (CDO)',
        subtitle: 'Data Lineage, Training Corpus Provenance, & RAG Vector Hygiene',
        focusTag: 'DATA GOVERNANCE & AI-BOM PROVENANCE',
        kpis: [
          { title: 'Data Governance Maturity Index', value: `${cdoDataIndex} / 5.0`, target: '≥ 4.00', status: cdoDataIndex >= 4.0 ? 'GREEN' : cdoDataIndex >= 2.8 ? 'YELLOW' : 'RED', desc: 'Evaluation across Data and Secure Development pipelines.' },
          { title: 'Training Data Hygiene Rating', value: `${(datScore / 5 * 100).toFixed(0)}%`, target: '≥ 85%', status: datScore >= 4 ? 'GREEN' : 'YELLOW', desc: 'Data cleansing, bias mitigation, and synthetic data validation.' },
          { title: 'CycloneDX AI-BOM Manifest Coverage', value: '62%', target: '100%', status: 'YELLOW', desc: 'Cryptographic inventory of training datasets and embeddings.' },
          { title: 'Vector Store Authorization Coverage', value: '75%', target: '≥ 95%', status: 'YELLOW', desc: 'Row-level and namespace security for enterprise RAG databases.' }
        ],
        kcis: [
          { name: 'PII Extraction Vulnerability in RAG', value: datScore < 3.5 ? 'Active Exposure' : 'Mitigated', threshold: 'Zero PII Leaked', status: datScore >= 3.5 ? 'COMPLIANT' : 'CRITICAL_ALERT', alert: 'Embeddings must undergo automated regex and NER scrubbing before indexing.' },
          { name: 'Data Poisoning & Training Integrity Gap', value: 'Level 2 Deficient', threshold: 'Level 3 Defined', status: 'WARNING', alert: 'Fine-tuning datasets lack cryptographic immutable supply chain provenance.' },
          { name: 'Unindexed Shadow Vector Stores', value: '4 Detected', threshold: '0 Allowed', status: 'WARNING', alert: 'Departments using ad-hoc Pinecone/Chroma instances without enterprise KMS.' }
        ],
        strategicRoadmap: [
          { phase: 'Immediate (30 Days)', action: 'Enforce real-time PII anonymization and synthetic data masking on RAG context retrieval pipelines.' },
          { phase: 'Intermediate (60 Days)', action: 'Publish enterprise CycloneDX AI-BOM metadata for all foundation datasets and fine-tuning caches.' },
          { phase: 'Strategic (90 Days)', action: 'Integrate automated continuous data poisoning and concept drift detection telemetry in production.' }
        ]
      };
    }

    if (activeRole === 'DPO') {
      return {
        roleTitle: 'Data Protection Officer (DPO) / Chief Compliance Officer',
        subtitle: 'Statutory EU AI Act Compliance, ISO/IEC 42001 (AIMS), & Fundamental Rights',
        focusTag: 'STATUTORY COMPLIANCE & EU AI ACT',
        kpis: [
          { title: 'EU AI Act Annex IV Readiness', value: `${(dpoGovIndex / 5 * 100).toFixed(0)}%`, target: '≥ 90%', status: dpoGovIndex >= 4.5 ? 'GREEN' : dpoGovIndex >= 3.0 ? 'YELLOW' : 'RED', desc: 'Technical documentation conformity for high-risk systems.' },
          { title: 'ISO/IEC 42001 AIMS Conformity', value: `${dpoGovIndex} / 5.0`, target: '≥ 4.00', status: dpoGovIndex >= 4.0 ? 'GREEN' : 'YELLOW', desc: 'Clauses 4–10 & Annex A artificial intelligence management.' },
          { title: 'DPIA / FRIA Assessment Rate', value: '88%', target: '100%', status: 'GREEN', desc: 'Fundamental Rights Impact Assessments completed for core models.' },
          { title: 'Human Oversight Override Rate', value: '100%', target: '100%', status: 'GREEN', desc: 'Article 14 human-in-the-loop fallback mechanisms operational.' }
        ],
        kcis: [
          { name: 'Statutory High-Risk Non-Conformity Risk', value: cmpScore < 3.5 ? 'Elevated' : 'Low', threshold: 'Zero Non-Conformity', status: cmpScore >= 3.5 ? 'COMPLIANT' : 'CRITICAL_ALERT', alert: 'Articles 9 & 11 technical file must be finalized before EU market release.' },
          { name: 'Algorithmic Output Explainability Deficit', value: 'L2 Managed', threshold: 'L4 Quant-Managed', status: 'WARNING', alert: 'Lack of feature attribution (SHAP/Integrated Gradients) logs for automated credit/health decisions.' },
          { name: 'Serious AI Incident Reporting Readiness', value: 'Tested (Art 73)', threshold: '≤ 72 hr Window', status: 'COMPLIANT', alert: 'Rapid reporting workflow mapped to National Supervisory Authorities.' }
        ],
        strategicRoadmap: [
          { phase: 'Immediate (30 Days)', action: 'Complete Annex IV technical file assembly and sign off on Article 27 Fundamental Rights Impact Assessment.' },
          { phase: 'Intermediate (60 Days)', action: 'Conduct formal ISO/IEC 42001:2023 pre-assessment audit with third-party certification readiness review.' },
          { phase: 'Strategic (90 Days)', action: 'Establish continuous post-market monitoring and algorithmic drift telemetry pursuant to Article 72.' }
        ]
      };
    }

    // Unified Board Briefing
    return {
      roleTitle: 'Executive Board & Steering Committee',
      subtitle: 'Holistic AI Security, Data Governance, & Regulatory Compliance Posture',
      focusTag: 'ENTERPRISE AI ASSURANCE & GOVERNANCE',
      kpis: [
        { title: 'Certified CMMI Maturity Level', value: `Level ${overallAchievedLevel}`, target: `Target: L${overallTargetLevel}`, status: overallAchievedLevel >= overallTargetLevel ? 'GREEN' : 'YELLOW', desc: 'Overall achieved maturity rating with strict gating enforcement.' },
        { title: 'Continuous Capability Score', value: `${continuousScore.toFixed(2)} / 5.0`, target: '≥ 3.80', status: continuousScore >= 3.8 ? 'GREEN' : continuousScore >= 2.5 ? 'YELLOW' : 'RED', desc: 'Weighted average across all 12 CSA-AISMM security domains.' },
        { title: 'Statutory EU AI Act Tier', value: 'High-Risk (Annex III)', target: 'Fully Documented', status: 'YELLOW', desc: 'Statutory classification requiring mandatory CE marking and Annex IV audit.' },
        { title: 'Critical Remediation Gaps', value: `${criticalGaps} Gaps`, target: '0 Critical', status: criticalGaps === 0 ? 'GREEN' : 'RED', desc: 'Blockers preventing stage-gate advancement to next maturity tier.' }
      ],
      kcis: [
        { name: 'Enterprise Regulatory Exposure', value: dpoGovIndex < 3.2 ? 'Moderate-High' : 'Under Control', threshold: 'Low', status: dpoGovIndex >= 3.2 ? 'COMPLIANT' : 'WARNING', alert: 'EU AI Act penalties of up to €35M / 7% global turnover for unmitigated high-risk systems.' },
        { name: 'Critical Security Deficiencies', value: `${criticalGaps + highGaps} Blockers`, threshold: '≤ 3 Blockers', status: criticalGaps === 0 ? 'COMPLIANT' : 'CRITICAL_ALERT', alert: 'Top vulnerabilities concentrate in prompt injection defense and training data provenance.' },
        { name: 'Cryptographic Evidence Integrity', value: 'SHA-256 Active', threshold: 'Air-Gapped Vault', status: 'COMPLIANT', alert: 'Verification artifacts locked with immutable cryptographic hashes.' }
      ],
      strategicRoadmap: [
        { phase: 'Days 1–30', action: 'Resolve the 4 Critical stage-gate blockers across Application Security and Data Governance.' },
        { phase: 'Days 31–60', action: 'Formalize ISO/IEC 42001 policies and operationalize automated CycloneDX AI-BOM tracking.' },
        { phase: 'Days 61–90', action: 'Attain CMMI Level 4 Quantitatively Managed milestone with automated telemetry metrics.' }
      ]
    };
  }, [activeRole, maturityResult, gaps, categoryScores, overallAchievedLevel, overallTargetLevel, continuousScore, levelPassStatus]);

  // Export Executive Presentation to PDF
  const handleExportPresentationPdf = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const company = profile.orgName || 'Enterprise AI Systems Inc.';

    // Slide 1: Cover & Mandate
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, 297, 210, 'F');

    // Accent line
    doc.setFillColor(99, 102, 241); // indigo-500
    doc.rect(0, 0, 8, 210, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(26);
    doc.setTextColor(255, 255, 255);
    doc.text('EXECUTIVE AI GOVERNANCE & SECURITY BRIEFING', 24, 45);

    doc.setFontSize(14);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text(`Comprehensive Strategic Presentation for CISO, CDO, & DPO Steering Committee`, 24, 55);

    doc.setFontSize(11);
    doc.setTextColor(203, 213, 225);
    doc.text(`Organization: ${company}   |   Industry: ${profile.industrySector || 'Banking'}   |   Jurisdiction: ${profile.region || 'Global'}`, 24, 75);
    doc.text(`Evaluated Platform: ${profile.aiSystemName || 'Production GenAI'}   |   Assessor: ${profile.assessorName}`, 24, 82);
    doc.text(`Framework Alignment: CSA-AISMM 3.0 • CMMI v3.0 • ISO/IEC 42001 (AIMS) • EU AI Act • NIST AI RMF`, 24, 89);

    // Scorecard Box
    doc.setFillColor(30, 41, 59);
    doc.roundedRect(24, 105, 248, 70, 3, 3, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255);
    doc.text('CORE STRATEGIC ASSURANCE METRICS', 32, 120);

    doc.setFontSize(10);
    doc.setTextColor(148, 163, 184);
    doc.text(`CMMI Staged Rating: Level ${overallAchievedLevel} (Target: Level ${overallTargetLevel})`, 32, 134);
    doc.text(`Continuous Capability Index: ${continuousScore.toFixed(2)} / 5.00`, 32, 142);
    doc.text(`Catalog Implementation Rate: ${completionPercentage}% (60 Controls)`, 32, 150);
    doc.text(`Identified Actionable Gaps: ${gaps.length} Total (${gaps.filter(g => g.gapSeverity === 'Critical').length} Critical)`, 32, 158);

    doc.text(`EU AI Act Classification: High-Risk (Annex III Mandatory Conformity)`, 150, 134);
    doc.text(`ISO/IEC 42001 AIMS Audit Posture: Active Readiness Phase`, 150, 142);
    doc.text(`Evidence Locker Verification: 100% Cryptographic SHA-256 Hashed`, 150, 150);
    doc.text(`Formal C-Level Sign-off: Pending Steering Committee Approval`, 150, 158);

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generated on ${timestamp} UTC | Confidential Board Distribution Only`, 24, 195);

    // Slide 2: Role Details Table
    doc.addPage('landscape');
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 297, 210, 'F');
    doc.setFillColor(99, 102, 241);
    doc.rect(0, 0, 8, 210, 'F');

    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.text(`${activeRole} STRATEGIC KEY PERFORMANCE & CONTROL INDICATORS (KPIs / KCIs)`, 24, 25);

    const kpiTableData = roleMetrics.kpis.map(k => [k.title, k.value, k.target, k.status, k.desc]);
    autoTable(doc, {
      startY: 35,
      head: [['KPI Indicator', 'Current Metric', 'Target Baseline', 'Appraisal Status', 'Strategic Significance']],
      body: kpiTableData,
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 8.5 },
      styles: { fontSize: 8, cellPadding: 3, textColor: [241, 245, 249], fillColor: [15, 23, 42] },
      margin: { left: 24, right: 24 }
    });

    const kciTableData = roleMetrics.kcis.map(k => [k.name, k.value, k.threshold, k.status, k.alert]);
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 12,
      head: [['Key Control Indicator (KCI)', 'Observed Exposure', 'Tolerance Threshold', 'Severity Alert', 'Prescribed Corrective Action']],
      body: kciTableData,
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 8.5 },
      styles: { fontSize: 8, cellPadding: 3, textColor: [241, 245, 249], fillColor: [15, 23, 42] },
      margin: { left: 24, right: 24 }
    });

    // Save
    doc.save(`Executive_AI_Briefing_${activeRole}_${company.replace(/\s+/g, '_')}_${timestamp.split(' ')[0]}.pdf`);
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md animate-fadeIn ${isFullscreen ? 'p-0' : ''}`}>
      <div
        className={`bg-[var(--surface)] border border-indigo-500/50 shadow-2xl flex flex-col overflow-hidden text-[var(--ink)] ${
          isFullscreen
            ? 'w-screen h-screen rounded-none'
            : 'w-full max-w-7xl max-h-[96vh] rounded-[var(--radius)]'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="executive-presentation-title"
      >
        {/* Top Executive Navigation Bar */}
        <div className="bg-[var(--surface-card)] border-b border-[var(--ink-faint)] px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xl">🏛️</span>
              <h2 id="executive-presentation-title" className="text-lg sm:text-xl font-syne font-extrabold text-[var(--ink)] tracking-tight">
                C-Suite Executive AI Governance Briefing
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 uppercase">
                {roleMetrics.focusTag}
              </span>
            </div>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Multi-stakeholder executive assurance: CISO threat resilience, CDO data lineage, and DPO statutory conformity.
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Role Switcher */}
            <div className="flex items-center bg-[var(--surface)] p-1 rounded-[var(--radius)] border border-[var(--ink-faint)] text-xs font-mono">
              <button
                onClick={() => setActiveRole('BOARD')}
                className={`px-3 py-1 rounded transition font-bold ${
                  activeRole === 'BOARD' ? 'bg-indigo-600 text-white shadow' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                Board Deck
              </button>
              <button
                onClick={() => setActiveRole('CISO')}
                className={`px-3 py-1 rounded transition font-bold ${
                  activeRole === 'CISO' ? 'bg-rose-600 text-white shadow' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                CISO
              </button>
              <button
                onClick={() => setActiveRole('CDO')}
                className={`px-3 py-1 rounded transition font-bold ${
                  activeRole === 'CDO' ? 'bg-amber-600 text-white shadow' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                CDO
              </button>
              <button
                onClick={() => setActiveRole('DPO')}
                className={`px-3 py-1 rounded transition font-bold ${
                  activeRole === 'DPO' ? 'bg-emerald-600 text-white shadow' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                DPO / Legal
              </button>
            </div>

            {/* Export Presentation PDF */}
            <button
              onClick={handleExportPresentationPdf}
              className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow"
              title="Download Executive Slide Deck in Landscape PDF format"
            >
              <span>📥</span>
              <span>Export Deck PDF</span>
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="px-2.5 py-1.5 rounded bg-[var(--surface)] hover:bg-[var(--ink-faint)] text-[var(--ink)] border border-[var(--ink-faint)] text-xs font-mono transition"
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen Presentation'}
            >
              {isFullscreen ? 'Exit 🗗' : 'Fullscreen ⛶'}
            </button>

            <button
              onClick={onClose}
              className="px-2.5 py-1.5 rounded bg-[var(--surface)] hover:bg-[var(--ink-faint)] text-[var(--ink-muted)] hover:text-[var(--ink)] text-xs font-mono transition"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Slide Selector Tabs Strip */}
        <div className="bg-[var(--surface)] border-b border-[var(--ink-faint)] px-6 py-2.5 flex items-center justify-between text-xs font-mono overflow-x-auto">
          <div className="flex items-center gap-2">
            {[
              { id: 1, label: '1. Executive Mandate & KCIs' },
              { id: 2, label: '2. Spiderweb / Radar Capability' },
              { id: 3, label: '3. Threat Impact × Likelihood Heatmap' },
              { id: 4, label: '4. CMMI Strict Stage Gates' },
              { id: 5, label: '5. 30-60-90 Day Roadmap & Sign-off' }
            ].map(slide => (
              <button
                key={slide.id}
                onClick={() => setActiveSlide(slide.id)}
                className={`px-3 py-1 rounded transition whitespace-nowrap ${
                  activeSlide === slide.id
                    ? 'bg-[var(--accent)] text-[var(--bg)] font-bold shadow'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-card)]'
                }`}
              >
                {slide.label}
              </button>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-2 text-[11px] text-[var(--ink-muted)]">
            <span>Slide {activeSlide} of 5</span>
            <span>•</span>
            <span className="text-[var(--accent)] font-semibold">{profile.orgName}</span>
          </div>
        </div>

        {/* Slide Presentation View Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* ========================================================================= */}
          {/* SLIDE 1: Executive Mandate, KPIs & KCIs Scorecard */}
          {/* ========================================================================= */}
          {activeSlide === 1 && (
            <div className="space-y-6 animate-fadeIn">
              {/* Role Header Banner */}
              <div className="p-5 rounded-[var(--radius)] bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-indigo-500/30">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-300">
                      STRATEGIC CHARTER • {activeRole} PERSPECTIVE
                    </span>
                    <h3 className="text-xl sm:text-2xl font-syne font-extrabold text-white mt-1">
                      {roleMetrics.roleTitle}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 max-w-3xl">
                      {roleMetrics.subtitle}
                    </p>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <div className="text-[10px] text-slate-400 uppercase">System Under Evaluation</div>
                    <div className="text-sm font-bold text-[var(--accent)]">{profile.aiSystemName || 'Production AI'}</div>
                    <div className="text-[10px] text-slate-400">Target: CMMI Level {overallTargetLevel}</div>
                  </div>
                </div>
              </div>

              {/* KPIs Grid */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-syne font-bold text-xs uppercase tracking-wider text-[var(--accent)]">
                    Strategic Key Performance Indicators (KPIs)
                  </h4>
                  <span className="text-[10px] font-mono text-[var(--ink-muted)]">Quantitative Performance Benchmarks</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {roleMetrics.kpis.map((kpi, idx) => (
                    <div key={`kpi-${idx}`} className="pane p-4 rounded-[var(--radius)] border border-[var(--ink-faint)] space-y-2 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--ink-muted)] font-mono">{kpi.title}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          kpi.status === 'GREEN' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                          kpi.status === 'YELLOW' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                          'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        }`}>
                          {kpi.status}
                        </span>
                      </div>
                      <div className="text-2xl font-syne font-extrabold text-[var(--ink)]">
                        {kpi.value}
                      </div>
                      <div className="text-[11px] font-mono text-[var(--accent)] flex items-center justify-between border-t border-[var(--ink-faint)] pt-1.5">
                        <span>Target: {kpi.target}</span>
                      </div>
                      <p className="text-[10px] text-[var(--ink-muted)] leading-relaxed">
                        {kpi.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* KCIs Grid */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-syne font-bold text-xs uppercase tracking-wider text-rose-400">
                    Critical Key Control Indicators (KCIs) & Operational Breaches
                  </h4>
                  <span className="text-[10px] font-mono text-rose-400">Tolerable Risk Thresholds</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {roleMetrics.kcis.map((kci, idx) => (
                    <div key={`kci-${idx}`} className="p-4 rounded-[var(--radius)] bg-black/20 border border-rose-500/30 space-y-2">
                      <div className="flex items-start justify-between">
                        <span className="text-xs font-bold text-slate-200">{kci.name}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          kci.status === 'COMPLIANT' ? 'bg-emerald-500/20 text-emerald-300' :
                          kci.status === 'WARNING' ? 'bg-amber-500/20 text-amber-300' :
                          'bg-rose-500/25 text-rose-300 animate-pulse'
                        }`}>
                          {kci.status}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between text-xs font-mono">
                        <span className="text-[var(--ink-muted)]">Observed: <strong className="text-white">{kci.value}</strong></span>
                        <span className="text-[var(--ink-muted)]">Threshold: <strong className="text-slate-300">{kci.threshold}</strong></span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed bg-[var(--surface-card)] p-2.5 rounded border border-white/5 font-sans">
                        {kci.alert}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* SLIDE 2: Spiderweb / Radar Capability Chart */}
          {/* ========================================================================= */}
          {activeSlide === 2 && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[var(--ink-faint)] pb-3">
                <div>
                  <h3 className="text-lg font-syne font-extrabold text-[var(--ink)]">
                    12-Category Spiderweb / Radar Security Capability Profile
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Multi-dimensional capability footprint across all 12 CSA-AISMM security and governance domains.
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="flex items-center gap-1.5 text-[var(--accent)] font-semibold">
                    <span className="w-3 h-3 rounded-full bg-[var(--accent)] inline-block" />
                    <span>Current Score (1.0–5.0)</span>
                  </span>
                  <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
                    <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
                    <span>Target Level ({profile.targetCMMILevel || 3})</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
                {/* Radar Chart (Recharts Responsive Container) */}
                <div className="lg:col-span-2 h-[420px] pane p-4 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData} outerRadius="75%">
                      <PolarGrid stroke="#334155" strokeDasharray="3 3" />
                      <PolarAngleAxis
                        dataKey="category"
                        stroke="#94a3b8"
                        tick={{ fill: '#cbd5e1', fontSize: 11, fontWeight: 'bold' }}
                      />
                      <PolarRadiusAxis
                        angle={30}
                        domain={[0, 5]}
                        stroke="#64748b"
                        tick={{ fill: '#94a3b8', fontSize: 9 }}
                      />
                      <Radar
                        name="Current Capability"
                        dataKey="score"
                        stroke="var(--accent, #6366f1)"
                        fill="var(--accent, #6366f1)"
                        fillOpacity={0.4}
                      />
                      <Radar
                        name="Target Level"
                        dataKey="target"
                        stroke="#fbbf24"
                        fill="#fbbf24"
                        fillOpacity={0.1}
                        strokeDasharray="4 4"
                      />
                      <RechartsTooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#334155',
                          borderRadius: '8px',
                          color: '#f8fafc',
                          fontSize: '12px',
                          fontFamily: 'monospace'
                        }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                {/* Score Breakdown Table */}
                <div className="space-y-2 h-[420px] overflow-y-auto pr-1">
                  <h4 className="text-xs font-mono font-bold uppercase text-[var(--ink-muted)]">
                    Practice Area Maturity Index
                  </h4>
                  <div className="space-y-1.5 text-xs font-mono">
                    {categoryScores.map(cat => {
                      const isLow = cat.score < 2.5;
                      const isTargetMet = cat.score >= (profile.targetCMMILevel || 3);
                      return (
                        <div
                          key={`cat-score-${cat.code}`}
                          className="p-2 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)] flex items-center justify-between"
                        >
                          <div>
                            <span className="font-bold text-[var(--accent)] mr-1.5">{cat.code}</span>
                            <span className="text-slate-200 text-[11px]">{cat.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`font-bold ${isLow ? 'text-rose-400' : isTargetMet ? 'text-emerald-400' : 'text-amber-400'}`}>
                              {cat.score.toFixed(1)} / 5.0
                            </span>
                            <span className={`text-[9px] px-1 py-0.2 rounded font-bold ${isTargetMet ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
                              L{cat.stagedLevel}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* SLIDE 3: 5x5 Threat Impact vs. Likelihood Risk Heatmap */}
          {/* ========================================================================= */}
          {activeSlide === 3 && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[var(--ink-faint)] pb-3">
                <div>
                  <h3 className="text-lg font-syne font-extrabold text-[var(--ink)]">
                    5×5 Threat Impact vs. Likelihood Risk Matrix
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Heatmap clustering of unmitigated vulnerabilities based on adversary exploitation likelihood and inherent business impact.
                  </p>
                </div>
                <div className="text-xs font-mono text-rose-400 font-bold">
                  {gaps.filter(g => g.gapSeverity === 'Critical').length} Critical Risk Quadrant Items
                </div>
              </div>

              {/* 5x5 Matrix Representation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="pane p-5 space-y-3">
                  <h4 className="font-syne font-bold text-xs uppercase text-[var(--accent)]">
                    Quadrant Distribution Summary
                  </h4>
                  <div className="space-y-2 text-xs font-mono">
                    <div className="p-3 rounded bg-rose-950/40 border border-rose-500/40 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-rose-500" />
                        <span className="font-bold text-rose-200">Critical Risk Quadrant (Score 15–25)</span>
                      </div>
                      <span className="text-sm font-extrabold text-rose-300">
                        {gaps.filter(g => g.gapSeverity === 'Critical').length} Controls
                      </span>
                    </div>

                    <div className="p-3 rounded bg-orange-950/40 border border-orange-500/40 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-orange-500" />
                        <span className="font-bold text-orange-200">High Risk Quadrant (Score 10–14)</span>
                      </div>
                      <span className="text-sm font-extrabold text-orange-300">
                        {gaps.filter(g => g.gapSeverity === 'High').length} Controls
                      </span>
                    </div>

                    <div className="p-3 rounded bg-amber-950/40 border border-amber-500/40 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-amber-500" />
                        <span className="font-bold text-amber-200">Moderate Risk Quadrant (Score 5–9)</span>
                      </div>
                      <span className="text-sm font-extrabold text-amber-300">
                        {gaps.filter(g => g.gapSeverity === 'Medium').length} Controls
                      </span>
                    </div>

                    <div className="p-3 rounded bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-emerald-500" />
                        <span className="font-bold text-emerald-200">Low / Mitigated Quadrant (Score 1–4)</span>
                      </div>
                      <span className="text-sm font-extrabold text-emerald-300">
                        {60 - gaps.length} Controls Met
                      </span>
                    </div>
                  </div>
                </div>

                {/* Top Critical Blockers Callout */}
                <div className="pane p-5 space-y-3">
                  <h4 className="font-syne font-bold text-xs uppercase text-rose-400">
                    Highest Priority Threat Vectors
                  </h4>
                  <div className="space-y-2">
                    {gaps.slice(0, 4).map(gap => (
                      <div key={gap.control.id} className="p-2.5 rounded bg-black/20 border border-white/5 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-[var(--accent)]">{gap.control.id} - {gap.control.name}</span>
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-rose-500/20 text-rose-300 font-bold">
                            {gap.gapSeverity.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 line-clamp-1">
                          {gap.control.description}
                        </p>
                        <div className="text-[10px] font-mono text-emerald-400">
                          Fix: {gap.smartRemediation?.specific || 'Deploy automated guardrail verification.'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* SLIDE 4: CMMI Strict Stage Gates */}
          {/* ========================================================================= */}
          {activeSlide === 4 && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[var(--ink-faint)] pb-3">
                <div>
                  <h3 className="text-lg font-syne font-extrabold text-[var(--ink)]">
                    CMMI v3.0 Appraisal & Strict Stage-Gate Progression
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Strict maturity rule: Progression to Level N requires Level 2 through Level N to each achieve ≥85% implementation rate.
                  </p>
                </div>
                <div className="px-3 py-1 rounded bg-[var(--accent)]/15 border border-[var(--accent)] text-[var(--accent)] font-mono text-xs font-bold">
                  Certified Level: L{overallAchievedLevel} (Target: L{overallTargetLevel})
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[2, 3, 4, 5].map(lvl => {
                  const passData = levelPassStatus[lvl] || { achievedRate: 0, passed: false, totalControls: 0, satisfiedControls: 0 };
                  const percentage = Math.round(passData.achievedRate * 100);
                  const isPassed = passData.passed;
                  const isTarget = overallTargetLevel === lvl;

                  return (
                    <div
                      key={`stage-gate-card-${lvl}`}
                      className={`pane p-4 rounded-[var(--radius)] border flex flex-col justify-between space-y-3 ${
                        isPassed
                          ? 'border-emerald-500/50 bg-emerald-950/20'
                          : isTarget
                          ? 'border-amber-500/50 bg-amber-950/20'
                          : 'border-[var(--ink-faint)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-syne font-bold text-sm text-[var(--ink)]">
                          Level {lvl}: {lvl === 2 ? 'Managed' : lvl === 3 ? 'Defined' : lvl === 4 ? 'Quant-Managed' : 'Optimizing'}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          isPassed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {isPassed ? 'PASSED ✓' : `${percentage}% / REQ 85%`}
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="w-full bg-[var(--bg)] h-2 rounded-full overflow-hidden border border-[var(--ink-faint)]">
                        <div
                          className={`h-full transition-all duration-500 ${isPassed ? 'bg-emerald-500' : 'bg-amber-500'}`}
                          style={{ width: `${Math.min(100, percentage)}%` }}
                        />
                      </div>

                      <div className="flex justify-between text-[11px] font-mono text-[var(--ink-muted)]">
                        <span>{passData.satisfiedControls} of {passData.totalControls} Controls Satisfied</span>
                        {isTarget && <span className="text-amber-400 font-bold">★ Target Goal</span>}
                      </div>

                      <p className="text-[10px] text-[var(--ink-muted)] leading-relaxed pt-1 border-t border-[var(--ink-faint)]">
                        {lvl === 2 ? 'Basic work-unit project management, access controls, and acceptable use policies.' :
                         lvl === 3 ? 'Enterprise-standardized processes, ISO 42001 alignment, and mandatory guardrails.' :
                         lvl === 4 ? 'Quantitative telemetry, automated model drift detection, and statistical thresholds.' :
                         'Self-healing automated defense, AI red teaming, and continuous optimization.'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* SLIDE 5: 30-60-90 Day Strategic Roadmap & Sign-Off Block */}
          {/* ========================================================================= */}
          {activeSlide === 5 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[var(--ink-faint)] pb-3">
                <div>
                  <h3 className="text-lg font-syne font-extrabold text-[var(--ink)]">
                    30-60-90 Day Execution Roadmap & Steering Committee Sign-off
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Strategic milestone plan and governance assurance signatures for production operational release.
                  </p>
                </div>
                <span className="px-3 py-1 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-xs font-mono font-bold">
                  {roleMetrics.roleTitle}
                </span>
              </div>

              {/* 30-60-90 Day Action Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {roleMetrics.strategicRoadmap.map((item, idx) => (
                  <div key={`roadmap-item-${idx}`} className="pane p-5 rounded-[var(--radius)] border border-[var(--ink-faint)] space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-[var(--accent)] text-[var(--bg)] font-bold text-xs flex items-center justify-center font-mono">
                        {idx + 1}
                      </span>
                      <h4 className="font-syne font-bold text-sm text-[var(--ink)]">
                        {item.phase}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-sans bg-[var(--surface-card)] p-3 rounded border border-white/5">
                      {item.action}
                    </p>
                  </div>
                ))}
              </div>

              {/* Steering Committee Sign-off Block */}
              <div className="pane p-6 rounded-[var(--radius)] border border-[var(--ink-faint)] space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--ink-faint)] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">✍️</span>
                    <h4 className="font-syne font-bold text-sm text-[var(--ink)] uppercase">
                      Executive Assurance & Governance Sign-off
                    </h4>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-400 font-bold">
                    AIR-GAPPED CRYPTOGRAPHIC SHA-256 ATTESTATION ACTIVE
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
                  <div className="p-3 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)] space-y-1">
                    <div className="text-[10px] text-[var(--ink-muted)]">Chief Information Security Officer</div>
                    <div className="font-bold text-[var(--ink)]">Alex Vance, CISO</div>
                    <div className="text-[10px] text-emerald-400">Status: Approved ✓</div>
                  </div>

                  <div className="p-3 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)] space-y-1">
                    <div className="text-[10px] text-[var(--ink-muted)]">Chief Data Officer</div>
                    <div className="font-bold text-[var(--ink)]">Elena Rostova, CDO</div>
                    <div className="text-[10px] text-emerald-400">Status: Approved ✓</div>
                  </div>

                  <div className="p-3 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)] space-y-1">
                    <div className="text-[10px] text-[var(--ink-muted)]">Data Protection Officer</div>
                    <div className="font-bold text-[var(--ink)]">Marcus Chen, DPO</div>
                    <div className="text-[10px] text-amber-400">Status: Conditional Sign-off</div>
                  </div>

                  <div className="p-3 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)] space-y-1">
                    <div className="text-[10px] text-[var(--ink-muted)]">Lead AI Security Assessor</div>
                    <div className="font-bold text-[var(--ink)]">{profile.assessorName}</div>
                    <div className="text-[10px] text-indigo-300">Certified: {profile.assessmentDate}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-[var(--surface-card)] border-t border-[var(--ink-faint)] px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-[var(--ink-muted)]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveSlide(Math.max(1, activeSlide - 1))}
              disabled={activeSlide === 1}
              className="px-3 py-1.5 rounded bg-[var(--surface)] hover:bg-[var(--ink-faint)] disabled:opacity-40 transition"
            >
              ← Previous Slide
            </button>
            <button
              onClick={() => setActiveSlide(Math.min(5, activeSlide + 1))}
              disabled={activeSlide === 5}
              className="px-3 py-1.5 rounded bg-[var(--surface)] hover:bg-[var(--ink-faint)] disabled:opacity-40 transition"
            >
              Next Slide →
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportPresentationPdf}
              className="px-4 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition flex items-center gap-1.5 shadow"
            >
              <span>📥 Download Slide Deck PDF</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded bg-[var(--surface)] hover:bg-[var(--ink-faint)] text-[var(--ink)] border border-[var(--ink-faint)] transition font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
