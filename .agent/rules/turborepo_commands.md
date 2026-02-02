---
trigger: model_decision
description: Run commands in Turborepo monorepo using pnpm workspaces
---

# Turborepo Commands

## Core Principle

**Always run commands from the repository root.** Do NOT `cd` into package directories.

## Package Names

| Directory | Package Name |
|-----------|--------------|
| `apps/backend` | `@bookstore/backend` |
| `apps/frontend-vue` | `@bookstore/frontend-vue` |
| `apps/frontend-nuxt` | `@bookstore/frontend-nuxt` |
| `packages/types` | `@bookstore/types` |

## Common Commands

### Development

```bash
# Start all apps
pnpm dev

# Start specific app
pnpm backend:dev              # NestJS at localhost:8001
pnpm frontend-vue:dev         # Vue at localhost:3001
pnpm frontend-nuxt:dev        # Nuxt at localhost:3002
```

### Database (Backend)

```bash
# Apply Prisma schema
pnpm backend:migrate

# Seed database with sample data
pnpm backend:seed
```

### Build & Quality

```bash
# Build all
pnpm build

# Build specific package
pnpm --filter=@bookstore/backend build
pnpm --filter=@bookstore/frontend-vue build
pnpm --filter=@bookstore/frontend-nuxt build

# Type check all
pnpm typecheck

# Type check specific package
pnpm --filter=@bookstore/backend typecheck
pnpm --filter=@bookstore/frontend-vue typecheck
pnpm --filter=@bookstore/frontend-nuxt typecheck

# Lint all
pnpm lint

# Lint specific package
pnpm --filter=@bookstore/frontend-vue lint
pnpm --filter=@bookstore/frontend-nuxt lint

# Clean build artifacts
pnpm clean
```

### Dependencies

```bash
# Add dependency to specific package
pnpm --filter=@bookstore/frontend-vue add <package>

# Add dev dependency to specific package
pnpm --filter=@bookstore/frontend-vue add -D <package>

# Add dependency to types package
pnpm --filter=@bookstore/types add <package>

# Add to root (for tooling)
pnpm add -w <package>
```

### Cleanup

```bash
# Remove all build artifacts and node_modules
pnpm clean

# Nuclear option - remove everything and reinstall
pnpm clean && pnpm install
```

## Filter Syntax

The `--filter` flag targets specific packages:

```bash
# By package name
pnpm --filter=@bookstore/backend <command>
pnpm --filter=@bookstore/frontend-vue <command>
pnpm --filter=@bookstore/frontend-nuxt <command>

# By directory
pnpm --filter=./apps/backend <command>
pnpm --filter=./apps/frontend-vue <command>
pnpm --filter=./apps/frontend-nuxt <command>

# Multiple packages
pnpm --filter=@bookstore/backend --filter=@bookstore/types <command>

# All packages matching pattern
pnpm --filter="@bookstore/*" <command>
```

## Turbo-Specific Commands

```bash
# Run with verbose output
pnpm turbo run build --verbosity=2

# Run without cache
pnpm turbo run build --force

# See what would run (dry run)
pnpm turbo run build --dry-run
```

## Common Mistakes

| Wrong | Correct |
|--------|---------|
| `cd apps/backend && pnpm dev` | `pnpm backend:dev` |
| `cd apps/frontend-vue && pnpm dev` | `pnpm frontend-vue:dev` |
| `npm install` | `pnpm install` |
| `pnpm add react` (in frontend-vue) | `pnpm --filter=@bookstore/frontend-vue add react` |
| `cd apps/backend && pnpm seed` | `pnpm backend:seed` |
| `pnpm add -D <package>` (in subdirectory) | `pnpm --filter=@bookstore/<package> add -D <package>` |
