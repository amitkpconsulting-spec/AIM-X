import React, { useState, useRef } from 'react';
import { EvidenceArtifact } from '../types';
import { AISMM_CONTROLS } from '../data/controlsCatalog';
import { EvidenceService } from '../services/evidenceService';

interface EvidenceLockerProps {
  artifacts: EvidenceArtifact[];
  onUploadArtifact: (file: File, controlId?: string, notes?: string) => Promise<void>;
  onDeleteArtifact: (id: string) => void;
  preSelectedControlId?: string;
  onClearPreSelectedControl?: () => void;
}

export const EvidenceLocker: React.FC<EvidenceLockerProps> = ({
  artifacts,
  onUploadArtifact,
  onDeleteArtifact,
  preSelectedControlId,
  onClearPreSelectedControl
}) => {
  const [selectedControlId, setSelectedControlId] = useState<string>(preSelectedControlId || '');
  const [notes, setNotes] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [copiedHashId, setCopiedHashId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        await onUploadArtifact(files[i], selectedControlId || undefined, notes || undefined);
      }
      setNotes('');
      if (preSelectedControlId && onClearPreSelectedControl) {
        onClearPreSelectedControl();
      }
    } catch (e) {
      console.error('Error uploading artifact', e);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleCopyHash = (id: string, hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHashId(id);
    setTimeout(() => setCopiedHashId(null), 2000);
  };

  const filteredArtifacts = artifacts.filter(art => {
    if (searchQuery.trim() === '') return true;
    const q = searchQuery.toLowerCase();
    return (
      art.name.toLowerCase().includes(q) ||
      art.sha256.toLowerCase().includes(q) ||
      (art.controlId && art.controlId.toLowerCase().includes(q)) ||
      (art.notes && art.notes.toLowerCase().includes(q))
    );
  });

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6" id="evidence-locker-view">
      {/* Top Banner */}
      <div className="pane p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 font-mono">
        <div>
          <div className="flex items-center gap-2">
            <span className="badge-console">
              Tamper-Evident Artifact Vault
            </span>
            <span className="text-xs text-[var(--ink-muted)]">
              {artifacts.length} Stored Evidence Files
            </span>
          </div>
          <h2 className="text-lg font-bold text-[var(--ink)] font-syne mt-1">
            Evidence Locker & Cryptographic Audit Trails
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5 font-sans">
            Upload AI BOMs, threat models, AI Council charters, and guardrail configs. Each artifact receives a cryptographically immutable SHA-256 hash.
          </p>
        </div>

        <div className="text-xs text-[var(--ink-muted)] bg-[var(--surface-card)] p-2.5 rounded-[var(--radius)] border border-[var(--ink-faint)]">
          <span>Hashing Algorithm: </span>
          <strong className="text-[var(--accent)] font-mono">SHA-256 (Web Crypto Subsystem)</strong>
        </div>
      </div>

      {/* Upload Box */}
      <div className="pane p-5 space-y-4 font-mono">
        <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <span>📤</span>
          <span>Upload & Cryptographically Hash New Compliance Artifact</span>
        </h3>

        {/* Upload Form Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="text-[var(--ink-muted)] font-medium block mb-1">
              Link to AISMM Control Objective (Optional):
            </label>
            <select
              value={selectedControlId}
              onChange={e => setSelectedControlId(e.target.value)}
              className="w-full bg-[var(--bg)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-2 text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
            >
              <option value="" className="bg-[var(--surface)] text-[var(--ink)]">-- General / Multi-Control Artifact --</option>
              {AISMM_CONTROLS.map(c => (
                <option key={`opt-${c.id}`} value={c.id} className="bg-[var(--surface)] text-[var(--ink)]">
                  [{c.id}] {c.code} (L{c.level}): {c.name.substring(0, 50)}...
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[var(--ink-muted)] font-medium block mb-1">
              Assessor Notes & Compliance Context:
            </label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="e.g. Approved by AI Council on Aug 15; signed by CISO"
              className="w-full bg-[var(--bg)] border border-[var(--ink-faint)] rounded-[var(--radius)] p-2 text-[var(--ink)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        {/* Drag & Drop Zone */}
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`p-8 border-2 border-dashed rounded-[var(--radius)] flex flex-col items-center justify-center cursor-pointer transition text-center ${
            dragOver
              ? 'border-[var(--accent)] bg-[var(--accent)]/10'
              : 'border-[var(--ink-faint)] hover:border-[var(--accent)] hover:bg-[var(--surface-card)]'
          }`}
          id="evidence-drop-zone"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={e => handleFiles(e.target.files)}
            multiple
            className="hidden"
          />

          <div className="w-12 h-12 rounded-full bg-[var(--accent)]/15 border border-[var(--accent)]/30 flex items-center justify-center text-[var(--accent)] text-xl mb-2">
            🔒
          </div>

          <p className="text-sm font-semibold text-[var(--ink)]">
            {isUploading ? 'Computing SHA-256 & Registering...' : 'Drag & drop compliance files here, or click to browse'}
          </p>
          <p className="text-xs text-[var(--ink-muted)] mt-1 font-sans">
            Supports JSON, YAML, PDF, DOCX, CSV, CycloneDX AI BOMs, PNG architecture diagrams (up to 50MB)
          </p>
        </div>
      </div>

      {/* Artifacts Repository Table */}
      <div className="pane p-5 space-y-4 font-mono">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--ink-faint)]">
          <div>
            <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
              <span>📋</span>
              <span>Registered Evidence Artifacts ({filteredArtifacts.length})</span>
            </h3>
            <p className="text-xs text-[var(--ink-muted)] font-sans">
              Tamper-evident audit inventory with cryptographic fingerprints.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search file name, control ID, hash..."
              className="w-full bg-[var(--bg)] border border-[var(--ink-faint)] rounded-[var(--radius)] px-3 py-1.5 pl-8 text-[var(--ink)] placeholder-[var(--ink-muted)] text-xs focus:outline-none focus:border-[var(--accent)]"
            />
            <span className="absolute left-2.5 top-2 text-[var(--ink-muted)]">🔍</span>
          </div>
        </div>

        {filteredArtifacts.length === 0 ? (
          <div className="text-center py-10 text-[var(--ink-muted)] text-xs">
            No artifacts found matching query.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredArtifacts.map(artifact => (
              <div
                key={artifact.id}
                className="p-4 bg-[var(--surface-card)] rounded-[var(--radius)] border border-[var(--ink-faint)] flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-inner"
                id={`artifact-item-${artifact.id}`}
              >
                <div className="space-y-1 max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
                      <span>📄</span>
                      <span>{artifact.name}</span>
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg)] text-[var(--ink-muted)] font-mono border border-[var(--ink-faint)]">
                      {formatBytes(artifact.size)}
                    </span>
                    {artifact.controlId && (
                      <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/30">
                        {artifact.controlId}
                      </span>
                    )}
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <span>✓</span>
                      <span>Tamper-Evident</span>
                    </span>
                  </div>

                  {artifact.notes && (
                    <p className="text-xs text-[var(--ink-muted)] italic font-sans">
                      "{artifact.notes}"
                    </p>
                  )}

                  {/* SHA-256 Hash Display */}
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[10px] text-[var(--ink-muted)] font-mono">SHA-256:</span>
                    <code className="text-[10px] text-[var(--ink)] font-mono bg-[var(--bg)] px-2 py-0.5 rounded border border-[var(--ink-faint)] select-all truncate max-w-xs sm:max-w-md">
                      {artifact.sha256}
                    </code>
                    <button
                      onClick={() => handleCopyHash(artifact.id, artifact.sha256)}
                      className="text-[10px] text-[var(--accent)] hover:underline px-1.5 py-0.5 rounded bg-[var(--bg)] border border-[var(--ink-faint)] transition cursor-pointer"
                      title="Copy SHA-256 Hash"
                    >
                      {copiedHashId === artifact.id ? '✓ Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start md:self-center text-xs">
                  <span className="text-[10px] text-[var(--ink-muted)]">
                    {new Date(artifact.uploadedAt).toLocaleDateString()}
                  </span>

                  <button
                    onClick={() => onDeleteArtifact(artifact.id)}
                    className="px-2.5 py-1 text-rose-400 hover:text-rose-300 hover:bg-rose-500/15 rounded border border-rose-500/30 transition cursor-pointer"
                    title="Delete evidence file"
                  >
                    Delete ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
