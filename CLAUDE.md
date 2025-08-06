This file provides instructions and context to Claude Code when working on this repository.

🧭 Project Overview
A SaaS platform that ingests a menu image or text and builds a personalized website (e.g. a restaurant, portfolio) using Node.js backend and Convex for backend data storage and real‑time APIs.

Uses Clerk for authentication, shadcn + Tailwind CSS for UI components, deployed on Vercel.

🚀 Tech Stack & Versions
Node.js (≥ 18) with ES modules.

Convex SDK: database + real-time APIs.

Clerk Auth: handles user sign‑up / login.

shadcn UI components + Tailwind CSS v2 utility-first styling.

Deployed via Vercel.

📂 Project Structure
src/: core application code

pages/: Next.js pages (API routes + frontend).

components/: UI components (shadcn + Tailwind).

lib/convex.ts: Convex client initialization.

lib/clerk.ts: Clerk client setup.

styles/: global Tailwind CSS config.

scripts/: utility scripts (e.g. image parsing).

deploy/: Vercel deploy config.
dont run any npm run dev or npx convex dev
At logical feature completions, run /compact to summarize session context and reduce token usage 
Sid Bharath
.

Use /clear before switching to a new development task context.

🎨 Code Style & Conventions
Always use ES module syntax (import/export), never CommonJS.

Prefer destructured imports: import { useUser } from '@clerk/clerk-react'.

Tailwind commands in JSX (“className=…”), followed by shadcn component usage.

Indentation: 2 spaces.

Branch naming: feature/<short-ticket>-description (e.g. feature/MENU‑123-import-menu).

Commit messages: prefix ticket ID, concise summary (e.g. MENU-123 parse menu image to Convex record).

🧱 Architecture & Core Utilities
src/lib/convex.ts: exports Convex client and helpers.

src/lib/clerk.ts: handles authenticated user context.

MenuParser utility: handles OCR/text extraction from user‑uploaded menu images.

✅ Testing & Deployment Guidelines
Write unit tests for Convex data model logic and parsing in /scripts/tests.

End-to-end flow tests (image upload → menu creation → website generation) using a test user via Clerk.

For deployment: rely on Vercel’s automatic CI/CD pipeline.

Ensure environment variables (Clerk keys, Convex URL/secret) are set via Vercel dashboard.

🚫 Do Not Touch
Do not modify Vercel auto‑generated files (vercel.json) unless necessary.

Do not overwrite legacy user data in Convex (i.e. avoid mass‑delete migrations).

Avoid refactoring working UI components without tests.

🧠 Agent Roles (Optional – use subagents if supported)
You may define sub-agents for modular workflows 
Sid Bharath
+2
apidog
+2
Anthropic
+1
Medium
+2
GitHub
+2
apidog
Reddit
:

Planner: outlines architecture, API flow (e.g. upload → OCR → data storage → site rendering).

Implementer: writes code piecewise, commits small diffs, runs tests.

Reviewer: reviews security, error handling, API authorization, test coverage.

Researcher: fetches relevant API docs or design references as needed.

📌 How Claude Should Behave
Always ask for clarification if user instructions are ambiguous.

Suggest plans before implementing code.

Cite relevant documentation (e.g. Node.js, Convex, Clerk, Tailwind) when proposing code.

Never hallucinate APIs—validate via npm docs if uncertain.

Be concise to minimize context length; rely on CLAUDE.md for repeated guidance.

Avoid modifying unrelated files outside the feature scope.


📚 References & Resources
Claude Code “agentic coding” best practices: use CLAUDE.md, lean and intentional documentation 
https://mintlify.com/docs/guides/claude-code?utm_source=chatgpt.com
https://medium.com/%40lhc1990/the-complete-claude-code-operators-guide-transform-your-development-workflow-with-ai-f29cd4a31e58
https://www.anthropic.com/engineering/claude-code-best-practices?utm_source=chatgpt.com

Bootstrapping and slash-command guidance via /init, /compact, /clear
https://www.siddharthbharath.com/claude-code-the-complete-guide/?utm_source=chatgpt.com

Sub-agent orchestration patterns for planning, implementation, and review 
https://medium.com/%40lhc1990/the-complete-claude-code-operators-guide-transform-your-development-workflow-with-ai-f29cd4a31e58
Node.js : https://nodejs.org/docs/latest/api/
Convex : https://docs.convex.dev/home
Clerk : https://clerk.com/docs
Vercel : https://vercel.com/docs
Shadcn : https://ui.shadcn.com/docs
TailwindCss : https://v2.tailwindcss.com/docs