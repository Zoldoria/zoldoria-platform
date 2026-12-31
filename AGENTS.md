# Repository Guidance

## Project

Zoldoria Platform is the shared engineering monorepo for Zoldoria products. The first application is Zoldoria Image Tools.

## Working rules

- Use TypeScript by default.
- Use pnpm workspaces and Turborepo for the monorepo foundation.
- Keep applications in `apps/` and reusable packages in `packages/`.
- Keep shared UI and design tokens product-agnostic.
- Keep product-specific image behavior isolated in the image engine or app domain.
- Prefer a modular monolith; do not introduce services or infrastructure without a demonstrated requirement.
- Add tests for meaningful logic and regressions.
- Never commit secrets, environment files, uploaded user files, or generated artifacts. The one exception, by decision (HQ ADR-0003), is the vendored design token bundle in `packages/design-tokens/generated/`: it is a verbatim, committed copy of the bundle built in `zoldoria-design`, replaced only by the sync script.
- Consult `zoldoria-hq` for product requirements, architecture decisions, and standards.

## Design tokens

- Design values are owned by `zoldoria-design`; this repository defines none. Change a value there, rebuild, and sync; never edit `packages/design-tokens/generated/` or `SOURCE.md` by hand.
- Import tokens through the package (`@zoldoria/design-tokens/tokens.css`, `/tailwind.css`, `/fonts.css`), never from a checkout of the design repository. The private design repository is never a dependency and CI never needs access to it.
- Use semantic roles only (`text-ink-muted`, `bg-surface`, `var(--zld-color-text-muted)`). Raw color scale steps, hex literals, and Tailwind palette colors (`bg-slate-900`, `text-black`) are defects in application and component code.
- The theme contract (HQ ADR-0004) is `html[data-theme="light"|"dark"]`, storage key `zld-theme`, and the system preference when no choice is stored, applied before first paint. Do not introduce a class-based or media-query-only theme mechanism.
- shadcn/ui variables come from `@zoldoria/design-tokens/tailwind.css`; never let a tool rewrite them.

## Shared tooling configuration

- Extend TypeScript projects from `@zoldoria/config/typescript/base.json`; add only app- or package-specific compiler options in the local `tsconfig.json`.
- Import the shared ESLint flat configuration from `@zoldoria/config/eslint` in each package's `eslint.config.js`.
- Use the repository-root Prettier configuration and EditorConfig; avoid package-specific formatting rules unless a documented need exists.
- Keep shared tooling changes centralized in `packages/config` and update consuming packages deliberately.

## Validation

Run from the repository root before committing: `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, and `pnpm build`. `pnpm check` runs lint, typecheck, and tests together.

- Next.js applications run `next typegen` before `tsc --noEmit`, because route types such as `LayoutProps` are generated under `.next/types` and do not exist on a clean checkout.
- The `overrides` in `pnpm-workspace.yaml` widen the `eslint` peer range of three plugins bundled by `eslint-config-next`. They are compatible with ESLint 10 but have not declared it yet; keep the overrides narrow and remove each one once its plugin declares ESLint 10.
- After changing dependencies, `pnpm peers check`, `pnpm audit deprecations`, and `pnpm audit` must report no issues.
