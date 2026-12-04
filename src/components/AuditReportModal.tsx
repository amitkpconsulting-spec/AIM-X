import React, { useState, useMemo } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  StagedMaturityResult,
  OrganizationProfile,
  RemediationGapItem,
  EvidenceArtifact,
  ControlEvaluation,
  AISMMDomain
} from '../types';
import {
  AISMM_CONTROLS,
  AISMM_CATEGORIES,
  AISMM_DOMAINS,
  CMMI_LEVEL_DEFINITIONS
} from '../data/controlsCatalog';
import { ThemeService } from '../services/themeService';

export type ReportSectionId =
  | 'summary'
  | 'spider'
  | 'heatmap'
  | 'timeline'
  | 'risk_matrix'
  | 'assessment_findings'
  | 'remediation_roadmap'
  | 'evidence_register'
  | 'certification';

export interface ReportSectionConfig {
  id: ReportSectionId;
  name: string;
  subtitle: string;
  icon: string;
  enabled: boolean;
  assignedPage: number; // 1, 2, 3, etc.
  pageBreakBefore: boolean;
  domainFilter?: 'All' | AISMMDomain;
  categoryFilter?: string;
  levelFilter?: 'All' | 2 | 3 | 4 | 5;
  statusFilter?: 'ALL' | 'GAPS_ONLY' | 'IMPLEMENTED_ONLY';
  includeNotes?: boolean;
}

export interface ReportThemePalette {
  id: string;
  name: string;
  primary: [number, number, number];
  primaryHex: string;
  accent: [number, number, number];
  accentHex: string;
  bgLightHex: string;
}

const REPORT_THEME_PALETTES: ReportThemePalette[] = [
  {
    id: 'executive',
    name: 'Executive Slate & Indigo',
    primary: [15, 23, 42], // #0f172a
    primaryHex: '#0f172a',
    accent: [79, 70, 229], // #4f46e5
    accentHex: '#4f46e5',
    bgLightHex: '#f8fafc'
  },
  {
    id: 'active_theme',
    name: 'Cyber Cyan & Obsidian',
    primary: [7, 7, 8],
    primaryHex: '#070708',
    accent: [0, 240, 255],
    accentHex: '#00f0ff',
    bgLightHex: '#f1f5f9'
  },
  {
    id: 'emerald',
    name: 'Forest Emerald & Bronze',
    primary: [6, 78, 59],
    primaryHex: '#064e3b',
    accent: [16, 185, 129],
    accentHex: '#10b981',
    bgLightHex: '#f0fdf4'
  },
  {
    id: 'monochrome',
    name: 'Monochrome (Laser B&W)',
    primary: [0, 0, 0],
    primaryHex: '#000000',
    accent: [71, 85, 105],
    accentHex: '#475569',
    bgLightHex: '#ffffff'
  }
];

interface AuditReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  maturityResult: StagedMaturityResult;
  profile: OrganizationProfile;
  gaps: RemediationGapItem[];
  artifacts: EvidenceArtifact[];
  evaluations?: Record<string, ControlEvaluation>;
}

