/**
 * Global Test Setup
 * Runs before all tests to set up mocks and global utilities
 */

import { vi } from 'vitest';

// Mock Nuxt/H3 utilities globally
vi.stubGlobal('defineEventHandler', (handler: any) => handler);
vi.stubGlobal('readBody', vi.fn());
vi.stubGlobal('getRouterParam', vi.fn());
vi.stubGlobal('getQuery', vi.fn());
vi.stubGlobal('setResponseStatus', vi.fn());
vi.stubGlobal('send', vi.fn());
vi.stubGlobal('sendRedirect', vi.fn());
vi.stubGlobal('createError', (opts: any) => new Error(opts.message || opts.statusMessage));
