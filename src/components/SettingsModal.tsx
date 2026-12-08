'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { KeyRound, ShieldCheck, Trash2, X } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  onSaveKey: (key: string) => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  apiKey,
  onSaveKey,
}: SettingsModalProps) {
  const [draft, setDraft] = useState(apiKey);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSave = () => {
    onSaveKey(draft.trim());
    onClose();
  };

  const handleClear = () => {
    setDraft('');
    onSaveKey('');
    onClose();
  };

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
            aria-labelledby="settings-modal-title"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-modal w-full max-w-md overflow-hidden rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-glass)] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-pink-400" />
                <h2
                  id="settings-modal-title"
                  className="text-sm font-semibold text-[var(--text-primary)]"
                >
                  Settings — Optional BYOK Key
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-pink-500/15 hover:text-[var(--text-primary)]"
                aria-label="Close Settings"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs">
              <div className="glass-panel flex items-start gap-2.5 rounded-2xl p-3 text-[var(--text-secondary)]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <p className="leading-relaxed">
                  Optional Bring-Your-Own-Key: stored{' '}
                  <strong className="text-[var(--text-primary)]">
                    only in your browser&apos;s localStorage
                  </strong>{' '}
                  and sent securely per request to <code>/api/analyze</code>.
                  Leave blank to use the server&apos;s{' '}
                  <code>GEMINI_API_KEY</code>.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="byok-gemini-key"
                  className="block font-medium text-[var(--text-secondary)]"
                >
                  Gemini API Key
                </label>
                <input
                  id="byok-gemini-key"
                  type="password"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="AIzaSy..."
                  className="glass-panel w-full rounded-xl px-3 py-2 font-mono text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-pink-400"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleClear}
                  className="glass-panel flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 font-medium text-rose-300 transition hover:border-rose-400/50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear Key</span>
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  className="cursor-pointer rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-4 py-2 font-semibold text-white shadow-md shadow-pink-500/30 transition hover:brightness-110"
                >
                  Save Key
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
