# 🏗️ API Architecture Guide

## Overview

This document outlines the improved API architecture that provides better developer experience, eliminates code duplication, and ensures consistent security and error handling across all endpoints.

## 🏛️ Architecture Overview

### Before vs After

#### ❌ **Before: Scattered & Duplicated**
```typescript
// Every endpoint repeated similar patterns
export default defineEventHandler(async (event) => {
  // Manual auth check
  const session = await auth.api.getSession(event);
  if (!session?.user?.id) {
    throw new UnauthorizedError('Authentication required');
  }

  // Manual parameter validation
  const { id } = validateParams(event, schema);

  // Manual database operations
  const expense = await db.select().from(expenses).where(...);

  // Manual error handling
  return createSuccessResponse(expense);
});
```

#### ✅ **After: Clean & Consistent (Base Layer Architecture)**
```typescript
// Ultra-simple endpoint using base layers
export default defineEventHandler(async (event) => {
  return await expenseController.getExpenseById(event);
});
```

#### 🚀 **After: Zero-Boilerplate for New Entities**
```typescript
// New entity in ~20 lines vs 200+ lines before
export class NewEntityController extends BaseController<
  NewEntity, CreateInput, UpdateInput, CreateDto, UpdateDto, ResponseDto
> {
  constructor() {
    super(new NewEntityService(), createSchema, updateSchema);
  }
}
```

## 🏗️ Base Layer Architecture (NEW & IMPROVED!)

### Maximum DRY with Centralized Transformation

The enhanced architecture introduces base layers with centralized transformation that eliminates 95% of boilerplate code:

#### **Base Repository** - Database Operations
```typescript
// server/repositories/base/BaseRepository.ts
export abstract class BaseRepository<T, CreateInput, UpdateInput> {
  async findById(id: string, userId: string): Promise<T>
  async findAll(userId: string): Promise<T[]>
  async create(data: CreateInput & { userId: string }): Promise<T>
  async update(id: string, data: UpdateInput, userId: string): Promise<T>
  async delete(id: string, userId: string): Promise<void>
}
```

#### **Base Service** - Business Logic
```typescript
// server/services/base/BaseService.ts
export abstract class BaseService<T, CreateInput, UpdateInput, ResponseDto> {
  async create(data: CreateInput, userId: string): Promise<ServiceResponse<ResponseDto>>
  async findById(id: string, userId: string): Promise<ServiceResponse<ResponseDto>>
  async update(id: string, data: UpdateInput, userId: string): Promise<ServiceResponse<ResponseDto>>
  async delete(id: string, userId: string): Promise<ServiceResponse<void>>
}
```

#### **Base Controller** - HTTP Handling
```typescript
// server/controllers/base/BaseController.ts
export abstract class BaseController<T, CreateInput, UpdateInput, CreateDto, UpdateDto, ResponseDto> {
  async getAll(event: H3Event): Promise<ApiResponse<ResponseDto[]>>
  async getById(event: H3Event): Promise<ApiResponse<ResponseDto>>
  async create(event: H3Event): Promise<ApiResponse<ResponseDto>>
  async update(event: H3Event): Promise<ApiResponse<ResponseDto>>
  async delete(event: H3Event): Promise<ApiResponse<void>>
}
```

#### **Centralized Transformer** - Single Source of Truth ✨
```typescript
// server/utils/ExpenseTransformer.ts (NEW!)
export class ExpenseTransformer {
  static fromDatabaseEntity(dbEntity: any): ExpenseDto
  static toDatabaseEntity(dto: CreateExpenseDto, userId: string): any
  static toUpdateEntity(dto: UpdateExpenseDto): any
  static toResponseDto(entity: ExpenseDto): ExpenseResponseDto
  static calculateExpenseSummary(expenses: ExpenseDto[]): ExpenseSummaryDto
  static validateExpenseData(dto: CreateExpenseDto | UpdateExpenseDto): void
  // ... all transformations in ONE place!
}
```

#### **Base DTOs** - Type Safety
```typescript
// server/dto/base/BaseDto.ts
export interface BaseEntityDto {
  id: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BaseResponseDto extends BaseEntityDto {}
export interface BaseCreateInput {}
export interface BaseUpdateInput extends Partial<BaseCreateInput> {}
```

### **Concrete Implementation Example**

