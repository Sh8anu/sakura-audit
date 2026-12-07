'use client';

import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { GitCompareArrows, Sparkles } from 'lucide-react';
import { SupportedLanguage } from '@/types/analysis';

const MonacoDiffEditor = dynamic(
  () => import('@monaco-editor/react').then((mod) => mod.DiffEditor),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-xs text-[var(--text-muted)]">
        Loading Diff Editor…
      </div>
    ),
  }
);

interface DiffEditorPaneProps {
  originalCode: string;
  improvedCode: string;
  language: SupportedLanguage;
  filename: string;
  theme: 'dark' | 'light';
  isAnalyzing: boolean;
  onApplyFixAndRescan: () => void;
}

export function DiffEditorPane({
  originalCode,
  improvedCode,
  language,
  filename,
  theme,
  isAnalyzing,
  onApplyFixAndRescan,
}: DiffEditorPaneProps) {
  return (
    <section className="glass-window flex h-full min-h-[460px] flex-col overflow-hidden rounded-3xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-glass)] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <GitCompareArrows className="h-4 w-4 text-pink-400" />
            <span>Diff View — {filename}</span>
            <span className="rounded-full bg-pink-500/15 px-2 py-0.5 text-[10px] font-medium text-pink-300">
              Original vs AI-Improved
            </span>
          </div>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={isAnalyzing}
          onClick={onApplyFixAndRescan}
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-pink-500/35 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-55"
        >
          <Sparkles className={`h-3.5 w-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
          <span>
            {isAnalyzing ? 'Re-Scanning…' : '✨ Apply AI Fix & Re-Scan'}
          </span>
        </motion.button>
      </div>

      {/* Diff Editor */}
      <div className="monaco-transparent min-h-0 flex-1 overflow-hidden">
        <MonacoDiffEditor
          height="100%"
          language={language}
          original={originalCode}
          modified={improvedCode}
          theme={theme === 'dark' ? 'vs-dark' : 'light'}
          options={{
            readOnly: true,
            renderSideBySide: true,
            minimap: { enabled: false },
            fontSize: 13,
            lineHeight: 20,
            fontFamily: 'var(--font-geist-mono), monospace',
            scrollBeyondLastLine: false,
            automaticLayout: true,
          }}
        />
      </div>
    </section>
  );
}
