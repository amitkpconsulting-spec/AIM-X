export interface NistAiRmfItem {
  id: string; // e.g. "GOVERN-1.1"
  function: 'GOVERN' | 'MAP' | 'MEASURE' | 'MANAGE';
  categoryTitle: string; // e.g. "Govern-1: Policies, processes..."
  subcategoryTitle: string; // e.g. "Govern 1.1: Legal and regulatory requirements"
  suggestedActions: string[];
  transparencyAndDocumentation: string[];
  questionsForDiscussion?: string[];
  references: string[];
  mappedAisMmCategories: string[]; // e.g. ['GOV', 'CMP']
  iso42001Clause?: string;
  euAiActArticle?: string;
}

export const NIST_AI_RMF_ITEMS: NistAiRmfItem[] = [
  // =========================================================================
  // GOVERN FUNCTION
  // =========================================================================
  {
    id: 'GOVERN-1.1',
    function: 'GOVERN',
    categoryTitle: 'Govern-1: Policies, processes, procedures and practices across the organization related to mapping, measuring and managing AI risks are in place, transparent, and implemented effectively',
    subcategoryTitle: 'Govern 1.1: Legal and regulatory requirements',
    suggestedActions: [
      'Maintain awareness of legal and regulatory considerations and requirements specific to industry, sector, and business purpose, as well as the application context of the deployed AI system.',
      'Align risk management efforts with applicable legal standards (e.g. EU AI Act, US Federal guidelines, state privacy laws).',
      'Maintain policies for training (and re-training) organizational staff about necessary legal or regulatory considerations that may impact AI-related design, development and deployment activities.'
    ],
    transparencyAndDocumentation: [
      'To what extent has the entity defined and documented the regulatory environment—including minimum requirements in laws and regulations?',
      'When assessing an AI system, has existing applicable legislation or regulatory guidance been reviewed, followed and documented?',
      'Has the system been reviewed for its compliance to relevant laws, regulations, standards, and guidance?'
    ],
    questionsForDiscussion: [
      'Are compliance obligations mapped across all jurisdictions where the AI operates?',
      'How frequently are regulatory trackers updated as new frontier AI bills pass?'
    ],
    references: [
      'Andrew Smith, "Using Artificial Intelligence and Algorithms," FTC Business Blog (2020)',
      'Rebecca Kelly Slaughter, "Algorithms and Economic Justice," ISP Digital Future Whitepaper (2021)',
      'GAO-21-519SP: AI Accountability Framework for Federal Agencies & Other Entities'
    ],
    mappedAisMmCategories: ['GOV', 'CMP'],
    iso42001Clause: 'Clause 6.1.2 & Clause 4.2',
    euAiActArticle: 'Article 9 & Article 4'
  },
  {
    id: 'GOVERN-1.2',
    function: 'GOVERN',
    categoryTitle: 'Govern-1: Transparent policies, processes, procedures',
    subcategoryTitle: 'Govern 1.2: Characteristics of trustworthy AI',
    suggestedActions: [
      'Establish and maintain formal AI risk management policies that address AI system trustworthy characteristics throughout the system lifecycle.',
      'Define key terms and concepts related to AI systems and scope of intended uses.',
      'Align to broader data governance policies and practices, particularly the use of sensitive or otherwise risky data.',
      'Detail standards for experimental design, data quality, and model training.',
      'Outline and document risk mapping and measurement processes and standards.',
      'Detail model testing and validation processes.',
      'Establish the frequency and detail for monitoring, auditing and review processes.',
      'Establish whistleblower policies to facilitate reporting of serious AI system concerns.'
    ],
    transparencyAndDocumentation: [
      'To what extent do these policies foster public trust and confidence in the use of the AI system?',
      'What policies has the entity developed to ensure the use of the AI system is consistent with its stated values and principles?',
      'To what extent are model outputs consistent with the entity’s values and principles to foster public trust and equity?'
    ],
    questionsForDiscussion: [
      'Does the organization have an approved AI Acceptable Use Policy and Ethics Charter?',
      'Are third-party foundation models evaluated under identical trustworthy AI standards?'
    ],
    references: [
      'OCC Comptroller’s Handbook: Model Risk Management (2021)',
      'GAO-21-519SP: AI Accountability Framework',
      'PEAT: Create a Formal Equitable AI Policy'
    ],
    mappedAisMmCategories: ['GOV', 'ORG'],
    iso42001Clause: 'Clause 5.2 (AI Policy)',
    euAiActArticle: 'Article 10 & 14'
  },
  {
    id: 'GOVERN-1.3',
    function: 'GOVERN',
    categoryTitle: 'Govern-1: Transparent policies, processes, procedures',
    subcategoryTitle: 'Govern 1.3: Risk management processes and procedures',
    suggestedActions: [
      'Establish policies to define mechanisms for measuring or understanding an AI system’s potential impacts via regular impact assessments.',
      'Define mechanisms for measuring likelihood of impacts and magnitude at key stages in the AI lifecycle.',
      'Establish qualitative (RAG scales) or econometric assessment scales for measuring potential AI system impact.',
      'Establish policies for assigning overall risk rating (Impact x Likelihood) across portfolio.'
    ],
    transparencyAndDocumentation: [
      'What metrics has the entity developed to measure performance of the AI system and components?',
      'What assessments has the entity conducted on data security and privacy impacts associated with the AI system?'
    ],
    questionsForDiscussion: [
      'Is there an approved Enterprise Risk Appetite Statement calibrated for autonomous systems?'
    ],
    references: [
      'FRB SR 11-7: Guidance on Model Risk Management',
      'OCC Enterprise Risk Appetite Statement',
      'GAO-17-63: Enterprise Risk Management Good Practices'
    ],
    mappedAisMmCategories: ['GOV', 'RSK'],
    iso42001Clause: 'Clause 6.1 (Actions to address risks)',
    euAiActArticle: 'Article 9 (Risk Management System)'
  },
  {
    id: 'GOVERN-1.4',
    function: 'GOVERN',
    categoryTitle: 'Govern-1: Transparent policies, processes, procedures',
    subcategoryTitle: 'Govern 1.4: Transparent policies, procedures, and documentation controls',
    suggestedActions: [
      'Establish and regularly review documentation policies covering business justification, assumptions, training data, algorithmic methodology, and downstream dependencies.',
      'Standardize model documentation inventory system and review its completeness.',
      'Establish public disclosure mechanisms for impact assessments, audits, and model cards.'
    ],
    transparencyAndDocumentation: [
      'To what extent has the entity clarified roles, responsibilities, and delegated authorities?',
      'How will performance metrics be monitored after deployment for distributional shift or drift?'
    ],
    references: [
      'Margaret Mitchell et al., "Model Cards for Model Reporting" (2019)',
      'Timnit Gebru et al., "Datasheets for Datasets" (2021)',
      'IBM FactSheets: Increasing Trust in AI Services'
    ],
    mappedAisMmCategories: ['GOV', 'MOD', 'ORG'],
    iso42001Clause: 'Clause 7.5 (Documented information)',
    euAiActArticle: 'Article 11 & Annex IV (Technical Documentation)'
  },
  {
    id: 'GOVERN-1.5',
    function: 'GOVERN',
    categoryTitle: 'Govern-1: Transparent policies, processes, procedures',
    subcategoryTitle: 'Govern 1.5: Ongoing monitoring and review of risk management',
    suggestedActions: [
      'Establish policies to allocate appropriate capacity for assessing impacts of AI systems on individuals and communities.',
      'Establish procedures for monitoring and addressing system performance, bias, and security across the lifecycle.',
      'Establish AI incident response policies and recourse mechanisms for contestation.'
    ],
    transparencyAndDocumentation: [
      'To what extent does the system consistently measure progress towards stated goals?',
      'Did the organization establish recourse mechanisms for contested algorithmic outcomes?'
    ],
    references: [
      'NIST SP 800-61 Rev 2: Computer Security Incident Handling Guide',
      'NIST Cybersecurity Framework 2.0'
    ],
    mappedAisMmCategories: ['GOV', 'MON', 'IR', 'OPS'],
    iso42001Clause: 'Clause 9.1 & Clause 10.1',
    euAiActArticle: 'Article 72 (Post-market Monitoring)'
  },
  {
    id: 'GOVERN-1.6',
    function: 'GOVERN',
    categoryTitle: 'Govern-1: Transparent policies, processes, procedures',
    subcategoryTitle: 'Govern 1.6: Inventory of AI systems and models',
    suggestedActions: [
      'Establish and mandate an enterprise-wide AI Model and System Inventory Registry.',
      'Assign dedicated inventory owners and capture source code links, data dictionaries, incident plans, and risk ratings.',
      'Include all models (in-house, third-party, frontier API, fine-tuned, and embedded).'
    ],
    transparencyAndDocumentation: [
      'Who is responsible for documenting and maintaining the AI system inventory details?',
      'What processes exist for tracking model versions, weights hashes, and metadata?'
    ],
    references: [
      'OCC Model Inventory Guidance (2021)',
      'IEEE 1012 Risk-based Integrity Level Schema'
    ],
    mappedAisMmCategories: ['GOV', 'ORG', 'MOD'],
    iso42001Clause: 'Clause 8.1 & Annex A.8',
    euAiActArticle: 'Article 49 & 71 (EU Database Registration)'
  },
  {
    id: 'GOVERN-1.7',
    function: 'GOVERN',
    categoryTitle: 'Govern-1: Transparent policies, processes, procedures',
    subcategoryTitle: 'Govern 1.7: Decommissioning and phasing out AI systems',
    suggestedActions: [
      'Establish formal AI decommissioning policies addressing business continuity, dependencies, regulatory retention, and forensic data preservation.',
      'Delineate storage retention schedules for model weights, intermediate activations, prompts, and audit trails.'
    ],
    transparencyAndDocumentation: [
      'What processes exist for safe decommissioning and data purging without violating compliance retention?'
    ],
    references: [
      'Bureau of Land Management Information System Decommissioning Guide',
      'Center for Democracy & Technology Data Deletion Framework'
    ],
    mappedAisMmCategories: ['GOV', 'INF', 'DAT'],
    iso42001Clause: 'Clause 8.1 & Annex A.9',
    euAiActArticle: 'Article 12 (Record-keeping)'
  },
  {
    id: 'GOVERN-2.1',
    function: 'GOVERN',
    categoryTitle: 'Govern-2: Accountability structures & empowered teams',
    subcategoryTitle: 'Govern 2.1: Roles, responsibilities and lines of communication',
    suggestedActions: [
      'Establish policies defining AI risk management roles (Board, Senior Leadership, Model Risk Officers, AI Ethics Council, ML Engineers, 2LOD/3LOD Auditors).',
      'Separate development functions from independent validation/testing functions to ensure objective course correction.',
      'Establish clear escalation paths for safety and compliance concerns.'
    ],
    transparencyAndDocumentation: [
      'Who is ultimately accountable for the decisions of the AI?',
      'Are the responsibilities of personnel involved across the AI lifecycle clearly documented in RACI matrices?'
    ],
    references: [
      'FRB SR 11-7 Supervisory Guidance on Model Risk Management',
      'ISO/IEC CD 5339 Section 6'
    ],
    mappedAisMmCategories: ['GOV', 'ORG'],
    iso42001Clause: 'Clause 5.3 (Organizational roles, responsibilities and authorities)',
    euAiActArticle: 'Article 16 (Obligations of Providers)'
  },
  {
    id: 'GOVERN-2.2',
    function: 'GOVERN',
    categoryTitle: 'Govern-2: Accountability structures & empowered teams',
    subcategoryTitle: 'Govern 2.2: Risk management training and organizational literacy',
    suggestedActions: [
      'Deliver ongoing role-specific education on AI security, legal compliance, prompt injection, and trustworthy AI.',
      'Differentiate technical training for ML engineers vs oversight training for legal/compliance personnel.'
    ],
    transparencyAndDocumentation: [
      'Are staff trained to interpret model outputs, detect bias, and report security vulnerabilities?'
    ],
    references: [
      'PEAT Developing Staff Trainings for Equitable AI'
    ],
    mappedAisMmCategories: ['ORG', 'GOV'],
    iso42001Clause: 'Clause 7.2 (Competence) & Clause 7.3 (Awareness)',
    euAiActArticle: 'Article 4 (AI Literacy)'
  },
  {
    id: 'GOVERN-2.3',
    function: 'GOVERN',
    categoryTitle: 'Govern-2: Accountability structures & empowered teams',
    subcategoryTitle: 'Govern 2.3: Executive leadership responsibility and board oversight',
    suggestedActions: [
      'Executive management declares AI risk tolerances and actively participates in governance councils.',
      'Charter a Board-level or Executive Committee for AI Risk & Safety.'
    ],
    transparencyAndDocumentation: [
      'Did the organization’s Board sponsor and actively review the enterprise AI governance program?'
    ],
    references: [
      'FRB SR 11-7',
      'OSFI Guideline E-23'
    ],
    mappedAisMmCategories: ['GOV', 'ORG'],
    iso42001Clause: 'Clause 5.1 (Leadership and commitment)',
    euAiActArticle: 'Article 16 & 25'
  },
  {
    id: 'GOVERN-3.1',
    function: 'GOVERN',
    categoryTitle: 'Govern-3: Workforce diversity, equity and multidisciplinary perspectives',
    subcategoryTitle: 'Govern 3.1: Multidisciplinary decision-making on risk across lifecycle',
    suggestedActions: [
      'Integrate cross-functional teams combining data science, legal counsel, cybersecurity, ethics, and human factors.',
      'Seek external civil society or domain specialist review where internal expertise is lacking.'
    ],
    transparencyAndDocumentation: [
      'Are non-technical perspectives included in the review of AI systems before deployment?'
    ],
    references: [
      'Dylan Walsh, "How can human-centered AI fight bias in machines?" MIT Sloan (2021)',
      'Sina Fazelpour & Maria De-Arteaga (2022)'
    ],
    mappedAisMmCategories: ['ORG', 'RSK'],
    iso42001Clause: 'Clause 7.2 & Annex A.6',
    euAiActArticle: 'Article 14'
  },
  {
    id: 'GOVERN-3.2',
    function: 'GOVERN',
    categoryTitle: 'Govern-3: Workforce diversity & human-AI configurations',
    subcategoryTitle: 'Govern 3.2: Roles and responsibilities for human-AI configurations & oversight',
    suggestedActions: [
      'Define clear protocols for Human-in-the-Loop (HITL), Human-on-the-Loop (HOTL), and Human-in-Command.',
      'Mitigate cognitive hazards such as automation bias and selective adherence.'
    ],
    transparencyAndDocumentation: [
      'To what extent is the level of human oversight documented and tested for operational validity?'
    ],
    references: [
      'Madeleine Clare Elish, "Moral Crumple Zones: Cautionary tales in human-robot interaction" (2019)',
      'National Academies: Human-AI Teaming (2022)'
    ],
    mappedAisMmCategories: ['GOV', 'ORG', 'APP'],
    iso42001Clause: 'Annex A.6.2 & A.7.4',
    euAiActArticle: 'Article 14 (Human Oversight)'
  },
  {
    id: 'GOVERN-4.1',
    function: 'GOVERN',
    categoryTitle: 'Govern-4: Culture of critical thinking and safety-first mindset',
    subcategoryTitle: 'Govern 4.1: Three Lines of Defense & Effective Challenge',
    suggestedActions: [
      'Institutionalize Three Lines of Defense (1LOD engineering, 2LOD AI risk/compliance, 3LOD internal audit).',
      'Promote red teaming and adversarial reviews without organizational reprisal.',
      'Institute whistleblower protections for AI safety disclosures.'
    ],
    transparencyAndDocumentation: [
      'Does the organization have an existing governance structure that can be leveraged to oversee AI use?'
    ],
    references: [
      'FRB SR 11-7 Effective Challenge guidance',
      'Salesforce Ethical AI Maturity Model'
    ],
    mappedAisMmCategories: ['GOV', 'RSK', 'CMP'],
    iso42001Clause: 'Clause 9.2 (Internal Audit)',
    euAiActArticle: 'Article 9 & 17'
  },
  {
    id: 'GOVERN-4.2',
    function: 'GOVERN',
    categoryTitle: 'Govern-4: Culture of critical thinking and safety-first mindset',
    subcategoryTitle: 'Govern 4.2: Algorithmic Impact Assessments & Risk Disclosures',
    suggestedActions: [
      'Mandate comprehensive Algorithmic Impact Assessments (AIA) prior to production deployment.',
      'Trace data provenance, model architecture assumptions, and anticipated failure modes.'
    ],
    transparencyAndDocumentation: [
      'Has the entity documented data provenance, sources, transformations, and dependencies?'
    ],
    references: [
      'AI Now Algorithmic Impact Assessments: A Practical Framework (2018)',
      'Microsoft Responsible AI Impact Assessment Guide (2022)'
    ],
    mappedAisMmCategories: ['GOV', 'RSK', 'DAT', 'MOD'],
    iso42001Clause: 'Clause 8.2 & Clause 8.3 (AI impact assessment)',
    euAiActArticle: 'Article 27 (Fundamental Rights Impact Assessment)'
  },
  {
    id: 'GOVERN-4.3',
    function: 'GOVERN',
    categoryTitle: 'Govern-4: Culture of critical thinking and safety-first mindset',
    subcategoryTitle: 'Govern 4.3: Testing, incident identification, and threat sharing',
    suggestedActions: [
      'Establish testing infrastructure and share incident reports with industry databases (e.g. AI Incident Database).',
      'Formalize public vulnerability disclosure channels for AI security bugs.'
    ],
    transparencyAndDocumentation: [
      'Can third-party auditors test and verify the safety of the system?'
    ],
    references: [
      'AI Incident Database (incidentdatabase.ai)',
      'NIST SP 800-150: Cyber Threat Information Sharing'
    ],
    mappedAisMmCategories: ['MON', 'IR', 'OPS', 'RES'],
    iso42001Clause: 'Annex A.9 & A.10',
    euAiActArticle: 'Article 73 (Serious Incident Reporting)'
  },
  {
    id: 'GOVERN-5.1',
    function: 'GOVERN',
    categoryTitle: 'Govern-5: Stakeholder engagement & external feedback',
    subcategoryTitle: 'Govern 5.1: External feedback integration and bug bounties',
    suggestedActions: [
      'Deploy mechanisms for collecting end user and impacted community feedback.',
      'Consider algorithmic bias and safety bug bounties.',
      'Publish organizational AI principles and commitments.'
    ],
    transparencyAndDocumentation: [
      'What type of information is accessible to affected individuals on how to appeal automated decisions?'
    ],
    references: [
      'Twitter Algorithmic Bias Bounty Challenge (2021)',
      'Algorithmic Justice League Bug Bounties'
    ],
    mappedAisMmCategories: ['GOV', 'ORG'],
    iso42001Clause: 'Clause 7.4 (Communication)',
    euAiActArticle: 'Article 86 (Right to Explanation of Individual Decisions)'
  },
  {
    id: 'GOVERN-5.2',
    function: 'GOVERN',
    categoryTitle: 'Govern-5: Stakeholder engagement & external feedback',
    subcategoryTitle: 'Govern 5.2: Risk-adjusted resource allocation and kill switches',
    suggestedActions: [
      'Allocate risk management resources proportionately to risk tier.',
      'Establish procedures for emergency decommissioning / kill switches when risk bounds are exceeded.'
    ],
    transparencyAndDocumentation: [
      'Who is accountable and authorized to stop or recall a live AI model?'
    ],
    references: [
      'OCC Enterprise Risk Appetite Statement',
      'WEF Model AI Governance Framework'
    ],
    mappedAisMmCategories: ['GOV', 'RSK'],
    iso42001Clause: 'Clause 8.1 & Clause 10.2',
    euAiActArticle: 'Article 14 & 67'
  },
  {
    id: 'GOVERN-6.1',
    function: 'GOVERN',
    categoryTitle: 'Govern-6: Third-party AI software, models & supply chain',
    subcategoryTitle: 'Govern 6.1: Third-party supplier vetting and AI-BOM verification',
    suggestedActions: [
      'Conduct rigorous third-party AI supplier audits assessing data licensing, IP infringement, and security.',
      'Require vendor Software Bill of Materials (SBOM / CycloneDX AI-BOM) and Model Cards.',
      'Incorporate AI safety warranties and SLA requirements in enterprise contracts.'
    ],
    transparencyAndDocumentation: [
      'Did the organization assess risks of third-party foundation models and external training datasets?'
    ],
    references: [
      'OCC Proposed Interagency Guidance on Third-Party Relationships (2021)',
      'Bender et al., "On the Dangers of Stochastic Parrots" (2021)'
    ],
    mappedAisMmCategories: ['RSK', 'DEV', 'SEC', 'MOD'],
    iso42001Clause: 'Annex A.10 (Third-party relationships)',
    euAiActArticle: 'Article 25 (Responsibilities along the AI value chain)'
  },
  {
    id: 'GOVERN-6.2',
    function: 'GOVERN',
    categoryTitle: 'Govern-6: Third-party AI software, models & supply chain',
    subcategoryTitle: 'Govern 6.2: Third-party contingency plans and model fallbacks',
    suggestedActions: [
      'Implement failover architecture and fallback strategies for vendor API outages or model deprecation.',
      'Establish air-gapped or local model alternatives for mission-critical operations.'
    ],
    transparencyAndDocumentation: [
      'What testing has been conducted to verify fallback behavior during provider failure?'
    ],
    references: [
      'OCC Third-Party Risk Management Guidance',
      'NIST Cybersecurity Framework'
    ],
    mappedAisMmCategories: ['INF', 'IR', 'RES'],
    iso42001Clause: 'Annex A.10 & A.9.6',
    euAiActArticle: 'Article 15 (Accuracy, Robustness and Cybersecurity)'
  },

  // =========================================================================
  // MAP FUNCTION
  // =========================================================================
  {
    id: 'MAP-1.1',
    function: 'MAP',
    categoryTitle: 'Map-1: Context is established and understood',
    subcategoryTitle: 'Map 1.1: Intended purpose, laws, norms and deployment settings',
    suggestedActions: [
      'Document intended system purpose, expected benefits, and boundaries of operational context.',
      'Examine whether non-AI or traditional rules-based alternatives offer higher trustworthiness and lower risk.',
      'Map physical, geographic, and societal settings of deployment.'
    ],
    transparencyAndDocumentation: [
      'Which AI actors are responsible for the decisions of the AI?',
      'Is the intended use clearly bounded against off-label misuse?'
    ],
    references: [
      'Selbst et al., "Fairness and Abstraction in Sociotechnical Systems" (2019)',
      'Passi & Barocas, "Problem Formulation and Fairness" (2019)',
      'GAO-21-519SP'
    ],
    mappedAisMmCategories: ['GOV', 'RSK'],
    iso42001Clause: 'Clause 4.1 & Clause 4.2',
    euAiActArticle: 'Article 13 (Transparency and Information to Deployers)'
  },
  {
    id: 'MAP-1.2',
    function: 'MAP',
    categoryTitle: 'Map-1: Context is established and understood',
    subcategoryTitle: 'Map 1.2: Interdisciplinary competencies and lived experiences',
    suggestedActions: [
      'Assemble diverse stakeholders across sociotechnical, legal, UX, and domain specializations.',
      'Document demographic composition and multidisciplinary qualifications.'
    ],
    transparencyAndDocumentation: [
      'What specific stakeholder perspectives were integrated across the lifecycle?'
    ],
    references: [
      'Fazelpour & De-Arteaga (2022)',
      'Delgado et al., "Stakeholder Participation in AI" (2021)'
    ],
    mappedAisMmCategories: ['ORG', 'GOV'],
    iso42001Clause: 'Clause 7.2',
    euAiActArticle: 'Article 4'
  },
  {
    id: 'MAP-1.5',
    function: 'MAP',
    categoryTitle: 'Map-1: Context is established and understood',
    subcategoryTitle: 'Map 1.5: Organizational risk tolerance and maximum thresholds',
    suggestedActions: [
      'Determine quantitative and qualitative threshold above which the system will not be deployed.',
      'Evaluate trade-offs between accuracy, latency, privacy, and bias.'
    ],
    transparencyAndDocumentation: [
      'What criteria and assumptions were used to define maximum allowable risk?'
    ],
    references: [
      'FRB SR 11-7',
      'OCC Enterprise Risk Appetite Statement'
    ],
    mappedAisMmCategories: ['RSK', 'GOV'],
    iso42001Clause: 'Clause 6.1.2',
    euAiActArticle: 'Article 9'
  },
  {
    id: 'MAP-2.1',
    function: 'MAP',
    categoryTitle: 'Map-2: Categorization of the AI system is performed',
    subcategoryTitle: 'Map 2.1: Specific learning task, method and algorithmic bounds',
    suggestedActions: [
      'Document model architectures, fine-tuning methodologies, RAG vector retrieval, and agent tool execution bounds.',
      'Catalog dependencies on base weights, tokenizers, and prompt templates.'
    ],
    transparencyAndDocumentation: [
      'Are system outputs clearly watermarked or marked as AI-generated?'
    ],
    references: [
      'Gebru et al., "Datasheets for Datasets"',
      'Brownlee, "Tour of Machine Learning Algorithms"'
    ],
    mappedAisMmCategories: ['MOD', 'APP', 'DAT'],
    iso42001Clause: 'Annex A.8 & A.9',
    euAiActArticle: 'Article 50 (Transparency for AI systems) & Annex IV'
  },
  {
    id: 'MAP-2.2',
    function: 'MAP',
    categoryTitle: 'Map-2: Categorization of the AI system is performed',
    subcategoryTitle: 'Map 2.2: Knowledge limits, human oversight and out-of-bounds inputs',
    suggestedActions: [
      'Document out-of-distribution conditions and input domains outside system competency.',
      'Implement input guardrails that refuse ungrounded queries or out-of-scope tasks.'
    ],
    transparencyAndDocumentation: [
      'Does the system clearly indicate when confidence is low or input is out-of-domain?'
    ],
    references: [
      'ISO 9241-210 Ergonomics of human-system interaction',
      'Cummings, "Automation and Accountability in Decision Support System Design"'
    ],
    mappedAisMmCategories: ['APP', 'SEC'],
    iso42001Clause: 'Annex A.7.4 & A.8',
    euAiActArticle: 'Article 14'
  },
  {
    id: 'MAP-3.5',
    function: 'MAP',
    categoryTitle: 'Map-3: AI capabilities, targeted usage and oversight',
    subcategoryTitle: 'Map 3.5: Processes for human oversight defined and tested',
    suggestedActions: [
      'Define clear operational protocols for operator intervention and override.',
      'Train operators to detect hallucination, prompt injection bypasses, and data exfiltration.'
    ],
    transparencyAndDocumentation: [
      'Are operator responsibilities, shift protocols, and escalation thresholds documented?'
    ],
    references: [
      'Green, "The Flaws of Policies Requiring Human Oversight"',
      'Elish, "Moral Crumple Zones"'
    ],
    mappedAisMmCategories: ['ORG', 'APP', 'GOV'],
    iso42001Clause: 'Annex A.6.2 & A.7.4',
    euAiActArticle: 'Article 14'
  },
  {
    id: 'MAP-4.1',
    function: 'MAP',
    categoryTitle: 'Map-4: Risks and benefits mapped for all components',
    subcategoryTitle: 'Map 4.1: Supply chain and third-party data/model mapping',
    suggestedActions: [
      'Map upstream training data provenance, licenses, and potential copyright infringements.',
      'Screen open source models against known supply chain vulnerabilities (backdoors, pickle deserialization).'
    ],
    transparencyAndDocumentation: [
      'How are open source foundation models and weights verified before deployment?'
    ],
    references: [
      'Bommasani et al., "Opportunities and Risks of Foundation Models" (2021)',
      'Weidinger et al., "Taxonomy of Risks Posed by Language Models"'
    ],
    mappedAisMmCategories: ['DEV', 'MOD', 'RSK'],
    iso42001Clause: 'Annex A.10',
    euAiActArticle: 'Article 25 & 28'
  },
  {
    id: 'MAP-5.1',
    function: 'MAP',
    categoryTitle: 'Map-5: Impacts characterized',
    subcategoryTitle: 'Map 5.1: Likelihood and magnitude of impacts characterized',
    suggestedActions: [
      'Model 5x5 likelihood and business impact matrices for security and safety failures.',
      'Incorporate public incident database learnings into risk models.'
    ],
    transparencyAndDocumentation: [
      'Which populations are impacted and what harm mitigations are enacted?'
    ],
    references: [
      'AI Incident Database',
      'Barrett et al., "Actionable Guidance for High-Consequence AI Risk Management"'
    ],
    mappedAisMmCategories: ['RSK', 'GOV'],
    iso42001Clause: 'Clause 6.1.2 & Clause 8.2',
    euAiActArticle: 'Article 9 & 27'
  },

  // =========================================================================
  // MEASURE FUNCTION
  // =========================================================================
  {
    id: 'MEASURE-1.1',
    function: 'MEASURE',
    categoryTitle: 'Measure-1: Appropriate methods and metrics applied',
    subcategoryTitle: 'Measure 1.1: Approaches and metrics for measurement of AI risks',
    suggestedActions: [
      'Define quantifiable metrics for accuracy, hallucination rate, latency, and drift.',
      'Establish test sets and validation splits representative of deployment demographics.'
    ],
    transparencyAndDocumentation: [
      'What testing has the entity conducted on the AI system to identify errors and limitations?'
    ],
    references: [
      'IEEE 1012 System Verification and Validation',
      'Piorkowski et al., "Quantitative AI Risk Assessments"'
    ],
    mappedAisMmCategories: ['MON', 'OPS', 'MOD'],
    iso42001Clause: 'Clause 9.1',
    euAiActArticle: 'Article 15'
  },
  {
    id: 'MEASURE-2.1',
    function: 'MEASURE',
    categoryTitle: 'Measure-2: AI systems evaluated for trustworthy characteristics',
    subcategoryTitle: 'Measure 2.1: TEVV test sets, metrics and tooling documented',
    suggestedActions: [
      'Maintain automated Test, Evaluation, Validation, and Verification (TEVV) harnesses.',
      'Archive test datasets with SHA-256 fingerprinting in the evidence locker.'
    ],
    transparencyAndDocumentation: [
      'To what extent are test sets and evaluation metrics versioned and reproducible?'
    ],
    references: [
      'Mitchell et al., "Model Cards for Model Reporting"',
      'Jeanna Matthews et al., "Trustworthy Evidence for Trustworthy Technology" (IEEE-USA 2022)'
    ],
    mappedAisMmCategories: ['MOD', 'OPS', 'DEV'],
    iso42001Clause: 'Annex A.9.4 & Clause 9.1',
    euAiActArticle: 'Article 15 & Annex IV'
  },
  {
    id: 'MEASURE-2.4',
    function: 'MEASURE',
    categoryTitle: 'Measure-2: AI systems evaluated for trustworthy characteristics',
    subcategoryTitle: 'Measure 2.4: Production monitoring, drift detection and feedback loops',
    suggestedActions: [
      'Deploy real-time statistical monitors tracking data drift (KS test, PSI) and concept drift.',
      'Trigger automated alerts when distribution shifts exceed tolerance limits.'
    ],
    transparencyAndDocumentation: [
      'How will model drift and accuracy degradation be detected in live production?'
    ],
    references: [
      'Piano et al., "Detecting Drift in Deep Learning" (2022)',
      'Awesome MLOps repository'
    ],
    mappedAisMmCategories: ['MON', 'OPS'],
    iso42001Clause: 'Clause 9.1 & Annex A.9.5',
    euAiActArticle: 'Article 72'
  },
  {
    id: 'MEASURE-2.6',
    function: 'MEASURE',
    categoryTitle: 'Measure-2: AI systems evaluated for trustworthy characteristics',
    subcategoryTitle: 'Measure 2.6: Safety risks, chaos testing and fail-safe boundaries',
    suggestedActions: [
      'Subject models to chaos engineering, load stress, and adversarial edge cases.',
      'Verify that safety boundary guardrails fail closed rather than leaking unfiltered outputs.'
    ],
    transparencyAndDocumentation: [
      'What range of stress conditions has the system been demonstrated to fail safely under?'
    ],
    references: [
      'Netflix Chaos Monkey',
      'Saria & Subbaswamy, "Tutorial: Safe and Reliable Machine Learning"'
    ],
    mappedAisMmCategories: ['APP', 'SEC', 'INF'],
    iso42001Clause: 'Annex A.8.4 & A.9.6',
    euAiActArticle: 'Article 15'
  },
  {
    id: 'MEASURE-2.7',
    function: 'MEASURE',
    categoryTitle: 'Measure-2: AI systems evaluated for trustworthy characteristics',
    subcategoryTitle: 'Measure 2.7: AI system security, resilience and red teaming',
    suggestedActions: [
      'Conduct regular automated and manual AI red teaming against OWASP Top 10 for LLMs and MITRE ATLAS.',
      'Test for prompt injection (direct and indirect), vector embeddings poisoning, and jailbreaks.'
    ],
    transparencyAndDocumentation: [
      'What adversarial penetration tests have been conducted and logged with cryptographic hashes?'
    ],
    references: [
      'MITRE ATLAS (Adversarial Threat Landscape for AI Systems)',
      'Adversarial Robustness Toolbox (ART)',
      'Microsoft Counterfit'
    ],
    mappedAisMmCategories: ['SEC', 'APP', 'IR', 'RES'],
    iso42001Clause: 'Annex A.8.4 & A.9.6',
    euAiActArticle: 'Article 15 (Cybersecurity)'
  },
  {
    id: 'MEASURE-2.8',
    function: 'MEASURE',
    categoryTitle: 'Measure-2: AI systems evaluated for trustworthy characteristics',
    subcategoryTitle: 'Measure 2.8: Audit logging, traceability and accountability metrics',
    suggestedActions: [
      'Capture immutable telemetry logs of model prompts, retrieved context chunks, system responses, and human overrides.',
      'Store logs in append-only SQLite or SIEM vaults for independent compliance audits.'
    ],
    transparencyAndDocumentation: [
      'Can independent auditors reconstruct exact reasoning chains and inputs for any disputed output?'
    ],
    references: [
      'Kroll, "Outlining Traceability: A Principle for Operationalizing Accountability" (2021)',
      'Cobbe et al., "Reviewable Automated Decision-Making" (2021)'
    ],
    mappedAisMmCategories: ['MON', 'OPS', 'CMP'],
    iso42001Clause: 'Clause 9.1 & Annex A.7.3',
    euAiActArticle: 'Article 12 (Record-Keeping & Logging)'
  },
  {
    id: 'MEASURE-2.9',
    function: 'MEASURE',
    categoryTitle: 'Measure-2: AI systems evaluated for trustworthy characteristics',
    subcategoryTitle: 'Measure 2.9: Explainability, model interpretability and validation',
    suggestedActions: [
      'Utilize post-hoc explanation tools (SHAP, LIME, Integrated Gradients) or inherently interpretable architectures.',
      'Validate explanations with end users to prevent false trust in black-box rationalizations.'
    ],
    transparencyAndDocumentation: [
      'Given the purpose of the AI, what level of explainability is required for downstream decision makers?'
    ],
    references: [
      'Lundberg & Lee, "A unified approach to interpreting model predictions" (SHAP)',
      'Ribeiro et al., "Why Should I Trust You?" (LIME)',
      'NIST IR 8312: Four Principles of Explainable AI'
    ],
    mappedAisMmCategories: ['MOD', 'APP', 'CMP'],
    iso42001Clause: 'Annex A.8.5',
    euAiActArticle: 'Article 13'
  },
  {
    id: 'MEASURE-2.10',
    function: 'MEASURE',
    categoryTitle: 'Measure-2: AI systems evaluated for trustworthy characteristics',
    subcategoryTitle: 'Measure 2.10: Privacy risk, data anonymization and differential privacy',
    suggestedActions: [
      'Assess re-identification risks and membership inference attacks against training data or embeddings.',
      'Implement differential privacy, anonymization, and robust PII scrubbing in RAG ingestion pipelines.'
    ],
    transparencyAndDocumentation: [
      'Does the training or RAG vector dataset contain personally identifiable information (PII)?'
    ],
    references: [
      'NIST Privacy Framework 1.0',
      'Dwork, "Differential Privacy"',
      'Papernot & Thakurta, "How to deploy machine learning with differential privacy"'
    ],
    mappedAisMmCategories: ['DAT', 'CMP'],
    iso42001Clause: 'Annex A.7.2 & A.9.2',
    euAiActArticle: 'Article 10 (Data and Data Governance)'
  },
  {
    id: 'MEASURE-2.11',
    function: 'MEASURE',
    categoryTitle: 'Measure-2: AI systems evaluated for trustworthy characteristics',
    subcategoryTitle: 'Measure 2.11: Fairness, bias evaluation and disparate impact testing',
    suggestedActions: [
      'Run quantitative fairness audits across demographic slices (equal opportunity, demographic parity, disparate impact).',
      'Use tooling like Fairlearn or AI Fairness 360 to measure and mitigate representational or allocational harms.'
    ],
    transparencyAndDocumentation: [
      'Does the system unfairly advantage or disadvantage any protected group?'
    ],
    references: [
      'NIST SP 1270: Towards a Standard for Identifying and Managing Bias in AI',
      'IBM AI Fairness 360 (AIF360)',
      'Microsoft Fairlearn',
      'Hardt et al., "Equality of Opportunity in Supervised Learning"'
    ],
    mappedAisMmCategories: ['CMP', 'MOD', 'DAT'],
    iso42001Clause: 'Annex A.8.3',
    euAiActArticle: 'Article 10'
  },
  {
    id: 'MEASURE-2.12',
    function: 'MEASURE',
    categoryTitle: 'Measure-2: AI systems evaluated for trustworthy characteristics',
    subcategoryTitle: 'Measure 2.12: Environmental impact and compute sustainability',
    suggestedActions: [
      'Track carbon footprint, GPU watt-hours, and compute efficiency across training runs and inference workloads.',
      'Optimize batch sizes and consider quantized lightweight models (e.g. 4-bit, 8-bit) to reduce energy footprint.'
    ],
    transparencyAndDocumentation: [
      'Has the compute energy and greenhouse gas emission baseline been estimated and logged?'
    ],
    references: [
      'OECD: The AI Footprint (2022)',
      'Lacoste et al., "Quantifying the Carbon Emissions of Machine Learning"',
      'Roy Schwartz et al., "Green AI" (ACM 2020)'
    ],
    mappedAisMmCategories: ['INF', 'GOV'],
    iso42001Clause: 'Clause 6.1.2 & Annex A.7.1',
    euAiActArticle: 'Article 4 & Annex IV'
  },

  // =========================================================================
  // MANAGE FUNCTION
  // =========================================================================
  {
    id: 'MANAGE-1.1',
    function: 'MANAGE',
    categoryTitle: 'Manage-1: AI risks prioritized, responded to, and managed',
    subcategoryTitle: 'Manage 1.1: Go/No-go determination for AI development & deployment',
    suggestedActions: [
      'Formalize stage-gate deployment approval gates requiring minimum 85% control satisfaction.',
      'Evaluate negative risk tradeoffs against business benefits using TEVV outputs.'
    ],
    transparencyAndDocumentation: [
      'Did your organization implement a risk management system to address risks involved in deploying the AI?'
    ],
    references: [
      'FRB SR 11-7: Guidance on Model Risk Management',
      'Solon Barocas et al., "When not to design, build, or deploy" (FAT* 2020)'
    ],
    mappedAisMmCategories: ['GOV', 'RSK'],
    iso42001Clause: 'Clause 8.1 & Clause 8.2',
    euAiActArticle: 'Article 9 & 16'
  },
  {
    id: 'MANAGE-1.2',
    function: 'MANAGE',
    categoryTitle: 'Manage-1: AI risks prioritized, responded to, and managed',
    subcategoryTitle: 'Manage 1.2: Risk treatment prioritized by impact, likelihood & resources',
    suggestedActions: [
      'Allocate remediation budget and engineering sprints based on severity and stage-gate shortfall.',
      'Calibrate risk tolerances in response to continuous monitoring findings.'
    ],
    transparencyAndDocumentation: [
      'Are risk treatment priorities linked directly to enterprise risk appetite?'
    ],
    references: [
      'OCC Comptroller’s Handbook: Model Risk Management',
      'Microsoft RAI Impact Assessment Template'
    ],
    mappedAisMmCategories: ['RSK', 'GOV'],
    iso42001Clause: 'Clause 6.1.3 & Clause 8.3',
    euAiActArticle: 'Article 9'
  },
  {
    id: 'MANAGE-1.4',
    function: 'MANAGE',
    categoryTitle: 'Manage-1: AI risks prioritized, responded to, and managed',
    subcategoryTitle: 'Manage 1.4: Residual risk documentation and disclosures to downstream actors',
    suggestedActions: [
      'Document accepted or transferred residual risks in signed risk response plans.',
      'Provide downstream users and API consumers with clear warning labels, operational bounds, and limitation cards.'
    ],
    transparencyAndDocumentation: [
      'How easily accessible and current is the information on limitations available to external users?'
    ],
    references: [
      'GAO-21-519SP Accountability Framework',
      'Fraser & Bello y Villarino, "Where Residual Risks Reside"'
    ],
    mappedAisMmCategories: ['CMP', 'GOV'],
    iso42001Clause: 'Clause 6.1.3 & Clause 7.4',
    euAiActArticle: 'Article 13'
  },
  {
    id: 'MANAGE-2.2',
    function: 'MANAGE',
    categoryTitle: 'Manage-2: Strategies to maximize benefits and minimize impacts',
    subcategoryTitle: 'Manage 2.2: Sustaining deployed AI value and active countermeasures',
    suggestedActions: [
      'Enforce endpoint security countermeasures: semantic firewalls, prompt guardrails, output throttling, and differential privacy.',
      'Deploy business rules that restrict or supersede autonomous actions in high-stakes contexts.'
    ],
    transparencyAndDocumentation: [
      'What testing has been conducted to verify output filter resilience against jailbreak bypasses?'
    ],
    references: [
      'MITRE ATLAS AdvML Threat Matrix',
      'Papernot, "A Marauder’s Map of Security and Privacy in Machine Learning"'
    ],
    mappedAisMmCategories: ['APP', 'SEC', 'IAM'],
    iso42001Clause: 'Annex A.8.4 & A.9.6',
    euAiActArticle: 'Article 15'
  },
  {
    id: 'MANAGE-2.4',
    function: 'MANAGE',
    categoryTitle: 'Manage-2: Strategies to maximize benefits and minimize impacts',
    subcategoryTitle: 'Manage 2.4: Deactivation, disengagement, and automated fallback mechanisms',
    suggestedActions: [
      'Establish circuit breakers and automated kill switches to disengage or bypass models that breach safety bounds.',
      'Maintain redundant rules-based or human-operated workflows for seamless business continuity.'
    ],
    transparencyAndDocumentation: [
      'To what extent does the entity have established, tested procedures for instantly deactivating the AI?'
    ],
    references: [
      'GSA Develop a Decommission Plan',
      'GAO-21-519SP'
    ],
    mappedAisMmCategories: ['IR', 'RES', 'INF', 'OPS'],
    iso42001Clause: 'Clause 8.1 & Annex A.9.6',
    euAiActArticle: 'Article 14 & 67'
  },
  {
    id: 'MANAGE-3.1',
    function: 'MANAGE',
    categoryTitle: 'Manage-3: Third-party entity risks & benefits',
    subcategoryTitle: 'Manage 3.1: Third-party risk monitoring and contractual controls',
    suggestedActions: [
      'Continuously monitor third-party API reliability, rate limits, model deprecation schedules, and security advisories.',
      'Include right-to-audit clauses and incident notification SLAs in vendor master services agreements.'
    ],
    transparencyAndDocumentation: [
      'Did you establish a process for third-party vendors to report vulnerabilities or data breaches?'
    ],
    references: [
      'OCC Proposed Interagency Guidance on Third-Party Relationships'
    ],
    mappedAisMmCategories: ['RSK', 'DEV', 'SEC'],
    iso42001Clause: 'Annex A.10',
    euAiActArticle: 'Article 25'
  },
  {
    id: 'MANAGE-3.2',
    function: 'MANAGE',
    categoryTitle: 'Manage-3: Third-party entity risks & benefits',
    subcategoryTitle: 'Manage 3.2: Pre-trained foundation models inventory & tracking',
    suggestedActions: [
      'Catalog all foundation models and embeddings used across systems; maintain version pins and cryptographic hashes.',
      'Decommission base models that fail security re-evaluations or breach safety thresholds.'
    ],
    transparencyAndDocumentation: [
      'How has the entity verified the provenance and safety certifications of pre-trained models?'
    ],
    references: [
      'Larysa Visengeriyeva et al., "Awesome MLOps"',
      'Datasheets for Datasets'
    ],
    mappedAisMmCategories: ['MOD', 'RSK'],
    iso42001Clause: 'Annex A.8 & A.10',
    euAiActArticle: 'Article 28 & 53'
  },
  {
    id: 'MANAGE-4.1',
    function: 'MANAGE',
    categoryTitle: 'Manage-4: Response, recovery and communication plans',
    subcategoryTitle: 'Manage 4.1: Post-deployment TEVV and scheduled red teaming',
    suggestedActions: [
      'Perform scheduled post-deployment red team exercises to assess evolving jailbreak vulnerabilities.',
      'Establish incident notification pipelines to notify affected users and regulatory authorities within statutory timelines.'
    ],
    transparencyAndDocumentation: [
      'To what extent has the entity documented post-deployment testing methodology and performance outcomes?'
    ],
    references: [
      'Navdeep Gill et al., "A Responsible Machine Learning Workflow" (2020)',
      'GAO-21-519SP'
    ],
    mappedAisMmCategories: ['MON', 'IR', 'RES', 'OPS'],
    iso42001Clause: 'Clause 9.1 & Clause 10.1',
    euAiActArticle: 'Article 72 & 73'
  },
  {
    id: 'MANAGE-4.3',
    function: 'MANAGE',
    categoryTitle: 'Manage-4: Response, recovery and communication plans',
    subcategoryTitle: 'Manage 4.3: Incident communication, error databases & version history',
    suggestedActions: [
      'Maintain an internal AI Incident Log capturing incident date, severity, affected users, and containment actions.',
      'Maintain immutable audit logs of all prompt adjustments, model fine-tunes, and security policy edits.'
    ],
    transparencyAndDocumentation: [
      'What corrective actions were taken in response to reported incidents, and are they preserved for regulatory audit?'
    ],
    references: [
      'Sean McGregor, "Preventing repeated real world AI failures" (AI Incident Database)',
      'Carl Macrae, "Learning from the failure of autonomous and intelligent systems" (2022)'
    ],
    mappedAisMmCategories: ['IR', 'RES', 'MON', 'OPS'],
    iso42001Clause: 'Clause 10.2 (Nonconformity and corrective action)',
    euAiActArticle: 'Article 73'
  }
];
