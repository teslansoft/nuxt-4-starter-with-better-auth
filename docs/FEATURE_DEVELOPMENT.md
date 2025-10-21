# 🛠️ Feature Development Guide

## Overview

This guide explains how to add new features to the Nuxt 4 Starter Template while following the established governance and architecture guidelines.

## 📋 Development Process

### 1. Plan Your Feature

Before writing code, plan your feature:

```typescript
// Example: Adding a "Budget" feature

const featurePlan = {
  name: 'Budget Management',
  domain: 'budgets',
  components: [
    'BudgetList.vue',
    'BudgetForm.vue',
    'BudgetCard.vue',
    'BudgetSummary.vue'
  ],
  api: [
    '/api/budgets',
    '/api/budgets/[id]',
    '/api/budgets/summary'
  ],
  types: [
    'Budget',
    'CreateBudgetInput',
    'UpdateBudgetInput'
  ],
  domainLogic: [
    'calculateBudgetProgress',
    'validateBudgetAllocation',
    'getBudgetRecommendations'
  ]
};
```

### 2. Create TypeScript Types

**File**: `types/budget.ts`

```typescript
export interface Budget {
  id: string;
  userId: string;
  name: string;
  totalAmount: number;
  spentAmount: number;
  category: string;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBudgetInput {
  name: string;
  totalAmount: number;
  category: string;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  endDate: string;
}

export interface UpdateBudgetInput extends Partial<CreateBudgetInput> {
  id: string;
}
```

**Update**: `types/index.ts`

```typescript
export * from './budget';
```

### 3. Create Domain Logic

**File**: `utils/domain/budgets/calculations.ts`

```typescript
/**
 * Calculate budget progress percentage
 * @param spent - Amount already spent
 * @param total - Total budget amount
 * @returns Progress as percentage (0-100)
 */
export function calculateBudgetProgress(spent: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min((spent / total) * 100, 100);
}

/**
 * Validate budget allocation doesn't exceed total
 * @param expenses - Array of expense amounts
 * @param totalBudget - Total budget amount
 * @returns Validation result with errors if any
 */
export function validateBudgetAllocation(
  expenses: number[],
  totalBudget: number
): { isValid: boolean; errors: string[] } {
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense, 0);

  if (totalExpenses > totalBudget) {
    return {
      isValid: false,
      errors: ['Total expenses exceed budget limit']
    };
  }

  return { isValid: true, errors: [] };
}

/**
 * Get budget recommendations based on spending patterns
 * @param budgets - Array of existing budgets
 * @param expenses - Array of recent expenses
 * @returns Budget recommendations
 */
export function getBudgetRecommendations(
  budgets: Budget[],
  expenses: Expense[]
): BudgetRecommendation[] {
  // Implementation for budget recommendations
  return [];
}
```

**File**: `utils/domain/budgets/index.ts`

```typescript
export * from './calculations';
export * from './validators';
```

**Update**: `utils/domain/index.ts`

```typescript
export * from './budgets';
```

### 4. Create Database Schema

**Update**: `server/db/schema.ts`

```typescript
// Add budget table
export const budgets = pgTable('budgets', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  totalAmount: decimal('total_amount', { precision: 10, scale: 2 }).notNull(),
  spentAmount: decimal('spent_amount', { precision: 10, scale: 2 }).default('0'),
  category: varchar('category', { length: 50 }).notNull(),
  period: varchar('period', { length: 20 }).notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Add relations
export const budgetsRelations = relations(budgets, ({ one }) => ({
  user: one(users, {
    fields: [budgets.userId],
    references: [users.id],
  }),
}));
```

### 5. Create API Endpoints

**File**: `server/api/budgets/index.get.ts`

```typescript
import { db } from '../../db';
import { budgets } from '../../db/schema';
import { auth } from '../../utils/auth';
import { handleApiError, createSuccessResponse } from '../../utils/validation';
import { eq } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  try {
    const session = await auth.api.getSession(event);
    if (!session?.user?.id) {
      throw new UnauthorizedError('Authentication required');
    }

    const userBudgets = await db
      .select()
      .from(budgets)
      .where(eq(budgets.userId, session.user.id));

    return createSuccessResponse(userBudgets);
  } catch (error) {
    return handleApiError(error);
  }
});
```

**File**: `server/api/budgets/index.post.ts`

```typescript
import { db } from '../../db';
import { budgets } from '../../db/schema';
import { auth } from '../../utils/auth';
import { handleApiError, createSuccessResponse, validateBody } from '../../utils/validation';
import { createBudgetSchema } from '../../schemas/budgets';
import { randomUUID } from 'crypto';

export default defineEventHandler(async (event) => {
  try {
    const session = await auth.api.getSession(event);
    if (!session?.user?.id) {
      throw new UnauthorizedError('Authentication required');
    }

    const data = await validateBody(event, createBudgetSchema);

    const newBudget = {
      id: randomUUID(),
      userId: session.user.id,
      ...data,
    };

    const [createdBudget] = await db.insert(budgets).values(newBudget).returning();

    return createSuccessResponse(createdBudget);
  } catch (error) {
    return handleApiError(error);
  }
});
```

