export type ReviewerPersona = 'beginner' | 'security' | 'senior';

export type SupportedLanguage =
  | 'python'
  | 'javascript'
  | 'typescript'
  | 'java'
  | 'cpp'
  | 'html'
  | 'css';

export type IssueSeverity = 'critical' | 'high' | 'medium' | 'low';

export type IssueCategory =
  | 'security'
  | 'correctness'
  | 'performance'
  | 'readability'
  | 'syntax';

export interface CodeIssue {
  id: string;
  title: string;
  severity: IssueSeverity;
  category: IssueCategory;
  startLine: number;
  endLine: number;
  lineSnippet: string;
  explanation: string;
  suggestion: string;
  fixPreview?: string;
}

export interface SubScores {
  security: number;
  correctness: number;
  readability: number;
  performance: number;
}

export interface ComplexityMetrics {
  beforeTime: string;
  afterTime: string;
  beforeSpace: string;
  afterSpace: string;
  summary: string;
}

export interface PromptInspectorMetadata {
  model: string;
  persona: ReviewerPersona;
  personaLabel: string;
  systemPrompt: string;
  personaInstructions: string;
  scoringRubric: {
    weights: {
      security: number;
      correctness: number;
      performance: number;
      readability: number;
    };
    severityPenalties: Record<IssueSeverity, number>;
    formula: string;
  };
  lineCount: number;
  analyzedAt: string;
}

export interface AnalysisResult {
  overallScore: number;
  subScores: SubScores;
  summary: string;
  issues: CodeIssue[];
  complexity: ComplexityMetrics;
  improvedCode: string;
  language: SupportedLanguage;
  promptInspector: PromptInspectorMetadata;
}

export interface AnalyzeRequest {
  code: string;
  language: SupportedLanguage;
  persona: ReviewerPersona;
  filename?: string;
}

export interface DemoPreset {
  id: string;
  title: string;
  badge: string;
  language: SupportedLanguage;
  filename: string;
  description: string;
  recommendedPersona: ReviewerPersona;
  code: string;
}
