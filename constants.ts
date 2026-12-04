import { NISTPillar, MaturityLevel, Question } from './types';

export const NIST_PILLARS: string[] = [
  NISTPillar.Identify,
  NISTPillar.Protect,
  NISTPillar.Detect,
  NISTPillar.Respond,
  NISTPillar.Recover,
];

export const MATURITY_LEVELS: MaturityLevel[] = [
  {
    level: 1,
    title: 'Initial',
    description: 'Ad-hoc and unmanaged processes. AI security is informal, with no consistent practices or oversight across teams.',
  },
  {
    level: 2,
    title: 'Repeatable',
    description: 'Basic policies and repeatable practices are established. Key AI risks are recognized and addressed for major projects.',
  },
  {
    level: 3,
    title: 'Defined',
    description: 'Standardized, documented, and organization-wide AI security processes aligned with recognized industry frameworks.',
  },
  {
    level: 4,
    title: 'Capable',
    description: 'Quantitatively managed processes with telemetry, automated verification, continuous metrics, and centralized controls.',
  },
  {
    level: 5,
    title: 'Optimizing',
    description: 'Continuous automated improvement, proactive threat modeling, adaptive defenses, and self-healing guardrails.',
  },
];

export const ASSESSMENT_QUESTIONS: Question[] = [
  // Identify
  {
    id: 'ID-1',
    category: NISTPillar.Identify,
    text: 'To what extent does your organization maintain an inventory of all AI models, applications, and third-party AI services in use?',
    explanation: 'Maintaining a complete, up-to-date catalog of all deployed AI systems, foundation models, fine-tuned weights, and external SaaS/API services.',
    example: 'A centralized AI asset registry listing each AI service, owning team, underlying models, data access scopes, and risk classification.',
  },
  {
    id: 'ID-2',
    category: NISTPillar.Identify,
    text: 'How thoroughly are AI-specific cybersecurity risks, threat vectors, and vulnerabilities assessed before production deployment?',
    explanation: 'Evaluating AI-specific risks such as prompt injection, training data poisoning, model extraction, and insecure output dependencies.',
    example: 'Pre-deployment threat modeling sessions and risk assessments using frameworks like MITRE ATLAS and OWASP Top 10 for LLM Applications.',
  },
  {
    id: 'ID-3',
    category: NISTPillar.Identify,
    text: 'How mature are your governance policies and oversight structures regarding acceptable AI usage and data classifications?',
    explanation: 'Establishing clear organizational policies defining permitted AI tools, prohibited use cases, and approved data sensitivity levels.',
    example: 'An active AI Council or Committee that publishes AI acceptable use guidelines and reviews high-risk deployment proposals.',
  },

  // Protect
  {
    id: 'PR-1',
    category: NISTPillar.Protect,
    text: 'How well are access controls, authentication, and non-human identities managed for AI models, pipelines, and autonomous agents?',
    explanation: 'Enforcing least-privilege access, distinct service credentials, and scoped permissions for AI workloads, MCP tools, and human users.',
    example: 'Dedicated workload identities for AI services, ephemeral credentials for agent tools, and role-based access to training datasets.',
  },
  {
    id: 'PR-2',
    category: NISTPillar.Protect,
    text: 'What level of data protection and privacy controls are applied to training datasets, vector databases, and RAG retrieval pipelines?',
    explanation: 'Safeguarding data integrity, sanitizing sensitive information (PII/IP), and enforcing tenant isolation across vector indices.',
    example: 'Automated PII scrubbing prior to indexing, encryption at rest/in transit for embedding stores, and permission-aware RAG filtering.',
  },
  {
    id: 'PR-3',
    category: NISTPillar.Protect,
    text: 'How consistently are guardrails, prompt filtering, and input/output validation enforced on AI interfaces and APIs?',
    explanation: 'Deploying automated safeguards to intercept malicious prompts, prevent system prompt leakage, and sanitize untrusted model outputs.',
    example: 'Managed guardrail proxies inspecting incoming user prompts for jailbreaks and outbound responses for unauthorized confidential data.',
  },

  // Detect
  {
    id: 'DE-1',
    category: NISTPillar.Detect,
    text: 'How comprehensively is AI activity, including prompts, responses, agent tool calls, and service interactions, logged and monitored?',
    explanation: 'Aggregating structured telemetry from AI applications into centralized SIEM/observability systems for real-time visibility.',
    example: 'Streaming sanitized prompt/response metadata, MCP tool invocations, and token anomalies into a central security monitoring platform.',
  },
  {
    id: 'DE-2',
    category: NISTPillar.Detect,
    text: 'To what degree are automated detection mechanisms in place for AI-specific attacks (e.g., prompt injection, goal hijacking, data exfiltration)?',
    explanation: 'Employing behavioral rules and heuristic classifiers to identify suspicious interaction patterns and active attack attempts against AI endpoints.',
    example: 'Real-time alerts triggered by high-frequency evasive prompts, anomalous tool execution sequences, or sudden spikes in output token length.',
  },
  {
    id: 'DE-3',
    category: NISTPillar.Detect,
    text: 'How effectively are model performance, behavioral drift, hallucinations, and safety degradation tracked in production environments?',
    explanation: 'Continuously measuring inference quality, accuracy deviations, and unexpected changes in model behavior over time.',
    example: 'Automated drift detection pipelines comparing live output distributions against benchmark datasets with automated alerts on degradation.',
  },

  // Respond
  {
    id: 'RS-1',
    category: NISTPillar.Respond,
    text: 'How well-developed are your incident response playbooks for AI-specific security breaches and rogue agent behaviors?',
    explanation: 'Documenting step-by-step procedures for handling prompt injections, agent privilege escalation, model compromise, and data leakage incidents.',
    example: 'Defined CIRT playbooks specifically addressing containment of compromised AI credentials, poisoned vector contexts, and unauthorized tool calls.',
  },
  {
    id: 'RS-2',
    category: NISTPillar.Respond,
    text: 'What capabilities exist to quickly isolate, revoke credentials, or activate circuit-breakers on compromised AI services?',
    explanation: 'Having emergency containment mechanisms to halt model execution, sever external tool access, or rollback configurations rapidly.',
    example: 'One-click SOAR automations to revoke agent API keys, disable active inference endpoints, or switch traffic to fallback safe models.',
  },
  {
    id: 'RS-3',
    category: NISTPillar.Respond,
    text: 'How structured is your communication protocol for escalating AI safety failures or privacy violations to stakeholders and regulators?',
    explanation: 'Coordinating internal notifications, legal review, and external reporting when an AI system produces harmful or non-compliant output.',
    example: 'Standardized severity matrices mapping AI incidents to mandatory notifications for executive leadership, legal counsel, and compliance officers.',
  },

  // Recover
  {
    id: 'RC-1',
    category: NISTPillar.Recover,
    text: 'How resilient are your disaster recovery and business continuity plans for critical AI infrastructure and stateful components?',
    explanation: 'Ensuring high availability, automated failover, and verifiable backups for vector databases, model weights, and system configurations.',
    example: 'Multi-region redundancy for inference clusters and versioned backups of fine-tuned model artifacts with tested RTO/RPO objectives.',
  },
  {
    id: 'RC-2',
    category: NISTPillar.Recover,
    text: 'What procedures exist to roll back to known-good model versions, vector states, or prompt configurations after a corruption or security event?',
    explanation: 'Quickly reverting corrupted embedding indexes, compromised weights, or modified system instructions to certified clean snapshots.',
    example: 'Automated CI/CD rollback triggers and immutable vector store snapshots enabling immediate recovery from data poisoning incidents.',
  },
  {
    id: 'RC-3',
    category: NISTPillar.Recover,
    text: 'How systematically does your organization conduct post-incident reviews to feed learnings back into AI defenses and training?',
    explanation: 'Analyzing root causes of AI incidents to update guardrail rules, fine-tune models, adjust policies, and train development teams.',
    example: 'Post-mortem reviews generating new adversarial test cases, updated system prompts, and enhanced synthetic detection rules.',
  },
];