#### **Expense Repository** (30 lines vs 200+ before)
```typescript
export class ExpenseRepository extends BaseRepository<ExpenseDto, CreateExpenseDto, UpdateExpenseDto> {
  protected override getTable() { return expenses; }
  protected override getResourceName() { return 'Expense'; }

  // Only expense-specific methods needed
  async calculateMonthlyTotal(userId: string): Promise<number> { ... }
}
```

#### **Expense Service** (50 lines vs 300+ before)
```typescript
export class ExpenseService extends BaseService<ExpenseDto, CreateExpenseDto, UpdateExpenseDto, ExpenseResponseDto> {
  override transformToResponse(entity: ExpenseDto): ExpenseResponseDto {
    return expenseDtoHelpers.toResponseDto(entity);
  }

  // Only expense-specific business logic
  async calculateExpenseSummary(userId: string): Promise<ExpenseSummaryDto> { ... }
}
```

#### **Expense Controller** (25 lines vs 150+ before)
```typescript
export class ExpenseController extends BaseController<ExpenseDto, any, any, CreateExpenseDto, UpdateExpenseDto, ExpenseResponseDto> {
  protected service = new ExpenseService();
  protected createDtoValidator = expenseValidationSchemas.createExpense;
  protected updateDtoValidator = expenseValidationSchemas.updateExpense;
}
```

### **API Endpoints** (5 lines each vs 50+ before)
```typescript
// server/api/expenses/index.get.ts
import { ExpenseController } from '../../controllers/ExpenseController';
const expenseController = new ExpenseController();
export default defineEventHandler(async (event) => {
  return await expenseController.getAllExpenses(event);
});

// server/api/expenses/index.post.ts
import { ExpenseController } from '../../controllers/ExpenseController';
const expenseController = new ExpenseController();
export default defineEventHandler(async (event) => {
  return await expenseController.createExpense(event);
});

// ... and so on for all CRUD operations
```

### **Adding New Entities** (20 lines vs 200+ before)
```typescript
// New entity controller - inherits everything!
export class NewEntityController extends BaseController<
  NewEntity, CreateInput, UpdateInput, CreateDto, UpdateDto, ResponseDto
> {
  constructor() {
    super(new NewEntityService(), createSchema, updateSchema);
  }
}

// API endpoints - just 5 lines each
export default defineEventHandler(async (event) => {
  return await newEntityController.getAll(event);
});
```

## 📊 Architecture Comparison

| Aspect | Before | After (Base Layers) | Improvement |
|--------|--------|-------------------|-------------|
| **Lines per endpoint** | 50-80 | 5 | **90% reduction** |
| **New entity setup** | 200+ lines | 20 lines | **90% reduction** |
| **Code duplication** | High | None | **100% elimination** |
| **Type safety** | Partial | Complete | **Full coverage** |
| **Testing effort** | High | Low | **Easier testing** |
| **Maintenance** | Scattered | Centralized | **Single source** |

## 🛠️ Core Components

### 1. Security Middleware (`server/middleware/security.ts`)

**Automatic Protection:**
- ✅ **Rate limiting** (configurable on/off)
- ✅ **Security headers** (HSTS, XSS, Content-Type, etc.)
- ✅ **CORS protection** (environment-based)
- ✅ **Audit logging** (comprehensive security events)
- ✅ **Authentication** (automatic for protected routes)

**Configuration:**
```typescript
// Only applies to API routes
if (!url.startsWith('/api/')) return;

// Respects public API routes
if (isPublicApiRoute(url)) {
  addSecurityHeaders(event);
  return;
}
```

### 2. Legacy CRUD Helper Functions (`server/utils/crud-helpers.ts`)

> **⚠️ DEPRECATED**: These helpers are maintained for backward compatibility but are **not used** in the current base layer architecture. All new development should use the base layers instead.

**Database Operations:**
```typescript
export const dbOperations = {
  findAll: async <T>(table: any, userId: string, orderBy?: any) => { ... },
  findById: async <T>(table: any, resourceId: string, userId: string) => { ... },
  create: async <T>(table: any, data: any, userId: string) => { ... },
  update: async <T>(table: any, resourceId: string, data: any, userId: string) => { ... },
  delete: async (table: any, resourceId: string, userId: string) => { ... }
};
```

