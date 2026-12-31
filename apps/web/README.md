# @zoldoria/web

The web application for Zoldoria Image Tools, built with Next.js 16 (App Router, Turbopack) and
Tailwind CSS 4. It is a workspace package of the [Zoldoria Platform](../../README.md) monorepo.

## Prerequisites

Node.js and pnpm are pinned by the repository root. Install dependencies from the repository root,
not from this directory:

```bash
pnpm install
```

## Tasks

Run these from the repository root. Turbopack serves the app at http://localhost:3000.

| Command                              | Purpose                                                                 |
| ------------------------------------ | ----------------------------------------------------------------------- |
| `pnpm dev`                           | Start the Next.js development server with hot reloading.                |
| `pnpm build`                         | Create a production build.                                              |
| `pnpm lint`                          | Lint with ESLint using the shared config plus `eslint-config-next`.     |
| `pnpm typecheck`                     | Generate Next.js route types (`next typegen`), then run `tsc --noEmit`. |
| `pnpm --filter @zoldoria/web <task>` | Run any of the above in this package only.                              |

`next typegen` must run before `tsc` because route types such as `LayoutProps` are generated into
`.next/types` and do not exist on a clean checkout.

## Configuration

- `eslint.config.mjs` extends the shared `@zoldoria/config/eslint` base and layers the Next.js
  `core-web-vitals` and `typescript` presets on top. Repository-wide rules belong in
  `packages/config`; only Next.js-specific rules belong here.
- `tsconfig.json` extends `@zoldoria/config/typescript/base.json` and adds the Next.js-specific
  options (`jsx`, the `next` plugin, and the `@/*` path alias).
- `next.config.ts` enables `cacheComponents`, `partialPrefetching`, and the Tailwind CSS Turbopack
  loader. Keep experimental flags unchanged unless a decision in [Zoldoria HQ](https://github.com/Zoldoria/zoldoria-hq) requires it.
- `AGENTS.md` is maintained by the Next.js CLI; do not edit it by hand.
- `app/globals.css` imports the design tokens from `@zoldoria/design-tokens` (`tokens.css`, then
  `tailwind.css`, then `fonts.css`) after `@import 'tailwindcss'`. Define no design value here;
  use semantic roles (`text-ink-muted`, `bg-surface`, `var(--zld-color-text-muted)`) and never raw
  color scales or hex literals. See [packages/design-tokens/README.md](../../packages/design-tokens/README.md).
- The theme follows the ecosystem contract (HQ ADR-0004): `html[data-theme="light"|"dark"]`, storage
  key `zld-theme`, and the system preference when no choice is stored. `app/layout.tsx` sets the
  attribute with an inline script in `<head>` before the first paint and declares
  `suppressHydrationWarning` on `<html>`. Tailwind's `dark:` utilities follow the attribute.
- Fonts come from the token bundle (`fonts.css`): Bricolage Grotesque, Hanken Grotesk, JetBrains Mono
  and Vazirmatn, loaded with `font-display: swap` under the family names the tokens reference. Do not
  combine them with `next/font`, which generates its own family names.

## Scope

This app currently contains the initial scaffold, wired to the design tokens and the theme contract.
The Image Tools features (upload, resize, convert, compress, preview, and ZIP download) are specified
in Zoldoria HQ and have not been implemented yet.
