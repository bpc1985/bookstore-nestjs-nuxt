---
trigger: model_decision
description: Design and implement NestJS backend endpoints following to layered architecture pattern
---

# NestJS Backend Development

## Architecture Pattern

Follow to layered architecture: **Controller → Service → PrismaService → SQLite**

```
src/
├── main.ts                   # Entry point, Swagger at /docs
├── app.module.ts             # Root module with global guards/filters
├── prisma/                   # PrismaService wrapper for database access
├── common/
│   ├── decorators/         # @Public(), @CurrentUser(), @Roles()
│   ├── guards/             # JwtAuthGuard (global), RolesGuard (global)
│   ├── filters/            # Global HTTP exception filter
│   └── dto/                # PaginatedResponse<T>
└── [feature]/                # auth, users, books, categories, cart, orders, payments, reviews, admin
    ├── [feature].module.ts
    ├── [feature].controller.ts
    ├── [feature].service.ts
    └── dto/
```

**Request flow:** HTTP → Guards → Controller → Service → PrismaService → SQLite

## Creating a New Endpoint

### 1. Define DTOs (`src/[feature]/dto/`)

```typescript
// Create DTO
import { IsString, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBookDto {
  @ApiProperty({ example: 'The Great Gatsby' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'F. Scott Fitzgerald' })
  @IsString()
  author: string;

  @ApiProperty({ example: '9780743273565' })
  @IsString()
  isbn: string;

  @ApiProperty({ example: 14.99 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 'Fiction, Science Fiction' })
  @IsArray()
  @IsString({ each: true })
  category_ids: number[];
}

// Response DTO
import { PaginatedResponse } from '../../common/dto/pagination.dto';

export class BookListResponse extends PaginatedResponse {
  @ApiProperty({ type: [BookListItem] })
  items: BookListItem[];
}
```

**Naming convention:** `{Resource}Create`, `{Resource}Update`, `{Resource}Response`

### 2. Create Service (`src/[feature]/[feature].service.ts`)

```typescript
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBookDto, UpdateBookDto } from './dto/book.dto';

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateBookDto) {
    // Check for duplicates
    const existing = await this.prisma.book.findUnique({
      where: { isbn: dto.isbn },
    });
    if (existing) {
      throw new ConflictException('Book with this ISBN already exists');
    }

    // Create resource
    const { category_ids, ...bookData } = dto;
    const book = await this.prisma.book.create({
      data: {
        ...bookData,
        price: new Prisma.Decimal(dto.price),
        categories: {
          create: category_ids.map((cid) => ({ category_id: cid })),
        },
      },
      include: { categories: { include: { category: true } } },
    });

    return this.formatBook(book);
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findFirst({
      where: { id, is_deleted: false },
      include: { categories: { include: { category: true } } },
    });
    if (!book) throw new NotFoundException('Book not found');
    return this.formatBook(book);
  }
}
```

### 3. Create Controller (`src/[feature]/[feature].controller.ts`)

```typescript
import { Controller, Get, Post, Put, Delete, Body, Param, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { BooksService } from './books.service';
import { CreateBookDto, UpdateBookDto } from './dto/book.dto';

@ApiTags('books')
@Controller('books')
export class BooksController {
  constructor(private booksService: BooksService) {}

  @Get()
  @ApiOperation({ summary: 'List all books' })
  @ApiResponse({ status: 200, type: BookListResponse })
  async findAll(
    @Query('page') page?: string,
    @Query('size') size?: string,
    @Query('category_id') categoryId?: string,
  ) {
    return this.booksService.findAll({ page, size, categoryId });
  }

  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Create a new book' })
  @ApiBearerAuth()
  @ApiResponse({ status: 201, type: BookResponse })
  async create(@Body() dto: CreateBookDto) {
    return this.booksService.create(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get book by ID' })
  @ApiResponse({ status: 200, type: BookResponse })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.findOne(id);
  }
}
```