**Response Handlers:**
```typescript
export const crudResponses = {
  created: <T>(data: T) => createSuccessResponse(data),
  updated: <T>(data: T) => createSuccessResponse(data),
  deleted: (message?: string) => createSuccessResponse({ message }),
};
```

### 3. Authentication Guards (`utils/security/guards.ts`)

**Developer-Friendly Security:**
```typescript
// Simple authentication
export const requireAuth = (handler: any) => { ... };

// Future-ready role-based access
export const requireRole = (role: string) => (handler: any) => { ... };

// Optional authentication
export const withOptionalAuth = (handler: any) => { ... };
```

## 📋 API Endpoint Patterns (Updated)

### Current Implementation (Base Layer Architecture)

All API endpoints now use the base layer architecture for maximum consistency and minimal code:

#### 1. List All Resources
```typescript
// server/api/expenses/index.get.ts (CURRENT)
import { ExpenseController } from '../../controllers/ExpenseController';

const expenseController = new ExpenseController();

export default defineEventHandler(async (event) => {
  return await expenseController.getAllExpenses(event);
});
```

#### 2. Create New Resource
```typescript
// server/api/expenses/index.post.ts (CURRENT)
import { ExpenseController } from '../../controllers/ExpenseController';

const expenseController = new ExpenseController();

export default defineEventHandler(async (event) => {
  return await expenseController.createExpense(event);
});
```

#### 3. Get Single Resource
```typescript
// server/api/expenses/[id].get.ts (CURRENT)
import { ExpenseController } from '../../controllers/ExpenseController';

const expenseController = new ExpenseController();

export default defineEventHandler(async (event) => {
  return await expenseController.getExpenseById(event);
});
```

#### 4. Update Resource
```typescript
// server/api/expenses/[id].put.ts (CURRENT)
import { ExpenseController } from '../../controllers/ExpenseController';

const expenseController = new ExpenseController();

export default defineEventHandler(async (event) => {
  return await expenseController.updateExpense(event);
});
```

#### 5. Delete Resource
```typescript
// server/api/expenses/[id].delete.ts (CURRENT)
import { ExpenseController } from '../../controllers/ExpenseController';

const expenseController = new ExpenseController();

export default defineEventHandler(async (event) => {
  return await expenseController.deleteExpense(event);
});
```

### Custom Endpoints (Summary, Reports, etc.)

```typescript
// server/api/expenses/summary.get.ts (CURRENT)
import { ExpenseController } from '../../controllers/ExpenseController';

const expenseController = new ExpenseController();

export default defineEventHandler(async (event) => {
  return await expenseController.getExpenseSummary(event);
});
```

### Legacy Patterns (For Reference Only)

> **⚠️ DEPRECATED**: The following patterns are outdated and should not be used for new development. They are kept for reference only.

#### Old Pattern Example:
```typescript
// OLD WAY - Don't use this pattern anymore!
import { handleApiError } from '../../utils/validation';
import { validateBody } from '../../utils/validation';
import { createExpenseSchema } from '../../schemas/expenses';
import { db } from '../../db';
import { expenses } from '../../db/schema';
import { dbOperations, crudResponses } from '../../utils/crud-helpers';
import { randomUUID } from 'crypto';

export default defineEventHandler(async (event) => {
  try {
    const userId = event.context.user.id;
    const data = await validateBody(event, createExpenseSchema);

    const newExpense = {
      id: randomUUID(),
      userId: userId,
      name: data.name,
      amount: data.amount.toString(),
      category: data.category,
      frequency: data.frequency,
      priority: data.priority,
      provider: data.provider || null,
      nextDueDate: data.nextDueDate ? new Date(data.nextDueDate) : null,
    };

    const createdExpense = await dbOperations.create(expenses, newExpense, userId, 'Expense');
    return crudResponses.created(createdExpense);
  } catch (error) {
    return handleApiError(error);
  }
});
```

## 🔧 Adding New API Endpoints

### Step 1: Create TypeScript Types

**File**: `types/new-entity.ts`
```typescript
export interface NewEntity {
  id: string;
  userId: string;
  name: string;
  // ... other fields
}

export interface CreateNewEntityInput {
  name: string;
  // ... other fields
}
```

### Step 2: Create Database Schema

**Update**: `server/db/schema.ts`
```typescript
export const newEntities = pgTable('new_entities', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  // ... other fields
});
```

### Step 3: Create Validation Schemas

