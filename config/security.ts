/**
 * Security Configuration
 * Centralized security settings for the application
 */

export const SECURITY_CONFIG = {
  // Public routes that don't need authentication
  publicRoutes: ['/', '/login', '/signup', '/forgot-password', '/reset-password'],

  // Public API endpoints that don't need authentication
  publicApiRoutes: ['/api/auth/*'],

  // Rate limiting configuration
  rateLimiting: {
    enabled: true,
    maxRequests: 100,          // Max requests per window
    windowMs: 15 * 60 * 1000,  // 15 minutes window
    skipSuccessfulRequests: false,
    skipFailedRequests: false,
  },

  // CORS configuration
  cors: {
    enabled: true,
    origin: process.env.NODE_ENV === 'production'
      ? process.env.AUTH_URL || 'https://yourdomain.com'
      : ['http://localhost:3006', 'http://192.168.1.165:3006'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  },

  // Security headers
  securityHeaders: {
    enabled: true,
    hsts: {
      enabled: true,
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
    noSniff: true,
    xssProtection: true,
    contentTypeOptions: true,
  },

  // Session configuration
  session: {
    cookieName: 'better-auth.session_token',
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // 5 minutes
    },
  },

  // Authentication levels
  auth: {
    // All authenticated users are treated as admins for now
    defaultRole: 'admin',
    requireEmailVerification: false,
    passwordResetExpiry: 60 * 60 * 1000, // 1 hour
  },

  // Audit logging
  audit: {
    enabled: true,
    logAuthEvents: true,
    logApiAccess: true,
    logSecurityEvents: true,
    logLevel: 'info',
  },
} as const;

// Helper functions
export const getSecurityConfig = () => SECURITY_CONFIG;

export const isPublicRoute = (route: string): boolean => {
  return SECURITY_CONFIG.publicRoutes.some(publicRoute =>
    route === publicRoute || route.startsWith(publicRoute + '/')
  );
};

export const isPublicApiRoute = (route: string): boolean => {
  return SECURITY_CONFIG.publicApiRoutes.some(publicRoute =>
    route === publicRoute || route.startsWith(publicRoute.replace('*', ''))
  );
};

export const getCorsOrigins = (): string | string[] => {
  return SECURITY_CONFIG.cors.origin;
};

export const isRateLimitingEnabled = (): boolean => {
  return SECURITY_CONFIG.rateLimiting.enabled;
};

export const shouldLogSecurityEvent = (event: string): boolean => {
  switch (event) {
    case 'auth_success':
    case 'auth_failure':
    case 'api_access':
      return SECURITY_CONFIG.audit.logAuthEvents;
    case 'security_violation':
    case 'suspicious_activity':
      return SECURITY_CONFIG.audit.logSecurityEvents;
    default:
      return false;
  }
};

// Security event types
export type SecurityEvent =
  | 'auth_success'
  | 'auth_failure'
  | 'api_access'
  | 'security_violation'
  | 'suspicious_activity'
  | 'rate_limit_exceeded'
  | 'unauthorized_access';
