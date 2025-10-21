# Authentication Session Persistence Fix

## Issue Description

After logging in, users were being redirected back to the login page whenever they refreshed any page in the application. The session was not persisting across page refreshes, even though the login process completed successfully.

## Root Causes

The authentication system had multiple issues preventing proper session persistence:

### 1. **Incorrect Auth Client Import**
- **Location**: `composables/useAuth.ts:1`
- **Problem**: Using `better-auth/client` instead of `better-auth/vue`
- **Impact**: The client import was not properly integrated with Vue/Nuxt's reactivity system and SSR capabilities

### 2. **Missing Cookie Cache Configuration**
- **Location**: `server/utils/auth.ts`
- **Problem**: No session cookie caching enabled
- **Impact**: Sessions weren't being stored in cookies efficiently, causing validation issues

### 3. **Client-Side Session Checking in Middleware**
- **Location**: `middleware/auth.ts`
- **Problem**: The middleware was attempting to check sessions using the client-side auth client
- **Impact**: During SSR and page refreshes, the middleware couldn't properly validate sessions because:
  - Client-side code doesn't have access to HTTP-only cookies during SSR
  - The composable's `onMounted` hook wouldn't execute in middleware context
  - Session validation was happening too late in the request lifecycle

## Solution

### 1. Update Auth Client Import

**File**: `composables/useAuth.ts`

```typescript
// Before
import { createAuthClient } from 'better-auth/client';

// After
import { createAuthClient } from 'better-auth/vue';
```

**Why**: The `better-auth/vue` package is specifically designed for Vue/Nuxt applications and handles SSR and cookie management properly.

### 2. Enable Session Cookie Caching

**File**: `server/utils/auth.ts`

```typescript
export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: dbSchema,
    usePlural: true,
  }),
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // Cache duration in seconds (5 minutes)
    },
  },
  // ... rest of config
});
```

**Why**: Cookie caching allows the server to validate sessions from a signed cookie instead of hitting the database every time, improving both performance and reliability.

### 3. Create Server-Side Session Endpoint

**File**: `server/api/auth/get-session.get.ts` (NEW)

```typescript
import { auth } from '~/server/utils/auth';

export default defineEventHandler(async (event) => {
  const session = await auth.api.getSession({ headers: event.headers });

  return {
    session: session?.session || null,
    user: session?.user || null,
  };
});
```

**Why**: This endpoint provides a proper server-side way to check sessions by:
- Using better-auth's server API (`auth.api.getSession`)
- Accessing cookies through the event headers
- Running in the server context where HTTP-only cookies are accessible

### 4. Update Middleware to Use Server-Side Session Check

**File**: `middleware/auth.ts`

```typescript
// Before
import { authClient } from '~/composables/useAuth';

export default defineNuxtRouteMiddleware(async (to) => {
  const publicRoutes = ['/', '/login', '/signup', '/forgot-password', '/reset-password'];

  if (publicRoutes.includes(to.path)) {
    return;
  }

  try {
    const { data } = await authClient.getSession();
    if (!data?.session) {
      return navigateTo('/login');
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return navigateTo('/login');
  }
});

// After
export default defineNuxtRouteMiddleware(async (to) => {
  const publicRoutes = ['/', '/login', '/signup', '/forgot-password', '/reset-password'];

  if (publicRoutes.includes(to.path)) {
    return;
  }

  try {
    const { data, error } = await useFetch('/api/auth/get-session', {
      method: 'GET',
      credentials: 'include',
    });

    if (error.value || !data.value?.session) {
      return navigateTo('/login');
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return navigateTo('/login');
  }
});
```

**Why**: The new implementation:
- Uses `useFetch` to call a server-side endpoint during both SSR and client-side navigation
- Ensures cookies are sent with `credentials: 'include'`
- Works correctly during page refreshes and SSR rendering
- Has access to HTTP-only session cookies through the server

### 5. Simplified Auth Handler

**File**: `server/api/auth/[...].ts`

```typescript
// Before
export default defineEventHandler(async (event) => {
  const request = toWebRequest(event);
  const response = await auth.handler(request);
  return response;
});

// After
export default defineEventHandler((event) => {
  return auth.handler(toWebRequest(event));
});
```

**Why**: Simplified to match Better Auth documentation and remove unnecessary async wrapper.

## Technical Explanation

### Why Server-Side Session Checking is Critical

In Nuxt 3 with SSR (Server-Side Rendering):

1. **Initial Page Load**: When a user visits a page or refreshes, the server renders the page
2. **Middleware Execution**: Route middleware runs on the server during SSR
3. **Cookie Access**: HTTP-only cookies (used for sessions) are only accessible server-side
4. **Client-Side Limitations**: Client-side JavaScript cannot read HTTP-only cookies for security reasons

The original implementation tried to check sessions client-side in middleware, which failed because:
- During SSR, the client-side auth client couldn't access the session cookies
- The middleware would redirect to login before the client-side code could properly initialize
- On page refresh, the server-side middleware had no way to validate the session

The fix ensures that:
- Session validation happens server-side where cookies are accessible
- The middleware can properly read and validate sessions during SSR
- Sessions persist correctly across page refreshes and navigation

## Testing

To verify the fix works:

1. **Login Test**
   - Navigate to `/login`
   - Enter credentials and sign in
   - Should redirect to `/dashboard`

2. **Refresh Test**
   - While logged in, press F5 or refresh the page
   - Should remain on the current page (not redirect to login)

3. **Navigation Test**
   - Navigate between protected pages
   - Should not be redirected to login

4. **Close/Reopen Test**
   - Close the browser tab
   - Reopen and navigate to a protected page
   - Should remain logged in (session still valid)

## Files Modified

1. `composables/useAuth.ts` - Updated auth client import
2. `server/utils/auth.ts` - Added session cookie cache configuration
3. `server/api/auth/[...].ts` - Simplified auth handler
4. `middleware/auth.ts` - Implemented server-side session checking
5. `server/api/auth/get-session.get.ts` - NEW: Server-side session endpoint

## Related Documentation

- [Better Auth Nuxt Integration](https://www.better-auth.com/docs/integrations/nuxt)
- [Better Auth Session Management](https://www.better-auth.com/docs/concepts/session-management)
- [Nuxt 3 Route Middleware](https://nuxt.com/docs/guide/directory-structure/middleware)
- [Nuxt 3 useFetch](https://nuxt.com/docs/api/composables/use-fetch)

## Date
October 16, 2025
