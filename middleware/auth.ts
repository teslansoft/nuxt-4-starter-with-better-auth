import { logger } from '~/utils/logger';

export default defineNuxtRouteMiddleware(async (to) => {
  // Public routes that don't require auth
  const publicRoutes = ['/', '/login', '/signup', '/forgot-password', '/reset-password'];

  if (publicRoutes.includes(to.path)) {
    return;
  }

  // Check if user is authenticated using server-side API call
  try {
    const { data, error } = await useFetch('/api/auth/get-session', {
      method: 'GET',
      credentials: 'include',
    });

    if (error.value || !data.value?.session) {
      return navigateTo('/login');
    }
  } catch (error) {
    logger.error('Auth middleware error:', error);
    return navigateTo('/login');
  }
});