**File**: `server/schemas/new-entity.ts`
```typescript
import { z } from 'zod';

export const createNewEntitySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  // ... other validations
});

export const newEntityIdSchema = z.string().uuid();
```

### Step 4: Create API Endpoints

**File**: `server/api/new-entities/index.get.ts`
```typescript
import { handleApiError } from '../../utils/validation';
import { dbOperations, crudResponses } from '../../utils/crud-helpers';
import { newEntities } from '../../db/schema';

export default defineEventHandler(async (event) => {
  try {
    const userId = event.context.user.id;
    const entities = await dbOperations.findAll(newEntities, userId);
    return crudResponses.created({ entities, total: entities.length });
  } catch (error) {
    return handleApiError(error);
  }
});
```

**File**: `server/api/new-entities/index.post.ts`
```typescript
import { handleApiError } from '../../utils/validation';
import { validateBody } from '../../utils/validation';
import { createNewEntitySchema } from '../../schemas/new-entity';
import { db } from '../../db';
import { newEntities } from '../../db/schema';
import { dbOperations, crudResponses } from '../../utils/crud-helpers';
import { randomUUID } from 'crypto';

export default defineEventHandler(async (event) => {
  try {
    const userId = event.context.user.id;
    const data = await validateBody(event, createNewEntitySchema);

    const newEntity = {
      id: randomUUID(),
      userId: userId,
      name: data.name,
      // ... other fields
    };

    const createdEntity = await dbOperations.create(newEntities, newEntity, userId, 'NewEntity');
    return crudResponses.created(createdEntity);
  } catch (error) {
    return handleApiError(error);
  }
});
```

**File**: `server/api/new-entities/[id].get.ts`
```typescript
import { handleApiError } from '../../utils/validation';
import { validateParams } from '../../utils/validation';
import { newEntityIdSchema } from '../../schemas/new-entity';
import { db } from '../../db';
import { newEntities } from '../../db/schema';
import { dbOperations, crudResponses } from '../../utils/crud-helpers';

export default defineEventHandler(async (event) => {
  try {
    const userId = event.context.user.id;
    const params = validateParams(event, newEntityIdSchema);
    const id = params as string;

    const entity = await dbOperations.findById(newEntities, id, userId, 'NewEntity');
    return crudResponses.created(entity);
  } catch (error) {
    return handleApiError(error);
  }
});
```

### Step 5: Update Configuration

**Update**: `config/app.ts`
```typescript
navigation: {
  main: [
    // ... existing items
    {
      id: 'new-entities',
      label: 'New Entities',
      path: '/new-entities',
      icon: 'IconPlus',
      description: 'Manage new entities',
      requiredAuth: true,
    },
  ]
}
```

## 🎯 Key Benefits

### **For Developers:**
- **90% less boilerplate code** - focus on business logic
- **Consistent patterns** - same structure for all entities
- **Automatic security** - no need to remember auth checks
- **Type safety** - full TypeScript coverage
- **Easy testing** - clean separation of concerns

### **For Maintenance:**
- **Single source of truth** - CRUD logic centralized
- **Consistent error handling** - standardized responses
- **Easy to extend** - add new entities quickly
- **Comprehensive logging** - full audit trail

### **For Security:**
- **Automatic protection** - all endpoints protected by default
- **Rate limiting** - abuse protection
- **Security headers** - modern security standards
- **Audit compliance** - comprehensive logging

## 📊 API Response Format

### Success Response
```typescript
{
  "success": true,
  "data": { /* your data */ },
  "message": "Operation completed successfully"
}
```

### Error Response
```typescript
{
  "success": false,
  "error": "User-friendly error message",
  "statusCode": 400
}
```

## 🔒 Security Features

### Automatic Security
- **Authentication** - automatic user verification
- **Authorization** - user ownership validation
- **Rate limiting** - configurable request limits
- **Security headers** - HSTS, XSS, Content-Type protection
- **Audit logging** - comprehensive security event tracking

### Configuration-Driven
```typescript
// Easy to modify security settings
export const SECURITY_CONFIG = {
  rateLimiting: { enabled: true, maxRequests: 100 },
  publicApiRoutes: ['/api/auth/*'],
  securityHeaders: { enabled: true },
};
```

## 🚀 Performance Features

### Optimized Database Queries
- **User-scoped queries** - automatic user filtering
- **Efficient ordering** - configurable sorting
- **Minimal data transfer** - only necessary fields

