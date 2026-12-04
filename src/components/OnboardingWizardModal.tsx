import React, { useState } from 'react';
import { IndustrySector, OrganizationProfile, DeploymentType } from '../types';
import { INDUSTRY_SECTOR_PROFILES, getIndustryProfileByName } from '../data/industryProfiles';

interface OnboardingWizardModalProps {
  isOpen: boolean;
  onClose: (skipped: boolean) => void;
  onComplete: (config: {
    region: string;
    industry: IndustrySector;
    orgName: string;
    targetLevel: number;
    deploymentScope: DeploymentType;
  }) => void;
  currentProfile: OrganizationProfile;
}

export const REGION_OPTIONS = [
  {
    id: 'EU',
    name: 'European Union (EU)',
    frameworks: 'EU AI Act, GDPR, NIS2, ENISA AI Guidelines',
    badge: 'EU AI ACT MANDATORY'
  },
  {
    id: 'US_FED',
    name: 'United States - Federal',
    frameworks: 'NIST AI RMF 1.0, OMB M-24-10, Executive Order 14110',
    badge: 'NIST AI RMF'
  },
  {
    id: 'US_CA',
    name: 'United States - California / State Level',
    frameworks: 'CCPA/CPRA, California SB 1047, NY DFS Part 500',
    badge: 'CCPA & STATE GRC'
  },
  {
    id: 'APAC_SG',
    name: 'Asia-Pacific (APAC) & Singapore',
    frameworks: 'PDPC Model AI Governance Framework, MAS FEAT, Australian AI Ethics',
    badge: 'PDPC / MAS'
  },
  {
    id: 'GLOBAL_UK',
    name: 'United Kingdom & International Global',
    frameworks: 'ISO/IEC 42001 (AIMS), UK AISI Guidance, OECD AI Principles',
    badge: 'ISO 42001 GLOBAL'
  }
];

export const INDUSTRY_OPTIONS: IndustrySector[] = [
  'Banking & Financial Services',
  'Healthcare & Life Sciences',
  'Retail & E-Commerce',
  'SaaS & Enterprise Software',
  'Hotel',
  'Aviation',
  'Public Sector & Education'
];

