'use client';

import dynamic from 'next/dynamic';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ChangeEvent,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileCode2, Sparkles, Upload } from 'lucide-react';
import type { OnMount } from '@monaco-editor/react';
import { DEMO_PRESETS } from '@/lib/demo-presets';
import { CodeIssue, DemoPreset, SupportedLanguage } from '@/types/analysis';

type MonacoEditorInstance = Parameters<OnMount>[0];
type MonacoNamespace = Parameters<OnMount>[1];

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-xs text-[var(--text-muted)]">
      Loading Monaco Editor…
    </div>
  ),
});

export interface CodeEditorHandle {
  focusLineRange: (startLine: number, endLine: number) => void;
}

interface CodeEditorPaneProps {
  code: string;
  onChange: (value: string) => void;
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  filename: string;
  onFilenameChange: (name: string) => void;
  onSelectPreset: (preset: DemoPreset) => void;
  activePresetId: string | null;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  issues: CodeIssue[];
  theme: 'dark' | 'light';
}

const EXTENSION_TO_LANG: Record<string, SupportedLanguage> = {
  py: 'python',
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  java: 'java',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  html: 'html',
  htm: 'html',
  css: 'css',
};

const LANGUAGE_OPTIONS: { value: SupportedLanguage; label: string }[] = [
  { value: 'python', label: 'Python' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
];

export const CodeEditorPane = forwardRef<CodeEditorHandle, CodeEditorPaneProps>(
  function CodeEditorPane(
    {
      code,
      onChange,
      language,
      onLanguageChange,
      filename,
      onFilenameChange,
      onSelectPreset,
      activePresetId,
      onAnalyze,
      isAnalyzing,
      issues,
      theme,
    },
    ref
  ) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const editorRef = useRef<MonacoEditorInstance | null>(null);
    const monacoRef = useRef<MonacoNamespace | null>(null);
    const issueDecorationsRef = useRef<string[]>([]);
    const pulseDecorationsRef = useRef<string[]>([]);

    useImperativeHandle(ref, () => ({
      focusLineRange(startLine: number, endLine: number) {
        const editor = editorRef.current;
        const monaco = monacoRef.current;
        if (!editor || !monaco) return;

        editor.revealLineInCenter(startLine, 0);
        editor.setPosition({ lineNumber: startLine, column: 1 });
        editor.focus();

        pulseDecorationsRef.current = editor.deltaDecorations(
          pulseDecorationsRef.current,
          [
            {
              range: new monaco.Range(startLine, 1, endLine, 1),
              options: {
                isWholeLine: true,
                className: 'monaco-pulse-highlight',
              },
            },
          ]
        );

        window.setTimeout(() => {
          if (editorRef.current) {
            pulseDecorationsRef.current = editorRef.current.deltaDecorations(
              pulseDecorationsRef.current,
              []
            );
          }
        }, 1600);
      },
    }));

    useEffect(() => {
      const editor = editorRef.current;
      const monaco = monacoRef.current;
      if (!editor || !monaco) return;

      const model = editor.getModel();
      if (!model) return;
      const maxLine = model.getLineCount();

      const nextDecorations = issues.map(
        (issue) => {
          const start = Math.max(1, Math.min(maxLine, issue.startLine));
          const end = Math.max(start, Math.min(maxLine, issue.endLine));
          const endCol = model.getLineMaxColumn(end);

          return {
            range: new monaco.Range(start, 1, end, endCol),
            options: {
              isWholeLine: true,
              className: `monaco-issue-${issue.severity}`,
              glyphMarginClassName: `monaco-gutter-${issue.severity}`,
              hoverMessage: {
                value: `**[${issue.severity.toUpperCase()}] ${issue.title}**\n\n${issue.explanation}`,
              },
            },
          };
        }
      );

      issueDecorationsRef.current = editor.deltaDecorations(
        issueDecorationsRef.current,
        nextDecorations
      );
    }, [issues, code]);

    const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
      const detected = EXTENSION_TO_LANG[ext];
      if (detected) {
        onLanguageChange(detected);
      }
      onFilenameChange(file.name);

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onChange(reader.result);
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    };

    const lineCount = code.split(/\r?\n/).length;

    return (
      <section className="glass-window flex h-full min-h-[420px] flex-col overflow-hidden rounded-3xl">
        {/* macOS Title Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-glass)] px-4 py-2.5">
          <div className="flex items-center gap-3">
            {/* Traffic-light dots */}
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-3 w-3 rounded-full bg-[#ff5f57] shadow-sm shadow-rose-500/40" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e] shadow-sm shadow-amber-500/40" />
              <span className="h-3 w-3 rounded-full bg-[#28c840] shadow-sm shadow-emerald-500/40" />
            </div>

            <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
              <FileCode2 className="h-3.5 w-3.5 text-pink-400" />
              <span className="max-w-[140px] truncate">{filename}</span>
              <span className="text-[11px] text-[var(--text-muted)]">
                ({lineCount}L)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Select Language"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as SupportedLanguage)}
              className="glass-panel cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-[var(--text-primary)] outline-none focus:border-pink-400"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option
                  key={opt.value}
                  value={opt.value}
                  className="bg-[#1d0b18] text-pink-50"
                >
                  {opt.label}
                </option>
              ))}
            </select>

            <input
              ref={fileInputRef}
              type="file"
              accept=".py,.js,.ts,.tsx,.java,.cpp,.cc,.html,.css"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="glass-panel flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-pink-400/60 hover:text-[var(--text-primary)]"
              title="Upload source file (.py, .js, .ts, .java, .cpp, .html, .css)"
            >
              <Upload className="h-3.5 w-3.5 text-pink-400" />
              <span>Upload</span>
            </button>
          </div>
        </div>

        {/* Demo Preset Chips */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-glass)] bg-[var(--bg-glass-subtle)] px-4 py-2">
          <span className="mr-1 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Demos:
          </span>
          {DEMO_PRESETS.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  isActive
                    ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-sm shadow-pink-500/35'
                    : 'glass-panel text-[var(--text-secondary)] hover:border-pink-400/50 hover:text-[var(--text-primary)]'
                }`}
              >
                {preset.title}
              </button>
            );
          })}
        </div>

        {/* Transparent Monaco Editor + Pink Laser Scan Overlay */}
        <div className="monaco-transparent relative min-h-0 flex-1 overflow-hidden">
          <MonacoEditor
            height="100%"
            language={language}
            value={code}
            theme={theme === 'dark' ? 'vs-dark' : 'light'}
            onChange={(val) => onChange(val ?? '')}
            onMount={(editor, monaco) => {
              editorRef.current = editor;
              monacoRef.current = monaco;
            }}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              lineHeight: 20,
              fontFamily: 'var(--font-geist-mono), monospace',
              glyphMargin: true,
              scrollBeyondLastLine: false,
              smoothScrolling: true,
              padding: { top: 12, bottom: 12 },
              automaticLayout: true,
              renderLineHighlight: 'gutter',
            }}
          />

          <AnimatePresence>
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden bg-pink-500/5 backdrop-blur-[1px]"
              >
                <div className="animate-laser-scan absolute right-0 left-0 h-12 bg-gradient-to-b from-transparent via-pink-500/35 to-transparent">
                  <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-pink-400 to-transparent shadow-[0_0_18px_4px_rgba(255,102,178,0.8)]" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Action Bar */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--border-glass)] px-4 py-2.5">
          <span className="text-[11px] text-[var(--text-muted)]">
            {issues.length > 0
              ? `${issues.length} grounded issue${issues.length === 1 ? '' : 's'} highlighted`
              : 'Ready for Gemini static & security audit'}
          </span>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={isAnalyzing || !code.trim()}
            onClick={onAnalyze}
            className="flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-pink-500/35 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-55"
          >
            <Sparkles className={`h-3.5 w-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span>{isAnalyzing ? 'Scanning Code…' : '✨ Analyze Code'}</span>
          </motion.button>
        </div>
      </section>
    );
  }
);
