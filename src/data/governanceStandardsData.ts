export interface Iso42001Clause {
  clause: string; // e.g. "Clause 5.2" or "Annex A.8.4"
  title: string;
  section: string; // e.g. "5. Leadership" or "Annex A: AI Controls"
  description: string;
  requiredEvidenceArtifact: string;
  mappedCategoryCodes: string[];
}

export interface EuAiActClassificationRule {
  tier: 'Unacceptable' | 'High-Risk' | 'Limited' | 'Minimal';
  title: string;
  articles: string;
  description: string;
  statutoryObligations: string[];
  mandatoryTechnicalDossier: string[];
}

export interface OwaspLlmMapping {
  code: string; // e.g. "LLM01"
  name: string;
  description: string;
  mitigationRequirement: string;
  mappedCategory: string;
  mitreAtlasId: string;
}

export const ISO_42001_CLAUSES: Iso42001Clause[] = [
  {
    clause: 'Clause 4.2',
    title: 'Understanding Needs and Expectations of Interested Parties',
    section: '4. Context of the Organization',
    description: 'Determine interested parties relevant to AI system, requirements, and legal/regulatory compliance obligations.',
    requiredEvidenceArtifact: 'Stakeholder Expectation Register & Legal Requirements Log',
    mappedCategoryCodes: ['GOV', 'CMP']
  },
  {
    clause: 'Clause 5.2',
    title: 'AI Policy & Executive Commitment',
    section: '5. Leadership',
    description: 'Establish, implement and maintain an approved organizational AI policy aligned with business objectives and ethics.',
    requiredEvidenceArtifact: 'Executive Approved Enterprise AI Policy & Ethics Charter',
    mappedCategoryCodes: ['GOV', 'ORG']
  },
  {
    clause: 'Clause 5.3',
    title: 'Organizational Roles, Responsibilities and Authorities',
    section: '5. Leadership',
    description: 'Assign and communicate responsibilities and authorities for key AI management and risk oversight roles.',
    requiredEvidenceArtifact: 'AI Governance RACI Matrix & Model Risk Committee Charter',
    mappedCategoryCodes: ['GOV', 'ORG']
  },
  {
    clause: 'Clause 6.1.2',
    title: 'AI Risk Assessment Process',
    section: '6. Planning',
    description: 'Define and apply an AI risk assessment process identifying risks of harm, bias, safety degradation, and rights violations.',
    requiredEvidenceArtifact: 'Formal AI Risk Assessment Methodology & Risk Register',
    mappedCategoryCodes: ['RSK', 'GOV']
  },
  {
    clause: 'Clause 6.1.3',
    title: 'AI Risk Treatment & Mitigation Controls',
    section: '6. Planning',
    description: 'Select appropriate risk treatment options and implement controls from Annex A to mitigate identified AI risks.',
    requiredEvidenceArtifact: 'AI Risk Treatment Plan & Statement of Applicability (SoA)',
    mappedCategoryCodes: ['RSK', 'SEC', 'APP']
  },
  {
    clause: 'Clause 7.2',
    title: 'Competence & AI Literacy',
    section: '7. Support',
    description: 'Ensure persons performing work under organizational control are competent with verifiable AI skills and ethics training.',
    requiredEvidenceArtifact: 'AI Workforce Training Curriculum & Competency Audit Records',
    mappedCategoryCodes: ['ORG']
  },
  {
    clause: 'Clause 8.2',
    title: 'AI System Impact Assessment',
    section: '8. Operation',
    description: 'Conduct and document impact assessments assessing societal, ethical, and fundamental rights impacts of the AI system.',
    requiredEvidenceArtifact: 'Algorithmic Impact Assessment (AIA) & DPIA Dossier',
    mappedCategoryCodes: ['CMP', 'RSK', 'DAT']
  },
  {
    clause: 'Clause 8.4',
    title: 'AI Lifecycle Controls & Objective Evaluation',
    section: '8. Operation',
    description: 'Implement controls across the AI system lifecycle including design, data collection, training, testing, and deployment.',
    requiredEvidenceArtifact: 'MLOps Lifecycle Security Gates & CI/CD Pipeline Telemetry',
    mappedCategoryCodes: ['DEV', 'MOD', 'OPS']
  },
  {
    clause: 'Clause 9.1',
    title: 'Monitoring, Measurement, Analysis and Evaluation',
    section: '9. Performance Evaluation',
    description: 'Monitor AI system metrics (accuracy, drift, latency, fairness, security telemetry) and evaluate performance against criteria.',
    requiredEvidenceArtifact: 'Continuous Drift & Reliability Telemetry Logs (Prometheus/Grafana export)',
    mappedCategoryCodes: ['MON', 'OPS']
  },
  {
    clause: 'Clause 9.2',
    title: 'Internal Audit of AIMS',
    section: '9. Performance Evaluation',
    description: 'Conduct internal audits at planned intervals to ensure the AI management system conforms to requirements.',
    requiredEvidenceArtifact: 'Independent Internal AI Audit Report & Remediation Log',
    mappedCategoryCodes: ['CMP', 'GOV']
  },
  {
    clause: 'Annex A.5',
    title: 'Policies Related to AI',
    section: 'Annex A: Controls',
    description: 'Documented policies covering responsible AI, acceptable use, and transparency.',
    requiredEvidenceArtifact: 'AI Acceptable Use Policy (AUP)',
    mappedCategoryCodes: ['GOV']
  },
  {
    clause: 'Annex A.6',
    title: 'Internal Organization & Accountability',
    section: 'Annex A: Controls',
    description: 'Separation of duties, independent verification and validation (IV&V), and cross-functional review.',
    requiredEvidenceArtifact: 'Independent IV&V Testing Attestation',
    mappedCategoryCodes: ['ORG', 'GOV']
  },
  {
    clause: 'Annex A.7',
    title: 'Resources for AI Systems (Data & Compute)',
    section: 'Annex A: Controls',
    description: 'Data quality governance, provenance tracing, compute resource allocation, and environmental accounting.',
    requiredEvidenceArtifact: 'Data Provenance Sheet & GPU Compute Environmental Ledger',
    mappedCategoryCodes: ['DAT', 'INF']
  },
  {
    clause: 'Annex A.8',
    title: 'AI System Impact & Transparency',
    section: 'Annex A: Controls',
    description: 'System transparency, model cards, explanations for affected individuals, and logging.',
    requiredEvidenceArtifact: 'Standardized Model Card & User Recourse Protocol',
    mappedCategoryCodes: ['MOD', 'APP', 'CMP']
  },
  {
    clause: 'Annex A.9',
    title: 'AI System Operational Controls & Robustness',
    section: 'Annex A: Controls',
    description: 'Adversarial robustness, fail-safe boundaries, prompt injection guardrails, and model signing.',
    requiredEvidenceArtifact: 'Adversarial Red Team Penetration Testing Report',
    mappedCategoryCodes: ['SEC', 'APP', 'MOD', 'IR']
  },
  {
    clause: 'Annex A.10',
    title: 'Third-Party Relationships & Supply Chain',
    section: 'Annex A: Controls',
    description: 'Vendor risk assessments, AI-BOMs, SLA enforcement, and model weight provenance.',
    requiredEvidenceArtifact: 'CycloneDX AI-BOM & Third-Party Vendor AI-CAIQ Assessment',
    mappedCategoryCodes: ['RSK', 'DEV']
  }
];

