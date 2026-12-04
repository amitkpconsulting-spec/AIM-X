import React, { useState } from 'react';
import { AISMM_CATEGORIES, AISMM_CONTROLS, AISMM_DOMAINS } from '../data/controlsCatalog';
import { AISMMControl, AISMMDomain, CategoryCode } from '../types';

export const CatalogExplorer: React.FC = () => {
  const [selectedDomain, setSelectedDomain] = useState<AISMMDomain | 'All'>('All');
  const [selectedCategory, setSelectedCategory] = useState<CategoryCode | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedControlDetail, setSelectedControlDetail] = useState<AISMMControl | null>(null);

  const filteredCategories = AISMM_CATEGORIES.filter(cat => {
    if (selectedDomain !== 'All' && cat.domain !== selectedDomain) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.code.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeCategoryControls = selectedCategory
    ? AISMM_CONTROLS.filter(c => c.code === selectedCategory)
    : [];

  return (
    <div className="space-y-6" id="catalog-explorer-view">
      {/* Search and Domain Selector */}
      <div className="pane p-4 flex flex-col md:flex-row items-center justify-between gap-4 font-mono">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--ink-muted)]">Filter Domain:</span>
          <button
            onClick={() => { setSelectedDomain('All'); setSelectedCategory(null); }}
            className={`px-3 py-1 text-xs font-medium rounded-[var(--radius)] transition cursor-pointer ${
              selectedDomain === 'All'
                ? 'bg-[var(--accent)] text-[var(--bg)] font-bold shadow-[0_0_8px_var(--accent)]'
                : 'bg-[var(--surface-card)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--ink-faint)]'
            }`}
          >
            All 12 Categories
          </button>
          {AISMM_DOMAINS.map(dom => (
            <button
              key={`cat-dom-${dom.id}`}
              onClick={() => { setSelectedDomain(dom.id); setSelectedCategory(null); }}
              className={`px-3 py-1 text-xs font-medium rounded-[var(--radius)] transition flex items-center gap-1.5 cursor-pointer ${
                selectedDomain === dom.id
                  ? 'bg-[var(--accent)] text-[var(--bg)] font-bold shadow-[0_0_8px_var(--accent)]'
                  : 'bg-[var(--surface-card)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--ink-faint)]'
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: dom.color }}></span>
              <span>{dom.name}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search category or framework code..."
            className="w-full bg-[var(--bg)] border border-[var(--ink-faint)] rounded-[var(--radius)] px-3 py-1.5 pl-8 text-[var(--ink)] placeholder-[var(--ink-muted)] text-xs focus:outline-none focus:border-[var(--accent)]"
          />
          <span className="absolute left-2.5 top-2 text-[var(--ink-muted)]">🔍</span>
        </div>
      </div>

      {/* 12 Categories Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCategories.map(cat => {
          const isSelected = selectedCategory === cat.code;
          const catControls = AISMM_CONTROLS.filter(c => c.code === cat.code);
          const domainAccent =
            cat.domain === 'Foundational' ? 'var(--accent)' :
            cat.domain === 'Structural' ? 'var(--accent-2)' :
            'var(--accent-3)';

          return (
            <div
              key={`cat-card-${cat.code}`}
              onClick={() => setSelectedCategory(isSelected ? null : cat.code)}
              className={`p-4 rounded-[var(--radius)] border transition cursor-pointer shadow-sm flex flex-col justify-between ${
                isSelected
                  ? 'bg-[var(--accent)]/10 border-[var(--accent)] ring-1 ring-[var(--accent)]'
                  : 'bg-[var(--surface)] border-[var(--ink-faint)] hover:border-[var(--accent)]/50 hover:bg-[var(--surface-card)]'
              }`}
              style={{ borderLeftWidth: '4px', borderLeftColor: domainAccent }}
            >
              <div>
                <div className="flex items-center justify-between font-mono">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-[var(--radius)] bg-[var(--surface-card)] text-[var(--accent)] border border-[var(--ink-faint)]">
                    {cat.code}
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--ink-muted)]">
                    {catControls.length} Controls
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[var(--ink)] font-syne mt-2">
                  {cat.name}
                </h3>
                <p className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed line-clamp-2">
                  {cat.description}
                </p>
              </div>

              {/* Levels distribution tags */}
              <div className="pt-3 mt-3 border-t border-[var(--ink-faint)] flex items-center justify-between text-[10px] font-mono text-[var(--ink-muted)]">
                <span>Domain: <strong className="text-[var(--ink)]">{cat.domain}</strong></span>
                <span className="text-[var(--accent)] font-medium">
                  {isSelected ? 'Collapse ▲' : 'Explore Controls ▼'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Category Controls Drawer / Inspector */}
      {selectedCategory && (
        <div className="pane p-5 border border-[var(--accent)]/40 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--ink-faint)] font-mono">
            <div>
              <span className="text-xs font-semibold text-[var(--accent)] uppercase tracking-wider">
                Category Deep Dive
              </span>
              <h3 className="text-lg font-bold text-[var(--ink)] font-syne mt-0.5">
                {activeCategoryControls[0]?.category} ({selectedCategory})
              </h3>
            </div>
            <button
              onClick={() => setSelectedCategory(null)}
              className="action-outline-btn text-xs"
            >
              Close Drawer ✕
            </button>
          </div>

          <div className="space-y-3 font-mono">
            {activeCategoryControls.map(ctrl => (
              <div
                key={`drawer-ctrl-${ctrl.id}`}
                onClick={() => setSelectedControlDetail(ctrl)}
                className="p-3.5 bg-[var(--surface-card)] rounded-[var(--radius)] border border-[var(--ink-faint)] hover:border-[var(--accent)] transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--ink)] bg-[var(--bg)] px-1.5 py-0.5 rounded border border-[var(--ink-faint)]">
                      {ctrl.id}
                    </span>
                    <span className="text-[11px] font-semibold text-[var(--accent)]">
                      Level {ctrl.level}
                    </span>
                    <span className="text-[10px] text-[var(--ink-muted)] bg-[var(--bg)] px-1.5 py-0.5 rounded border border-[var(--ink-faint)]">
                      {ctrl.mode}
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-[var(--ink)]">
                    {ctrl.name}
                  </h4>
                  <p className="text-[11px] text-[var(--ink-muted)] line-clamp-1 font-sans">
                    {ctrl.description}
                  </p>
                </div>

                <div className="text-right whitespace-nowrap self-start sm:self-center text-xs text-[var(--accent)] font-medium">
                  View Specs →
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Detail View for a Specific Control */}
      {selectedControlDetail && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedControlDetail(null)}
        >
          <div
            className="pane max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl space-y-4 animate-scaleUp font-mono text-xs border border-[var(--accent)]/50"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[var(--ink-faint)] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[var(--ink)] bg-[var(--surface-card)] px-2 py-0.5 rounded border border-[var(--ink-faint)]">
                    {selectedControlDetail.id}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/40">
                    CMMI Level {selectedControlDetail.level}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[var(--ink)] font-syne mt-1.5">
                  {selectedControlDetail.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedControlDetail(null)}
                className="text-[var(--ink-muted)] hover:text-[var(--ink)] text-lg p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-[var(--ink-muted)]">
              <div>
                <h4 className="font-semibold text-[var(--ink)] mb-1 uppercase text-[11px]">Objective Description:</h4>
                <p className="p-3 bg-[var(--surface-card)] rounded-[var(--radius)] border border-[var(--ink-faint)] leading-relaxed font-sans text-xs text-[var(--ink)]">
                  {selectedControlDetail.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div className="p-2.5 bg-[var(--surface-card)] rounded-[var(--radius)] border border-[var(--ink-faint)]">
                  <span className="text-[var(--ink-muted)] font-medium block">Assessment Mode:</span>
                  <span className="text-[var(--ink)] font-semibold">{selectedControlDetail.mode}</span>
                </div>
                <div className="p-2.5 bg-[var(--surface-card)] rounded-[var(--radius)] border border-[var(--ink-faint)]">
                  <span className="text-[var(--ink-muted)] font-medium block">Deployment Scope:</span>
                  <span className="text-[var(--ink)] font-semibold">{selectedControlDetail.deploymentTypes.join(', ')}</span>
                </div>
              </div>

              <div className="p-2.5 bg-[var(--surface-card)] rounded-[var(--radius)] border border-[var(--ink-faint)]">
                <span className="text-[var(--ink-muted)] font-medium block">AICM Mappings:</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {selectedControlDetail.aicmMapping.map(m => (
                    <span key={`modal-aicm-${m}`} className="px-2 py-0.5 bg-[var(--bg)] text-[var(--accent)] font-mono text-[10px] rounded border border-[var(--ink-faint)]">
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-2.5 bg-[var(--surface-card)] rounded-[var(--radius)] border border-[var(--ink-faint)]">
                <span className="text-[var(--ink-muted)] font-medium block">External Framework References:</span>
                <p className="text-[var(--ink)] mt-1 font-mono text-[11px]">
                  {selectedControlDetail.externalRefs}
                </p>
              </div>

              <div className="p-3 bg-[var(--surface-card)] rounded-[var(--radius)] border border-[var(--accent)]/30 space-y-1.5">
                <h4 className="font-semibold text-[var(--accent)] uppercase text-[11px]">SMART Remediation Guidance:</h4>
                <p><strong className="text-[var(--ink)]">Specific:</strong> {selectedControlDetail.smartGuidance.specific}</p>
                <p><strong className="text-[var(--ink)]">Measurable:</strong> {selectedControlDetail.smartGuidance.measurable}</p>
                <p><strong className="text-[var(--ink)]">Suggested Artifacts:</strong> {selectedControlDetail.smartGuidance.suggestedArtifacts.join('; ')}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--ink-faint)] flex justify-end">
              <button
                onClick={() => setSelectedControlDetail(null)}
                className="action-btn px-4 py-2"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
