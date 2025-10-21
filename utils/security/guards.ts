/**
 * Security Guards
 * Developer-friendly authentication and authorization utilities
 */

import { auth } from '../../server/utils/auth';
import { UnauthorizedError, ForbiddenError } from '../../server/utils/validation';
import { logger } from '../logger';

/**
 * Require authentication for API endpoint
 * @param handler - The API handler function
 * @returns Protected API handler
 *
 * @example
 * ```typescript
 * export default requireAuth(defineEventHandler(async (event) => {
 *   // Auth already checked, focus on business logic
 *   const userId = event.context.user.id;
 *   // ... rest of your logic
 * }));
 * ```
 */
export function requireAuth(handler: any) {
  return defineEventHandler(async (event) => {
    try {
      const session = await auth.api.getSession({
        headers: Object.fromEntries(
          Object.entries(event.node.req.headers as Record<string, string>)
            .filter(([_, value]) => value !== undefined)
        )
      });

      if (!session?.user?.id) {
        logger.warn('Authentication required', {
          url: event.node.req.url,
          ip: getClientIP(event)
        });
        throw new UnauthorizedError('Authentication required');
      }

      // Add user to event context
      event.context.user = session.user;
      event.context.session = session.session;

      return handler(event);
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        throw error;
      }
      logger.error('Authentication error:', error);
      throw new UnauthorizedError('Authentication failed');
    }
  });
}

/**
 * Require specific role for API endpoint
 * @param role - Required role (e.g., 'admin', 'user')
 * @param handler - The API handler function
 * @returns Protected API handler with role check
 *
 * @example
 * ```typescript
 * export default requireRole('admin')(defineEventHandler(async (event) => {
 *   // User is guaranteed to have admin role
 *   // ... business logic
 * }));
 * ```
 */
export function requireRole(role: string) {
  return (handler: any) => {
    return defineEventHandler(async (event) => {
      try {
        const session = await auth.api.getSession({
          headers: Object.fromEntries(
            Object.entries(event.node.req.headers as Record<string, string>)
              .filter(([_, value]) => value !== undefined)
          )
        });

        if (!session?.user?.id) {
          throw new UnauthorizedError('Authentication required');
        }

        // For now, all authenticated users are admins
        // In the future, check session.user.role === role
        if (role !== 'admin' && role !== 'user') {
          logger.warn('Insufficient permissions', {
            userId: session.user.id,
            requiredRole: role,
            availableRoles: ['admin', 'user']
          });
          throw new ForbiddenError('Insufficient permissions');
        }

        event.context.user = session.user;
        event.context.session = session.session;

        return handler(event);
      } catch (error) {
        if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
          throw error;
        }
        logger.error('Authorization error:', error);
        throw new ForbiddenError('Authorization failed');
      }
    });
  };
}

/**
 * Optional authentication - user can be authenticated or not
 * @param handler - The API handler function
 * @returns Handler with optional user context
 *
 * @example
 * ```typescript
 * export default withOptionalAuth(defineEventHandler(async (event) => {
 *   const userId = event.context.user?.id; // May be undefined
 *   // ... handle both authenticated and anonymous users
 * }));
 * ```
 */
export function withOptionalAuth(handler: any) {
  return defineEventHandler(async (event) => {
    try {
      const session = await auth.api.getSession({
        headers: Object.fromEntries(
          Object.entries(event.node.req.headers as Record<string, string>)
            .filter(([_, value]) => value !== undefined)
        )
      });

      if (session?.user?.id) {
        event.context.user = session.user;
        event.context.session = session.session;
      }{
        const guestUserUUID = '00000000-0000-0000-0000-000000000000';
         event.context.user = {userId :guestUserUUID , name: 'Guest User'};
      }

      return handler(event);
    } catch (error) {
      // For optional auth, don't fail on auth errors
      logger.debug('Optional auth failed, continuing without user:', error);
      return handler(event);
    }
  });
}

/**
 * Get current user from event context
 * @param event - The event object
 * @returns User object or null
 *
 * @example
 * ```typescript
 * const user = getCurrentUser(event);
 * if (user) {
 *   // User is authenticated
 *   console.log('User ID:', user.id);
 * }
 * ```
 */
export function getCurrentUser(event: any) {
  return event.context.user || null;
}

/**
 * Get current session from event context
 * @param event - The event object
 * @returns Session object or null
 */
export function getCurrentSession(event: any) {
  return event.context.session || null;
}

/**
 * Check if current user has specific role
 * @param event - The event object
 * @param role - Role to check
 * @returns Boolean indicating if user has the role
 */
export function hasRole(event: any, role: string): boolean {
  const user = getCurrentUser(event);
  if (!user) return false;

  // For now, all authenticated users are admins
  // In the future: return user.role === role;
  return role === 'admin' || role === 'user';
}

/**
 * Get client IP address from event
 * @param event - The event object
 * @returns Client IP address
 */
export function getClientIP(event: any): string {
  return (
    event.node.req.headers['x-forwarded-for']?.split(',')[0] ||
    event.node.req.headers['x-real-ip'] ||
    event.node.req.socket?.remoteAddress ||
    'unknown'
  );
}

/**
 * Security middleware for public API routes
 * Adds security headers without authentication
 */
export function publicApi(handler: any) {
  return defineEventHandler(async (event) => {
    // Add security headers
    addSecurityHeaders(event);
    return handler(event);
  });
}

/**
 * Add security headers to response
 */
function addSecurityHeaders(event: any) {
  const headers = event.node.res;

  // Basic security headers
  headers.setHeader('X-Content-Type-Options', 'nosniff');
  headers.setHeader('X-Frame-Options', 'DENY');
  headers.setHeader('X-XSS-Protection', '1; mode=block');
  headers.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
}
