# ContentAlchemy

Automated Content Repurposing Studio: paste a YouTube link or text and get a Twitter/X thread,
LinkedIn post, newsletter, short-video script and downloadable carousel cards.

Stack: Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Gemini API

## Setup
```bash
npm install
cp .env.example .env.local     # Windows: copy .env.example .env.local
# open .env.local and set GEMINI_API_KEY
npm run dev
```
Open http://localhost:3000

## Folder map
- `app/page.tsx` – main screen (state, API call, history wiring)
- `app/api/repurpose/route.ts` – backend endpoint
- `lib/` – youtube, prompt, llm (Gemini), condense (long input), validate
- `components/input-panel` – left panel (tabs, tone, audience, CTA)
- `components/output` – result tabs (thread, LinkedIn, newsletter, video)
- `components/carousel` – live cards + PNG export
- `components/history` – history drawer (localStorage)
- `scripts/test-api.mjs` – test the API without the UI

## Scripts
- `npm run dev` · `npm run build` · `npm run typecheck`
