import type {
  CodeIssue,
  IssueSeverity,
  PromptInspectorMetadata,
  ReviewerPersona,
  SubScores,
} from '../types/analysis';

export const PERSONA_CONFIG: Record<
  ReviewerPersona,
  { label: string; shortLabel: string; emoji: string; instructions: string }
> = {
  beginner: {
    label: 'Beginner 🌸',
    shortLabel: 'Beginner',
    emoji: '🌸',
    instructions:
      'Adopt a warm, encouraging mentor tone. Explain every bug, syntax error, and edge case in plain English without heavy jargon. Teach *why* the issue happens and how the fix prevents it.',
  },
  security: {
    label: 'Security 🛡️',
    shortLabel: 'Security',
    emoji: '🛡️',
    instructions:
      'Adopt a strict Application Security (AppSec) auditor mindset. Prioritize OWASP Top 10 vulnerabilities, XSS, injection, hardcoded secrets/API keys, unsafe eval/deserialization, and insecure storage. Reference relevant security principles.',
  },
  senior: {
    label: 'Senior ⚡',
    shortLabel: 'Senior',
    emoji: '⚡',
    instructions:
      'Adopt a Principal / Staff Software Engineer code-review tone. Focus on algorithmic time & space complexity (Big-O), edge-case resilience, type safety, memory overhead, and idiomatic clean architecture.',
  },
};

export const SCORING_RUBRIC = {
  weights: {
    security: 0.3,
    correctness: 0.3,
    performance: 0.2,
    readability: 0.2,
  },
  severityPenalties: {
    critical: 28,
    high: 18,
    medium: 9,
    low: 4,
  } satisfies Record<IssueSeverity, number>,
  formula:
    'Sub-scores start at 100 and deduct deterministic severity penalties per issue in each category (Critical -28, High -18, Medium -9, Low -4), clamped to [5, 100]. Overall = 0.30*Security + 0.30*Correctness + 0.20*Performance + 0.20*Readability.',
};

export const BASE_SYSTEM_PROMPT = `You are SakuraAudit, an elite AI code reviewer and static analysis engine powered by Gemini.
Your task is to analyze the user's source code, which is provided with 1-based line numbers (e.g. "1: code...").

STRICT GROUNDING RULES:
1. Every issue MUST reference exact 1-based \`startLine\` and \`endLine\` numbers from the numbered input. Never invent line numbers outside the file.
2. \`lineSnippet\` MUST be copied verbatim from the referenced line(s) in the input.
3. Categorize each issue strictly into one of: "security", "correctness", "performance", "readability", "syntax".
4. Assign severity strictly as one of: "critical", "high", "medium", "low".
5. Provide \`improvedCode\` containing the complete, drop-in fixed version of the entire file with all identified issues resolved, preserving original intent.
6. Provide accurate \`complexity\` estimates (\`beforeTime\`, \`afterTime\`, \`beforeSpace\`, \`afterSpace\`, \`summary\`) using standard Big-O notation (e.g., "O(n²)", "O(n)", "O(1)").
7. If the code is clean and has no meaningful issues, return an empty \`issues\` array and keep \`improvedCode\` clean.`;

export function addLineNumbers(code: string): string {
  return code
    .split(/\r?\n/)
    .map((line, index) => `${index + 1}: ${line}`)
    .join('\n');
}

export function computeDeterministicScores(issues: CodeIssue[]): {
  overallScore: number;
  subScores: SubScores;
} {
  const subScores: SubScores = {
    security: 100,
    correctness: 100,
    performance: 100,
    readability: 100,
  };

  for (const issue of issues) {
    const penalty = SCORING_RUBRIC.severityPenalties[issue.severity] ?? 5;
    switch (issue.category) {
      case 'security':
        subScores.security -= penalty;
        break;
      case 'correctness':
        subScores.correctness -= penalty;
        break;
      case 'syntax':
        subScores.correctness -= penalty;
        subScores.readability -= Math.round(penalty * 0.35);
        break;
      case 'performance':
        subScores.performance -= penalty;
        break;
      case 'readability':
        subScores.readability -= penalty;
        break;
    }
  }

  subScores.security = Math.max(5, Math.min(100, subScores.security));
  subScores.correctness = Math.max(5, Math.min(100, subScores.correctness));
  subScores.performance = Math.max(5, Math.min(100, subScores.performance));
  subScores.readability = Math.max(5, Math.min(100, subScores.readability));

  const overallScore = Math.round(
    subScores.security * SCORING_RUBRIC.weights.security +
      subScores.correctness * SCORING_RUBRIC.weights.correctness +
      subScores.performance * SCORING_RUBRIC.weights.performance +
      subScores.readability * SCORING_RUBRIC.weights.readability
  );

  return { overallScore, subScores };
}

export function buildPromptInspectorMetadata(
  model: string,
  persona: ReviewerPersona,
  lineCount: number
): PromptInspectorMetadata {
  const personaInfo = PERSONA_CONFIG[persona];
  return {
    model,
    persona,
    personaLabel: personaInfo.label,
    systemPrompt: BASE_SYSTEM_PROMPT,
    personaInstructions: personaInfo.instructions,
    scoringRubric: SCORING_RUBRIC,
    lineCount,
    analyzedAt: new Date().toISOString(),
  };
}
