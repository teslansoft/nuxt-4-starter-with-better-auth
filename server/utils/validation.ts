import { z } from 'zod';
import { H3Error } from 'h3';
import { logger } from '~/utils/logger';

/**
 * Custom error class for unauthorized access
 */
export class UnauthorizedError extends H3Error {
  constructor(message: string = 'Unauthorized') {
    super(message);
    this.statusCode = 401;
  }
}

/**
 * Custom error class for bad requests
 */
export class BadRequestError extends H3Error {
  constructor(message: string = 'Bad Request') {
    super(message);
    this.statusCode = 400;
  }
}

/**
 * Custom error class for not found errors
 */
export class NotFoundError extends H3Error {
  constructor(message: string = 'Not Found') {
    super(message);
    this.statusCode = 404;
  }
}

/**
 * Custom error class for conflict errors
 */
export class ConflictError extends H3Error {
  constructor(message: string = 'Conflict') {
    super(message);
    this.statusCode = 409;
  }
}

/**
 * Custom error class for forbidden access
 */
export class ForbiddenError extends H3Error {
  constructor(message: string = 'Forbidden') {
    super(message);
    this.statusCode = 403;
  }
}

/**
 * Handle API errors and return appropriate responses
 */
export function handleApiError(error: unknown) {
  logger.error('API Error:', error);

  if (error instanceof H3Error) {
    return {
      success: false,
      error: error.message,
      statusCode: error.statusCode,
    };
  }

  if (error instanceof Error) {
    return {
      success: false,
      error: error.message,
      statusCode: 500,
    };
  }

  return {
    success: false,
    error: 'An unexpected error occurred',
    statusCode: 500,
  };
}

/**
 * Create a success response
 */
export function createSuccessResponse<T>(data: T, message?: string) {
  return {
    success: true,
    data,
    message,
  };
}

/**
 * Validate request body against a Zod schema
 */
export async function validateBody<T>(event: any, schema: z.ZodSchema<T>): Promise<T> {
  try {
    const body = await readBody(event);
    return schema.parse(body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.issues.map((issue: any) => `${issue.path.join('.')}: ${issue.message}`);
      throw new BadRequestError(`Validation failed: ${errorMessages.join(', ')}`);
    }
    throw new BadRequestError('Invalid request body');
  }
}

/**
 * Validate query parameters against a Zod schema
 */
export function validateQuery<T>(event: any, schema: z.ZodSchema<T>): T {
  try {
    const query = getQuery(event);
    return schema.parse(query);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.issues.map((issue: any) => `${issue.path.join('.')}: ${issue.message}`);
      throw new BadRequestError(`Validation failed: ${errorMessages.join(', ')}`);
    }
    throw new BadRequestError('Invalid query parameters');
  }
}

/**
 * Validate route parameters against a Zod schema
 */
export function validateParams<T>(event: any, schema: z.ZodSchema<T>): T {
  try {
    const params = getRouterParams(event);
    return schema.parse(params);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.issues.map((issue: any) => `${issue.path.join('.')}: ${issue.message}`);
      throw new BadRequestError(`Validation failed: ${errorMessages.join(', ')}`);
    }
    throw new BadRequestError('Invalid route parameters');
  }
}

/**
 * Pagination helper
 */
export function getPaginationInfo(page: number = 1, limit: number = 10) {
  const offset = (page - 1) * limit;

  return {
    page,
    limit,
    offset,
  };
}

/**
 * Common API response types
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  statusCode?: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
