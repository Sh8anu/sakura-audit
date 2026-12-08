import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';
import {
  addLineNumbers,
  BASE_SYSTEM_PROMPT,
  buildPromptInspectorMetadata,
  computeDeterministicScores,
  PERSONA_CONFIG,
} from '@/lib/analysis-config';
import {
  AnalysisResult,
  AnalyzeRequest,
  CodeIssue,
  IssueCategory,
  IssueSeverity,
  ReviewerPersona,
  SupportedLanguage,
} from '@/types/analysis';

const MAX_CODE_CHARS = 50_000;

const VALID_LANGUAGES: SupportedLanguage[] = [
  'python',
  'javascript',
  'typescript',
  'java',
  'cpp',
  'html',
  'css',
];

const VALID_PERSONAS: ReviewerPersona[] = ['beginner', 'security', 'senior'];

const VALID_SEVERITIES: IssueSeverity[] = ['critical', 'high', 'medium', 'low'];
const VALID_CATEGORIES: IssueCategory[] = [
  'security',
  'correctness',
  'performance',
  'readability',
  'syntax',
];

const analysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: 'Concise 2-3 sentence executive summary of code quality and key findings.',
    },
    issues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          severity: { type: Type.STRING, enum: VALID_SEVERITIES },
          category: { type: Type.STRING, enum: VALID_CATEGORIES },
          startLine: { type: Type.INTEGER },
          endLine: { type: Type.INTEGER },
          lineSnippet: { type: Type.STRING },
          explanation: { type: Type.STRING },
          suggestion: { type: Type.STRING },
          fixPreview: { type: Type.STRING },
        },
        required: [
          'title',
          'severity',
          'category',
          'startLine',
          'endLine',
          'lineSnippet',
          'explanation',
          'suggestion',
        ],
      },
    },
    complexity: {
      type: Type.OBJECT,
      properties: {
        beforeTime: { type: Type.STRING },
        afterTime: { type: Type.STRING },
        beforeSpace: { type: Type.STRING },
        afterSpace: { type: Type.STRING },
        summary: { type: Type.STRING },
      },
      required: ['beforeTime', 'afterTime', 'beforeSpace', 'afterSpace', 'summary'],
    },
    improvedCode: {
      type: Type.STRING,
      description: 'Complete refactored and fixed version of the entire source code.',
    },
  },
  required: ['summary', 'issues', 'complexity', 'improvedCode'],
};