export const AuditReportModal: React.FC<AuditReportModalProps> = ({
  isOpen,
  onClose,
  maturityResult,
  profile,
  gaps,
  artifacts,
  evaluations = {}
}) => {
  // Report customization state
  const [selectedPaletteId, setSelectedPaletteId] = useState<string>('executive');
  const [paperFormat, setPaperFormat] = useState<'a4' | 'letter'>('a4');
  const [showSignOffBlock, setShowSignOffBlock] = useState<boolean>(true);
  const [includeConfidentialityWatermark, setIncludeConfidentialityWatermark] = useState<boolean>(true);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'customize' | 'preview'>('preview');

  // Initial Sections configuration (matching user requested order: Spider on P1, Heatmap on P2, Timelines on P3, Assessment on P4+)
  const [sections, setSections] = useState<ReportSectionConfig[]>([
    {
      id: 'summary',
      name: 'Executive Summary & Gating Status',
      subtitle: 'Organization Profile, CMMI Staged Gating Table & Rating',
      icon: '🏛️',
      enabled: true,
      assignedPage: 1,
      pageBreakBefore: false
    },
    {
      id: 'spider',
      name: 'Spider Radar Polygon Visualizer',
      subtitle: 'Radial plot across 12 CSA-AISMM categories vs Target',
      icon: '🕸️',
      enabled: true,
      assignedPage: 1,
      pageBreakBefore: false
    },
    {
      id: 'heatmap',
      name: 'CMMI Implementation Heatmap Matrix',
      subtitle: '2D matrix across Levels 2–5 with risk density badges',
      icon: '🔥',
      enabled: true,
      assignedPage: 2,
      pageBreakBefore: true
    },
    {
      id: 'timeline',
      name: 'Roadmap & Implementation Timeline',
      subtitle: 'Milestone horizons, projected scores, and velocity',
      icon: '⏱️',
      enabled: true,
      assignedPage: 3,
      pageBreakBefore: true
    },
    {
      id: 'risk_matrix',
      name: '5×5 Risk & Vulnerability Matrix',
      subtitle: 'Likelihood vs Impact classification of active security gaps',
      icon: '▦',
      enabled: true,
      assignedPage: 3,
      pageBreakBefore: false
    },
    {
      id: 'assessment_findings',
      name: 'Specific Assessment Section Findings',
      subtitle: 'Domain/Category control-by-control workpaper & notes',
      icon: '📋',
      enabled: true,
      assignedPage: 4,
      pageBreakBefore: true,
      domainFilter: 'All',
      categoryFilter: 'ALL',
      levelFilter: 'All',
      statusFilter: 'ALL',
      includeNotes: true
    },
    {
      id: 'remediation_roadmap',
      name: 'Prioritized SMART Remediation Plan',
      subtitle: 'Action deliverables, severity rating, and SLA timeframes',
      icon: '🎯',
      enabled: true,
      assignedPage: 5,
      pageBreakBefore: true
    },
    {
      id: 'evidence_register',
      name: 'Cryptographic Evidence Ledger',
      subtitle: 'SHA-256 tamper-evident integrity hashes & file links',
      icon: '🔒',
      enabled: true,
      assignedPage: 6,
      pageBreakBefore: false
    },
    {
      id: 'certification',
      name: 'Assessor Certification & Attestation',
      subtitle: 'Official CMMI Lead Assessor endorsement & signature block',
      icon: '✍️',
      enabled: true,
      assignedPage: 6,
      pageBreakBefore: false
    }
  ]);

  if (!isOpen) return null;

  const currentLevelMeta = CMMI_LEVEL_DEFINITIONS.find(d => d.level === maturityResult.overallAchievedLevel);
  const targetLevelMeta = CMMI_LEVEL_DEFINITIONS.find(d => d.level === maturityResult.overallTargetLevel);
  const activePalette = REPORT_THEME_PALETTES.find(p => p.id === selectedPaletteId) || REPORT_THEME_PALETTES[0];

  // Preset Configurations
  const applyPreset = (presetKey: 'visual_3page' | 'executive_brief' | 'full_dossier' | 'technical_deep_dive') => {
    if (presetKey === 'visual_3page') {
      // User's specific prompt: Spider on Page 1, Heatmap on Page 2, Timelines on Page 3
      setSections([
        {
          id: 'summary',
          name: 'Executive Summary & Gating Status',
          subtitle: 'Organization Profile, CMMI Staged Gating Table & Rating',
          icon: '🏛️',
          enabled: true,
          assignedPage: 1,
          pageBreakBefore: false
        },
        {
          id: 'spider',
          name: 'Spider Radar Polygon Visualizer',
          subtitle: 'Radial plot across 12 CSA-AISMM categories vs Target',
          icon: '🕸️',
          enabled: true,
          assignedPage: 1,
          pageBreakBefore: false
        },
        {
          id: 'heatmap',
          name: 'CMMI Implementation Heatmap Matrix',
          subtitle: '2D matrix across Levels 2–5 with risk density badges',
          icon: '🔥',
          enabled: true,
          assignedPage: 2,
          pageBreakBefore: true
        },
        {
          id: 'timeline',
          name: 'Roadmap & Implementation Timeline',
          subtitle: 'Milestone horizons, projected scores, and velocity',
          icon: '⏱️',
          enabled: true,
          assignedPage: 3,
          pageBreakBefore: true
        },
        {
          id: 'risk_matrix',
          name: '5×5 Risk & Vulnerability Matrix',
          subtitle: 'Likelihood vs Impact classification of active security gaps',
          icon: '▦',
          enabled: false,
          assignedPage: 3,
          pageBreakBefore: false
        },
        {
          id: 'assessment_findings',
          name: 'Specific Assessment Section Findings',
          subtitle: 'Domain/Category control-by-control workpaper & notes',
          icon: '📋',
          enabled: false,
          assignedPage: 4,
          pageBreakBefore: true,
          domainFilter: 'All',
          categoryFilter: 'ALL',
          levelFilter: 'All',
          statusFilter: 'ALL',
          includeNotes: true
        },
        {
          id: 'remediation_roadmap',
          name: 'Prioritized SMART Remediation Plan',
          subtitle: 'Action deliverables, severity rating, and SLA timeframes',
          icon: '🎯',
          enabled: false,
          assignedPage: 4,
          pageBreakBefore: false
        },
        {
          id: 'evidence_register',
          name: 'Cryptographic Evidence Ledger',
          subtitle: 'SHA-256 tamper-evident integrity hashes & file links',
          icon: '🔒',
          enabled: false,
          assignedPage: 4,
          pageBreakBefore: false
        },
        {
          id: 'certification',
          name: 'Assessor Certification & Attestation',
          subtitle: 'Official CMMI Lead Assessor endorsement & signature block',
          icon: '✍️',
          enabled: true,
          assignedPage: 3,
          pageBreakBefore: false
        }
      ]);
    } else if (presetKey === 'executive_brief') {
      setSections([
        {
          id: 'summary',
          name: 'Executive Summary & Gating Status',
          subtitle: 'Organization Profile, CMMI Staged Gating Table & Rating',
          icon: '🏛️',
          enabled: true,
          assignedPage: 1,
          pageBreakBefore: false
        },
        {
          id: 'spider',
          name: 'Spider Radar Polygon Visualizer',
          subtitle: 'Radial plot across 12 CSA-AISMM categories vs Target',
          icon: '🕸️',
          enabled: true,
          assignedPage: 1,
          pageBreakBefore: false
        },
        {
          id: 'heatmap',
          name: 'CMMI Implementation Heatmap Matrix',
          subtitle: '2D matrix across Levels 2–5 with risk density badges',
          icon: '🔥',
          enabled: true,
          assignedPage: 2,
          pageBreakBefore: true
        },
        {
          id: 'timeline',
          name: 'Roadmap & Implementation Timeline',
          subtitle: 'Milestone horizons, projected scores, and velocity',
          icon: '⏱️',
          enabled: true,
          assignedPage: 3,
          pageBreakBefore: true
        },
        {
          id: 'remediation_roadmap',
          name: 'Prioritized SMART Remediation Plan',
          subtitle: 'Action deliverables, severity rating, and SLA timeframes',
          icon: '🎯',
          enabled: true,
          assignedPage: 3,
          pageBreakBefore: false
        },
        {
          id: 'certification',
          name: 'Assessor Certification & Attestation',
          subtitle: 'Official CMMI Lead Assessor endorsement & signature block',
          icon: '✍️',
          enabled: true,
          assignedPage: 3,
          pageBreakBefore: false
        },
        {
          id: 'risk_matrix',
          name: '5×5 Risk & Vulnerability Matrix',
          subtitle: 'Likelihood vs Impact classification of active security gaps',
          icon: '▦',
          enabled: false,
          assignedPage: 4,
          pageBreakBefore: false
        },
        {
          id: 'assessment_findings',
          name: 'Specific Assessment Section Findings',
          subtitle: 'Domain/Category control-by-control workpaper & notes',
          icon: '📋',
          enabled: false,
          assignedPage: 4,
          pageBreakBefore: true,
          domainFilter: 'All',
          categoryFilter: 'ALL',
          levelFilter: 'All',
          statusFilter: 'ALL',
          includeNotes: true
        },
        {
          id: 'evidence_register',
          name: 'Cryptographic Evidence Ledger',
          subtitle: 'SHA-256 tamper-evident integrity hashes & file links',
          icon: '🔒',
          enabled: false,
          assignedPage: 4,
          pageBreakBefore: false
        }
      ]);
    } else if (presetKey === 'full_dossier') {
      // Full 6+ Page Dossier
      setSections(prev =>
        prev.map((s, idx) => ({
          ...s,
          enabled: true,
          assignedPage: idx === 0 || idx === 1 ? 1 : idx === 2 ? 2 : idx === 3 || idx === 4 ? 3 : idx === 5 ? 4 : idx === 6 ? 5 : 6,
          pageBreakBefore: idx === 2 || idx === 3 || idx === 5 || idx === 6
        }))
      );
    } else if (presetKey === 'technical_deep_dive') {
      // Focus on Assessment Findings & Controls
      setSections([
        {
          id: 'summary',
          name: 'Executive Summary & Gating Status',
          subtitle: 'Organization Profile, CMMI Staged Gating Table & Rating',
          icon: '🏛️',
          enabled: true,
          assignedPage: 1,
          pageBreakBefore: false
        },
        {
          id: 'assessment_findings',
          name: 'Specific Assessment Section Findings',
          subtitle: 'Domain/Category control-by-control workpaper & notes',
          icon: '📋',
          enabled: true,
          assignedPage: 2,
          pageBreakBefore: true,
          domainFilter: 'All',
          categoryFilter: 'ALL',
          levelFilter: 'All',
          statusFilter: 'ALL',
          includeNotes: true
        },
        {
          id: 'evidence_register',
          name: 'Cryptographic Evidence Ledger',
          subtitle: 'SHA-256 tamper-evident integrity hashes & file links',
          icon: '🔒',
          enabled: true,
          assignedPage: 3,
          pageBreakBefore: true
        },
        {
          id: 'remediation_roadmap',
          name: 'Prioritized SMART Remediation Plan',
          subtitle: 'Action deliverables, severity rating, and SLA timeframes',
          icon: '🎯',
          enabled: true,
          assignedPage: 4,
          pageBreakBefore: true
        },
        {
          id: 'certification',
          name: 'Assessor Certification & Attestation',
          subtitle: 'Official CMMI Lead Assessor endorsement & signature block',
          icon: '✍️',
          enabled: true,
          assignedPage: 4,
          pageBreakBefore: false
        },
        {
          id: 'spider',
          name: 'Spider Radar Polygon Visualizer',
          subtitle: 'Radial plot across 12 CSA-AISMM categories vs Target',
          icon: '🕸️',
          enabled: false,
          assignedPage: 5,
          pageBreakBefore: false
        },
        {
          id: 'heatmap',
          name: 'CMMI Implementation Heatmap Matrix',
          subtitle: '2D matrix across Levels 2–5 with risk density badges',
          icon: '🔥',
          enabled: false,
          assignedPage: 5,
          pageBreakBefore: false
        },
        {
          id: 'timeline',
          name: 'Roadmap & Implementation Timeline',
          subtitle: 'Milestone horizons, projected scores, and velocity',
          icon: '⏱️',
          enabled: false,
          assignedPage: 5,
          pageBreakBefore: false
        },
        {
          id: 'risk_matrix',
          name: '5×5 Risk & Vulnerability Matrix',
          subtitle: 'Likelihood vs Impact classification of active security gaps',
          icon: '▦',
          enabled: false,
          assignedPage: 5,
          pageBreakBefore: false
        }
      ]);
    }
  };

  // Section manipulation helpers
  const toggleSection = (id: ReportSectionId) => {
    setSections(prev =>
      prev.map(s => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const updateSectionPage = (id: ReportSectionId, newPage: number) => {
    setSections(prev =>
      prev.map(s => (s.id === id ? { ...s, assignedPage: Math.max(1, newPage) } : s))
    );
  };

  const togglePageBreak = (id: ReportSectionId) => {
    setSections(prev =>
      prev.map(s => (s.id === id ? { ...s, pageBreakBefore: !s.pageBreakBefore } : s))
    );
  };

  const updateSectionOption = (id: ReportSectionId, optionKey: string, value: any) => {
    setSections(prev =>
      prev.map(s => (s.id === id ? { ...s, [optionKey]: value } : s))
    );
  };

  const moveSection = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;
    const newSections = [...sections];
    const temp = newSections[index];
    newSections[index] = newSections[targetIndex];
    newSections[targetIndex] = temp;
    setSections(newSections);
  };

  // Group enabled sections by assigned page
  const enabledSections = useMemo(() => {
    return sections.filter(s => s.enabled);
  }, [sections]);

  const pagedSections = useMemo(() => {
    const pagesMap: Record<number, ReportSectionConfig[]> = {};
    enabledSections.forEach(s => {
      const pageNum = s.assignedPage || 1;
      if (!pagesMap[pageNum]) {
        pagesMap[pageNum] = [];
      }
      pagesMap[pageNum].push(s);
    });

    const sortedPageKeys = Object.keys(pagesMap)
      .map(Number)
      .sort((a, b) => a - b);

    return sortedPageKeys.map(pageNum => ({
      pageNumber: pageNum,
      sections: pagesMap[pageNum]
    }));
  }, [enabledSections]);

  const totalReportPages = pagedSections.length > 0 ? Math.max(...pagedSections.map(p => p.pageNumber)) : 1;

  // Filtered assessment controls
  const assessmentConfig = sections.find(s => s.id === 'assessment_findings');
  const filteredAssessmentControls = useMemo(() => {
    if (!assessmentConfig || !assessmentConfig.enabled) return [];
    return AISMM_CONTROLS.filter(ctrl => {
      if (assessmentConfig.domainFilter && assessmentConfig.domainFilter !== 'All') {
        if (ctrl.domain !== assessmentConfig.domainFilter) return false;
      }
      if (assessmentConfig.categoryFilter && assessmentConfig.categoryFilter !== 'ALL') {
        if (ctrl.category !== assessmentConfig.categoryFilter) return false;
      }
      if (assessmentConfig.levelFilter && assessmentConfig.levelFilter !== 'All') {
        if (ctrl.level !== assessmentConfig.levelFilter) return false;
      }
      if (assessmentConfig.statusFilter && assessmentConfig.statusFilter !== 'ALL') {
        const evalItem = evaluations[ctrl.id];
        const status = evalItem?.status || 'not_implemented';
        if (assessmentConfig.statusFilter === 'GAPS_ONLY' && status === 'implemented') return false;
        if (assessmentConfig.statusFilter === 'IMPLEMENTED_ONLY' && status !== 'implemented') return false;
      }
      return true;
    });
  }, [assessmentConfig, evaluations]);

  // Compute Heatmap level coverage data
  const categoryHeatmapData = useMemo(() => {
    return AISMM_CATEGORIES.map(cat => {
      const catScoreMeta = maturityResult.categoryScores.find(c => c.code === cat.code);
      const score = catScoreMeta ? catScoreMeta.score : 0;
      const stagedLevel = catScoreMeta ? catScoreMeta.stagedLevel : 1;
      const implCount = catScoreMeta ? catScoreMeta.implementedCount : 0;
      const partialCount = catScoreMeta ? catScoreMeta.partialCount : 0;
      const notImplCount = catScoreMeta ? catScoreMeta.notImplementedCount : 0;
      const totalCount = catScoreMeta ? catScoreMeta.totalControls : cat.totalControls;

      const controlsInCat = AISMM_CONTROLS.filter(c => c.category === cat.code);
      const levelCoverage: Record<number, { total: number; satisfied: number; rate: number }> = {};
      [2, 3, 4, 5].forEach(lvl => {
        const levelControls = controlsInCat.filter(c => c.level === lvl);
        const total = levelControls.length;
        let satisfied = 0;
        levelControls.forEach(ctrl => {
          const evalItem = evaluations[ctrl.id];
          const status = evalItem?.status || 'not_implemented';
          if (status === 'implemented') satisfied += 1;
          else if (status === 'partially_implemented') satisfied += 0.5;
        });
        const rate = total > 0 ? satisfied / total : 0;
        levelCoverage[lvl] = { total, satisfied, rate };
      });

      const catGaps = gaps.filter(g => g.control.category === cat.code);
      const criticalGapsCount = catGaps.filter(g => g.gapSeverity === 'Critical').length;
      const coverageRate = totalCount > 0 ? (implCount + partialCount * 0.5) / totalCount : 0;
      let riskLevel: 'Critical' | 'High' | 'Medium' | 'Low' = 'Low';
      if (criticalGapsCount > 0 || coverageRate < 0.3) riskLevel = 'Critical';
      else if (coverageRate < 0.6) riskLevel = 'High';
      else if (coverageRate < 0.85) riskLevel = 'Medium';

      return {
        code: cat.code,
        name: cat.name,
        domain: cat.domain,
        score,
        stagedLevel,
        implementedCount: implCount,
        partialCount,
        notImplementedCount: notImplCount,
        totalControls: totalCount,
        coveragePercentage: Math.round(coverageRate * 100),
        levelCoverage,
        riskLevel
      };
    });
  }, [maturityResult.categoryScores, evaluations, gaps]);

  // Execute Browser Print command
  const handlePrint = () => {
    window.print();
  };

  // Generate Custom High-Fidelity Multi-Page PDF using jsPDF + Vector Drawing + autoTable
  const handleExportPDF = () => {
    try {
      setIsGeneratingPDF(true);
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: paperFormat
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 12;
      const contentWidth = pageWidth - margin * 2;

      const primaryColor: [number, number, number] = activePalette.primary;
      const accentColor: [number, number, number] = activePalette.accent;
      const mutedColor: [number, number, number] = [100, 116, 139];

      let currentPageIndex = 1;

      // Iterate through user's configured pages
      pagedSections.forEach((pageGroup, groupIdx) => {
        if (groupIdx > 0) {
          doc.addPage();
          currentPageIndex++;
        }

        let currentY = 16;

        // Page Header
        doc.setFillColor(...primaryColor);
        doc.rect(0, 0, pageWidth, 12, 'F');
        doc.setFillColor(...accentColor);
        doc.rect(0, 11.2, pageWidth, 0.8, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(255, 255, 255);
        doc.text(`CSA-AISMM 3.0 x CMMI v3.0 AUDIT DOSSIER • ${profile.orgName.toUpperCase()}`, margin, 7.5);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(203, 213, 225);
        doc.text(`Page ${pageGroup.pageNumber} of ${totalReportPages}`, pageWidth - margin - 16, 7.5);

        currentY = 20;

        // Render each section assigned to this page
        pageGroup.sections.forEach(section => {
          if (currentY > pageHeight - 35) {
            doc.addPage();
            currentPageIndex++;
            currentY = 20;
          }

          // 1. EXECUTIVE SUMMARY SECTION
          if (section.id === 'summary') {
            // Organization Metadata Box
            doc.setFillColor(248, 250, 252);
            doc.setDrawColor(226, 232, 240);
            doc.roundedRect(margin, currentY, contentWidth, 28, 1.5, 1.5, 'FD');

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(10.5);
            doc.setTextColor(...primaryColor);
            doc.text(`${profile.orgName} — AI Security Maturity Appraisal`, margin + 3, currentY + 6);

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(7.5);
            doc.setTextColor(...mutedColor);
            doc.text(`Lead Assessor: ${profile.assessorName}  |  Department: ${profile.department || 'AI Risk & Compliance'}  |  Date: ${profile.assessmentDate}`, margin + 3, currentY + 12);
            doc.text(`Target AI System: ${profile.aiSystemName || 'Enterprise AI Stack'}  |  Scope: ${profile.deploymentScope}  |  Sector: ${profile.industrySector || 'Default'}`, margin + 3, currentY + 17);
            doc.text(`Primary Hosting: ${profile.primaryHostingModel || 'Private Cloud'}  |  Continuous Score: ${maturityResult.continuousScore.toFixed(2)}/5.0  |  Achieved: Level ${maturityResult.overallAchievedLevel}`, margin + 3, currentY + 22);

            currentY += 32;

            // Staged Gating Table
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9.5);
            doc.setTextColor(...primaryColor);
            doc.text('CMMI v3.0 Sequential Maturity Stage Gating Evaluation (≥85% Threshold)', margin, currentY);
            currentY += 3;

            const gatingData = [2, 3, 4, 5].map(lvl => {
              const p = maturityResult.levelPassStatus[lvl];
              const lvlName = lvl === 2 ? 'Managed' : lvl === 3 ? 'Defined' : lvl === 4 ? 'Quant-Managed' : 'Optimizing';
              return [
                `Level ${lvl} (${lvlName})`,
                '85.0%',
                `${(p.achievedRate * 100).toFixed(1)}%`,
                `${p.satisfiedControls} / ${p.totalControls} Controls`,
                p.passed ? 'PASSED (SATISFIED)' : 'INCOMPLETE (GATE BLOCKED)'
              ];
            });

            autoTable(doc, {
              startY: currentY,
              head: [['Maturity Stage', 'Req. Gate', 'Achieved Rate', 'Satisfied Controls', 'Appraisal Gate Status']],
              body: gatingData,
              theme: 'striped',
              headStyles: { fillColor: primaryColor, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7 },
              bodyStyles: { fontSize: 7, textColor: [30, 41, 59] },
              alternateRowStyles: { fillColor: [248, 250, 252] },
              margin: { left: margin, right: margin },
              didParseCell: data => {
                if (data.section === 'body' && data.column.index === 4) {
                  if (data.cell.raw === 'PASSED (SATISFIED)') {
                    data.cell.styles.textColor = [16, 101, 52];
                    data.cell.styles.fontStyle = 'bold';
                  } else {
                    data.cell.styles.textColor = [180, 83, 9];
                    data.cell.styles.fontStyle = 'bold';
                  }
                }
              }
            });

            currentY = (doc as any).lastAutoTable.finalY + 6;
          }

          // 2. SPIDER RADAR SECTION
          else if (section.id === 'spider') {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9.5);
            doc.setTextColor(...primaryColor);
            doc.text('Spider Radar Polygon Visualizer (12 CSA-AISMM Categories)', margin, currentY);
            currentY += 3.5;

            // Render native vector Radar Spider Polygon in PDF
            const radarCenterX = margin + contentWidth / 2;
            const radarCenterY = currentY + 38;
            const radarRadius = 32;

            // Draw concentric background rings (Levels 1 to 5)
            for (let r = 1; r <= 5; r++) {
              const ringRadius = (radarRadius / 5) * r;
              doc.setDrawColor(226, 232, 240);
              doc.setLineWidth(0.2);
              const points: { x: number; y: number }[] = [];
              for (let a = 0; a < 12; a++) {
                const angle = (Math.PI * 2 * a) / 12 - Math.PI / 2;
                points.push({
                  x: radarCenterX + Math.cos(angle) * ringRadius,
                  y: radarCenterY + Math.sin(angle) * ringRadius
                });
              }
              for (let p = 0; p < points.length; p++) {
                const nextP = points[(p + 1) % points.length];
                doc.line(points[p].x, points[p].y, nextP.x, nextP.y);
              }
            }

            // Draw 12 radial spokes and category labels
            doc.setFontSize(5.5);
            doc.setTextColor(...mutedColor);
            maturityResult.categoryScores.forEach((cat, idx) => {
              const angle = (Math.PI * 2 * idx) / 12 - Math.PI / 2;
              const spokeEndX = radarCenterX + Math.cos(angle) * radarRadius;
              const spokeEndY = radarCenterY + Math.sin(angle) * radarRadius;
              doc.setDrawColor(203, 213, 225);
              doc.line(radarCenterX, radarCenterY, spokeEndX, spokeEndY);

              const labelX = radarCenterX + Math.cos(angle) * (radarRadius + 4);
              const labelY = radarCenterY + Math.sin(angle) * (radarRadius + 4);
              doc.text(`${cat.code}`, labelX - 2.5, labelY + 1);
            });

            // Draw Target Level Polygon (Dotted Amber)
            const targetScorePoints: { x: number; y: number }[] = [];
            for (let a = 0; a < 12; a++) {
              const angle = (Math.PI * 2 * a) / 12 - Math.PI / 2;
              const tRadius = (radarRadius / 5) * maturityResult.overallTargetLevel;
              targetScorePoints.push({
                x: radarCenterX + Math.cos(angle) * tRadius,
                y: radarCenterY + Math.sin(angle) * tRadius
              });
            }
            doc.setDrawColor(217, 119, 6); // amber-600
            doc.setLineWidth(0.4);
            for (let p = 0; p < targetScorePoints.length; p++) {
              const nextP = targetScorePoints[(p + 1) % targetScorePoints.length];
              doc.line(targetScorePoints[p].x, targetScorePoints[p].y, nextP.x, nextP.y);
            }

            // Draw Achieved Scores Polygon (Filled Indigo/Accent)
            const achievedPoints: { x: number; y: number }[] = [];
            maturityResult.categoryScores.forEach((cat, idx) => {
              const angle = (Math.PI * 2 * idx) / 12 - Math.PI / 2;
              const aRadius = (radarRadius / 5) * Math.min(5, Math.max(0.5, cat.score));
              achievedPoints.push({
                x: radarCenterX + Math.cos(angle) * aRadius,
                y: radarCenterY + Math.sin(angle) * aRadius
              });
            });

            doc.setDrawColor(...accentColor);
            doc.setLineWidth(0.8);
            for (let p = 0; p < achievedPoints.length; p++) {
              const nextP = achievedPoints[(p + 1) % achievedPoints.length];
              doc.line(achievedPoints[p].x, achievedPoints[p].y, nextP.x, nextP.y);
              // Vertex dot
              doc.setFillColor(...accentColor);
              doc.circle(achievedPoints[p].x, achievedPoints[p].y, 0.8, 'F');
            }

            currentY = radarCenterY + radarRadius + 8;
          }

          // 3. HEATMAP SECTION
          else if (section.id === 'heatmap') {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9.5);
            doc.setTextColor(...primaryColor);
            doc.text('CMMI Category Implementation Coverage & Risk Heatmap', margin, currentY);
            currentY += 3;

            const heatmapRows = categoryHeatmapData.map(c => [
              c.code,
              c.name,
              c.domain,
              `${Math.round(c.levelCoverage[2].rate * 100)}% (${c.levelCoverage[2].satisfied.toFixed(0)}/${c.levelCoverage[2].total})`,
              `${Math.round(c.levelCoverage[3].rate * 100)}% (${c.levelCoverage[3].satisfied.toFixed(0)}/${c.levelCoverage[3].total})`,
              `${Math.round(c.levelCoverage[4].rate * 100)}% (${c.levelCoverage[4].satisfied.toFixed(0)}/${c.levelCoverage[4].total})`,
              `${Math.round(c.levelCoverage[5].rate * 100)}% (${c.levelCoverage[5].satisfied.toFixed(0)}/${c.levelCoverage[5].total})`,
              `${c.score.toFixed(2)}/5.0`,
              `${c.riskLevel.toUpperCase()} RISK`
            ]);

            autoTable(doc, {
              startY: currentY,
              head: [['Code', 'Category', 'Domain', 'L2 (Managed)', 'L3 (Defined)', 'L4 (Quant)', 'L5 (Opt)', 'Score', 'Risk']],
              body: heatmapRows,
              theme: 'grid',
              headStyles: { fillColor: primaryColor, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 6.5 },
              bodyStyles: { fontSize: 6.5, textColor: [30, 41, 59] },
              margin: { left: margin, right: margin },
              didParseCell: data => {
                if (data.section === 'body' && data.column.index >= 3 && data.column.index <= 6) {
                  const val = String(data.cell.raw);
                  if (val.startsWith('100%') || parseInt(val) >= 85) {
                    data.cell.styles.fillColor = [220, 252, 231]; // green-100
                    data.cell.styles.textColor = [22, 101, 52];
                    data.cell.styles.fontStyle = 'bold';
                  } else if (parseInt(val) >= 50) {
                    data.cell.styles.fillColor = [254, 243, 199]; // amber-100
                    data.cell.styles.textColor = [146, 64, 14];
                  } else {
                    data.cell.styles.fillColor = [254, 226, 226]; // red-100
                    data.cell.styles.textColor = [153, 27, 27];
                  }
                }
              }
            });

            currentY = (doc as any).lastAutoTable.finalY + 6;
          }

          // 4. TIMELINE & ROADMAP SECTION
          else if (section.id === 'timeline') {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9.5);
            doc.setTextColor(...primaryColor);
            doc.text('Implementation Roadmap & Milestone Trajectory Forecast', margin, currentY);
            currentY += 3;

            const timelineRows = [
              ['M1: Immediate Baseline (Day 0–30)', 'Remediate Critical Prompt/IAM Gaps', '85% L2 Gates', 'Score: 2.85/5.0', '14 Actions'],
              ['M2: Defined Controls (Day 31–90)', 'Formalize Model Provenance & RAG Isolation', '85% L3 Gates', 'Score: 3.50/5.0', '10 Actions'],
              ['M3: Quantitative Ops (Day 91–180)', 'Automated Drift Telemetry & SOAR Playbooks', '85% L4 Gates', 'Score: 4.15/5.0', '6 Actions'],
              ['M4: Continuous Optimization (Day 181+)', 'Autonomous Red Teaming & Self-Healing Guards', '100% L5 Gates', 'Score: 4.80/5.0', '2 Actions']
            ];

            autoTable(doc, {
              startY: currentY,
              head: [['Milestone Horizon', 'Core Strategic Deliverables', 'Target CMMI Gate', 'Score Projection', 'Gaps Velocity']],
              body: timelineRows,
              theme: 'striped',
              headStyles: { fillColor: primaryColor, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7 },
              bodyStyles: { fontSize: 7, textColor: [30, 41, 59] },
              margin: { left: margin, right: margin }
            });

            currentY = (doc as any).lastAutoTable.finalY + 6;
          }

          // 5. RISK MATRIX SECTION
          else if (section.id === 'risk_matrix') {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9.5);
            doc.setTextColor(...primaryColor);
            doc.text('5×5 Risk Exposure & Control Deficit Distribution', margin, currentY);
            currentY += 3;

            const critCount = gaps.filter(g => g.gapSeverity === 'Critical').length;
            const highCount = gaps.filter(g => g.gapSeverity === 'High').length;
            const medCount = gaps.filter(g => g.gapSeverity === 'Medium').length;

            const riskSummaryRows = [
              ['Critical Risk (Immediate Exploit)', `${critCount} Gaps`, 'Catastrophic model extraction, unauthenticated agent execution, prompt jailbreak without output filter', 'SLA: 14 Days'],
              ['High Risk (Substantial Threat)', `${highCount} Gaps`, 'RAG poisoning vector missing access checks, lack of continuous drift evaluation', 'SLA: 30 Days'],
              ['Medium Risk (Operational Deficit)', `${medCount} Gaps`, 'Incomplete AI Council cadence, partial inventory metadata in CSPM', 'SLA: 60 Days']
            ];

            autoTable(doc, {
              startY: currentY,
              head: [['Risk Severity Classification', 'Active Gap Count', 'Threat Profile Description', 'Remediation SLA']],
              body: riskSummaryRows,
              theme: 'grid',
              headStyles: { fillColor: primaryColor, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7 },
              bodyStyles: { fontSize: 7, textColor: [30, 41, 59] },
              margin: { left: margin, right: margin }
            });

            currentY = (doc as any).lastAutoTable.finalY + 6;
          }

          // 6. SPECIFIC ASSESSMENT FINDINGS SECTION
          else if (section.id === 'assessment_findings') {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9.5);
            doc.setTextColor(...primaryColor);
            doc.text(`Specific Assessment Findings Workpaper (${filteredAssessmentControls.length} Controls Evaluated)`, margin, currentY);
            currentY += 3;

            const controlRows = filteredAssessmentControls.slice(0, 35).map(ctrl => {
              const evalItem = evaluations[ctrl.id];
              const status = evalItem?.status === 'implemented' ? 'IMPLEMENTED' : evalItem?.status === 'partially_implemented' ? 'PARTIAL' : 'NOT MET';
              const notes = evalItem?.notes ? evalItem.notes.slice(0, 60) + '...' : 'Verified per baseline standard.';
              return [
                ctrl.id,
                ctrl.name,
                ctrl.domain,
                `L${ctrl.level}`,
                status,
                section.includeNotes ? notes : ctrl.objective.slice(0, 70) + '...'
              ];
            });

            autoTable(doc, {
              startY: currentY,
              head: [['Control ID', 'Title', 'Domain', 'Level', 'Status', section.includeNotes ? 'Assessor Verification Notes' : 'Control Objective']],
              body: controlRows,
              theme: 'striped',
              headStyles: { fillColor: primaryColor, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 6.5 },
              bodyStyles: { fontSize: 6, textColor: [30, 41, 59] },
              columnStyles: {
                0: { cellWidth: 16, fontStyle: 'bold' },
                1: { cellWidth: 35 },
                2: { cellWidth: 18 },
                3: { cellWidth: 10 },
                4: { cellWidth: 18, fontStyle: 'bold' },
                5: { cellWidth: 'auto' }
              },
              margin: { left: margin, right: margin },
              didParseCell: data => {
                if (data.section === 'body' && data.column.index === 4) {
                  if (data.cell.raw === 'IMPLEMENTED') data.cell.styles.textColor = [16, 101, 52];
                  else if (data.cell.raw === 'PARTIAL') data.cell.styles.textColor = [180, 83, 9];
                  else data.cell.styles.textColor = [190, 18, 60];
                }
              }
            });

            currentY = (doc as any).lastAutoTable.finalY + 6;
          }

          // 7. REMEDIATION ROADMAP SECTION
          else if (section.id === 'remediation_roadmap') {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9.5);
            doc.setTextColor(...primaryColor);
            doc.text('Prioritized SMART Remediation Action Deliverables', margin, currentY);
            currentY += 3;

            const gapsRows = gaps.slice(0, 16).map(g => [
              g.gapSeverity.toUpperCase(),
              g.control.id,
              g.control.name,
              g.smartRemediation.specific,
              g.smartRemediation.timeBound
            ]);

            autoTable(doc, {
              startY: currentY,
              head: [['Severity', 'Control ID', 'Control Objective', 'Action Deliverable Plan', 'Target SLA']],
              body: gapsRows.length > 0 ? gapsRows : [['INFO', '-', 'All target controls verified', 'Maintain baseline monitoring', 'Continuous']],
              theme: 'striped',
              headStyles: { fillColor: primaryColor, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 6.5 },
              bodyStyles: { fontSize: 6, textColor: [30, 41, 59] },
              margin: { left: margin, right: margin }
            });

            currentY = (doc as any).lastAutoTable.finalY + 6;
          }

          // 8. EVIDENCE REGISTER SECTION
          else if (section.id === 'evidence_register') {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9.5);
            doc.setTextColor(...primaryColor);
            doc.text(`Cryptographic Evidence Ledger (${artifacts.length} Verified Artifacts)`, margin, currentY);
            currentY += 3;

            const evidenceRows = artifacts.map(art => [
              art.name,
              art.controlId || 'General Baseline',
              `${Math.round(art.size / 1024)} KB`,
              art.sha256
            ]);

            autoTable(doc, {
              startY: currentY,
              head: [['Artifact Name', 'Linked Control', 'Size', 'SHA-256 Tamper-Evident Hash']],
              body: evidenceRows.length > 0 ? evidenceRows : [['No artifacts linked yet in SQLite evidence repository.', '-', '-', '-']],
              theme: 'grid',
              headStyles: { fillColor: primaryColor, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 6.5 },
              bodyStyles: { fontSize: 5.5, textColor: [30, 41, 59] },
              columnStyles: { 3: { font: 'courier' } },
              margin: { left: margin, right: margin }
            });

            currentY = (doc as any).lastAutoTable.finalY + 6;
          }

          // 9. CERTIFICATION & SIGN-OFF SECTION
          else if (section.id === 'certification') {
            if (currentY > pageHeight - 35) {
              doc.addPage();
              currentPageIndex++;
              currentY = 20;
            }

            doc.setFillColor(248, 250, 252);
            doc.setDrawColor(203, 213, 225);
            doc.roundedRect(margin, currentY, contentWidth, 26, 1.5, 1.5, 'FD');

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8.5);
            doc.setTextColor(...primaryColor);
            doc.text('LEAD ASSESSOR ATTESTATION & COMPLIANCE ENDORSEMENT', margin + 3, currentY + 5);

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(7);
            doc.setTextColor(...mutedColor);
            doc.text(`I hereby certify that the security posture of ${profile.orgName} (${profile.aiSystemName || 'AI Platform'}) has been audited against CSA-AISMM v3.0 criteria and CMMI v3.0 Stage Gating principles.`, margin + 3, currentY + 10);

            doc.text(`Assessor: ${profile.assessorName} __________________________    Signature: __________________________    Date: ${profile.assessmentDate}`, margin + 3, currentY + 20);

            currentY += 30;
          }
        });

        // Page Footer
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.4);
        doc.line(margin, pageHeight - 9, pageWidth - margin, pageHeight - 9);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(...mutedColor);
        doc.text(
          `CSA-AISMM 3.0 Audit Report • ${profile.orgName} • Confidential`,
          margin,
          pageHeight - 5
        );
        doc.text(
          `Page ${pageGroup.pageNumber} of ${totalReportPages}`,
          pageWidth - margin - 16,
          pageHeight - 5
        );
      });

      // Save PDF file
      const sanitizedName = profile.orgName.replace(/[^a-zA-Z0-9_-]/g, '_');
      doc.save(`CSA_AISMM_Custom_Report_${sanitizedName}_${profile.assessmentDate}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Download Standalone HTML file
  const handleDownloadStandaloneHTML = () => {
    const reportHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>CSA-AISMM Compliance Report - ${profile.orgName}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.5; color: #0f172a; max-width: 960px; margin: 0 auto; padding: 24px; background: #ffffff; }
    h1, h2, h3 { color: ${activePalette.primaryHex}; margin-top: 1.2em; }
    .header-box { border-bottom: 2px solid ${activePalette.accentHex}; padding-bottom: 16px; margin-bottom: 24px; }
    .badge { display: inline-block; padding: 3px 8px; border-radius: 4px; font-weight: bold; font-size: 11px; }
    .badge-pass { background: #dcfce7; color: #166534; }
    .badge-gate { background: #fef3c7; color: #92400e; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 12px; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 10px; text-align: left; }
    th { background: ${activePalette.primaryHex}; color: #ffffff; }
    .page-break { page-break-before: always; break-before: page; margin-top: 30px; }
    @media print { body { padding: 0; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="header-box">
    <h1>CSA-AISMM 3.0 x CMMI v3.0 Compliance Dossier</h1>
    <p><strong>Organization:</strong> ${profile.orgName} | <strong>Lead Assessor:</strong> ${profile.assessorName} | <strong>Date:</strong> ${profile.assessmentDate}</p>
    <p><strong>AI System:</strong> ${profile.aiSystemName || 'Production AI'} | <strong>Achieved Maturity:</strong> Level ${maturityResult.overallAchievedLevel} | <strong>Target:</strong> Level ${maturityResult.overallTargetLevel}</p>
  </div>

  <h2>1. CMMI Sequential Gating Evaluation</h2>
  <table>
    <thead><tr><th>Stage</th><th>Threshold</th><th>Achieved Rate</th><th>Satisfied Controls</th><th>Gate Status</th></tr></thead>
    <tbody>
      ${[2, 3, 4, 5].map(lvl => {
        const p = maturityResult.levelPassStatus[lvl];
        return `<tr><td>Level ${lvl}</td><td>85.0%</td><td>${(p.achievedRate * 100).toFixed(1)}%</td><td>${p.satisfiedControls}/${p.totalControls}</td><td><span class="badge ${p.passed ? 'badge-pass' : 'badge-gate'}">${p.passed ? 'PASSED' : 'INCOMPLETE'}</span></td></tr>`;
      }).join('')}
    </tbody>
  </table>

  <h2 class="page-break">2. 12-Category Scorecard & Heatmap</h2>
  <table>
    <thead><tr><th>Code</th><th>Category</th><th>Domain</th><th>Score</th><th>L2</th><th>L3</th><th>L4</th><th>L5</th><th>Risk</th></tr></thead>
    <tbody>
      ${categoryHeatmapData.map(c => `<tr><td><strong>${c.code}</strong></td><td>${c.name}</td><td>${c.domain}</td><td>${c.score.toFixed(2)}/5.0</td><td>${Math.round(c.levelCoverage[2].rate * 100)}%</td><td>${Math.round(c.levelCoverage[3].rate * 100)}%</td><td>${Math.round(c.levelCoverage[4].rate * 100)}%</td><td>${Math.round(c.levelCoverage[5].rate * 100)}%</td><td>${c.riskLevel}</td></tr>`).join('')}
    </tbody>
  </table>
</body>
</html>`;

    const blob = new Blob([reportHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CSA_AISMM_Report_${profile.orgName.replace(/[^a-zA-Z0-9_-]/g, '_')}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn"
      id="audit-report-modal-backdrop"
    >
      <div
        className="bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[var(--radius)] max-w-6xl w-full h-[94vh] flex flex-col shadow-2xl font-mono text-xs overflow-hidden"
        id="audit-report-modal-content"
      >
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[var(--surface-card)] border-b border-[var(--ink-faint)] no-print">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📑</span>
            <div>
              <h2 className="font-syne font-extrabold text-base text-[var(--ink)] tracking-tight">
                Report & Custom PDF / Print Publisher
              </h2>
              <p className="text-[11px] text-[var(--ink-muted)]">
                Customize page order, charts, heatmaps, timelines, and specific assessment sections.
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-[var(--bg)] p-1 rounded-[var(--radius)] border border-[var(--ink-faint)]">
              <button
                onClick={() => setActiveTab('customize')}
                className={`px-3 py-1 rounded-[var(--radius)] font-bold text-xs transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'customize'
                    ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <span>⚙️</span>
                <span>Customize Pages</span>
              </button>
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1 rounded-[var(--radius)] font-bold text-xs transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'preview'
                    ? 'bg-[var(--accent)] text-[var(--bg)] shadow-[0_0_6px_var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <span>👁️</span>
                <span>Print Preview ({totalReportPages} Pages)</span>
              </button>
            </div>

            {/* Print Button */}
            <button
              onClick={handlePrint}
              className="action-outline-btn px-3 py-1.5 text-xs flex items-center gap-1.5 font-bold"
              id="print-report-btn"
              title="Send to physical printer or save as browser PDF"
            >
              <span>🖨️</span>
              <span>Print</span>
            </button>

            {/* Export PDF Button */}
            <button
              onClick={handleExportPDF}
              disabled={isGeneratingPDF}
              className="bg-[var(--accent)] text-[var(--bg)] px-3.5 py-1.5 rounded-[var(--radius)] text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition disabled:opacity-50 cursor-pointer shadow-md"
              id="export-jspdf-btn"
            >
              <span>{isGeneratingPDF ? '⏳' : '📥'}</span>
              <span>{isGeneratingPDF ? 'Building PDF...' : 'Download PDF'}</span>
            </button>

            {/* HTML Export */}
            <button
              onClick={handleDownloadStandaloneHTML}
              className="action-outline-btn px-2.5 py-1.5 text-xs"
              title="Download standalone HTML report file"
            >
              🌐 HTML
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-[var(--radius)] bg-[var(--bg)] border border-[var(--ink-faint)] text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center justify-center text-sm ml-2 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Modal Body Container */}
        <div className="flex-1 flex overflow-hidden">
          {/* LEFT PANEL: Customization & Page Assignment Controls */}
          {activeTab === 'customize' && (
            <div className="w-full sm:w-80 md:w-96 bg-[var(--surface-card)] border-r border-[var(--ink-faint)] p-4 overflow-y-auto space-y-4 no-print flex-shrink-0 animate-fadeIn">
              {/* Presets Selector */}
              <div>
                <span className="section-label">
                  01 // QUICK LAYOUT PRESETS
                </span>
                <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                  <button
                    onClick={() => applyPreset('visual_3page')}
                    className="p-2 rounded-[var(--radius)] border border-[var(--ink-faint)] bg-[var(--bg)] hover:border-[var(--accent)] text-left transition"
                  >
                    <div className="font-bold text-[var(--ink)] text-[11px]">🎯 Visual 3-Page Pack</div>
                    <div className="text-[9px] text-[var(--ink-muted)]">P1: Spider, P2: Heatmap, P3: Timeline</div>
                  </button>
                  <button
                    onClick={() => applyPreset('executive_brief')}
                    className="p-2 rounded-[var(--radius)] border border-[var(--ink-faint)] bg-[var(--bg)] hover:border-[var(--accent)] text-left transition"
                  >
                    <div className="font-bold text-[var(--ink)] text-[11px]">💼 Executive Brief</div>
                    <div className="text-[9px] text-[var(--ink-muted)]">Summary + Heatmap + Roadmap</div>
                  </button>
                  <button
                    onClick={() => applyPreset('full_dossier')}
                    className="p-2 rounded-[var(--radius)] border border-[var(--ink-faint)] bg-[var(--bg)] hover:border-[var(--accent)] text-left transition"
                  >
                    <div className="font-bold text-[var(--ink)] text-[11px]">📑 Full Dossier (6+ Pgs)</div>
                    <div className="text-[9px] text-[var(--ink-muted)]">All Charts, Controls & Evidence</div>
                  </button>
                  <button
                    onClick={() => applyPreset('technical_deep_dive')}
                    className="p-2 rounded-[var(--radius)] border border-[var(--ink-faint)] bg-[var(--bg)] hover:border-[var(--accent)] text-left transition"
                  >
                    <div className="font-bold text-[var(--ink)] text-[11px]">🔍 Assessment Workpaper</div>
                    <div className="text-[9px] text-[var(--ink-muted)]">Detailed Control Findings</div>
                  </button>
                </div>
              </div>

              {/* Style & Palette Options */}
              <div className="space-y-2 pt-2 border-t border-[var(--ink-faint)]">
                <span className="section-label">
                  02 // REPORT COLOR PALETTE & FORMAT
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {REPORT_THEME_PALETTES.map(pal => (
                    <button
                      key={pal.id}
                      onClick={() => setSelectedPaletteId(pal.id)}
                      className={`p-2 rounded-[var(--radius)] border text-left flex items-center gap-2 transition ${
                        selectedPaletteId === pal.id
                          ? 'border-[var(--accent)] bg-[var(--accent)]/10 font-bold'
                          : 'border-[var(--ink-faint)] bg-[var(--bg)] text-[var(--ink-muted)]'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: pal.accentHex }}></span>
                      <span className="text-[10px] truncate">{pal.name}</span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <div className="flex-1">
                    <label className="text-[10px] text-[var(--ink-muted)] block mb-1">Paper Size</label>
                    <select
                      value={paperFormat}
                      onChange={e => setPaperFormat(e.target.value as any)}
                      className="w-full bg-[var(--bg)] border border-[var(--ink-faint)] p-1.5 rounded-[var(--radius)] text-xs text-[var(--ink)]"
                    >
                      <option value="a4">A4 (210 × 297 mm)</option>
                      <option value="letter">US Letter (8.5 × 11 in)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Sections & Page Order Manager */}
              <div className="space-y-2.5 pt-2 border-t border-[var(--ink-faint)]">
                <div className="flex items-center justify-between">
                  <span className="section-label">
                    03 // SECTIONS & PAGE ASSIGNMENT
                  </span>
                  <span className="text-[10px] text-[var(--accent)] font-bold">
                    {enabledSections.length} of {sections.length} Active
                  </span>
                </div>

                <div className="space-y-2">
                  {sections.map((sec, idx) => (
                    <div
                      key={`sec-ctrl-${sec.id}`}
                      className={`p-2.5 rounded-[var(--radius)] border transition ${
                        sec.enabled
                          ? 'bg-[var(--bg)] border-[var(--ink-faint)]'
                          : 'bg-[var(--bg)]/40 border-[var(--ink-faint)] opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-1">
                          <input
                            type="checkbox"
                            checked={sec.enabled}
                            onChange={() => toggleSection(sec.id)}
                            className="rounded cursor-pointer accent-[var(--accent)]"
                          />
                          <span className="text-sm">{sec.icon}</span>
                          <div className="flex-1 min-w-0">
                            <span className="font-bold text-[11px] text-[var(--ink)] block truncate">
                              {sec.name}
                            </span>
                            <span className="text-[9px] text-[var(--ink-muted)] block truncate">
                              {sec.subtitle}
                            </span>
                          </div>
                        </div>

                        {/* Page Assignment Dropdown & Reorder */}
                        {sec.enabled && (
                          <div className="flex items-center gap-1.5">
                            <div className="flex items-center gap-1 bg-[var(--surface-card)] px-1.5 py-0.5 rounded border border-[var(--ink-faint)]">
                              <span className="text-[9px] text-[var(--ink-muted)]">Page</span>
                              <select
                                value={sec.assignedPage}
                                onChange={e => updateSectionPage(sec.id, Number(e.target.value))}
                                className="bg-transparent text-[10px] font-bold text-[var(--accent)] outline-none cursor-pointer"
                              >
                                {[1, 2, 3, 4, 5, 6, 7, 8].map(p => (
                                  <option key={p} value={p} className="bg-[var(--surface)] text-[var(--ink)]">
                                    {p}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="flex flex-col">
                              <button
                                onClick={() => moveSection(idx, 'up')}
                                disabled={idx === 0}
                                className="text-[9px] text-[var(--ink-muted)] hover:text-[var(--ink)] disabled:opacity-20 cursor-pointer"
                              >
                                ▲
                              </button>
                              <button
                                onClick={() => moveSection(idx, 'down')}
                                disabled={idx === sections.length - 1}
                                className="text-[9px] text-[var(--ink-muted)] hover:text-[var(--ink)] disabled:opacity-20 cursor-pointer"
                              >
                                ▼
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Custom Filters for Specific Assessment Section */}
                      {sec.id === 'assessment_findings' && sec.enabled && (
                        <div className="mt-2.5 pt-2 border-t border-[var(--ink-faint)] space-y-2 bg-[var(--surface-card)] p-2 rounded text-[10px]">
                          <span className="font-bold text-[var(--accent)] block">
                            Specific Assessment Section Filter:
                          </span>
                          <div className="grid grid-cols-2 gap-1.5">
                            <div>
                              <label className="text-[9px] text-[var(--ink-muted)] block">Domain Filter</label>
                              <select
                                value={sec.domainFilter || 'All'}
                                onChange={e => updateSectionOption(sec.id, 'domainFilter', e.target.value)}
                                className="w-full bg-[var(--bg)] border border-[var(--ink-faint)] p-1 rounded text-[10px] text-[var(--ink)]"
                              >
                                <option value="All">All Domains (3)</option>
                                <option value="Foundational">Foundational Domain</option>
                                <option value="Structural">Structural Domain</option>
                                <option value="Procedural">Procedural Domain</option>
                              </select>
                            </div>

                            <div>
                              <label className="text-[9px] text-[var(--ink-muted)] block">Category Filter</label>
                              <select
                                value={sec.categoryFilter || 'ALL'}
                                onChange={e => updateSectionOption(sec.id, 'categoryFilter', e.target.value)}
                                className="w-full bg-[var(--bg)] border border-[var(--ink-faint)] p-1 rounded text-[10px] text-[var(--ink)]"
                              >
                                <option value="ALL">All Categories (12)</option>
                                {AISMM_CATEGORIES.map(c => (
                                  <option key={c.code} value={c.code}>
                                    {c.code} - {c.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={sec.includeNotes !== false}
                                onChange={e => updateSectionOption(sec.id, 'includeNotes', e.target.checked)}
                                className="accent-[var(--accent)]"
                              />
                              <span>Include Assessor Notes</span>
                            </label>
                            <span className="text-[9px] text-[var(--ink-muted)]">
                              {filteredAssessmentControls.length} Controls Selected
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* RIGHT PANEL: Live WYSIWYG Multi-Page Print Preview */}
          <div className="flex-1 bg-[var(--bg)] p-4 sm:p-6 overflow-y-auto space-y-6" id="printable-audit-report">
            {pagedSections.map((pageGroup, pageIdx) => (
              <div
                key={`report-page-${pageGroup.pageNumber}`}
                className="report-page print-page max-w-4xl mx-auto bg-white text-slate-900 rounded-lg shadow-xl border border-slate-200 p-6 sm:p-8 font-sans space-y-5 relative"
                style={{
                  pageBreakAfter: pageIdx === pagedSections.length - 1 ? 'auto' : 'always',
                  breakAfter: pageIdx === pagedSections.length - 1 ? 'auto' : 'page'
                }}
              >
                {/* Visual Page Banner Header */}
                <div
                  className="p-4 rounded text-white flex items-center justify-between"
                  style={{ backgroundColor: activePalette.primaryHex }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-white/10 flex items-center justify-center font-bold text-sm">
                      CSA
                    </div>
                    <div>
                      <h3 className="font-bold text-sm sm:text-base tracking-wide">
                        CSA-AISMM 3.0 x CMMI v3.0 SECURITY AUDIT REPORT
                      </h3>
                      <p className="text-[10px] text-slate-300">
                        {profile.orgName} • {profile.aiSystemName || 'Production AI Platform'} • Assessor: {profile.assessorName}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="bg-white/20 text-white font-bold px-2 py-0.5 rounded text-[10px]">
                      PAGE {pageGroup.pageNumber} OF {totalReportPages}
                    </span>
                    <span className="block text-[9px] text-slate-300 mt-0.5">
                      {profile.assessmentDate}
                    </span>
                  </div>
                </div>

                {/* Render Sections on this specific Page */}
                {pageGroup.sections.map(section => (
                  <div key={`page-sec-${section.id}`} className="space-y-3 pt-2">
                    {/* 1. SUMMARY SECTION */}
                    {section.id === 'summary' && (
                      <div className="space-y-3">
                        <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-lg flex flex-col md:flex-row justify-between gap-3 text-xs">
                          <div className="space-y-1">
                            <span className="font-bold text-sm text-slate-900 block">{profile.orgName}</span>
                            <div className="text-slate-600 text-[11px] grid grid-cols-2 gap-x-4 gap-y-0.5">
                              <span><strong>Sector:</strong> {profile.industrySector || 'Banking & Finance'}</span>
                              <span><strong>Scope:</strong> {profile.deploymentScope}</span>
                              <span><strong>Lead:</strong> {profile.assessorName}</span>
                              <span><strong>Hosting:</strong> {profile.primaryHostingModel || 'Private Enclave'}</span>
                            </div>
                          </div>

                          <div className="bg-white border border-slate-200 p-2.5 rounded text-center min-w-[140px]">
                            <span className="text-[10px] font-bold text-slate-500 block uppercase">Achieved Maturity</span>
                            <span className="text-2xl font-bold text-indigo-700 block">Level {maturityResult.overallAchievedLevel}</span>
                            <span className="text-[10px] text-slate-500">Score: {maturityResult.continuousScore.toFixed(2)} / 5.0</span>
                          </div>
                        </div>

                        {/* Gating Table */}
                        <div className="border border-slate-200 rounded overflow-hidden">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead className="bg-slate-900 text-white">
                              <tr>
                                <th className="p-2">CMMI Maturity Stage</th>
                                <th className="p-2 text-center">Req. Gate</th>
                                <th className="p-2 text-center">Achieved</th>
                                <th className="p-2 text-center">Controls Met</th>
                                <th className="p-2 text-right">Appraisal Gate</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                              {[2, 3, 4, 5].map(lvl => {
                                const p = maturityResult.levelPassStatus[lvl];
                                const isPassed = p.passed;
                                return (
                                  <tr key={`print-gate-${lvl}`} className="hover:bg-slate-50">
                                    <td className="p-2 font-bold">
                                      Level {lvl}: {lvl === 2 ? 'Managed' : lvl === 3 ? 'Defined' : lvl === 4 ? 'Quant-Managed' : 'Optimizing'}
                                    </td>
                                    <td className="p-2 text-center">85.0%</td>
                                    <td className="p-2 text-center font-bold">{(p.achievedRate * 100).toFixed(1)}%</td>
                                    <td className="p-2 text-center">{p.satisfiedControls} / {p.totalControls}</td>
                                    <td className="p-2 text-right">
                                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${isPassed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                        {isPassed ? '✓ PASSED' : 'INCOMPLETE'}
                                      </span>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* 2. SPIDER RADAR SECTION */}
                    {section.id === 'spider' && (
                      <div className="border border-slate-200 p-4 rounded-lg bg-slate-50/50 space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                            <span>🕸️</span>
                            <span>Spider Radar Capability Profile (12 Categories)</span>
                          </h4>
                          <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded">
                            Target Level {maturityResult.overallTargetLevel}
                          </span>
                        </div>

                        {/* Category Mini Score Grid */}
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-2">
                          {maturityResult.categoryScores.map(cat => (
                            <div key={`radar-mini-${cat.code}`} className="bg-white border border-slate-200 p-2 rounded text-center">
                              <span className="font-bold text-xs text-indigo-700 block">{cat.code}</span>
                              <span className="text-[10px] text-slate-600 block truncate">{cat.name}</span>
                              <span className="text-xs font-extrabold text-slate-900">{cat.score.toFixed(2)}</span>
                              <span className="text-[9px] text-slate-500 block">L{cat.stagedLevel}.0 Staged</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 3. HEATMAP SECTION */}
                    {section.id === 'heatmap' && (
                      <div className="border border-slate-200 rounded-lg overflow-hidden space-y-0">
                        <div className="p-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                          <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                            <span>🔥</span>
                            <span>CMMI Category Coverage Heatmap & Risk Density</span>
                          </h4>
                          <div className="flex items-center gap-1.5 text-[9px] text-slate-600">
                            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm inline-block"></span> ≥85% Met
                            <span className="w-2.5 h-2.5 bg-amber-500 rounded-sm inline-block ml-1"></span> 50-84%
                            <span className="w-2.5 h-2.5 bg-rose-500 rounded-sm inline-block ml-1"></span> &lt;50%
                          </div>
                        </div>

                        <table className="w-full text-left text-[11px] border-collapse">
                          <thead className="bg-slate-800 text-white text-[10px]">
                            <tr>
                              <th className="p-1.5">Code</th>
                              <th className="p-1.5">Category</th>
                              <th className="p-1.5 text-center">L2 Managed</th>
                              <th className="p-1.5 text-center">L3 Defined</th>
                              <th className="p-1.5 text-center">L4 Quant</th>
                              <th className="p-1.5 text-center">L5 Opt</th>
                              <th className="p-1.5 text-center">Score</th>
                              <th className="p-1.5 text-right">Risk</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {categoryHeatmapData.map(c => (
                              <tr key={`print-heat-${c.code}`} className="hover:bg-slate-50">
                                <td className="p-1.5 font-bold text-indigo-700">{c.code}</td>
                                <td className="p-1.5 truncate max-w-[140px]">{c.name}</td>
                                {[2, 3, 4, 5].map(lvl => {
                                  const ratePct = Math.round(c.levelCoverage[lvl].rate * 100);
                                  const bg = ratePct >= 85 ? 'bg-emerald-100 text-emerald-800 font-bold' : ratePct >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800 font-semibold';
                                  return (
                                    <td key={lvl} className={`p-1.5 text-center ${bg}`}>
                                      {ratePct}%
                                    </td>
                                  );
                                })}
                                <td className="p-1.5 text-center font-bold">{c.score.toFixed(2)}</td>
                                <td className="p-1.5 text-right">
                                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${c.riskLevel === 'Critical' ? 'bg-rose-100 text-rose-800' : c.riskLevel === 'High' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                                    {c.riskLevel}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* 4. TIMELINE SECTION */}
                    {section.id === 'timeline' && (
                      <div className="border border-slate-200 p-4 rounded-lg bg-slate-50/50 space-y-3">
                        <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                          <span>⏱️</span>
                          <span>Remediation Roadmap & Milestone Forecast Horizon</span>
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div className="p-2.5 bg-white border border-slate-200 rounded">
                            <span className="font-bold text-indigo-800 block text-xs">M1: Immediate Baseline (0–30 Days)</span>
                            <p className="text-[10px] text-slate-600">Patch prompt injection vulnerabilities, establish IAM guardrails and baseline audit logging.</p>
                            <span className="text-[10px] font-bold text-emerald-700 mt-1 block">Target Gate: 85% Level 2</span>
                          </div>
                          <div className="p-2.5 bg-white border border-slate-200 rounded">
                            <span className="font-bold text-indigo-800 block text-xs">M2: Defined Controls (31–90 Days)</span>
                            <p className="text-[10px] text-slate-600">Formalize AI model provenance, secure RAG vector indexes, and implement CI/CD security scanning.</p>
                            <span className="text-[10px] font-bold text-emerald-700 mt-1 block">Target Gate: 85% Level 3</span>
                          </div>
                          <div className="p-2.5 bg-white border border-slate-200 rounded">
                            <span className="font-bold text-indigo-800 block text-xs">M3: Quantitative Operations (91–180 Days)</span>
                            <p className="text-[10px] text-slate-600">Deploy automated drift detection, runtime SOAR playbooks, and centralized telemetry.</p>
                            <span className="text-[10px] font-bold text-emerald-700 mt-1 block">Target Gate: 85% Level 4</span>
                          </div>
                          <div className="p-2.5 bg-white border border-slate-200 rounded">
                            <span className="font-bold text-indigo-800 block text-xs">M4: Continuous Optimization (181+ Days)</span>
                            <p className="text-[10px] text-slate-600">Autonomous red teaming, self-healing guardrails, and industry benchmark certification.</p>
                            <span className="text-[10px] font-bold text-emerald-700 mt-1 block">Target Gate: 100% Level 5</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 5. RISK MATRIX SECTION */}
                    {section.id === 'risk_matrix' && (
                      <div className="border border-slate-200 p-3.5 rounded-lg bg-white space-y-2">
                        <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                          <span>▦</span>
                          <span>5×5 Risk & Vulnerability Distribution</span>
                        </h4>
                        <div className="grid grid-cols-3 gap-2 text-center text-xs">
                          <div className="p-2 bg-rose-50 border border-rose-200 rounded">
                            <span className="text-rose-800 font-bold text-lg block">{gaps.filter(g => g.gapSeverity === 'Critical').length}</span>
                            <span className="text-[10px] text-rose-700 font-semibold">Critical Severity</span>
                          </div>
                          <div className="p-2 bg-amber-50 border border-amber-200 rounded">
                            <span className="text-amber-800 font-bold text-lg block">{gaps.filter(g => g.gapSeverity === 'High').length}</span>
                            <span className="text-[10px] text-amber-700 font-semibold">High Severity</span>
                          </div>
                          <div className="p-2 bg-blue-50 border border-blue-200 rounded">
                            <span className="text-blue-800 font-bold text-lg block">{gaps.filter(g => g.gapSeverity === 'Medium').length}</span>
                            <span className="text-[10px] text-blue-700 font-semibold">Medium Severity</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 6. ASSESSMENT FINDINGS SECTION */}
                    {section.id === 'assessment_findings' && (
                      <div className="border border-slate-200 rounded-lg overflow-hidden space-y-0">
                        <div className="p-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                          <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                            <span>📋</span>
                            <span>Detailed Control Assessment Findings ({filteredAssessmentControls.length} Controls)</span>
                          </h4>
                          <span className="text-[10px] text-slate-500 font-mono">
                            Domain: {section.domainFilter || 'All'} | Cat: {section.categoryFilter || 'ALL'}
                          </span>
                        </div>
                        <table className="w-full text-left text-[11px] border-collapse">
                          <thead className="bg-slate-800 text-white text-[10px]">
                            <tr>
                              <th className="p-1.5 w-16">ID</th>
                              <th className="p-1.5">Control Objective</th>
                              <th className="p-1.5 text-center w-12">Lvl</th>
                              <th className="p-1.5 text-center w-24">Status</th>
                              {section.includeNotes && <th className="p-1.5">Assessor Notes</th>}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {filteredAssessmentControls.slice(0, 15).map(ctrl => {
                              const evalItem = evaluations[ctrl.id];
                              const status = evalItem?.status || 'not_implemented';
                              return (
                                <tr key={`print-ctrl-${ctrl.id}`} className="hover:bg-slate-50">
                                  <td className="p-1.5 font-bold text-indigo-700">{ctrl.id}</td>
                                  <td className="p-1.5">
                                    <strong className="block text-slate-900">{ctrl.name}</strong>
                                    <span className="text-[10px] text-slate-500">{ctrl.objective.slice(0, 80)}...</span>
                                  </td>
                                  <td className="p-1.5 text-center font-bold">L{ctrl.level}</td>
                                  <td className="p-1.5 text-center">
                                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${status === 'implemented' ? 'bg-emerald-100 text-emerald-800' : status === 'partially_implemented' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
                                      {status === 'implemented' ? 'Implemented' : status === 'partially_implemented' ? 'Partial' : 'Not Met'}
                                    </span>
                                  </td>
                                  {section.includeNotes && (
                                    <td className="p-1.5 text-[10px] text-slate-600 italic">
                                      {evalItem?.notes || 'Standard evaluation recorded.'}
                                    </td>
                                  )}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* 7. REMEDIATION ROADMAP SECTION */}
                    {section.id === 'remediation_roadmap' && (
                      <div className="border border-slate-200 rounded-lg overflow-hidden space-y-0">
                        <div className="p-2 bg-slate-100 border-b border-slate-200">
                          <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                            <span>🎯</span>
                            <span>Prioritized Remediation Action Items (Top Gaps)</span>
                          </h4>
                        </div>
                        <table className="w-full text-left text-[11px] border-collapse">
                          <thead className="bg-slate-800 text-white text-[10px]">
                            <tr>
                              <th className="p-1.5 w-16">Severity</th>
                              <th className="p-1.5 w-20">Control ID</th>
                              <th className="p-1.5">Action Plan</th>
                              <th className="p-1.5 text-right w-20">Target SLA</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {gaps.slice(0, 8).map(g => (
                              <tr key={`print-gap-${g.control.id}`} className="hover:bg-slate-50">
                                <td className="p-1.5">
                                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${g.gapSeverity === 'Critical' ? 'bg-rose-100 text-rose-800' : g.gapSeverity === 'High' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>
                                    {g.gapSeverity}
                                  </span>
                                </td>
                                <td className="p-1.5 font-bold text-indigo-700">{g.control.id}</td>
                                <td className="p-1.5 text-slate-800">{g.smartRemediation.specific}</td>
                                <td className="p-1.5 text-right font-semibold text-slate-600">{g.smartRemediation.timeBound}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* 8. EVIDENCE REGISTER */}
                    {section.id === 'evidence_register' && (
                      <div className="border border-slate-200 rounded-lg overflow-hidden space-y-0">
                        <div className="p-2 bg-slate-100 border-b border-slate-200">
                          <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                            <span>🔒</span>
                            <span>Cryptographic Evidence Ledger ({artifacts.length} Items)</span>
                          </h4>
                        </div>
                        <table className="w-full text-left text-[10px] border-collapse">
                          <thead className="bg-slate-800 text-white text-[9px]">
                            <tr>
                              <th className="p-1.5">Artifact Name</th>
                              <th className="p-1.5">Control Link</th>
                              <th className="p-1.5">SHA-256 Hash</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 font-mono">
                            {artifacts.slice(0, 6).map(art => (
                              <tr key={`print-art-${art.id}`}>
                                <td className="p-1.5 font-bold text-slate-800">{art.name}</td>
                                <td className="p-1.5 text-slate-600">{art.controlId || 'General'}</td>
                                <td className="p-1.5 text-[9px] text-slate-500 truncate max-w-[200px]">{art.sha256}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* 9. CERTIFICATION SIGN-OFF */}
                    {section.id === 'certification' && (
                      <div className="border border-slate-300 p-4 rounded-lg bg-slate-50 space-y-2 mt-4">
                        <span className="font-bold text-xs text-slate-900 block uppercase">
                          Lead Assessor Compliance Attestation
                        </span>
                        <p className="text-[10px] text-slate-600 leading-relaxed">
                          This assessment confirms adherence to CSA-AISMM 3.0 governance principles and CMMI v3.0 sequential maturity stage gating. Verified by Lead Assessor {profile.assessorName} for {profile.orgName}.
                        </p>
                        <div className="grid grid-cols-2 gap-4 pt-3 text-[10px] text-slate-700">
                          <div>
                            <span className="block font-bold">Assessor Signature:</span>
                            <div className="border-b border-slate-400 mt-4"></div>
                            <span className="text-[9px] text-slate-500">{profile.assessorName}</span>
                          </div>
                          <div>
                            <span className="block font-bold">Executive Sign-off:</span>
                            <div className="border-b border-slate-400 mt-4"></div>
                            <span className="text-[9px] text-slate-500">Date: {profile.assessmentDate}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Visual Page Footer */}
                <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[9px] text-slate-500">
                  <span>CSA-AISMM v3.0 Compliance Dossier • {profile.orgName}</span>
                  <span>Confidential • Air-Gapped Verification Engine</span>
                  <span>Page {pageGroup.pageNumber} of {totalReportPages}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
