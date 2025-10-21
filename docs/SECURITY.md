# 🔒 Security Architecture Guide

## Overview

This document outlines the comprehensive security architecture implemented in the Nuxt 4 Starter Template, designed to provide enterprise-grade security while maintaining developer productivity.

## 🏗️ Security Architecture

### Multi-Layer Security Approach

```
┌─────────────────────────────────────────────┐
│              Client Layer                   │
│  - Input validation & sanitization         │
│  - CSRF protection                         │
└─────────────────┬───────────────────────────┘
                  │
      ┌───────────┴───────────┐
      │                       │
┌─────▼──────────┐   ┌────────▼─────────┐
│ Route Middleware│   │  API Middleware  │
│  - Page auth    │   │  - Auto auth     │
│  - Public routes│   │  - Rate limiting │
│  - Redirects    │   │  - Security headers│
└─────┬──────────┘   └────────┬─────────┘
      │                       │
      └───────────┬───────────┘
                  │
      ┌───────────┴───────────┐
      │                       │
┌─────▼──────────┐   ┌────────▼─────────┐
│  Auth System   │   │  Database Layer  │
│  - Better Auth │   │  - Row Level     │
│  - Session mgmt│   │    Security      │
│  - Password    │   │  - Input sanit.  │
└────────────────┘   └──────────────────┘
```

## 🔧 Security Components

### 1. Centralized Security Configuration

**File**: `config/security.ts`

```typescript
export const SECURITY_CONFIG = {
  // Public routes and API endpoints
  publicRoutes: ['/', '/login', '/signup', '/forgot-password', '/reset-password'],
  publicApiRoutes: ['/api/auth/*'],

  // Rate limiting
  rateLimiting: {
    enabled: true,
    maxRequests: 100,
    windowMs: 15 * 60 * 1000, // 15 minutes
  },

  // Security headers
  securityHeaders: {
    enabled: true,
    hsts: true,
    noSniff: true,
    xssProtection: true,
  },
};
```

### 2. Server Security Middleware

**File**: `server/middleware/security.ts`

```typescript
// Automatic API protection
export default defineEventHandler(async (event) => {
  // Rate limiting check
  if (isRateLimited(clientIP)) {
    throw createError({ statusCode: 429, statusMessage: 'Too Many Requests' });
  }

  // Skip auth for public routes
  if (isPublicApiRoute(url)) {
    addSecurityHeaders(event);
    return;
  }

  // Automatic authentication
  const session = await auth.api.getSession(event);
  if (!session?.user?.id) {
    throw new UnauthorizedError('Authentication required');
  }

  // Add user context
  event.context.user = session.user;
});
```

### 3. Authentication Guards

**File**: `utils/security/guards.ts`

```typescript
// Developer-friendly security decorators
export const requireAuth = (handler: any) => {
  return defineEventHandler(async (event) => {
    // Auth check happens automatically
    const userId = event.context.user.id;
    return handler(event);
  });
};

// Usage in API endpoints
export default requireAuth(defineEventHandler(async (event) => {
  // Focus on business logic, auth already handled
  const userId = event.context.user.id;
}));
```

## 🛡️ Security Features

### Automatic API Protection

All API endpoints are automatically protected:

```typescript
// ❌ Before: Manual auth check in every endpoint
export default defineEventHandler(async (event) => {
  const session = await auth.api.getSession(event);
  if (!session?.user?.id) {
    throw new UnauthorizedError('Authentication required');
  }
  // Business logic...
});

// ✅ After: Automatic protection
export default requireAuth(defineEventHandler(async (event) => {
  // Auth already checked, focus on business logic
  const userId = event.context.user.id;
}));
```

### Rate Limiting

Configurable rate limiting with audit logging:

```typescript
// Automatic rate limiting
function isRateLimited(ip: string): boolean {
  const clientData = rateLimitStore.get(ip);
  if (clientData?.count >= maxRequests) {
    logger.warn('Rate limit exceeded', { ip, count: clientData.count });
    return true;
  }
  return false;
}
```

### Security Headers

Automatic security headers on all responses:

```typescript
// HSTS, XSS Protection, Content-Type, Frame Options, etc.
headers.setHeader('Strict-Transport-Security', 'max-age=31536000');
headers.setHeader('X-Content-Type-Options', 'nosniff');
headers.setHeader('X-Frame-Options', 'DENY');
```

### Audit Logging

Comprehensive security event logging:

```typescript
// Authentication events
logger.info('Authentication successful', { userId, url, ip });

// Security violations
logger.warn('Unauthorized access attempt', { url, ip });

// Rate limiting
logger.warn('Rate limit exceeded', { ip, count });
```

## 🔐 Authentication System

### Better Auth Integration

Secure session management with multiple providers:

```typescript
// Email/Password authentication
emailAndPassword: {
  enabled: true,
  requireEmailVerification: false,
  sendResetPassword: async ({ user, url }) => {
    // Secure password reset via Resend
  },
},
```

### Session Security

```typescript
session: {
  cookieCache: {
    enabled: true,
    maxAge: 5 * 60, // 5 minutes
  },
},
```

## 🛠️ Developer Experience

### Security Decorators

