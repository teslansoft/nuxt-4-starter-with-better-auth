/**
 * Security Middleware
 * Provides automatic API protection, rate limiting, and security headers
 */

import { getSecurityConfig, isPublicApiRoute, shouldLogSecurityEvent } from '../../config/security';
import { logger } from '../../utils/logger';
import { auth } from '../utils/auth';
import { UnauthorizedError, ForbiddenError } from '../utils/validation';

const securityConfig = getSecurityConfig();

// Rate limiting store (in production, use Redis or similar)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

/**
 * Check if request exceeds rate limit
 */
function isRateLimited(ip: string): boolean {
  if (!securityConfig.rateLimiting.enabled) return false;

  const now = Date.now();
  const windowMs = securityConfig.rateLimiting.windowMs;
  const maxRequests = securityConfig.rateLimiting.maxRequests;

  const clientData = rateLimitStore.get(ip);

  if (!clientData || now > clientData.resetTime) {
    // First request or window expired
    rateLimitStore.set(ip, {
      count: 1,
      resetTime: now + windowMs
    });
    return false;
  }

  if (clientData.count >= maxRequests) {
    // Rate limit exceeded
    if (shouldLogSecurityEvent('rate_limit_exceeded')) {
      logger.warn('Rate limit exceeded', { ip, count: clientData.count });
    }
    return true;
  }

  // Increment counter
  clientData.count++;
  rateLimitStore.set(ip, clientData);
  return false;
}

/**
 * Add security headers to response
 */
function addSecurityHeaders(event: any) {
  if (!securityConfig.securityHeaders.enabled) return;

  const headers = event.node.res;

  // HSTS Header
  if (securityConfig.securityHeaders.hsts.enabled) {
    headers.setHeader('Strict-Transport-Security',
      `max-age=${securityConfig.securityHeaders.hsts.maxAge}${securityConfig.securityHeaders.hsts.includeSubDomains ? '; includeSubDomains' : ''}${securityConfig.securityHeaders.hsts.preload ? '; preload' : ''}`
    );
  }

  // X-Content-Type-Options
  if (securityConfig.securityHeaders.contentTypeOptions) {
    headers.setHeader('X-Content-Type-Options', 'nosniff');
  }

  // X-Frame-Options
  headers.setHeader('X-Frame-Options', 'DENY');

  // X-XSS-Protection
  if (securityConfig.securityHeaders.xssProtection) {
    headers.setHeader('X-XSS-Protection', '1; mode=block');
  }

  // Referrer Policy
  headers.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Permissions Policy
  headers.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
}

/**
 * Main security middleware - ONLY for API routes
 */
export default defineEventHandler(async (event) => {
  const url = event.node.req.url || '';

  // CRITICAL: Only apply to API routes
  if (!url.startsWith('/api/')) {
    return;
  }

  // Skip Nuxt internal API routes
  if (url.startsWith('/api/_nuxt/') || url.startsWith('/api/__nuxt_')) {
    return;
  }

  // Skip static API files
  if (url.includes('.') && url.startsWith('/api/')) {
    return;
  }

  // Log API access for audit
  if (shouldLogSecurityEvent('api_access')) {
    logger.info('API Access', {
      url,
      method: event.node.req.method,
      ip: getClientIP(event),
      userAgent: event.node.req.headers['user-agent']
    });
  }

  // Check rate limiting
  const clientIP = getClientIP(event);
  if (isRateLimited(clientIP)) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too Many Requests',
      data: { error: 'Rate limit exceeded. Please try again later.' }
    });
  }

  // Skip authentication for public API routes
  if (isPublicApiRoute(url)) {
    addSecurityHeaders(event);
    return;
  }

  // Check authentication for protected API routes
  try {
    const session = await auth.api.getSession({
      headers: Object.fromEntries(
        Object.entries(event.node.req.headers as Record<string, string>)
          .filter(([_, value]) => value !== undefined)
      )
    });

    if (!session?.user?.id) {
      if (shouldLogSecurityEvent('unauthorized_access')) {
        logger.warn('Unauthorized API access attempt', {
          url,
          ip: clientIP,
          userAgent: event.node.req.headers['user-agent']
        });
      }
      throw new UnauthorizedError('Authentication required');
    }

    // Add user to event context for downstream handlers
    event.context.user = session.user;
    event.context.session = session.session;

    // Log successful authentication
    if (shouldLogSecurityEvent('auth_success')) {
      logger.info('API Authentication successful', {
        userId: session.user.id,
        url,
        ip: clientIP
      });
    }

  } catch (error) {
    if (shouldLogSecurityEvent('auth_failure')) {
      logger.error('API Authentication failed', {
        url,
        ip: clientIP,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
    throw error;
  }

  // Add security headers
  addSecurityHeaders(event);
});

/**
 * Get client IP address
 */
function getClientIP(event: any): string {
  return (
    event.node.req.headers['x-forwarded-for']?.split(',')[0] ||
    event.node.req.headers['x-real-ip'] ||
    event.node.req.socket?.remoteAddress ||
    'unknown'
  );
}
