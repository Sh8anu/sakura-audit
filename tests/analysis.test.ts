import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addLineNumbers,
  buildPromptInspectorMetadata,
  computeDeterministicScores,
} from '../src/lib/analysis-config.ts';
import { DEMO_PRESETS } from '../src/lib/demo-presets.ts';
import { buildAuditMarkdown } from '../src/lib/export-markdown.ts';
import type { AnalysisResult, CodeIssue } from '../src/types/analysis.ts';

test('addLineNumbers prefixes 1-based line numbers', () => {
  const numbered = addLineNumbers('const a = 1;\nconst b = 2;');
  assert.equal(numbered, '1: const a = 1;\n2: const b = 2;');
});

test('computeDeterministicScores returns 100 across all categories when no issues exist', () => {
  const { overallScore, subScores } = computeDeterministicScores([]);
  assert.equal(overallScore, 100);
  assert.deepEqual(subScores, {
    security: 100,
    correctness: 100,
    performance: 100,
    readability: 100,
  });
});

test('computeDeterministicScores applies severity penalties and clamps at 5', () => {
  const issues: CodeIssue[] = [
    {
      id: '1',
      title: 'XSS',
      severity: 'critical',
      category: 'security',
      startLine: 1,
      endLine: 1,
      lineSnippet: 'el.innerHTML = x',
      explanation: 'Unsafe DOM injection',
      suggestion: 'Use textContent',
    },
    {
      id: '2',
      title: 'Nested Loop',
      severity: 'high',
      category: 'performance',
      startLine: 2,
      endLine: 4,
      lineSnippet: 'for (...) for (...)',
      explanation: 'Quadratic loop',
      suggestion: 'Use a Set',
    },
  ];

  const { overallScore, subScores } = computeDeterministicScores(issues);
  assert.equal(subScores.security, 72);
  assert.equal(subScores.performance, 82);
  assert.equal(subScores.correctness, 100);
  assert.equal(subScores.readability, 100);
  assert.equal(overallScore, Math.round(72 * 0.3 + 100 * 0.3 + 82 * 0.2 + 100 * 0.2));
});

test('DEMO_PRESETS includes 3 valid presets with non-empty code', () => {
  assert.equal(DEMO_PRESETS.length, 3);
  for (const preset of DEMO_PRESETS) {
    assert.ok(preset.id.length > 0);
    assert.ok(preset.code.trim().length > 0);
    assert.ok(preset.filename.includes('.'));
  }
});

test('buildAuditMarkdown generates structured report with scores and issues', () => {
  const result: AnalysisResult = {
    overallScore: 85,
    subScores: { security: 100, correctness: 75, performance: 85, readability: 80 },
    summary: 'Minor edge case found.',
    issues: [
      {
        id: 'i-1',
        title: 'Zero division',
        severity: 'high',
        category: 'correctness',
        startLine: 3,
        endLine: 3,
        lineSnippet: 'return total / len(scores)',
        explanation: 'Empty list raises ZeroDivisionError.',
        suggestion: 'Guard against empty input.',
      },
    ],
    complexity: {
      beforeTime: 'O(n)',
      afterTime: 'O(n)',
      beforeSpace: 'O(1)',
      afterSpace: 'O(1)',
      summary: 'Linear scan.',
    },
    improvedCode: 'def avg(scores):\n  return sum(scores) / len(scores) if scores else 0',
    language: 'python',
    promptInspector: buildPromptInspectorMetadata('gemini-3.5-flash-lite', 'beginner', 3),
  };

  const md = buildAuditMarkdown(result, 'avg.py', 'def avg(scores):\n  return sum(scores) / len(scores)');
  assert.ok(md.includes('Overall Quality Score: **85 / 100**'));
  assert.ok(md.includes('[HIGH] Zero division'));
  assert.ok(md.includes('**Lines:** 3–3'));
});
