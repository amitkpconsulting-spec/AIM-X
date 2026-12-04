import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { OrganizationProfile, ControlEvaluation, StagedMaturityResult } from '../types';
import { AISMM_CONTROLS } from '../data/controlsCatalog';

export class QuickExportService {
  /**
   * Export CSV with timestamp, company name, and strict Critical-first risk hierarchy
   */
  public static exportToCsv(
    profile: OrganizationProfile,
    evaluations: Record<string, ControlEvaluation>
  ): void {
    const timestamp = new Date().toISOString();
    const company = profile.orgName || 'Enterprise AI Systems Inc.';

    const metadataRows = [
      `"COMPLIANCE AUDIT EXPORT REPORT"`,
      `"Company Name:","${company.replace(/"/g, '""')}"`,
      `"Export Timestamp:","${timestamp}"`,
      `"Industry Sector:","${profile.industrySector || 'Banking & Financial Services'}"`,
      `"Regulatory Jurisdiction:","${profile.region || 'European Union / Global'}"`,
      `"Target CMMI Staged Level:","Level ${profile.targetCMMILevel || 3}"`,
      `"Framework Baseline:","CSA-AISMM 3.0 x CMMI v3.0 x ISO/IEC 42001 x EU AI Act"`,
      `""` // Empty spacer row
    ];

    const headers = [
      'Control ID',
      'Severity',
      'Compliance Status',
      'CMMI Level',
      'Category',
      'Control Name',
      'Specific Regulation',
      'Exact Error / Compliance Finding',
      'Recommended Fix',
      'Required SHA-256 Artifact'
    ];

    // Build task items
    const tasks = AISMM_CONTROLS.map(ctrl => {
      const ev = evaluations[ctrl.id];
      const status = ev?.status || 'not_implemented';

      let severity: 'Critical' | 'Warning' | 'Compliant' = 'Warning';
      if (status === 'implemented') severity = 'Compliant';
      else if (ctrl.level <= 2 || ['GOV', 'DAT', 'MOD', 'APP', 'CMP'].includes(ctrl.code)) severity = 'Critical';
      else severity = 'Warning';

      let reg = 'ISO/IEC 42001 Clause 6.1.2 & NIST AI RMF GOVERN 1.2';
      if (ctrl.code === 'GOV') reg = 'ISO 42001 Clause 5.2 | EU AI Act Article 9 | NIST GOVERN 1.1';
      else if (ctrl.code === 'APP') reg = 'ISO 42001 Annex A.9.6 | OWASP LLM01 | EU AI Act Article 15';
      else if (ctrl.code === 'DAT') reg = 'EU AI Act Article 10 | GDPR Article 35 | NIST MEASURE 2.10';
      else if (ctrl.code === 'MOD') reg = 'EU AI Act Article 11 & Annex IV | ISO 42001 Annex A.8.4';
      else if (ctrl.code === 'IAM') reg = 'ISO 42001 Annex A.6.2 | EU AI Act Article 14 | NIST MANAGE 2.2';
      else if (ctrl.code === 'CMP') reg = 'EU AI Act Annex IV | ISO 42001 Clause 8.2 | NIST MEASURE 2.11';
      else if (ctrl.code === 'MON') reg = 'EU AI Act Article 72 | ISO 42001 Clause 9.1 | NIST MEASURE 2.4';
      else if (ctrl.code === 'IR') reg = 'EU AI Act Article 73 | NIST SP 800-61 | NIST MANAGE 2.4';

      const error = status === 'implemented'
        ? 'None. Fully compliant.'
        : status === 'partially_implemented'
        ? `Partial implementation; lacks full verification against ${profile.industrySector || 'industry'} baseline.`
        : `Non-compliance alert: Control unverified in production. High risk of breach or regulatory sanction.`;

      const fix = ctrl.smartGuidance?.specific || 'Implement baseline policy and verify with cryptographic test log.';
      const artifact = ctrl.smartGuidance?.suggestedArtifacts?.[0] || 'Verification Attestation';

      return {
        id: ctrl.id,
        severity,
        status: status === 'implemented' ? 'Implemented (Resolved)' : status === 'partially_implemented' ? 'Partially Met' : 'Not Implemented (Open)',
        level: `Level ${ctrl.level}`,
        category: ctrl.category,
        name: ctrl.name,
        regulation: reg,
        error,
        fix,
        artifact
      };
    });

    // Sort: Critical first, Warning second, Compliant third
    const severityWeight = { Critical: 1, Warning: 2, Compliant: 3 };
    tasks.sort((a, b) => severityWeight[a.severity] - severityWeight[b.severity]);

    const dataRows = tasks.map(t => [
      `"${t.id}"`,
      `"${t.severity}"`,
      `"${t.status}"`,
      `"${t.level}"`,
      `"${t.category.replace(/"/g, '""')}"`,
      `"${t.name.replace(/"/g, '""')}"`,
      `"${t.regulation.replace(/"/g, '""')}"`,
      `"${t.error.replace(/"/g, '""')}"`,
      `"${t.fix.replace(/"/g, '""')}"`,
      `"${t.artifact.replace(/"/g, '""')}"`
    ]);

    const csvContent = [...metadataRows, headers.join(','), ...dataRows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Compliance_Audit_${company.replace(/\s+/g, '_')}_${timestamp.split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Export PDF with timestamp, company name, and strict Critical-first risk hierarchy
   */
  public static exportToPdf(
    profile: OrganizationProfile,
    evaluations: Record<string, ControlEvaluation>,
    maturityResult?: StagedMaturityResult
  ): void {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const company = profile.orgName || 'Enterprise AI Systems Inc.';
    const sector = profile.industrySector || 'Banking & Financial Services';
    const region = profile.region || 'European Union / Global';

    // Header Band
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, 210, 36, 'F');

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.text('CSA-AISMM 3.0 x CMMI v3.0 COMPLIANCE AUDIT REPORT', 14, 15);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text(`Company: ${company}   |   Region: ${region}   |   Industry: ${sector}`, 14, 22);
    doc.text(`Generated: ${timestamp} UTC   |   Target: CMMI Level ${profile.targetCMMILevel || 3} (85% Stage-Gate)`, 14, 28);

    // Summary Box
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(14, 42, 182, 22, 2, 2, 'FD');

    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text('EXECUTIVE COMPLIANCE SUMMARY', 18, 48);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    const achieved = maturityResult ? maturityResult.overallAchievedLevel : 2;
    const score = maturityResult ? maturityResult.continuousScore.toFixed(2) : '2.40';
    doc.text(`Certified CMMI Staged Rating: Level ${achieved} (Target: L${profile.targetCMMILevel || 3})   |   Continuous Score: ${score} / 5.00`, 18, 54);
    doc.text(`Statutory Alignment: ISO/IEC 42001 (AIMS), NIST AI RMF 1.0, EU AI Act High-Risk Annex III Readiness`, 18, 59);

    // Critical-First Tasks Table
    const tasks = AISMM_CONTROLS.map(ctrl => {
      const ev = evaluations[ctrl.id];
      const status = ev?.status || 'not_implemented';

      let severity: 'Critical' | 'Warning' | 'Compliant' = 'Warning';
      if (status === 'implemented') severity = 'Compliant';
      else if (ctrl.level <= 2 || ['GOV', 'DAT', 'MOD', 'APP', 'CMP'].includes(ctrl.code)) severity = 'Critical';
      else severity = 'Warning';

      return {
        id: ctrl.id,
        severity,
        name: ctrl.name,
        category: ctrl.code,
        status: status === 'implemented' ? 'Implemented' : status === 'partially_implemented' ? 'Partially Met' : 'Open Gap',
        fix: ctrl.smartGuidance?.specific || 'Establish policy & verification.',
        artifact: ctrl.smartGuidance?.suggestedArtifacts?.[0] || 'Audit Log'
      };
    });

    const severityWeight = { Critical: 1, Warning: 2, Compliant: 3 };
    tasks.sort((a, b) => severityWeight[a.severity] - severityWeight[b.severity]);

    const tableBody = tasks.map(t => [
      t.id,
      t.severity.toUpperCase(),
      t.status,
      t.name,
      t.fix.length > 60 ? t.fix.substring(0, 58) + '...' : t.fix,
      t.artifact
    ]);

    autoTable(doc, {
      startY: 68,
      head: [['ID', 'Severity', 'Status', 'Control Name', 'Remediation Fix (Plain English)', 'Artifact (SHA-256)']],
      body: tableBody,
      theme: 'grid',
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 7,
        cellPadding: 2,
        textColor: [15, 23, 42]
      },
      columnStyles: {
        0: { cellWidth: 16, fontStyle: 'bold' },
        1: { cellWidth: 18 },
        2: { cellWidth: 20 },
        3: { cellWidth: 42 },
        4: { cellWidth: 50 },
        5: { cellWidth: 36 }
      },
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index === 1) {
          const val = data.cell.raw as string;
          if (val === 'CRITICAL') {
            data.cell.styles.textColor = [225, 29, 72]; // rose-600
            data.cell.styles.fontStyle = 'bold';
          } else if (val === 'WARNING') {
            data.cell.styles.textColor = [217, 119, 6]; // amber-600
            data.cell.styles.fontStyle = 'bold';
          } else {
            data.cell.styles.textColor = [16, 185, 129]; // emerald-600
            data.cell.styles.fontStyle = 'bold';
          }
        }
      },
      margin: { left: 14, right: 14 },
      pageBreak: 'auto'
    });

    doc.save(`Compliance_Audit_${company.replace(/\s+/g, '_')}_${timestamp.split(' ')[0]}.pdf`);
  }
}
