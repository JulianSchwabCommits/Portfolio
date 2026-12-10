# Portfolio Agent Instructions

## Preview Deployments (Cloudflare Pages)

This repo is connected to **Cloudflare Pages** (`portfolio`, `portfolio-923.pages.dev`):
- `main` auto-deploys to production (`https://julianschwab.dev`).
- Preview deployments auto-deploy **only** for branches named `<type>/preview/<name>` where `<type>` is one of `feat`, `feature`, `fix`, `chore`, `refactor`, `docs` (e.g. `feat/preview/analytics`), or `preview/<name>`. Every other branch is skipped by Cloudflare.
- Cloudflare branch rules do **not** support a leading wildcard (`*/preview/*` never matches), so each type prefix is listed explicitly. To add a new prefix, update `preview_branch_includes` on the Pages project (API or Settings → Builds → Branch control).

When you want to show the user a live UI change or they ask for a preview link:
1. Create or reuse a branch like `feat/preview/<short-name>` (keep the full branch name ≤ 28 characters so Cloudflare's branch alias URL is predictable and not truncated).
2. Run verification before pushing: `npm run typecheck && npm test && npm run build:prod`.
3. Push the branch to `origin`: `git push -u origin <branch>`.
4. Wait for / verify the Cloudflare Pages deployment and get the exact preview URL via GitHub commit statuses:
   ```bash
   gh api repos/JulianSchwabCommits/Portfolio/commits/$(git rev-parse HEAD)/statuses --jq '.[] | select(.context | test("Cloudflare"; "i")) | {state, target_url, description}'
   ```
   The branch alias URL is `https://<branch-with-slashes-as-hyphens>.portfolio-923.pages.dev` (for example, `feat/preview/analytics` → `https://feat-preview-analytics.portfolio-923.pages.dev`).
5. Share the live preview URL with the user.
6. Reuse the same `*/preview/*` branch while iterating on a change, and clean up/delete the remote preview branch once merged or no longer needed.

## Architecture & Conventions

See `.github/copilot-instructions.md` for design tokens, component structure, and API conventions.
