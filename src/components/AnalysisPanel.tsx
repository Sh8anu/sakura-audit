'use client';

import { motion } from 'framer-motion';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Info,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  AnalysisResult,
  CodeIssue,
  IssueSeverity,
  ReviewerPersona,
} from '@/types/analysis';
import { PERSONA_CONFIG } from '@/lib/analysis-config';

interface AnalysisPanelProps {
  result: AnalysisResult | null;
  previousScore: number | null;
  isAnalyzing: boolean;
  error: string | null;
  persona: ReviewerPersona;
  onSelectIssue: (issue: CodeIssue) => void;
  activeIssueId: string | null;
}

const SEVERITY_ORDER: Record<IssueSeverity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const SEVERITY_STYLES: Record<
  IssueSeverity,
  { badge: string; border: string; icon: typeof AlertOctagon }
> = {
  critical: {
    badge: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
    border: 'hover:border-rose-400/60',
    icon: AlertOctagon,
  },
  high: {
    badge: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
    border: 'hover:border-orange-400/60',
    icon: ShieldAlert,
  },
  medium: {
    badge: 'bg-pink-500/20 text-pink-300 border-pink-400/40',
    border: 'hover:border-pink-400/60',
    icon: AlertTriangle,
  },
  low: {
    badge: 'bg-purple-500/20 text-purple-300 border-purple-400/40',
    border: 'hover:border-purple-400/60',
    icon: Info,
  },
};

function ScoreRing({
  score,
  previousScore,
}: {
  score: number;
  previousScore: number | null;
}) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const strokeColor =
    score >= 85
      ? '#34d399'
      : score >= 65
        ? '#f472b6'
        : score >= 45
          ? '#fb923c'
          : '#fb7185';

  const delta =
    previousScore !== null ? score - previousScore : null;

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg
        className="h-28 w-28 -rotate-90"
        viewBox="0 0 104 104"
        role="img"
        aria-label={`Overall quality score ${score} out of 100`}
      >
        <circle
          cx="52"
          cy="52"
          r={radius}
          fill="none"
          stroke="rgba(255, 182, 213, 0.14)"
          strokeWidth="8"
        />
        <motion.circle
          cx="52"
          cy="52"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {score}
        </span>
        <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
          / 100
        </span>
      </div>
      {delta !== null && delta !== 0 && (
        <span
          className={`mt-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
            delta > 0
              ? 'bg-emerald-500/20 text-emerald-300'
              : 'bg-rose-500/20 text-rose-300'
          }`}
        >
          {delta > 0 ? `+${delta} pts` : `${delta} pts`}
        </span>
      )}
    </div>
  );
}

