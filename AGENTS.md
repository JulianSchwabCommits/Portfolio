# Portfolio Agent Instructions

## Preview & Production Deployments (GitHub Actions → Cloudflare Pages)

This repo deploys to **Cloudflare Pages** (`portfolio`, `portfolio-923.pages.dev`, `https://julianschwab.dev`) via `.github/workflows/deploy.yml`:
- `main` auto-deploys to production (`https://julianschwab.dev`).
- Any branch whose name contains `preview` (`**/*preview*`, e.g. `feat/preview-analytics`, `fix/nav-preview`, `preview/hero`) auto-deploys a preview build via Cloudflare Pages (automatic Cloudflare Git webhook deploys are disabled so GitHub Actions is the single source of truth).

When you want to show the user a live UI change or they ask for a preview link:
1. Create or reuse a branch with `preview` in its name (keep the full branch name ≤ 28 characters so Cloudflare's branch alias URL is predictable and not truncated).
2. Run verification before pushing: `npm run typecheck && npm test && npm run build:prod`.
3. Push the branch to `origin`: `git push -u origin <branch>`.
4. Wait for the GitHub Actions deploy to finish:
   ```bash
   RUN_ID=$(gh run list --branch <branch> --workflow deploy.yml --limit 1 --json databaseId -q '.[0].databaseId')
   gh run watch --exit-status "$RUN_ID"
   ```
5. Read the exact deployed preview URL from the commit status:
   ```bash
   gh api repos/JulianSchwabCommits/Portfolio/commits/$(git rev-parse HEAD)/statuses --jq '.[] | select(.context == "Cloudflare Pages (Actions)") | {state, target_url}'
   ```
6. Verify the live preview URL with Playwright, then share the URL with the user.
7. Reuse the same `*preview*` branch while iterating on a change, and delete the remote preview branch once merged to `main`.

## Architecture & Conventions

See `.github/copilot-instructions.md` for design tokens, component structure, and API conventions.