function normalizeApiKey(raw: string | undefined | null): string {
  if (!raw) return '';
  let cleaned = raw.trim();
  if (cleaned.startsWith('GEMINI_API_KEY=')) {
    cleaned = cleaned.slice('GEMINI_API_KEY='.length).trim();
  }
  return cleaned.replace(/^["']|["']$/g, '').trim();
}

function sanitizeIssues(rawIssues: unknown[], sourceLines: string[]): CodeIssue[] {
  const maxLine = Math.max(1, sourceLines.length);

  return rawIssues.map((item, idx) => {
    const raw = (item ?? {}) as Record<string, unknown>;
    const start = Math.max(1, Math.min(maxLine, Number(raw.startLine) || 1));
    const end = Math.max(start, Math.min(maxLine, Number(raw.endLine) || start));

    const severity = VALID_SEVERITIES.includes(raw.severity as IssueSeverity)
      ? (raw.severity as IssueSeverity)
      : 'medium';

    const category = VALID_CATEGORIES.includes(raw.category as IssueCategory)
      ? (raw.category as IssueCategory)
      : 'correctness';

    const fallbackSnippet = sourceLines.slice(start - 1, end).join('\n').trim();

    return {
      id: `issue-${idx + 1}-${start}-${end}`,
      title: String(raw.title || 'Code Quality Issue'),
      severity,
      category,
      startLine: start,
      endLine: end,
      lineSnippet: String(raw.lineSnippet || fallbackSnippet || ''),
      explanation: String(raw.explanation || 'No explanation provided.'),
      suggestion: String(raw.suggestion || 'Review and refactor this section.'),
      fixPreview: raw.fixPreview ? String(raw.fixPreview) : undefined,
    };
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<AnalyzeRequest>;
    const code = typeof body.code === 'string' ? body.code : '';
    const language: SupportedLanguage = VALID_LANGUAGES.includes(
      body.language as SupportedLanguage
    )
      ? (body.language as SupportedLanguage)
      : 'javascript';
    const persona: ReviewerPersona = VALID_PERSONAS.includes(
      body.persona as ReviewerPersona
    )
      ? (body.persona as ReviewerPersona)
      : 'senior';

    if (!code.trim()) {
      return NextResponse.json(
        { error: 'Please provide source code to analyze.' },
        { status: 400 }
      );
    }

    if (code.length > MAX_CODE_CHARS) {
      return NextResponse.json(
        {
          error: `Source code exceeds the ${MAX_CODE_CHARS.toLocaleString()} character limit.`,
        },
        { status: 413 }
      );
    }

    const byokKey = normalizeApiKey(request.headers.get('x-gemini-api-key'));
    const apiKey = byokKey || normalizeApiKey(process.env.GEMINI_API_KEY);

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'Missing Gemini API key. Add GEMINI_API_KEY to .env.local or enter your own key in Settings.',
        },
        { status: 401 }
      );
    }

    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
    const sourceLines = code.split(/\r?\n/);
    const numberedCode = addLineNumbers(code);
    const personaInfo = PERSONA_CONFIG[persona];

    const systemInstruction = `${BASE_SYSTEM_PROMPT}\n\nACTIVE PERSONA (${personaInfo.label}):\n${personaInfo.instructions}`;

    const userPrompt = [
      `Language: ${language}`,
      body.filename ? `Filename: ${body.filename}` : null,
      `Total lines: ${sourceLines.length}`,
      '',
      'Numbered Source Code:',
      '```' + language,
      numberedCode,
      '```',
    ]
      .filter(Boolean)
      .join('\n');

    const forceVertex = process.env.GEMINI_USE_VERTEXAI === 'true';
    const requestConfig = {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: analysisResponseSchema,
      temperature: 0.1,
    };

    const runGenerate = async (vertexai: boolean) => {
      const client = vertexai
        ? new GoogleGenAI({ vertexai: true, apiKey })
        : new GoogleGenAI({ apiKey });
      return client.models.generateContent({
        model,
        contents: userPrompt,
        config: requestConfig,
      });
    };

    let response;
    try {
      response = await runGenerate(forceVertex);
    } catch (firstErr) {
      const msg = firstErr instanceof Error ? firstErr.message : '';
      if (!forceVertex && apiKey.startsWith('AQ.') && msg.includes('ACCESS_TOKEN_TYPE_UNSUPPORTED')) {
        response = await runGenerate(true);
      } else {
        throw firstErr;
      }
    }

    const rawText = response.text;
    if (!rawText) {
      return NextResponse.json(
        { error: 'Gemini returned an empty response. Please try again.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText) as {
      summary?: string;
      issues?: unknown[];
      complexity?: {
        beforeTime?: string;
        afterTime?: string;
        beforeSpace?: string;
        afterSpace?: string;
        summary?: string;
      };
      improvedCode?: string;
    };

    const issues = sanitizeIssues(
      Array.isArray(parsed.issues) ? parsed.issues : [],
      sourceLines
    );
    const { overallScore, subScores } = computeDeterministicScores(issues);

    const result: AnalysisResult = {
      overallScore,
      subScores,
      summary: parsed.summary || 'Analysis completed.',
      issues,
      complexity: {
        beforeTime: parsed.complexity?.beforeTime || 'O(n)',
        afterTime: parsed.complexity?.afterTime || 'O(n)',
        beforeSpace: parsed.complexity?.beforeSpace || 'O(1)',
        afterSpace: parsed.complexity?.afterSpace || 'O(1)',
        summary:
          parsed.complexity?.summary ||
          'No significant algorithmic complexity bottleneck detected.',
      },
      improvedCode: parsed.improvedCode || code,
      language,
      promptInspector: buildPromptInspectorMetadata(
        model,
        persona,
        sourceLines.length
      ),
    };

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unexpected analysis error.';
    const status = message.toLowerCase().includes('api key') ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
