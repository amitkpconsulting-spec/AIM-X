import React, { useState } from 'react';
import { AISMMControl, AIAssistAction, AIProviderType, SmartGuidance } from '../types';
import { AIService } from '../services/aiService';
import { LOCAL_AI_PLATFORMS } from '../data/aiEndpoints';

interface NotesAssistBarProps {
  control: {
    id: string;
    name: string;
    category: string;
    level: number;
    description: string;
    smartGuidance?: SmartGuidance;
    externalRefs?: string;
  };
  industrySector?: string;
  currentValue: string;
  onApplyText: (newText: string) => void;
  aiAssistEnabled?: boolean;
  activeProvider?: AIProviderType;
  onOpenSettings?: () => void;
}

export const NotesAssistBar: React.FC<NotesAssistBarProps> = ({
  control,
  industrySector,
  currentValue,
  onApplyText,
  aiAssistEnabled = true,
  activeProvider = 'ollama',
  onOpenSettings
}) => {
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [activeAction, setActiveAction] = useState<AIAssistAction | null>(null);
  const [lastOriginalDraft, setLastOriginalDraft] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<{ text: string; isError?: boolean } | null>(null);

  const currentProvider: AIProviderType = (activeProvider as AIProviderType) || 'ollama';
  const platformMeta = LOCAL_AI_PLATFORMS[currentProvider] || LOCAL_AI_PLATFORMS.ollama;

  const handleAction = async (action: AIAssistAction) => {
    if (isProcessing) return;

    // Save previous draft for 1-click Undo
    setLastOriginalDraft(currentValue);
    setIsProcessing(true);
    setActiveAction(action);
    setStatusFeedback(null);

    try {
      const response = await AIService.executeAssist({
        action,
        controlId: control.id,
        controlName: control.name,
        controlCategory: control.category,
        controlLevel: control.level,
        controlDescription: control.description,
        smartGuidance: control.smartGuidance,
        externalRefs: control.externalRefs,
        industrySector,
        currentDraft: currentValue,
        provider: currentProvider
      });

      if (response.success && response.resultText) {
        onApplyText(response.resultText);
        
        let sourceBadge = '';
        if (response.source === 'local_runner') sourceBadge = `Local ${platformMeta.name}`;
        else if (response.source === 'gemini_api') sourceBadge = 'Gemini 3.7 Flash';
        else sourceBadge = 'Offline Engine';

        setStatusFeedback({
          text: `Applied ${action.toUpperCase()} (${sourceBadge} • ${response.latencyMs}ms)`
        });
        setTimeout(() => setStatusFeedback(null), 4000);
      } else {
        setStatusFeedback({ text: response.error || 'Generation failed', isError: true });
      }
    } catch (err: any) {
      console.error('Note assist error:', err);
      setStatusFeedback({ text: err.message || 'Assist failed', isError: true });
    } finally {
      setIsProcessing(false);
      setActiveAction(null);
    }
  };

  const handleUndo = () => {
    if (lastOriginalDraft !== null) {
      onApplyText(lastOriginalDraft);
      setLastOriginalDraft(null);
      setStatusFeedback({ text: 'Reverted to previous draft' });
      setTimeout(() => setStatusFeedback(null), 3000);
    }
  };

  const wordCount = currentValue.trim() ? currentValue.trim().split(/\s+/).length : 0;
  const charCount = currentValue.length;

  return (
    <div className="mt-1.5 pt-1.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        {/* ⤷ Sample (Offline Always Available) */}
        <button
          type="button"
          onClick={() => handleAction('sample')}
          disabled={isProcessing}
          title="Auto-fill context draft from control catalog, objective description, and evidence hints (Offline)"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition border border-slate-700 hover:border-slate-600 active:scale-95 disabled:opacity-50"
        >
          <span className="font-mono text-indigo-400 font-bold">⤷</span>
          <span>Sample</span>
        </button>

        {/* AI-Assisted Actions (Refine, Rephrase, Expand) */}
        {aiAssistEnabled && (
          <>
            <button
              type="button"
              onClick={() => handleAction('refine')}
              disabled={isProcessing}
              title="Sharpen and format draft into audit-ready compliance prose"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-950/70 hover:bg-indigo-900 text-indigo-200 font-medium transition border border-indigo-800/60 hover:border-indigo-600 active:scale-95 disabled:opacity-50"
            >
              <span>{isProcessing && activeAction === 'refine' ? '⏳' : '✨'}</span>
              <span>Refine</span>
            </button>

            <button
              type="button"
              onClick={() => handleAction('rephrase')}
              disabled={isProcessing}
              title="Rephrase draft preserving technical meaning with CMMI/AISMM terminology"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition border border-slate-700 hover:border-slate-600 active:scale-95 disabled:opacity-50"
            >
              <span>{isProcessing && activeAction === 'rephrase' ? '⏳' : '✎'}</span>
              <span>Rephrase</span>
            </button>

            <button
              type="button"
              onClick={() => handleAction('expand')}
              disabled={isProcessing}
              title="Expand note with comprehensive technical detail, verification methods, and metrics"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition border border-slate-700 hover:border-slate-600 active:scale-95 disabled:opacity-50"
            >
              <span>{isProcessing && activeAction === 'expand' ? '⏳' : '⇪'}</span>
              <span>Expand</span>
            </button>
          </>
        )}

        {/* 1-click Undo Button if available */}
        {lastOriginalDraft !== null && (
          <button
            type="button"
            onClick={handleUndo}
            title="Restore previous text draft before AI assist"
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-950/60 hover:bg-amber-900 text-amber-300 text-[11px] font-medium transition border border-amber-800/50"
          >
            <span>↩ Undo</span>
          </button>
        )}
      </div>

      {/* Status or Provider indicator & Metrics */}
      <div className="flex items-center gap-2.5 text-[11px] text-slate-400">
        {statusFeedback ? (
          <span className={`font-medium animate-fadeIn ${statusFeedback.isError ? 'text-rose-400' : 'text-emerald-400'}`}>
            {statusFeedback.text}
          </span>
        ) : (
          <>
            {aiAssistEnabled && (
              <div 
                onClick={onOpenSettings}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-indigo-300 hover:border-indigo-700 transition cursor-pointer"
                title={`Active AI Provider: ${platformMeta.name}. Click to configure in Health Console.`}
              >
                <span>{platformMeta.icon}</span>
                <span className="font-mono text-[10px]">{platformMeta.name}</span>
              </div>
            )}
            <span className="font-mono text-[10px] text-slate-500">
              {charCount}c • {wordCount}w
            </span>
          </>
        )}
      </div>
    </div>
  );
};