export const EU_AI_ACT_CLASSIFICATIONS: Record<string, EuAiActClassificationRule> = {
  unacceptable: {
    tier: 'Unacceptable',
    title: 'Prohibited AI Practices (Strict Statutory Ban)',
    articles: 'EU AI Act Article 5',
    description: 'AI systems that deploy subliminal techniques, exploit vulnerabilities (age, disability), social scoring by public authorities, or real-time remote biometric identification in public spaces for law enforcement (with narrow exceptions).',
    statutoryObligations: [
      'Immediate decommissioning and prohibition of deployment within the European Union',
      'Cannot be certified or placed on the market under any condition',
      'Fines up to €35M or 7% of worldwide annual turnover (Article 99)'
    ],
    mandatoryTechnicalDossier: [
      'Cease and Desist Attestation',
      'Architecture Disassembly Verification'
    ]
  },
  highRisk: {
    tier: 'High-Risk',
    title: 'High-Risk AI Systems (Mandatory Conformity Assessment & Annex IV)',
    articles: 'EU AI Act Articles 6, 8-15, Annex III & IV',
    description: 'AI systems used as safety components of products or in Annex III areas (critical infrastructure, credit scoring, employment recruitment, access to education, biometric identification, law enforcement, administration of justice).',
    statutoryObligations: [
      'Establish and maintain continuous Risk Management System (Article 9)',
      'Data Governance & representative training/testing datasets (Article 10)',
      'Produce comprehensive Annex IV Technical Documentation before launch (Article 11)',
      'Automated record-keeping and event logging across system lifecycle (Article 12)',
      'Transparency and provision of instructions for use to deployers (Article 13)',
      'Design for effective Human-in-the-Loop oversight (Article 14)',
      'State-of-the-art accuracy, robustness and cybersecurity mitigations (Article 15)',
      'Registration in official EU AI Database prior to deployment (Article 49)',
      'Post-market monitoring and serious incident reporting to market authorities (Articles 72 & 73)'
    ],
    mandatoryTechnicalDossier: [
      'Annex IV Technical File (General description, design specs, validation data)',
      'Fundamental Rights Impact Assessment (FRIA - Article 27)',
      'Data Protection Impact Assessment (DPIA - GDPR Art 35)',
      'Continuous Risk Management System File',
      'Cybersecurity & Adversarial Red Team Log',
      'EU Declaration of Conformity & CE Marking Dossier'
    ]
  },
  limited: {
    tier: 'Limited',
    title: 'Specific Transparency Obligations',
    articles: 'EU AI Act Article 50 (Formerly Art 52)',
    description: 'AI systems interacting directly with humans (chatbots, customer service agents), emotion recognition, biometric categorization, or generating deepfakes / synthetic audio-visual content.',
    statutoryObligations: [
      'Inform natural persons that they are interacting with an AI system in a timely and clear manner',
      'Detect and label AI-generated synthetic audio, image, video or text outputs (machine-readable watermarks)',
      'Disclose emotion recognition or biometric categorization processing to subjects'
    ],
    mandatoryTechnicalDossier: [
      'User Transparency Notice & UI Disclosure Screenshots',
      'Synthetic Media Watermarking Implementation Attestation',
      'System Architecture Specification'
    ]
  },
  minimal: {
    tier: 'Minimal',
    title: 'Minimal / No Specific Risk',
    articles: 'EU AI Act Article 95 (Codes of Conduct)',
    description: 'AI systems not falling into Unacceptable, High-Risk, or Limited Risk categories (e.g. AI-enabled video games, spam filters, inventory optimization).',
    statutoryObligations: [
      'No mandatory statutory obligations under the AI Act',
      'Voluntary adherence to EU Codes of Conduct and ISO/IEC 42001 recommended'
    ],
    mandatoryTechnicalDossier: [
      'Self-Declaration of Scope & Minimal Risk Justification Memo'
    ]
  }
};

