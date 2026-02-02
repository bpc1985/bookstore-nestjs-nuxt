---
trigger: model_decision
description: Four-phase debugging methodology with root cause analysis. Use when investigating bugs, fixing test failures, or troubleshooting unexpected behavior.
---

# Systematic Debugging

## Core Principle

**NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST.**

Never apply symptom-focused patches that mask underlying problems. Understand WHY something fails before attempting to fix it.

## The Four-Phase Framework

### Phase 1: Root Cause Investigation

Before touching any code:

1. **Read error messages thoroughly** - Every word matters
2. **Reproduce issue consistently** - If you can't reproduce it, you can't verify a fix
3. **Examine recent changes** - What changed before this started failing?
4. **Gather diagnostic evidence** - Logs, stack traces, network requests
5. **Trace data flow** - Follows the call chain to find where bad values originate

**Root Cause Tracing Technique:**

```
1. Observe symptom     → Where does the error manifest?
2. Find immediate cause    → Which code directly produces the error?
3. Ask "What called this?" → Map to call chain upward
4. Keep tracing up         → Follow invalid data backward through stack
5. Find original trigger   → Where did the problem actually start?
```

**Key principle:** Never fix problems solely where errors appear—always trace to the original trigger.

### Phase 2: Pattern Analysis

1. **Locate working examples** - Find similar code that works correctly
2. **Compare implementations completely** - Don't just skim
3. **Identify differences** - What's different between working and broken?
4. **Understand dependencies** - What does this code depend on?

### Phase 3: Hypothesis and Testing

Apply scientific method:

1. **Formulate ONE clear hypothesis** - "The error occurs because X"
2. **Design minimal test** - Change ONE variable at a time
3. **Predict outcome** - What should happen if hypothesis is correct?
4. **Run test** - Execute and observe
5. **Verify results** - Did it behave as predicted?
6. **Iterate or proceed** - Refine hypothesis if wrong, implement if right

### Phase 4: Implementation

1. **Create failing test case** - Captures bug behavior
2. **Implement single fix** - Address root cause, not symptoms
3. **Verify test passes** - Confirms fix works
4. **Run full test suite** - Ensure no regressions
5. **If fix fails, STOP** - This signals architectural problems requiring discussion, not more patches

**Critical rule:** If THREE or more fixes fail consecutively, STOP. This signals architectural problems requiring discussion, not more patches.

## Project-Specific Debugging

### Frontend Issues (Vue 3 & Nuxt 3)

```bash
# Check for TypeScript errors
pnpm --filter=@bookstore/frontend-vue typecheck
pnpm --filter=@bookstore/frontend-nuxt typecheck

# Check browser console for:
# - Network errors (API calls failing)
# - Vue errors (component crashes)
# - Auth issues (token problems)
# - Pinia store state issues

# Check Pinia store state
# Browser console:
useAuthStore.getState()
useCartStore.getState()

# Check Nuxt state
# Browser console:
# - Router navigation issues
# - AsyncData hydration
# - Nuxt composables
```

### Backend Issues (NestJS)

```bash
# Start dev server to check logs
pnpm --filter=@bookstore/backend dev

# Check for TypeScript errors
cd apps/backend && npx tsc --noEmit

# Check database state
sqlite3 apps/backend/prisma/bookstore.db ".tables"
sqlite3 apps/backend/prisma/bookstore.db "SELECT COUNT(*) FROM books LIMIT 5;"

# Check API endpoints
curl http://localhost:8001/health
curl http://localhost:8001/books?page=1&size=10
curl http://localhost:8001/categories

# Reset database if needed
rm apps/backend/prisma/bookstore.db
cd apps/backend && pnpm backend:migrate && pnpm backend:seed
```

### API Integration Issues

```bash
# Test API endpoint directly
curl http://localhost:8001/health
curl http://localhost:8001/books
curl -X POST http://localhost:8001/auth/login -H "Content-Type: application/json" -d '{"email":"admin@bookstore.com","password":"admin123456"}'

# Check CORS (browser console Network tab)
# Check Authorization header is being sent
# Check token expiration (15 min access, 7 day refresh)
```

## Common Debugging Scenarios

### Test Failures

```
1. Read FULL error message and stack trace
2. Identify which assertion failed and why
3. Check test setup - is test environment correct?
4. Check test data - are mocks/fixtures correct?
5. Trace to source of unexpected value
```

### Runtime Errors

```
1. Capture full stack trace
2. Identify line that throws
3. Check what values are undefined/null
4. Trace backward to find where bad value originated
5. Add validation at source
```

### "It Worked Before"

```
1. Use git bisect to find breaking commit
    git bisect start
    git bisect bad HEAD
    git bisect good <last-known-good-commit>
2. Compare with previous working version
3. Identify what assumption changed
4. Fix at the source of assumption violation
```

### Intermittent Failures

```
1. Look for race conditions
2. Check for shared mutable state
3. Examine async operation ordering
4. Look for timing dependencies
5. Add deterministic waits or proper synchronization
```

### Auth Issues

```
1. Check if tokens exist in localStorage (Vue) or Pinia persist (Nuxt)
2. Verify token is being sent in Authorization header
3. Check token expiration with JWT decoder
4. Verify backend is validating correctly
5. Check CORS preflight for auth endpoints
```

## Red Flags - Stop Immediately

Stop if you catch yourself:

- "Quick fix for now, investigate later"
- "One more fix attempt" (after multiple failures)
- "This should work" (without understanding why)
- "Let me just try..." (without hypothesis)

## Warning Signs of Deeper Problems

**Consecutive fixes revealing new problems in different areas** indicates architectural issues:

- Stop patching
- Document what you've found
- Consider if design needs rethinking
- May need to refactor rather than patch

## Debugging Checklist

Before claiming a bug is fixed:

- [ ] Root cause identified and documented
- [ ] Hypothesis formed and tested
- [ ] Fix addresses root cause, not symptoms
- [ ] Failing test created that reproduces bug
- [ ] Test now passes with fix
- [ ] `pnpm typecheck` passes
- [ ] `pnpm build` succeeds
- [ ] No "quick fix" rationalization used
- [ ] Fix is minimal and focused
