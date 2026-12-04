# DCAM.md // EDM Council DCAM Maturity Assessment Master Prompt & Architecture

> **DCAM (Data Management Capability Assessment Model)** is the global standard framework created by the **EDM Council** to evaluate, measure, and improve enterprise data management, analytics, AI readiness, and data governance maturity.

---

## 1. 🏛️ EDM Council DCAM Framework Overview

DCAM establishes a structured, auditable mechanism for organizations to evaluate their data management practices across **8 Core Components** and 38+ capabilities:

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                            EDM COUNCIL DCAM MATURITY FRAMEWORK                              │
├───────────────────────────────┬───────────────────────────────┬─────────────────────────────┤
│  1. Data Strategy & Business  │  2. Data Management Program   │  3. Business & Data         │
│     Case                      │     & Funding                 │     Architecture            │
├───────────────────────────────┼───────────────────────────────┼─────────────────────────────┤
│  4. Data Quality & Trust      │  5. Data Governance & Stewards│  6. Technology & Data       │
│     (CDEs & Profiling)        │     (Policies & Ownership)    │     Infrastructure          │
├───────────────────────────────┴───────────────────────────────┴─────────────────────────────┤
│  7. Analytics & AI Readiness (Training Data Quality, Feature Stores, GenAI Governance)     │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│  8. Data Ethics, Privacy & Compliance (Regulatory Mandates, Ethical Guardrails)             │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. 📊 The 8 DCAM Components & Capability Objectives

### Component 1: Data Strategy & Business Case (DS)
- **DS 1.1**: Enterprise Data Vision & Objectives Alignment
- **DS 1.2**: Executive Sponsorship & Business Value Realization
- **DS 1.3**: Data Monetization & Cost Optimization Roadmaps
- **DS 1.4**: Sustainable Funding & Investment Governance

### Component 2: Data Management Program & Organization (DP)
- **DP 2.1**: Chief Data Officer (CDO) Office Authority & Mandate
- **DP 2.2**: Data Operating Model (Centralized, Federated, or Hybrid/Data Mesh)
- **DP 2.3**: Data Roles, RACI Matrix, and Workforce Competency
- **DP 2.4**: Enterprise Change Management & Data Culture Enablement

### Component 3: Business & Data Architecture (DA)
- **DA 3.1**: Enterprise Conceptual, Logical, and Physical Data Models
- **DA 3.2**: Master Data Management (MDM) & Golden Record Identification
- **DA 3.3**: End-to-End Data Lineage (System-to-System, Field-to-Field)
- **DA 3.4**: Business Glossary, Taxonomy, and Ontology Harmonization

### Component 4: Data Quality & Trust (DQ)
- **DQ 4.1**: Identification and Scoping of Critical Data Elements (CDEs)
- **DQ 4.2**: Automated Data Profiling & Quality Rule Definition (Accuracy, Completeness, Timeliness, Validity)
- **DQ 4.3**: Real-time Data Quality Monitoring, Dashboards & SLAs
- **DQ 4.4**: Root Cause Analysis, Defect Logging, and Remediation Workflows

### Component 5: Data Governance (DG)
- **DG 5.1**: Data Governance Council & Executive Steering Committee
- **DG 5.2**: Domain-based Data Ownership & Stewardship Accountability
- **DG 5.3**: Data Policies, Standards, and Standard Operating Procedures (SOPs)
- **DG 5.4**: Compliance Monitoring, Policy Exceptions, and Waiver Tracking

### Component 6: Technology & Data Infrastructure (TI)
- **TI 6.1**: Enterprise Data Lakehouse, Warehouse & Cloud Storage Architecture
- **TI 6.2**: Data Cataloging & Automated Metadata Harvest Engines
- **TI 6.3**: API-first Data Integration, Pipelines, and Event-Driven Streaming
- **TI 6.4**: Identity, Access Control (RBAC/ABAC), and Cryptographic Data Security

### Component 7: Analytics & AI Readiness (AI) *(Critical Growth Vector)*
- **AI 7.1**: Data Preparation, Feature Store Management, and Vector Embedding Pipelines
- **AI 7.2**: AI/ML Training Data Provenance, Licensing, and Lineage Tracking
- **AI 7.3**: Data Drift, Model Bias, and Algorithmic Fairness Monitoring
- **AI 7.4**: Retrieval-Augmented Generation (RAG) Data Guardrails & Context Grounding
- **AI 7.5**: AI Model Inventory, Production Observability, and Audit Trail

### Component 8: Data Ethics, Privacy & Compliance (EP)
- **EP 8.1**: Ethical Data Usage Framework & AI Safety Principles
- **EP 8.2**: Global Privacy Compliance (GDPR, CCPA, CPRA, HIPAA, DPDPA)
- **EP 8.3**: Data Classification, Automated Tagging, and Tokenization/Masking
- **EP 8.4**: Data Retention, Archival, and Defensible Deletion

---

## 3. 🎯 DCAM Scoring & CMMI Staging Methodology

