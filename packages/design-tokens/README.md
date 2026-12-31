# @zoldoria/design-tokens

The platform's copy of the generated Zoldoria design token bundle: CSS custom properties, the Tailwind CSS v4 and shadcn/ui mappings, resolved JSON, the web fonts with their licenses, and the manifest that identifies the source revision. The package defines no token value, has no build step, and has no dependencies.

Design values are owned by `zoldoria-design` (HQ ADR-0002). That repository is private and is never installed; this package holds a verbatim copy of its generated bundle, synced by script (HQ ADR-0003). Nothing in `generated/` is edited by hand.

## Exports

| Export                                  | Contents                                                                                                                                                                                        |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@zoldoria/design-tokens/tokens.css`    | `--zld-*` custom properties: light on `:root`, dark on `[data-theme="dark"]`, each with `color-scheme`. Semantic roles plus the non-color scales; no raw color scales                           |
| `@zoldoria/design-tokens/tailwind.css`  | The `dark` variant for `html[data-theme="dark"]`, Tailwind utilities (`bg-canvas`, `text-ink`, `border-line`, `bg-primary`, `shadow-overlay`, …), the shadcn/ui utility names and CSS variables |
| `@zoldoria/design-tokens/fonts.css`     | `@font-face` rules for Bricolage Grotesque, Hanken Grotesk, JetBrains Mono and Vazirmatn (`font-display: swap`)                                                                                 |
| `@zoldoria/design-tokens/fonts/*`       | The woff2 files and `fonts/licenses/*` (SIL Open Font License 1.1)                                                                                                                              |
| `@zoldoria/design-tokens/tokens.json`   | Resolved values as `{ $version, $meta, primitives, shared, light, dark }` for JavaScript consumers                                                                                              |
| `@zoldoria/design-tokens/MANIFEST.json` | Bundle version, revision stamp, and the SHA-256 of every file                                                                                                                                   |

`generated/primitives.css` (raw color scales, theme authoring only) is part of the bundle but not exported: products reach color through semantic roles only.

## Using the tokens

`apps/web/app/globals.css` shows the complete setup:

```css
@import 'tailwindcss';
@import '@zoldoria/design-tokens/tokens.css';
@import '@zoldoria/design-tokens/tailwind.css';
@import '@zoldoria/design-tokens/fonts.css';
```

Then set the theme before first paint. The theme contract (HQ ADR-0004) is `html[data-theme="light"|"dark"]`, the storage key `zld-theme`, and the system preference when no choice is stored; `apps/web/app/layout.tsx` implements it with an inline script in `<head>` and `suppressHydrationWarning` on `<html>`.

Rules for application and component code:

- Use semantic roles (`var(--zld-color-text-muted)`, `text-ink-muted`, `bg-surface`) and never a raw color scale step or a hex literal.
- Non-color scales may be used directly (`var(--zld-space-16)`, `var(--zld-control-height-md)`). Tailwind's default 4px spacing scale matches `space.*`.
- Components never check the theme; the tokens resolve it.
- Do not add a second theme mechanism. A library such as `next-themes` is acceptable only if it sets the same attribute and uses the same storage key.
- shadcn/ui components receive their variables from `tailwind.css`. Create `components.json` by hand and never let `shadcn init` rewrite the design-owned variables in `globals.css`.

## Updating the bundle

A maintainer with access to `zoldoria-design` performs the sync; CI and other contributors never need that access.

```bash
# 1. In a clean checkout of zoldoria-design at the intended revision:
pnpm build && pnpm test && pnpm test:bundle

# 2. In the platform, pointing at that checkout:
ZOLDORIA_DESIGN_PATH=../zoldoria-design pnpm --filter @zoldoria/design-tokens sync

# 3. Verify, then commit generated/, SOURCE.md and package.json together:
pnpm --filter @zoldoria/design-tokens test
```

The sync script refuses to copy from a design checkout that has uncommitted changes, whose `dist/` was not built from its current `HEAD`, or whose bundle is stamped `uncommitted`. It mirrors the bundle version into this package's `version` and rewrites `SOURCE.md` with the source tree and revision.

## Verifying the copy

`pnpm test` in this package (part of `pnpm test` at the repository root) checks, without access to the design repository:

- every file matches its SHA-256 and size in `MANIFEST.json`, and nothing listed is missing;
- the bundle is stamped with a committed design revision, and `package.json` mirrors the bundle version;
- every export resolves to an existing file;
- `tokens.css` defines both themes with their `color-scheme` and exports no raw color scale;
- every `--zld-*` variable that `tailwind.css` references is defined by `tokens.css`, and the `dark` variant follows `data-theme`.

## Contents

```
package.json        name, exports, version (mirrors the bundle version), scripts
generated/          verbatim copy of zoldoria-design dist/; never edited (ignored by Prettier)
SOURCE.md           written by the sync script: source tree, revision, bundle version
scripts/sync-tokens.mjs    copies the bundle from a design checkout
scripts/verify-bundle.mjs  the consistency check (node --test, no dependencies)
```
