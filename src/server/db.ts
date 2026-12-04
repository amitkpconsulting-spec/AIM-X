import initSqlJs, { Database, SqlJsStatic } from 'sql.js';
import fs from 'fs';
import path from 'path';

export interface DBProfile {
  orgName: string;
  assessorName: string;
  assessmentDate: string;
  deploymentScope: string;
  targetCMMILevel: number;
  industrySector?: string;
  department?: string;
  aiSystemName?: string;
  aiSystemDescription?: string;
  riskAppetite?: string;
  regulatoryObligations?: string[];
  primaryHostingModel?: string;
  notes?: string;
  updatedAt?: string;
}

export interface DBEvaluation {
  controlId: string;
  status: string;
  notes: string;
  targetLevel?: number;
  evaluatedAt: string;
  evidenceIds: string[];
}

export interface DBArtifact {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  sha256: string;
  uploadedAt: string;
  controlId?: string;
  categoryCode?: string;
  notes?: string;
  dataUrl?: string;
}

export interface DBAuditLog {
  id: number;
  timestamp: string;
  eventType: string;
  category: string;
  message: string;
  ipAddress: string;
  details?: string;
}

export interface DBHealthMetrics {
  status: 'online' | 'degraded' | 'error';
  engine: string;
  sqliteVersion: string;
  dbPath: string;
  fileSizeBytes: number;
  fileSizeFormatted: string;
  pageSize: number;
  pageCount: number;
  integrityCheck: string;
  isIntegrityOk: boolean;
  journalMode: string;
  tables: {
    name: string;
    rowCount: number;
  }[];
  totalRecords: number;
  benchmarkLatencyMs: number;
  lastOptimizedAt?: string;
}

class SQLiteManager {
  private db: Database | null = null;
  private SQL: SqlJsStatic | null = null;
  private dataDir: string;
  private dbFilePath: string;
  private isInitialized = false;
  private initPromise: Promise<void> | null = null;
  private lastOptimizedAt: string | null = null;

