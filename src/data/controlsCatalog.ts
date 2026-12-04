import { AISMMControl, AISMMCategoryMeta, AISMMDomain } from '../types';
import { FOUNDATIONAL_CONTROLS } from './foundationalControls';
import { STRUCTURAL_CONTROLS } from './structuralControls';
import { PROCEDURAL_CONTROLS } from './proceduralControls';

export const AISMM_CONTROLS: AISMMControl[] = [
  ...FOUNDATIONAL_CONTROLS,
  ...STRUCTURAL_CONTROLS,
  ...PROCEDURAL_CONTROLS
];

export const AISMM_DOMAINS: { id: AISMMDomain; name: string; description: string; color: string; icon: string }[] = [
  {
    id: 'Foundational',
    name: 'Foundational Domain',
    description: 'Core, critical categories to ensure availability of a secure enterprise AI baseline (Governance, Organization, IAM, Monitoring).',
    color: '#3b82f6', // blue
    icon: '🏛️'
  },
  {
    id: 'Structural',
    name: 'Structural Domain',
    description: 'Categories to protect the core building blocks of AI deployments (Infrastructure, Models, Applications, Data/RAG).',
    color: '#8b5cf6', // purple
    icon: '🏗️'
  },
  {
    id: 'Procedural',
    name: 'Procedural Domain',
    description: 'Processes and lifecycle controls needed to protect AI applications and vendor services (Risk, Dev Supply Chain, Compliance, Incident Response).',
    color: '#10b981', // emerald
    icon: '⚙️'
  }
];

export const AISMM_CATEGORIES: AISMMCategoryMeta[] = [
  // Foundational Domain
  { code: 'GOV', name: 'Governance', domain: 'Foundational', totalControls: 10, description: 'Acceptable use, AI Council, policy enforcement, ethics committees, and executive oversight.' },
  { code: 'ORG', name: 'Organization Management', domain: 'Foundational', totalControls: 10, description: 'Asset discovery, baseline configurations, multi-cloud policy controls, and isolation.' },
  { code: 'IAM', name: 'Identity & Access Management', domain: 'Foundational', totalControls: 11, description: 'SSO, non-human agent identities, MCP authorization, on-behalf-of flows, and ephemeral credentials.' },
  { code: 'MON', name: 'Security Monitoring', domain: 'Foundational', totalControls: 9, description: 'Invocation telemetry, centralized SIEM logging, agent tracing, and automated SOAR response.' },
  
  // Structural Domain
  { code: 'INF', name: 'Infrastructure Security & Resilience', domain: 'Structural', totalControls: 11, description: 'Environment separation, IaC baselines, CSPM, runtime EDR, zero trust, and confidential VMs.' },
  { code: 'MOD', name: 'Model Security', domain: 'Structural', totalControls: 10, description: 'Inventory, safety evals, signing/provenance, adversarial testing, and real-time drift monitoring.' },
  { code: 'APP', name: 'Application Security', domain: 'Structural', totalControls: 10, description: 'Guardrails, tool allowlists, AI gateway, deterministic agent bounds, and app-stack red teaming.' },
  { code: 'DAT', name: 'Data Security', domain: 'Structural', totalControls: 9, description: 'RAG source inventory, vector isolation, permission-aware retrieval, and poisoning defense.' },
  
  // Procedural Domain
  { code: 'RSK', name: 'Risk & Provider Assessment', domain: 'Procedural', totalControls: 10, description: 'Provider registry, project risk reviews, standardized AI-CAIQ, and rapid frontier model evaluations.' },
  { code: 'DEV', name: 'AI Dev & Supply Chain', domain: 'Procedural', totalControls: 9, description: 'Approved coding assistants, package proxies, CI/CD security gates, and signed CycloneDX AI-BOMs.' },
  { code: 'CMP', name: 'Privacy, Compliance & Audit', domain: 'Procedural', totalControls: 11, description: 'Regulatory applicability, algorithmic risk assessments, bias/fairness audits, policy-as-code gates, and AI-CAIQ generation.' },
  { code: 'IR', name: 'Incident Response & Recovery', domain: 'Procedural', totalControls: 10, description: 'AI incident addenda, specialized playbooks, SOAR containment, break-glass access, and ChatOps feedback.' }
];

export const CMMI_PROCESS_AREAS = [
  { code: 'RSKM', name: 'Risk Management', description: 'Identify, analyze, evaluate, and mitigate risks across project lifecycles.' },
  { code: 'PPQA', name: 'Process and Product Quality Assurance', description: 'Objectively evaluate performed processes and work products against standards.' },
  { code: 'DAR', name: 'Decision Analysis and Resolution', description: 'Analyze formal decision alternatives using established evaluation criteria.' },
  { code: 'VER', name: 'Verification', description: 'Ensure that selected work products meet their specified requirements.' },
  { code: 'VAL', name: 'Validation', description: 'Demonstrate that a product or service fulfills its intended use in the target environment.' },
  { code: 'TS', name: 'Technical Solution', description: 'Design, develop, and implement solutions to requirements.' },
  { code: 'CM', name: 'Configuration Management', description: 'Establish and maintain the integrity of work products using configuration control.' },
  { code: 'SAM', name: 'Supplier Agreement Management', description: 'Manage the acquisition of products and services from suppliers.' },
  { code: 'OT', name: 'Organizational Training', description: 'Develop skills and knowledge of personnel to perform roles effectively.' },
  { code: 'QPM', name: 'Quantitative Project Management', description: 'Quantitatively manage the project using statistical quality and process-performance objectives.' },
  { code: 'CAR', name: 'Causal Analysis and Resolution', description: 'Identify causes of selected outcomes and take action to prevent recurrence.' },
  { code: 'OPD', name: 'Organizational Process Definition', description: 'Establish and maintain a usable set of organizational process assets and work environment standards.' }
];

export const CMMI_LEVEL_DEFINITIONS = [
  { 
    level: 1, 
    name: 'Level 1: Initial (Ad-Hoc)', 
    description: 'Ad-hoc AI adoption with no coordinated security management. Reliance on provider defaults with unpredictable risks.' 
  },
  { 
    level: 2, 
    name: 'Level 2: Managed / Repeatable', 
    description: 'Initial AI security policies, major providers approved, basic telemetry preserved, and team-level consistency established.' 
  },
  { 
    level: 3, 
    name: 'Level 3: Defined', 
    description: 'Formal AI Council / CoE in place, standardized enterprise baselines, AICM/ISO 42001 alignment, and authoritative registries.' 
  },
  { 
    level: 4, 
    name: 'Level 4: Quantitatively Managed / Capable', 
    description: 'Centralized AI security management, AI-SPM automated discovery, statistical metrics, CI/CD security gates, and AI-BOM generation.' 
  },
  { 
    level: 5, 
    name: 'Level 5: Optimizing / Efficient', 
    description: 'Comprehensive automation, policy-as-code, autonomous threat containment, self-healing guardrails, and proactive defense.' 
  }
];
