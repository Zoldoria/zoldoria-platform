# Zoldoria Platform

**The shared engineering foundation for products in the Zoldoria ecosystem.**

This repository is the home for product applications, reusable packages, and platform infrastructure. It is designed to let Zoldoria products evolve independently while sharing consistent foundations.

## Goals

- Provide a maintainable foundation for multiple web-based products.
- Reuse design tokens, UI components, and common utilities.
- Keep product-specific logic modular and clearly separated.
- Support reliable testing, builds, and deployment workflows.
- Make it straightforward to add future tools to the ecosystem.

## Planned technology foundation

The initial architecture is expected to use:

- **TypeScript** for application and package code.
- **Next.js and React** for web applications.
- **Tailwind CSS and shadcn/ui** for the UI foundation.
- **pnpm workspaces and Turborepo** for the monorepo.
- **Sharp/libvips** for server-side image processing where appropriate.
- Browser Canvas APIs for suitable client-side image operations.
- **JSZip** for downloadable ZIP bundles.

Supporting services such as a database or background job system will be introduced only when product requirements justify them. Final implementation choices are tracked in [Zoldoria HQ](https://github.com/Zoldoria/zoldoria-hq).

## Planned repository layout

```text
zoldoria-platform/
├── apps/
│   ├── web/                 # Product web applications
│   └── worker/              # Background processing workers, when needed
├── packages/
│   ├── ui/                  # Shared React components
│   ├── design-tokens/       # Colors, typography, spacing, themes
│   ├── core/                # Shared domain and application utilities
│   ├── image-engine/        # Image processing capabilities
│   ├── file-utils/          # File handling and validation
│   ├── contracts/           # Shared types and schemas
│   └── config/              # Shared tooling configuration
├── docs/                    # Platform-specific engineering docs
├── AGENTS.md                # AI coding-agent guidance
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

This is the intended direction. `apps/web` and `packages/config` are in use today; the remaining
package folders are placeholders that will be filled as the products are built.

## Development

The toolchain is pinned in the root `package.json`: **Node.js 26.14.0** and **pnpm 12.29.0**. pnpm
downloads the pinned Node.js runtime on demand, so the only prerequisite is pnpm 12.29.0.

```bash
pnpm install
```

### Workspace tasks

Run these from the repository root. Turborepo runs each task in every package that defines it.

| Command             | Purpose                                                                            |
| ------------------- | ---------------------------------------------------------------------------------- |
| `pnpm dev`          | Start the development servers (`apps/web` serves http://localhost:3000).           |
| `pnpm build`        | Production build of every application.                                             |
| `pnpm lint`         | ESLint across all packages, using the shared configuration from `packages/config`. |
| `pnpm typecheck`    | TypeScript checking (`tsc --noEmit`) across all packages.                          |
| `pnpm test`         | Run the test suites of every package that defines them.                            |
| `pnpm check`        | `pnpm lint && pnpm typecheck && pnpm test`.                                        |
| `pnpm format`       | Format the repository with Prettier.                                               |
| `pnpm format:check` | Verify formatting without writing changes.                                         |

To run a task in a single package, use a filter: `pnpm --filter @zoldoria/web lint`.

## First product: Zoldoria Image Tools

The first planned application will focus on:

- Uploading one or multiple images.
- Resizing, converting, and compressing images.
- Before-and-after previews and quality controls.
- Individual and batch downloads, including ZIP export.
- Responsive layouts and dark mode.

The initial scope will stay focused; additional tools such as cropping, watermarking, metadata inspection, and workflow automation can follow as separate capabilities.

## Architecture principles

1. **Monorepo, modular boundaries:** share foundations without coupling every product to every other product.
2. **Reusable UI:** maintain common design tokens and components in packages.
3. **Choose the right execution environment:** process locally in the browser when practical; use server-side processing for capabilities that need it.
4. **Avoid premature infrastructure:** add databases, queues, and workers when justified by real requirements.
5. **Quality by default:** prioritize accessibility, security, performance, tests, and clear documentation.

## Relationship to Zoldoria HQ

[zoldoria-hq](https://github.com/Zoldoria/zoldoria-hq) is the canonical home for ecosystem vision, product requirements, architecture decisions, standards, and roadmaps. This repository implements those decisions in code.

---

Part of the **Zoldoria** ecosystem.
