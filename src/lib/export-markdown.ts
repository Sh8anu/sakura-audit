import type { AnalysisResult } from '../types/analysis';

export function buildAuditMarkdown(
  result: AnalysisResult,
  filename: string,
  originalCode: string
): string {
  const { overallScore, subScores, summary, issues, complexity, promptInspector } = result;

  const lines: string[] = [
    `# 🌸 SakuraAudit Code Quality & Security Report`,
    '',
    `- **File:** \`${filename}\``,
    `- **Language:** \`${result.language}\``,
    `- **Reviewer Persona:** ${promptInspector.personaLabel}`,
    `- **Model:** \`${promptInspector.model}\``,
    `- **Analyzed At:** ${new Date(promptInspector.analyzedAt).toLocaleString()}`,
    '',
    `## Overall Quality Score: **${overallScore} / 100**`,
    '',
    `| Category | Score |`,
    `| --- | --- |`,
    `| Security | ${subScores.security} / 100 |`,
    `| Correctness | ${subScores.correctness} / 100 |`,
    `| Performance | ${subScores.performance} / 100 |`,
    `| Readability | ${subScores.readability} / 100 |`,
    '',
    `## Executive Summary`,
    summary,
    '',
    `## Complexity Analysis`,
    `- **Time Complexity:** \`${complexity.beforeTime}\` → \`${complexity.afterTime}\``,
    `- **Space Complexity:** \`${complexity.beforeSpace}\` → \`${complexity.afterSpace}\``,
    `- **Notes:** ${complexity.summary}`,
    '',
    `## Detected Issues (${issues.length})`,
    '',
  ];

  if (issues.length === 0) {
    lines.push('No issues detected! The code looks clean.');
  } else {
    issues.forEach((issue, idx) => {
      lines.push(
        `### ${idx + 1}. [${issue.severity.toUpperCase()}] ${issue.title} (\`${issue.category}\`)`,
        `- **Lines:** ${issue.startLine}–${issue.endLine}`,
        `- **Snippet:** \`${issue.lineSnippet.replace(/`/g, '\\`')}\``,
        `- **Explanation:** ${issue.explanation}`,
        `- **Recommendation:** ${issue.suggestion}`,
        ''
      );
    });
  }

  lines.push(
    `## Original Code`,
    '```' + result.language,
    originalCode,
    '```',
    '',
    `## AI-Improved Code`,
    '```' + result.language,
    result.improvedCode,
    '```',
    ''
  );

  return lines.join('\n');
}

export function downloadMarkdownReport(
  result: AnalysisResult,
  filename: string,
  originalCode: string
): void {
  const markdown = buildAuditMarkdown(result, filename, originalCode);
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const baseName = filename.replace(/\.[^/.]+$/, '') || 'code';
  anchor.href = url;
  anchor.download = `${baseName}-sakura-audit.md`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
