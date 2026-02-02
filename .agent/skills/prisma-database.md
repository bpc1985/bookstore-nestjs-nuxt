# Prisma Database Management Skill

## Overview

Comprehensive guide for managing Prisma ORM with SQLite, including schema changes, migrations, and debugging.

## Schema Management

### Schema Structure

```prisma
// prisma/schema.prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  password  String
  role      String   @default("user")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  orders    Order[]
  reviews    Review[]
}
```

### Schema Change Workflow

```bash
# 1. Edit schema.prisma
# 2. Apply changes to database
npx prisma db push

# 3. Regenerate Prisma Client
npx prisma generate

# 4. Restart dev server
```

### Migration Workflow (Production)

```bash
# 1. Create migration
npx prisma migrate dev --name add_user_preferences

# 2. Apply migration to database
npx prisma migrate deploy

# 3. Generate client
npx prisma generate
```

## Common Patterns

### Soft Deletes

```prisma
model Book {
  id        Int     @id @default(autoincrement())
  title     String
  price     Decimal
  isDeleted Boolean @default(false) @map("is_deleted")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("books")
}
```

### Many-to-Many Relationships

```prisma
model Book {
  id         Int    @id @default(autoincrement())
  title      String
  categories Category[]
}

model Category {
  id    Int    @id @default(autoincrement())
  name  String  @unique
  books Book[]
}

model BookCategory {
  bookId     Int
  categoryId Int
  book       Book     @relation(fields: [bookId], references: [id])
  category   Category @relation(fields: [categoryId], references: [id])

  @@id([bookId, categoryId])
}
```

### Timestamps with Custom Names

```prisma
model Order {
  id        Int      @id @default(autoincrement())
  total     Decimal
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("orders")
}
```

## NestJS Integration

### Prisma Service Wrapper

```typescript
// src/prisma/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'

@Injectable()
export class PrismaService extends PrismaClient
  implements OnModuleInit, OnModuleDestroy {

  async onModuleInit() {
    await this.$connect()
  }

  async onModuleDestroy() {
    await this.$disconnect()
  }
}
```

### Using Prisma in Services

```typescript
// src/books/books.service.ts
import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { Book } from '@prisma/client'

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<Book[]> {
    return this.prisma.book.findMany({
      where: { isDeleted: false }
    })
  }

  async findOne(id: number): Promise<Book> {
    return this.prisma.book.findUnique({
      where: { id },
      include: { categories: true }
    })
  }

  async create(data: CreateBookDto): Promise<Book> {
    return this.prisma.book.create({
      data: {
        ...data,
        categories: {
          connect: data.categoryIds.map(id => ({ id }))
        }
      }
    })
  }
}
```

## Transactions

### Atomic Operations

```typescript
// For operations that must succeed or fail together
async createOrder(userId: number, items: OrderItem[]) {
  return this.prisma.$transaction(async (tx) => {
    // Deduct stock
    for (const item of items) {
      const book = await tx.book.findUnique({
        where: { id: item.bookId }
      })
      if (!book || book.stock < item.quantity) {
        throw new Error('Insufficient stock')
      }
      await tx.book.update({
        where: { id: item.bookId },
        data: { stock: book.stock - item.quantity }
      })
    }

    // Create order
    const order = await tx.order.create({
      data: {
        userId,
        items: {
          create: items
        }
      }
    })

    return order
  })
}
```

## Common Issues & Solutions

### 1. "Prisma Client is not generated"

**Symptoms**: `Error: @prisma/client did not initialize yet`

**Solution**:
```bash
# Regenerate Prisma Client
npx prisma generate

# If using Docker/monorepo, ensure paths are correct
# Check schema.prisma has correct datasource
```

### 2. Migration Conflicts

**Symptoms**: `Error: P3006: Migration failed to apply`

**Debug Steps**:
```bash
# View migration history
npx prisma migrate status

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Or create new baseline migration
npx prisma migrate resolve --applied <migration-name>
```

### 3. Relation Queries Not Working

**Problem**: Related data returns as null or undefined

**Solution**:
```typescript
// Include relations
const books = await prisma.book.findMany({
  include: {
    categories: true,  // Include related Category
    reviews: true
  }
})

// Or select specific fields
const books = await prisma.book.findMany({
  select: {
    id: true,
    title: true,
    categories: {
      select: { name: true }
    }
  }
})
```

### 4. DateTime Issues

**Problem**: Timezone or format issues with dates

**Solution**:
```typescript
// Store dates as UTC
const now = new Date().toISOString()

// Or use database default timestamps
model Order {
  createdAt DateTime @default(now())  // Uses database time
}
```

## Debugging

### Prisma Debug Mode

```bash
# Enable debug logging
DEBUG="prisma:engine" pnpm backend:dev

# Or in environment variables
DEBUG="prisma:*" node dist/main.js
```

### Query Logging

```typescript
// Log all queries
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({
  log: [
    { level: 'query', emit: 'event' },
    { level: 'error', emit: 'stdout' }
  ]
})

prisma.$on('query' as any, (e: any) => {
  console.log('Query: ' + e.query)
  console.log('Params: ' + e.params)
  console.log('Duration: ' + e.duration + 'ms')
})
```

### Database Browser

```bash
# Open Prisma Studio
npx prisma studio

# Access at http://localhost:5555
```

## Performance Tips

### 1. Use Indexes

```prisma
model Order {
  id       Int      @id @default(autoincrement())
  userId   Int
  status   String
  createdAt DateTime @default(now())

  @@index([userId, status])
  @@index([createdAt])
}
```

### 2. Pagination

```typescript
// Avoid fetching all records
const books = await prisma.book.findMany({
  skip: (page - 1) * size,
  take: size,
  orderBy: { createdAt: 'desc' }
})

// Get total count
const total = await prisma.book.count()
```

### 3. Select Only Needed Fields

```typescript
// Bad: Fetches all columns
const book = await prisma.book.findUnique({ where: { id } })

// Good: Only fetch needed fields
const book = await prisma.book.findUnique({
  where: { id },
  select: { id: true, title: true, price: true }
})
```

## Best Practices

### 1. Schema Design
- Use descriptive field names
- Add indexes on frequently queried fields
- Use appropriate field types
- Add `@default(now())` for timestamps

### 2. Data Integrity
- Use `@unique` constraints
- Add foreign key relations explicitly
- Use enums for fixed values (e.g., status)

### 3. Type Safety
- Import types from `@prisma/client`
- Use generated types in DTOs
- Leverage TypeScript for query builders

### 4. Database Size
- SQLite works for development and small apps
- Consider PostgreSQL for production with high traffic
- Optimize queries before scaling

## Environment Variables

```env
# prisma/.env (or root .env)
DATABASE_URL="file:./bookstore.db"
```

## Related Files

- `apps/backend/prisma/schema.prisma`
- `apps/backend/prisma/seed.ts`
- `apps/backend/src/prisma/prisma.service.ts`