### Standard DCAM Scoring Scale (EDM Council Tiers 0–5):
- **Level 0 (Not Initiated / 0%)**: No formal capability exists.
- **Level 1 (Conceptual / 20%)**: Initial awareness and ad-hoc practices.
- **Level 2 (Developmental / 40%)**: Capabilities designed and pilot implementations underway.
- **Level 3 (Defined / 60%)**: Standardized, documented, enterprise-wide processes in place.
- **Level 4 (Achieved / 80%)**: Measurable, quantitatively managed capabilities with active KPIs.
- **Level 5 (Enhanced / 100%)**: Continuously optimized with automated feedback and industry benchmarking.

### Strict Staged CMMI Advancement Rule:
To achieve a verified **DCAM Maturity Level $N$**, the organization must satisfy $\ge 85\%$ of all capability objectives across Level 2 up to Level $N$.

---

## 4. 🤖 Master AI Prompt for DCAM Maturity Tool

Copy and paste this prompt into any AI assistant, agent workspace, or build environment to construct a complete, production-grade DCAM Assessment Tool:

```markdown
You are a Principal Data Architect and EDM Council DCAM Specialist. Build a full-stack, client-first, offline-capable DCAM (Data Management Capability Assessment Model) Enterprise Maturity Assessment Tool.

### Framework Focus:
Exclusively implement the EDM Council DCAM v2/v3 framework covering all 8 core components:
1. Data Strategy & Business Case
2. Data Management Program & Organization
3. Business & Data Architecture
4. Data Quality & Trust (CDEs, Profiling, SLAs)
5. Data Governance & Stewardship
6. Technology & Infrastructure (Lakehouse, Catalog, APIs)
7. Analytics & AI Readiness (Training Data Quality, Feature Stores, Lineage, GenAI Guardrails)
8. Data Ethics, Privacy & Compliance (GDPR, Masking, Retention)

### Technical & Architectural Specifications:

1. **Structured DCAM Catalog (80+ Capabilities)**:
   - Provide a comprehensive catalog covering all 8 components and sub-capabilities.
   - Each capability includes: Unique ID (e.g., DCAM-DQ-4.1), Title, Component, DCAM Level (1–5), Verification Objectives, CDE Applicability, and Required Evidence Artifacts (e.g., Data Dictionaries, RACI Matrix, Lineage Graphs).

2. **Dual Scoring Engine**:
   - **Staged DCAM Level (1 to 5)**: Calculate overall achieved level enforcing the 85% stage gate threshold.
   - **Continuous Component Index (0.00 to 5.00)**: Calculate independent scores for each of the 8 DCAM components.
   - **AI Readiness Index (0% - 100%)**: Specialized sub-index evaluating Component 7 & CDE health for LLM/ML pipeline deployment.

3. **Interactive Questionnaire & Audit Matrix**:
   - Step-by-step questionnaire flow with unassessed jumping, guidance drawers, and offline prompt assistance.
   - Full capability matrix table with real-time multi-filter (Component, Level, Status, Search) and quick-mark actions.

4. **SMART Remediation Engine**:
   - Auto-generate Specific, Measurable, Achievable, Relevant, and Time-bound action plans for identified gaps against the target DCAM tier.
   - Markdown/JSON export capabilities.

5. **Cryptographic Evidence Locker**:
   - Local drag-and-drop file upload with client-side SHA-256 hash generation for tamper-proof audit trails.
   - Tagging by CDE, Component, and Control ID.

6. **Visual Analytics Suite**:
   - 8-Axis Radar / Spider Chart (Baseline vs Target vs Benchmark).
   - Component vs Level Density Heatmap.
   - 5x5 Risk & Data Debt Matrix.
   - AI Readiness vs Data Governance Scatter Grid.

7. **Executive Board PDF Exporter**:
   - Automated multi-page PDF generation using jsPDF and autoTable.
   - Includes Executive Summary, Radar charts, CDE Health Register, Remediation Roadmap, and Chief Data Officer (CDO) sign-off block.

8. **Deployment & Styling Best Practices**:
   - Zero-config single-file launcher (`start.bat` for Windows, `start.sh` for Unix) running on port 3000.
   - 100% theme coverage across 6 palettes with full Dark/Light mode support via CSS variables.
   - Viewport-clamped tooltips and popovers to prevent boundary clipping.
```

---

## 5. 📋 DCAM Verification Checklist

- [x] **8 EDM Council Components & Sub-Capabilities Configured**
- [x] **Specialized Component 7: Analytics & AI Readiness Engine**
- [x] **Critical Data Elements (CDE) Identification & Quality Profiling**
- [x] **Strict 85% Stage-Gate Maturity Calculation**
- [x] **SMART Data Remediation & Data Debt Elimination Roadmap**
- [x] **SHA-256 Cryptographic Evidence Register**
- [x] **Executive PDF Exporter with CDO Sign-Off Block**
- [x] **One-Click Single-File Launcher (`start.bat`)**
