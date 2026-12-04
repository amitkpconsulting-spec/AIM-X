import { EvidenceArtifact } from '../types';

export class EvidenceService {
  private static STORAGE_KEY = 'aismm_evidence_artifacts';

  /**
   * Compute standard SHA-256 cryptographic hash of file or array buffer
   */
  public static async computeSHA256(file: File | ArrayBuffer): Promise<string> {
    let buffer: ArrayBuffer;
    if (file instanceof File) {
      buffer = await file.arrayBuffer();
    } else {
      buffer = file;
    }

    if (window.crypto && window.crypto.subtle) {
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } else {
      let hash = 0;
      const bytes = new Uint8Array(buffer);
      for (let i = 0; i < bytes.length; i++) {
        hash = (hash << 5) - hash + bytes[i];
        hash |= 0;
      }
      return 'fallback-' + Math.abs(hash).toString(16).padStart(16, '0');
    }
  }

  /**
   * Convert file to base64 Data URL for local storage
   */
  public static fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /**
   * Load stored artifacts from localStorage
   */
  public static loadArtifacts(): EvidenceArtifact[] {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return this.getDefaultSampleArtifacts();
      return JSON.parse(raw);
    } catch (e) {
      console.warn('Failed to load evidence artifacts from storage', e);
      return this.getDefaultSampleArtifacts();
    }
  }

  /**
   * Fetch latest artifacts from SQLite backend database
   */
  public static async fetchArtifactsFromDB(): Promise<EvidenceArtifact[]> {
    try {
      const res = await fetch('/api/evidence');
      if (res.ok) {
        const list = await res.json();
        this.saveArtifactsLocal(list);
        return list;
      }
    } catch (e) {
      console.warn('Could not fetch evidence from SQLite API, using local cache', e);
    }
    return this.loadArtifacts();
  }

  public static saveArtifactsLocal(artifacts: EvidenceArtifact[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(artifacts));
    } catch (e) {
      console.error('Failed to save evidence artifacts to storage', e);
    }
  }

  public static saveArtifacts(artifacts: EvidenceArtifact[]): void {
    this.saveArtifactsLocal(artifacts);
  }

  /**
   * Register a new evidence file with SHA-256 computation and persist to SQLite DB
   */
  public static async registerFile(
    file: File,
    controlId?: string,
    notes?: string
  ): Promise<EvidenceArtifact> {
    const sha256 = await this.computeSHA256(file);
    let dataUrl: string | undefined;

    if (file.size < 4 * 1024 * 1024) {
      try {
        dataUrl = await this.fileToDataUrl(file);
      } catch (e) {
        console.warn('Could not encode file to dataURL', e);
      }
    }

    const artifact: EvidenceArtifact = {
      id: 'EV-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6),
      name: file.name,
      size: file.size,
      mimeType: file.type || 'application/octet-stream',
      sha256,
      uploadedAt: new Date().toISOString(),
      controlId,
      notes,
      dataUrl
    };

    const existing = this.loadArtifacts();
    existing.unshift(artifact);
    this.saveArtifactsLocal(existing);

    // Sync to SQLite backend
    fetch('/api/evidence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(artifact)
    }).catch(err => {
      console.warn('Failed to sync artifact to SQLite database:', err);
    });

    return artifact;
  }

  /**
   * Delete an artifact by ID
   */
  public static deleteArtifact(id: string): void {
    const list = this.loadArtifacts().filter(a => a.id !== id);
    this.saveArtifactsLocal(list);

    fetch(`/api/evidence/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }).catch(err => {
      console.warn(`Failed to delete artifact ${id} from SQLite database:`, err);
    });
  }

  public static getDefaultSampleArtifacts(): EvidenceArtifact[] {
    return [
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
  }
}
