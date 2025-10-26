# Server-Side Architecture Guide

## Overview

This Nuxt application follows a simplified, pragmatic architecture that balances simplicity with best practices. The architecture consists of three main layers:

```
API Routes → Services → Database
              ↓
        Domain Utils (Business Logic)
```

## Architecture Principles

1. **Separation of Concerns** - Each layer has a clear responsibility
2. **Domain-Driven Design** - Business logic lives in domain utils
3. **Single Responsibility** - One service class per domain/feature
4. **Simplicity First** - No over-engineering, no unnecessary abstractions
5. **Testability** - Pure functions in domain layer, injectable services

## Layer Responsibilities

### 1. API Routes (`server/api/`)

**Purpose**: HTTP request/response handling

**Responsibilities**:
- Parse request parameters and body
- Validate input using Zod schemas
- Call appropriate service methods
- Format responses
- Handle errors

**Guidelines**:
- Keep routes thin (10-20 lines)
- Always validate input
- Use try-catch for error handling
- Return consistent response format

**Example**:
```typescript
// server/api/expenses/index.post.ts
import { expenseService } from '~/server/services/expenses.service';
import { createExpenseSchema } from '~/server/schemas/expenses';
import { getUserId, createSuccessResponse, handleApiError } from '~/server/utils/validation';

export default defineEventHandler(async (event) => {
  try {
    const userId = getUserId(event);
    const body = await readBody(event);

    // Validate with Zod
    const validatedData = createExpenseSchema.parse(body);

    // Call service
    const newExpense = await expenseService.createExpense(validatedData, userId);

    return createSuccessResponse(newExpense, 'Expense created successfully');
  } catch (error) {
    return handleApiError(error);
  }
});
```

### 2. Services (`server/services/`)

**Purpose**: Database operations and coordination

**Responsibilities**:
- All CRUD operations for a domain
- Database queries
- Data transformation (DB ↔ API format)
- Calling domain utils for business logic
- Transaction management

**Guidelines**:
- One service class per domain/feature
- Export a singleton instance
- Use domain utils for calculations/business rules
- Keep database queries here
- Methods should be focused and single-purpose

**Example**:
```typescript
// server/services/expenses.service.ts
export class ExpenseService {
  async getAllExpenses(userId: string): Promise<Expense[]> {
    return await db
      .select()
      .from(expenses)
      .where(eq(expenses.userId, userId))
      .orderBy(expenses.createdAt);
  }

  async createExpense(input: CreateExpenseInput, userId: string): Promise<Expense> {
    const [newExpense] = await db
      .insert(expenses)
      .values({ ...input, userId })
      .returning();
    return newExpense;
  }

  // ... more CRUD methods
}

export const expenseService = new ExpenseService();
```

### 3. Domain Utils (`utils/domain/`)

**Purpose**: Pure business logic and calculations

**Responsibilities**:
- Business calculations (e.g., expense frequency conversions)
- Pure functions (no side effects)
- Domain-specific transformations
- Business rules validation

**Guidelines**:
- Only pure functions (same input = same output)
- No database access
- No HTTP requests
- Highly testable
- Well documented with examples

**Example**:
```typescript
// utils/domain/expenses/calculations.ts
export function convertToMonthlyAmount(amount: number, frequency: number): number {
  switch (frequency) {
    case ExpenseFrequency.WEEKLY:
      return amount * TIME_CONSTANTS.WEEKS_PER_MONTH;
    case ExpenseFrequency.MONTHLY:
      return amount;
    case ExpenseFrequency.YEARLY:
      return amount / TIME_CONSTANTS.MONTHS_PER_YEAR;
    // ...
  }
}
```

### 4. Schemas (`server/schemas/`)

**Purpose**: Input validation

**Responsibilities**:
- Zod validation schemas
- Type definitions derived from schemas
- Input/output contracts

**Guidelines**:
- One file per domain
- Export both schemas and types
- Clear error messages

**Example**:
```typescript
// server/schemas/expenses.ts
export const createExpenseSchema = z.object({
  name: z.string().min(1).max(100),
  amount: z.number().positive().max(999999.99),
  category: z.nativeEnum(ExpenseCategory),
  // ...
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
```

## File Structure

```
server/
├── api/                        # API routes (thin handlers)
│   └── expenses/
│       ├── index.get.ts       # GET /api/expenses
│       ├── index.post.ts      # POST /api/expenses
│       ├── [id].get.ts        # GET /api/expenses/:id
│       ├── [id].put.ts        # PUT /api/expenses/:id
│       ├── [id].delete.ts     # DELETE /api/expenses/:id
│       └── summary.get.ts     # GET /api/expenses/summary
│
├── services/                   # Service layer (DB operations)
│   └── expenses.service.ts    # All expense CRUD in one place
│
├── schemas/                    # Validation schemas
│   └── expenses.ts            # Zod schemas for expenses
│
├── db/                        # Database
│   ├── index.ts              # DB connection
│   └── schema.ts             # Drizzle schema definitions
│
└── utils/                     # Utilities
    ├── validation.ts         # Error handling, responses
    └── ...

utils/                         # Shared utilities (available everywhere)
└── domain/                    # Domain logic
    └── expenses/
        ├── index.ts          # Barrel export
        └── calculations.ts   # Pure business logic functions
```

