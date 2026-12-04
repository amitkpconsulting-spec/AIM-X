import { AISMMControl } from '../types';

export const STRUCTURAL_CONTROLS: AISMMControl[] = [
  // ================= 5. INFRASTRUCTURE SECURITY & RESILIENCE (INF) =================
  {
    id: 'INF-02.1',
    code: 'INF',
    category: 'Infrastructure Security & Resilience',
    domain: 'Structural',
    level: 2,
    name: 'Separation of AI development, training, and production environments',
    description: 'AI workloads are strictly classified as development, training, or production, with production AI compute, model weights, and serving infrastructure hosted in separate accounts, subscriptions, or network boundaries.',
    mode: 'Either',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['I&S-05', 'I&S-06', 'DCS-05'],
    externalRefs: 'NIST AI RMF GOVERN-1.5, CSA AI Assessment Criteria INFRA-01',
    smartGuidance: {
      specific: 'Establish separate VPCs/Subscriptions and IAM boundaries for AI dev, experimental training, and prod inference.',
      measurable: '100% of production inference endpoints isolated from developer sandbox networks.',
      achievable: 'Enforce multi-account infrastructure segregation in cloud landing zones.',
      relevant: 'Prevents experimental code from compromising live customer-facing inference clusters.',
      timeBound: 'Complete separation in 45 days.',
      suggestedArtifacts: ['Cloud Environment Architecture Diagram', 'VPC Segmentation Configs', 'Environment Boundary Verification Report']
    }
  },
  {
    id: 'INF-02.2',
    code: 'INF',
    category: 'Infrastructure Security & Resilience',
    domain: 'Structural',
    level: 2,
    name: 'AI hosting infrastructure included in enterprise vulnerability management',
    description: 'AI hosting infrastructure (GPU clusters, inference hosts, orchestrators, agent framework nodes, self-hosted vector stores, and container base images) are enrolled in enterprise vulnerability scanning under standard patch SLAs.',
    mode: 'Automated',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['TVM-03', 'TVM-05', 'TVM-07', 'I&S-04'],
    externalRefs: 'CSA AI Assessment Criteria INFRA-05, NIST SP 800-40',
    smartGuidance: {
      specific: 'Enroll all AI container hosts, GPU instances, and vector nodes in Qualys/Tenable/Wiz vulnerability scans.',
      measurable: '100% of AI compute scanned weekly; Critical/High vulnerabilities remediated within 14-day SLA.',
      achievable: 'Deploy vulnerability scanner daemon on all Kubernetes/VM node pools.',
      relevant: 'Eliminates unpatched kernel and host vulnerabilities that enable container escape.',
      timeBound: 'Enroll in 30 days.',
      suggestedArtifacts: ['Vulnerability Scan Schedule & Reports', 'AI Compute Patching SLA Metrics', 'Remediation Verification Logs']
    }
  },
  {
    id: 'INF-03.1',
    code: 'INF',
    category: 'Infrastructure Security & Resilience',
    domain: 'Structural',
    level: 3,
    name: 'AI infrastructure provisioned from IaC against a hardened baseline',
    description: 'A version-controlled AI infrastructure security baseline defines host hardening, GPU driver safety, container runtime flags, and network defaults, imported by all Terraform/Bicep/Kubernetes deployment templates.',
    mode: 'Automated',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['I&S-04', 'I&S-01', 'DCS-05'],
    externalRefs: 'CIS Kubernetes & Linux Benchmarks, NIST SP 800-190 Container Security, CSA INFRA-01',
    smartGuidance: {
      specific: 'Build hardened Golden Image AMIs and Terraform modules for AI inference/training nodes.',
      measurable: '100% of AI cloud infrastructure provisioned via version-controlled IaC pinned to baseline.',
      achievable: 'Develop CIS-hardened base images with automated Packer build pipelines.',
      relevant: 'Eliminates configuration drift and manual provisioning security gaps.',
      timeBound: 'Implement in 60 days.',
      suggestedArtifacts: ['Terraform AI Infrastructure Module', 'CIS Benchmark Hardening Verification', 'Packer Golden AMI Build Scripts']
    }
  },
  {
    id: 'INF-03.2',
    code: 'INF',
    category: 'Infrastructure Security & Resilience',
    domain: 'Structural',
    level: 3,
    name: 'CSPM/CNAPP coverage of AI infrastructure with tracked findings',
    description: 'AI hosting infrastructure is continuously monitored by CSPM/CNAPP with AI-specific rule packs covering exposed model endpoints, open notebook servers (Jupyter), unencrypted vector stores, and misconfigured S3 buckets.',
    mode: 'Automated',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['I&S-08', 'I&S-04', 'DCS-05', 'CCC-07'],
    externalRefs: 'CSA AI Assessment Criteria INFRA-04, NIST AI RMF MEASURE-2',
    smartGuidance: {
      specific: 'Enable AI-specific CSPM/CNAPP posture rules across all cloud AI subscriptions.',
      measurable: 'Zero publicly exposed Jupyter notebook instances or unencrypted AI storage buckets.',
      achievable: 'Activate Prisma Cloud / Wiz / Microsoft Defender for Cloud AI posture checks.',
      relevant: 'Prevents accidental internet exposure of proprietary training data and API keys.',
      timeBound: 'Enable in 45 days.',
      suggestedArtifacts: ['CSPM AI Policy Pack Configuration', 'Daily Cloud Posture Assessment', 'Public Exposure Remediation Tickets']
    }
  },
  {
    id: 'INF-03.3',
    code: 'INF',
    category: 'Infrastructure Security & Resilience',
    domain: 'Structural',
    level: 3,
    name: 'Network isolation and controlled egress for AI inference and training',
    description: 'Production AI workloads run inside an isolated network perimeter with deny-by-default egress restricted to a strict allowlist of model APIs, MCP servers, and vector backends. Ingress terminates at API gateways/WAFs.',
    mode: 'Automated',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['I&S-03', 'I&S-06', 'I&S-09', 'I&S-08'],
    externalRefs: 'CSA AI Assessment Criteria INFRA-02, INFRA-03, OWASP LLM02 Sensitive Information Disclosure',
    smartGuidance: {
      specific: 'Configure Kubernetes NetworkPolicies and cloud Security Groups enforcing deny-all outbound traffic.',
      measurable: 'Only explicitly allowlisted outbound FQDNs reachable from AI container namespaces.',
      achievable: 'Deploy egress filtering proxy (e.g. Envoy/Istio) with DNS/IP allowlists.',
      relevant: 'Prevents data exfiltration and reverse-shell command-and-control in case of model compromise.',
      timeBound: 'Deploy in 60 days.',
      suggestedArtifacts: ['Kubernetes NetworkPolicy YAMLs', 'Egress Firewall Rule Matrix', 'Egress Filtering Proxy Logs']
    }
  },
  {
    id: 'INF-04.1',
    code: 'INF',
    category: 'Infrastructure Security & Resilience',
    domain: 'Structural',
    level: 4,
    name: 'Runtime security monitoring and enforcement on AI inference and training hosts',
    description: 'Self-hosted AI inference, training, orchestrator, and agent nodes run runtime security agents (e.g. Falco, CrowdStrike Falcon, SentinelOne, Microsoft Defender for Endpoint) in prevention mode blocking unauthorized process launches.',
    mode: 'Automated',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['TVM-02', 'TVM-04', 'I&S-09', 'I&S-04'],
    externalRefs: 'CSA AI Assessment Criteria INFRA-05, NIST SP 800-190, MITRE ATLAS Execution/Exfiltration',
    smartGuidance: {
      specific: 'Deploy eBPF-based runtime security agents on all GPU and container worker nodes in blocking mode.',
      measurable: '100% of AI nodes protected by runtime prevention daemon streaming alerts to SOC.',
      achievable: 'Install Falco or commercial EDR daemonsets across Kubernetes clusters.',
      relevant: 'Detects and instantly kills container escapes and unexpected bash spawns from AI processes.',
      timeBound: 'Deploy in 90 days.',
      suggestedArtifacts: ['EDR / Falco DaemonSet Manifest', 'Runtime Threat Detection Policy', 'Blocked Process Execution Logs']
    }
  },
  {
    id: 'INF-04.2',
    code: 'INF',
    category: 'Infrastructure Security & Resilience',
    domain: 'Structural',
    level: 4,
    name: 'IaC pipeline security gates for AI infrastructure deployments',
    description: 'IaC changes targeting AI infrastructure pass automated policy-as-code checks (Checkov, OPA/Rego, Kyverno) validating compliance against hardened baselines before pull requests can merge.',
    mode: 'Automated',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['I&S-01', 'I&S-04', 'TVM-05', 'DCS-05'],
    externalRefs: 'NIST SSDF PO.3, CIS Benchmarks, OpenSSF Scorecard',
    smartGuidance: {
      specific: 'Integrate Checkov and tfsec static analysis into CI/CD pipelines gating AI Terraform merges.',
      measurable: 'Zero high/critical IaC misconfigurations deployed to production environments.',
      achievable: 'Add mandatory pre-commit hooks and GitHub Actions pipeline checks.',
      relevant: 'Catches misconfigurations (e.g., exposed ports, unencrypted storage) before cloud deployment.',
      timeBound: 'Implement in 60 days.',
      suggestedArtifacts: ['CI/CD IaC Security Gate Pipeline File', 'Checkov / OPA Policy Rules', 'Blocked Build Pipeline Telemetry']
    }
  },
  {
    id: 'INF-04.3',
    code: 'INF',
    category: 'Infrastructure Security & Resilience',
    domain: 'Structural',
    level: 4,
    name: 'Resilience of AI-specific stateful components',
    description: 'The organization maintains automated backup, disaster recovery, and failover capabilities for stateful AI assets (vector databases, fine-tuned weights, system prompts, agent configs) with documented RPO/RTO objectives tested annually.',
    mode: 'Either',
    deploymentTypes: ['All'],
    aicmMapping: ['BCR-08', 'BCR-06', 'BCR-11', 'BCR-04'],
    externalRefs: 'NIST AI RMF MANAGE-4, ISO 22301 Business Continuity Management',
    smartGuidance: {
      specific: 'Establish automated snapshots for vector stores and model registries with verified restore drills.',
      measurable: 'RPO < 1 hour and RTO < 4 hours verified through annual disaster recovery exercise.',
      achievable: 'Configure automated daily cross-region backups for Pinecone/Milvus/Qdrant/Weaviate and S3 model buckets.',
      relevant: 'Guarantees business continuity against data corruption, ransomware, or cloud outages.',
      timeBound: 'Operationalize in 90 days.',
      suggestedArtifacts: ['AI Business Continuity & Disaster Recovery Plan', 'Vector Database Snapshot Policy', 'Disaster Recovery Drill Report']
    }
  },
  {
    id: 'INF-04.4',
    code: 'INF',
    category: 'Infrastructure Security & Resilience',
    domain: 'Structural',
    level: 4,
    name: 'Initial zero trust enforcement on a named AI infrastructure plane',
    description: 'A designated AI access plane (e.g. model-serving management, training cluster control plane, or agent orchestrator API) is gated by identity-aware Zero Trust access, eliminating legacy network-only trust.',
    mode: 'Automated',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['I&S-03', 'I&S-06', 'DCS-08'],
    externalRefs: 'NIST SP 800-207 Zero Trust Architecture, CISA Zero Trust Maturity Model',
    smartGuidance: {
      specific: 'Deploy Identity-Aware Proxy (IAP) or Cloudflare Access in front of AI model control plane APIs.',
      measurable: '100% of administrative requests authenticated and context-checked at identity proxy.',
      achievable: 'Integrate Zero Trust Network Access (ZTNA) client with device posture validation.',
      relevant: 'Eliminates open bastion hosts and VPN-only perimeter vulnerabilities.',
      timeBound: 'Deploy in 90 days.',
      suggestedArtifacts: ['Zero Trust Proxy Architecture Spec', 'Identity-Aware Access Policy Rules', 'Access Decision Audit Trail']
    }
  },
  {
    id: 'INF-05.1',
    code: 'INF',
    category: 'Infrastructure Security & Resilience',
    domain: 'Structural',
    level: 5,
    name: 'Zero trust enforcement extended to all AI infrastructure planes',
    description: 'Zero Trust architecture is uniformly enforced across all AI planes: training, inference, orchestrator APIs, vector consoles, and inter-service mesh communication using SPIFFE/SPIRE and mTLS.',
    mode: 'Automated',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['I&S-03', 'I&S-06', 'I&S-09', 'DCS-08'],
    externalRefs: 'NIST SP 800-207 Zero Trust Architecture, CISA Zero Trust Maturity Model',
    smartGuidance: {
      specific: 'Implement universal service mesh (Istio/Linkerd) with mTLS and workload identity across all AI pods.',
      measurable: '100% of internal node-to-node and service-to-service AI traffic encrypted and authenticated via mTLS.',
      achievable: 'Enforce strict mTLS mesh policies with automated certificate renewal.',
      relevant: 'Prevents man-in-the-middle sniffing and lateral movement between AI subcomponents.',
      timeBound: 'Deploy in 120 days.',
      suggestedArtifacts: ['Service Mesh Strict mTLS Policy YAML', 'SPIRE SVID Workload Attestation Rules', 'Zero Trust Architecture Verification']
    }
  },
  {
    id: 'INF-05.2',
    code: 'INF',
    category: 'Infrastructure Security & Resilience',
    domain: 'Structural',
    level: 5,
    name: 'Immutable infrastructure and confidential computing for high-sensitivity AI workloads',
    description: 'Production AI inference and training hosts operate under an immutable infrastructure pattern (zero in-place patching; node rebuild on change). Confidential computing (Confidential VMs, Nitro Enclaves) protects high-sensitivity workloads in memory.',
    mode: 'Automated',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['I&S-04', 'I&S-06', 'DCS-05', 'BCR-03'],
    externalRefs: 'Confidential Computing Consortium reference architectures, NIST SP 800-190, AWS Nitro Enclaves / Azure Confidential VMs',
    smartGuidance: {
      specific: 'Run sensitive inference models inside hardware-isolated Confidential VMs with memory encryption.',
      measurable: 'Host memory encrypted at hardware level; average node uptime age < 14 days before automated rebuild.',
      achievable: 'Enable AMD SEV-SNP / Intel SGX / AWS Nitro Enclaves in cloud compute templates.',
      relevant: 'Protects proprietary model weights and sensitive prompt data even from hypervisor compromise.',
      timeBound: 'Implement in 120 days.',
      suggestedArtifacts: ['Confidential VM Provisioning Manifest', 'Hardware Attestation Verification Report', 'Node Recycler Automation Config']
    }
  },

  // ================= 6. MODEL SECURITY (MOD) =================
  {
    id: 'MOD-02.1',
    code: 'MOD',
    category: 'Model Security',
    domain: 'Structural',
    level: 2,
    name: 'Model inventory with pre-deployment risk review',
    description: 'An authoritative inventory of all foundation, open-source, and custom models is maintained across self-hosted, PaaS, and API deployments, with pre-deployment security reviews on file for major deployments.',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['MDS-12', 'MDS-04'],
    externalRefs: 'OWASP LLM03:2025 Supply Chain, NIST AI RMF MAP-1, MITRE ATLAS Model Supply Chain',
    smartGuidance: {
      specific: 'Establish a central Model Inventory tracking model IDs, versions, providers, weights locations, and reviews.',
      measurable: '100% of production models registered in inventory with dated risk review sign-offs.',
      achievable: 'Create structured inventory database linked to model deployment scripts.',
      relevant: 'Eliminates rogue foundation models running in production without security oversight.',
      timeBound: 'Catalog in 30 days.',
      suggestedArtifacts: ['Enterprise Model Inventory Sheet', 'Model Pre-Deployment Risk Assessment', 'Quarterly Inventory Reconciliation']
    }
  },
  {
    id: 'MOD-02.2',
    code: 'MOD',
    category: 'Model Security',
    domain: 'Structural',
    level: 2,
    name: 'Model safety review for high-criticality deployments',
    description: 'Every high-criticality model deployment has a documented safety review analyzing provider model cards, safety guardrails, baseline bias, and known jailbreak vulnerabilities.',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['MDS-04'],
    externalRefs: 'Provider model cards / system cards (Anthropic model cards, OpenAI system cards, Google AI Principles)',
    smartGuidance: {
      specific: 'Perform formal safety review of vendor system cards and benchmark evaluations for all client-facing models.',
      measurable: '100% of high-criticality models have signed safety review memos on file.',
      achievable: 'Standardize safety evaluation checklist reviewing toxicity, hallucination, and jailbreak metrics.',
      relevant: 'Prevents deploying models prone to toxic outputs or severe jailbreaks.',
      timeBound: 'Complete in 30 days.',
      suggestedArtifacts: ['Model Safety Review Checklist', 'Vendor Model Card Analysis Memo', 'Approved Model Safety Disposition']
    }
  },
  {
    id: 'MOD-03.1',
    code: 'MOD',
    category: 'Model Security',
    domain: 'Structural',
    level: 3,
    name: 'Model approval includes documented safety evaluation of the model',
    description: 'Model approval requires a documented empirical safety evaluation under written criteria (hallucination rate, toxicity thresholds, jailbreak resistance) signed off before entry into the approved registry.',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['MDS-03', 'MDS-04', 'MDS-06', 'MDS-12'],
    externalRefs: 'NIST AI RMF Map function, OWASP LLM04 Data and Model Poisoning',
    smartGuidance: {
      specific: 'Execute standardized benchmark evaluation suite (e.g. DeepEval, Promptfoo) on candidate models.',
      measurable: 'Models must meet minimum 90% benchmark pass rate before approval into registry.',
      achievable: 'Automate synthetic safety evaluation runs against candidate model endpoints.',
      relevant: 'Replaces subjective reviews with measurable empirical safety data.',
      timeBound: 'Institutionalize in 60 days.',
      suggestedArtifacts: ['Empirical Model Evaluation Report', 'Safety Threshold Criteria Specification', 'Model Approval Sign-Off Ticket']
    }
  },
  {
    id: 'MOD-03.2',
    code: 'MOD',
    category: 'Model Security',
    domain: 'Structural',
    level: 3,
    name: 'Approved models and pinned versions in production',
    description: 'Production AI workloads invoke only registry-approved models pinned to specific immutable version strings (e.g. gpt-4o-2024-08-06). Floating aliases like "latest" are strictly blocked in production code.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['MDS-12', 'MDS-09'],
    externalRefs: 'NIST AI RMF Govern function, OWASP LLM03 Supply Chain Vulnerabilities',
    smartGuidance: {
      specific: 'Enforce strict model version pinning in code repositories and API gateway routing rules.',
      measurable: 'Zero production requests targeting unpinned or floating model alias endpoints.',
      achievable: 'Add linter rule blocking "latest" and enforce allowlist at API gateway.',
      relevant: 'Prevents silent provider model updates from breaking safety alignment or application logic.',
      timeBound: 'Enforce in 45 days.',
      suggestedArtifacts: ['Model Gateway Routing Configuration', 'CI/CD Static Linter Rule for Model Names', 'Version Pinning Audit Log']
    }
  },
  {
    id: 'MOD-03.3',
    code: 'MOD',
    category: 'Model Security',
    domain: 'Structural',
    level: 3,
    name: 'Baseline production monitoring of model behavior',
    description: 'Each production model deployment reports behavioral metrics (hallucination index, refusal rates, guardrail trigger frequency, latency) with reviews on a recorded cadence by designated model owners.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['MDS-10'],
    externalRefs: 'NIST AI RMF MEASURE-2.6, OWASP LLM09:2025 Misinformation',
    smartGuidance: {
      specific: 'Deploy model observability tooling (Arize, LangSmith, TruLens, OpenLLMetry) tracking behavioral metrics.',
      measurable: 'Weekly behavioral health reports reviewed and acknowledged by designated model owners.',
      achievable: 'Integrate lightweight observability SDK into model client wrapper.',
      relevant: 'Detects degrading model alignment and emerging failure modes in real time.',
      timeBound: 'Deploy in 60 days.',
      suggestedArtifacts: ['Model Observability Dashboard Config', 'Weekly Behavioral Metric Reports', 'Alignment Drift Incident Logs']
    }
  },
  {
    id: 'MOD-04.1',
    code: 'MOD',
    category: 'Model Security',
    domain: 'Structural',
    level: 4,
    name: 'Signing, load-time verification, and provenance attestation for self-hosted models',
    description: 'Every self-hosted model weight artifact is cryptographically signed (Cosign/Sigstore OMS), carries an in-toto provenance attestation, and is verified at load time by the serving runtime, failing closed on unsigned files.',
    mode: 'Automated',
    deploymentTypes: ['Self-Hosted'],
    aicmMapping: ['MDS-09', 'MDS-08', 'MDS-02'],
    externalRefs: 'OpenSSF Model Signing (OMS), Sigstore, in-toto attestation, OWASP LLM03 Supply Chain',
    smartGuidance: {
      specific: 'Implement cryptographic signing of SafeTensors model weights using Cosign / OpenSSF OMS.',
      measurable: '100% of self-hosted model loads verified cryptographically against approved root keys.',
      achievable: 'Configure Triton / vLLM runtime to verify signature before loading weights into GPU RAM.',
      relevant: 'Prevents execution of backdoor-compromised or tampered neural network weights.',
      timeBound: 'Deploy in 90 days.',
      suggestedArtifacts: ['Model Signing CI/CD Step', 'Serving Runtime Verification Plugin', 'In-Toto Provenance Attestation Record']
    }
  },
  {
    id: 'MOD-04.2',
    code: 'MOD',
    category: 'Model Security',
    domain: 'Structural',
    level: 4,
    name: 'Adversarial and bias testing at the model layer',
    description: 'Approved models undergo recurring adversarial robustness testing (jailbreaks, prompt leaking, indirect injection robustness, demographic bias) at the raw model API layer with quantitative thresholds.',
    mode: 'Either',
    deploymentTypes: ['All'],
    aicmMapping: ['MDS-06', 'MDS-07'],
    externalRefs: 'NIST AI RMF MEASURE-2.7, OWASP LLM09 Misinformation, MITRE ATLAS',
    smartGuidance: {
      specific: 'Execute automated red-teaming harnesses (Garak, PyRIT, Promptfoo) against all production models.',
      measurable: 'Models pass minimum 95% adversarial resistance rate before production certification.',
      achievable: 'Schedule automated weekly red-team benchmark test runs in CI/CD.',
      relevant: 'Identifies systemic model vulnerabilities independently of application-level guardrails.',
      timeBound: 'Implement in 90 days.',
      suggestedArtifacts: ['Model Red-Team Test Suite Configuration', 'Quantitative Robustness Benchmark Report', 'Vulnerability Remediation Tracker']
    }
  },
  {
    id: 'MOD-04.3',
    code: 'MOD',
    category: 'Model Security',
    domain: 'Structural',
    level: 4,
    name: 'Drift and model-behavior monitoring with routed alerts',
    description: 'Production model deployments run continuous drift and safety regression monitoring against baseline distributions. Statistically significant drift triggers automated alerts routed to model engineering on-call.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['MDS-10', 'MDS-11'],
    externalRefs: 'NIST AI RMF MEASURE-2.8, NIST AI RMF MANAGE-4',
    smartGuidance: {
      specific: 'Deploy statistical drift detection (KS-test / PSI / embedding distance) on live input/output embeddings.',
      measurable: 'Drift alerts generated and routed within < 1 hour of statistical distribution shift.',
      achievable: 'Stream embeddings to drift monitoring service with configured alert thresholds.',
      relevant: 'Alerts teams when real-world user queries cause model degradation or hallucinations.',
      timeBound: 'Implement in 90 days.',
      suggestedArtifacts: ['Drift Monitoring Rule Configuration', 'Real-Time Embedding Drift Dashboard', 'Model Drift Investigation Runbooks']
    }
  },
  {
    id: 'MOD-05.1',
    code: 'MOD',
    category: 'Model Security',
    domain: 'Structural',
    level: 5,
    name: 'CI/CD gating on model registry and version updates',
    description: 'Model registry changes and retrained weights pass an automated CI/CD pipeline gate running comprehensive adversarial and safety regression tests, blocking promotions that drop below safety thresholds.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['MDS-06', 'MDS-07', 'MDS-02'],
    externalRefs: 'NIST AI RMF MEASURE-2.7, OWASP LLM04 Data and Model Poisoning',
    smartGuidance: {
      specific: 'Build automated ML CI/CD deployment pipeline with mandatory security and safety evaluation gates.',
      measurable: '100% of model version promotions gated by automated test suites; zero manual bypasses.',
      achievable: 'Configure GitHub Actions / GitLab CI pipeline invoking automated red-team test suites.',
      relevant: 'Guarantees that model updates never regress on safety, bias, or jailbreak resistance.',
      timeBound: 'Deploy in 120 days.',
      suggestedArtifacts: ['MLOps Security Gate Pipeline Manifest', 'Automated Regression Test Logs', 'Model Promotion Policy Rules']
    }
  },
  {
    id: 'MOD-05.2',
    code: 'MOD',
    category: 'Model Security',
    domain: 'Structural',
    level: 5,
    name: 'Proactive response to provider and ecosystem changes',
    description: 'Automated intelligence feeds track provider model deprecations, provider-side system prompt modifications, and newly published jailbreaks, opening impact assessment tickets within defined SLAs.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['MDS-10', 'MDS-11', 'MDS-12'],
    externalRefs: 'OWASP LLM03:2025 Supply Chain, NIST AI RMF MANAGE-4.1',
    smartGuidance: {
      specific: 'Deploy threat intel bot monitoring arXiv, Hugging Face, provider changelogs, and CVE feeds.',
      measurable: 'Provider changes assessed and documented in registry within < 48 hours of public disclosure.',
      achievable: 'Connect automated RSS/API ingestion pipelines to internal security ticketing system.',
      relevant: 'Maintains active defenses as foundation model providers evolve their architectures.',
      timeBound: 'Deploy in 90 days.',
      suggestedArtifacts: ['AI Threat Intel Feed Monitor', 'Model Change Impact Assessment Memos', 'Automated Vulnerability Ticket Queue']
    }
  },

  // ================= 7. APP SECURITY (APP) =================
  {
    id: 'APP-02.1',
    code: 'APP',
    category: 'Application Security',
    domain: 'Structural',
    level: 2,
    name: 'AI application inventory with AI-specific risk fields',
    description: 'An inventory of all AI-enabled applications is maintained, tracking user exposure (internal vs customer-facing), untrusted content intake flags, underlying models, and prompt injection risk ratings.',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['AIS-02', 'AIS-08', 'AIS-09'],
    externalRefs: 'OWASP LLM01 Prompt Injection, OWASP LLM05 Improper Output Handling, OWASP LLM02',
    smartGuidance: {
      specific: 'Catalog all applications integrating LLMs/agents with risk attributes and interface exposure.',
      measurable: '100% of AI-enabled applications cataloged with dated threat reviews.',
      achievable: 'Integrate AI fields into existing AppSec application inventory database.',
      relevant: 'Identifies high-risk customer-facing applications requiring defensive guardrails.',
      timeBound: 'Complete in 30 days.',
      suggestedArtifacts: ['AI Application Portfolio Inventory', 'AppSec AI Risk Assessment Sheets', 'Exposure Classification Matrix']
    }
  },
  {
    id: 'APP-02.2',
    code: 'APP',
    category: 'Application Security',
    domain: 'Structural',
    level: 2,
    name: 'Guardrails and prompt separation on high-exposure applications',
    description: 'High-exposure and customer-facing AI applications run behind a managed guardrail layer (e.g. AWS Bedrock Guardrails, Azure AI Content Safety, OpenAI moderation, Llama Guard) on inputs and outputs.',
    mode: 'Either',
    deploymentTypes: ['All'],
    aicmMapping: ['AIS-08', 'AIS-09', 'AIS-15'],
    externalRefs: 'OWASP LLM01 Prompt Injection, OWASP LLM05 Improper Output Handling',
    smartGuidance: {
      specific: 'Configure managed input/output guardrails on all public-facing generative AI endpoints.',
      measurable: '100% of customer-facing queries pass through active toxicity and prompt-injection filters.',
      achievable: 'Enable Azure AI Content Safety / Bedrock Guardrails in application middleware.',
      relevant: 'Prevents harmful output generation and blocks straightforward prompt injection attacks.',
      timeBound: 'Enforce in 30 days.',
      suggestedArtifacts: ['Guardrail Configuration Policies', 'Content Moderation Filter Proofs', 'Blocked Query Telemetry Report']
    }
  },
  {
    id: 'APP-03.1',
    code: 'APP',
    category: 'Application Security',
    domain: 'Structural',
    level: 3,
    name: 'AI application security baseline with attested conformance',
    description: 'A versioned AI Application Security Baseline defines standards across deployment types: prompt separation, indirect prompt injection defenses, output encoding by sink, and API rate limiting.',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['AIS-02', 'AIS-03', 'AIS-08', 'AIS-09', 'AIS-15'],
    externalRefs: 'OWASP LLM01, LLM02, LLM05, NIST AI RMF GOVERN-1.4',
    smartGuidance: {
      specific: 'Draft and enforce enterprise AI AppSec standard covering prompt templates and output sanitization.',
      measurable: '100% of production AI applications have attested conformance before release.',
      achievable: 'Embed baseline requirements into developer PR review templates.',
      relevant: 'Eliminates cross-site scripting (XSS) and command injection from LLM output sinks.',
      timeBound: 'Standardize in 60 days.',
      suggestedArtifacts: ['AI AppSec Engineering Baseline v1.0', 'Application Conformance Attestations', 'Output Sanitization Code Snippets']
    }
  },
  {
    id: 'APP-03.2',
    code: 'APP',
    category: 'Application Security',
    domain: 'Structural',
    level: 3,
    name: 'Agent tool allowlist and application-facing MCP review',
    description: 'Agentic applications operate within a documented tool allowlist with deny-by-default. MCP servers and plugins undergo formal application-facing security review before production deployment.',
    mode: 'Either',
    deploymentTypes: ['All'],
    aicmMapping: ['AIS-11', 'AIS-13', 'AIS-04'],
    externalRefs: 'OWASP LLM06 Excessive Agency, OWASP ASI02 Tool Misuse, ASI04 Supply Chain',
    smartGuidance: {
      specific: 'Document and enforce strict tool allowlists for agents, prohibiting arbitrary system tool registration.',
      measurable: 'All MCP server integrations security-reviewed and registered in approved tools catalog.',
      achievable: 'Integrate MCP tool schema validator into agent startup initialization.',
      relevant: 'Prevents malicious plugins or poisoned tool descriptions from hijacking agent execution.',
      timeBound: 'Implement in 60 days.',
      suggestedArtifacts: ['Agent Tool Allowlist Schema', 'MCP Security Review Checklist', 'Tool Registration Audit Logs']
    }
  },
  {
    id: 'APP-03.3',
    code: 'APP',
    category: 'Application Security',
    domain: 'Structural',
    level: 3,
    name: 'Sandboxed runtimes for high-risk agent types',
    description: 'Agents that execute code, automate command-line workflows, or interact with untrusted external systems run in sandboxed runtimes (gVisor, microVMs, Docker containers with dropped capabilities).',
    mode: 'Either',
    deploymentTypes: ['All'],
    aicmMapping: ['AIS-13', 'AIS-11'],
    externalRefs: 'OWASP LLM06 Excessive Agency, OWASP ASI02 Tool Misuse',
    smartGuidance: {
      specific: 'Execute all agent-generated code inside ephemeral sandboxes with no network/host filesystem access.',
      measurable: '100% of dynamic code execution runs in isolated gVisor/Firecracker/Docker sandbox.',
      achievable: 'Integrate e2b.dev / Modal / Docker sandboxing API into code-interpreter tools.',
      relevant: 'Prevents agent remote code execution (RCE) from compromising host servers.',
      timeBound: 'Deploy in 60 days.',
      suggestedArtifacts: ['Agent Code Execution Sandbox Architecture', 'Container Hardening Security Profiles', 'Sandbox Isolation Test Proof']
    }
  },
  {
    id: 'APP-04.1',
    code: 'APP',
    category: 'Application Security',
    domain: 'Structural',
    level: 4,
    name: 'Centralized AI gateway for production AI traffic',
    description: 'Production AI applications route model invocations, MCP calls, and tool requests through a centralized AI gateway (LiteLLM, Kong AI Gateway, Portkey) enforcing guardrails, allowlists, and auth policies uniformly.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['AIS-06', 'AIS-08', 'AIS-09', 'AIS-10', 'AIS-15'],
    externalRefs: 'OWASP LLM01, LLM05, NIST AI RMF MEASURE-2.6',
    smartGuidance: {
      specific: 'Mandate centralized AI gateway routing for 100% of production LLM and MCP tool traffic.',
      measurable: 'Zero direct backend-to-provider connections bypassing central security gateway.',
      achievable: 'Deploy scalable Kong AI Gateway / LiteLLM cluster with centralized policy plugins.',
      relevant: 'Guarantees uniform security policy enforcement, rate limiting, and audit logging.',
      timeBound: 'Deploy in 90 days.',
      suggestedArtifacts: ['AI Gateway Architecture Specification', 'Gateway Security Plugin Configurations', 'Centralized Ingress Traffic Metrics']
    }
  },
  {
    id: 'APP-04.2',
    code: 'APP',
    category: 'Application Security',
    domain: 'Structural',
    level: 4,
    name: 'Deterministic boundaries on agent execution',
    description: 'Agent execution operates under deterministic runtime bounds: hard loop limits, sandboxed environments, deny-by-default tool allowlists enforced by OPA/Cedar, and human-in-the-loop gates for high-impact actions.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['AIS-11', 'AIS-13'],
    externalRefs: 'OWASP LLM06 Excessive Agency, OWASP ASI01 Agent Goal Hijack, ASI02, ASI09',
    smartGuidance: {
      specific: 'Implement deterministic execution engine enforcing step limits, recursion depth, and HITL gates.',
      measurable: '100% of write/update/delete tool operations require explicit human confirmation.',
      achievable: 'Integrate state machine execution governor wrapping agent planning loops.',
      relevant: 'Prevents infinite autonomous loops, runaway financial charges, and unintended destructive actions.',
      timeBound: 'Implement in 90 days.',
      suggestedArtifacts: ['Agent Execution Boundary Policy Spec', 'State Machine Step Governor Code', 'HITL Approval Telemetry Logs']
    }
  },
  {
    id: 'APP-04.3',
    code: 'APP',
    category: 'Application Security',
    domain: 'Structural',
    level: 4,
    name: 'App-stack adversarial testing with layer attribution',
    description: 'Critical AI applications undergo automated adversarial testing against the integrated application stack (system prompt, guardrails, RAG context, and tools) with findings attributed to the exact failing layer.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['AIS-05', 'AIS-07'],
    externalRefs: 'OWASP LLM01, OWASP ASI01, ASI02, NIST AI RMF MEASURE-2.7',
    smartGuidance: {
      specific: 'Execute multi-layer synthetic adversarial tests (prompt injection, indirect RAG injection, tool abuse).',
      measurable: 'Adversarial findings categorized by failing layer (Prompt, Guardrail, RAG, Tool) with Jira tickets.',
      achievable: 'Integrate continuous adversarial testing (Promptfoo/PyRIT) into staging pipelines.',
      relevant: 'Pinpoints whether vulnerabilities stem from weak system prompts or inadequate guardrail rules.',
      timeBound: 'Deploy in 90 days.',
      suggestedArtifacts: ['Adversarial Test Suite Definitions', 'Layer-Attributed Pentest Report', 'Remediation Verification PRs']
    }
  },
  {
    id: 'APP-05.1',
    code: 'APP',
    category: 'Application Security',
    domain: 'Structural',
    level: 5,
    name: 'Guardrail and test-suite tuning loop on a defined SLA',
    description: 'New attack patterns from production telemetry, red-team exercises, and threat intelligence automatically update guardrail filters and synthetic adversarial test suites within a defined SLA.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['AIS-03', 'AIS-07', 'AIS-08', 'AIS-09'],
    externalRefs: 'OWASP LLM01, OWASP ASI01, NIST AI RMF MANAGE-4, MITRE ATLAS',
    smartGuidance: {
      specific: 'Automate feedback loop converting observed attack payloads into new synthetic regression test cases.',
      measurable: 'New attack patterns integrated into guardrail rules and test suites within < 72-hour SLA.',
      achievable: 'Build pipeline converting SIEM prompt-injection alert payloads into test cases.',
      relevant: 'Ensures defenses continuously evolve to block newly discovered jailbreak payloads.',
      timeBound: 'Deploy in 120 days.',
      suggestedArtifacts: ['Automated Test Generation Pipeline', 'Guardrail Rule Revision History', 'Tuning SLA Compliance Metrics']
    }
  },
  {
    id: 'APP-05.2',
    code: 'APP',
    category: 'Application Security',
    domain: 'Structural',
    level: 5,
    name: 'Shared agent policy baseline and qualified red-team exercises',
    description: 'Agentic workflows share a common deny-list and high-risk action policy baseline. A qualified independent red team regularly conducts specialized agentic AI penetration testing across the portfolio.',
    mode: 'Either',
    deploymentTypes: ['All'],
    aicmMapping: ['AIS-05', 'AIS-11'],
    externalRefs: 'OWASP LLM06, OWASP ASI02 Tool Misuse, ASI08 Cascading Failures, NIST AI RMF MEASURE-2.7',
    smartGuidance: {
      specific: 'Retain specialized AI red team to conduct bi-annual multi-agent penetration testing campaigns.',
      measurable: 'All Critical/High red team findings remediated and retested within 30-day SLA.',
      achievable: 'Contract qualified AI red teaming specialists targeting agentic goal-hijacking vectors.',
      relevant: 'Validates real-world resistance against sophisticated multi-step agent compromise.',
      timeBound: 'Execute first campaign in 120 days.',
      suggestedArtifacts: ['Independent AI Red Team Report', 'Executive Summary of Findings', 'Remediation Retest Verification']
    }
  },

  // ================= 8. DATA SECURITY (DAT) =================
  {
    id: 'DAT-02.1',
    code: 'DAT',
    category: 'Data Security',
    domain: 'Structural',
    level: 2,
    name: 'RAG source inventory with approval record',
    description: 'An authoritative inventory of all data sources connected to AI systems (RAG feeds, vector knowledge bases, grounding connectors, file stores) is maintained with documented pre-connection approvals.',
    mode: 'Manual',
    deploymentTypes: ['All'],
    aicmMapping: ['DSP-03', 'DSP-20', 'DSP-04'],
    externalRefs: 'OWASP LLM04 Data and Model Poisoning, OWASP LLM08 Vector Weaknesses, NIST AI RMF MAP-4',
    smartGuidance: {
      specific: 'Maintain central catalog of all documents, databases, and SharePoint sites feeding RAG pipelines.',
      measurable: '100% of RAG data sources approved by designated data owners prior to ingestion.',
      achievable: 'Require approval ticket documenting data classification before connecting data connector.',
      relevant: 'Prevents unauthorized or sensitive file shares from being indexed into search stores.',
      timeBound: 'Catalog in 30 days.',
      suggestedArtifacts: ['RAG Data Source Inventory Sheet', 'Data Owner Ingestion Sign-Offs', 'Data Classification Mapping Table']
    }
  },
  {
    id: 'DAT-02.2',
    code: 'DAT',
    category: 'Data Security',
    domain: 'Structural',
    level: 2,
    name: 'Vector store authentication and default-deny network posture',
    description: 'Vector stores and knowledge-base indices (Pinecone, Qdrant, Milvus, Weaviate, pgvector) enforce strong authentication, encryption in transit/at rest, and are strictly isolated from the public internet.',
    mode: 'Automated',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['DSP-17', 'CEK-03'],
    externalRefs: 'OWASP LLM08 Vector and Embedding Weaknesses, CIS Database Benchmarks',
    smartGuidance: {
      specific: 'Enforce private VPC endpoints, TLS 1.3, and AES-256 encryption on all vector database clusters.',
      measurable: 'Zero publicly reachable vector database endpoints; 100% encrypted with managed keys.',
      achievable: 'Deploy vector databases within private subnets with strict security group ingress rules.',
      relevant: 'Prevents direct database exfiltration and unauthenticated embedding dumps.',
      timeBound: 'Harden in 30 days.',
      suggestedArtifacts: ['Vector Store Network Architecture', 'TLS & Encryption at Rest Proof', 'Port Accessibility Scan Report']
    }
  },
  {
    id: 'DAT-03.1',
    code: 'DAT',
    category: 'Data Security',
    domain: 'Structural',
    level: 3,
    name: 'Approval gate on AI data sources with classification and sensitive-data scan',
    description: 'New data sources connected to RAG or training pipelines pass through an automated approval workflow with pre-ingestion PII/sensitive-data scanning and dual-sign-off.',
    mode: 'Either',
    deploymentTypes: ['All'],
    aicmMapping: ['DSP-04', 'DSP-17', 'DSP-20', 'DSP-24'],
    externalRefs: 'OWASP LLM02 Sensitive Info Disclosure, OWASP LLM04, NIST AI RMF MAP-4, GOVERN-5',
    smartGuidance: {
      specific: 'Deploy pre-ingestion scanning pipeline inspecting documents for PII, secrets, and toxic content.',
      measurable: '100% of ingested files scanned; sensitive files quarantined prior to vectorization.',
      achievable: 'Integrate automated DLP scanner into document chunking and embedding pipeline.',
      relevant: 'Stops sensitive credentials and personal data from being stored in vector embeddings.',
      timeBound: 'Deploy in 60 days.',
      suggestedArtifacts: ['Pre-Ingestion DLP Pipeline Code', 'Data Ingestion Approval Tickets', 'Quarantine Log for Sensitive Data']
    }
  },
  {
    id: 'DAT-03.2',
    code: 'DAT',
    category: 'Data Security',
    domain: 'Structural',
    level: 3,
    name: 'Vector-Store tenant isolation with cross-context denial test',
    description: 'Vector stores enforce strict tenant/application isolation (namespace separation, metadata filtering, separate collections) validated by automated cross-context denial tests.',
    mode: 'Either',
    deploymentTypes: ['Self-Hosted', 'PaaS'],
    aicmMapping: ['DSP-17', 'DSP-07'],
    externalRefs: 'OWASP LLM08 Vector Weaknesses, OWASP LLM02 Sensitive Information Disclosure',
    smartGuidance: {
      specific: 'Implement cryptographic namespace / collection isolation in vector database with tenant partitioning.',
      measurable: 'Automated test verifies tenant A cannot retrieve embedding vectors belonging to tenant B.',
      achievable: 'Enforce tenant ID filter predicates in vector retrieval query abstraction layer.',
      relevant: 'Prevents cross-tenant data leakage in multi-tenant SaaS AI applications.',
      timeBound: 'Enforce in 60 days.',
      suggestedArtifacts: ['Multi-Tenant Vector Isolation Spec', 'Cross-Tenant Denial Test Suite', 'Tenant Partitioning Verification Logs']
    }
  },
  {
    id: 'DAT-03.3',
    code: 'DAT',
    category: 'Data Security',
    domain: 'Structural',
    level: 3,
    name: 'Input and output sensitive-data filtering on production AI applications',
    description: 'Production AI applications scan inputs and outputs for sensitive data (PII, credit cards, SSNs, API keys) applying automated masking, redaction, or blocking with telemetry logging.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['DSP-17', 'DSP-10', 'DSP-11'],
    externalRefs: 'OWASP LLM02, NIST AI RMF MEASURE-2.10, GDPR/CCPA/PCI-DSS compliance',
    smartGuidance: {
      specific: 'Implement real-time regex/NER sensitive data masking on all model prompt and completion payloads.',
      measurable: '100% of regulated PII entities masked before reaching third-party model providers.',
      achievable: 'Integrate Microsoft Presidio or AWS Bedrock Guardrails PII masking filter.',
      relevant: 'Ensures compliance with global privacy regulations and prevents accidental PII disclosure.',
      timeBound: 'Deploy in 45 days.',
      suggestedArtifacts: ['PII Masking Filter Engine Config', 'Sensitive Entity Regex/NER Rules', 'Redaction Telemetry Audit Stream']
    }
  },
  {
    id: 'DAT-04.1',
    code: 'DAT',
    category: 'Data Security',
    domain: 'Structural',
    level: 4,
    name: 'Permission-Aware retrieval for RAG over access-controlled sources',
    description: 'RAG applications retrieving from access-controlled sources filter vector query results against the requesting user\'s active permissions (ACLs) before retrieved context is passed to the LLM.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['DSP-17', 'DSP-10', 'DSP-11'],
    externalRefs: 'OWASP LLM02 Sensitive Information Disclosure, OWASP LLM08, NIST AI RMF MEASURE-2.10',
    smartGuidance: {
      specific: 'Embed user access control lists (ACLs) into vector metadata and filter queries by user identity.',
      measurable: 'Zero retrieval results returned to users who lack source-document read permissions.',
      achievable: 'Synchronize document ACLs from Google Drive / SharePoint into vector metadata filters.',
      relevant: 'Prevents users from bypassing document permissions via AI question-answering.',
      timeBound: 'Deploy in 90 days.',
      suggestedArtifacts: ['Permission-Aware Retrieval Architecture', 'ACL Synchronization Engine Code', 'Permission Enforcement Test Proof']
    }
  },
  {
    id: 'DAT-04.2',
    code: 'DAT',
    category: 'Data Security',
    domain: 'Structural',
    level: 4,
    name: 'Approved-source allowlist enforced for all production AI',
    description: 'Production RAG indices and training sets feed exclusively from approved sources, with each document carrying provenance metadata (source ID, ingest timestamp, checksum), and revocations propagating in < 24 hours.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['DSP-23', 'DSP-20', 'DSP-05', 'DSP-21'],
    externalRefs: 'OWASP LLM04 Data and Model Poisoning, NIST AI RMF MAP-4, MEASURE-2.10',
    smartGuidance: {
      specific: 'Implement cryptographic document provenance tracking and automated revocation propagation.',
      measurable: 'Revoked source documents automatically purged from vector indices within < 24 hours.',
      achievable: 'Build automated event-driven vector purge service triggered by source deletion webhooks.',
      relevant: 'Ensures outdated or revoked sensitive documents do not linger in vector knowledge bases.',
      timeBound: 'Operationalize in 90 days.',
      suggestedArtifacts: ['Source Allowlist Enforcement Policy', 'Document Provenance Metadata Schema', 'Automated Vector Purge Verification Logs']
    }
  },
  {
    id: 'DAT-05.1',
    code: 'DAT',
    category: 'Data Security',
    domain: 'Structural',
    level: 5,
    name: 'RAG citations and continuous source posture monitoring',
    description: 'Production RAG responses include cryptographic citations linking to verified contributing source passages. Source repositories are continuously monitored, with compromised sources quarantined in < 1 hour.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['DSP-20', 'DSP-05', 'DSP-23'],
    externalRefs: 'NIST AI RMF MAP-4, MEASURE-2.10, W3C PROV Data Model, EU AI Act Article 10',
    smartGuidance: {
      specific: 'Enforce verifiable citation grounding in RAG outputs with continuous file integrity monitoring.',
      measurable: '100% of factual assertions backed by verifiable citations; compromised sources isolated in < 1 hr.',
      achievable: 'Integrate citation validation model and connect SIEM alerts to vector quarantine API.',
      relevant: 'Prevents hallucinations and immediately cuts off poisoned or compromised knowledge bases.',
      timeBound: 'Deploy in 120 days.',
      suggestedArtifacts: ['Grounding & Citation Validator Engine', 'Automated Source Quarantine Webhook', 'Continuous Integrity Audit Trail']
    }
  },
  {
    id: 'DAT-05.2',
    code: 'DAT',
    category: 'Data Security',
    domain: 'Structural',
    level: 5,
    name: 'Poisoning and Adversarial-pattern scanning on training and RAG content',
    description: 'Training data, fine-tuning sets, and RAG grounding corpora are continuously scanned for data poisoning, embedded indirect prompt injections, and embedding-space distribution anomalies on ingestion and update.',
    mode: 'Automated',
    deploymentTypes: ['All'],
    aicmMapping: ['DSP-21', 'DSP-23', 'DSP-17'],
    externalRefs: 'OWASP LLM04 Data and Model Poisoning, NIST AI RMF MEASURE-2.7, MITRE ATLAS Poison Training Data',
    smartGuidance: {
      specific: 'Deploy neural and heuristic poisoning detection scanning all text before vector indexing.',
      measurable: '100% of uploaded documents inspected for hidden ASCII attacks and indirect prompt injections.',
      achievable: 'Integrate specialized prompt-injection scanning models into RAG ingestion workers.',
      relevant: 'Stops attackers from planting invisible indirect prompt injections inside public knowledge bases.',
      timeBound: 'Implement in 120 days.',
      suggestedArtifacts: ['Data Poisoning Scanner Service', 'Adversarial Pattern Detection Rules', 'Quarantined Poisoning Ingestion Logs']
    }
  }
];
