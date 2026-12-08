'use client';

import { motion } from 'framer-motion';
import { BarChart3, Code2, Download, GitCompareArrows } from 'lucide-react';

export type DockTab = 'editor' | 'diff' | 'metrics';

interface FloatingDockProps {
  activeTab: DockTab;
  onTabChange: (tab: DockTab) => void;
  onExport: () => void;
  hasResult: boolean;
}

export function FloatingDock({
  activeTab,
  onTabChange,
  onExport,
  hasResult,
}: FloatingDockProps) {
  const items = [
    {
      id: 'editor' as const,
      label: 'Editor',
      icon: Code2,
      active: activeTab === 'editor',
      disabled: false,
      onClick: () => onTabChange('editor'),
    },
    {
      id: 'diff' as const,
      label: 'Diff View',
      icon: GitCompareArrows,
      active: activeTab === 'diff',
      disabled: !hasResult,
      onClick: () => hasResult && onTabChange('diff'),
    },
    {
      id: 'metrics' as const,
      label: 'Metrics',
      icon: BarChart3,
      active: activeTab === 'metrics',
      disabled: !hasResult,
      onClick: () => hasResult && onTabChange('metrics'),
    },
    {
      id: 'export' as const,
      label: 'Export',
      icon: Download,
      active: false,
      disabled: !hasResult,
      onClick: () => hasResult && onExport(),
    },
  ];

  return (
    <nav
      aria-label="Workspace Dock"
      className="pointer-events-none fixed right-0 bottom-3 left-0 z-30 flex justify-center px-4"
    >
      <div className="glass-window pointer-events-auto flex items-end gap-2.5 rounded-2xl px-3.5 py-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.id}
              type="button"
              disabled={item.disabled}
              aria-current={item.active ? 'page' : undefined}
              onClick={item.onClick}
              whileHover={item.disabled ? undefined : { scale: 1.24, y: -6 }}
              whileTap={item.disabled ? undefined : { scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              className={`group relative flex cursor-pointer flex-col items-center gap-1 rounded-xl px-2.5 py-1.5 transition ${
                item.disabled
                  ? 'cursor-not-allowed opacity-40'
                  : item.active
                    ? 'bg-gradient-to-br from-pink-500/30 to-purple-500/30 text-[var(--text-primary)] ring-1 ring-pink-400/50'
                    : 'text-[var(--text-secondary)] hover:bg-pink-500/10 hover:text-[var(--text-primary)]'
              }`}
              title={
                item.disabled
                  ? `${item.label} (Run an analysis first)`
                  : item.label
              }
            >
              <Icon className="h-4 w-4 text-pink-400" />
              <span className="text-[10px] font-medium leading-none">
                {item.label}
              </span>
              {item.active && (
                <span className="h-1 w-1 rounded-full bg-pink-400 shadow-[0_0_6px_#f472b6]" />
              )}
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
