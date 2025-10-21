/**
 * API Error Handling Composable
 * Centralized error handling for API requests
 */

import type { Ref } from 'vue';
import type { ApiError } from '~/types/api';
import { logger } from '~/utils/logger';

/**
 * Composable for handling API errors consistently across the application
 * @returns Object with error handling utilities
 * @example
 * ```ts
 * const { formatError, handleApiError } = useApiError()
 * const error = ref<string | null>(null)
 *
 * try {
 *   await someApiCall()
 * } catch (err) {
 *   handleApiError(err, error, 'Failed to load data')
 * }
 * ```
 */
export const useApiError = () => {
  /**
   * Format an API error into a user-friendly message
   * @param error - API error object
   * @param defaultMessage - Default message if no specific error is available
   * @returns Formatted error message
   */
  const formatError = (error: ApiError, defaultMessage: string): string => {
    // Try to extract the most specific error message
    if (error.data?.error?.message) {
      return error.data.error.message;
    }

    if (error.data?.message) {
      return error.data.message;
    }

    if (error.message) {
      return error.message;
    }

    return defaultMessage;
  };

  /**
   * Handle an API error by setting the error ref and logging
   * @param error - Error object from API call
   * @param errorRef - Ref to set the error message
   * @param defaultMessage - Default message if no specific error is available
   */
  const handleApiError = (
    error: any,
    errorRef: Ref<string | null>,
    defaultMessage: string
  ): void => {
    const errorMessage = formatError(error as ApiError, defaultMessage);
    errorRef.value = errorMessage;
    logger.error(defaultMessage, error);
  };

  /**
   * Clear an error ref
   * @param errorRef - Ref to clear
   */
  const clearError = (errorRef: Ref<string | null>): void => {
    errorRef.value = null;
  };

  /**
   * Check if an error is a specific error code
   * @param error - Error object
   * @param code - Error code to check
   * @returns True if the error matches the code
   */
  const isErrorCode = (error: ApiError, code: string): boolean => {
    return error.data?.error?.code === code;
  };

  /**
   * Check if an error is a validation error
   * @param error - Error object
   * @returns True if the error is a validation error
   */
  const isValidationError = (error: ApiError): boolean => {
    return error.statusCode === 400 || error.data?.error?.code === 'VALIDATION_ERROR';
  };

  /**
   * Check if an error is an authentication error
   * @param error - Error object
   * @returns True if the error is an authentication error
   */
  const isAuthError = (error: ApiError): boolean => {
    return error.statusCode === 401 || error.statusCode === 403;
  };

  /**
   * Check if an error is a not found error
   * @param error - Error object
   * @returns True if the error is a not found error
   */
  const isNotFoundError = (error: ApiError): boolean => {
    return error.statusCode === 404;
  };

  /**
   * Get validation error details if available
   * @param error - Error object
   * @returns Validation error details or null
   */
  const getValidationErrors = (error: ApiError): Record<string, string[]> | null => {
    if (isValidationError(error)) {
      return error.data?.error?.details || null;
    }
    return null;
  };

  return {
    formatError,
    handleApiError,
    clearError,
    isErrorCode,
    isValidationError,
    isAuthError,
    isNotFoundError,
    getValidationErrors,
  };
};
