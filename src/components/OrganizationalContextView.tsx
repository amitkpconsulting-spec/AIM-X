import React, { useState } from 'react';
import { 
  IndustrySector, 
  IndustrySectorRiskProfile, 
  OrganizationProfile, 
  DeploymentType,
  SectorRiskTier 
} from '../types';
import { INDUSTRY_SECTOR_PROFILES, getIndustryProfileByName } from '../data/industryProfiles';
import { AISMM_CATEGORIES } from '../data/controlsCatalog';

interface OrganizationalContextViewProps {
  profile: OrganizationProfile;
  setProfile: (profile: OrganizationProfile) => void;
  onInitiateNewAssessment: (
    industryName: IndustrySector, 
    options: {
      mode: 'tailored' | 'blank';
      orgName: string;
      assessorName: string;
      department: string;
      aiSystemName: string;
      aiSystemDescription: string;
      targetLevel: number;
      deploymentScope: DeploymentType;
      riskAppetite: 'Conservative' | 'Moderate' | 'Aggressive';
      regulatoryObligations: string[];
      primaryHostingModel: string;
    }
  ) => void;
  onNavigateToAssessment: () => void;
}

export const OrganizationalContextView: React.FC<OrganizationalContextViewProps> = ({
  profile,
  setProfile,
  onInitiateNewAssessment,
  onNavigateToAssessment
}) => {
  const currentIndustry = profile.industrySector || 'Banking & Financial Services';
  const [selectedIndustry, setSelectedIndustry] = useState<IndustrySector>(currentIndustry);
  const [isInitiateModalOpen, setIsInitiateModalOpen] = useState(false);
  const [activeDetailTab, setActiveDetailTab] = useState<'overview' | 'threats' | 'data-protection' | 'compliance' | 'workloads'>('overview');

  // Form state for custom profile edits
  const [formData, setFormData] = useState({
    orgName: profile.orgName || 'Enterprise AI Systems Inc.',
    assessorName: profile.assessorName || 'Lead AI Security Assessor',
    department: profile.department || 'Enterprise AI Governance & Risk Office',
    aiSystemName: profile.aiSystemName || 'Production GenAI & Predictive Platform',
    aiSystemDescription: profile.aiSystemDescription || 'Core enterprise foundation models, fine-tuned RAG agents, and automated decision engines.',
    targetCMMILevel: profile.targetCMMILevel || 4,
    deploymentScope: profile.deploymentScope || 'All',
    riskAppetite: profile.riskAppetite || 'Conservative',
    primaryHostingModel: profile.primaryHostingModel || 'Hybrid Cloud Enclaves & Private VPC',
    notes: profile.notes || ''
  });

  // Modal specific state
  const [initMode, setInitMode] = useState<'tailored' | 'blank'>('tailored');
  const [newRegInput, setNewRegInput] = useState('');
  const [customRegs, setCustomRegs] = useState<string[]>(
    profile.regulatoryObligations && profile.regulatoryObligations.length > 0
      ? profile.regulatoryObligations
      : getIndustryProfileByName(currentIndustry).regulatoryFrameworks.slice(0, 4)
  );

  const activeSectorProfile = getIndustryProfileByName(selectedIndustry);

  // Sync selection when user clicks a sector card
  const handleSelectSector = (sector: IndustrySector) => {
    setSelectedIndustry(sector);
    const sectorData = getIndustryProfileByName(sector);
    setCustomRegs(sectorData.regulatoryFrameworks.slice(0, 4));
    setFormData(prev => ({
      ...prev,
      targetCMMILevel: sectorData.defaultTargetLevel,
      deploymentScope: sectorData.recommendedScope
    }));
  };

  // Open modal with pre-filled recommendations
  const handleOpenInitiateModal = () => {
    setIsInitiateModalOpen(true);
  };

  // Confirm initiation of new assessment
  const handleConfirmInitiation = () => {
    onInitiateNewAssessment(selectedIndustry, {
      mode: initMode,
      orgName: formData.orgName,
      assessorName: formData.assessorName,
      department: formData.department,
      aiSystemName: formData.aiSystemName,
      aiSystemDescription: formData.aiSystemDescription,
      targetLevel: formData.targetCMMILevel,
      deploymentScope: formData.deploymentScope,
      riskAppetite: formData.riskAppetite,
      regulatoryObligations: customRegs,
      primaryHostingModel: formData.primaryHostingModel
    });
    setIsInitiateModalOpen(false);
  };

  // Save current profile settings directly without resetting assessment
  const handleSaveProfileDirectly = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile({
      ...profile,
      orgName: formData.orgName,
      assessorName: formData.assessorName,
      department: formData.department,
      aiSystemName: formData.aiSystemName,
      aiSystemDescription: formData.aiSystemDescription,
      targetCMMILevel: formData.targetCMMILevel,
      deploymentScope: formData.deploymentScope,
      riskAppetite: formData.riskAppetite,
      industrySector: selectedIndustry,
      regulatoryObligations: customRegs,
      primaryHostingModel: formData.primaryHostingModel,
      notes: formData.notes
    });
  };

  const handleAddRegulation = () => {
    if (newRegInput.trim() && !customRegs.includes(newRegInput.trim())) {
      setCustomRegs([...customRegs, newRegInput.trim()]);
      setNewRegInput('');
    }
  };

  const handleRemoveRegulation = (reg: string) => {
    setCustomRegs(customRegs.filter(r => r !== reg));
  };

  const getRiskBadgeColor = (tier: SectorRiskTier) => {
    switch (tier) {
      case 'Critical':
        return 'bg-rose-950/80 text-rose-300 border-rose-700/80';
      case 'High':
        return 'bg-orange-950/80 text-orange-300 border-orange-700/80';
      case 'High-Regulated':
        return 'bg-purple-950/80 text-purple-300 border-purple-700/80';
      case 'Moderate-High':
        return 'bg-amber-950/80 text-amber-300 border-amber-700/80';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn" id="organizational-context-view">
      {/* Top Banner: Organizational Context Overview */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full bg-indigo-950 text-indigo-300 border border-indigo-700/60 flex items-center gap-1.5">
                <span>🏛️</span>
                <span>Organizational Context & Sector Risk Profiles</span>
              </span>
              <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${getRiskBadgeColor(activeSectorProfile.riskTier)}`}>
                Risk Tier: {activeSectorProfile.riskTier}
              </span>
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                Active Assessment: {profile.industrySector || 'Banking & Financial Services'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Industry Risk Profile & AI Governance Baseline
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Tailor your CSA-AISMM and CMMI v3.0 compliance posture to your sector’s exact regulatory standards, primary AI threat vectors, data protection obligations, and target maturity gates.
            </p>
          </div>

          {/* Major CTA Button: Initiate New Assessment */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 min-w-[280px]">
            <button
              onClick={handleOpenInitiateModal}
              className="w-full px-5 py-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-emerald-600 hover:from-indigo-500 hover:via-purple-500 hover:to-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 transition-all flex items-center justify-center gap-2 group transform active:scale-98"
              id="initiate-assessment-main-btn"
            >
              <span className="text-lg group-hover:rotate-12 transition-transform">⚡</span>
              <span>Initiate Assessment for {activeSectorProfile.displayName.split(' ')[0]}</span>
            </button>

            <button
              onClick={onNavigateToAssessment}
              className="w-full px-4 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white font-medium text-xs rounded-xl border border-slate-700 transition flex items-center justify-center gap-1.5"
              id="view-current-assessment-btn"
            >
              <span>📋</span>
              <span>View Current Active Assessment ({profile.orgName})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section 1: Industry Sector Risk Profile Cards (7 Sectors) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span>🌐</span>
              <span>Select Industry Sector Profile</span>
            </h2>
            <p className="text-xs text-slate-400">
              Click any sector to inspect its threat vectors, regulatory mandates, and recommended CMMI baseline.
            </p>
          </div>
          <span className="text-xs text-indigo-400 font-medium">
            7 Sector Profiles Available
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" id="industry-sectors-grid">
          {INDUSTRY_SECTOR_PROFILES.map(sec => {
            const isSelected = selectedIndustry === sec.name;
            const isCurrentActive = profile.industrySector === sec.name;

            return (
              <div
                key={sec.id}
                onClick={() => handleSelectSector(sec.name)}
                className={`relative rounded-xl p-4 cursor-pointer transition-all duration-200 flex flex-col justify-between border ${
                  isSelected
                    ? 'bg-slate-900 border-indigo-500 shadow-lg shadow-indigo-950/60 ring-2 ring-indigo-500/30'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                }`}
                id={`sector-card-${sec.id}`}
              >
                {/* Active Assessment Ribbon */}
                {isCurrentActive && (
                  <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/90 border border-emerald-600 text-[10px] font-bold text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Active</span>
                  </div>
                )}

                <div className="space-y-3">
                  {/* Icon & Name */}
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl shrink-0 shadow">
                      {sec.icon}
                    </div>
                    <div className="min-w-0 pr-12">
                      <h3 className="text-sm font-bold text-white tracking-tight truncate">
                        {sec.displayName}
                      </h3>
                      <span className={`inline-block mt-0.5 px-2 py-0.2 text-[10px] font-semibold rounded border ${getRiskBadgeColor(sec.riskTier)}`}>
                        {sec.riskTier} Risk
                      </span>
                    </div>
                  </div>

                  {/* Tagline */}
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {sec.tagline}
                  </p>

                  {/* Key Metrics Chips */}
                  <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px]">
                    <div className="bg-slate-950/60 rounded px-2 py-1 border border-slate-800/80">
                      <span className="text-slate-500 block text-[9px] uppercase font-semibold">Recommended Target</span>
                      <span className="font-bold text-amber-400">Level {sec.defaultTargetLevel}</span>
                    </div>
                    <div className="bg-slate-950/60 rounded px-2 py-1 border border-slate-800/80">
                      <span className="text-slate-500 block text-[9px] uppercase font-semibold">Deployment Scope</span>
                      <span className="font-semibold text-slate-300 truncate block">{sec.recommendedScope}</span>
                    </div>
                  </div>

                  {/* Priority Category Codes */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase block">Priority AISMM Categories</span>
                    <div className="flex flex-wrap gap-1">
                      {sec.priorityCategoryCodes.slice(0, 5).map(code => (
                        <span 
                          key={code} 
                          className="px-1.5 py-0.5 bg-slate-800 text-indigo-300 border border-indigo-900/60 text-[10px] font-mono font-semibold rounded"
                        >
                          {code}
                        </span>
                      ))}
                      {sec.priorityCategoryCodes.length > 5 && (
                        <span className="text-[10px] text-slate-500 self-center">
                          +{sec.priorityCategoryCodes.length - 5}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Selection Button */}
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className={`font-semibold ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`}>
                    {isSelected ? '✓ Selected Profile' : 'Inspect Profile →'}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedIndustry(sec.name);
                      setIsInitiateModalOpen(true);
                    }}
                    className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[11px] font-semibold transition"
                    title={`Initiate new assessment using ${sec.displayName}`}
                  >
                    Initiate
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: Deep Sector Risk Analysis & Governance Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl" id="sector-deep-dive-panel">
        {/* Header with Selected Sector */}
        <div className="bg-slate-950/80 border-b border-slate-800 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{activeSectorProfile.icon}</span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">
                  {activeSectorProfile.displayName} — Sector Risk Profile
                </h3>
                <span className={`px-2 py-0.5 text-xs font-semibold rounded border ${getRiskBadgeColor(activeSectorProfile.riskTier)}`}>
                  {activeSectorProfile.riskTier}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Detailed threat vectors, regulatory controls, and AI data protection requirements.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenInitiateModal}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg shadow transition flex items-center gap-1.5"
            >
              <span>⚡</span>
              <span>Launch Assessment with this Profile</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation for Sector Deep-Dive */}
        <div className="flex border-b border-slate-800 px-4 bg-slate-900/60 overflow-x-auto no-scrollbar gap-1">
          <button
            onClick={() => setActiveDetailTab('overview')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition flex items-center gap-1.5 ${
              activeDetailTab === 'overview'
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>📊</span>
            <span>Profile Overview</span>
          </button>
          <button
            onClick={() => setActiveDetailTab('threats')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition flex items-center gap-1.5 ${
              activeDetailTab === 'threats'
                ? 'border-rose-500 text-rose-400 bg-rose-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>🛡️</span>
            <span>Primary AI Threat Vectors ({activeSectorProfile.primaryThreatVectors.length})</span>
          </button>
          <button
            onClick={() => setActiveDetailTab('data-protection')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition flex items-center gap-1.5 ${
              activeDetailTab === 'data-protection'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>🔒</span>
            <span>AI Data Protection & Privacy</span>
          </button>
          <button
            onClick={() => setActiveDetailTab('compliance')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition flex items-center gap-1.5 ${
              activeDetailTab === 'compliance'
                ? 'border-purple-500 text-purple-400 bg-purple-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>⚖️</span>
            <span>Regulatory Standards ({activeSectorProfile.regulatoryFrameworks.length})</span>
          </button>
          <button
            onClick={() => setActiveDetailTab('workloads')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition flex items-center gap-1.5 ${
              activeDetailTab === 'workloads'
                ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>⚙️</span>
            <span>Typical AI Workloads & CMMI</span>
          </button>
        </div>

        {/* Tab Content Panes */}
        <div className="p-6">
          {/* TAB 1: OVERVIEW */}
          {activeDetailTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-1.5">
                  <span className="text-xs text-slate-400 font-medium">Recommended CMMI Staged Target</span>
                  <div className="text-xl font-bold text-amber-400">
                    Level {activeSectorProfile.defaultTargetLevel}
                    <span className="text-xs text-slate-400 font-normal ml-2">
                      {activeSectorProfile.defaultTargetLevel === 5 ? '(Optimizing)' : activeSectorProfile.defaultTargetLevel === 4 ? '(Quantitatively Managed)' : '(Defined)'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Mandated minimum process capability for enterprise attestation.
                  </p>
                </div>

                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-1.5">
                  <span className="text-xs text-slate-400 font-medium">Recommended Deployment Scope</span>
                  <div className="text-xl font-bold text-indigo-400">
                    {activeSectorProfile.recommendedScope}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Architectural isolation boundary recommended for this threat level.
                  </p>
                </div>

                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-1.5">
                  <span className="text-xs text-slate-400 font-medium">Sector Risk Tier</span>
                  <div className="text-xl font-bold text-rose-400">
                    {activeSectorProfile.riskTier}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Calculated from regulatory penalty severity, safety criticality, and data sensitivity.
                  </p>
                </div>
              </div>

              {/* Priority Category Breakdown */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>🎯</span>
                  <span>Priority AISMM Categories for {activeSectorProfile.displayName}</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {activeSectorProfile.priorityCategoryCodes.map(code => {
                    const meta = AISMM_CATEGORIES.find(c => c.code === code);
                    return (
                      <div key={code} className="bg-slate-950/50 border border-slate-800 rounded-lg p-3 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-indigo-300 text-xs px-2 py-0.5 bg-indigo-950/80 rounded border border-indigo-800">
                            {code}
                          </span>
                          <span className="text-[10px] text-slate-500 font-medium">
                            {meta?.domain || 'Core'} Domain
                          </span>
                        </div>
                        <h5 className="text-xs font-semibold text-slate-200">{meta?.name || code}</h5>
                        <p className="text-[11px] text-slate-400 line-clamp-2">{meta?.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Key Risk Factors Summary */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>⚠️</span>
                  <span>Key AI Risk Factors & Mitigation Controls</span>
                </h4>
                <div className="space-y-2.5">
                  {activeSectorProfile.keyRiskFactors.map((risk, i) => (
                    <div key={i} className="bg-slate-950/60 border border-slate-800/90 rounded-xl p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{risk.title}</span>
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                          risk.impact === 'Critical' ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                        }`}>
                          {risk.impact} Impact
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{risk.description}</p>
                      <div className="text-xs text-emerald-400/90 bg-emerald-950/30 border border-emerald-900/40 rounded p-2 flex items-start gap-1.5">
                        <span className="font-bold text-emerald-400">Mitigation:</span>
                        <span>{risk.mitigation}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: THREAT VECTORS */}
          {activeDetailTab === 'threats' && (
            <div className="space-y-4">
              <div className="bg-rose-950/20 border border-rose-900/40 rounded-xl p-4 text-xs text-rose-200">
                <p className="font-semibold text-rose-300 mb-1">Sector Threat Matrix (MITRE ATLAS & OWASP LLM Top 10 Aligned)</p>
                These threat vectors represent the highest probability and impact attack surfaces specifically targeted against {activeSectorProfile.displayName} deployments.
              </div>

              <div className="space-y-3">
                {activeSectorProfile.primaryThreatVectors.map((threat, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-start gap-3 bg-slate-950/70 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition"
                  >
                    <div className="w-7 h-7 rounded-full bg-rose-950 text-rose-400 border border-rose-800 flex items-center justify-center font-bold text-xs shrink-0">
                      {idx + 1}
                    </div>
                    <div className="space-y-1 flex-1">
                      <h4 className="text-xs font-bold text-slate-100">{threat}</h4>
                      <p className="text-[11px] text-slate-400">
                        Mapped to CSA AISMM Structural & Procedural controls with continuous monitoring requirements.
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: AI DATA PROTECTION & PRIVACY */}
          {activeDetailTab === 'data-protection' && (
            <div className="space-y-4">
              <div className="bg-amber-950/20 border border-amber-900/40 rounded-xl p-4 text-xs text-amber-200">
                <p className="font-semibold text-amber-300 mb-1">AI Data Protection & Privacy Governance for {activeSectorProfile.displayName}</p>
                Automated AI decisioning and LLM training require structured data protection safeguards and zero-loss handling to protect customer, employee, and citizen rights.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeSectorProfile.dataProtectionConsiderations.map((item, idx) => (
                  <div key={idx} className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold text-indigo-300">{item.area}</span>
                      <span className="text-[10px] uppercase font-semibold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
                        Protection Mandate
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 font-semibold uppercase block">Risk Concern</span>
                      <p className="text-xs text-slate-300 mt-0.5">{item.concern}</p>
                    </div>
                    <div className="bg-slate-900/90 rounded p-2 border border-slate-800 text-xs text-emerald-300">
                      <span className="font-semibold block text-[10px] text-emerald-400 uppercase">Compliance Requirement</span>
                      {item.requirement}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: COMPLIANCE & REGULATORY FRAMEWORKS */}
          {activeDetailTab === 'compliance' && (
            <div className="space-y-4">
              <div className="bg-purple-950/20 border border-purple-900/40 rounded-xl p-4 text-xs text-purple-200">
                <p className="font-semibold text-purple-300 mb-1">Regulatory & Supervisory Standards</p>
                Compliance obligations governing algorithmic fairness, data retention, safety certification, and model validation.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeSectorProfile.regulatoryFrameworks.map((reg, idx) => (
                  <div key={idx} className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5 flex items-start gap-3">
                    <span className="text-lg">⚖️</span>
                    <div>
                      <h5 className="text-xs font-bold text-slate-200">{reg}</h5>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Attestation evidence required in CMMI Process Area CMP & PPQA.
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: WORKLOADS & CMMI PROCESS GUIDANCE */}
          {activeDetailTab === 'workloads' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>⚙️</span>
                  <span>Typical AI Workloads & Architecture Patterns</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeSectorProfile.sampleWorkloads.map((workload, idx) => (
                    <div key={idx} className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 flex items-center gap-2.5">
                      <span className="text-indigo-400 font-bold text-xs">#{idx + 1}</span>
                      <span className="text-xs font-medium text-slate-200">{workload}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-2">
                <h4 className="text-xs font-bold text-amber-300 flex items-center gap-1.5 uppercase tracking-wider">
                  <span>📐</span>
                  <span>CMMI v3.0 Appraisal & Audit Guidance</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed font-mono">
                  {activeSectorProfile.cmmiGuidanceNotes}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 3: Organizational Profile & Governance Metadata Editor */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6" id="org-profile-editor">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>🏢</span>
              <span>Organization & System Governance Details</span>
            </h3>
            <p className="text-xs text-slate-400">
              Configure organizational metadata attached to formal audit exports, reports, and SHA-256 evidence logs.
            </p>
          </div>
          <span className="text-xs text-emerald-400 font-semibold px-2.5 py-1 rounded bg-emerald-950/80 border border-emerald-800/80">
            Auto-Synced with SQLite Engine
          </span>
        </div>

        <form onSubmit={handleSaveProfileDirectly} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Organization / Enterprise Name
              </label>
              <input
                type="text"
                value={formData.orgName}
                onChange={e => setFormData({ ...formData, orgName: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                placeholder="e.g. Acme Financial Group"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Lead Assessor Name & Title
              </label>
              <input
                type="text"
                value={formData.assessorName}
                onChange={e => setFormData({ ...formData, assessorName: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                placeholder="e.g. Lead CMMI / AI Security Assessor"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Department / Governance Unit
              </label>
              <input
                type="text"
                value={formData.department}
                onChange={e => setFormData({ ...formData, department: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                placeholder="e.g. Enterprise AI Risk Office"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Primary AI System / Model Scope
              </label>
              <input
                type="text"
                value={formData.aiSystemName}
                onChange={e => setFormData({ ...formData, aiSystemName: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                placeholder="e.g. Production RAG & Credit Scoring LLM"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Risk Appetite Stance
              </label>
              <select
                value={formData.riskAppetite}
                onChange={e => setFormData({ ...formData, riskAppetite: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="Conservative">Conservative (Strict Zero-Trust & Air-Gapped)</option>
                <option value="Moderate">Moderate (Controlled PaaS & API Gateways)</option>
                <option value="Aggressive">Aggressive (Rapid Pilot / Innovation Focus)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Primary Hosting & Infrastructure Model
              </label>
              <input
                type="text"
                value={formData.primaryHostingModel}
                onChange={e => setFormData({ ...formData, primaryHostingModel: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                placeholder="e.g. AWS Nitro Enclaves + Private VPC"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              AI System Description & Scope of Workload
            </label>
            <textarea
              value={formData.aiSystemDescription}
              onChange={e => setFormData({ ...formData, aiSystemDescription: e.target.value })}
              rows={2}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              placeholder="Describe the model architectures, training datasets, deployment boundaries, and end-user personas."
            />
          </div>

          {/* Regulatory Obligations Tags */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-300">
              Active Regulatory & Compliance Frameworks
            </label>
            <div className="flex flex-wrap gap-2 items-center">
              {customRegs.map(reg => (
                <span
                  key={reg}
                  className="px-2.5 py-1 bg-slate-950 border border-slate-800 text-indigo-300 rounded-lg text-xs flex items-center gap-1.5"
                >
                  <span>⚖️ {reg}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveRegulation(reg)}
                    className="text-slate-500 hover:text-rose-400 font-bold ml-1"
                  >
                    ×
                  </button>
                </span>
              ))}
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={newRegInput}
                  onChange={e => setNewRegInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddRegulation())}
                  placeholder="Add custom regulation..."
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 w-48"
                />
                <button
                  type="button"
                  onClick={handleAddRegulation}
                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 rounded border border-slate-700"
                >
                  + Add
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg shadow transition"
              id="save-context-btn"
            >
              💾 Save Profile Context to SQLite
            </button>
          </div>
        </form>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: INITIATE NEW ASSESSMENT CONFIRMATION & BASELINE SELECTION */}
      {/* ========================================================================= */}
      {isInitiateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 animate-scaleUp">
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-2xl">
                  {activeSectorProfile.icon}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Initiate New Assessment: {activeSectorProfile.displayName}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Configure your assessment parameters and baseline posture.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsInitiateModalOpen(false)}
                className="text-slate-400 hover:text-white text-xl font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Baseline Initialization Mode Selection */}
              <div className="space-y-2">
                <label className="font-bold text-slate-200 block">
                  Select Initial Assessment Baseline
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    onClick={() => setInitMode('tailored')}
                    className={`p-3.5 rounded-xl border cursor-pointer transition ${
                      initMode === 'tailored'
                        ? 'bg-indigo-950/60 border-indigo-500 text-indigo-200 ring-1 ring-indigo-500'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white text-xs">
                        ⚡ Industry-Tailored Baseline (Recommended)
                      </span>
                      {initMode === 'tailored' && <span className="text-indigo-400 font-bold">✓</span>}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Pre-evaluates foundational controls and marks priority {activeSectorProfile.displayName} categories with realistic implementation statuses and compliance notes.
                    </p>
                  </div>

                  <div
                    onClick={() => setInitMode('blank')}
                    className={`p-3.5 rounded-xl border cursor-pointer transition ${
                      initMode === 'blank'
                        ? 'bg-indigo-950/60 border-indigo-500 text-indigo-200 ring-1 ring-indigo-500'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white text-xs">
                        📄 Blank Audit Slate
                      </span>
                      {initMode === 'blank' && <span className="text-indigo-400 font-bold">✓</span>}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Initializes all 110 controls to <span className="text-rose-400 font-mono">Not Implemented</span>, ready for a completely fresh auditor evaluation.
                    </p>
                  </div>
                </div>
              </div>

              {/* Summary of Configuration Parameters */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
                <span className="font-bold text-slate-300 block text-[11px] uppercase tracking-wider">
                  Assessment Scope Summary
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-500 block text-[10px]">Industry Sector:</span>
                    <span className="font-semibold text-slate-200">{activeSectorProfile.displayName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Target CMMI Level:</span>
                    <span className="font-bold text-amber-400">Level {formData.targetCMMILevel}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Deployment Scope:</span>
                    <span className="font-semibold text-indigo-300">{formData.deploymentScope}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Risk Tier:</span>
                    <span className="font-semibold text-rose-400">{activeSectorProfile.riskTier}</span>
                  </div>
                </div>
              </div>

              <div className="bg-amber-950/30 border border-amber-800/50 rounded-lg p-3 text-amber-300 text-[11px] flex items-start gap-2">
                <span>⚠️</span>
                <span>
                  Initiating a new assessment will replace your active evaluations with the chosen {activeSectorProfile.displayName} baseline. Your evidence files in the SQLite vault remain intact.
                </span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsInitiateModalOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmInitiation}
                className="px-5 py-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white text-xs font-bold rounded-lg shadow-lg transition"
                id="confirm-initiate-assessment-btn"
              >
                Confirm & Launch Assessment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
