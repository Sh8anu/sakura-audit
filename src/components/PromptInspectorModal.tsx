'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, X } from 'lucide-react';
import {
  BASE_SYSTEM_PROMPT,
  PERSONA_CONFIG,
  SCORING_RUBRIC,
} from '@/lib/analysis-config';
import { PromptInspectorMetadata, ReviewerPersona } from '@/types/analysis';

interface PromptInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  persona: ReviewerPersona;
  metadata: PromptInspectorMetadata | null;
}

export function PromptInspectorModal({
  isOpen,
  onClose,
  persona,
  metadata,
}: PromptInspectorModalProps) {
  const activePersona = PERSONA_CONFIG[persona];
  const systemPrompt = metadata?.systemPrompt ?? BASE_SYSTEM_PROMPT;
  const personaInstructions =
    metadata?.personaInstructions ?? activePersona.instructions;
  const rubric = metadata?.scoringRubric ?? SCORING_RUBRIC;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="prompt-inspector-title"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-modal flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-glass)] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-pink-400" />
                <h2
                  id="prompt-inspector-title"
                  className="text-sm font-semibold text-[var(--text-primary)]"
                >
                  Prompt Inspector &amp; Deterministic Rubric
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-pink-500/15 hover:text-[var(--text-primary)]"
                aria-label="Close Prompt Inspector"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Content */}
            <div className="space-y-4 overflow-y-auto p-5 text-xs">
              <div className="flex flex-wrap gap-2">
                <span className="glass-panel rounded-full px-3 py-1 font-medium text-[var(--text-secondary)]">
                  Model:{' '}
                  <code className="text-pink-300">
                    {metadata?.model ?? 'gemini-3.5-flash-lite'}
                  </code>
                </span>
                <span className="glass-panel rounded-full px-3 py-1 font-medium text-[var(--text-secondary)]">
                  Persona:{' '}
                  <span className="text-pink-300">
                    {metadata?.personaLabel ?? activePersona.label}
                  </span>
                </span>
                {metadata?.analyzedAt && (
                  <span className="glass-panel rounded-full px-3 py-1 font-medium text-[var(--text-secondary)]">
                    Last Run:{' '}
                    {new Date(metadata.analyzedAt).toLocaleTimeString()}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <h3 className="font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  System Prompt (Line-Number Grounded)
                </h3>
                <pre className="glass-panel max-h-44 overflow-y-auto whitespace-pre-wrap rounded-2xl p-3 font-mono text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {systemPrompt}
                </pre>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Active Persona Instructions
                </h3>
                <div className="glass-panel rounded-2xl p-3 leading-relaxed text-[var(--text-secondary)]">
                  {personaInstructions}
                </div>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Deterministic Scoring Rubric
                </h3>
                <div className="glass-panel space-y-2 rounded-2xl p-3 text-[var(--text-secondary)]">
                  <p>{rubric.formula}</p>
                  <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
                    {Object.entries(rubric.severityPenalties).map(
                      ([sev, penalty]) => (
                        <div
                          key={sev}
                          className="rounded-xl border border-[var(--border-glass)] bg-black/20 px-2.5 py-1.5 text-center"
                        >
                          <p className="text-[10px] uppercase text-[var(--text-muted)]">
                            {sev}
                          </p>
                          <p className="font-mono font-semibold text-rose-300">
                            -{penalty}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