export function AnalysisPanel({
  result,
  previousScore,
  isAnalyzing,
  error,
  persona,
  onSelectIssue,
  activeIssueId,
}: AnalysisPanelProps) {
  const personaInfo = PERSONA_CONFIG[persona];

  const sortedIssues = result
    ? [...result.issues].sort(
        (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]
      )
    : [];

  return (
    <section className="glass-window flex h-full min-h-[420px] flex-col overflow-hidden rounded-3xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border-glass)] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-pink-400" />
          <h2 className="text-xs font-semibold tracking-wide text-[var(--text-primary)]">
            Audit Intelligence
          </h2>
        </div>
        <span className="glass-panel rounded-full px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
          {personaInfo.label}
        </span>
      </div>

      {/* Body */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4" aria-live="polite">
        {error && (
          <div className="mb-3 rounded-2xl border border-rose-400/40 bg-rose-500/15 p-3 text-xs text-rose-200">
            <p className="font-semibold">Analysis Error</p>
            <p className="mt-1 opacity-90">{error}</p>
          </div>
        )}

        {isAnalyzing ? (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-4 text-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-pink-400/70 bg-pink-500/10 shadow-lg shadow-pink-500/20"
            >
              <Sparkles className="h-7 w-7 text-pink-400" />
            </motion.div>
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Scanning with {personaInfo.shortLabel} Persona…
              </p>
              <p className="mt-1 max-w-xs text-xs text-[var(--text-muted)]">
                Grounding line numbers, auditing vulnerabilities, and computing
                Big-O complexity.
              </p>
            </div>
          </div>
        ) : !result ? (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-4 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500/25 to-purple-500/25 ring-1 ring-pink-400/30">
              <Zap className="h-7 w-7 text-pink-400" />
            </div>
            <div className="max-w-sm space-y-2">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Ready for Your Code Audit
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Pick one of the 3 demo presets, upload a source file, or paste
                your own code on the left, then click{' '}
                <span className="font-semibold text-pink-400">
                  ✨ Analyze Code
                </span>
                .
              </p>
            </div>
            <div className="grid w-full max-w-sm grid-cols-2 gap-2 pt-2 text-left">
              <div className="glass-panel rounded-xl p-2.5 text-[11px]">
                <p className="font-semibold text-[var(--text-primary)]">
                  Line-Grounded
                </p>
                <p className="mt-0.5 text-[var(--text-muted)]">
                  Click any issue to jump &amp; pulse-highlight in Monaco.
                </p>
              </div>
              <div className="glass-panel rounded-xl p-2.5 text-[11px]">
                <p className="font-semibold text-[var(--text-primary)]">
                  One-Click Auto-Fix
                </p>
                <p className="mt-0.5 text-[var(--text-muted)]">
                  Inspect side-by-side diffs &amp; watch your score jump.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Score Ring + 4 Sub-score Bars */}
            <div className="glass-panel grid grid-cols-1 items-center gap-4 rounded-2xl p-4 sm:grid-cols-[auto_1fr]">
              <ScoreRing
                score={result.overallScore}
                previousScore={previousScore}
              />

              <div className="space-y-2.5">
                {(
                  [
                    ['Security', result.subScores.security, 'from-rose-500 to-pink-500'],
                    ['Correctness', result.subScores.correctness, 'from-pink-500 to-fuchsia-500'],
                    ['Readability', result.subScores.readability, 'from-purple-500 to-pink-400'],
                    ['Performance', result.subScores.performance, 'from-amber-400 to-rose-400'],
                  ] as const
                ).map(([label, value, gradient]) => (
                  <div key={label} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-[var(--text-secondary)]">
                        {label}
                      </span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {value}/100
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-pink-500/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${value}%` }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Executive Summary + Big-O Before/After Badges */}
            <div className="glass-panel space-y-2.5 rounded-2xl p-3.5">
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {result.summary}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-400/30 bg-pink-500/10 px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)]">
                  <Cpu className="h-3 w-3 text-pink-400" />
                  <span>Time:</span>
                  <code className="text-rose-300">
                    {result.complexity.beforeTime}
                  </code>
                  <ArrowRight className="h-3 w-3 text-[var(--text-muted)]" />
                  <code className="text-emerald-300">
                    {result.complexity.afterTime}
                  </code>
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/10 px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)]">
                  <span>Space:</span>
                  <code className="text-rose-300">
                    {result.complexity.beforeSpace}
                  </code>
                  <ArrowRight className="h-3 w-3 text-[var(--text-muted)]" />
                  <code className="text-emerald-300">
                    {result.complexity.afterSpace}
                  </code>
                </span>
              </div>
            </div>

            {/* Interactive Issue Cards */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Detected Issues ({sortedIssues.length})
                </h3>
                {sortedIssues.length > 0 && (
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Click card to jump to line
                  </span>
                )}
              </div>

              {sortedIssues.length === 0 ? (
                <div className="glass-panel flex items-center gap-3 rounded-2xl border-emerald-400/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                  <div>
                    <p className="font-semibold">Clean Code! Zero Issues Found</p>
                    <p className="mt-0.5 opacity-85">
                      No critical, high, medium, or low-severity issues remain.
                    </p>
                  </div>
                </div>
              ) : (
                sortedIssues.map((issue) => {
                  const style = SEVERITY_STYLES[issue.severity];
                  const Icon = style.icon;
                  const isSelected = activeIssueId === issue.id;

                  return (
                    <motion.button
                      key={issue.id}
                      type="button"
                      whileHover={{ y: -1 }}
                      onClick={() => onSelectIssue(issue)}
                      className={`glass-panel w-full cursor-pointer rounded-2xl p-3.5 text-left transition ${style.border} ${
                        isSelected
                          ? 'ring-2 ring-pink-400/70'
                          : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4 shrink-0 text-pink-400" />
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            {issue.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${style.badge}`}
                          >
                            {issue.severity}
                          </span>
                          <span className="rounded-full bg-[var(--bg-glass-subtle)] px-2 py-0.5 text-[10px] font-medium capitalize text-[var(--text-secondary)]">
                            {issue.category}
                          </span>
                          <span className="rounded-full bg-pink-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-pink-300">
                            L{issue.startLine}
                            {issue.endLine !== issue.startLine
                              ? `–${issue.endLine}`
                              : ''}
                          </span>
                        </div>
                      </div>

                      {issue.lineSnippet && (
                        <pre className="mt-2 overflow-x-auto rounded-lg bg-black/25 px-2.5 py-1.5 font-mono text-[11px] text-pink-200">
                          {issue.lineSnippet}
                        </pre>
                      )}

                      <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {issue.explanation}
                      </p>

                      <p className="mt-1.5 text-[11px] text-pink-300">
                        <span className="font-semibold">Fix:</span>{' '}
                        {issue.suggestion}
                      </p>
                    </motion.button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
