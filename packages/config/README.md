# @zoldoria/config

Shared tooling configuration for the Zoldoria Platform monorepo. Applications and packages
extend these configs instead of keeping their own copies, so tooling decisions are made in one
place.

## What it provides

| Export                                  | Purpose                                                                                                                |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `@zoldoria/config/eslint`               | Base ESLint flat configuration: global ignores, `@eslint/js` recommended rules, `typescript-eslint` recommended rules. |
| `@zoldoria/config/typescript/base.json` | Base TypeScript compiler options for every package: strict mode, bundler module resolution, no emit.                   |

## Requirements

- **ESLint 10**, declared as a peer dependency and installed once at the workspace root so every
  package shares a single ESLint instance.
- **TypeScript 6**, also installed at the workspace root.

## Usage

TypeScript: extend the base and add only package-specific options.

```json
{
  "extends": "@zoldoria/config/typescript/base.json",
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "jsx": "preserve"
  }
}
```

ESLint: import the base, then append framework-specific presets and rule overrides.

```js
import zoldoriaConfig from '@zoldoria/config/eslint';

export default [
  ...zoldoriaConfig,
  // package-specific presets and rule overrides
];
```

`apps/web/eslint.config.mjs` shows the complete pattern together with `eslint-config-next`.

## Boundaries

- Shared, product-agnostic settings belong here. Application-specific settings (Next.js, React,
  test frameworks) stay in the consuming package's own config file.
- Change this package deliberately, then re-run lint and typecheck in every consumer. `pnpm lint`
  and `pnpm typecheck` from the repository root cover all of them.
- Peer-range overrides for third-party tooling live in the root `pnpm-workspace.yaml`, with the
  reason documented next to each override.
