'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AmbientBackground } from '@/components/AmbientBackground';
import { AnalysisPanel } from '@/components/AnalysisPanel';
import {
  CodeEditorHandle,
  CodeEditorPane,
} from '@/components/CodeEditorPane';
import { DiffEditorPane } from '@/components/DiffEditorPane';
import { DockTab, FloatingDock } from '@/components/FloatingDock';
import { MetricsView } from '@/components/MetricsView';
import { PromptInspectorModal } from '@/components/PromptInspectorModal';
import { SettingsModal } from '@/components/SettingsModal';
import { TopMenuBar } from '@/components/TopMenuBar';
import { DEMO_PRESETS } from '@/lib/demo-presets';
import { downloadMarkdownReport } from '@/lib/export-markdown';
import {
  AnalysisResult,
  CodeIssue,
  DemoPreset,
  ReviewerPersona,
  SupportedLanguage,
} from '@/types/analysis';

const BYOK_STORAGE_KEY = 'sakura_byok_gemini_key';
const BYOK_EVENT = 'sakura-byok-change';

function subscribeByok(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(BYOK_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(BYOK_EVENT, callback);
  };
}

function getByokSnapshot() {
  try {
    return window.localStorage.getItem(BYOK_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

function getByokServerSnapshot() {
  return '';
}

export default function HomePage() {
  const initialPreset = DEMO_PRESETS[0];

  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [persona, setPersona] = useState<ReviewerPersona>(
    initialPreset.recommendedPersona
  );
  const [code, setCode] = useState<string>(initialPreset.code);
  const [language, setLanguage] = useState<SupportedLanguage>(
    initialPreset.language
  );
  const [filename, setFilename] = useState<string>(initialPreset.filename);
  const [activePresetId, setActivePresetId] = useState<string | null>(
    initialPreset.id
  );

  const [activeTab, setActiveTab] = useState<DockTab>('editor');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [previousScore, setPreviousScore] = useState<number | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeIssueId, setActiveIssueId] = useState<string | null>(null);

  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const byokKey = useSyncExternalStore(
    subscribeByok,
    getByokSnapshot,
    getByokServerSnapshot
  );

  const editorHandleRef = useRef<CodeEditorHandle>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleSaveByokKey = (nextKey: string) => {
    try {
      if (nextKey) {
        window.localStorage.setItem(BYOK_STORAGE_KEY, nextKey);
      } else {
        window.localStorage.removeItem(BYOK_STORAGE_KEY);
      }
      window.dispatchEvent(new Event(BYOK_EVENT));
    } catch {
      // Ignore storage access errors
    }
  };

  const runAnalysis = useCallback(
    async (
      codeToAnalyze: string,
      langToAnalyze: SupportedLanguage,
      personaToUse: ReviewerPersona,
      fileToUse: string
    ) => {
      if (!codeToAnalyze.trim()) return;
      setIsAnalyzing(true);
      setError(null);
      setActiveIssueId(null);

      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (byokKey.trim()) {
          headers['x-gemini-api-key'] = byokKey.trim();
        }

        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            code: codeToAnalyze,
            language: langToAnalyze,
            persona: personaToUse,
            filename: fileToUse,
          }),
        });

        const data = (await res.json()) as AnalysisResult & { error?: string };
        if (!res.ok) {
          throw new Error(data.error || 'Failed to analyze code.');
        }

        setResult((prev) => {
          if (prev) setPreviousScore(prev.overallScore);
          return data;
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unexpected analysis failure.'
        );
      } finally {
        setIsAnalyzing(false);
      }
    },
    [byokKey]
  );

  const handleSelectPreset = (preset: DemoPreset) => {
    setCode(preset.code);
    setLanguage(preset.language);
    setFilename(preset.filename);
    setPersona(preset.recommendedPersona);
    setActivePresetId(preset.id);
    setResult(null);
    setPreviousScore(null);
    setError(null);
    setActiveIssueId(null);
    setActiveTab('editor');
  };

  const handleSelectIssue = (issue: CodeIssue) => {
    setActiveIssueId(issue.id);
    setActiveTab('editor');
    window.setTimeout(() => {
      editorHandleRef.current?.focusLineRange(issue.startLine, issue.endLine);
    }, 40);
  };

  const handleApplyFixAndRescan = async () => {
    if (!result?.improvedCode) return;
    const fixedCode = result.improvedCode;
    setCode(fixedCode);
    setActivePresetId(null);
    setActiveTab('editor');
    await runAnalysis(fixedCode, language, persona, filename);
  };

  const handleExport = () => {
    if (!result) return;
    downloadMarkdownReport(result, filename, code);
  };

  return (
    <div className="relative flex min-h-screen flex-col pb-20">
      <AmbientBackground theme={theme} />

      <TopMenuBar
        persona={persona}
        onPersonaChange={setPersona}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
        onOpenInspector={() => setInspectorOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        hasByokKey={Boolean(byokKey.trim())}
      />

      <main className="mx-auto mt-3 flex w-full max-w-[1600px] flex-1 flex-col px-3 sm:px-5">
        {activeTab === 'editor' && (
          <div className="grid flex-1 grid-cols-1 gap-3.5 lg:h-[calc(100vh-146px)] lg:grid-cols-2">
            <CodeEditorPane
              ref={editorHandleRef}
              code={code}
              onChange={(val) => {
                setCode(val);
                setActivePresetId(null);
              }}
              language={language}
              onLanguageChange={setLanguage}
              filename={filename}
              onFilenameChange={setFilename}
              onSelectPreset={handleSelectPreset}
              activePresetId={activePresetId}
              onAnalyze={() => runAnalysis(code, language, persona, filename)}
              isAnalyzing={isAnalyzing}
              issues={result?.issues ?? []}
              theme={theme}
            />

            <AnalysisPanel
              result={result}
              previousScore={previousScore}
              isAnalyzing={isAnalyzing}
              error={error}
              persona={persona}
              onSelectIssue={handleSelectIssue}
              activeIssueId={activeIssueId}
            />
          </div>
        )}

        {activeTab === 'diff' && result && (
          <div className="flex-1 lg:h-[calc(100vh-146px)]">
            <DiffEditorPane
              originalCode={code}
              improvedCode={result.improvedCode}
              language={language}
              filename={filename}
              theme={theme}
              isAnalyzing={isAnalyzing}
              onApplyFixAndRescan={handleApplyFixAndRescan}
            />
          </div>
        )}

        {activeTab === 'metrics' && (
          <div className="flex-1 lg:h-[calc(100vh-146px)]">
            <MetricsView
              result={result}
              onGoToEditor={() => setActiveTab('editor')}
            />
          </div>
        )}
      </main>

      <FloatingDock
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onExport={handleExport}
        hasResult={Boolean(result)}
      />

      <PromptInspectorModal
        isOpen={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
        persona={persona}
        metadata={result?.promptInspector ?? null}
      />

      <SettingsModal
        key={byokKey}
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiKey={byokKey}
        onSaveKey={handleSaveByokKey}
      />
    </div>
  );
}