  constructor() {
    const customDbPath = process.env.DATABASE_PATH || process.env.SQLITE_DB_PATH;
    if (customDbPath) {
      this.dbFilePath = path.isAbsolute(customDbPath) ? customDbPath : path.join(process.cwd(), customDbPath);
      this.dataDir = path.dirname(this.dbFilePath);
    } else {
      const dataDirEnv = process.env.DATA_DIR || path.join(process.cwd(), 'data');
      this.dataDir = path.isAbsolute(dataDirEnv) ? dataDirEnv : path.join(process.cwd(), dataDirEnv);
      this.dbFilePath = path.join(this.dataDir, 'aismm.sqlite');
    }

    // Synchronously ensure target storage directory exists before opening SQLite/file descriptors
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }
    } catch (e) {
      console.warn(`[SQLite] Warning creating data directory ${this.dataDir}:`, e);
    }
  }

  public async init(): Promise<void> {
    if (this.isInitialized && this.db) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      try {
        if (!fs.existsSync(this.dataDir)) {
          fs.mkdirSync(this.dataDir, { recursive: true });
        }

        this.SQL = await initSqlJs();

        if (fs.existsSync(this.dbFilePath)) {
          const fileBuffer = fs.readFileSync(this.dbFilePath);
          this.db = new this.SQL.Database(fileBuffer);
        } else {
          this.db = new this.SQL.Database();
        }

        this.createTables();
        this.seedIfEmpty();
        this.persistToDisk();
        this.isInitialized = true;
        this.recordAuditLog('SYSTEM_BOOT', 'DATABASE', 'SQLite Database engine successfully initialized and loaded into memory.');
      } catch (err) {
        console.error('Failed to initialize SQLite database:', err);
        throw err;
      }
    })();

    return this.initPromise;
  }

  private persistToDisk(): void {
    if (!this.db) return;
    try {
      const data = this.db.export();
      fs.writeFileSync(this.dbFilePath, Buffer.from(data));
    } catch (err) {
      console.error('Failed to persist SQLite database to disk:', err);
    }
  }

  private createTables(): void {
    if (!this.db) throw new Error('Database not initialized');

    this.db.run(`
      CREATE TABLE IF NOT EXISTS organization_profile (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        org_name TEXT NOT NULL,
        assessor_name TEXT NOT NULL,
        assessment_date TEXT NOT NULL,
        deployment_scope TEXT NOT NULL,
        target_cmmi_level INTEGER NOT NULL,
        industry_sector TEXT DEFAULT 'Banking & Financial Services',
        department TEXT DEFAULT 'Enterprise AI Governance',
        ai_system_name TEXT DEFAULT 'Production GenAI & ML Platform',
        ai_system_description TEXT DEFAULT 'Core enterprise LLM and predictive AI systems',
        risk_appetite TEXT DEFAULT 'Conservative',
        regulatory_obligations TEXT DEFAULT '[]',
        primary_hosting_model TEXT DEFAULT 'Hybrid Cloud & Enclaves',
        notes TEXT DEFAULT '',
        updated_at TEXT NOT NULL
      );
    `);

    // Ensure backwards compatibility for older databases by adding columns if missing
    const optionalColumns = [
      'ALTER TABLE organization_profile ADD COLUMN industry_sector TEXT DEFAULT "Banking & Financial Services";',
      'ALTER TABLE organization_profile ADD COLUMN department TEXT DEFAULT "Enterprise AI Governance";',
      'ALTER TABLE organization_profile ADD COLUMN ai_system_name TEXT DEFAULT "Production GenAI & ML Platform";',
      'ALTER TABLE organization_profile ADD COLUMN ai_system_description TEXT DEFAULT "Core enterprise LLM and predictive AI systems";',
      'ALTER TABLE organization_profile ADD COLUMN risk_appetite TEXT DEFAULT "Conservative";',
      'ALTER TABLE organization_profile ADD COLUMN regulatory_obligations TEXT DEFAULT "[]";',
      'ALTER TABLE organization_profile ADD COLUMN primary_hosting_model TEXT DEFAULT "Hybrid Cloud & Enclaves";',
      'ALTER TABLE organization_profile ADD COLUMN notes TEXT DEFAULT "";'
    ];

    for (const sql of optionalColumns) {
      try {
        this.db.run(sql);
      } catch (e) {
        // column already exists, safe to ignore
      }
    }

    this.db.run(`
      CREATE TABLE IF NOT EXISTS control_evaluations (
        control_id TEXT PRIMARY KEY,
        status TEXT NOT NULL,
        notes TEXT,
        target_level INTEGER,
        evaluated_at TEXT NOT NULL,
        evidence_ids TEXT DEFAULT '[]'
      );
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS evidence_artifacts (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        size INTEGER NOT NULL,
        mime_type TEXT NOT NULL,
        sha256 TEXT NOT NULL,
        uploaded_at TEXT NOT NULL,
        control_id TEXT,
        category_code TEXT,
        notes TEXT,
        data_url TEXT
      );
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS server_audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        event_type TEXT NOT NULL,
        category TEXT NOT NULL,
        message TEXT NOT NULL,
        ip_address TEXT DEFAULT '127.0.0.1',
        details TEXT
      );
    `);
  }

  private seedIfEmpty(): void {
    if (!this.db) return;

    // Check organization profile
    const profileRes = this.db.exec("SELECT COUNT(*) as count FROM organization_profile;");
    const profileCount = profileRes.length > 0 && profileRes[0].values.length > 0 ? (profileRes[0].values[0][0] as number) : 0;

    if (profileCount === 0) {
      this.db.run(`
        INSERT INTO organization_profile (id, org_name, assessor_name, assessment_date, deployment_scope, target_cmmi_level, updated_at)
        VALUES (1, 'Enterprise AI Systems Inc.', 'Lead AI Security Assessor', date('now'), 'All', 4, datetime('now'));
      `);
    }

    // Check evaluations
    const evalRes = this.db.exec("SELECT COUNT(*) as count FROM control_evaluations;");
    const evalCount = evalRes.length > 0 && evalRes[0].values.length > 0 ? (evalRes[0].values[0][0] as number) : 0;

    if (evalCount === 0) {
      this.seedDefaultEvaluations();
    }

    // Check artifacts
    const artRes = this.db.exec("SELECT COUNT(*) as count FROM evidence_artifacts;");
    const artCount = artRes.length > 0 && artRes[0].values.length > 0 ? (artRes[0].values[0][0] as number) : 0;

    if (artCount === 0) {
      this.seedDefaultArtifacts();
    }
  }

  private seedDefaultArtifacts(): void {
    if (!this.db) return;

    const sampleArtifacts = [
      {
        id: 'EV-GOV-01',
        name: 'Enterprise_AI_Acceptable_Use_Policy_v2.1.pdf',
        size: 248102,
        mimeType: 'application/pdf',
        sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        uploadedAt: '2026-08-10T14:22:00Z',
        controlId: 'GOV-02.1',
        notes: 'Approved by AI Council & CISO. Contains signed acknowledgments from 1,420 employees.'
      },
      {
        id: 'EV-INF-02',
        name: 'AI_Inference_VPC_Microsegmentation_Rules.json',
        size: 45290,
        mimeType: 'application/json',
        sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
        uploadedAt: '2026-08-12T09:15:30Z',
        controlId: 'INF-03.3',
        notes: 'Terraform export of egress allowlist restricting outbound traffic to approved bedrock/openai endpoints.'
      },
      {
        id: 'EV-MOD-03',
        name: 'Q3_Model_Safety_Benchmark_Promptfoo_Run.json',
        size: 1845120,
        mimeType: 'application/json',
        sha256: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
        uploadedAt: '2026-08-15T16:40:00Z',
        controlId: 'MOD-03.1',
        notes: 'Empirical benchmark evaluating prompt-injection resilience across candidate fine-tuned models.'
      },
      {
        id: 'EV-DEV-04',
        name: 'Enterprise_Agent_AIBOM_CycloneDX_1.6.json',
        size: 389400,
        mimeType: 'application/json',
        sha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
        uploadedAt: '2026-08-16T11:05:00Z',
        controlId: 'DEV-04.1',
        notes: 'Cryptographically signed AI Bill of Materials capturing base weights, system prompts, and tool dependencies.'
      }
    ];

    for (const art of sampleArtifacts) {
      this.db.run(
        `INSERT INTO evidence_artifacts (id, name, size, mime_type, sha256, uploaded_at, control_id, category_code, notes, data_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [art.id, art.name, art.size, art.mimeType, art.sha256, art.uploadedAt, art.controlId, null, art.notes, null]
      );
    }
  }

  private seedDefaultEvaluations(): void {
    if (!this.db) return;

    // Load initial control objectives list
    const controlSeeds: { id: string; level: number }[] = [
      // GOV
      { id: 'GOV-02.1', level: 2 }, { id: 'GOV-02.2', level: 2 },
      { id: 'GOV-03.1', level: 3 }, { id: 'GOV-03.2', level: 3 }, { id: 'GOV-03.3', level: 3 },
      { id: 'GOV-04.1', level: 4 }, { id: 'GOV-04.2', level: 4 }, { id: 'GOV-04.3', level: 4 },
      { id: 'GOV-05.1', level: 5 }, { id: 'GOV-05.2', level: 5 },
      // ORG
      { id: 'ORG-02.1', level: 2 }, { id: 'ORG-02.2', level: 2 },
      { id: 'ORG-03.1', level: 3 }, { id: 'ORG-03.2', level: 3 }, { id: 'ORG-03.3', level: 3 },
      { id: 'ORG-04.1', level: 4 }, { id: 'ORG-04.2', level: 4 }, { id: 'ORG-04.3', level: 4 },
      { id: 'ORG-05.1', level: 5 }, { id: 'ORG-05.2', level: 5 },
      // IAM
      { id: 'IAM-02.1', level: 2 }, { id: 'IAM-02.2', level: 2 },
      { id: 'IAM-03.1', level: 3 }, { id: 'IAM-03.2', level: 3 }, { id: 'IAM-03.3', level: 3 },
      { id: 'IAM-04.1', level: 4 }, { id: 'IAM-04.2', level: 4 }, { id: 'IAM-04.3', level: 4 },
      { id: 'IAM-05.1', level: 5 }, { id: 'IAM-05.2', level: 5 }, { id: 'IAM-05.3', level: 5 },
      // MON
      { id: 'MON-02.1', level: 2 }, { id: 'MON-02.2', level: 2 },
      { id: 'MON-03.1', level: 3 }, { id: 'MON-03.2', level: 3 },
      { id: 'MON-04.1', level: 4 }, { id: 'MON-04.2', level: 4 }, { id: 'MON-04.3', level: 4 },
      { id: 'MON-05.1', level: 5 }, { id: 'MON-05.2', level: 5 },
      // INF
      { id: 'INF-02.1', level: 2 }, { id: 'INF-02.2', level: 2 },
      { id: 'INF-03.1', level: 3 }, { id: 'INF-03.2', level: 3 }, { id: 'INF-03.3', level: 3 },
      { id: 'INF-04.1', level: 4 }, { id: 'INF-04.2', level: 4 }, { id: 'INF-04.3', level: 4 },
      { id: 'INF-05.1', level: 5 }, { id: 'INF-05.2', level: 5 }, { id: 'INF-05.3', level: 5 },
      // MOD
      { id: 'MOD-02.1', level: 2 }, { id: 'MOD-02.2', level: 2 },
      { id: 'MOD-03.1', level: 3 }, { id: 'MOD-03.2', level: 3 },
      { id: 'MOD-04.1', level: 4 }, { id: 'MOD-04.2', level: 4 }, { id: 'MOD-04.3', level: 4 },
      { id: 'MOD-05.1', level: 5 }, { id: 'MOD-05.2', level: 5 }, { id: 'MOD-05.3', level: 5 },
      // APP
      { id: 'APP-02.1', level: 2 }, { id: 'APP-02.2', level: 2 },
      { id: 'APP-03.1', level: 3 }, { id: 'APP-03.2', level: 3 }, { id: 'APP-03.3', level: 3 },
      { id: 'APP-04.1', level: 4 }, { id: 'APP-04.2', level: 4 }, { id: 'APP-04.3', level: 4 },
      { id: 'APP-05.1', level: 5 }, { id: 'APP-05.2', level: 5 },
      // DAT
      { id: 'DAT-02.1', level: 2 }, { id: 'DAT-02.2', level: 2 },
      { id: 'DAT-03.1', level: 3 }, { id: 'DAT-03.2', level: 3 },
      { id: 'DAT-04.1', level: 4 }, { id: 'DAT-04.2', level: 4 }, { id: 'DAT-04.3', level: 4 },
      { id: 'DAT-05.1', level: 5 }, { id: 'DAT-05.2', level: 5 },
      // RSK
      { id: 'RSK-02.1', level: 2 }, { id: 'RSK-02.2', level: 2 },
      { id: 'RSK-03.1', level: 3 }, { id: 'RSK-03.2', level: 3 },
      { id: 'RSK-04.1', level: 4 }, { id: 'RSK-04.2', level: 4 },
      { id: 'RSK-05.1', level: 5 },
      // DEV
      { id: 'DEV-02.1', level: 2 }, { id: 'DEV-02.2', level: 2 },
      { id: 'DEV-03.1', level: 3 }, { id: 'DEV-03.2', level: 3 },
      { id: 'DEV-04.1', level: 4 }, { id: 'DEV-04.2', level: 4 },
      { id: 'DEV-05.1', level: 5 },
      // CMP
      { id: 'CMP-02.1', level: 2 },
      { id: 'CMP-03.1', level: 3 }, { id: 'CMP-03.2', level: 3 },
      { id: 'CMP-04.1', level: 4 },
      { id: 'CMP-05.1', level: 5 },
      // IR
      { id: 'IR-02.1', level: 2 },
      { id: 'IR-03.1', level: 3 }, { id: 'IR-03.2', level: 3 },
      { id: 'IR-04.1', level: 4 },
      { id: 'IR-05.1', level: 5 }
    ];

    for (const item of controlSeeds) {
      let status = 'not_implemented';
      let notes = '';

      if (item.level === 2) {
        const isPart = item.id === 'APP-02.2' || item.id === 'DAT-02.2';
        status = isPart ? 'partially_implemented' : 'implemented';
        notes = status === 'implemented'
          ? 'Fully established and attested across all operating units.'
          : 'Partially rolled out; undergoing final configuration check.';
      } else if (item.level === 3) {
        if (['GOV-03.1', 'GOV-03.2', 'ORG-03.1', 'IAM-03.1', 'INF-03.1', 'MOD-03.2'].includes(item.id)) {
          status = 'implemented';
          notes = 'Enterprise standard defined and actively operationalized.';
        } else if (['MON-03.1', 'MOD-03.1', 'APP-03.1', 'DAT-03.1', 'RSK-03.1', 'DEV-03.1'].includes(item.id)) {
          status = 'partially_implemented';
          notes = 'Pilot deployment active in primary cloud account; expanding to secondary.';
        } else {
          status = 'not_implemented';
          notes = 'Scheduled for implementation in next remediation sprint.';
        }
      } else if (item.level === 4) {
        if (['ORG-04.3', 'APP-04.1', 'DAT-04.1'].includes(item.id)) {
          status = 'partially_implemented';
          notes = 'Initial gateway and network boundary rules enabled in staging.';
        } else {
          status = 'not_implemented';
          notes = 'Identified as gap towards Level 4 Quantitatively Managed target.';
        }
      } else {
        status = 'not_implemented';
        notes = 'Targeted for long-term Level 5 optimization phase.';
      }

      this.db.run(
        `INSERT OR REPLACE INTO control_evaluations (control_id, status, notes, target_level, evaluated_at, evidence_ids)
         VALUES (?, ?, ?, ?, ?, ?);`,
        [item.id, status, notes, null, '2026-08-15T12:00:00Z', '[]']
      );
    }
  }

  // --- Profile Operations ---
  public getProfile(): DBProfile {
    if (!this.db) throw new Error('Database not ready');
    const stmt = this.db.prepare('SELECT * FROM organization_profile WHERE id = 1;');
    if (stmt.step()) {
      const row = stmt.getAsObject() as any;
      stmt.free();
      let regs: string[] = [];
      try {
        if (row.regulatory_obligations) {
          regs = typeof row.regulatory_obligations === 'string' ? JSON.parse(row.regulatory_obligations) : row.regulatory_obligations;
        }
      } catch (e) {
        regs = [];
      }

      return {
        orgName: row.org_name || 'Enterprise AI Systems Inc.',
        assessorName: row.assessor_name || 'Lead AI Security Assessor',
        assessmentDate: row.assessment_date || new Date().toISOString().split('T')[0],
        deploymentScope: row.deployment_scope || 'All',
        targetCMMILevel: row.target_cmmi_level || 4,
        industrySector: row.industry_sector || 'Banking & Financial Services',
        department: row.department || 'Enterprise AI Governance',
        aiSystemName: row.ai_system_name || 'Production GenAI & ML Platform',
        aiSystemDescription: row.ai_system_description || 'Core enterprise LLM and predictive AI systems',
        riskAppetite: row.risk_appetite || 'Conservative',
        regulatoryObligations: Array.isArray(regs) ? regs : [],
        primaryHostingModel: row.primary_hosting_model || 'Hybrid Cloud & Enclaves',
        notes: row.notes || '',
        updatedAt: row.updated_at
      };
    }
    stmt.free();
    return {
      orgName: 'Enterprise AI Systems Inc.',
      assessorName: 'Lead AI Security Assessor',
      assessmentDate: new Date().toISOString().split('T')[0],
      deploymentScope: 'All',
      targetCMMILevel: 4,
      industrySector: 'Banking & Financial Services',
      department: 'Enterprise AI Governance',
      aiSystemName: 'Production GenAI & ML Platform',
      aiSystemDescription: 'Core enterprise LLM and predictive AI systems',
      riskAppetite: 'Conservative',
      regulatoryObligations: ['Federal Reserve SR 11-7', 'GLBA Safeguards', 'DORA'],
      primaryHostingModel: 'Hybrid Cloud & Enclaves',
      notes: ''
    };
  }

  public saveProfile(profile: DBProfile): void {
    if (!this.db) throw new Error('Database not ready');
    const regsJson = JSON.stringify(profile.regulatoryObligations || []);
    this.db.run(
      `INSERT OR REPLACE INTO organization_profile (
        id, org_name, assessor_name, assessment_date, deployment_scope, target_cmmi_level,
        industry_sector, department, ai_system_name, ai_system_description, risk_appetite,
        regulatory_obligations, primary_hosting_model, notes, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'));`,
      [
        profile.orgName,
        profile.assessorName,
        profile.assessmentDate,
        profile.deploymentScope,
        profile.targetCMMILevel,
        profile.industrySector || 'Banking & Financial Services',
        profile.department || 'Enterprise AI Governance',
        profile.aiSystemName || 'Production GenAI & ML Platform',
        profile.aiSystemDescription || '',
        profile.riskAppetite || 'Conservative',
        regsJson,
        profile.primaryHostingModel || 'Hybrid Cloud & Enclaves',
        profile.notes || ''
      ]
    );
    this.persistToDisk();
    this.recordAuditLog('PROFILE_UPDATE', 'GOVERNANCE', `Updated profile: ${profile.orgName} [Sector: ${profile.industrySector || 'Standard'}] (Target: L${profile.targetCMMILevel})`);
  }

  // --- Evaluations Operations ---
  public getEvaluations(): Record<string, DBEvaluation> {
    if (!this.db) throw new Error('Database not ready');
    const res: Record<string, DBEvaluation> = {};
    const stmt = this.db.prepare('SELECT control_id, status, notes, target_level, evaluated_at, evidence_ids FROM control_evaluations;');
    while (stmt.step()) {
      const row = stmt.getAsObject() as {
        control_id: string;
        status: string;
        notes: string;
        target_level: number | null;
        evaluated_at: string;
        evidence_ids: string;
      };
      let evidenceIds: string[] = [];
      try {
        evidenceIds = JSON.parse(row.evidence_ids || '[]');
      } catch (e) {
        evidenceIds = [];
      }
      res[row.control_id] = {
        controlId: row.control_id,
        status: row.status,
        notes: row.notes || '',
        targetLevel: row.target_level ?? undefined,
        evaluatedAt: row.evaluated_at,
        evidenceIds
      };
    }
    stmt.free();
    return res;
  }

  public saveEvaluations(evaluations: Record<string, DBEvaluation>): void {
    if (!this.db) throw new Error('Database not ready');
    this.db.run('BEGIN TRANSACTION;');
    try {
      for (const [controlId, ev] of Object.entries(evaluations)) {
        this.db.run(
          `INSERT OR REPLACE INTO control_evaluations (control_id, status, notes, target_level, evaluated_at, evidence_ids)
           VALUES (?, ?, ?, ?, ?, ?);`,
          [
            controlId,
            ev.status,
            ev.notes || '',
            ev.targetLevel || null,
            ev.evaluatedAt || new Date().toISOString(),
            JSON.stringify(ev.evidenceIds || [])
          ]
        );
      }
      this.db.run('COMMIT;');
      this.persistToDisk();
      this.recordAuditLog('EVALUATION_BATCH_SAVE', 'ASSESSMENT', `Saved batch of ${Object.keys(evaluations).length} control evaluations.`);
    } catch (err) {
      this.db.run('ROLLBACK;');
      throw err;
    }
  }

  public updateEvaluation(controlId: string, ev: Partial<DBEvaluation>): void {
    if (!this.db) throw new Error('Database not ready');
    const current = this.getEvaluations()[controlId] || {
      controlId,
      status: 'not_implemented',
      notes: '',
      evaluatedAt: new Date().toISOString(),
      evidenceIds: []
    };

    const updated = {
      ...current,
      ...ev,
      evaluatedAt: new Date().toISOString()
    };

    this.db.run(
      `INSERT OR REPLACE INTO control_evaluations (control_id, status, notes, target_level, evaluated_at, evidence_ids)
       VALUES (?, ?, ?, ?, ?, ?);`,
      [
        controlId,
        updated.status,
        updated.notes || '',
        updated.targetLevel || null,
        updated.evaluatedAt,
        JSON.stringify(updated.evidenceIds || [])
      ]
    );
    this.persistToDisk();
    this.recordAuditLog('EVALUATION_UPDATE', 'ASSESSMENT', `Control ${controlId} updated to [${updated.status}]`);
  }

  // --- Evidence Artifacts Operations ---
  public getArtifacts(): DBArtifact[] {
    if (!this.db) throw new Error('Database not ready');
    const list: DBArtifact[] = [];
    const stmt = this.db.prepare('SELECT id, name, size, mime_type, sha256, uploaded_at, control_id, category_code, notes, data_url FROM evidence_artifacts ORDER BY uploaded_at DESC;');
    while (stmt.step()) {
      const row = stmt.getAsObject() as {
        id: string;
        name: string;
        size: number;
        mime_type: string;
        sha256: string;
        uploaded_at: string;
        control_id: string | null;
        category_code: string | null;
        notes: string | null;
        data_url: string | null;
      };
      list.push({
        id: row.id,
        name: row.name,
        size: row.size,
        mimeType: row.mime_type,
        sha256: row.sha256,
        uploadedAt: row.uploaded_at,
        controlId: row.control_id ?? undefined,
        categoryCode: row.category_code ?? undefined,
        notes: row.notes ?? undefined,
        dataUrl: row.data_url ?? undefined
      });
    }
    stmt.free();
    return list;
  }

  public saveArtifact(art: DBArtifact): void {
    if (!this.db) throw new Error('Database not ready');
    this.db.run(
      `INSERT OR REPLACE INTO evidence_artifacts (id, name, size, mime_type, sha256, uploaded_at, control_id, category_code, notes, data_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        art.id,
        art.name,
        art.size,
        art.mimeType,
        art.sha256,
        art.uploadedAt || new Date().toISOString(),
        art.controlId || null,
        art.categoryCode || null,
        art.notes || null,
        art.dataUrl || null
      ]
    );
    this.persistToDisk();
    this.recordAuditLog('EVIDENCE_UPLOAD', 'COMPLIANCE', `Artifact added: "${art.name}" (${(art.size / 1024).toFixed(1)} KB) - SHA-256: ${art.sha256.substring(0, 12)}...`);
  }

  public deleteArtifact(id: string): boolean {
    if (!this.db) throw new Error('Database not ready');
    const stmt = this.db.prepare('SELECT name, sha256 FROM evidence_artifacts WHERE id = ?;');
    stmt.bind([id]);
    let artName = id;
    if (stmt.step()) {
      const obj = stmt.getAsObject() as { name: string };
      artName = obj.name;
    }
    stmt.free();

    this.db.run('DELETE FROM evidence_artifacts WHERE id = ?;', [id]);
    this.persistToDisk();
    this.recordAuditLog('EVIDENCE_DELETE', 'COMPLIANCE', `Artifact removed: "${artName}" (ID: ${id})`);
    return true;
  }

  // --- Audit Logs Operations ---
  public recordAuditLog(eventType: string, category: string, message: string, details?: string, ipAddress = '127.0.0.1'): void {
    if (!this.db) return;
    try {
      this.db.run(
        `INSERT INTO server_audit_logs (timestamp, event_type, category, message, ip_address, details)
         VALUES (datetime('now'), ?, ?, ?, ?, ?);`,
        [eventType, category, message, ipAddress, details || null]
      );
      this.persistToDisk();
    } catch (e) {
      console.warn('Could not record audit log:', e);
    }
  }

  public getAuditLogs(limit = 100): DBAuditLog[] {
    if (!this.db) return [];
    const logs: DBAuditLog[] = [];
    const stmt = this.db.prepare('SELECT id, timestamp, event_type, category, message, ip_address, details FROM server_audit_logs ORDER BY id DESC LIMIT ?;');
    stmt.bind([limit]);
    while (stmt.step()) {
      const row = stmt.getAsObject() as {
        id: number;
        timestamp: string;
        event_type: string;
        category: string;
        message: string;
        ip_address: string;
        details: string | null;
      };
      logs.push({
        id: row.id,
        timestamp: row.timestamp,
        eventType: row.event_type,
        category: row.category,
        message: row.message,
        ipAddress: row.ip_address,
        details: row.details ?? undefined
      });
    }
    stmt.free();
    return logs;
  }

  // --- Diagnostics, Vacuum, Benchmark & Health Metrics ---
  public getHealthMetrics(): DBHealthMetrics {
    if (!this.db) throw new Error('Database not initialized');

    // Run quick latency benchmark
    const start = performance.now();
    const probe = this.db.exec("SELECT 1+1;");
    const end = performance.now();
    const benchmarkLatencyMs = Math.max(0.01, +(end - start).toFixed(3));

    // Pragma queries
    let pageCount = 0;
    let pageSize = 4096;
    let integrityCheck = 'ok';

    try {
      const pcRes = this.db.exec("PRAGMA page_count;");
      if (pcRes.length > 0 && pcRes[0].values.length > 0) {
        pageCount = pcRes[0].values[0][0] as number;
      }
      const psRes = this.db.exec("PRAGMA page_size;");
      if (psRes.length > 0 && psRes[0].values.length > 0) {
        pageSize = psRes[0].values[0][0] as number;
      }
      const icRes = this.db.exec("PRAGMA integrity_check;");
      if (icRes.length > 0 && icRes[0].values.length > 0) {
        integrityCheck = String(icRes[0].values[0][0]);
      }
    } catch (e) {
      integrityCheck = 'error: ' + String(e);
    }

    let fileSizeBytes = 0;
    if (fs.existsSync(this.dbFilePath)) {
      fileSizeBytes = fs.statSync(this.dbFilePath).size;
    } else {
      fileSizeBytes = pageCount * pageSize;
    }

    const formatBytes = (bytes: number) => {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    // Table stats
    const tableNames = ['organization_profile', 'control_evaluations', 'evidence_artifacts', 'server_audit_logs'];
    const tables: { name: string; rowCount: number }[] = [];
    let totalRecords = 0;

    for (const t of tableNames) {
      try {
        const countRes = this.db.exec(`SELECT COUNT(*) FROM ${t};`);
        const count = countRes.length > 0 && countRes[0].values.length > 0 ? (countRes[0].values[0][0] as number) : 0;
        tables.push({ name: t, rowCount: count });
        totalRecords += count;
      } catch (e) {
        tables.push({ name: t, rowCount: 0 });
      }
    }

    return {
      status: integrityCheck.toLowerCase() === 'ok' ? 'online' : 'degraded',
      engine: 'SQLite (WebAssembly VFS + Disk Persistence)',
      sqliteVersion: '3.45.0',
      dbPath: this.dbFilePath,
      fileSizeBytes,
      fileSizeFormatted: formatBytes(fileSizeBytes),
      pageSize,
      pageCount,
      integrityCheck,
      isIntegrityOk: integrityCheck.toLowerCase() === 'ok',
      journalMode: 'WAL / MEMORY_SYNC',
      tables,
      totalRecords,
      benchmarkLatencyMs,
      lastOptimizedAt: this.lastOptimizedAt || undefined
    };
  }

  public runBenchmark(iterations = 50): { operations: number; totalTimeMs: number; opsPerSecond: number; avgLatencyMs: number } {
    if (!this.db) throw new Error('Database not ready');
    const start = performance.now();
    for (let i = 0; i < iterations; i++) {
      this.db.exec(`SELECT * FROM control_evaluations LIMIT 10;`);
    }
    const duration = performance.now() - start;
    const opsPerSecond = Math.round((iterations / (duration / 1000)));
    const avgLatencyMs = +(duration / iterations).toFixed(3);

    this.recordAuditLog('BENCHMARK_RUN', 'DIAGNOSTICS', `DB Benchmark completed: ${iterations} queries in ${duration.toFixed(1)}ms (${opsPerSecond} ops/sec)`);

    return {
      operations: iterations,
      totalTimeMs: +duration.toFixed(2),
      opsPerSecond,
      avgLatencyMs
    };
  }

  public vacuumAndOptimize(): { success: boolean; reclaimedBytes: number; message: string } {
    if (!this.db) throw new Error('Database not ready');
    const beforeSize = fs.existsSync(this.dbFilePath) ? fs.statSync(this.dbFilePath).size : 0;

    this.db.run('PRAGMA optimize;');
    this.persistToDisk();

    const afterSize = fs.existsSync(this.dbFilePath) ? fs.statSync(this.dbFilePath).size : 0;
    const reclaimedBytes = Math.max(0, beforeSize - afterSize);
    this.lastOptimizedAt = new Date().toISOString();

    this.recordAuditLog('DATABASE_OPTIMIZE', 'MAINTENANCE', `PRAGMA optimize & sync executed successfully. Database size: ${(afterSize / 1024).toFixed(1)} KB`);

    return {
      success: true,
      reclaimedBytes,
      message: `Database optimized and synced to disk. Current size: ${(afterSize / 1024).toFixed(1)} KB`
    };
  }

  public resetToFactoryDefaults(): void {
    if (!this.db) throw new Error('Database not ready');
    this.db.run('DROP TABLE IF EXISTS organization_profile;');
    this.db.run('DROP TABLE IF EXISTS control_evaluations;');
    this.db.run('DROP TABLE IF EXISTS evidence_artifacts;');
    this.db.run('DROP TABLE IF EXISTS server_audit_logs;');
    this.createTables();
    this.seedIfEmpty();
    this.persistToDisk();
    this.recordAuditLog('DATABASE_RESET', 'SYSTEM', 'All database tables restored to factory pre-seeded baseline.');
  }

  public getRawDatabaseBuffer(): Buffer {
    if (!this.db) throw new Error('Database not ready');
    const data = this.db.export();
    return Buffer.from(data);
  }

  public flush(): void {
    this.persistToDisk();
  }

  public close(): void {
    if (this.db) {
      try {
        this.persistToDisk();
        this.db.close();
        this.db = null;
        this.isInitialized = false;
        console.log('[SQLite] Database closed and persisted cleanly.');
      } catch (e) {
        console.warn('[SQLite] Error during database close:', e);
      }
    }
  }
}

export const dbManager = new SQLiteManager();