### Caching Ready
- **Session caching** - Better Auth handles session optimization
- **Response caching** - ready for CDN integration
- **Database optimization** - indexed queries

## 📈 Monitoring & Analytics

### Built-in Logging
```typescript
// Automatic logging for:
logger.info('API Access', { url, method, ip });
logger.info('Authentication successful', { userId, url });
logger.warn('Rate limit exceeded', { ip, count });
logger.error('Database error', { operation, error });
```

### Security Monitoring
- **Failed authentication attempts**
- **Rate limit violations**
- **Suspicious activities**
- **API access patterns**

## 🧪 Testing API Endpoints

### Unit Testing
```typescript
// tests/server/api/expenses/index.get.test.ts
import { describe, it, expect } from 'vitest';

describe('/api/expenses', () => {
  it('should return user expenses', async () => {
    // Test implementation
  });
});
```

### Integration Testing
```typescript
// Test with real database
describe('Expense API Integration', () => {
  it('should create, read, update, delete expense', async () => {
    // Full integration test
  });
});
```

## 🔧 Troubleshooting

### Common Issues

#### 1. Authentication Errors
```typescript
// Check if user is authenticated
console.log(event.context.user); // Should show user object
```

#### 2. Database Connection Issues
```typescript
// Check database connectivity
const expenses = await db.select().from(expenses).limit(1);
```

#### 3. Validation Errors
```typescript
// Check validation schemas
const data = await validateBody(event, createExpenseSchema);
```

### Debug Mode
```typescript
// Enable debug logging
logger.debug('API Request', { url, method, body: event.node.req.body });
```

## 📋 API Development Checklist

### Before Development
- [ ] **Define TypeScript interfaces** in `/types`
- [ ] **Create database schema** in `/server/db/schema.ts`
- [ ] **Create validation schemas** in `/server/schemas`
- [ ] **Plan API endpoints** and their functionality

### During Development
- [ ] **Use helper functions** for common operations
- [ ] **Follow consistent patterns** for all endpoints
- [ ] **Add proper error handling** with logging
- [ ] **Test each endpoint** individually

### Before Deployment
- [ ] **Test all CRUD operations** work correctly
- [ ] **Verify security middleware** is protecting endpoints
- [ ] **Check error handling** provides user-friendly messages
- [ ] **Validate rate limiting** and security headers

## 🎯 Best Practices

### 1. **Consistent Error Handling**
```typescript
// ✅ Good: Use helper functions
try {
  const expense = await dbOperations.findById(expenses, id, userId, 'Expense');
  return crudResponses.created(expense);
} catch (error) {
  return handleApiError(error);
}

// ❌ Bad: Manual error handling
try {
  // ... database operation
} catch (error) {
  console.error('Error:', error);
  return { success: false, error: 'Something went wrong' };
}
```

### 2. **Type Safety**
```typescript
// ✅ Good: Proper TypeScript
const userId = event.context.user.id; // Guaranteed to exist
const params = validateParams(event, expenseIdSchema);
const id = params as string; // Type assertion for router params

// ❌ Bad: Any types
const userId = event.context.user?.id; // May be undefined
const id = params.id; // Type unknown
```

### 3. **Security First**
```typescript
// ✅ Good: Security by default
export default defineEventHandler(async (event) => {
  // Auth automatically handled by middleware
  const userId = event.context.user.id; // Guaranteed authenticated
});

// ❌ Bad: Manual security (easy to forget)
export default defineEventHandler(async (event) => {
  // Forgot auth check - security vulnerability!
});
```

## 🚀 Advanced Patterns

### Custom Business Logic
```typescript
// server/api/expenses/advanced-analytics.get.ts
export default defineEventHandler(async (event) => {
  try {
    const userId = event.context.user.id;

    // Custom business logic
    const expenses = await dbOperations.findAll(expenses, userId);
    const analytics = calculateAdvancedAnalytics(expenses);

    return crudResponses.created({ analytics });
  } catch (error) {
    return handleApiError(error);
  }
});
```

