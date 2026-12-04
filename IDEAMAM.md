# IDEAMAM.md // Universal Enterprise Maturity Assessment Architecture & Master Prompt

> **IDEAMAM**: **I**ntegrated **D**omain **E**nterprise **A**ssessment & **M**aturity **A**rchitecture **M**odel  
> A standard, multi-framework maturity assessment blueprint for Data, Cybersecurity, GRC, NIST SP 800-53 Rev 5, Cloud Security, and DCAM (EDM Council).

---

## 1. 🌐 Universal Framework Overview

IDEAMAM provides an engine architecture to evaluate, benchmark, score, and remediate enterprise capability across 6 foundational enterprise domains:

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                         IDEAMAM MULTI-FRAMEWORK ENGINE                           │
├───────────────────┬───────────────────┬───────────────────┬──────────────────────┤
│  1. DATA MATURITY │  2. CYBERSECURITY │   3. GRC MATURITY │  4. NIST SP 800-53   │
│   (DAMA / Quality)│    (CMMC / ISO)   │   (COSO / Risk)   │     (Rev 5 Catalog)  │
├───────────────────┴───────────────────┴───────────────────┴──────────────────────┤
│  5. CLOUD SECURITY (CSA CCM v4 / Zero Trust)                                     │
├──────────────────────────────────────────────────────────────────────────────────┤
│  6. DCAM (EDM Council Data Management Capability Assessment Model v2/v3)         │
│     [Data Strategy • Governance • Architecture • Quality • Analytics/AI Ready]   │
└──────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. 🏛️ Core Architectural Pillars

Every IDEAMAM-compliant maturity application implements 7 core pillars:

1. **Dual Scoring System**:
   - **Staged CMMI Maturity (Levels 1–5)**: Strict hierarchical gate ladder requiring $\ge 85\%$ implementation of all control objectives in predecessor levels to advance.
   - **Continuous Capability Index (0.00–5.00)**: Granular, weighted capability rating across all categories.
2. **Dynamic Multi-Framework Catalog**:
   - Modular control objectives with category codes, domain hierarchies, operational modes (Self-Hosted, PaaS, SaaS/API), and compliance cross-mappings.
3. **Interactive Questionnaire & Full Matrix Audit**:
   - Dual UX modes: Step-by-step assisted questionnaire flow with unassessed jumping, plus dense high-productivity matrix table.
4. **SMART Gap & Remediation Roadmap**:
   - Auto-generates Specific, Measurable, Achievable, Relevant, and Time-bound remediation action items for all identified control deficiencies.
5. **Cryptographic Evidence Locker**:
   - Client/local SHA-256 file hashing, metadata tracking, and multi-control evidence attachment verification for air-gapped auditor readiness.
6. **Multi-Chart Analytics Suite**:
   - 12-Axis Radar / Spider Chart, 5x5 Severity Matrix, CMMI Level Heatmap Density Matrix, and Stacked Progress Breakdown.
7. **Board-Ready Executive Audit Report Generator**:
   - Multi-page customizable PDF generator (jsPDF + autoTable) with executive summary, radar visualizations, remediation matrices, and compliance sign-off sheets.

---

## 3. 📊 Universal Catalog Mapping (The 6 Target Frameworks)

### Framework 1: Data Maturity (DAMA-DMBOK / Enterprise Data)
- **Domain 1**: Data Governance & Strategy (Ownership, Data Council, Policies)
- **Domain 2**: Data Architecture & Modeling (Master Data Management, Ontologies, Lineage)
- **Domain 3**: Data Quality & Lifecycle (Validation pipelines, SLAs, Cleansing, Archival)
- **Domain 4**: Metadata & Cataloging (Data Dictionaries, Searchability, Classification)
- **Domain 5**: Analytics & Consumption (BI enablement, Self-Service, Access SLAs)

### Framework 2: Cybersecurity Maturity (ISO/IEC 27001 / CMMC 2.0 / CIS Controls)
- **Domain 1**: Identify & Asset Management (Hardware/Software Inventory, Risk Assessment)
- **Domain 2**: Protect & Access Control (MFA, RBAC, Data Loss Prevention, Hardening)
- **Domain 3**: Detect & Continuous Monitoring (SIEM/SOAR, EDR, Threat Hunting)
- **Domain 4**: Respond & Incident Handling (Playbooks, Containment, Forensics, SLAs)
- **Domain 5**: Recover & Business Continuity (Disaster Recovery, Immutable Backups)

### Framework 3: GRC Maturity (Governance, Risk & Compliance)
- **Domain 1**: Governance & Oversight (Board Charter, Tone at the Top, ESG Alignment)
- **Domain 2**: Enterprise Risk Management (ERM, Risk Appetite, Inherent vs Residual Risk)
- **Domain 3**: Regulatory Compliance (Mapping Regulations: GDPR, HIPAA, SOC 2, DORA)
- **Domain 4**: Internal Controls & Testing (SOX Controls, Deficiencies, Segregation of Duties)
- **Domain 5**: Audit & Continuous Assurance (Auditor Evidence, Action Item Tracking)

### Framework 4: NIST SP 800-53 Rev 5 Maturity
- **Families**: AC (Access Control), AT (Awareness/Training), AU (Audit/Accountability), CM (Configuration Management), CP (Contingency Planning), IA (Identification/Authentication), IR (Incident Response), MP (Media Protection), PE (Physical/Environmental), RA (Risk Assessment), SA (System Acquisition), SC (System & Comms), SI (System & Info Integrity), SR (Supply Chain Risk).

