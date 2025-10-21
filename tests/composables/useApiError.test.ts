import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ref } from 'vue';
import { useApiError } from '~/composables/useApiError';
import type { ApiError } from '~/types/api';

// Mock logger
vi.mock('~/utils/logger', () => ({
  logger: {
    error: vi.fn(),
  },
}));

describe('useApiError Composable', () => {
  let apiError: ReturnType<typeof useApiError>;

  beforeEach(() => {
    apiError = useApiError();
    vi.clearAllMocks();
  });

  describe('formatError', () => {
    it('should extract error from data.error.message', () => {
      const error: ApiError = {
        statusCode: 400,
        data: {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid input provided',
          },
        },
      };
      const result = apiError.formatError(error, 'Default message');
      expect(result).toBe('Invalid input provided');
    });

    it('should extract error from data.message', () => {
      const error: ApiError = {
        statusCode: 404,
        data: {
          message: 'Resource not found',
        },
      };
      const result = apiError.formatError(error, 'Default message');
      expect(result).toBe('Resource not found');
    });

    it('should extract error from error.message', () => {
      const error: ApiError = {
        statusCode: 500,
        message: 'Internal server error',
      };
      const result = apiError.formatError(error, 'Default message');
      expect(result).toBe('Internal server error');
    });

    it('should return default message when no error message exists', () => {
      const error: ApiError = {
        statusCode: 500,
      };
      const result = apiError.formatError(error, 'Default message');
      expect(result).toBe('Default message');
    });

    it('should prioritize data.error.message over others', () => {
      const error: ApiError = {
        statusCode: 400,
        data: {
          error: {
            code: 'ERROR',
            message: 'Priority message',
          },
          message: 'Secondary message',
        },
        message: 'Tertiary message',
      };
      const result = apiError.formatError(error, 'Default');
      expect(result).toBe('Priority message');
    });

    it('should handle empty error object', () => {
      const error: ApiError = {} as ApiError;
      const result = apiError.formatError(error, 'Fallback message');
      expect(result).toBe('Fallback message');
    });
  });

  describe('handleApiError', () => {
    it('should set error ref with formatted message', () => {
      const errorRef = ref<string | null>(null);
      const error: ApiError = {
        statusCode: 404,
        data: {
          message: 'Stock not found',
        },
      };

      apiError.handleApiError(error, errorRef, 'Failed to fetch stock');
      expect(errorRef.value).toBe('Stock not found');
    });

    it('should set error ref with default message when no specific error', () => {
      const errorRef = ref<string | null>(null);
      const error: ApiError = {
        statusCode: 500,
      };

      apiError.handleApiError(error, errorRef, 'Operation failed');
      expect(errorRef.value).toBe('Operation failed');
    });

    it('should overwrite existing error', () => {
      const errorRef = ref<string | null>('Old error');
      const error: ApiError = {
        statusCode: 400,
        message: 'New error',
      };

      apiError.handleApiError(error, errorRef, 'Default');
      expect(errorRef.value).toBe('New error');
    });
  });

  describe('clearError', () => {
    it('should clear error ref', () => {
      const errorRef = ref<string | null>('Some error');
      apiError.clearError(errorRef);
      expect(errorRef.value).toBeNull();
    });

    it('should work when error ref is already null', () => {
      const errorRef = ref<string | null>(null);
      apiError.clearError(errorRef);
      expect(errorRef.value).toBeNull();
    });
  });

  describe('isErrorCode', () => {
    it('should return true for matching error code', () => {
      const error: ApiError = {
        statusCode: 400,
        data: {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid data',
          },
        },
      };
      expect(apiError.isErrorCode(error, 'VALIDATION_ERROR')).toBe(true);
    });

    it('should return false for non-matching error code', () => {
      const error: ApiError = {
        statusCode: 400,
        data: {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid data',
          },
        },
      };
      expect(apiError.isErrorCode(error, 'NOT_FOUND')).toBe(false);
    });

    it('should return false when error code is missing', () => {
      const error: ApiError = {
        statusCode: 500,
      };
      expect(apiError.isErrorCode(error, 'ANY_CODE')).toBe(false);
    });
  });

  describe('isValidationError', () => {
    it('should return true for 400 status code', () => {
      const error: ApiError = {
        statusCode: 400,
      };
      expect(apiError.isValidationError(error)).toBe(true);
    });

    it('should return true for VALIDATION_ERROR code', () => {
      const error: ApiError = {
        statusCode: 500,
        data: {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Validation failed',
          },
        },
      };
      expect(apiError.isValidationError(error)).toBe(true);
    });

    it('should return false for other status codes', () => {
      const error: ApiError = {
        statusCode: 404,
      };
      expect(apiError.isValidationError(error)).toBe(false);
    });

    it('should return false when neither condition is met', () => {
      const error: ApiError = {
        statusCode: 500,
        data: {
          error: {
            code: 'SERVER_ERROR',
            message: 'Server error',
          },
        },
      };
      expect(apiError.isValidationError(error)).toBe(false);
    });
  });

  describe('isAuthError', () => {
    it('should return true for 401 status code', () => {
      const error: ApiError = {
        statusCode: 401,
      };
      expect(apiError.isAuthError(error)).toBe(true);
    });

    it('should return true for 403 status code', () => {
      const error: ApiError = {
        statusCode: 403,
      };
      expect(apiError.isAuthError(error)).toBe(true);
    });

    it('should return false for other status codes', () => {
      const error: ApiError = {
        statusCode: 404,
      };
      expect(apiError.isAuthError(error)).toBe(false);
    });

    it('should return false when status code is missing', () => {
      const error: ApiError = {};
      expect(apiError.isAuthError(error)).toBe(false);
    });
  });

  describe('isNotFoundError', () => {
    it('should return true for 404 status code', () => {
      const error: ApiError = {
        statusCode: 404,
      };
      expect(apiError.isNotFoundError(error)).toBe(true);
    });

    it('should return false for other status codes', () => {
      const error: ApiError = {
        statusCode: 400,
      };
      expect(apiError.isNotFoundError(error)).toBe(false);
    });

    it('should return false when status code is missing', () => {
      const error: ApiError = {};
      expect(apiError.isNotFoundError(error)).toBe(false);
    });
  });

  describe('getValidationErrors', () => {
    it('should return validation error details for validation error', () => {
      const error: ApiError = {
        statusCode: 400,
        data: {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Validation failed',
            details: {
              email: ['Invalid email format'],
              password: ['Password too short', 'Must contain number'],
            },
          },
        },
      };
      const result = apiError.getValidationErrors(error);
      expect(result).toEqual({
        email: ['Invalid email format'],
        password: ['Password too short', 'Must contain number'],
      });
    });

    it('should return null for validation error without details', () => {
      const error: ApiError = {
        statusCode: 400,
        data: {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Validation failed',
          },
        },
      };
      const result = apiError.getValidationErrors(error);
      expect(result).toBeNull();
    });

    it('should return null for non-validation error', () => {
      const error: ApiError = {
        statusCode: 500,
        message: 'Server error',
      };
      const result = apiError.getValidationErrors(error);
      expect(result).toBeNull();
    });

    it('should return null when error data is missing', () => {
      const error: ApiError = {
        statusCode: 400,
      };
      const result = apiError.getValidationErrors(error);
      expect(result).toBeNull();
    });
  });

  describe('Integration scenarios', () => {
    it('should handle typical API error flow', () => {
      const errorRef = ref<string | null>(null);
      const error: ApiError = {
        statusCode: 404,
        data: {
          error: {
            code: 'STOCK_NOT_FOUND',
            message: 'Stock AAPL not found',
          },
        },
      };

      // Handle error
      apiError.handleApiError(error, errorRef, 'Failed to fetch stock');

      // Check error was set
      expect(errorRef.value).toBe('Stock AAPL not found');

      // Check error type
      expect(apiError.isNotFoundError(error)).toBe(true);
      expect(apiError.isAuthError(error)).toBe(false);
      expect(apiError.isValidationError(error)).toBe(false);
      expect(apiError.isErrorCode(error, 'STOCK_NOT_FOUND')).toBe(true);

      // Clear error
      apiError.clearError(errorRef);
      expect(errorRef.value).toBeNull();
    });

    it('should handle validation error flow with details', () => {
      const errorRef = ref<string | null>(null);
      const error: ApiError = {
        statusCode: 400,
        data: {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid stock data',
            details: {
              symbol: ['Symbol is required'],
              shares: ['Must be positive number'],
            },
          },
        },
      };

      // Handle error
      apiError.handleApiError(error, errorRef, 'Validation failed');

      // Check validation
      expect(apiError.isValidationError(error)).toBe(true);

      // Get validation details
      const details = apiError.getValidationErrors(error);
      expect(details).toBeDefined();
      expect(details?.symbol).toContain('Symbol is required');
      expect(details?.shares).toContain('Must be positive number');
    });

    it('should handle auth error flow', () => {
      const errorRef = ref<string | null>(null);
      const error: ApiError = {
        statusCode: 401,
        data: {
          message: 'Unauthorized access',
        },
      };

      apiError.handleApiError(error, errorRef, 'Authentication failed');

      expect(apiError.isAuthError(error)).toBe(true);
      expect(errorRef.value).toBe('Unauthorized access');
    });
  });
});