### Aggregated Endpoints
```typescript
// server/api/dashboard/summary.get.ts
export default defineEventHandler(async (event) => {
  try {
    const userId = event.context.user.id;

    // Aggregate data from multiple sources
    const [expenses, budgets, goals] = await Promise.all([
      dbOperations.findAll(expenses, userId),
      dbOperations.findAll(budgets, userId),
      dbOperations.findAll(goals, userId),
    ]);

    const summary = {
      totalExpenses: expenses.length,
      activeBudgets: budgets.filter(b => b.active).length,
      completedGoals: goals.filter(g => g.completed).length,
    };

    return crudResponses.created({ summary });
  } catch (error) {
    return handleApiError(error);
  }
});
```

## 🆕 Implementing New Features (Updated Guide)

### Step 1: Define Your Entity Structure

**Create TypeScript interfaces** in `types/your-entity.ts`:
```typescript
export interface YourEntity {
  id: string;
  userId: string;
  name: string;
  description?: string;
  amount?: number;
  // ... other fields
}

export interface CreateYourEntityDto {
  name: string;
  description?: string;
  amount?: number;
}

export interface UpdateYourEntityDto {
  name?: string;
  description?: string;
  amount?: number;
}
```

### Step 2: Create Database Schema

**Update** `server/db/schema.ts`:
```typescript
export const yourEntities = pgTable('your_entities', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  amount: numeric('amount'),
  // ... other fields
});
```

### Step 3: Create Validation Schemas

**File**: `server/schemas/your-entity.ts`:
```typescript
import { z } from 'zod';
import { baseValidationSchemas } from '../dto/base/BaseDto';

export const createYourEntitySchema = z.object({
  name: baseValidationSchemas.nonEmptyString,
  description: baseValidationSchemas.optionalString,
  amount: baseValidationSchemas.optionalPositiveNumber,
});

export const updateYourEntitySchema = createYourEntitySchema.partial();
export const yourEntityIdSchema = baseValidationSchemas.uuid;
```

### Step 4: Create Entity-Specific Components

#### **Repository** (inherits 95% functionality):
```typescript
// server/repositories/YourEntityRepository.ts
import { BaseRepository } from './base/BaseRepository';
import { yourEntities } from '../db/schema';

export class YourEntityRepository extends BaseRepository<YourEntityDto, CreateYourEntityDto, UpdateYourEntityDto> {
  protected override getTable() { return yourEntities; }
  protected override getResourceName() { return 'YourEntity'; }

  // Add only entity-specific database methods
  async findByAmount(amount: number, userId: string): Promise<YourEntityDto[]> {
    // Custom query logic here
  }
}
```

#### **Service** (inherits 95% functionality):
```typescript
// server/services/YourEntityService.ts
import { BaseService } from './base/BaseService';
import { YourEntityRepository } from '../repositories/YourEntityRepository';
import { YourEntityTransformer } from '../utils/YourEntityTransformer';

export class YourEntityService extends BaseService<
  YourEntityDto,
  CreateYourEntityDto,
  UpdateYourEntityDto,
  YourEntityResponseDto
> {
  protected repository = new YourEntityRepository();

  override transformToResponse(entity: YourEntityDto): YourEntityResponseDto {
    return YourEntityTransformer.toResponseDto(entity);
  }

  // Add only entity-specific business logic
  async getYourEntityAnalytics(userId: string): Promise<YourEntityAnalyticsDto> {
    // Custom business logic here
  }
}
```

#### **Controller** (inherits 95% functionality):
```typescript
// server/controllers/YourEntityController.ts
import { BaseController } from './base/BaseController';
import { YourEntityService } from '../services/YourEntityService';

export class YourEntityController extends BaseController<
  YourEntityDto,
  any, any,
  CreateYourEntityDto,
  UpdateYourEntityDto,
  YourEntityResponseDto
> {
  protected service = new YourEntityService();
  protected createDtoValidator = createYourEntitySchema;
  protected updateDtoValidator = updateYourEntitySchema;

  // Add only entity-specific HTTP handling
  async getYourEntityAnalytics(event: any) {
    const userId = this.getUserId(event);
    const analytics = await this.service.getYourEntityAnalytics(userId);

    return {
      success: true,
      data: analytics,
      message: 'Analytics retrieved successfully'
    };
  }
}
```

