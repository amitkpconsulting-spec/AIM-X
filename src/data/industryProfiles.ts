import { IndustrySectorRiskProfile, IndustrySector } from '../types';

export const INDUSTRY_SECTOR_PROFILES: IndustrySectorRiskProfile[] = [
  {
    id: 'banking-financial',
    name: 'Banking & Financial Services',
    displayName: 'Banking & Financial Services',
    tagline: 'High-stakes quantitative risk, automated credit decisioning, anti-fraud enclaves, and strict regulatory model governance (MRM / SR 11-7).',
    icon: '🏦',
    riskTier: 'Critical',
    defaultTargetLevel: 4, // L4 - Quantitatively Managed
    recommendedScope: 'Self-Hosted',
    primaryThreatVectors: [
      'Model Inversion & Training Data Extraction of Financial PII / Account Numbers',
      'Algorithmic Bias & Discriminatory Disparate Impact in Credit Underwriting',
      'Prompt Injection & Tool Hijacking on Financial Advisory & Trading LLMs',
      'Data Poisoning Attacks against Anti-Money Laundering (AML) & Fraud Detection Models',
      'Shadow AI Usage in Investment Banking & Unauthorized Client Data Ingestion'
    ],
    regulatoryFrameworks: [
      'Federal Reserve SR 11-7 / OCC 2011-12 (Supervisory Guidance on Model Risk Management)',
      'DORA (Digital Operational Resilience Act - EU)',
      'GLBA (Gramm-Leach-Bliley Act Safeguards Rule)',
      'PCI-DSS v4.0 (Payment Card Industry Data Security Standard)',
      'Basel Committee on Banking Supervision (BCBS 239)',
      'SEC Rules on AI & Predictive Analytics in Broker-Dealer Operations'
    ],
    priorityCategoryCodes: ['RSK', 'GOV', 'CMP', 'MON', 'IAM', 'DAT'],
    sampleWorkloads: [
      'Real-Time High-Volume Transaction Fraud Scoring',
      'Automated Commercial & Retail Credit Risk Underwriting',
      'Algorithmic Market Trading & Predictive Execution Engines',
      'Conversational Wealth Management & Customer Support Agents',
      'AML Transaction Graph Anomaly Clustering & Sanctions Screening'
    ],
    keyRiskFactors: [
      {
        title: 'Model Risk Management (SR 11-7 Conformance)',
        description: 'AI/ML models must undergo independent conceptual soundness validation, mathematical verification, and ongoing sensitivity testing.',
        impact: 'Critical',
        mitigation: 'Implement formal model validation gates, drift metrics, and challenger shadow models.'
      },
      {
        title: 'Algorithmic Fairness & Disparate Impact',
        description: 'Unchecked lending models can violate Equal Credit Opportunity Act (ECOA) through proxy discrimination in demographic features.',
        impact: 'Critical',
        mitigation: 'Apply SHAP/LIME explainability tools, demographic parity checks, and automated bias alerting.'
      },
      {
        title: 'Confidential Computing & Enclave Isolation',
        description: 'Customer financial transactions processed in shared cloud environments risk memory extraction and side-channel leakage.',
        impact: 'High',
        mitigation: 'Enforce hardware-level confidential compute (e.g. AWS Nitro Enclaves, Azure SEV-SNP) for private inference.'
      }
    ],
    dataProtectionConsiderations: [
      {
        area: 'Customer Financial History & PII',
        concern: 'Unintentional retention of account numbers, balances, and SSNs in LLM fine-tuning or vector embeddings.',
        requirement: 'Mandatory pre-ingestion regex/NER scrubbing, pseudonymization, and differential privacy.'
      },
      {
        area: 'Automated Negative Decisions (Adverse Action)',
        concern: 'FCRA mandates that adverse lending decisions provide specific reasons, which opaque deep neural nets fail to produce.',
        requirement: 'Integrated model explainability modules producing deterministic principal reason codes.'
      }
    ],
    cmmiGuidanceNotes: 'CMMI v3.0 Process Area RSKM (Risk Management), DAR (Decision Analysis & Resolution), and CAR (Causal Analysis) must operate at Level 4 with statistical control limits on model false-positive/negative variance.'
  },
  {
    id: 'healthcare-life-sciences',
    name: 'Healthcare & Life Sciences',
    displayName: 'Healthcare & Life Sciences',
    tagline: 'Life-critical diagnostic AI, clinical decision support, HIPAA Protected Health Information (PHI) safeguarding, and FDA SaMD compliance.',
    icon: '🏥',
    riskTier: 'Critical',
    defaultTargetLevel: 4,
    recommendedScope: 'PaaS',
    primaryThreatVectors: [
      'Protected Health Information (PHI) Leakage via Vector DB Embeddings & RAG Caches',
      'Adversarial Perturbation Attacks on Medical Computer Vision (Radiology/Pathology)',
      'Clinical Triage & Diagnostic Hallucinations in Patient-Facing AI Scribes',
      'Poisoning or Unauthorized Tampering of Clinical Trial Biomarker Datasets',
      'Unauthorized Federated Learning Membership Inference in Multi-Hospital Networks'
    ],
    regulatoryFrameworks: [
      'HIPAA Security, Privacy & Breach Notification Rules (45 CFR Part 160/164)',
      'HITECH Act (Health Information Technology for Economic and Clinical Health)',
      'FDA Guidance on Software as a Medical Device (SaMD) & Good ML Practice (GMLP)',
      'EU AI Act (Classified as High-Risk Medical Diagnostic AI System)',
      'GxP / 21 CFR Part 11 (Electronic Records & Signatures in Life Sciences)',
      'ISO 13485 (Medical Devices Quality Management Systems)'
    ],
    priorityCategoryCodes: ['DAT', 'RSK', 'MOD', 'MON', 'APP', 'GOV'],
    sampleWorkloads: [
      'Automated Radiology & Histopathology Diagnostic Image Segmentation',
      'Ambient Clinical Intelligence (AI Medical Scribes & EHR Summarization)',
      'Predictive Inpatient Sepsis & Decompensation Early Warning Systems',
      'De Novo Drug Target Binding Affinity Screening & Protein Folding',
      'Personalized Oncology Treatment Protocol Recommendation Engines'
    ],
    keyRiskFactors: [
      {
        title: 'Diagnostic Reliability & Patient Harm',
        description: 'False negatives or hallucinations in clinical decision support can result in delayed care or fatal treatment misdiagnoses.',
        impact: 'Critical',
        mitigation: 'Human-in-the-loop (HITL) mandatory physician sign-off with confidence score thresholds and fail-safe fallbacks.'
      },
      {
        title: 'PHI De-Identification in AI Training & Fine-Tuning',
        description: 'Clinical notes containing indirect identifiers (dates, rare conditions, clinician names) inadvertently ingested into LLMs.',
        impact: 'Critical',
        mitigation: 'HIPAA Safe Harbor and Expert Determination automated de-identification pipelines with zero data-retention SLAs.'
      },
      {
        title: 'Model Degradation Across Patient Demographics',
        description: 'Diagnostic computer vision trained on single-demographic cohorts showing catastrophic performance degradation on underrepresented groups.',
        impact: 'High',
        mitigation: 'Multi-site dataset stratification, subgroup validation, and continuous post-market clinical surveillance.'
      }
    ],
    dataProtectionConsiderations: [
      {
        area: 'Electronic Protected Health Information (ePHI)',
        concern: 'Clinicians pasting patient discharge notes into unapproved public AI tools or shadow LLMs.',
        requirement: 'Enterprise CASB/DLP blocking, approved internal air-gapped LLM gateway, and mandatory BAA execution.'
      },
      {
        area: 'Biometric & Genomic Privacy',
        concern: 'Genomic sequences and high-resolution biometric imagery uniquely identifying patients even after stripping direct names.',
        requirement: 'K-anonymity, l-diversity guarantees, and cryptographic homomorphic encryption during research query execution.'
      }
    ],
    cmmiGuidanceNotes: 'CMMI v3.0 Process Area VER (Verification), VAL (Validation), and PPQA (Process & Product Quality Assurance) require rigorous clinical trials alignment, traceability matrices, and FDA 510(k)/PMA change control logs.'
  },
  {
    id: 'retail-ecommerce',
    name: 'Retail & E-Commerce',
    displayName: 'Retail & E-Commerce',
    tagline: 'High-volume consumer interactions, dynamic pricing engines, personalized recommendation models, and cardholder data privacy.',
    icon: '🛍️',
    riskTier: 'Moderate-High',
    defaultTargetLevel: 3, // L3 - Defined
    recommendedScope: 'API/SaaS',
    primaryThreatVectors: [
      'Dynamic Pricing Algorithm Manipulation & Cart Arbitrage Exploits',
      'Cardholder Data & Payment Token Exfiltration via Customer Support Bots',
      'Prompt Injection & Jailbreaks in E-Commerce Shopping Assistants & Virtual Stylists',
      'Fake Review, Astroturfing & Sybil Poisoning of Product Recommendation Graphs',
      'Unauthorized Competitor Scraping of Proprietary Demand Forecasting Models'
    ],
    regulatoryFrameworks: [
      'PCI-DSS v4.0 (Payment Card Industry Data Security Standard)',
      'FTC Act Section 5 (Prohibition against Unfair/Deceptive AI Advertising & Pricing)',
      'GDPR Article 22 & CCPA / CPRA (Automated Profiling & Opt-Out Rights)',
      'EU Digital Services Act (DSA - Algorithmic Transparency in Recommender Systems)',
      'COPPA (Children’s Online Privacy Protection Act for Youth Retail)'
    ],
    priorityCategoryCodes: ['APP', 'DAT', 'IAM', 'CMP', 'MON', 'INF'],
    sampleWorkloads: [
      'Real-Time Personalized Product Recommendation & Collaborative Filtering',
      'Dynamic Price Optimization & Elasticity Demand Forecasting',
      'Generative AI Virtual Try-On & Visual Product Search Diffusion Models',
      'Multilingual Agentic Customer Support & Order Management Chatbots',
      'Warehouse Robotics & Supply Chain Inventory Fulfillment Routing'
    ],
    keyRiskFactors: [
      {
        title: 'Customer Support Bot Exploitation (Excessive Agency)',
        description: 'E-commerce LLMs tricked via prompt injection into issuing unauthorized discounts, refunds, or false inventory promises.',
        impact: 'High',
        mitigation: 'Implement strict API tool schema bounds, rate limits, dual confirmation for refunds, and deterministic validation.'
      },
      {
        title: 'Dynamic Pricing Ethics & Regulatory Exposure',
        description: 'Algorithms automatically raising prices during regional emergencies or showing disparate prices based on user device/location.',
        impact: 'High',
        mitigation: 'Price ceiling circuit breakers, emergency surge freezes, and independent fairness auditing.'
      },
      {
        title: 'Consumer Profile & Shopping Habit Leakage',
        description: 'Cross-site tracking profiles and purchase intent data leaked across retail partners without consent.',
        impact: 'Medium',
        mitigation: 'Granular consent tracking, privacy-preserving clean rooms, and automated CCPA data deletion workflows.'
      }
    ],
    dataProtectionConsiderations: [
      {
        area: 'Payment Cardholder Data (CHD)',
        concern: 'Payment numbers typed into customer chat windows ingested into customer service LLM logs and training data.',
        requirement: 'Inline tokenization, strict DLP redaction before logging, and total exclusion of chat logs from model fine-tuning.'
      },
      {
        area: 'Behavioral Profiling & Retargeting',
        concern: 'Consumer behavioral metadata used to generate manipulative purchase triggers without explicit consent.',
        requirement: 'Clear algorithmic transparency disclaimers and one-click "Do Not Profile Me" opt-out toggle.'
      }
    ],
    cmmiGuidanceNotes: 'CMMI v3.0 Process Area TS (Technical Solution) and PI (Product Integration) focus on robust API gateway sandboxing, canary releases, and rapid rollback mechanisms for high-traffic consumer endpoints.'
  },
  {
    id: 'saas-enterprise-software',
    name: 'SaaS & Enterprise Software',
    displayName: 'SaaS & Enterprise Software',
    tagline: 'Multi-tenant isolation, developer AI copilots, agentic tool workflows, B2B SOC 2 / ISO 42001 compliance, and RAG knowledge-base security.',
    icon: '☁️',
    riskTier: 'High',
    defaultTargetLevel: 3,
    recommendedScope: 'API/SaaS',
    primaryThreatVectors: [
      'Cross-Tenant Data Leakage in Shared Vector Databases & RAG Retrieval Pipelines',
      'Indirect Prompt Injection via Ingested Customer Documents, PDFs & Spreadsheets',
      'Third-Party AI Package Supply Chain Attacks (Malicious Weights, LangChain/MCP Vulnerabilities)',
      'Autonomous Agent Tool Misuse (Excessive Permissions, Remote Code Execution)',
      'API Secret & Service Key Exposure through Code Generation Copilots'
    ],
    regulatoryFrameworks: [
      'SOC 2 Type II (Trust Services Criteria - Security, Confidentiality, Availability)',
      'ISO/IEC 42001:2023 (Artificial Intelligence Management System - AIMS)',
      'ISO/IEC 27001:2022 (Information Security Management Systems)',
      'EU AI Act (Provider & Deployer Obligations for General-Purpose AI Models)',
      'NIST AI RMF 1.0 (Artificial Intelligence Risk Management Framework)',
      'GDPR Data Processing Agreements (DPA Standard Contractual Clauses)'
    ],
    priorityCategoryCodes: ['IAM', 'DEV', 'APP', 'INF', 'MOD', 'GOV'],
    sampleWorkloads: [
      'Multi-Tenant Generative AI Copilots & Enterprise Knowledge Assistants',
      'Automated Code Generation, Unit Test Creation & Pull Request Reviewers',
      'Autonomous B2B Workflow Agents (CRM/ERP Integration via MCP Tools)',
      'Semantic Search & Dense Vector Retrieval across Enterprise Repositories',
      'Automated Meeting Transcription, Action Item Extraction & CRM Enrichment'
    ],
    keyRiskFactors: [
      {
        title: 'Multi-Tenant Vector Isolation Failure',
        description: 'Improper metadata filtering in shared Qdrant/Pinecone/Milvus vector indexes returning another tenant’s confidential data.',
        impact: 'Critical',
        mitigation: 'Enforce cryptographic tenant key partitioning, row-level security (RLS), and automated cross-tenant retrieval unit tests.'
      },
      {
        title: 'Indirect Prompt Injection via User Files',
        description: 'Malicious instructions hidden in uploaded resumes, invoices, or web pages commanding the LLM to exfiltrate session data.',
        impact: 'High',
        mitigation: 'Implement structural input sanitization, separate data/instruction channels, and LLM guardrail inspection.'
      },
      {
        title: 'AI Dependency & Model Supply Chain',
        description: 'Untrusted PyPI packages or poisoned HuggingFace safetensors containing arbitrary code execution hooks.',
        impact: 'High',
        mitigation: 'Automated SBOM generation, model weight scanning (Pickle/Safetensors audits), and private artifact mirrors.'
      }
    ],
    dataProtectionConsiderations: [
      {
        area: 'B2B Customer Confidential Data',
        concern: 'Enterprise proprietary source code, roadmaps, or customer lists sent to public foundation model providers for training.',
        requirement: 'Enterprise zero-data-retention agreements, local/VPC inference endpoints, and automated data processing logging.'
      },
      {
        area: 'Employee Activity & Productivity Telemetry',
        concern: 'Copilot metrics tracking individual developer velocity and keystrokes used for unauthorized performance surveillance.',
        requirement: 'Aggregated reporting, anonymized usage telemetry, and explicit worker council/labor privacy agreements.'
      }
    ],
    cmmiGuidanceNotes: 'CMMI v3.0 Process Area CM (Configuration Management), REQM (Requirements Management), and VV (Verification & Validation) require automated CI/CD security gating and continuous AI regression test suites.'
  },
  {
    id: 'hotel-hospitality',
    name: 'Hotel',
    displayName: 'Hotel & Hospitality Management',
    tagline: 'Guest identity security, automated 24/7 concierge bots, smart room IoT management, international traveler privacy, and booking revenue AI.',
    icon: '🏨',
    riskTier: 'Moderate-High',
    defaultTargetLevel: 3,
    recommendedScope: 'API/SaaS',
    primaryThreatVectors: [
      'Exfiltration of VIP / High-Profile Guest Folios, Passports & Travel Itineraries',
      'Compromise of Smart-Room Voice AI & In-Room IoT Environmental Controllers',
      'Prompt Injection into Hotel Reservation Bots Granting Unauthorized Complimentary Upgrades',
      'Biometric Check-In Kiosk & Facial Recognition Database Interception',
      'Dynamic Surge Pricing Algorithmic Collusion or Sudden Unintended Rate Drops'
    ],
    regulatoryFrameworks: [
      'PCI-DSS v4.0 (Payment Security for Reservations, OTAs & Front-Desk Terminals)',
      'GDPR (Articles on International Guest Passport/ID Data Transfers)',
      'CCPA / CPRA & State Biometric Information Privacy Acts (Illinois BIPA)',
      'HTNG (Hospitality Technology Next Generation Security Guidelines)',
      'Local Hotel Guest Registry & Municipal Public Safety Compliance'
    ],
    priorityCategoryCodes: ['IAM', 'DAT', 'APP', 'CMP', 'MON', 'INF'],
    sampleWorkloads: [
      '24/7 Multilingual AI Guest Concierge & Room Service Dispatch LLMs',
      'Dynamic Hotel Room Revenue Management & Occupancy Demand Forecasting',
      'Automated Front-Desk Kiosk Facial Recognition & Digital Key Check-In',
      'In-Room Voice-Activated Environmental Controls & Virtual Assistant',
      'Guest Sentiment Analysis, Reputation Management & Automated Review Responses'
    ],
    keyRiskFactors: [
      {
        title: 'Guest Privacy & Eavesdropping in Smart Rooms',
        description: 'In-room voice assistants recording private guest conversations or streaming raw audio to third-party cloud servers.',
        impact: 'High',
        mitigation: 'Hardware mute switches, local wake-word processing, zero persistent audio logging, and clear guest privacy signage.'
      },
      {
        title: 'Passport & Identity Document Protection',
        description: 'Digital passport and credit card photos uploaded at mobile check-in stored in unencrypted S3 buckets used for AI OCR.',
        impact: 'Critical',
        mitigation: 'Immediate post-OCR destruction of raw image buffers, field-level encryption, and strict role-based access control.'
      },
      {
        title: 'Reservation Bot Fraud & Social Engineering',
        description: 'Attackers manipulating AI concierge into overriding cancellation penalty fees or revealing room occupancy status.',
        impact: 'Medium',
        mitigation: 'Zero access by AI to room-guest linkage; all reservation adjustments require multi-factor human front-desk approval.'
      }
    ],
    dataProtectionConsiderations: [
      {
        area: 'Guest Biometrics & Facial Recognition',
        concern: 'Facial templates stored without explicit written consent, violating biometric privacy regulations.',
        requirement: 'Voluntary opt-in with physical keycard alternative, encrypted on-device templates, and automatic deletion on check-out.'
      },
      {
        area: 'Guest Dietary, Health & Lifestyle Preferences',
        concern: 'AI profiling storing sensitive personal attributes (religious dietary needs, medical mobility requests) in marketing databases.',
        requirement: 'Special category data classification under GDPR Art 9 with explicit consent and strict retention limits.'
      }
    ],
    cmmiGuidanceNotes: 'CMMI v3.0 Process Area PMC (Project Monitoring & Control) and RSKM (Risk Management) emphasize vendor management of Online Travel Agencies (OTAs), property management systems (PMS), and third-party SaaS chatbots.'
  },
  {
    id: 'aviation-aerospace',
    name: 'Aviation',
    displayName: 'Aviation & Aerospace',
    tagline: 'Mission-critical avionics, flight-deck AI safety, air traffic management, FAA/EASA DO-178C certification, and predictive maintenance.',
    icon: '✈️',
    riskTier: 'Critical',
    defaultTargetLevel: 5, // L5 - Optimizing
    recommendedScope: 'Self-Hosted',
    primaryThreatVectors: [
      'Adversarial Sensor Spoofing on Autopilot / Vision-Based Collision Avoidance AI',
      'Non-Deterministic Model Latency Spikes during Flight-Critical Landing/Takeoff Routines',
      'Supply Chain Backdoors in Certified Navigation & Flight Control Neural Networks',
      'Cross-Domain Bridging between In-Flight Passenger WiFi & Avionics AI Subsystems',
      'False Negative Anomaly Detection in Predictive Turbofan Engine Maintenance'
    ],
    regulatoryFrameworks: [
      'FAA / EASA DO-178C (Software Considerations in Airborne Systems - Design Assurance Level A)',
      'FAA / EASA DO-254 (Design Assurance Guidance for Airborne Electronic Hardware)',
      'ICAO (International Civil Aviation Organization) AI Roadmap & Trust Framework',
      'EUROCAE ED-279 / SAE ARP6983 (Safety Evaluation of Machine Learning in Aviation)',
      'NIST AI RMF 1.0 (Safety-Critical & Industrial Control Profiles)',
      'ITAR / EAR (International Traffic in Arms & Export Administration Regulations)'
    ],
    priorityCategoryCodes: ['DEV', 'MOD', 'INF', 'MON', 'RSK', 'IR'],
    sampleWorkloads: [
      'Autonomous Flight Control & Vision-Based Detect-and-Avoid (DAA) Systems',
      'Turbofan Engine Vibration Anomaly Detection & Predictive Maintenance',
      'Air Traffic Control (ATC) Automated 4D Trajectory Optimization & De-confliction',
      'Flight Operations Turnaround Scheduling & Runway Ground Movement Optimization',
      'Pilot Fatigue, Gaze & Cognitive Workload Biometric Telemetry'
    ],
    keyRiskFactors: [
      {
        title: 'Safety-Critical Determinism & DAL A Conformance',
        description: 'Neural networks are inherently statistical and can produce unpredictable edge-case outputs under rare atmospheric conditions.',
        impact: 'Critical',
        mitigation: 'Implement deterministic envelope protection bounds (run-time safety nets) capable of overriding AI commands within 10ms.'
      },
      {
        title: 'Air-Gap Isolation from Cabin Entertainment Systems',
        description: 'Modern aircraft IoT and passenger streaming networks creating potential attack vectors into avionics data buses (ARINC 429 / AFDX).',
        impact: 'Critical',
        mitigation: 'Physical data diodes, hardware fiber-optic one-way links, and zero logical routing between IFE and flight controls.'
      },
      {
        title: 'Sensor Degradation & Adversarial Weather Perturbations',
        description: 'Icing, sensor blinding, or sun glare causing vision AI models to misclassify runway obstacles or terrain.',
        impact: 'Critical',
        mitigation: 'Multi-spectral sensor fusion (radar + lidar + FLIR + optical) with uncertainty quantification and graceful degradation.'
      }
    ],
    dataProtectionConsiderations: [
      {
        area: 'Flight Crew Biometric & Voice Telemetry',
        concern: 'Cockpit voice recorders (CVR) and pilot fatigue gaze-tracking AI used punitively rather than for safety analytics.',
        requirement: 'Strict union/regulatory agreements, de-identified telemetry, cryptographic dual-custody access keys.'
      },
      {
        area: 'Passenger Manifest & Advance Passenger Information (API/PNR)',
        concern: 'International border agency passenger screening AI producing biased false-positive terrorist watchlist matches.',
        requirement: 'Mandatory human verification before flight boarding denial, clear appeal mechanisms, and audited matching thresholds.'
      }
    ],
    cmmiGuidanceNotes: 'CMMI v3.0 Level 5 (Optimizing) is mandatory for airborne safety systems. Process Areas CAR (Causal Analysis & Resolution) and OPM (Organizational Performance Management) govern continuous closed-loop flight telemetry analysis and automated fault tree simulation.'
  },
  {
    id: 'public-sector-education',
    name: 'Public Sector & Education',
    displayName: 'Public Sector & Education',
    tagline: 'Public trust, algorithmic transparency, student FERPA privacy, citizen benefit distribution fairness, and FedRAMP / FISMA compliance.',
    icon: '🏛️',
    riskTier: 'High-Regulated',
    defaultTargetLevel: 3,
    recommendedScope: 'PaaS',
    primaryThreatVectors: [
      'Citizen Social Security / Tax PII Exfiltration via Public Agency Service Portals',
      'Algorithmic Bias & Discrimination in Automated Public Benefits Distribution & Housing',
      'Hallucinations & Legal Inaccuracies in Automated Statutory Guidance Bots',
      'FERPA / COPPA Student Academic & Behavioral Record Leakage in Classroom AI',
      'Shadow AI Deployment in Municipal & Educational Workspaces without Audit Trails'
    ],
    regulatoryFrameworks: [
      'FedRAMP High / Moderate Baseline Authorization',
      'FISMA (Federal Information Security Modernization Act / NIST SP 800-53 Rev 5)',
      'US Executive Order 14110 & OMB M-24-10 (Advancing AI Governance in Federal Agencies)',
      'EU AI Act (Special Restrictions on Public Sector & Biometric Identification)',
      'FERPA (Family Educational Rights and Privacy Act - 34 CFR Part 99)',
      'COPPA (Children’s Online Privacy Protection Rule)'
    ],
    priorityCategoryCodes: ['GOV', 'CMP', 'DAT', 'MON', 'RSK', 'IAM'],
    sampleWorkloads: [
      'Automated Citizen Public Service Eligibility & Benefit FAQ Assistants',
      'Adaptive Student Learning Platforms & Formative Assessment Guidance',
      'Freedom of Information Act (FOIA) & Public Record Automated Redaction LLMs',
      'Municipal Traffic Optimization & Smart City Environmental Sensor AI',
      'Public Health Surveillance & Community Epidemiological Forecasting'
    ],
    keyRiskFactors: [
      {
        title: 'Algorithmic Equity & Equal Protection',
        description: 'Automated decision systems disproportionately rejecting welfare, housing, or disability claims for marginalized citizens.',
        impact: 'Critical',
        mitigation: 'Independent civil rights algorithmic impact assessments, mandatory human review of denials, and open-source auditability.'
      },
      {
        title: 'Student Data Exploitation & Commercial Profiling',
        description: 'EdTech vendors utilizing student essays and homework submissions to train commercial proprietary AI models.',
        impact: 'High',
        mitigation: 'Enforce strict FERPA/COPPA vendor contractual clauses prohibiting secondary data usage or model training.'
      },
      {
        title: 'Misinformation & Hallucinated Legal Guidance',
        description: 'Government agency chatbots providing inaccurate statutory deadlines, leading to citizen loss of legal rights.',
        impact: 'High',
        mitigation: 'Restricted RAG retrieval exclusively grounded in verified legal code with explicit disclaimers and human caseworker escalation.'
      }
    ],
    dataProtectionConsiderations: [
      {
        area: 'Citizen Tax, Welfare & Demographic Data',
        concern: 'Cross-agency data linkage creating comprehensive citizen surveillance profiles without legislative authorization.',
        requirement: 'Strict inter-agency data firewalling and mandatory algorithmic risk assessments published on federal registers.'
      },
      {
        area: 'Minors & Student Behavioral Telemetry',
        concern: 'AI proctoring and classroom sentiment monitoring tracking student facial expressions and room backgrounds.',
        requirement: 'Parental opt-in consent, ban on invasive webcam emotion recognition, and local processing only.'
      }
    ],
    cmmiGuidanceNotes: 'CMMI v3.0 Process Area GOV (Governance) and PPQA (Process & Product Quality Assurance) require transparent public reporting, ombudsman audit access, and formal AI ethics review boards.'
  }
];

export const getIndustryProfileByName = (name: IndustrySector | string): IndustrySectorRiskProfile => {
  const found = INDUSTRY_SECTOR_PROFILES.find(p => p.name === name || p.displayName === name || p.id === name);
  return found || INDUSTRY_SECTOR_PROFILES[0];
};