export const OnboardingWizardModal: React.FC<OnboardingWizardModalProps> = ({
  isOpen,
  onClose,
  onComplete,
  currentProfile
}) => {
  const [selectedRegion, setSelectedRegion] = useState<string>(currentProfile.region || '');
  const [selectedIndustry, setSelectedIndustry] = useState<string>(currentProfile.industrySector || '');
  const [orgName, setOrgName] = useState<string>(currentProfile.orgName || 'Enterprise AI Systems Inc.');
  const [targetLevel, setTargetLevel] = useState<number>(currentProfile.targetCMMILevel || 3);
  const [deploymentScope, setDeploymentScope] = useState<DeploymentType>(currentProfile.deploymentScope || 'All');

  // Inline Validation errors
  const [errors, setErrors] = useState<{ region?: string; industry?: string }>({});

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { region?: string; industry?: string } = {};

    if (!selectedRegion) {
      newErrors.region = 'Please select your regulatory jurisdiction/region.';
    }
    if (!selectedIndustry) {
      newErrors.industry = 'Please select your primary industry sector.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onComplete({
      region: selectedRegion,
      industry: selectedIndustry as IndustrySector,
      orgName: orgName.trim() || 'Enterprise AI Systems Inc.',
      targetLevel,
      deploymentScope
    });
  };

  const handleSkip = () => {
    onClose(true);
  };

  const selectedSectorMeta = selectedIndustry ? getIndustryProfileByName(selectedIndustry as IndustrySector) : null;
  const selectedRegionMeta = REGION_OPTIONS.find(r => r.id === selectedRegion);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="bg-[var(--surface)] border border-indigo-500/40 rounded-[var(--radius)] w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6 text-[var(--ink)] relative"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wizard-title"
      >
        {/* Decorative Top Accent Bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-[var(--accent)] to-emerald-500 rounded-t-[var(--radius)]" />

        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-[var(--ink-faint)] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase">
                Guided Setup • Smart Defaults
              </span>
              <span className="text-xs font-mono text-[var(--ink-muted)]">Step 1 of 1</span>
            </div>
            <h2 id="wizard-title" className="text-xl sm:text-2xl font-syne font-extrabold text-[var(--ink)] mt-1 tracking-tight">
              Calibrate Your AI Compliance Posture
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-1">
              Select your operating jurisdiction and industry sector. The engine will automatically pre-configure statutory rules, CMMI maturity baselines, and risk thresholds.
            </p>
          </div>
          <button
            onClick={handleSkip}
            className="text-[var(--ink-muted)] hover:text-[var(--ink)] text-xs font-mono px-2 py-1 rounded hover:bg-[var(--surface-card)] transition"
            title="Skip wizard for now"
          >
            ✕
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Organization Name & Target Level Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
                Organization / Company Name
              </label>
              <input
                type="text"
                value={orgName}
                onChange={e => setOrgName(e.target.value)}
                placeholder="e.g. Acme Financial Group"
                className="w-full bg-[var(--surface-card)] border border-[var(--ink-faint)] rounded p-2 text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
                Target CMMI Maturity Level
              </label>
              <select
                value={targetLevel}
                onChange={e => setTargetLevel(parseInt(e.target.value, 10))}
                className="w-full bg-[var(--surface-card)] border border-[var(--ink-faint)] rounded p-2 text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] font-medium"
              >
                <option value={2}>Level 2 - Managed (Work-Unit Baselines)</option>
                <option value={3}>Level 3 - Defined (Enterprise Standardized)</option>
                <option value={4}>Level 4 - Quantitatively Managed (Statistical Controls)</option>
                <option value={5}>Level 5 - Optimizing (Continuous Self-Healing)</option>
              </select>
            </div>
          </div>

          {/* Region Dropdown Selection */}
          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
              Primary Regulatory Region / Jurisdiction <span className="text-rose-400">*</span>
            </label>
            <select
              value={selectedRegion}
              onChange={e => {
                setSelectedRegion(e.target.value);
                if (errors.region) setErrors(prev => ({ ...prev, region: undefined }));
              }}
              className={`w-full bg-[var(--surface-card)] border rounded p-2.5 text-xs text-[var(--ink)] focus:outline-none font-medium transition ${
                errors.region 
                  ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/30' 
                  : 'border-[var(--ink-faint)] focus:border-[var(--accent)]'
              }`}
            >
              <option value="">-- Select Your Region / Jurisdiction --</option>
              {REGION_OPTIONS.map(r => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.frameworks.split(',')[0]}...)
                </option>
              ))}
            </select>
            {errors.region && (
              <p className="text-[11px] text-rose-400 mt-1 flex items-center gap-1 font-mono">
                <span>⚠️</span>
                <span>{errors.region}</span>
              </p>
            )}
            {selectedRegionMeta && (
              <div className="mt-2 p-2.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-xs">
                <span className="font-semibold text-indigo-300">Statutory Baselines Applied: </span>
                <span className="text-slate-300">{selectedRegionMeta.frameworks}</span>
              </div>
            )}
          </div>

          {/* Industry Sector Dropdown Selection */}
          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
              Industry Sector <span className="text-rose-400">*</span>
            </label>
            <select
              value={selectedIndustry}
              onChange={e => {
                setSelectedIndustry(e.target.value);
                if (errors.industry) setErrors(prev => ({ ...prev, industry: undefined }));
              }}
              className={`w-full bg-[var(--surface-card)] border rounded p-2.5 text-xs text-[var(--ink)] focus:outline-none font-medium transition ${
                errors.industry 
                  ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/30' 
                  : 'border-[var(--ink-faint)] focus:border-[var(--accent)]'
              }`}
            >
              <option value="">-- Select Your Industry Sector --</option>
              {INDUSTRY_OPTIONS.map(ind => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
            {errors.industry && (
              <p className="text-[11px] text-rose-400 mt-1 flex items-center gap-1 font-mono">
                <span>⚠️</span>
                <span>{errors.industry}</span>
              </p>
            )}
            {selectedSectorMeta && (
              <div className="mt-2 p-2.5 rounded bg-[var(--surface-card)] border border-[var(--ink-faint)] text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--accent)]">{selectedSectorMeta.displayName}</span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-300">
                    Risk Tier: {selectedSectorMeta.riskTier}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">{selectedSectorMeta.tagline}</p>
                <div className="text-[10px] text-slate-400 font-mono">
                  Primary Threats: {selectedSectorMeta.primaryThreatVectors.slice(0, 3).join(', ')}
                </div>
              </div>
            )}
          </div>

          {/* Deployment Scope */}
          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
              Deployment Architecture Scope
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {(['All', 'Self-Hosted', 'PaaS', 'API/SaaS'] as DeploymentType[]).map(scope => (
                <button
                  type="button"
                  key={scope}
                  onClick={() => setDeploymentScope(scope)}
                  className={`p-2 rounded border text-center transition font-medium ${
                    deploymentScope === scope
                      ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)] font-bold'
                      : 'bg-[var(--surface-card)] border-[var(--ink-faint)] text-[var(--ink)] hover:border-slate-500'
                  }`}
                >
                  {scope}
                </button>
              ))}
            </div>
          </div>

          {/* Buttons Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[var(--ink-faint)]">
            <button
              type="button"
              onClick={handleSkip}
              className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] underline font-mono"
            >
              Skip for now
            </button>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2.5 rounded-[var(--radius)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-xs shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2"
              >
                <span>🚀</span>
                <span>Apply Smart Defaults & Complete</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