#### **Transformer** (centralized transformations):
```typescript
// server/utils/YourEntityTransformer.ts
import { YourEntityDto, CreateYourEntityDto, UpdateYourEntityDto, YourEntityResponseDto } from '../dto/your-entity.dto';

export class YourEntityTransformer {
  static fromDatabaseEntity(dbEntity: any): YourEntityDto { /* ... */ }
  static toDatabaseEntity(dto: CreateYourEntityDto, userId: string): any { /* ... */ }
  static toUpdateEntity(dto: UpdateYourEntityDto): any { /* ... */ }
  static toResponseDto(entity: YourEntityDto): YourEntityResponseDto { /* ... */ }
  static validateYourEntityData(dto: CreateYourEntityDto | UpdateYourEntityDto): void { /* ... */ }
  // ... all transformations in ONE place!
}
```

### Step 5: Create API Endpoints (5 lines each!)

```typescript
// server/api/your-entities/index.get.ts
import { YourEntityController } from '../../controllers/YourEntityController';
const controller = new YourEntityController();
export default defineEventHandler(async (event) => {
  return await controller.getAll(event);
});

// server/api/your-entities/index.post.ts
import { YourEntityController } from '../../controllers/YourEntityController';
const controller = new YourEntityController();
export default defineEventHandler(async (event) => {
  return await controller.create(event);
});

// server/api/your-entities/[id].get.ts
import { YourEntityController } from '../../controllers/YourEntityController';
const controller = new YourEntityController();
export default defineEventHandler(async (event) => {
  return await controller.getById(event);
});

// server/api/your-entities/[id].put.ts
import { YourEntityController } from '../../controllers/YourEntityController';
const controller = new YourEntityController();
export default defineEventHandler(async (event) => {
  return await controller.update(event);
});

// server/api/your-entities/[id].delete.ts
import { YourEntityController } from '../../controllers/YourEntityController';
const controller = new YourEntityController();
export default defineEventHandler(async (event) => {
  return await controller.delete(event);
});
```

### Step 6: Update Configuration

**Update** `config/app.ts`:
```typescript
navigation: {
  main: [
    // ... existing items
    {
      id: 'your-entities',
      label: 'Your Entities',
      path: '/your-entities',
      icon: 'IconPlus',
      description: 'Manage your entities',
      requiredAuth: true,
    },
  ]
}
```

### 🎯 **New Feature Development Benefits**

| Feature | Before (Base Layers) | After (Centralized) | Improvement |
|---------|---------------------|-------------------|-------------|
| **New Entity Setup** | 200+ lines | 20 lines | **90% reduction** |
| **Code Duplication** | High | Zero | **100% elimination** |
| **Transformation Logic** | Scattered | Centralized | **Single source** |
| **Validation Logic** | Duplicated | Centralized | **Single source** |
| **Business Logic** | Mixed | Separated | **Clean separation** |
| **Testing Effort** | Complex | Simple | **Much easier** |

### 🚀 **Quick Start Commands**

```bash
# 1. Create new entity structure
mkdir -p types server/dto server/repositories server/services server/controllers server/utils

# 2. Copy and modify existing entity files
cp server/dto/expense.dto.ts server/dto/your-entity.dto.ts
cp server/repositories/ExpenseRepository.ts server/repositories/YourEntityRepository.ts
cp server/services/ExpenseService.ts server/services/YourEntityService.ts
cp server/controllers/ExpenseController.ts server/controllers/YourEntityController.ts
cp server/utils/ExpenseTransformer.ts server/utils/YourEntityTransformer.ts

# 3. Update all files with your entity name and fields
# 4. Create API endpoints (5 lines each)
# 5. Update navigation config
# 6. Test your new feature!
```

### 📋 **Development Workflow**

1. **Plan your entity** structure and relationships
2. **Copy from existing** entity as template
3. **Modify for your needs** (20 lines vs 200+ before)
4. **Create API endpoints** (5 lines each)
5. **Test thoroughly** with the clean architecture
6. **Deploy confidently** with proven patterns

This architecture makes adding new features a **configuration exercise** rather than a **coding exercise**!

## 📚 Further Reading

- **[Security Guide](SECURITY.md)** - Detailed security architecture
- **[Feature Development](FEATURE_DEVELOPMENT.md)** - Adding new features
- **[Deployment Guide](DEPLOYMENT.md)** - Production deployment
- **[Governance Document](../docs/Nuxt%20Project%20Governance%20&%20Technical%20Architecture.md)** - Architecture guidelines

---

**API Architecture Last Updated**: 2025-10-20
**Review Frequency**: Monthly or when adding new API endpoints