export const OWASP_LLM_TOP_10: OwaspLlmMapping[] = [
  {
    code: 'LLM01',
    name: 'Prompt Injection (Direct & Indirect)',
    description: 'Manipulating LLM behavior via crafted inputs, malicious prompt payloads in retrieved RAG context, or external web browsing.',
    mitigationRequirement: 'Layered semantic firewalls, input sanitization, token isolation, and prompt guardrails.',
    mappedCategory: 'APP',
    mitreAtlasId: 'AML.T0051 (LLM Prompt Injection)'
  },
  {
    code: 'LLM02',
    name: 'Insecure Output Handling',
    description: 'Blindly passing model output to backend interpreters, SQL compilers, or client browsers without validation.',
    mitigationRequirement: 'Strict output schema parsing, AST validation, HTML escaping, and prepared statements.',
    mappedCategory: 'APP',
    mitreAtlasId: 'AML.T0043 (Craft Adversarial Data)'
  },
  {
    code: 'LLM03',
    name: 'Training Data Poisoning',
    description: 'Adversary compromises training sets or vector embeddings to introduce backdoors, hallucinations, or biased associations.',
    mitigationRequirement: 'Cryptographic data hashes, anomaly detection on embeddings, and curated data pipelines.',
    mappedCategory: 'DAT',
    mitreAtlasId: 'AML.T0018 (Backdoor ML Model)'
  },
  {
    code: 'LLM04',
    name: 'Model Denial of Service (DoS)',
    description: 'Crafting complex queries or recursive tool loops that consume excessive compute, GPU VRAM, or API quota.',
    mitigationRequirement: 'Rate limiting, token caps, request timeouts, and compute circuit breakers.',
    mappedCategory: 'INF',
    mitreAtlasId: 'AML.T0029 (Denial of Service)'
  },
  {
    code: 'LLM05',
    name: 'Supply Chain Vulnerabilities',
    description: 'Compromised base weights, poisoned dependencies (PyTorch/Transformers packages), or untrusted fine-tuned weights.',
    mitigationRequirement: 'CycloneDX AI-BOMs, model weight signature verification (sigstore/cosign), and package proxying.',
    mappedCategory: 'MOD',
    mitreAtlasId: 'AML.T0010 (Supply Chain Compromise)'
  },
  {
    code: 'LLM06',
    name: 'Sensitive Information Disclosure',
    description: 'Model memorizes or leaks proprietary data, PII, API keys, or confidential trade secrets in completions.',
    mitigationRequirement: 'PII redacting proxies (Presidio), differential privacy, and unlearning verification.',
    mappedCategory: 'DAT',
    mitreAtlasId: 'AML.T0024 (Exfiltration via ML Inference)'
  },
  {
    code: 'LLM07',
    name: 'Insecure Plugin / Agent Design (MCP)',
    description: 'Autonomous agents calling external tools with excessive privilege, missing authorization, or unconstrained execution.',
    mitigationRequirement: 'Non-human IAM, scoped MCP tool permissions, and mandatory Human-in-the-Loop approval for state-mutating actions.',
    mappedCategory: 'IAM',
    mitreAtlasId: 'AML.T0054 (LLM Tool Calling Abuse)'
  },
  {
    code: 'LLM08',
    name: 'Excessive Agency',
    description: 'Granting AI systems open-ended autonomy to make consequential decisions without human oversight or kill switches.',
    mitigationRequirement: 'Strict tool allowlists, rate-limiting on destructive actions, and instant supervisor deactivation triggers.',
    mappedCategory: 'GOV',
    mitreAtlasId: 'AML.T0054'
  },
  {
    code: 'LLM09',
    name: 'Overreliance & Automation Bias',
    description: 'Personnel blindly accepting AI output without critical verification, resulting in legal or operational disasters.',
    mitigationRequirement: 'Cognitive forcing functions, mandatory source citations, and confidence level disclosures.',
    mappedCategory: 'ORG',
    mitreAtlasId: 'AML.T0040'
  },
  {
    code: 'LLM10',
    name: 'Model Theft & Weight Extraction',
    description: 'Extracting proprietary weights or system prompts via side-channel queries, inversion attacks, or memory dumps.',
    mitigationRequirement: 'Confidential computing enclaves, weight encryption at rest, and query fingerprinting.',
    mappedCategory: 'SEC',
    mitreAtlasId: 'AML.T0024'
  }
];
