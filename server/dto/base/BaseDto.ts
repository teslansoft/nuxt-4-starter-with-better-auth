/**
 * Base DTO Layer
 * Provides common Data Transfer Objects for API contracts
 * Ensures consistent data structures across all entities
 */

import { z } from 'zod';

/**
 * Base properties that all entities should have
 */
export interface BaseEntityDto {
  id: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Base create input that most entities can extend
 */
export interface BaseCreateInput {
  // Common fields that might be shared across entities
  // Individual entities can extend this
}

/**
 * Base update input that most entities can extend
 */
export interface BaseUpdateInput extends Partial<BaseCreateInput> {
  updatedAt?: Date;
}

/**
 * Base response DTO that all entities should implement
 */
export interface BaseResponseDto extends BaseEntityDto {
  // Individual entities will add their specific fields
}

/**
 * Pagination metadata for list responses
 */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * Paginated response wrapper
 */
export interface PaginatedResponseDto<T> {
  data: T[];
  pagination: PaginationMeta;
}

/**
 * Standard API response format
 */
export interface ApiResponseDto<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  statusCode?: number;
}

/**
 * Base validation schemas that all entities can use
 */
export const baseValidationSchemas = {
  /**
   * UUID validation schema
   */
  uuid: z.string().uuid('Invalid ID format'),

  /**
   * User ID validation schema
   */
  userId: z.string().uuid('Invalid user ID format'),

  /**
   * Common string validations
   */
  nonEmptyString: z.string().min(1, 'This field is required'),

  /**
   * Optional string field
   */
  optionalString: z.string().optional(),

  /**
   * Common number validations
   */
  positiveNumber: z.number().positive('Must be a positive number'),

  /**
   * Optional positive number
   */
  optionalPositiveNumber: z.number().positive('Must be a positive number').optional(),

  /**
   * Date validation
   */
  dateString: z.string().datetime('Invalid date format'),

  /**
   * Optional date
   */
  optionalDateString: z.string().datetime('Invalid date format').optional(),

  /**
   * Base create schema that entities can extend
   */
  baseCreate: z.object({}),

  /**
   * Base update schema that entities can extend
   */
  baseUpdate: z.object({}).partial(),

  /**
   * Pagination query schema
   */
  paginationQuery: z.object({
    page: z.string().regex(/^\d+$/, 'Page must be a number').transform(Number).optional(),
    limit: z.string().regex(/^\d+$/, 'Limit must be a number').transform(Number).optional(),
    orderBy: z.string().optional(),
    sort: z.enum(['asc', 'desc']).optional()
  }),

  /**
   * ID parameter schema for route params
   */
  idParam: z.object({
    id: z.string().uuid('Invalid ID format')
  })
};

/**
 * Helper function to create entity-specific response DTOs
 */
export function createResponseDto<T extends BaseEntityDto>(
  entity: any,
  additionalFields: Partial<Omit<T, keyof BaseEntityDto>>
): T {
  return {
    id: entity.id,
    userId: entity.userId,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
    ...additionalFields
  } as T;
}

/**
 * Helper function to create paginated response
 */
export function createPaginatedResponse<T>(
  data: T[],
  pagination: PaginationMeta
): PaginatedResponseDto<T> {
  return {
    data,
    pagination
  };
}

/**
 * Helper function to validate and parse UUID
 */
export function parseUuid(id: string): string {
  return baseValidationSchemas.uuid.parse(id);
}

/**
 * Helper function to validate and parse user ID
 */
export function parseUserId(userId: string): string {
  return baseValidationSchemas.userId.parse(userId);
}

/**
 * Helper function to validate pagination parameters
 */
export function parsePaginationParams(query: any): { page?: number; limit?: number } {
  try {
    const parsed = baseValidationSchemas.paginationQuery.parse(query);
    return {
      page: parsed.page,
      limit: parsed.limit
    };
  } catch (error) {
    // Return defaults if validation fails
    return {};
  }
}

/**
 * Common DTO patterns for different entity types
 */
export const commonDtoPatterns = {
  /**
   * Named entity pattern (most common)
   */
  namedEntity: {
    create: z.object({
      name: baseValidationSchemas.nonEmptyString
    }),
    update: z.object({
      name: baseValidationSchemas.optionalString
    }),
    response: (data: any) => createResponseDto(data, { name: data.name })
  },

  /**
   * Amount entity pattern (for expenses, budgets, etc.)
   */
  amountEntity: {
    create: z.object({
      name: baseValidationSchemas.nonEmptyString,
      amount: baseValidationSchemas.positiveNumber
    }),
    update: z.object({
      name: baseValidationSchemas.optionalString,
      amount: baseValidationSchemas.optionalPositiveNumber
    }),
    response: (data: any) => createResponseDto(data, {
      name: data.name,
      amount: data.amount
    })
  },

  /**
   * Dated entity pattern
   */
  datedEntity: {
    create: z.object({
      name: baseValidationSchemas.nonEmptyString,
      startDate: baseValidationSchemas.dateString,
      endDate: baseValidationSchemas.optionalDateString
    }),
    update: z.object({
      name: baseValidationSchemas.optionalString,
      startDate: baseValidationSchemas.optionalDateString,
      endDate: baseValidationSchemas.optionalDateString
    }),
    response: (data: any) => createResponseDto(data, {
      name: data.name,
      startDate: data.startDate,
      endDate: data.endDate
    })
  }
};

/**
 * Type helpers for better type inference
 */
export type CreateDto<T> = T extends { create: z.ZodSchema<infer U> } ? U : never;
export type UpdateDto<T> = T extends { update: z.ZodSchema<infer U> } ? U : never;
export type ResponseDto<T> = T extends { response: (data: any) => infer U } ? U : never;

/**
 * Helper to merge base schemas with entity-specific schemas
 */
export function extendBaseSchema<T extends z.ZodRawShape>(
  baseSchema: z.ZodObject<any>,
  additionalFields: T
): z.ZodObject<T> {
  return baseSchema.extend(additionalFields) as z.ZodObject<T>;
}

/**
 * Helper to create partial update schemas
 */
export function createPartialSchema<T extends z.ZodRawShape>(
  schema: z.ZodObject<T>
): z.ZodObject<{ [K in keyof T]: z.ZodOptional<T[K]> }> {
  return schema.partial() as z.ZodObject<{ [K in keyof T]: z.ZodOptional<T[K]> }>;
}
