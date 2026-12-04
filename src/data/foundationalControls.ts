import { AISMMControl } from '../types';

export const FOUNDATIONAL_CONTROLS: AISMMControl[] = [
  // ================= 1. GOVERNANCE (GOV) =================
  {
    id: 'GOV-02.1',
    code: 'GOV',
    category: 'Governance',
    domain: 'Foundational',
    level: 2,
    name: 'Enterprise AI acceptable use policy with signed personnel attestation',
    description: 'Every employee and contractor with system access has reviewed and signed the organization\'s AI policies, which define permitted AI tools, allowed data classifications, prohibited use cases, incident reporting, and exception workflows.',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['HRS-15', 'GRC-09', 'HRS-02'],
    externalRefs: 'NIST AI RMF Govern 1.1; ISO/IEC 42001 AI management system policy requirements',
    smartGuidance: {
      specific: 'Draft, approve, and circulate an enterprise-wide AI Acceptable Use Policy (AUP).',
      measurable: '100% of personnel with system access sign or digitally attest annually.',
      achievable: 'Integrate into employee onboarding and HRIS/LMS compliance workflows.',
      relevant: 'Prevents rogue/shadow AI adoption and unauthorized sensitive data exposure.',
      timeBound: 'Implement within 30 days of assessment baseline.',
      suggestedArtifacts: ['AI Acceptable Use Policy v1.0', 'HRIS/LMS Attestation Logs', 'Exception Request Workflow SOP']
    }
  },
  {
    id: 'GOV-02.2',
    code: 'GOV',
    category: 'Governance',
    domain: 'Foundational',
    level: 2,
    name: 'Named approval authority for enterprise AI procurement and major deployments',
    description: 'A named approval authority makes and records go/no-go decisions before new AI providers are contracted or AI-powered applications ship to production. Teams are not allowed to adopt new AI products without recorded sign-off.',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['GRC-06', 'GRC-09'],
    externalRefs: 'NIST AI RMF Govern 2.1 (roles, responsibilities, accountability)',
    smartGuidance: {
      specific: 'Designate a formal AI Procurement & Deployment Approval Authority with documented voting charter.',
      measurable: '100% of production AI contracts and deployments have signed approval tickets.',
      achievable: 'Add mandatory approval gate in procurement and architectural review boards (ARB).',
      relevant: 'Ensures centralized oversight before organizational liabilities are created.',
      timeBound: 'Operationalize within 45 days.',
      suggestedArtifacts: ['AI Procurement Charter', 'ARB Sign-off Records', 'Signed Decision Memos']
    }
  },
  {
    id: 'GOV-03.1',
    code: 'GOV',
    category: 'Governance',
    domain: 'Foundational',
    level: 3,
    name: 'AI Council issues and maintains a catalog of approved use cases with provider and data type mappings',
    description: 'A cross-functional AI Council (or Center of Excellence) publishes and maintains a catalog of approved AI use cases, mapped to approved AI providers/technologies and permissible data classifications (e.g. Public, Confidential, PII).',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['GRC-01', 'GRC-06', 'GRC-09'],
    externalRefs: 'NIST AI RMF Govern 1.2, Govern 2.1; ISO/IEC 42001 Clause 5 and Annex A.6',
    smartGuidance: {
      specific: 'Form cross-functional AI Council (Security, Legal, Engineering, Data) and publish approved use-case matrix.',
      measurable: 'Publish matrix covering 100% of enterprise AI tools with data classification permissions.',
      achievable: 'Convene bi-weekly AI Council meetings and maintain catalog in internal wiki/portal.',
      relevant: 'Establishes clear boundaries for permitted model integrations.',
      timeBound: 'Publish initial catalog within 60 days.',
      suggestedArtifacts: ['AI Council Minutes & Charter', 'Approved AI Use-Case Matrix', 'Data-to-Provider Mapping Sheet']
    }
  },
  {
    id: 'GOV-03.2',
    code: 'GOV',
    category: 'Governance',
    domain: 'Foundational',
    level: 3,
    name: 'Authoritative AI deployment and application registry',
    description: 'The AI Council maintains an authoritative registry of all enterprise AI deployments and applications, with each entry linked to approved use cases, owning teams, underlying foundation models, autonomous agents, and MCP integrations.',
    mode: 'Either',
    deploymentTypes: ['All'],
    aicmMapping: ['GRC-05', 'GRC-01'],
    externalRefs: 'NIST AI RMF Map 1.1; ISO/IEC 42001 Annex A.6.2',
    smartGuidance: {
      specific: 'Establish a central AI Application & Deployment Inventory Database/Registry.',
      measurable: 'All in-scope AI services reconciled monthly against billing and cloud telemetry.',
      achievable: 'Integrate with enterprise CMDB or specialized AI-SPM platform.',
      relevant: 'Eliminates shadow AI applications and maintains single source of truth.',
      timeBound: 'Deploy registry within 60 days.',
      suggestedArtifacts: ['Enterprise AI System Registry Export', 'CMDB AI Integration Config', 'Monthly Reconciliation Audit Log']
    }
  },
  {
    id: 'GOV-03.3',
    code: 'GOV',
    category: 'Governance',
    domain: 'Foundational',
    level: 3,
    name: 'Role-based AI training with measured completion',
    description: 'Employees receive AI security and ethics training tailored to their job roles (general awareness, developer track for coding assistants/models, and high-risk decision track for regulated workflows).',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['HRS-14', 'HRS-11', 'HRS-15'],
    externalRefs: 'NIST AI RMF Govern 3.2, Govern 6.2; ISO/IEC 42001 Clause 7.2, 7.3',
    smartGuidance: {
      specific: 'Deploy 3 curriculum tracks in LMS: General AI Safety, Secure AI Dev, and Regulated Decisioning.',
      measurable: 'Achieve >= 90% completion rate for mandatory technical and compliance cohorts.',
      achievable: 'Assign mandatory training modules through automated HR onboarding workflows.',
      relevant: 'Prevents prompt injection, insecure code suggestions, and data leakages at human layer.',
      timeBound: 'Roll out within 90 days.',
      suggestedArtifacts: ['LMS Course Outlines', 'Role-Based Completion Metrics Dashboard', 'Knowledge Check Quiz Results']
    }
  },
  {
    id: 'GOV-04.1',
    code: 'GOV',
    category: 'Governance',
    domain: 'Foundational',
    level: 4,
    name: 'AI Council issues written standards that downstream categories enforce',
    description: 'The AI Council adopts an enterprise standard based on an industry framework (e.g. CSA AICM, ISO 42001, NIST AI RMF) with metrics and requirements integrated into CI/CD pipelines and infrastructure baselines.',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['GRC-01', 'GRC-06', 'GRC-09'],
    externalRefs: 'NIST AI RMF Govern 1.3, Govern 2.3; ISO/IEC 42001 Annex A.6, A.9',
    smartGuidance: {
      specific: 'Codify AICM / NIST control requirements into formal engineering technical standards.',
      measurable: '100% of engineering and DevOps teams acknowledge standard with automated checks.',
      achievable: 'Convert guidelines into actionable Jira/Azure DevOps compliance checklist templates.',
      relevant: 'Translates high-level governance into quantifiable technical constraints.',
      timeBound: 'Codify and ratify within 90 days.',
      suggestedArtifacts: ['Enterprise AI Security Technical Standard', 'Engineering Architecture Guidelines', 'CI/CD Compliance Spec']
    }
  },
  {
    id: 'GOV-04.2',
    code: 'GOV',
    category: 'Governance',
    domain: 'Foundational',
    level: 4,
    name: 'Cross-functional ethics and safety review for high-risk AI use cases',
    description: 'No high-risk AI use case reaches production without a cross-functional ethics and safety review that produces a written go / go-with-conditions / no-go disposition with explainability and human oversight.',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['GRC-10', 'GRC-11', 'GRC-12', 'GRC-13', 'GRC-14', 'GRC-15'],
    externalRefs: 'NIST AI RMF Govern 5.1, Measure 2.5, Manage 1.3; EU AI Act Article 9 & 14; ISO/IEC 42001 A.5',
    smartGuidance: {
      specific: 'Implement mandatory Ethics & Safety Impact Assessment (ESIA) for high-impact AI systems.',
      measurable: '100% of high-risk projects receive formal go/no-go disposition prior to staging.',
      achievable: 'Define high-risk taxonomy aligned with EU AI Act Annex III and sector guidelines.',
      relevant: 'Prevents algorithmic bias, hallucination harm, and severe regulatory non-compliance.',
      timeBound: 'Institutionalize within 60 days.',
      suggestedArtifacts: ['ESIA Review Template & Rubric', 'Completed Review Memos', 'Bias/Fairness Evaluation Reports']
    }
  },
  {
    id: 'GOV-04.3',
    code: 'GOV',
    category: 'Governance',
    domain: 'Foundational',
    level: 4,
    name: 'Executive / board AI risk-committee oversight with defined escalation triggers',
    description: 'Executive and board members are actively engaged with the AI Council, with regular reporting, escalation triggers for safety/compliance breaches, and executive sign-off on AI governance policies.',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['GRC-06', 'GRC-07', 'GRC-12'],
    externalRefs: 'NIST AI RMF Govern 2.1, Govern 4.1; ISO/IEC 42001 Clause 5.1, 9.3',
    smartGuidance: {
      specific: 'Establish quarterly AI Risk reporting to Board Risk/Audit Committee with defined escalation thresholds.',
      measurable: 'Quarterly executive briefings delivered with documented risk dispositions.',
      achievable: 'Integrate AI risk metrics into existing Enterprise Risk Management (ERM) reporting.',
      relevant: 'Secures fiduciary oversight and executive budget for AI defensive controls.',
      timeBound: 'First board briefing within current fiscal quarter.',
      suggestedArtifacts: ['Board AI Risk Slide Deck', 'Executive Escalation Protocol', 'ERM AI Risk Dashboard']
    }
  },
  {
    id: 'GOV-05.1',
    code: 'GOV',
    category: 'Governance',
    domain: 'Foundational',
    level: 5,
    name: 'Automated governance evidence and exception lifecycle',
    description: 'Governance posture is visible on a live telemetry-driven dashboard rather than hand-assembled, and policy exceptions move through an automated tracked lifecycle that expires or renews on schedule.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['GRC-01', 'GRC-03', 'GRC-04'],
    externalRefs: 'NIST AI RMF Govern 1.5, Manage 4.1; ISO/IEC 42001 Clause 9',
    smartGuidance: {
      specific: 'Deploy continuous compliance telemetry platform linking cloud/API logs to governance controls.',
      measurable: 'Dashboard updates in near real-time with zero manual data assembly.',
      achievable: 'Connect cloud-native posture management (CSPM/AI-SPM) APIs to governance database.',
      relevant: 'Enables continuous verification and eliminates audit preparation lag.',
      timeBound: 'Deploy within 120 days.',
      suggestedArtifacts: ['Real-Time Governance Telemetry Stream', 'Automated Exception Ticket Workflow', 'Live Compliance Dashboard Config']
    }
  },
  {
    id: 'GOV-05.2',
    code: 'GOV',
    category: 'Governance',
    domain: 'Foundational',
    level: 5,
    name: 'Ethics review board with on-change reviews and enforcement authority',
    description: 'A standing AI Ethics Review Board exercises real-time enforcement authority, halting or modifying production AI systems upon model drift, provider changes, or ethical policy breaches within defined SLAs.',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['GRC-12', 'GRC-10', 'GRC-15', 'GRC-04'],
    externalRefs: 'NIST AI RMF Govern 1.3, Govern 3.2, Manage 4.1; EU AI Act Art 14, 72; ISO/IEC 42001 A.10',
    smartGuidance: {
      specific: 'Grant automated enforcement/circuit-breaker triggers to the Ethics Review Board.',
      measurable: 'Triggered model review and containment executed within < 24 hour SLA upon deviation.',
      achievable: 'Wire monitoring alerts directly to emergency board on-call pagerDuty rotations.',
      relevant: 'Prevents catastrophic brand and legal fallout from rogue model behaviors.',
      timeBound: 'Implement within 120 days.',
      suggestedArtifacts: ['Emergency Containment Authority Charter', 'On-Call Incident Logs', 'Post-Market Monitoring Reports']
    }
  },

  // ================= 2. ORGANIZATION MANAGEMENT (ORG) =================
  {
    id: 'ORG-02.1',
    code: 'ORG',
    category: 'Organization Management',
    domain: 'Foundational',
    level: 2,
    name: 'Enterprise AI service discovery via reconciled telemetry',
    description: 'Security leadership identifies all AI services in use across the enterprise by reconciling cloud and SaaS billing, IdP sign-in records for AI endpoints, and CASB / DNS egress allowlist matches.',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['CCC-06', 'CCC-07'],
    externalRefs: 'NIST AI RMF MAP-1; CSA AI Controls Matrix; Gartner AI TRiSM guidance',
    smartGuidance: {
      specific: 'Perform monthly reconciliation of cloud bills, corporate credit cards, IdP apps, and CASB logs.',
      measurable: 'Reconciliation log covers 100% of business units with zero unclassified AI vendors.',
      achievable: 'Automate script pulling OpenAI, Anthropic, AWS Bedrock, and Azure billing telemetry.',
      relevant: 'Uncovers shadow AI accounts before credentials or data are compromised.',
      timeBound: 'Complete initial baseline in 30 days.',
      suggestedArtifacts: ['Monthly Reconciled AI Inventory Sheet', 'CASB / DNS AI Egress Report', 'Billing Reconciliation Log']
    }
  },
  {
    id: 'ORG-02.2',
    code: 'ORG',
    category: 'Organization Management',
    domain: 'Foundational',
    level: 2,
    name: 'Baseline AI-feature settings for licensed SaaS platforms',
    description: 'Embedded AI features in licensed enterprise SaaS platforms (Microsoft 365 Copilot, Google Workspace Gemini, Salesforce Einstein) run under a hardened configuration baseline that disables model training on customer data and scopes user permissions.',
    mode: 'Manual',
    deploymentTypes: ['API/SaaS'],
    aicmMapping: ['CCC-06', 'CCC-02'],
    externalRefs: 'Microsoft Purview for Copilot, Google Workspace admin controls for Gemini, Salesforce Einstein Trust Layer',
    smartGuidance: {
      specific: 'Audit and enforce enterprise data privacy toggles across all SaaS AI admin portals.',
      measurable: '100% of enterprise SaaS tenants have training opt-out and sensitivity filters turned ON.',
      achievable: 'Execute admin configuration reviews with documented screenshot proof.',
      relevant: 'Prevents customer data leakage into foundation model training corpora.',
      timeBound: 'Enforce within 30 days.',
      suggestedArtifacts: ['M365 Copilot Admin Hardening Checklist', 'Salesforce Einstein Trust Layer Config', 'Google Gemini Admin Policy Proof']
    }
  },
  {
    id: 'ORG-03.1',
    code: 'ORG',
    category: 'Organization Management',
    domain: 'Foundational',
    level: 3,
    name: 'Cloud org policy controls AI services on the primary platform',
    description: 'On primary cloud environments, organization-level policy (AWS SCPs, Azure Policy, GCP Org Policy) blocks unapproved AI services, unapproved regions, and provider model-training opt-ins.',
    mode: 'Automated',
    deploymentTypes: ['PaaS'],
    aicmMapping: ['CCC-03', 'CCC-04', 'CCC-06'],
    externalRefs: 'AWS SCP reference; Azure Policy built-in definitions for Azure OpenAI; GCP Org Policy for Vertex AI',
    smartGuidance: {
      specific: 'Deploy AWS SCPs / Azure Policy / GCP Org Policies restricting AI API calls to approved regions.',
      measurable: 'Preventative policies attached to 100% of organization root OUs and subscriptions.',
      achievable: 'Author policies in Terraform/Bicep and deploy through central landing zone pipeline.',
      relevant: 'Prevents developers from spinning up unvetted foundation models in unapproved regions.',
      timeBound: 'Deploy within 60 days.',
      suggestedArtifacts: ['AWS SCP JSON Definitions', 'Azure Policy Assignment Logs', 'Terraform Landing Zone Policy Module']
    }
  },
  {
    id: 'ORG-03.2',
    code: 'ORG',
    category: 'Organization Management',
    domain: 'Foundational',
    level: 3,
    name: 'Enterprise administration of AI coding assistants',
    description: 'Engineering teams access AI coding assistants only via enterprise-tier licensing under centralized administration (e.g. GitHub Copilot Enterprise, Cursor Business), with consumer subscriptions blocked.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['CCC-04', 'CCC-06'],
    externalRefs: 'GitHub Copilot Business/Enterprise admin docs; Cursor for Teams admin controls; AWS Q Developer Pro',
    smartGuidance: {
      specific: 'Mandate enterprise AI coding seats with centralized IdP SSO, telemetry opt-out, and public code blocking.',
      measurable: '100% of developer coding assistant traffic routed through enterprise managed seats.',
      achievable: 'Block consumer AI URLs on corporate firewalls/proxies and issue enterprise licenses.',
      relevant: 'Guarantees proprietary source code is not retained or used for model training.',
      timeBound: 'Migrate all developers within 45 days.',
      suggestedArtifacts: ['GitHub Copilot Enterprise Organization Settings', 'Firewall URL Blocklist for Consumer AI', 'License Allocation Audit']
    }
  },
  {
    id: 'ORG-03.3',
    code: 'ORG',
    category: 'Organization Management',
    domain: 'Foundational',
    level: 3,
    name: 'Dedicated cloud deployment environments for AI workloads',
    description: 'Production AI workloads on primary clouds are isolated into dedicated, AI-designated accounts, subscriptions, or projects vended from a repeatable secure landing zone pattern.',
    mode: 'Automated',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['CCC-04', 'CCC-06'],
    externalRefs: 'AWS Well-Architected Generative AI Lens; Azure landing zones for AI/ML; GCP security foundations',
    smartGuidance: {
      specific: 'Create isolated AI-specific cloud accounts/projects isolated from core transactional environments.',
      measurable: '100% of production AI pipelines hosted in dedicated AI landing zone accounts.',
      achievable: 'Automate account vending via Control Tower or Terraform Landing Zone.',
      relevant: 'Limits blast radius in the event of an AI inference host or model compromise.',
      timeBound: 'Implement within 60 days.',
      suggestedArtifacts: ['Cloud Account Vending Manifest', 'Network Topology Diagram', 'Landing Zone Baseline Template']
    }
  },
  {
    id: 'ORG-04.1',
    code: 'ORG',
    category: 'Organization Management',
    domain: 'Foundational',
    level: 4,
    name: 'Consistent AI org-policy enforcement across every cloud environment',
    description: 'AI deployments across all cloud environments comply with a unified technical configuration standard aligned with the AICM, continuously validated via CSPM/CNAPP or AI-SPM tooling.',
    mode: 'Automated',
    deploymentTypes: ['PaaS', 'Self-Hosted'],
    aicmMapping: ['CCC-04', 'CCC-06', 'CCC-07'],
    externalRefs: 'AWS SCP baseline; Azure Policy management groups; GCP Org Policy; CSA CCM UEM/IAM mappings',
    smartGuidance: {
      specific: 'Deploy multi-cloud AI posture baseline rules across AWS, Azure, and GCP.',
      measurable: 'Zero unapproved AI service instances detected across entire multi-cloud footprint.',
      achievable: 'Integrate unified posture management rules into enterprise CSPM platform.',
      relevant: 'Prevents configuration drift in secondary or acquired cloud environments.',
      timeBound: 'Deploy within 90 days.',
      suggestedArtifacts: ['Multi-Cloud Policy Baseline Spec', 'CSPM AI Compliance Report', 'Daily Automated Drift Alerts']
    }
  },
  {
    id: 'ORG-04.2',
    code: 'ORG',
    category: 'Organization Management',
    domain: 'Foundational',
    level: 4,
    name: 'Automated AI discovery across clouds and endpoints',
    description: 'Automated AI discovery extends across cloud environments and endpoints, detecting AI services, model endpoints, autonomous agents, MCP servers, and shadow coding tools with auto-attribution.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['CCC-06', 'CCC-07'],
    externalRefs: 'Gartner AI TRiSM; OWASP LLM03:2025; Wiz / Prisma Cloud AI-SPM / Defender for Cloud',
    smartGuidance: {
      specific: 'Deploy automated AI-SPM and EDR discovery for AI libraries, MCP servers, and API keys.',
      measurable: 'Newly deployed AI assets discovered and cataloged within < 24 hours of creation.',
      achievable: 'Enable AI-SPM discovery connectors on cloud accounts and endpoint agent telemetry.',
      relevant: 'Provides real-time inventory of all models, fine-tunes, agents, and dependencies.',
      timeBound: 'Operationalize within 90 days.',
      suggestedArtifacts: ['AI-SPM Discovered Asset Inventory', 'Endpoint AI Tool Detection Logs', 'Automated Ownership Tagging Rules']
    }
  },
  {
    id: 'ORG-04.3',
    code: 'ORG',
    category: 'Organization Management',
    domain: 'Foundational',
    level: 4,
    name: 'Deployment isolation',
    description: 'AI projects run in isolated cloud accounts or datacenter environments with strict network microsegmentation. Unmanaged network paths between AI compute and general workload environments are eliminated.',
    mode: 'Automated',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['CCC-04', 'CCC-06'],
    externalRefs: 'AWS Well-Architected GenAI Lens; NIST SP 800-207 Zero Trust; CSA CCM IVS',
    smartGuidance: {
      specific: 'Implement firewall, VPC peering, and transit gateway rules isolating AI clusters.',
      measurable: 'Zero direct unauthenticated layer-3 routes from general corporate network to AI cluster.',
      achievable: 'Route all ingress through authenticated reverse proxy / API gateway.',
      relevant: 'Contains prompt-injection and agentic exploit pivots from entering internal core databases.',
      timeBound: 'Complete segmentation in 60 days.',
      suggestedArtifacts: ['Network Segmentation Matrix', 'Firewall Rule Verification Export', 'Penetration Test Ingress Assessment']
    }
  },
  {
    id: 'ORG-05.1',
    code: 'ORG',
    category: 'Organization Management',
    domain: 'Foundational',
    level: 5,
    name: 'Policy-as-code pipeline for AI enforcement policies',
    description: 'Org-wide AI controls (SCPs, Azure Policy, OPA/Rego, Cedar rules for agents and MCP servers) are maintained in Git version control and deployed through CI/CD pipelines with automated testing and rollback.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['CCC-03', 'CCC-04', 'CCC-06', 'CCC-07', 'CCC-09'],
    externalRefs: 'OPA / Rego; Azure Policy as Code; Terraform Sentinel; NIST AI RMF MANAGE-4',
    smartGuidance: {
      specific: 'Store all AI guardrails, SCPs, and OPA/Cedar policies in Git with automated merge test pipelines.',
      measurable: '100% of policy updates pass synthetic security unit tests before deployment to production.',
      achievable: 'Build GitHub Actions / GitLab CI pipeline with OPA test and Sentinel validation stages.',
      relevant: 'Prevents human misconfiguration of safety rules and enables instant rollback.',
      timeBound: 'Build pipeline in 90 days.',
      suggestedArtifacts: ['Policy-as-Code Git Repository', 'CI/CD Pipeline Run Logs', 'Automated Policy Regression Tests']
    }
  },
  {
    id: 'ORG-05.2',
    code: 'ORG',
    category: 'Organization Management',
    domain: 'Foundational',
    level: 5,
    name: 'Proactive response to AI provider releases',
    description: 'New foundation models, features, and API services from major providers are detected upon announcement, evaluated for safety/compliance before GA, and translated into policy-as-code updates automatically.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['CCC-07', 'CCC-08', 'CCC-09'],
    externalRefs: 'Gartner AI TRiSM; OWASP LLM03:2025 Supply Chain; SANS Shadow AI guidance',
    smartGuidance: {
      specific: 'Subscribe automated ingestion bot to provider release feeds and run automated pre-evaluations.',
      measurable: 'Approve/deny policy rules updated within 72 hours of new foundation model announcement.',
      achievable: 'Leverage RSS/webhook feeds from OpenAI, Anthropic, AWS, Azure, Google into triage ticketing.',
      relevant: 'Eliminates window of vulnerability when new frontier models with unvetted features launch.',
      timeBound: 'Operationalize within 60 days.',
      suggestedArtifacts: ['Provider Release Triage Feed Log', 'Automated Model Evaluation Diff', 'Updated Policy PRs']
    }
  },

  // ================= 3. IAM =================
  {
    id: 'IAM-02.1',
    code: 'IAM',
    category: 'Identity & Access Management',
    domain: 'Foundational',
    level: 2,
    name: 'SSO with MFA for enterprise AI applications',
    description: 'Human access to enterprise AI applications goes through the enterprise IdP with MFA, with no local accounts, shared logins, or personal credentials in use across self-hosted, PaaS, and SaaS seats.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['IAM-14', 'IAM-13', 'IAM-15'],
    externalRefs: 'OWASP ASI03 (Identity & Privilege Abuse), NIST AI RMF GOVERN-1.4',
    smartGuidance: {
      specific: 'Enforce enterprise SAML/OIDC SSO with phishing-resistant MFA on all AI platforms.',
      measurable: '100% of user logins anchored to centralized enterprise IdP accounts.',
      achievable: 'Configure Okta / Entra ID enterprise app integrations for all AI SaaS vendors.',
      relevant: 'Ensures immediate offboarding and eliminates orphan credentials.',
      timeBound: 'Enforce in 30 days.',
      suggestedArtifacts: ['IdP AI Application SSO Config', 'MFA Enforcement Policy Rule', 'User Provisioning Audit Report']
    }
  },
  {
    id: 'IAM-02.2',
    code: 'IAM',
    category: 'Identity & Access Management',
    domain: 'Foundational',
    level: 2,
    name: 'Inventoried non-human identities for AI workloads',
    description: 'AI workloads run under inventoried non-human identities (service accounts, managed identities, API keys) with secrets stored in central key vaults rather than source code.',
    mode: 'Either',
    deploymentTypes: ['All'],
    aicmMapping: ['IAM-03', 'IAM-13', 'IAM-15'],
    externalRefs: 'OWASP ASI03, ASI10, NIST AI RMF MAP-4',
    smartGuidance: {
      specific: 'Catalog all AI service accounts, API tokens, and managed identities in a centralized secrets vault.',
      measurable: '100% of AI tokens mapped to named system owners with rotation policies.',
      achievable: 'Migrate hardcoded env tokens to HashiCorp Vault / AWS Secrets Manager / Azure Key Vault.',
      relevant: 'Prevents credential leaks in git repos and unauthorized agent elevation.',
      timeBound: 'Complete within 45 days.',
      suggestedArtifacts: ['AI Non-Human Identity Catalog', 'Secrets Manager Integration Config', 'Key Rotation Policy Document']
    }
  },
  {
    id: 'IAM-03.1',
    code: 'IAM',
    category: 'Identity & Access Management',
    domain: 'Foundational',
    level: 3,
    name: 'Per-workload NHI with managed credential lifecycle',
    description: 'Each production AI workload runs under its own isolated non-human identity, using short-lived federated credentials where possible, preventing identity cross-contamination.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['IAM-05', 'IAM-06', 'IAM-07', 'IAM-15'],
    externalRefs: 'OWASP ASI03, NIST AI RMF GOVERN-1.4, NIST SP 800-207 Zero Trust',
    smartGuidance: {
      specific: 'Issue distinct service identities per microservice / model workload with automated rotation.',
      measurable: 'Zero shared service accounts across multiple distinct AI model workloads.',
      achievable: 'Use AWS IAM Roles for Service Accounts (IRSA) / Azure Workload Identity in Kubernetes.',
      relevant: 'Prevents lateral movement if a single inference host is compromised.',
      timeBound: 'Implement within 60 days.',
      suggestedArtifacts: ['Workload Identity Federation Manifest', 'Service Account IAM Role Policies', 'Rotation Verification Logs']
    }
  },
  {
    id: 'IAM-03.2',
    code: 'IAM',
    category: 'Identity & Access Management',
    domain: 'Foundational',
    level: 3,
    name: 'PaaS and SaaS provider IAM hardened to standard',
    description: 'Every PaaS AI platform and SaaS AI feature has its provider IAM surface configured to written enterprise standards (Bedrock AgentCore, Azure AI Foundry, Vertex AI, Copilot Control System).',
    mode: 'Automated',
    deploymentTypes: ['PaaS', 'API/SaaS'],
    aicmMapping: ['IAM-05', 'IAM-06', 'IAM-16', 'IAM-17'],
    externalRefs: 'OWASP ASI03, Microsoft Purview / Copilot Control System, Salesforce Einstein Trust Layer',
    smartGuidance: {
      specific: 'Harden cloud PaaS AI IAM roles to least privilege with continuous drift detection.',
      measurable: 'Zero wildcard (`*`) IAM permissions attached to AI runtime roles.',
      achievable: 'Deploy automated IAM policy scanners into cloud security pipelines.',
      relevant: 'Eliminates excessive cloud API execution permissions.',
      timeBound: 'Harden in 60 days.',
      suggestedArtifacts: ['PaaS AI IAM Hardening Baseline', 'Cloud IAM Permission Assessment Report', 'Least Privilege Diff Proof']
    }
  },
  {
    id: 'IAM-03.3',
    code: 'IAM',
    category: 'Identity & Access Management',
    domain: 'Foundational',
    level: 3,
    name: 'OAuth-based MCP and tool authorization with named scopes',
    description: 'Production AI agents and applications authorize Model Context Protocol (MCP) and external tool calls via OAuth-issued named scopes rather than static API keys, against an authoritative scope registry.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['IAM-16', 'IAM-19', 'IAM-15'],
    externalRefs: 'MCP Authorization spec (OAuth 2.1, RFC 8707 Resource Indicators), OWASP ASI02 Tool Misuse',
    smartGuidance: {
      specific: 'Implement OAuth 2.1 authorization servers for all agent tool integrations and MCP servers.',
      measurable: '100% of MCP tool invocations authenticated via scoped OAuth tokens.',
      achievable: 'Integrate MCP OAuth middleware verifying resource indicators on tool dispatch.',
      relevant: 'Prevents rogue agent tool abuse and unauthorized arbitrary command execution.',
      timeBound: 'Deploy in 60 days.',
      suggestedArtifacts: ['MCP Tool Scope Registry Specification', 'OAuth Authorization Server Config', 'Tool Dispatch Interceptor Code']
    }
  },
  {
    id: 'IAM-04.1',
    code: 'IAM',
    category: 'Identity & Access Management',
    domain: 'Foundational',
    level: 4,
    name: 'Per-agent NHI federated to enterprise IdP and/or attestation-based',
    description: 'Each production AI agent has its own cryptographically attested non-human identity (SPIFFE/SPIRE, Entra workload identity, Bedrock AgentCore identity) uniquely attributed in every auth event.',
    mode: 'Automated',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['IAM-03', 'IAM-13', 'IAM-05'],
    externalRefs: 'OWASP ASI03, ASI10, SPIFFE/SPIRE workload identity, AWS Bedrock AgentCore Identity',
    smartGuidance: {
      specific: 'Deploy SPIFFE/SPIRE or cloud workload identity federation for every autonomous agent worker.',
      measurable: 'Every autonomous agent has a unique cryptographic SVID / client certificate.',
      achievable: 'Embed SPIRE agent daemon in container orchestrator clusters.',
      relevant: 'Provides unforgeable identity for autonomous agents in multi-agent environments.',
      timeBound: 'Operationalize in 90 days.',
      suggestedArtifacts: ['SPIRE Workload Registration Entries', 'Agent Cryptographic Identity Spec', 'mTLS SVID Verification Logs']
    }
  },
  {
    id: 'IAM-04.2',
    code: 'IAM',
    category: 'Identity & Access Management',
    domain: 'Foundational',
    level: 4,
    name: 'Dual-identity delegation and consent for on-behalf-of flows',
    description: 'When an agent acts on behalf of a user, the authorization token carries both identities (RFC 8693 token exchange), ensuring the agent\'s delegated scope is a strict subset of the user\'s rights with explicit user consent.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['IAM-13', 'IAM-16', 'IAM-11'],
    externalRefs: 'RFC 8693 (OAuth 2.0 Token Exchange) `act` claim, OWASP ASI03, ASI09, NIST AI RMF MANAGE-2',
    smartGuidance: {
      specific: 'Enforce On-Behalf-Of (OBO) token exchange embedding user identity and agent actor claims.',
      measurable: '100% of delegated user tasks verified against dual-identity constraints.',
      achievable: 'Implement RFC 8693 token exchange service in API gateway layer.',
      relevant: 'Prevents confused deputy attacks and privilege escalation through agent intermediaries.',
      timeBound: 'Implement in 90 days.',
      suggestedArtifacts: ['OBO Token Exchange Architecture Doc', 'Dual-Identity Token Decoder Tests', 'User Consent Telemetry Stream']
    }
  },
  {
    id: 'IAM-04.3',
    code: 'IAM',
    category: 'Identity & Access Management',
    domain: 'Foundational',
    level: 4,
    name: 'MCP and tool authorization with fine-grained scopes and deny-by-default',
    description: '95% of MCP servers and tool integrations authorize requests against fine-grained operation scopes (read vs write, per-resource) evaluated via policy-as-code (Cedar, OPA/Rego) with deny-by-default.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['IAM-16', 'IAM-19', 'IAM-05', 'IAM-04'],
    externalRefs: 'MCP Authorization spec; Cedar policy language (AWS Verified Permissions); OPA/Rego; OWASP ASI02',
    smartGuidance: {
      specific: 'Deploy OPA / Cedar Policy Decision Points (PDP) evaluating all MCP tool execution requests.',
      measurable: 'Zero wildcard tool access; 100% of tool requests verified against granular policy.',
      achievable: 'Integrate OPA sidecar or Cedar PDP middleware into MCP gateway.',
      relevant: 'Eliminates overprivileged agent execution on backend enterprise resources.',
      timeBound: 'Deploy in 90 days.',
      suggestedArtifacts: ['Cedar / OPA Tool Authorization Policies', 'Policy Decision Point Architecture', 'Access Evaluation Telemetry']
    }
  },
  {
    id: 'IAM-05.1',
    code: 'IAM',
    category: 'Identity & Access Management',
    domain: 'Foundational',
    level: 5,
    name: 'Just-in-time ephemeral credentials wired into the agent pipeline',
    description: 'Production AI agent credentials are short-lived, ephemeral (TTL < 15 mins), and issued just-in-time by the identity platform, with human-in-the-loop triggers for high-consequence operations.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['IAM-10', 'IAM-15', 'IAM-07'],
    externalRefs: 'OWASP ASI03, NIST AI RMF MANAGE-3, NIST SP 800-207 Ephemeral Credentials, Vault Dynamic Secrets',
    smartGuidance: {
      specific: 'Implement dynamic JIT credential issuance with automated expiration upon task completion.',
      measurable: 'Average agent token TTL < 15 minutes; zero persistent long-lived static tokens.',
      achievable: 'Use HashiCorp Vault dynamic secret engines or cloud STS session tokens.',
      relevant: 'Reduces credential theft impact window to near-zero.',
      timeBound: 'Implement in 120 days.',
      suggestedArtifacts: ['Vault Dynamic Secrets Engine Config', 'JIT Credential Request Telemetry', 'HITL Approval Workflow Logs']
    }
  },
  {
    id: 'IAM-05.2',
    code: 'IAM',
    category: 'Identity & Access Management',
    domain: 'Foundational',
    level: 5,
    name: 'Delegation-chain validation in multi-agent workflows',
    description: 'In multi-agent workflows, every hop cryptographically preserves the full delegation chain and monotonically reduces authority, with scope-expansion attempts immediately blocked and logged.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['IAM-16', 'IAM-04', 'IAM-09', 'IAM-12'],
    externalRefs: 'RFC 8693 token chaining with nested `act` claims, OWASP ASI03, ASI05, ASI10, NIST AI RMF MANAGE-2',
    smartGuidance: {
      specific: 'Build cryptographic delegation chain validator verifying monotonic scope attenuation across agent hops.',
      measurable: '100% of multi-agent interactions pass full origin-to-leaf signature checks.',
      achievable: 'Implement nested JWT token verification at each inter-agent communication gateway.',
      relevant: 'Stops transitive trust compromise in complex multi-agent reasoning graphs.',
      timeBound: 'Complete in 120 days.',
      suggestedArtifacts: ['Multi-Agent Delegation Protocol Spec', 'Cryptographic Token Chain Validator', 'Chain Verification Audit Logs']
    }
  },
  {
    id: 'IAM-05.3',
    code: 'IAM',
    category: 'Identity & Access Management',
    domain: 'Foundational',
    level: 5,
    name: 'Policy-as-code agent authorization with intent-binding',
    description: 'Agent authorization is intent-bound: the agent\'s declared task or prompt-level user intent is evaluated at the decision point so actions outside that stated intent are denied, and stale permissions are automatically pruned.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['IAM-05', 'IAM-08', 'IAM-16', 'IAM-18'],
    externalRefs: 'Cedar policy language, OPA/Rego, NIST AI RMF GOVERN-1.4, OWASP ASI02, LLM06 Excessive Agency',
    smartGuidance: {
      specific: 'Deploy intent-verification policy engine matching execution request payloads against original prompt context.',
      measurable: 'Zero tool actions executed outside the cryptographically bound user task scope.',
      achievable: 'Feed prompt intent embeddings into policy engine decision boundary.',
      relevant: 'Prevents indirect prompt injection from causing out-of-scope agent actions.',
      timeBound: 'Implement in 120 days.',
      suggestedArtifacts: ['Intent-Binding Policy Engine Code', 'Semantic Policy Evaluation Rules', 'Execution Boundary Telemetry']
    }
  },

  // ================= 4. SECURITY MONITORING (MON) =================
  {
    id: 'MON-02.1',
    code: 'MON',
    category: 'Security Monitoring',
    domain: 'Foundational',
    level: 2,
    name: 'Provider-managed invocation telemetry across the AI platform footprint',
    description: 'Provider-managed invocation logs (API calls, token usage, cost metrics) are enabled, collected, and retained across all AI platforms in the enterprise inventory with monthly anomaly reviews.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['LOG-03', 'LOG-04', 'LOG-07', 'LOG-08'],
    externalRefs: 'NIST AI RMF MEASURE-2.7, OpenTelemetry Semantic Conventions for GenAI',
    smartGuidance: {
      specific: 'Enable full diagnostic logging on all AWS Bedrock, Azure OpenAI, and OpenAI API endpoints.',
      measurable: '100% of enterprise AI endpoints streaming raw invocation logs to secure storage.',
      achievable: 'Configure cloud diagnostic settings to forward logs to central S3/Blob storage.',
      relevant: 'Establishes baseline auditability for troubleshooting and cost abuse detection.',
      timeBound: 'Complete in 30 days.',
      suggestedArtifacts: ['Cloud Logging Diagnostic Configs', 'Monthly Token Usage & Cost Report', 'Log Retention Verification Proof']
    }
  },
  {
    id: 'MON-02.2',
    code: 'MON',
    category: 'Security Monitoring',
    domain: 'Foundational',
    level: 2,
    name: 'Named owner for the AI logging pipeline',
    description: 'A single named owner is accountable for AI logging coverage and maintains a register of platforms, log sources, retention periods, and access permissions that stays current as the AI estate changes.',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['LOG-01', 'LOG-02'],
    externalRefs: 'NIST AI RMF GOVERN-2',
    smartGuidance: {
      specific: 'Designate a Lead Security Telemetry Engineer accountable for AI logging integrity.',
      measurable: 'Quarterly review of AI log sources with zero unmonitored production endpoints.',
      achievable: 'Formalize ownership in SecOps RACI matrix and log architecture documentation.',
      relevant: 'Ensures logging pipelines do not break during model migrations or API upgrades.',
      timeBound: 'Designate within 30 days.',
      suggestedArtifacts: ['AI Logging Pipeline RACI Matrix', 'AI Telemetry Architecture Spec', 'Quarterly Log Completeness Sign-Off']
    }
  },
  {
    id: 'MON-03.1',
    code: 'MON',
    category: 'Security Monitoring',
    domain: 'Foundational',
    level: 3,
    name: 'Prompt, response, and agent-action telemetry centralized in the SIEM',
    description: 'Prompts, responses, and agent tool/MCP invocations from production AI deployments stream into the enterprise SIEM under a standardized schema, with sensitive data masked before persistence.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['LOG-03', 'LOG-07', 'LOG-14', 'LOG-15', 'LOG-08'],
    externalRefs: 'OWASP LLM02 Sensitive Information Disclosure, OWASP ASI02 Tool Misuse, OpenTelemetry GenAI',
    smartGuidance: {
      specific: 'Stream structured JSON telemetry (OpenTelemetry GenAI standard) from AI gateways into SIEM (Splunk/Sentinel/Elastic).',
      measurable: '100% of high-criticality AI interactions indexed in SIEM within < 60s latency.',
      achievable: 'Deploy gateway logging plugins with inline PII masking before ingestion.',
      relevant: 'Provides security analysts with complete context for AI incident investigations.',
      timeBound: 'Deploy in 60 days.',
      suggestedArtifacts: ['OpenTelemetry GenAI Log Forwarder Config', 'SIEM AI Data Parser / Data Model', 'PII Masking Filter Verification']
    }
  },
  {
    id: 'MON-03.2',
    code: 'MON',
    category: 'Security Monitoring',
    domain: 'Foundational',
    level: 3,
    name: 'AI-specific detection content with routed alerts',
    description: 'The SIEM runs AI-specific detection rules covering guardrail violations, sensitive data disclosures, abnormal token volumes, and unauthorized tool calls, routing alerts to an on-call queue with SLA.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['LOG-03', 'LOG-05', 'LOG-13'],
    externalRefs: 'OWASP LLM01 Prompt Injection, OWASP LLM02, MITRE ATLAS, OWASP ASI01 Agent Goal Hijack',
    smartGuidance: {
      specific: 'Author and deploy 10+ core SIEM detection rules for prompt injection, jailbreaks, and token spikes.',
      measurable: 'Alerts triaged by SOC within standard 30-minute high-severity SLA.',
      achievable: 'Import MITRE ATLAS Sigma detection rules into SIEM alert correlation engine.',
      relevant: 'Enables active detection of exploitation attempts against LLM applications.',
      timeBound: 'Operationalize in 60 days.',
      suggestedArtifacts: ['SIEM AI Detection Rule Repo (Sigma/Splunk SPL)', 'SOC Alert Triage SOP for AI', 'Monthly True-Positive Report']
    }
  },
  {
    id: 'MON-04.1',
    code: 'MON',
    category: 'Security Monitoring',
    domain: 'Foundational',
    level: 4,
    name: 'End-to-end auditability for agent and delegation chains',
    description: 'A randomly selected agent session can be reconstructed on demand from telemetry, showing user intent, agent reasoning, tool calls, delegation hops, and downstream resource access in a single distributed trace.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['LOG-07', 'LOG-08', 'LOG-14', 'LOG-15'],
    externalRefs: 'OWASP ASI02 Tool Misuse, ASI05 Cascading Failures, OpenTelemetry distributed tracing for GenAI',
    smartGuidance: {
      specific: 'Instrument all agent frameworks (LangGraph, CrewAI, AutoGen) with OpenTelemetry trace context propagation.',
      measurable: '100% of agent sessions fully reconstructible in Jaeger/Dynatrace/Datadog in < 2 minutes.',
      achievable: 'Propagate W3C TraceContext headers across all agent tool and sub-agent calls.',
      relevant: 'Essential for root-cause analysis when autonomous agents trigger cascading errors.',
      timeBound: 'Deploy in 90 days.',
      suggestedArtifacts: ['Distributed Trace Span Definitions', 'Agent Session Reconstruction Demo Script', 'Tracing Coverage Audit']
    }
  },
  {
    id: 'MON-04.2',
    code: 'MON',
    category: 'Security Monitoring',
    domain: 'Foundational',
    level: 4,
    name: 'Baseline-derived AI threat detection running at SOC cadence',
    description: 'AI-specific detection rules fire on deviations from statistical baselines computed from observed telemetry (prompt injection, jailbreak attempts, anomalous action sequences, abnormal delegation depth).',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['LOG-03', 'LOG-05', 'LOG-13'],
    externalRefs: 'OWASP LLM01, LLM02, LLM10 Unbounded Consumption, MITRE ATLAS, NIST AI RMF MEASURE-2.8',
    smartGuidance: {
      specific: 'Implement Machine Learning behavioral anomaly detection on user prompt distributions and agent call frequencies.',
      measurable: 'Statistically significant anomaly detection running with false positive rate < 5%.',
      achievable: 'Connect User and Entity Behavior Analytics (UEBA) engine to AI gateway log streams.',
      relevant: 'Catches sophisticated, low-and-slow adversarial attacks that bypass static regexes.',
      timeBound: 'Implement in 90 days.',
      suggestedArtifacts: ['UEBA AI Anomaly Model Definitions', 'Baseline Deviation Alert Dashboard', 'Detection Tuning Change Log']
    }
  },
  {
    id: 'MON-04.3',
    code: 'MON',
    category: 'Security Monitoring',
    domain: 'Foundational',
    level: 4,
    name: 'Sensitive-data detection events on AI flows consumed by the SIEM',
    description: 'AI inputs and outputs are inspected in real time for sensitive data (PII, credentials, proprietary IP), with detection events tagged by user/agent identity and data classification forwarded to the SIEM.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['LOG-14', 'LOG-15', 'LOG-03'],
    externalRefs: 'OWASP LLM02 Sensitive Information Disclosure, OWASP LLM06, NIST AI RMF MEASURE-2.6',
    smartGuidance: {
      specific: 'Deploy inline DLP inspection in AI gateway forwarding violation events to SIEM.',
      measurable: '100% of sensitive data pattern matches logged with classification tags and hashed matches.',
      achievable: 'Integrate Microsoft Purview DLP / AWS Macie / Google Cloud DLP API with AI reverse proxy.',
      relevant: 'Provides quantifiable metrics on attempted data exfiltration through AI prompts.',
      timeBound: 'Deploy in 90 days.',
      suggestedArtifacts: ['DLP Gateway Filter Rules', 'SIEM Sensitive Data Alert Stream', 'DLP Violation Incident Metrics']
    }
  },
  {
    id: 'MON-05.1',
    code: 'MON',
    category: 'Security Monitoring',
    domain: 'Foundational',
    level: 5,
    name: 'Atomic automated response on high-severity AI events',
    description: 'High-severity AI events trigger automated SOAR containment within minutes of detection (session termination, credential revocation, model throttling, or circuit-breaker shutdown) with post-action review.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['LOG-03', 'LOG-05', 'LOG-13'],
    externalRefs: 'OWASP LLM01, LLM10, OWASP ASI01 Agent Goal Hijack, NIST AI RMF MANAGE-4',
    smartGuidance: {
      specific: 'Build automated SOAR playbooks (Splunk SOAR / Cortex XSOAR) for autonomous incident isolation.',
      measurable: 'Automated containment executed in < 120 seconds from high-confidence alert trigger.',
      achievable: 'Wire SIEM alert webhooks to gateway API revocation and firewall isolation endpoints.',
      relevant: 'Prevents mass automated data exfiltration or runaway rogue agent loops.',
      timeBound: 'Deploy in 120 days.',
      suggestedArtifacts: ['SOAR AI Automated Response Playbook', 'Automated Containment Execution Logs', 'Post-Action Incident Review SOP']
    }
  },
  {
    id: 'MON-05.2',
    code: 'MON',
    category: 'Security Monitoring',
    domain: 'Foundational',
    level: 5,
    name: 'AI threat hunting and cross-deployment behavioral baselines',
    description: 'An AI threat-hunting program conducts proactive, intelligence-driven hunts on a recurring cadence, generating new detection rules and maintaining cross-deployment behavioral baselines across the AI estate.',
    mode: 'Either',
    deploymentTypes: ['All'],
    aicmMapping: ['LOG-05', 'LOG-03', 'LOG-13'],
    externalRefs: 'MITRE ATLAS, OWASP LLM / ASI Top 10, NIST AI RMF MEASURE-2.7, MANAGE-4.1',
    smartGuidance: {
      specific: 'Execute monthly AI threat hunting campaigns mapped to MITRE ATLAS attack matrices.',
      measurable: 'Each hunt produces at least one new synthetic detection rule or playbook refinement.',
      achievable: 'Form dedicated AI threat-hunting pod within advanced SecOps team.',
      relevant: 'Discovers zero-day prompt injection techniques and emerging agentic attack vectors.',
      timeBound: 'Institutionalize in 120 days.',
      suggestedArtifacts: ['AI Threat Hunt Methodology & Reports', 'MITRE ATLAS Coverage Heatmap', 'Detection Engineering Change PRs']
    }
  }
];