## Authentication Dependencies

Use appropriate auth decorators from `common/decorators/`:

| Decorator | Use Case |
|------------|----------|
| `@Public()` | Unauthenticated endpoints (register, login) |
| `@Roles('admin')` | Admin-only endpoints |
| `@CurrentUser()` | Inject authenticated user |

## Error Handling

Use built-in NestJS exceptions from `@nestjs/common`:

```typescript
import { NotFoundException, ConflictException, BadRequestException, UnauthorizedException, ForbiddenException } from '@nestjs/common';

// 404 - Resource not found
throw new NotFoundException('Book not found');

// 409 - Already exists
throw new ConflictException('Book with this ISBN already exists');

// 400 - Invalid input
throw new BadRequestException('Invalid category ID');

// 401 - Not authenticated
throw new UnauthorizedException('Invalid credentials');

// 403 - Not authorized
throw new ForbiddenException('Admin access required');
```

## Pagination Pattern

Use the shared `PaginatedResponse` from `common/dto/pagination.dto`:

```typescript
import { PaginatedResponse } from '../../common/dto/pagination.dto';

const [books, total] = await Promise.all([
  this.prisma.book.findMany({ where, orderBy, skip, take }),
  this.prisma.book.count({ where }),
]);

return PaginatedResponse.create(
  items,
  total,
  page: Number(page),
  size: Number(size),
);
```

## Database Patterns

### Async Operations

All database operations go through PrismaService which uses PrismaClient.

### Transactions

Use `prisma.$transaction()` for atomic operations:

```typescript
async createOrderFromCart(userId: number, cartItems: CartItem[]) {
  return this.prisma.$transaction(async (tx) => {
    // Check stock and deduct atomically
    for (const item of cartItems) {
      const book = await tx.book.findUnique({
        where: { id: item.book_id },
      });

      if (!book || book.stock_quantity < item.quantity) {
        throw new BadRequestException(`Insufficient stock for ${book.title}`);
      }

      await tx.book.update({
        where: { id: book.id },
        data: { stock_quantity: { decrement: item.quantity } },
      });
    }

    // Create order
    const order = await tx.order.create({
      data: {
        user_id: userId,
        total_amount: calculateTotal(cartItems),
        shipping_address: shippingAddress,
      },
    });

    // Create order items
    await tx.orderItem.createMany({
      data: cartItems.map((item, index) => ({
        order_id: order.id,
        book_id: item.book_id,
        quantity: item.quantity,
        price_at_purchase: book.price,
      })),
    });
  });
}
```

## DTOs & Validation

All input DTOs must use `class-validator` decorators:

```typescript
import { 
  IsString, 
  IsNumber, 
  IsEmail, 
  IsOptional, 
  Min, 
  Max, 
  IsArray, 
  IsEnum,
  IsDateString,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBookDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  author: string;

  @ApiProperty()
  @IsString()
  @Matches(/^[0-9]{13}$/)
  isbn: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ required: false })
  @IsArray()
  @IsNumber()
  @IsOptional()
  category_ids?: number[];
}
```

All DTOs documented with `@ApiProperty()` for Swagger.

## Swagger Documentation

API docs available at http://localhost:8001/docs when server is running.

Add descriptions to endpoints:

```typescript
@ApiOperation({ summary: 'List all books with pagination and filters' })
@ApiOperation({ summary: 'Create a new book (requires admin role)' })
```

## Checklist

Before completing a new endpoint:

- [ ] DTOs defined with proper validation
- [ ] Service implements business logic and raises appropriate exceptions
- [ ] Controller uses correct HTTP methods and status codes
- [ ] Auth decorator applied if endpoint requires authentication
- [ ] DTOs documented with `@ApiProperty()`
- [ ] Pagination implemented for list endpoints
- [ ] Transactions used for multi-step operations
- [ ] Soft delete pattern used (where applicable)
