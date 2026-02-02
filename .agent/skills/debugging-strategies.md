# Systematic Debugging Skill

## Overview

Methodical debugging strategies for full-stack applications (NestJS backend, Vue/Nuxt frontends, Prisma database).

## Debugging Framework

### 1. Define the Problem

**Before investigating, clearly state:**

```
What is not working?
  - Feature: User login
  - Expected behavior: User logs in and redirected to home
  - Actual behavior: Loading spinner stays, no redirect

When does it happen?
  - Always, or intermittent?
  - Specific browser or environment?

What changed recently?
  - New code, configuration, or dependencies?
```

### 2. Reproduce the Issue

**Steps to reproduce:**
1. Clear browser cache and localStorage
2. Navigate to login page
3. Enter credentials
4. Click "Sign in"
5. Observe behavior

**Consistent reproduction is key to fixing bugs.**

### 3. Check the Basics

**Frontend Debugging:**

```typescript
// 1. Open Browser DevTools (F12)
// 2. Check Console tab for errors
// 3. Check Network tab for failed requests

// 4. Add console.log statements
console.log('Login button clicked')
console.log('Form values:', values)
console.log('Auth state:', authStore.$state)

// 5. Check component state
console.log('isSubmitting:', isSubmitting.value)
console.log('user:', authStore.user)
```

**Backend Debugging:**

```typescript
// 1. Check server logs in terminal
// 2. Check response in Network tab
// 3. Add logging to service

async login(email: string, password: string) {
  console.log('[AuthService] Login attempt:', email)
  console.log('[AuthService] User exists:', !!user)

  const tokens = this.generateTokens(user)
  console.log('[AuthService] Tokens generated:', !!tokens)

  return tokens
}
```

### 4. Isolate the Component

**Break down complex problems:**

```
Login Issue:
  ├─ Is form submitting? ✅
  ├─ Is API called? ✅
  ├─ Does backend receive request? ✅
  ├─ Does backend return success? ❌ 500 error
  └─ Is token saved to store? N/A (backend failed)
```

**Focus on the failing step.**

## Frontend Debugging

### Vue/Nuxt Issues

**Problem: Component not rendering**

```typescript
// 1. Check if component is imported
console.log('Component defined:', MyComponent)

// 2. Check if data is reactive
console.log('Data type:', typeof myData.value)
console.log('Data value:', toRaw(myData.value))

// 3. Check template syntax
// Are there unclosed tags?
// Are variables using .value?
```

**Problem: State not updating**

```typescript
// 1. Verify reactive usage
const count = ref(0)
count.value = 1  // ✅ Works

// ❌ Wrong - Not reactive
const count = { value: 0 }
count.value = 1

// 2. Check computed dependencies
const doubled = computed(() => count.value * 2)
console.log('Doubled:', doubled.value)

// 3. Check if state persists
watch(count, (newVal) => {
  console.log('Count changed:', newVal)
})
```

**Problem: API calls failing**

```typescript
// 1. Check URL
console.log('API URL:', config.public.apiUrl)

// 2. Check request headers
console.log('Request headers:', {
  Authorization: `Bearer ${token}`
})

// 3. Check request body
console.log('Request body:', JSON.stringify(data))

// 4. Check error response
try {
  const response = await fetch(url)
} catch (error: any) {
  console.error('Error:', error.message)
  console.error('Status:', error.status)
  console.error('Body:', await error.text())
}
```

### Network Tab Debugging

```
1. Open DevTools → Network tab
2. Filter by "XHR/fetch"
3. Click failed request
4. Check:
   - Request URL (correct?)
   - Request Method (POST/GET/etc)
   - Request Headers (Authorization included?)
   - Request Body (data correct?)
   - Response Status (200/400/500/etc)
   - Response Body (error message?)
```

## Backend Debugging

### NestJS Issues

**Problem: Controller not receiving request**

```typescript
// 1. Check route mapping
@Get('books')
async findAll() {
  // Verify path matches request
  console.log('GET /books called')
}

// 2. Check route precedence
// More specific routes should come first
@Get('books/:id')  // Matches /books/123
@Get('books/pending')  // Must come before :id

// 3. Check guards
// Is request blocked by auth guard?
console.log('Request passed guards')
```

**Problem: Service returning wrong data**

```typescript
// 1. Check query construction
const books = await this.prisma.book.findMany({
  where: { isDeleted: false }  // Verify filters
})

console.log('Query result:', books)
console.log('Query count:', books.length)

// 2. Check Prisma logs
// Enable: DEBUG="prisma:query" pnpm dev
```

