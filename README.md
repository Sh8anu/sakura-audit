# 🌸 SakuraAudit — AI Code Review & Security Studio

SakuraAudit is a Next.js (App Router, TypeScript, Tailwind CSS) AI code quality, security, and complexity auditor powered by **Google Gemini** (`@google/genai`) with a macOS frosted-glass UI.

## Key Features
- **Line-Number Grounded Analysis:** Every issue returned by `/api/analyze` is grounded to exact 1-based `startLine`–`endLine` ranges and highlighted directly in Monaco Editor with severity underlines and gutter markers.
- **Deterministic Scoring Rubric:** Sub-scores (*Security*, *Correctness*, *Performance*, *Readability*) are computed deterministically from severity penalties (`critical: -28`, `high: -18`, `medium: -9`, `low: -4`) and weighted (`30% / 30% / 20% / 20%`).
- **Reviewer Personas:** Switch between `Beginner 🌸`, `Security 🛡️`, and `Senior ⚡` personas.
- **Side-by-Side Diff & One-Click Auto-Fix:** Inspect original vs. AI-improved code in Monaco `DiffEditor` and click **✨ Apply AI Fix & Re-Scan** to watch the score update live.
- **Prompt Inspector & Markdown Export:** Inspect the exact system prompt, persona instructions, and scoring rubric, or export a `.md` audit report.
- **Security-First Design:** `GEMINI_API_KEY` stays strictly server-side (or optionally browser-local BYOK via `localStorage` and `x-gemini-api-key` header), and `/api/analyze` enforces a 50,000-character input cap.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` from `.env.example`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## Scripts
- `npm run dev` — Start local Next.js dev server
- `npm run build` — Build production bundle
- `npm run lint` — Run ESLint
- `npm test` — Run unit tests (`node --test tests/*.test.ts`)