### Framework 5: Cloud Security Maturity (CSA CCM v4 / NIST AI RMF)
- **Domain 1**: Cloud Architecture & Infrastructure (IaaS/PaaS Baseline, Microsegmentation)
- **Domain 2**: Identity, Entitlement & Secrets Management (CIEM, Vaulting, KMS)
- **Domain 3**: Application Security & DevSecOps (CI/CD Gates, SAST/DAST, SCA, SBOM)
- **Domain 4**: Data Protection & Privacy in Cloud (CSE/SSE Encryption, Cloud DLP)
- **Domain 5**: Threat Detection & Incident Response in Cloud (CSPM, CWPP, CNAPP)

### Framework 6: DCAM (Data Management Capability Assessment Model — EDM Council)
- **Component 1**: Data Strategy & Business Case (Vision, Funding, Stakeholder Alignment)
- **Component 2**: Data Management Program & Organization (CDO Office, RACI, Operating Model)
- **Component 3**: Business & Data Architecture (Taxonomy, Domain Models, Lineage)
- **Component 4**: Data Quality & Trust (Profiling, Critical Data Elements (CDEs), Remediation)
- **Component 5**: Data Governance (Stewards, Data Ownership, Policy Enforcement)
- **Component 6**: Technology & Infrastructure (Scalable Storage, Data Lakehouse, API Integration)
- **Component 7**: Analytics & AI Readiness (Training Data Quality, Vector Stores, AI Model Lineage)
- **Component 8**: Data Ethics, Privacy & Compliance (Regulatory Mandates, Ethical Guardrails)

---

## 4. 🤖 Master AI Agent Prompt (Universal Prompt)

Copy and execute the prompt below in any AI Studio, coding assistant, or development workspace to construct or adapt an IDEAMAM application:

```markdown
You are a Principal Enterprise Architect and GRC/Data Engineering Specialist. Build a full-stack, air-gapped, zero-dependency Enterprise Maturity Assessment Application ("IDEAMAM") tailored to our target framework.

### Selected Framework Configuration:
Target Framework Options: [Choose one or all: Data Maturity | Cybersecurity | GRC | NIST SP 800-53 Rev 5 | Cloud Security (CSA) | DCAM (EDM Council)]

### Core Functional Requirements:

1. **Catalog & Domain Architecture**:
   - Implement structured control catalog (60-120 controls) categorized into Foundational, Structural, and Procedural domains.
   - For each control, include: Unique ID, Title, Description, CMMI Target Level (2–5), Scope Applicability (All, Self-Hosted, PaaS, SaaS), Verification Objectives, Framework Cross-Mappings, and Suggested Evidence Artifacts.

2. **Dual Scoring Engine**:
   - **Staged CMMI Gating (Levels 1 to 5)**: Enforce strict hierarchical gating where Level N requires satisfying >= 85% of all controls in Level 2 through Level N.
   - **Continuous Capability Scoring (0.00 to 5.00)**: Calculate weighted capability rates across every domain and category.

3. **Interactive Questionnaire & Audit Matrix**:
   - Provide a dual-view interface:
     - **Questionnaire Walkthrough**: Step-by-step single-question cards with next/unassessed jumping, guidance toggle, and offline context.
     - **Full Audit Matrix**: High-density table with multi-criteria filtering (Domain, Level, Status, Search) and inline status buttons (Implemented, Partial, Not Met, N/A).

4. **SMART Remediation & Gap Roadmap**:
   - Dynamically identify all unfulfilled controls for the organization's target CMMI level.
   - Formulate SMART remediation specifications (Specific, Measurable, Achievable, Relevant, Time-Bound) for each gap.
   - Export roadmap as Markdown (.md) or JSON.

5. **Cryptographic Evidence Locker**:
   - Support file upload with client-side SHA-256 cryptographic hash computation (Web Crypto API).
   - Allow associating evidence artifacts with specific control IDs, with verification status and tags.

6. **Visual Analytics & Reporting**:
   - **12-Axis Radar / Spider Chart**: Compare baseline vs target maturity.
   - **Heatmap & Density Matrix**: Visual grid showing implementation percentage across CMMI Levels 2–5 with risk intensity coloring.
   - **Risk Priority Matrix**: 5x5 Likelihood vs Impact scatter visualization.
   - **Executive PDF Report Generator**: Generate board-ready audit reports with summary statistics, radar charts, remediation plans, and auditor signature blocks using jsPDF and autoTable.

7. **Zero-Config Local Runtime & Theme System**:
   - Single-click launcher (`start.bat` / `start.sh`) running on port 3000.
   - 6 switchable design themes (Zen, Navy/Sky, Swiss, Violeta, Velvet, Fallout) with 100% dark/light mode coverage using CSS custom variables.
   - Fixed, boundary-clamped tooltips and popovers to prevent layout clipping.
```

---

## 5. 📐 CMMI Gating Math Specification

$$
\text{Level Implementation Rate } (L_k) = \frac{\sum \text{Satisfied Controls at } L_k}{\text{Total In-Scope Controls at } L_k}
$$

$$
\text{Stage Gate Condition: } \text{Achieved Level } = N \iff \forall k \in [2, N], \; L_k \ge 0.85 \quad \text{and} \quad L_{N+1} < 0.85
$$

$$
\text{Continuous Score} = 1.0 + \sum_{k=2}^{5} \left( L_k \times 1.0 \right)
$$

---

## 6. 📝 Summary Checklist for Auditing Engines

- [x] **Universal Multi-Framework Schema** (Data, Cyber, GRC, NIST, Cloud, DCAM)
- [x] **Strict CMMI Stage Gating** ($\ge 85\%$ threshold)
- [x] **Continuous 0.00–5.00 Maturity Index**
- [x] **SMART Gap Analysis Engine**
- [x] **SHA-256 Evidence Hashing & Verification**
- [x] **Board-Ready Multi-Page PDF Exporter**
- [x] **One-Click Single File Launcher (`start.bat`)**