```typescript
// Require authentication
export default requireAuth(defineEventHandler(handler));

// Require specific role (future-ready)
export default requireRole('admin')(defineEventHandler(handler));

// Optional authentication
export default withOptionalAuth(defineEventHandler(handler));
```

### Configuration-Driven Security

```typescript
// Easy to modify security settings
export const SECURITY_CONFIG = {
  rateLimiting: {
    enabled: true,        // Turn on/off rate limiting
    maxRequests: 100,     // Adjust limits
  },
  cors: {
    enabled: true,        // Enable/disable CORS
    origin: [...],        // Configure allowed origins
  },
};
```

## 📊 Security Monitoring

### Audit Events

The system logs these security events:

- **Authentication Success/Failure**
- **API Access** (all endpoints)
- **Rate Limit Violations**
- **Unauthorized Access Attempts**
- **Security Policy Violations**

### Log Levels

```typescript
// Development: Detailed logging
logger.debug('API Access', { url, method, ip });

// Production: Security events only
logger.info('Authentication successful', { userId });
logger.warn('Rate limit exceeded', { ip });
logger.error('Security violation', { details });
```

## 🔒 Security Best Practices

### 1. Defense in Depth

Multiple security layers:
- Route middleware for pages
- Server middleware for APIs
- Database-level security
- Input validation and sanitization

### 2. Fail-Safe Defaults

- All API endpoints protected by default
- Public routes explicitly defined
- Security headers enabled by default
- Rate limiting active by default

### 3. Audit Compliance

- Comprehensive security logging
- User action tracking
- Security event monitoring
- Error tracking and alerting

## 🚀 Deployment Security

### Environment Variables

```env
# Production security settings
NODE_ENV=production
AUTH_SECRET=strong-production-secret
DATABASE_URL=secure-database-connection

# Security headers
SECURITY_HEADERS=true
RATE_LIMITING=true
```

### SSL/TLS Configuration

```nginx
# Nginx SSL configuration
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options DENY always;
}
```

## 🔧 Security Configuration

### Rate Limiting Settings

```typescript
rateLimiting: {
  enabled: true,           // Master switch
  maxRequests: 100,        // Requests per window
  windowMs: 15 * 60 * 1000, // 15-minute window
  skipSuccessfulRequests: false,
  skipFailedRequests: false,
}
```

### CORS Configuration

```typescript
cors: {
  enabled: true,
  origin: [
    'https://yourdomain.com',     // Production
    'http://localhost:3006',      // Development
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}
```

## 📈 Security Metrics

### Monitoring Endpoints

```typescript
// Health check endpoint
GET /api/health
{
  "status": "healthy",
  "uptime": "1d 2h 30m",
  "database": "connected",
  "security": {
    "rateLimiting": true,
    "securityHeaders": true,
    "auditLogging": true
  }
}
```

### Security Dashboard (Future)

- Real-time security events
- Rate limiting statistics
- Failed authentication attempts
- Security violations

## 🆘 Security Troubleshooting

### Common Issues

#### 1. Rate Limiting Too Strict

```typescript
// Adjust in config/security.ts
rateLimiting: {
  maxRequests: 200,        // Increase limit
  windowMs: 30 * 60 * 1000, // Longer window
}
```

#### 2. CORS Issues

```typescript
// Add origins in config/security.ts
cors: {
  origin: [
    'https://yourdomain.com',
    'https://app.yourdomain.com',
  ],
}
```

#### 3. Authentication Problems

```typescript
// Check auth configuration
auth: {
  secret: 'strong-secret',           // Must be set
  requireEmailVerification: false,   // Set to false for development
  trustedOrigins: [...],             // Must include your domain
}
```

## 🔮 Future Security Enhancements

### Planned Features

1. **Role-Based Access Control (RBAC)**
   ```typescript
   // Future: Granular permissions
   const user = await requireRole('admin')(handler);
   ```

2. **Advanced Rate Limiting**
   ```typescript
   // Future: Different limits per endpoint
   rateLimiting: {
     '/api/expenses': { maxRequests: 200 },
     '/api/auth': { maxRequests: 10 },
   }
   ```

3. **Security Monitoring Dashboard**
   - Real-time security metrics
   - Automated threat detection
   - Security incident response

4. **Advanced Audit Logging**
   - User behavior analytics
   - Anomaly detection
   - Compliance reporting

## 📋 Security Checklist

### Pre-Deployment
- [ ] Environment variables configured
- [ ] Database credentials secured
- [ ] SSL certificate installed
- [ ] Security headers enabled
- [ ] Rate limiting configured
- [ ] CORS policy set
- [ ] Audit logging enabled

### Post-Deployment
- [ ] Test all authentication flows
- [ ] Verify API protection
- [ ] Check security headers
- [ ] Monitor error logs
- [ ] Test rate limiting
- [ ] Validate CORS settings

## 🆘 Getting Help

### Security Issues
1. Check security logs: `pm2 logs app --lines 100`
2. Verify environment variables
3. Test authentication flows
4. Check rate limiting settings

### Emergency Contacts
- **Security Team**: security@yourcompany.com
- **DevOps Team**: devops@yourcompany.com
- **Emergency**: +1-555-0123

---

**Security Last Updated**: 2025-10-20
**Review Frequency**: Monthly or after security incidents
