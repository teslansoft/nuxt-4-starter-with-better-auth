/**
 * Logger Utility
 * Development-only logging that strips out in production builds
 */

/**
 * Log debug messages (dev only)
 * @param args - Arguments to log
 * @example
 * ```ts
 * logger.debug('Stock data loaded:', stockData)
 * ```
 */
function debug(...args: any[]): void {
  if (import.meta.dev) {
    console.log(...args);
  }
}

/**
 * Log info messages (dev only)
 * @param args - Arguments to log
 * @example
 * ```ts
 * logger.info('User logged in:', userId)
 * ```
 */
function info(...args: any[]): void {
  if (import.meta.dev) {
    console.info(...args);
  }
}

/**
 * Log warning messages (dev only)
 * @param args - Arguments to log
 * @example
 * ```ts
 * logger.warn('API rate limit approaching:', remaining)
 * ```
 */
function warn(...args: any[]): void {
  if (import.meta.dev) {
    console.warn(...args);
  }
}

/**
 * Log error messages (always logged, even in production)
 * @param args - Arguments to log
 * @example
 * ```ts
 * logger.error('Failed to fetch stock:', error)
 * ```
 */
function error(...args: any[]): void {
  console.error(...args);
}

/**
 * Log group start (dev only)
 * @param label - Group label
 * @example
 * ```ts
 * logger.group('Stock Calculations')
 * logger.debug('Price:', price)
 * logger.groupEnd()
 * ```
 */
function group(label: string): void {
  if (import.meta.dev) {
    console.group(label);
  }
}

/**
 * Log group end (dev only)
 */
function groupEnd(): void {
  if (import.meta.dev) {
    console.groupEnd();
  }
}

/**
 * Log table data (dev only)
 * @param data - Data to display in table format
 * @example
 * ```ts
 * logger.table(stocks)
 * ```
 */
function table(data: any): void {
  if (import.meta.dev) {
    console.table(data);
  }
}

/**
 * Start a timer (dev only)
 * @param label - Timer label
 * @example
 * ```ts
 * logger.time('api-fetch')
 * await fetchStocks()
 * logger.timeEnd('api-fetch')
 * ```
 */
function time(label: string): void {
  if (import.meta.dev) {
    console.time(label);
  }
}

/**
 * End a timer and log elapsed time (dev only)
 * @param label - Timer label
 */
function timeEnd(label: string): void {
  if (import.meta.dev) {
    console.timeEnd(label);
  }
}

export const logger = {
  debug,
  info,
  warn,
  error,
  group,
  groupEnd,
  table,
  time,
  timeEnd,
} as const;
