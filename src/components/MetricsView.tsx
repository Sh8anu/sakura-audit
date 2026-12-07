'use client';

import { motion } from 'framer-motion';
import { BarChart3, Cpu, ShieldCheck, Sparkles } from 'lucide-react';
import { AnalysisResult, IssueCategory, IssueSeverity } from '@/types/analysis';

interface MetricsViewProps {
  result: AnalysisResult | null;
  onGoToEditor: () => void;
}

export function MetricsView({ result, onGoToEditor }: MetricsViewProps) {
  if (!result) {
    return (
      <section className="glass-window flex h-full min-h-[460px] flex-col items-center justify-center rounded-3xl p-8 text-center">
        <BarChart3 className="h-10 w-10 text-pink-400" />
        <h2 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
          No Metrics Yet
        </h2>
        <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">
          Run an analysis in the Editor tab to inspect severity distributions,
          category scores, and Big-O complexity metrics.
        </p>
        <button
          type="button"
          onClick={onGoToEditor}
          className="mt-4 cursor-pointer rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-pink-500/30"
        >
          Back to Editor
        </button>
      </section>
    );
  }

  const severities: IssueSeverity[] = ['critical', 'high', 'medium', 'low'];
  const categories: IssueCategory[] = [
    'security',
    'correctness',
    'performance',
    'readability',
    'syntax',
  ];

  const severityCounts = severities.map((sev) => ({
    label: sev,
    count: result.issues.filter((i) => i.severity === sev).length,
  }));

  const categoryCounts = categories.map((cat) => ({
    label: cat,
    count: result.issues.filter((i) => i.category === cat).length,
  }));

  return (
    <section className="glass-window flex h-full min-h-[460px] flex-col overflow-y-auto rounded-3xl p-5">
      <div className="mb-4 flex items-center justify-between border-b border-[var(--border-glass)] pb-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-pink-400" />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Quality &amp; Complexity Metrics
          </h2>
        </div>
        <span className="rounded-full bg-pink-500/15 px-3 py-1 text-xs font-semibold text-pink-300">
          Overall: {result.overallScore} / 100
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Sub-scores Card */}
        <div className="glass-panel rounded-2xl p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <ShieldCheck className="h-4 w-4 text-pink-400" />
            <span>Deterministic Category Scores</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                ['Security (30%)', result.subScores.security],
                ['Correctness (30%)', result.subScores.correctness],
                ['Performance (20%)', result.subScores.performance],
                ['Readability (20%)', result.subScores.readability],
              ] as const
            ).map(([title, val]) => (
              <div
                key={title}
                className="rounded-xl border border-[var(--border-glass)] bg-black/15 p-3"
              >
                <p className="text-[11px] text-[var(--text-muted)]">{title}</p>
                <p className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                  {val}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Complexity Card */}
        <div className="glass-panel rounded-2xl p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <Cpu className="h-4 w-4 text-purple-400" />
            <span>Algorithmic Complexity (Before → After)</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[var(--border-glass)] bg-black/15 p-3">
              <p className="text-[11px] text-[var(--text-muted)]">Time</p>
              <p className="mt-1 font-mono text-sm font-semibold text-pink-300">
                {result.complexity.beforeTime} → {result.complexity.afterTime}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-glass)] bg-black/15 p-3">
              <p className="text-[11px] text-[var(--text-muted)]">Space</p>
              <p className="mt-1 font-mono text-sm font-semibold text-purple-300">
                {result.complexity.beforeSpace} → {result.complexity.afterSpace}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            {result.complexity.summary}
          </p>
        </div>

        {/* Severity Distribution */}
        <div className="glass-panel rounded-2xl p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <Sparkles className="h-4 w-4 text-rose-400" />
            <span>Issues by Severity</span>
          </div>
          <div className="space-y-2.5">
            {severityCounts.map((item) => {
              const pct = result.issues.length
                ? Math.round((item.count / result.issues.length) * 100)
                : 0;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="capitalize text-[var(--text-secondary)]">
                      {item.label}
                    </span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-pink-500/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="glass-panel rounded-2xl p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <BarChart3 className="h-4 w-4 text-pink-400" />
            <span>Issues by Category</span>
          </div>
          <div className="space-y-2.5">
            {categoryCounts.map((item) => {
              const pct = result.issues.length
                ? Math.round((item.count / result.issues.length) * 100)
                : 0;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="capitalize text-[var(--text-secondary)]">
                      {item.label}
                    </span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-purple-500/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-400"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
