# Agent Rules Reference

This directory contains development guidelines and standards for the Bookstore project.

## Project Stack

### Backend
- **Framework**: NestJS 10
- **ORM**: Prisma 7.3.0 with better-sqlite3 adapter
- **Database**: SQLite (file:./prisma/bookstore.db)
- **Location**: `apps/backend/`

### Frontend (Vue 3)
- **Framework**: Vue 3 with Vite
- **UI Components**: shadcn-vue with Radix Vue primitives
- **State Management**: Pinia with persist plugin
- **Location**: `apps/frontend-vue`

### Frontend (Nuxt 3)
- **Framework**: Nuxt 3
- **UI Components**: shadcn-vue (ported from shadcn-vue-next)
- **State Management**: Pinia with persist plugin
- **Location**: `apps/frontend-nuxt`

### Shared
- **Package**: `packages/types/`
- **Type Definitions**: Shared TypeScript interfaces (User, Book, Order, Category, etc.)

## Rule Files

| File | Purpose |
|------|---------|
| `check_code_quality.md` | Pre-commit quality checks (typecheck, lint, build) |
| `develop_nestjs_backend.md` | NestJS backend development patterns |
| `develop_nuxt3_frontend.md` | Nuxt 3 frontend development patterns |
| `develop_vue3_frontend.md` | Vue 3 frontend development patterns |
| `systematic_debugging.md` | Four-phase debugging methodology |
| `turborepo_commands.md` | Turborepo monorepo command reference |
| `typescript_standards.md` | TypeScript coding standards and type safety |

## Quick Reference

### Backend Commands

```bash
pnpm backend:dev              # Start NestJS server
pnpm backend:seed             # Seed database
pnpm backend:migrate           # Apply Prisma schema
```

### Frontend Commands (Vue)

```bash
pnpm frontend-vue:dev         # Start Vue dev server
pnpm frontend-vue:build        # Build Vue for production
```

### Frontend Commands (Nuxt)

```bash
pnpm frontend-nuxt:dev        # Start Nuxt dev server
pnpm frontend-nuxt:build        # Build Nuxt for production
```

### Common Commands

```bash
# From repository root
pnpm dev                        # Start all apps
pnpm build                      # Build all apps
pnpm typecheck                   # TypeScript check all apps
pnpm lint                        # Lint all apps
pnpm clean                       # Remove build artifacts and node_modules
```

## Important Notes

- **Always run commands from repository root** using `pnpm` scripts, not by `cd`-ing into package directories
- **Package names** have been updated from `backend-nestjs` to `backend`
- **Database**: Prisma 7.3.0 uses the new adapter pattern with `@prisma/adapter-better-sqlite3`
- **Port**: Backend runs on port 8001, Vue on port 3001, Nuxt on port 3002
- **API Docs**: Swagger UI available at http://localhost:8001/docs

## Tech-Specific Guidelines

For detailed patterns and best practices, see the individual rule files listed above.