**Problem: Validation errors**

```typescript
// 1. Check DTO structure
export class CreateBookDto {
  @IsString()
  title: string

  @IsNumber()
  price: number
}

// 2. Check request body format
console.log('Request body:', body)

// 3. Check class-validator version
// Ensure decorators are from 'class-validator'
```

### Database Issues

**Problem: Query returns empty results**

```typescript
// 1. Check filters
where: {
  isDeleted: false,  // Correct flag?
  status: 'active'   // Correct enum?
}

// 2. Check data in database
const allBooks = await this.prisma.book.findMany()
console.log('All books:', allBooks.length)

// 3. Use Prisma Studio
npx prisma studio  // Visualize data
```

**Problem: Migration conflicts**

```bash
# Check migration status
npx prisma migrate status

# View last migration
cat prisma/migrations/*/migration.sql

# Reset database (dev only!)
npx prisma migrate reset
```

## Common Error Patterns

### 1. Authentication Errors

```
Error: "Unauthorized"
  ├─ Token expired? → Refresh token
  ├─ Token invalid? → Re-login
  ├─ User not found? → Check user persistence
  └─ Guard blocking? → Check @Public() decorator
```

### 2. CORS Errors

```
Error: "CORS policy: No 'Access-Control-Allow-Origin' header"
  ├─ Check main.ts CORS config
  ├─ Check allowed origins
  └─ Check credentials flag
```

### 3. Hydration Mismatches (Nuxt)

```
Error: "Hydration node mismatch"
  ├─ Check if code runs on server
  ├─ Use <ClientOnly> for client-only code
  └─ Ensure consistent data fetching
```

### 4. Type Errors

```
Error: "Property does not exist on type"
  ├─ Check Prisma client generation (npx prisma generate)
  ├─ Check shared types package
  └─ Check TypeScript config paths
```

## Debugging Tools

### Browser DevTools

```
Console:
  - Logs errors and warnings
  - Can execute JavaScript
  - Check console.log() output

Network:
  - See all HTTP requests
  - Check request/response details
  - Filter by type (XHR, JS, CSS)

Application:
  - Check localStorage/sessionStorage
  - Check cookies
  - Check IndexedDB

Sources:
  - Set breakpoints
  - Step through code
  - Inspect variables
```

### Nuxt DevTools

```
1. Install Nuxt DevTools
2. Click DevTools icon in browser
3. Explore:
   - Routes
   - Components
   - Pinia stores
   - Payload data
```

### Prisma Studio

```bash
# Visual database browser
npx prisma studio

# Access at http://localhost:5555
# View/edit data directly
# Test queries
```

### VS Code Debugger

```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Launch NestJS",
      "runtimeExecutable": "node",
      "runtimeArgs": ["-r", "ts-node/register"],
      "program": "${workspaceFolder}/apps/backend/src/main.ts"
    }
  ]
}
```

## Debugging Checklist

### Frontend

- [ ] Console errors checked
- [ ] Network requests verified
- [ ] Component state logged
- [ ] Reactive variables confirmed
- [ ] API URL correct
- [ ] Request headers include auth
- [ ] Response format matches expectations

### Backend

- [ ] Server logs checked
- [ ] Controller endpoint hit
- [ ] Service method called
- [ ] Database query executed
- [ ] Query results verified
- [ ] Response format correct
- [ ] Guards passed

### Database

- [ ] Prisma schema matches code
- [ ] Client regenerated (npx prisma generate)
- [ ] Migration applied (npx prisma db push)
- [ ] Data exists in database
- [ ] Query filters correct
- [ ] Relationships configured

## Systematic Debugging Flow

```
1. Observe: What exactly is not working?
2. Reproduce: Can you make it happen consistently?
3. Isolate: Which component/service is failing?
4. Verify: Check inputs, state, and data
5. Hypothesize: What could cause this?
6. Test: Change one thing at a time
7. Confirm: Did it fix the issue?
```

## When to Ask for Help

Try debugging for 15-20 minutes before asking. Include:

```
1. What you're trying to do
2. What you expected to happen
3. What actually happened
4. Error messages (full)
5. Steps to reproduce
6. What you've tried so far
```

This context helps others help you faster.

## Related Files

- `.agent/rules/systematic-debugging.md`
- `apps/backend/src/**/*.service.ts`
- `apps/frontend-nuxt/src/**/*.vue`
