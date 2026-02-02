# NestJS Authentication Skill

## Overview

Complete guide for implementing and debugging JWT-based authentication in NestJS applications with refresh tokens.

## Implementation Patterns

### Basic JWT Setup

```typescript
// src/auth/auth.module.ts
import { JwtModule } from '@nestjs/jwt'
import { PassportModule } from '@nestjs/passport'
import { JwtStrategy } from './jwt.strategy'

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: {
        expiresIn: `${process.env.ACCESS_TOKEN_EXPIRE_MINUTES}m`
      }
    }),
    PassportModule
  ],
  providers: [JwtStrategy, AuthService],
  controllers: [AuthController],
  exports: [AuthService]
})
export class AuthModule {}
```

### JWT Strategy

```typescript
// src/auth/jwt.strategy.ts
import { Injectable } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { ConfigService } from '@nestjs/config'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET')
    })
  }

  async validate(payload: any) {
    return { userId: payload.sub }
  }
}
```

### Global Auth Guard

```typescript
// src/app.module.ts
import { APP_GUARD } from '@nestjs/core'
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard'

@Module({
  // ... other config
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard
    }
  ]
})
export class AppModule {}
```

### Custom Decorators

```typescript
// src/common/decorators/public.decorator.ts
import { SetMetadata } from '@nestjs/common'

export const IS_PUBLIC_KEY = 'isPublic'
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true)

// Use in guards
if (context.getHandler() === handler ||
    Reflect.getMetadata(IS_PUBLIC_KEY, context.getHandler())) {
  return true
}
```

## Token Management

### Access Token (Short-lived)
- **Purpose**: API authentication
- **Expiration**: 15 minutes
- **Payload**: `{ sub: userId, type: 'access', iat, exp }`

### Refresh Token (Long-lived)
- **Purpose**: Get new access tokens
- **Expiration**: 7 days
- **Payload**: `{ sub: userId, type: 'refresh', iat, exp }`

### Token Refresh Flow

```typescript
// POST /auth/refresh
async refresh(refreshToken: string) {
  try {
    const payload = this.jwtService.verify(refreshToken)
    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid token type')
    }

    // Check if token is blacklisted
    const blacklisted = await this.prisma.tokenBlacklist.findUnique({
      where: { token: refreshToken }
    })
    if (blacklisted) {
      throw new UnauthorizedException('Token has been revoked')
    }

    // Generate new tokens
    const tokens = this.generateTokens(payload.sub)
    return tokens
  } catch (error) {
    throw new UnauthorizedException('Invalid refresh token')
  }
}
```

### Token Blacklisting (Logout)

```typescript
async logout(refreshToken: string) {
  // Calculate expiration from token
  const payload = this.jwtService.decode(refreshToken)
  const expiresAt = new Date(payload.exp * 1000)

  // Add to blacklist
  await this.prisma.tokenBlacklist.create({
    data: {
      token: refreshToken,
      expiresAt
    }
  })

  // Clean up expired tokens (background job)
  await this.prisma.tokenBlacklist.deleteMany({
    where: { expiresAt: { lt: new Date() } }
  })
}
```

## Common Issues & Solutions

### 1. "Invalid token" Errors

**Symptoms**: Requests fail with 401 after token is issued

**Debug Steps**:
```typescript
// Check token payload
const decoded = jwtService.decode(token)
console.log('Token payload:', decoded)

// Verify token
try {
  jwtService.verify(token)
} catch (error) {
  if (error.name === 'TokenExpiredError') {
    console.log('Token expired')
  } else if (error.name === 'JsonWebTokenError') {
    console.log('Invalid token signature')
  }
}
```

**Solutions**:
- Ensure `JWT_SECRET` matches between token generation and verification
- Check system time sync across servers
- Verify token expiration logic

### 2. CORS Issues with Auth

**Problem**: Preflight OPTIONS requests fail, causing auth errors

**Solution**:
```typescript
// main.ts
app.enableCors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization']
})
```

### 3. User Not Persisted After Login

**Problem**: Login succeeds but subsequent requests fail

**Debug**:
```typescript
// Check if token is being sent
console.log('Auth header:', request.headers.authorization)

// Check JWT strategy validation
async validate(payload: any) {
  console.log('Validating user:', payload.sub)
  const user = await this.usersService.findById(payload.sub)
  if (!user) {
    throw new UnauthorizedException('User not found')
  }
  return user
}
```

## Best Practices

### 1. Token Storage
- **Access tokens**: In-memory (Pinia store with `pinia-plugin-persistedstate`)
- **Refresh tokens**: localStorage with encryption

### 2. Token Rotation
- Always issue new refresh token on refresh
- Invalidate old refresh token

### 3. Security
- Use strong secrets (minimum 32 characters)
- Set appropriate expiration times
- Implement rate limiting on auth endpoints
- Log authentication attempts

### 4. Error Messages
- Don't reveal if user exists on login
- Use generic error messages
- Log detailed errors server-side only

## Environment Variables

```env
JWT_SECRET=your-very-secure-secret-key-min-32-chars
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7
FRONTEND_URL=http://localhost:3002
```

## Testing

```typescript
describe('AuthService', () => {
  let service: AuthService

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [AuthService, PrismaService]
    }).compile()

    service = module.get<AuthService>(AuthService)
  })

  it('should generate valid tokens', async () => {
    const tokens = await service.login(userId, password)
    expect(tokens.access_token).toBeDefined()
    expect(tokens.refresh_token).toBeDefined()

    const decoded = jwtService.decode(tokens.access_token)
    expect(decoded.type).toBe('access')
  })

  it('should refresh tokens', async () => {
    const tokens = await service.refresh(refreshToken)
    expect(tokens.access_token).toBeDefined()
    expect(tokens.refresh_token).toBeDefined()
  })
})
```

## Related Files

- `apps/backend/src/auth/auth.module.ts`
- `apps/backend/src/auth/jwt.strategy.ts`
- `apps/backend/src/auth/guards/jwt-auth.guard.ts`
- `apps/backend/src/auth/services/auth.service.ts`
