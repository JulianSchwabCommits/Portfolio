# julianschwab.dev

My personal portfolio: experience, projects and "Max", an AI assistant that answers questions about my work.

**Live:** https://julianschwab.dev

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion |
| API | Cloudflare Pages Functions (`functions/api`) |
| Data | Supabase (Postgres) — projects, experiences, about texts |
| AI chat | Gemini API, called server-side with a prompt built from the database |
| Hosting | Cloudflare Pages, deployed by GitHub Actions |

```
Browser ──▶ Cloudflare Pages (static React app)
   │
   ├── /api/data  ──▶ Supabase (read-only, allow-listed tables)
   └── /api/chat  ──▶ Gemini (system prompt built on the server, origin-checked, length-limited)
```

## Run locally

```bash
npm ci
npm run dev          # frontend on http://localhost:8080
npm test             # unit tests for the API functions
```

For the API functions locally, create `.dev.vars` with `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `GEMINI_API_KEY`, then run `npm run build && npx wrangler pages dev dist`.

## CI/CD

Every push and pull request runs type-check, tests and a production build (`.github/workflows/ci-deploy.yml`). Only when all of that passes on `main` is the site deployed to Cloudflare Pages.

## History

The first version was scaffolded with Lovable (GPT Engineer). Since then I moved data to Supabase behind server-side functions, added the AI assistant, the command palette, theming, tests and the deployment pipeline.
