# AI Skills

This directory contains specialized knowledge and workflows for working with this bookstore project.

## Available Skills

### [nestjs-authentication.md](./nestjs-authentication.md)
JWT-based authentication implementation in NestJS, including:
- JWT strategy setup with access/refresh tokens
- Global auth guards and custom decorators
- Token management and blacklisting
- Common auth issues and solutions
- Testing auth flows

### [prisma-database.md](./prisma-database.md)
Prisma ORM with SQLite database management, including:
- Schema structure and migrations
- NestJS Prisma service integration
- Transaction handling
- Query optimization and debugging
- Common database issues

### [pinia-state-management.md](./pinia-state-management.md)
Pinia state management patterns for Vue 3/Nuxt 3, including:
- Composition API store structure
- Persistence strategies
- Integration with API clients
- Async actions and error handling
- Testing Pinia stores

### [vue3-development.md](./vue3-development.md)
Vue 3 framework development patterns, including:
- Composition API usage
- Component structure and design
- Props, emits, and slots
- Vue Router integration
- Vue 3 specific directives and lifecycle

### [nuxt3-development.md](./nuxt3-development.md)
Nuxt 3 framework development patterns, including:
- File-based routing
- Composables usage
- Auto-imports configuration
- SSR and hydration handling
- Nuxt plugins and middleware

### [debugging-strategies.md](./debugging-strategies.md)
Systematic debugging approaches for full-stack apps, including:
- Debugging framework (define, reproduce, isolate)
- Frontend debugging (Vue/Nuxt)
- Backend debugging (NestJS/Prisma)
- Common error patterns
- Debugging tools and checklists

## How Skills Work

Skills are **specialized knowledge modules** that provide:
- Technology-specific best practices
- Common patterns and solutions
- Debugging workflows
- Code examples
- Testing approaches

## When to Use Skills

Use skills when you need:
- **Domain expertise**: "How to implement JWT auth in NestJS?"
- **Pattern guidance**: "What's the best way to handle Pinia persistence?"
- **Debugging help**: "My Prisma query isn't returning results"
- **Testing approaches**: "How do I test a Nuxt composable?"

## Skills vs Rules

| Aspect | Skills | Rules |
|--------|--------|--------|
| **Purpose** | Specialized knowledge | Behavioral guidelines |
| **Scope** | Technology-specific | General project patterns |
| **When Applied** | When loaded for task | Always active |
| **Example** | "NestJS auth patterns" | "Be concise in responses" |

## Adding New Skills

To add a new skill:

1. Create `.md` file in this directory
2. Name it descriptively (e.g., `vue-testing.md`)
3. Include:
   - Overview section
   - Implementation patterns
   - Code examples
   - Common issues & solutions
   - Related files reference

## Skill Template

```markdown
# [Skill Name]

## Overview
Brief description of what this skill covers.

## Key Concepts
- Concept 1
- Concept 2
- Concept 3

## Implementation Patterns
### Pattern 1
```typescript
// Code example
```

### Pattern 2
```typescript
// Code example
```

## Common Issues & Solutions

### Issue 1
**Problem**: Description
**Solution**: Code or steps to fix

## Best Practices
1. Practice 1
2. Practice 2
3. Practice 3

## Related Files
- `path/to/relevant/file`
```

## Contributing Skills

Add skills that:
- Fill gaps in existing documentation
- Cover new technologies added to project
- Document patterns used frequently
- Help debug common project issues