### 6. Create Store

**File**: `stores/budgets.ts`

```typescript
import { defineStore } from 'pinia';
import type { Budget, CreateBudgetInput, UpdateBudgetInput } from '~/types/budget';
import { calculateBudgetProgress } from '~/utils/domain/budgets';
import { logger } from '~/utils/logger';
import type { ApiError } from '~/types/api';

export const useBudgetsStore = defineStore('budgets', () => {
  // State
  const budgets = ref<Budget[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Actions
  const fetchBudgets = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await $fetch('/api/budgets') as { data: Budget[] };
      budgets.value = response.data;
    } catch (err: unknown) {
      const apiError = err as ApiError;
      const errorMessage = apiError.data?.error?.message || apiError.message || 'Failed to fetch budgets';
      error.value = errorMessage;
      logger.error('Failed to fetch budgets:', err);
    } finally {
      loading.value = false;
    }
  };

  const createBudget = async (budgetData: CreateBudgetInput) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await $fetch('/api/budgets', {
        method: 'POST',
        body: budgetData,
      }) as { data: Budget };

      budgets.value.push(response.data);
      return response.data;
    } catch (err: unknown) {
      const apiError = err as ApiError;
      const errorMessage = apiError.data?.error?.message || apiError.message || 'Failed to create budget';
      error.value = errorMessage;
      logger.error('Failed to create budget:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Getters
  const budgetsByCategory = computed(() => {
    // Group budgets by category using domain functions
    return groupBudgetsByCategory(budgets.value);
  });

  const totalBudgetAmount = computed(() => {
    return budgets.value.reduce((total, budget) => total + parseFloat(budget.totalAmount.toString()), 0);
  });

  const totalSpentAmount = computed(() => {
    return budgets.value.reduce((total, budget) => total + parseFloat(budget.spentAmount.toString()), 0);
  });

  return {
    // State
    budgets: readonly(budgets),
    loading: readonly(loading),
    error: readonly(error),

    // Actions
    fetchBudgets,
    createBudget,

    // Getters
    budgetsByCategory,
    totalBudgetAmount,
    totalSpentAmount,
  };
});
```

### 7. Create Components

**File**: `components/budgets/BudgetCard.vue`

```vue
<template>
  <Card class="p-6">
    <div class="flex items-center justify-between mb-4">
      <div>
        <h3 class="text-lg font-semibold text-gray-900">{{ budget.name }}</h3>
        <p class="text-sm text-gray-600">{{ budget.category }}</p>
      </div>
      <div class="text-right">
        <p class="text-2xl font-bold text-gray-900">
          ${{ formatCurrency(budget.spentAmount) }}
        </p>
        <p class="text-sm text-gray-600">
          of ${{ formatCurrency(budget.totalAmount) }}
        </p>
      </div>
    </div>

    <!-- Progress Bar -->
    <div class="w-full bg-gray-200 rounded-full h-3 mb-4">
      <div
        class="bg-blue-600 h-3 rounded-full transition-all duration-300"
        :style="{ width: progressPercentage + '%' }"
      ></div>
    </div>

    <div class="flex justify-between items-center text-sm">
      <span class="text-gray-600">{{ progressPercentage.toFixed(1) }}% used</span>
      <span class="font-medium" :class="remainingAmount >= 0 ? 'text-green-600' : 'text-red-600'">
        ${{ formatCurrency(remainingAmount) }} remaining
      </span>
    </div>
  </Card>
</template>

<script setup lang="ts">
import type { Budget } from '~/types/budget';
import { calculateBudgetProgress } from '~/utils/domain/budgets';
import { formatCurrency } from '~/utils/formatters';

interface Props {
  budget: Budget;
}

const props = defineProps<Props>();

const progressPercentage = computed(() =>
  calculateBudgetProgress(
    parseFloat(props.budget.spentAmount.toString()),
    parseFloat(props.budget.totalAmount.toString())
  )
);

const remainingAmount = computed(() =>
  parseFloat(props.budget.totalAmount.toString()) - parseFloat(props.budget.spentAmount.toString())
);
</script>
```

### 8. Update Configuration

**Update**: `config/app.ts`

```typescript
// Add budget navigation
navigation: {
  main: [
    // ... existing items
    {
      id: 'budgets',
      label: 'Budgets',
      path: '/budgets',
      icon: 'IconWallet',
      description: 'Manage your budgets',
      requiredAuth: true,
    },
  ]
},

// Enable budget feature
features: {
  // ... existing features
  budgetManagement: true,
}
```

