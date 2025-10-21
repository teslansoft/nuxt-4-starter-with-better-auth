/**
 * Expense Factory
 * Handles object creation and transformation for Expense entities
 */

import { BaseFactory } from './base/BaseFactory';
import { ExpenseTransformer } from '../utils/ExpenseTransformer';
import { expenseDtoHelpers } from '../dto/expense.dto';
import type {
  ExpenseDto,
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseResponseDto
} from '../dto/expense.dto';

/**
 * Expense factory implementation
 */
export class ExpenseFactory extends BaseFactory<
  ExpenseDto,
  any, // CreateInput (not used directly)
  any, // UpdateInput (not used directly)
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseResponseDto
> {
  /**
   * Create entity-specific fields from DTO
   */
  protected createEntitySpecificFields(dto: CreateExpenseDto): Partial<Omit<ExpenseDto, 'id' | 'userId' | 'createdAt' | 'updatedAt'>> {
    return {
      name: this.transformString(dto.name) || '',
      amount: dto.amount,
      category: dto.category,
      frequency: dto.frequency,
      priority: dto.priority,
      provider: this.transformString(dto.provider) || undefined,
      nextDueDate: dto.nextDueDate ? this.transformDate(dto.nextDueDate) || undefined : undefined
    };
  }

  /**
   * Transform entity-specific fields to response DTO
   */
  protected toResponseSpecificFields(entity: ExpenseDto): Partial<Omit<ExpenseResponseDto, keyof import('../dto/base/BaseDto').BaseEntityDto>> {
    return {
      name: entity.name,
      amount: parseFloat(entity.amount.toString()),
      category: entity.category,
      frequency: entity.frequency,
      priority: entity.priority,
      provider: entity.provider || undefined,
      nextDueDate: entity.nextDueDate || undefined
    };
  }

  /**
   * Create expense entity from DTO with validation
   */
  createExpenseFromDto(dto: CreateExpenseDto, userId: string): ExpenseDto {
    // Validate required fields
    this.validateRequiredFields(dto, ['name', 'amount', 'category', 'frequency', 'priority']);

    // Validate field types and ranges
    this.validateFieldTypes(dto, {
      name: (value: string) => value.length > 0 && value.length <= 100,
      amount: (value: number) => value > 0 && value <= 999999.99,
      category: (value: string) => Object.values(['Housing', 'Food', 'Transportation', 'Utilities', 'Healthcare', 'Entertainment', 'Education', 'Debt', 'Savings', 'Other']).includes(value),
      frequency: (value: string) => Object.values(['Weekly', 'Monthly', 'Quarterly', 'Yearly']).includes(value),
      priority: (value: string) => Object.values(['Low', 'Medium', 'High']).includes(value),
      provider: (value?: string) => value === undefined || (value.length > 0 && value.length <= 100),
      nextDueDate: (value?: string) => {
        if (!value) return true;
        const date = new Date(value);
        return !isNaN(date.getTime()) && date > new Date();
      }
    });

    return this.createEntityFromDto(dto, userId) as ExpenseDto;
  }

  /**
   * Create update data from DTO
   */
  createExpenseFromUpdateDto(dto: UpdateExpenseDto): Partial<ExpenseDto> {
    // Validate field types if provided
    if (dto.name !== undefined) {
      if (!(dto.name.length > 0 && dto.name.length <= 100)) {
        throw new Error('Invalid name field');
      }
    }

    if (dto.amount !== undefined) {
      if (!(dto.amount > 0 && dto.amount <= 999999.99)) {
        throw new Error('Invalid amount field');
      }
    }

    if (dto.provider !== undefined && dto.provider !== null) {
      if (!(dto.provider.length > 0 && dto.provider.length <= 100)) {
        throw new Error('Invalid provider field');
      }
    }

    if (dto.nextDueDate !== undefined && dto.nextDueDate !== null) {
      const date = new Date(dto.nextDueDate);
      if (!(!isNaN(date.getTime()) && date > new Date())) {
        throw new Error('Invalid nextDueDate field');
      }
    }

    return this.createEntityFromUpdateDto(dto);
  }

  /**
   * Transform expense entity to response DTO
   */
  toExpenseResponseDto(entity: ExpenseDto): ExpenseResponseDto {
    return this.toResponseDto(entity);
  }

  /**
   * Transform expense list to response DTOs
   */
  toExpenseResponseDtoList(entities: ExpenseDto[]): ExpenseResponseDto[] {
    return this.toResponseDtoList(entities);
  }

  /**
   * Create expense DTO from database entity
   * @deprecated Use ExpenseTransformer.fromDatabaseEntity instead
   */
  static fromDatabaseEntity(dbEntity: any): ExpenseDto {
    return ExpenseTransformer.fromDatabaseEntity(dbEntity);
  }

  /**
   * Create database entity from DTO
   * @deprecated Use ExpenseTransformer.toDatabaseEntity instead
   */
  static toDatabaseEntity(dto: CreateExpenseDto, userId: string): any {
    return ExpenseTransformer.toDatabaseEntity(dto, userId);
  }

  /**
   * Create update entity from DTO
   * @deprecated Use ExpenseTransformer.toUpdateEntity instead
   */
  static toUpdateEntity(dto: UpdateExpenseDto): any {
    return ExpenseTransformer.toUpdateEntity(dto);
  }
}
