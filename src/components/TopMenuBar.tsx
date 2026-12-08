'use client';

import { motion } from 'framer-motion';
import { Eye, Moon, Settings, Sparkles, Sun } from 'lucide-react';
import { PERSONA_CONFIG } from '@/lib/analysis-config';
import { ReviewerPersona } from '@/types/analysis';

interface TopMenuBarProps {
  persona: ReviewerPersona;
  onPersonaChange: (persona: ReviewerPersona) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenInspector: () => void;
  onOpenSettings: () => void;
  hasByokKey: boolean;
}

const PERSONAS: ReviewerPersona[] = ['beginner', 'security', 'senior'];

export function TopMenuBar({
  persona,
  onPersonaChange,
  theme,
  onToggleTheme,
  onOpenInspector,
  onOpenSettings,
  hasByokKey,
}: TopMenuBarProps) {
  return (
    <header className="glass-window sticky top-2 z-30 mx-3 mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-2 sm:mx-5">
      {/* Left: Brand */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-pink-500 via-rose-400 to-purple-500 text-white shadow-md shadow-pink-500/30">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            SakuraAudit
          </span>
          <span className="hidden text-[11px] font-medium text-[var(--text-muted)] md:inline">
            Gemini Code Studio
          </span>
        </div>
      </div>

      {/* Center: Reviewer Persona Segmented Switcher */}
      <div
        role="radiogroup"
        aria-label="Reviewer Persona"
        className="glass-panel relative flex items-center rounded-xl p-1"
      >
        {PERSONAS.map((key) => {
          const active = persona === key;
          const info = PERSONA_CONFIG[key];
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onPersonaChange(key)}
              className={`relative z-10 cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors sm:px-3 ${
                active
                  ? 'text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="persona-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 -z-10 rounded-lg bg-gradient-to-r from-pink-500 to-rose-500 shadow-sm shadow-pink-500/40"
                />
              )}
              <span>{info.label}</span>
            </button>
          );
        })}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onOpenInspector}
          className="glass-panel flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-pink-400/50 hover:text-[var(--text-primary)]"
          title="Open Prompt Inspector"
        >
          <Eye className="h-3.5 w-3.5 text-pink-400" />
          <span className="hidden sm:inline">Prompt Inspector</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="glass-panel flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-pink-400/50 hover:text-[var(--text-primary)]"
          title={
            theme === 'dark'
              ? 'Switch to Sakura Frost (Light)'
              : 'Switch to Midnight Rose (Dark)'
          }
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-3.5 w-3.5 text-amber-300" />
              <span className="hidden lg:inline">Sakura Frost</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 text-pink-500" />
              <span className="hidden lg:inline">Midnight Rose</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="glass-panel relative flex cursor-pointer items-center justify-center rounded-xl p-1.5 text-[var(--text-secondary)] transition hover:border-pink-400/50 hover:text-[var(--text-primary)]"
          title="Settings (BYOK Gemini Key)"
          aria-label="Settings"
        >
          <Settings className="h-4 w-4" />
          {hasByokKey && (
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[var(--bg-base)]" />
          )}
        </button>
      </div>
    </header>
  );
}