### 9. Create Page

**File**: `pages/budgets/index.vue`

```vue
<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
    <!-- Header -->
    <div class="bg-white/80 backdrop-blur-sm shadow-sm border-b border-white/20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-6">
          <h1 class="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Budgets
          </h1>
          <Button @click="showCreateModal = true">
            <IconPlus class="h-5 w-5 mr-2" />
            Create Budget
          </Button>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div v-if="budgetsStore.loading" class="flex justify-center py-12">
        <IconLoader class="animate-spin h-8 w-8 text-blue-600" />
      </div>

      <div v-else-if="budgetsStore.budgets.length === 0" class="text-center py-12">
        <IconWallet class="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h3 class="text-lg font-medium text-gray-900 mb-2">No budgets yet</h3>
        <p class="text-gray-600 mb-6">Create your first budget to start tracking your expenses.</p>
        <Button @click="showCreateModal = true">
          <IconPlus class="h-5 w-5 mr-2" />
          Create Your First Budget
        </Button>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <BudgetCard
          v-for="budget in budgetsStore.budgets"
          :key="budget.id"
          :budget="budget"
        />
      </div>
    </div>

    <!-- Create Budget Modal -->
    <BudgetFormModal
      v-if="showCreateModal"
      @close="showCreateModal = false"
      @created="handleBudgetCreated"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'default',
  middleware: 'auth'
});

const budgetsStore = useBudgetsStore();
const showCreateModal = ref(false);

// Fetch budgets on page load
onMounted(() => {
  budgetsStore.fetchBudgets();
});

const handleBudgetCreated = () => {
  showCreateModal.value = false;
  budgetsStore.fetchBudgets(); // Refresh the list
};
</script>
```

### 10. Add Tests

**File**: `tests/utils/domain/budgets/calculations.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { calculateBudgetProgress, validateBudgetAllocation } from '~/utils/domain/budgets';

describe('calculateBudgetProgress', () => {
  it('should calculate progress correctly', () => {
    expect(calculateBudgetProgress(50, 100)).toBe(50);
    expect(calculateBudgetProgress(0, 100)).toBe(0);
    expect(calculateBudgetProgress(100, 100)).toBe(100);
  });

  it('should handle zero total', () => {
    expect(calculateBudgetProgress(50, 0)).toBe(0);
  });
});

describe('validateBudgetAllocation', () => {
  it('should validate when expenses are within budget', () => {
    const result = validateBudgetAllocation([25, 25, 25], 100);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should fail when expenses exceed budget', () => {
    const result = validateBudgetAllocation([60, 60], 100);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Total expenses exceed budget limit');
  });
});
```

## 🎯 Configuration System Usage

### Adding Navigation Items

```typescript
// config/app.ts
navigation: {
  main: [
    {
      id: 'budgets',
      label: 'Budgets',
      path: '/budgets',
      icon: 'IconWallet',
      description: 'Manage budgets',
      requiredAuth: true,
    }
  ]
}
```

### Feature Flags

```typescript
// Enable/disable features
features: {
  budgetManagement: true,
  advancedReports: false, // Coming soon
}
```

### Environment-Based Configuration

```typescript
// Automatic environment handling
server: {
  port: 3006,
  baseURL: process.env.AUTH_URL || `http://localhost:3006`,
}
```

## 📝 Best Practices

### 1. **Follow Naming Conventions**
- Components: `BudgetCard.vue` (not `budget-card.vue`)
- Stores: `useBudgetsStore` (not `useBudgetStore`)
- Functions: `calculateBudgetProgress` (not `calcBudgetProgress`)

### 2. **Keep Components Small**
- Single responsibility per component
- Extract complex logic to composables
- Use composition API for stores

### 3. **Type Safety**
- Define interfaces for all data structures
- Use strict TypeScript mode
- Avoid `any` types

### 4. **Error Handling**
- Use centralized error handling
- Provide user-friendly error messages
- Log errors appropriately

### 5. **Testing**
- Unit test all domain functions
- Test component behavior
- Integration test API endpoints

## 🚀 Deployment

See `docs/DEPLOYMENT.md` for detailed deployment instructions.

## 📋 Checklist for New Features

- [ ] **Planning**: Feature scope and requirements defined
- [ ] **Types**: TypeScript interfaces created
- [ ] **Domain Logic**: Pure functions in `utils/domain/`
- [ ] **Database**: Schema and migrations ready
- [ ] **API**: Server endpoints implemented
- [ ] **Store**: State management with Pinia
- [ ] **Components**: UI components built
- [ ] **Configuration**: Added to `config/app.ts`
- [ ] **Tests**: Unit and integration tests written
- [ ] **Documentation**: Feature documented

---

**Need help?** Check the governance document for detailed guidelines.
