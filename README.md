# AIM-X (AI Maturity Index) // CSA-AISMM 3.0 x CMMI v3.0 Assessment Engine
**Developed by Technoscope (Amit Kumar Pandey)** · [www.technoscope.co.in](https://www.technoscope.co.in) · [GitHub Repository](https://github.com/amitkpconsulting-spec)

---

## 1. 🔍 What This Tool Is

**AIM-X (AI Maturity Index)** is an air-gapped, enterprise-grade governance, risk, and compliance (GRC) assessment platform designed specifically for Artificial Intelligence and Large Language Model (LLM) systems. 

It synthesizes the **Cloud Security Alliance (CSA) AI Security Maturity Model (AISMM v3.0)** with the **CMMI v3.0 Process Areas & Staged Representation Model**, establishing a deterministic, evidence-backed evaluation framework across **12 Security Practice Categories** and **110 Granular Control Objectives** spanning CMMI Maturity Levels 1 through 5.

### Key Capabilities:
- **110 Control Verification Engine**: Interactive evaluation with smart guidance, validation rules, artifact upload locker with automated SHA-256 integrity hashing, and implementation notes.
- **Dynamic 5x5 Threat Exposure & Heatmap Matrix**: Continuous correlation between maturity deficit and failure likelihood across 12 categories, with industry-specific risk multipliers.
- **Recharts Theme-Adaptive Scatter Plot**: Multi-quadrant risk visualizer mapping Failure Likelihood against Inherent Business Impact with dynamic point scaling and interactive AI mitigation generation.
- **Multimodal Spider/Radar Chart**: Multi-axis maturity visualization supporting dynamic theme palettes, classic/minimal/neon styles, and sector benchmark overlays.
- **Data Protection & EU AI Act Risk Tiering**: Dedicated module assessing data residency, model transparency, training consent, unlearning capability, and automated classification under the EU AI Act (Unacceptable, High-Risk, Limited, Minimal).
- **Remediation Gap Prioritization & Work Item Sync**: Identifies open maturity gaps, calculates stage-gate compliance (85% CMMI threshold), and exports work items directly to Azure DevOps (ADO), Jira, and CSV.
- **Local & Frontier AI Mitigation Assistant**: Multi-provider AI mitigation blueprints with support for local offline endpoints (Ollama, LM Studio, LocalAI, vLLM, TextGen WebUI, Jan.ai) and frontier APIs (Google Gemini, OpenAI, Claude, Groq).
- **Air-Gapped Embedded Database**: Standalone SQLite with WAL mode, automated foreign key enforcement, zero-cloud dependency, and JSON import/export portability.

---

## 2. 🎯 Use Cases

| Use Case | Target Audience | Objective / Outcome |
| :--- | :--- | :--- |
| **Enterprise AI Governance Audit** | CISOs, AI Governance Committees, CROs | Benchmark internal and third-party AI/LLM applications against ISO 42001, NIST AI RMF, and CSA AISMM. |
| **AI Procurement & Vendor Due Diligence** | IT Security Auditors, Risk Managers | Validate SaaS AI vendors, model weights provenance, data poisoning safeguards, and tenant isolation before deployment. |
| **EU AI Act & Regulatory Compliance** | DPOs, Compliance Officers, Legal Counsel | Determine statutory risk tiers, satisfy Annex IV technical documentation requirements, and verify AI governance baselines. |
| **DevSecOps AI Pipeline Hardening** | AI Engineers, DevSecOps Leads, Solution Architects | Remediate prompt injection vulnerabilities (OWASP LLM01), model supply chain risks, RAG data leakage, and insecure tool execution. |
| **Continuous CMMI Appraisal & Roadmapping** | Quality Directors, Process Improvement Teams | Track organizational maturity progression from Ad-hoc (L1) to Optimizing (L5) with clear 85% stage-gate validation criteria. |

---

## 3. 📚 References & Standards Alignment

This tool implements control objectives derived from and cross-mapped to the world's leading AI safety, cybersecurity, and maturity standards:

- **Cloud Security Alliance (CSA)**: *AI Security Maturity Model (AISMM) v1.0 - v3.0*
- **CMMI Institute / ISACA**: *Capability Maturity Model Integration (CMMI) v3.0 Framework*
- **ISO/IEC 42001:2023**: *Artificial Intelligence Management System (AIMS)*
- **ISO/IEC 27001:2022**: *Information Security Management Systems*
- **NIST AI RMF 1.0 (NIST AI 100-1)**: *NIST AI Risk Management Framework (Govern, Map, Measure, Manage)*
- **OWASP Top 10 for Large Language Models & GenAI (2025)**: *LLM01 Prompt Injection through LLM10 Unbounded Consumption*
- **European Union AI Act (Regulation EU 2024/1689)**: *Conformity Assessment & High-Risk AI System Requirements*
- **MITRE ATLAS™**: *Adversarial Threat Landscape for Artificial-Intelligence Systems*

---

## 4. ⚙️ How It Works and Can Be Useful

### Core Workflow:

```
┌───────────────────────────┐     ┌───────────────────────────┐     ┌───────────────────────────┐
│   1. Organization Profile │ ──► │  2. 110 Control Assessment│ ──► │  3. Evidence Verification │
│  Target CMMI, Sector & Env│     │  Interactive 12 Categories│     │  SHA-256 Artifact Locker  │
└───────────────────────────┘     └───────────────────────────┘     └───────────────────────────┘
                                                │
                                                ▼
┌───────────────────────────┐     ┌───────────────────────────┐     ┌───────────────────────────┐
│   6. AI Mitigation Engine │ ◄── │  5. Threat Matrix & Gaps  │ ◄── │  4. Staged Maturity Engine│
│   Ollama / Gemini / Local │     │  5x5 Heatmap & Recharts   │     │  85% Gate & Radar Scoring │
└───────────────────────────┘     └───────────────────────────┘     └───────────────────────────┘
                                                │
                                                ▼
                                  ┌───────────────────────────┐
                                  │ 7. Audit Report & Export  │
                                  │ Formal PDF / ADO WorkItems│
                                  └───────────────────────────┘
```

1. **Profile Calibration**: Configure your organization type, industry sector (Banking, Healthcare, Defense, Critical Infrastructure), AI system tier, and target CMMI level (1 to 5).
2. **Deterministic Evaluation**: Complete evaluations across the **12 AISMM Categories**:
   - **GOV**: AI Security Governance & Strategy
   - **ORG**: AI Organizational Security & Literacy
   - **CMP**: Legal, Regulatory & AI Compliance
   - **DAT**: Training & Operational Data Security
   - **MOD**: Model Security, Weights & Supply Chain
   - **IAM**: AI Identity, Access & MCP Agent Auth
   - **INF**: AI Infrastructure, Compute & Enclaves
   - **APP**: AI Application Security & Guardrails
   - **SEC**: AI Security Architecture & Defense-in-Depth
   - **OPS**: AI Operations, MLOps & Observability
   - **RES**: AI Incident Response & Model Forensics
   - **RSK**: AI Threat Modeling & Continuous Risk Assessment
3. **Evidence Verification Locker**: Attach policy documents, audit logs, and test reports with automated client-side SHA-256 fingerprinting for tamper-proof validation.
4. **Automated Stage-Gate Computation**: The engine calculates category and overall maturity using CMMI v3.0 rules requiring 85% verified coverage per level.
5. **Threat Exposure & Recharts Scatter Plot**: Visualizes residual risk by correlating low maturity with elevated failure likelihood.
6. **Local / Air-Gapped AI Strategy Generation**: Generates 3-phase technical remediation blueprints using local LLMs (Ollama, LM Studio) or frontier models without transmitting sensitive telemetry.
7. **Audit-Ready Reporting**: Generates downloadable executive summaries, gap analysis matrices, and direct sync payloads for Azure DevOps and Jira backlogs.

---

## 5. 💡 Why This Is Required

1. **Traditional Cyber Frameworks Fail at GenAI**: Standard GRC frameworks (e.g., SOC 2, ISO 27001) lack controls for non-deterministic model behaviors, direct/indirect prompt injection, model inversion, training data poisoning, and autonomous AI agent tool execution.
2. **Regulatory Penalties & Stringency**: The EU AI Act imposes fines up to €35M or 7% of global turnover for non-compliance with High-Risk AI mandates.
3. **Supply Chain Risks**: Modern AI applications consume open-source model weights and third-party RAG pipelines whose security posture is frequently unverified.
4. **Air-Gapped & Sovereign Requirement**: Organizations in Defense, Government, Banking, and Healthcare cannot upload their security assessments, architecture diagrams, and control gaps to cloud-hosted SaaS tools.

---

## 6. ⏱️ When To Be Used

- **Pre-Deployment Gate**: Prior to promoting any GenAI/LLM application from sandbox/proof-of-concept into production.
- **Quarterly Governance Reviews**: For periodic CMMI progression audits and continuous monitoring of enterprise AI safety.
- **Model Re-training or Architecture Changes**: Whenever model weights are updated, fine-tuned, or new external tool integrations (MCP/APIs) are connected.
- **Formal Compliance Audits**: Preparing documentation for external ISO 42001, EU AI Act, or customer security appraisals.
- **Post-Incident Remediation**: Following model hallucination incidents, prompt exploits, or unauthorized data disclosures to recalibrate organizational controls.

---

## 7. 💻 Installation & Prerequisites

### System Requirements:
- **Operating System:** Windows 10/11, Windows Server, macOS (Apple Silicon / Intel), or Linux (Ubuntu 20.04+, RHEL 8+, Debian 11+)
- **Node.js:** Node.js v18.x, v20.x, or v22.x LTS ([Download Node.js](https://nodejs.org/))
- **Package Manager:** npm (v9+) or Bun (v1.1+)
- **Memory:** Minimum 4 GB RAM (8 GB recommended if running local Ollama LLMs)
- **Disk Space:** 500 MB for application bundle and database

### Standard Manual Installation:

```bash
# 1. Clone the repository
git clone https://github.com/amitkpconsulting-spec/ai-security-maturity-assessment.git
cd ai-security-maturity-assessment

# 2. Install all dependencies
npm install

# 3. Build the application bundle
npm run build

# 4. Start the server (binds to http://localhost:3000)
npm start
```

---

## 8. ⚡ One-Click Launch Using Windows (`start.bat`)

For non-technical stakeholders, auditors, and Windows environments, the tool includes a zero-configuration, all-in-one launcher script.

### Single-Click Execution:
Double-click `start.bat` or run in Command Prompt:
```cmd
start.bat
```

**What `start.bat` handles automatically:**
1. **Prerequisite & Path Verification**: Auto-detects Node.js in system and user paths.
2. **Directory & Config Fulfillment**: Initializes `data/`, `logs/`, `uploads/`, and creates `.env` if missing.
3. **Automatic Dependency Installation**: Checks if `node_modules` is present; if missing, automatically runs `npm install`.
4. **Vite Engine Execution & Browser Launch**: Executes `npx vite --port 3000 --open`, launches `http://localhost:3000` in your default browser, and keeps the terminal active.

---

## 🐧 Linux / macOS Quick Launch (`start.sh`)

For Linux and macOS workstations:

```bash
# Grant execution permissions
chmod +x start.sh

# Start application (auto-installs dependencies and opens browser)
./start.sh
```

---

## 🐳 Docker Containerized Execution

Run as an isolated container:

```bash
# Build and run with Docker Compose
docker compose up -d --build

# View container logs
docker compose logs -f
```
Access the application at `http://localhost:3000`.

---

## ⚖️ License & Proprietary Notice

This software is licensed under the **Technoscope (Amit Kumar Pandey) Proprietary Source-Available License**.

- **Copyright:** (c) 2026 Technoscope (Amit Kumar Pandey). All Rights Reserved.
- **Website:** [www.technoscope.co.in](https://www.technoscope.co.in)
- **Inquiries & Advisory:** `amitkp.consulting@gmail.com`
- Refer to [`LICENSE.md`](./LICENSE.md) for full terms and conditions.
