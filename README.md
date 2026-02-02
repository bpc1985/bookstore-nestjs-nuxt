# Bookstore - Full-Stack E-Commerce Application

A modern bookstore e-commerce application built with a monorepo architecture using Turborepo, featuring a NestJS backend and dual Vue/Nuxt frontends.

## 🏗️ Architecture

This project uses a **monorepo** structure with the following applications:

| App | Tech Stack | Port | Description |
|-----|-----------|-------|-------------|
| **Backend** | NestJS + Prisma + SQLite | 8001 | REST API with JWT authentication |
| **Frontend (Vue)** | Vue 3 + Vite + Pinia | 3001 | Traditional Vue SPA |
| **Frontend (Nuxt)** | Nuxt 3 + Pinia | 3002 | Server-side rendered Vue app |
| **Types** | TypeScript | - | Shared type definitions |

## ✨ Features

### User Features
- **Authentication**: JWT-based login/registration with refresh tokens
- **Product Catalog**: Browse books with search, filters, and categories
- **Shopping Cart**: Real-time cart management
- **Order Management**: Place orders, track status, view history
- **Reviews**: Rate and review books
- **User Profile**: Manage account settings

### Admin Features
- **Dashboard**: Analytics and overview
- **Order Management**: View and update order status
- **Book Management**: CRUD operations for books
- **Category Management**: Manage book categories
- **Review Moderation**: Approve/review pending reviews

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.0.0
- **pnpm** >= 9.0.0
- **SQLite** (included via Prisma)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd bookstore-nestjs-nuxt

# Install dependencies
pnpm install

# Set up the database
pnpm backend:migrate

# Seed sample data (optional)
pnpm backend:seed

# Start all applications
pnpm dev
```

### Development

All apps will start automatically:
- **Backend**: http://localhost:8001
- **Frontend (Vue)**: http://localhost:3001
- **Frontend (Nuxt)**: http://localhost:3002

**Start individual apps:**
```bash
pnpm backend:dev          # NestJS backend only
pnpm frontend-vue:dev     # Vue frontend only
pnpm frontend-nuxt:dev     # Nuxt frontend only
```

## 📁 Project Structure

```
bookstore-nestjs-nuxt/
├── apps/
│   ├── backend/              # NestJS API
│   ├── frontend-vue/        # Vue 3 SPA
│   └── frontend-nuxt/       # Nuxt 3 SSR app
├── packages/
│   └── types/              # Shared TypeScript types
├── package.json             # Root package config
├── pnpm-workspace.yaml      # PNPM workspace config
└── turbo.json              # Turborepo config
```

## 🔐 Test Credentials

After running `pnpm backend:seed`, you can use these credentials:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@bookstore.com` | `admin123456` |
| User | `user@bookstore.com` | `user123456` |

## 📚 Available Scripts

```bash
# Development
pnpm dev                  # Start all apps
pnpm backend:dev          # Start NestJS backend
pnpm frontend-vue:dev     # Start Vue frontend
pnpm frontend-nuxt:dev     # Start Nuxt frontend

# Database
pnpm backend:migrate       # Apply Prisma schema
pnpm backend:seed         # Seed sample data

# Build
pnpm build                # Build all apps
pnpm frontend-vue:build   # Build Vue frontend
pnpm frontend-nuxt:build   # Build Nuxt frontend

# Quality
pnpm lint                 # Lint all apps
pnpm typecheck           # TypeScript check

# Cleanup
pnpm clean               # Remove build artifacts and node_modules
```

## 🛠️ Tech Stack

### Backend
- **Framework**: NestJS 10
- **ORM**: Prisma 7
- **Database**: SQLite
- **Authentication**: JWT (Passport.js)
- **API Documentation**: Swagger/OpenAPI
- **Validation**: class-validator, class-transformer

### Frontend (Vue)
- **Framework**: Vue 3.5
- **Build Tool**: Vite
- **State Management**: Pinia
- **UI Components**: shadcn-vue (Radix Vue primitives)
- **Styling**: Tailwind CSS
- **Icons**: Lucide Vue

### Frontend (Nuxt)
- **Framework**: Nuxt 3.21
- **State Management**: Pinia
- **UI Components**: shadcn-vue (Radix Vue primitives)
- **Styling**: Tailwind CSS 4
- **Icons**: Lucide Vue
- **Form Validation**: VeeValidate + Zod

### Shared
- **Type Safety**: TypeScript 5
- **Package Manager**: pnpm with workspaces
- **Monorepo**: Turborepo

## 📡 API Documentation

When the backend is running, visit **http://localhost:8001/docs** for the interactive Swagger UI documentation.

### Key Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/auth/login` | POST | User login |
| `/auth/register` | POST | User registration |
| `/books` | GET | List books (with pagination) |
| `/books/:id` | GET | Get book details |
| `/cart` | GET | Get user's cart |
| `/orders` | POST | Create order |
| `/admin/orders` | GET | Get all orders (admin) |
| `/admin/analytics` | GET | Get analytics data |

## 🧪 Database

The backend uses **SQLite** with Prisma ORM. The database file is located at:
```
apps/backend/prisma/bookstore.db
```

### Managing Database

```bash
# From apps/backend/ directory
npx prisma studio           # Open database GUI
npx prisma migrate dev      # Create migration
npx prisma generate         # Regenerate client after schema changes
```

## 🔧 Environment Variables

### Backend (`apps/backend/.env`)
```env
DATABASE_URL="file:./bookstore.db"
JWT_SECRET="your-secret-key"
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7
```

### Frontend Vue (`apps/frontend-vue/.env`)
```env
VITE_API_URL=http://localhost:8001
```

### Frontend Nuxt (`apps/frontend-nuxt/.env`)
```env
NUXT_PUBLIC_API_URL=http://localhost:8001
```

## 🧩 Adding Components

The project uses **shadcn-vue** components. To add new components:

```bash
# Vue frontend
cd apps/frontend-vue && npx shadcn-vue@latest add <component-name>

# Nuxt frontend
cd apps/frontend-nuxt && npx shadcn-nuxt@latest add <component-name>
```

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request