## Adding a New Feature

Follow these steps to add a new domain/feature (e.g., "budgets"):

### Step 1: Create Database Schema
```typescript
// server/db/schema.ts
export const budgets = pgTable('budgets', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  amount: decimal('amount').notNull(),
  // ... more fields
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
```

### Step 2: Create Validation Schemas
```typescript
// server/schemas/budgets.ts
import { z } from 'zod';

export const createBudgetSchema = z.object({
  name: z.string().min(1).max(100),
  amount: z.number().positive(),
  // ... more fields
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
```

### Step 3: Create Service
```typescript
// server/services/budgets.service.ts
import { db } from '../db';
import { budgets } from '../db/schema';

export class BudgetService {
  async getAllBudgets(userId: string) {
    return await db.select().from(budgets).where(eq(budgets.userId, userId));
  }

  async createBudget(input: CreateBudgetInput, userId: string) {
    const [newBudget] = await db.insert(budgets).values({ ...input, userId }).returning();
    return newBudget;
  }

  // ... more CRUD methods
}

export const budgetService = new BudgetService();
```

### Step 4: Create API Routes
```typescript
// server/api/budgets/index.get.ts
import { budgetService } from '~/server/services/budgets.service';
import { getUserId, createSuccessResponse, handleApiError } from '~/server/utils/validation';

export default defineEventHandler(async (event) => {
  try {
    const userId = getUserId(event);
    const budgets = await budgetService.getAllBudgets(userId);
    return createSuccessResponse(budgets);
  } catch (error) {
    return handleApiError(error);
  }
});
```

### Step 5 (Optional): Add Domain Logic
```typescript
// utils/domain/budgets/calculations.ts
export function calculateBudgetUtilization(spent: number, budget: number): number {
  return (spent / budget) * 100;
}
```

## Best Practices

### Error Handling
- Always use try-catch in API routes
- Use `handleApiError()` for consistent error responses
- Create custom error classes for specific cases (NotFoundError, ValidationError)

### Validation
- Validate at the API route level using Zod schemas
- Return clear, user-friendly error messages
- Use Zod transformations for type coercion when appropriate

### Database Queries
- Keep all queries in service classes
- Use Drizzle ORM query builder
- Validate ownership for user-specific resources
- Use transactions for multi-step operations

### Testing
- Test domain utils extensively (pure functions are easy to test)
- Test services with database mocks
- Integration test API routes

### Performance
- Use database indexes on frequently queried fields
- Batch operations when possible
- Cache expensive calculations
- Use SQL aggregations instead of JS calculations when appropriate

## Migration from Old Architecture

If you're migrating from the old Controller/Service/Repository/Factory pattern:

1. **Start with one feature** - Migrate expenses first as a template
2. **Move CRUD to service** - Consolidate Repository + Service into one service class
3. **Simplify routes** - Remove controller, call service directly
4. **Delete abstractions** - Remove BaseController, BaseService, BaseFactory, etc.
5. **Keep domain logic** - Move pure business logic to `utils/domain/`
6. **Clean up** - Delete unused files and dependencies

## Common Patterns

### Pagination
```typescript
// Service method
async getPaginatedExpenses(userId: string, page: number, limit: number) {
  const offset = (page - 1) * limit;

  const [data, countResult] = await Promise.all([
    db.select().from(expenses).where(eq(expenses.userId, userId)).limit(limit).offset(offset),
    db.select({ count: sql`count(*)` }).from(expenses).where(eq(expenses.userId, userId))
  ]);

  const total = countResult[0].count;

  return {
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
}
```

### Filtering
```typescript
// Service method with dynamic filters
async getFilteredExpenses(userId: string, filters: { category?: string }) {
  const conditions = [eq(expenses.userId, userId)];

  if (filters.category) {
    conditions.push(eq(expenses.category, filters.category));
  }

  return await db.select().from(expenses).where(and(...conditions));
}
```

### Complex Calculations
```typescript
// Use domain utils for calculations
async getExpenseSummary(userId: string) {
  const expenses = await this.getAllExpenses(userId);

  // Use domain logic
  const expenseData = expenses.map(e => ({
    amount: parseFloat(e.amount),
    frequency: this.mapFrequency(e.frequency)
  }));

  const monthlyTotal = calculateTotalMonthlyExpenses(expenseData);

  return { monthlyTotal, yearlyTotal: monthlyTotal * 12 };
}
```

## Questions?

This architecture is designed to be:
- **Simple** - Easy to understand and modify
- **Scalable** - Can grow with your application
- **Maintainable** - Clear separation of concerns
- **Testable** - Pure functions and injectable services

For questions or improvements, refer to the team lead or update this documentation.
