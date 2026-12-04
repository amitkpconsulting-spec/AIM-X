import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  OrganizationProfile, 
  ControlEvaluation, 
  EvidenceArtifact,
  IndustrySector,
  DeploymentType
} from './types';
import { StorageService } from './src/services/storageService';
import { ScoringService } from './src/services/scoringService';
import { EvidenceService } from './src/services/evidenceService';
import { ThemeService } from './src/services/themeService';
import { ActiveTab } from './src/components/NavigationHeader';
import { DashboardView } from './src/components/DashboardView';
import { AssessmentView } from './src/components/AssessmentView';
import { CatalogExplorer } from './src/components/CatalogExplorer';
import { GapAnalysisView } from './src/components/GapAnalysisView';
import { EvidenceLocker } from './src/components/EvidenceLocker';
import { AuditReportModal } from './src/components/AuditReportModal';
import { ServerHealthConsole } from './src/components/ServerHealthConsole';
import { OrganizationalContextView } from './src/components/OrganizationalContextView';
import { AiGovernanceView } from './src/components/AiGovernanceView';
import { OnboardingWizardModal } from './src/components/OnboardingWizardModal';
import { ActivityLogModal } from './src/components/ActivityLogModal';
import { ActivityLogService } from './src/services/activityLogService';
import { SkoteSidebar } from './src/components/SkoteSidebar';
import { SkoteTopbar } from './src/components/SkoteTopbar';
import { SkotePageHeader } from './src/components/SkotePageHeader';
import { SkoteFooter } from './src/components/SkoteFooter';
import { ExecutivePresentationModal } from './src/components/ExecutivePresentationModal';
import { NistQuickWinsModal } from './src/components/NistQuickWinsModal';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [profile, setProfile] = useState<OrganizationProfile>(() => StorageService.loadProfile());
  const [evaluations, setEvaluations] = useState<Record<string, ControlEvaluation>>(() => StorageService.loadEvaluations());
  const [artifacts, setArtifacts] = useState<EvidenceArtifact[]>(() => EvidenceService.loadArtifacts());
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isExecutiveDeckOpen, setIsExecutiveDeckOpen] = useState(false);
  const [isNistQuickWinsOpen, setIsNistQuickWinsOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [preSelectedControlForEvidence, setPreSelectedControlForEvidence] = useState<string | undefined>();
  const [notification, setNotification] = useState<string | null>(null);

  // Epic 1 & 4: Onboarding Wizard & Activity Log State
  const [isWizardOpen, setIsWizardOpen] = useState<boolean>(() => {
    return localStorage.getItem('aismm_onboarding_completed') !== 'true';
  });
  const [isActivityLogOpen, setIsActivityLogOpen] = useState<boolean>(false);

  // Initialize theme engine
  useEffect(() => {
    ThemeService.applyToDOM();
  }, []);

  // Sync initial state from SQLite backend upon mount
  useEffect(() => {
    const syncFromDB = async () => {
      try {
        const [dbProfile, dbEvals, dbArtifacts] = await Promise.all([
          StorageService.fetchProfileFromDB(),
          StorageService.fetchEvaluationsFromDB(),
          EvidenceService.fetchArtifactsFromDB()
        ]);
        if (dbProfile) setProfile(dbProfile);
        if (dbEvals && Object.keys(dbEvals).length > 0) setEvaluations(dbEvals);
        if (dbArtifacts && dbArtifacts.length > 0) setArtifacts(dbArtifacts);
      } catch (err) {
        console.warn('Initial SQLite backend sync warning:', err);
      }
    };
    syncFromDB();
  }, []);

  // Auto-persist profile and evaluations on change
  useEffect(() => {
    StorageService.saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    StorageService.saveEvaluations(evaluations);
  }, [evaluations]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // Update evaluation
  const handleUpdateEvaluation = useCallback((controlId: string, updates: Partial<ControlEvaluation>) => {
    setEvaluations(prev => {
      const existing = prev[controlId] || { controlId, status: 'not_implemented' };
      const nextEval = {
        ...existing,
        ...updates
      };
      StorageService.updateEvaluation(controlId, nextEval);
      return {
        ...prev,
        [controlId]: nextEval
      };
    });
  }, []);

  // Upload artifact
  const handleUploadArtifact = async (file: File, controlId?: string, notes?: string) => {
    await EvidenceService.registerFile(file, controlId, notes);
    const updated = await EvidenceService.fetchArtifactsFromDB();
    setArtifacts(updated);
    showNotification(`Artifact "${file.name}" cryptographically hashed & stored in SQLite!`);
  };

  // Delete artifact
  const handleDeleteArtifact = async (id: string) => {
    EvidenceService.deleteArtifact(id);
    const updated = await EvidenceService.fetchArtifactsFromDB();
    setArtifacts(updated);
    showNotification('Artifact removed from SQLite vault.');
  };

  // Evidence counts per control
  const evidenceCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    artifacts.forEach(art => {
      if (art.controlId) {
        counts[art.controlId] = (counts[art.controlId] || 0) + 1;
      }
    });
    return counts;
  }, [artifacts]);

  // Dynamic Staged & Continuous Maturity Scores
  const maturityResult = useMemo(() => {
    return ScoringService.calculateMaturity(
      evaluations,
      profile.targetCMMILevel,
      profile.deploymentScope
    );
  }, [evaluations, profile.targetCMMILevel, profile.deploymentScope]);

  // Dynamic Gap Analysis & SMART Roadmap
  const gaps = useMemo(() => {
    return ScoringService.generateGapAnalysis(
      evaluations,
      profile.targetCMMILevel,
      profile.deploymentScope
    );
  }, [evaluations, profile.targetCMMILevel, profile.deploymentScope]);

  // Export full JSON
  const handleExportJSON = async () => {
    const jsonStr = await StorageService.exportFullAssessmentJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AISMM_Assessment_${profile.orgName.replace(/\s+/g, '_')}_${profile.assessmentDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Full assessment JSON exported successfully from SQLite!');
  };

  // Import JSON
  const handleImportJSON = async (file: File) => {
    try {
      const text = await file.text();
      const ok = await StorageService.importAssessmentJSON(text);
      if (ok) {
        const [dbProfile, dbEvals, dbArtifacts] = await Promise.all([
          StorageService.fetchProfileFromDB(),
          StorageService.fetchEvaluationsFromDB(),
          EvidenceService.fetchArtifactsFromDB()
        ]);
        setProfile(dbProfile);
        setEvaluations(dbEvals);
        setArtifacts(dbArtifacts);
        showNotification('Assessment data imported into SQLite successfully!');
      } else {
        showNotification('Invalid assessment JSON file format. Please verify schema.');
      }
    } catch (e) {
      showNotification('Error parsing uploaded JSON file.');
    }
  };

  // Navigate to evidence locker with preselected control
  const handleLinkEvidenceFromControl = (controlId: string) => {
    setPreSelectedControlForEvidence(controlId);
    setActiveTab('evidence');
  };

  // Refresh parent state if database reset in health console
  const handleRefreshParentData = async () => {
    const [dbProfile, dbEvals, dbArtifacts] = await Promise.all([
      StorageService.fetchProfileFromDB(),
      StorageService.fetchEvaluationsFromDB(),
      EvidenceService.fetchArtifactsFromDB()
    ]);
    setProfile(dbProfile);
    setEvaluations(dbEvals);
    setArtifacts(dbArtifacts);
    showNotification('Assessment workspace synced with SQLite baseline.');
  };

  // Initiate New Assessment depending on Industry Profile
  const handleInitiateNewAssessment = async (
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
  ) => {
    const updatedProfile: OrganizationProfile = {
      orgName: options.orgName || profile.orgName,
      assessorName: options.assessorName || profile.assessorName,
      assessmentDate: new Date().toISOString().split('T')[0],
      deploymentScope: options.deploymentScope,
      targetCMMILevel: options.targetLevel,
      industrySector: industryName,
      department: options.department,
      aiSystemName: options.aiSystemName,
      aiSystemDescription: options.aiSystemDescription,
      riskAppetite: options.riskAppetite,
      regulatoryObligations: options.regulatoryObligations,
      primaryHostingModel: options.primaryHostingModel,
      notes: profile.notes || ''
    };

    // Generate evaluations according to industry sector and mode
    const updatedEvals = StorageService.generateIndustryEvaluations(industryName, options.mode);

    // Save and sync
    setProfile(updatedProfile);
    setEvaluations(updatedEvals);
    StorageService.saveProfile(updatedProfile);
    StorageService.saveEvaluations(updatedEvals);

    showNotification(`Successfully initiated new assessment for "${industryName}" (${options.mode === 'tailored' ? 'Tailored Baseline' : 'Blank Slate'})!`);
    setActiveTab('assessment');
  };

  // Epic 1: Complete Setup Wizard
  const handleCompleteWizard = (config: {
    region: string;
    industry: IndustrySector;
    orgName: string;
    targetLevel: number;
    deploymentScope: DeploymentType;
  }) => {
    localStorage.setItem('aismm_onboarding_completed', 'true');
    const updatedProfile: OrganizationProfile = {
      ...profile,
      orgName: config.orgName,
      region: config.region,
      industrySector: config.industry,
      targetCMMILevel: config.targetLevel,
      deploymentScope: config.deploymentScope,
      onboardingCompleted: true
    };
    const tailoredEvals = StorageService.generateIndustryEvaluations(config.industry, 'tailored');
    setProfile(updatedProfile);
    setEvaluations(tailoredEvals);
    StorageService.saveProfile(updatedProfile);
    StorageService.saveEvaluations(tailoredEvals);

    ActivityLogService.logActivity(
      updatedProfile.assessorName || 'Lead AI Security Assessor',
      'Completed Onboarding Setup Wizard',
      `Applied ${config.industry} & ${config.region} smart baseline defaults`,
      'Compliant',
      `Target CMMI Level ${config.targetLevel} calibrated.`
    );

    setIsWizardOpen(false);
    showNotification(`Smart compliance baseline applied for ${config.industry} (${config.region})!`);
  };

  const handleSkipWizard = () => {
    setIsWizardOpen(false);
    showNotification('Setup skipped. You can configure region & industry settings anytime from the dashboard.');
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex font-sans w-full overflow-x-hidden" id="skote-app-root">
      {/* Skote Left Sidebar */}
      <SkoteSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        criticalGapsCount={gaps.filter(g => g.gapSeverity === 'Critical').length}
        evidenceCount={artifacts.length}
        onOpenExecutiveDeck={() => setIsExecutiveDeckOpen(true)}
        onOpenReportModal={() => setIsReportOpen(true)}
        onOpenActivityLog={() => setIsActivityLogOpen(true)}
        onOpenWizard={() => setIsWizardOpen(true)}
        onOpenNistQuickWins={() => setIsNistQuickWinsOpen(true)}
        dbStatus="online"
      />

      {/* Skote Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        {/* Skote Top Navigation Bar */}
        <SkoteTopbar
          onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          isSidebarCollapsed={isSidebarCollapsed}
          profile={profile}
          setProfile={setProfile}
          criticalGapsCount={gaps.filter(g => g.gapSeverity === 'Critical').length}
          onOpenExecutiveDeck={() => setIsExecutiveDeckOpen(true)}
          onOpenReportModal={() => setIsReportOpen(true)}
          onOpenActivityLog={() => setIsActivityLogOpen(true)}
          onExportJSON={handleExportJSON}
          onImportJSON={handleImportJSON}
          onNavigateToTab={(tab: ActiveTab) => setActiveTab(tab)}
          onOpenNistQuickWins={() => setIsNistQuickWinsOpen(true)}
        />

        {/* Temporary Toast Notification */}
        {notification && (
          <div className="fixed bottom-5 right-5 z-50 bg-[var(--primary)] text-[var(--primary-foreground)] px-4 py-2.5 rounded-lg shadow-2xl font-mono text-xs font-bold animate-slideUp flex items-center gap-2 border border-white/20">
            <span>✨</span>
            <span>{notification}</span>
          </div>
        )}

        {/* Skote Page Body Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-[var(--background)]">
          <SkotePageHeader
            activeTab={activeTab}
            onOpenExecutiveDeck={() => setIsExecutiveDeckOpen(true)}
            onOpenReportModal={() => setIsReportOpen(true)}
            onOpenActivityLog={() => setIsActivityLogOpen(true)}
            onNavigateToTab={(tab: ActiveTab) => setActiveTab(tab)}
            onOpenNistQuickWins={() => setIsNistQuickWinsOpen(true)}
          />
        {activeTab === 'dashboard' && (
          <DashboardView
            maturityResult={maturityResult}
            profile={profile}
            setProfile={setProfile}
            gaps={gaps}
            evaluations={evaluations}
            onNavigateToAssessment={() => setActiveTab('assessment')}
            onNavigateToGaps={() => setActiveTab('gaps')}
            onNavigateToEvidence={() => setActiveTab('evidence')}
            onNavigateToOrgContext={() => setActiveTab('orgContext')}
            evidenceCount={artifacts.length}
            onOpenReportModal={() => setIsReportOpen(true)}
            onNavigateToGovernance={() => setActiveTab('governance')}
            onOpenWizard={() => setIsWizardOpen(true)}
            onOpenActivityLog={() => setIsActivityLogOpen(true)}
            onUpdateEvaluation={handleUpdateEvaluation}
            showNotification={showNotification}
            onOpenNistQuickWins={() => setIsNistQuickWinsOpen(true)}
          />
        )}

        {activeTab === 'orgContext' && (
          <OrganizationalContextView
            profile={profile}
            setProfile={setProfile}
            onInitiateNewAssessment={handleInitiateNewAssessment}
            onNavigateToAssessment={() => setActiveTab('assessment')}
          />
        )}

        {activeTab === 'assessment' && (
          <AssessmentView
            evaluations={evaluations}
            onUpdateEvaluation={handleUpdateEvaluation}
            deploymentScope={profile.deploymentScope}
            industrySector={profile.industrySector}
            onLinkEvidenceModal={handleLinkEvidenceFromControl}
            onNavigateToHealth={() => setActiveTab('health')}
            evidenceArtifactsCount={evidenceCounts}
            showNotification={showNotification}
          />
        )}

        {activeTab === 'governance' && (
          <AiGovernanceView
            profile={profile}
            evaluations={evaluations}
            onNavigateToEvidence={handleLinkEvidenceFromControl}
            onNavigateToCatalog={() => setActiveTab('catalog')}
            showNotification={showNotification}
          />
        )}

        {activeTab === 'catalog' && (
          <CatalogExplorer />
        )}

        {activeTab === 'gaps' && (
          <GapAnalysisView
            gaps={gaps}
            targetLevel={profile.targetCMMILevel}
            onNavigateToAssessment={() => setActiveTab('assessment')}
            onOpenNistQuickWins={() => setIsNistQuickWinsOpen(true)}
          />
        )}

        {activeTab === 'evidence' && (
          <EvidenceLocker
            artifacts={artifacts}
            onUploadArtifact={handleUploadArtifact}
            onDeleteArtifact={handleDeleteArtifact}
            preSelectedControlId={preSelectedControlForEvidence}
            onClearPreSelectedControl={() => setPreSelectedControlForEvidence(undefined)}
          />
        )}

        {activeTab === 'health' && (
          <ServerHealthConsole
            onRefreshParentData={handleRefreshParentData}
          />
        )}
        </main>

        {/* Skote Standard Footer */}
        <SkoteFooter />
      </div>

      {/* Standalone Formal Audit Report Modal */}
      <AuditReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        maturityResult={maturityResult}
        profile={profile}
        gaps={gaps}
        artifacts={artifacts}
        evaluations={evaluations}
      />

      {/* C-Suite Executive Presentation Deck Modal */}
      <ExecutivePresentationModal
        isOpen={isExecutiveDeckOpen}
        onClose={() => setIsExecutiveDeckOpen(false)}
        maturityResult={maturityResult}
        profile={profile}
        gaps={gaps}
        evaluations={evaluations}
      />

      {/* AI-Driven NIST AI RMF Quick Wins Recommendation Module */}
      <NistQuickWinsModal
        isOpen={isNistQuickWinsOpen}
        onClose={() => setIsNistQuickWinsOpen(false)}
        gaps={gaps}
        profile={profile}
        evaluations={evaluations}
        onUpdateEvaluation={handleUpdateEvaluation}
        showNotification={showNotification}
      />

      {/* Epic 1: Guided Setup & Smart Defaults Wizard Modal */}
      <OnboardingWizardModal
        isOpen={isWizardOpen}
        onClose={handleSkipWizard}
        onComplete={handleCompleteWizard}
        currentProfile={profile}
      />

      {/* Epic 4: Activity Log Modal */}
      <ActivityLogModal
        isOpen={isActivityLogOpen}
        onClose={() => setIsActivityLogOpen(false)}
        currentUser={profile.assessorName || 'Lead AI Security Assessor'}
      />
    </div>
  );
};

export default App;
