# Nuxt Project Governance & Technical Architecture

**Version**: 1.0  
**Stack**: Nuxt 4, Vue 3, TypeScript, Pinia, Drizzle ORM  
**Purpose**: Standard guidelines for all Nuxt applications

---

## 1. Architecture Layers

```
┌─────────────────────────────────────────────┐
│            Pages & Layouts                  │
│  - Route handling                           │
│  - Page composition                         │
└─────────────────┬───────────────────────────┘
                  │
      ┌───────────┴───────────┐
      │                       │
┌─────▼──────────┐   ┌────────▼─────────┐
│   Components   │   │   Composables    │
│  - UI/Display  │   │   - Reusable     │
│  - No logic    │   │     logic        │
└─────┬──────────┘   └────────┬─────────┘
      │                       │
      └───────────┬───────────┘
                  │
      ┌───────────┴───────────┐
      │                       │
┌─────▼──────────┐   ┌────────▼─────────┐
│  Stores        │   │  Domain Models   │
│  (State Only)  │◄──┤  (Logic)         │
│                │   │                  │
│  - State       │   │  - Calculations  │
│  - Getters     │   │  - Validations   │
│  - Actions     │   │  - Business Rules│
└────────────────┘   └──────────────────┘
```

---

## 2. Project Structure

```
project/
├── assets/
├── components/
│   ├── ui/              # Generic UI components (UiButton, UiModal)
│   ├── [domain]/        # Domain components (StockCard, ExpenseForm)
│   └── layout/          # Layout components (AppHeader, AppSidebar)
├── composables/         # Reusable composition functions
├── layouts/
├── pages/
├── server/
│   ├── api/
│   ├── services/        # Business logic for server
│   └── utils/
├── stores/              # Pinia stores (Composition API only)
├── types/               # TypeScript type definitions
└── utils/
    ├── domain/          # ⭐ Business logic layer
    │   ├── [domain]/
    │   │   ├── calculations.ts
    │   │   ├── validators.ts
    │   │   └── types.ts
    │   └── index.ts     # Barrel exports
    ├── formatters.ts    # Display formatting only
    ├── logger.ts        # Centralized logging
    └── constants.ts
```

---

## 3. Component Organization

### Naming Convention

```typescript
// ✅ CORRECT
components/
├── ui/
│   ├── UiButton.vue      // Prefix: Ui
│   ├── UiModal.vue
│   └── UiCard.vue
├── stocks/
│   ├── StockCard.vue     // Prefix: Domain name
│   ├── StockFilters.vue
│   └── StockChart.vue
└── layout/
    ├── AppHeader.vue     // Prefix: App/Layout
    └── AppSidebar.vue
```

### Nuxt Configuration

```typescript
// nuxt.config.ts
export default defineNuxtConfig({
  components: [
    { path: '~/components/ui', pathPrefix: false },
    { path: '~/components/stocks', pathPrefix: false },
    { path: '~/components/layout', pathPrefix: false },
  ],
});
```

**Usage**: `<StockCard />` instead of `<StocksStockCard />`

---

## 4. Business Logic: Domain Layer

### ❌ WRONG: Logic in Components/Stores

```typescript
// ❌ DON'T: Logic in component
const monthlyDividend = computed(() => {
  const annualDividend = (stock.price * stock.yield) / 100;
  return (stock.shares * annualDividend) / 12;
});

// ❌ DON'T: Logic in store
export const useStocksStore = defineStore('stocks', () => {
  const calculateDividend = (stock) => { /* logic */ };
});
```

### ✅ CORRECT: Domain Layer

```typescript
// utils/domain/stocks/calculations.ts
export function calculateMonthlyDividend(
  shares: number,
  currentPrice: number,
  dividendYield: number
): number {
  if (shares <= 0 || dividendYield <= 0) return 0;
  const annualDividend = (currentPrice * dividendYield) / 100;
  return (shares * annualDividend) / 12;
}

// Component usage
import { calculateMonthlyDividend } from '~/utils/domain';

const monthlyDividend = computed(() =>
  calculateMonthlyDividend(stock.shares, stock.price, stock.yield)
);
```

**Barrel Export**:
```typescript
// utils/domain/index.ts
export * from './stocks/calculations';
export * from './expenses/calculations';
export * from './portfolio/calculations';
```

---

## 5. Store Patterns

### Composition API Only

```typescript
// ✅ CORRECT: Composition API
export const useStocksStore = defineStore('stocks', () => {
  // State
  const stocks = ref<Stock[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Computed (Getters)
  const totalValue = computed(() => 
    calculatePortfolioValue(stocks.value) // Use domain function
  );

  // Actions
  const fetchStocks = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await $fetch('/api/stocks');
      stocks.value = response.data.stocks;
    } catch (err: any) {
      handleApiError(err, error, 'Failed to fetch stocks');
    } finally {
      loading.value = false;
    }
  };

  return {
    // Readonly refs for state
    stocks: readonly(stocks),
    loading: readonly(loading),
    error: readonly(error),
    
    // Computed
    totalValue,
    
    // Actions
    fetchStocks,
  };
});
```

**Key Rules**:
- Use Composition API (not Options API)
- State management only (no business logic)
- Delegate calculations to domain functions
- Use centralized error handling

---

## 6. Error Handling

### Centralized Pattern

```typescript
// composables/useApiError.ts
export interface ApiError {
  statusCode?: number;
  data?: {
    error?: { message?: string };
    message?: string;
  };
  message?: string;
}

export const useApiError = () => {
  const formatError = (error: ApiError, defaultMessage: string): string => {
    return error.data?.error?.message
      || error.data?.message
      || error.message
      || defaultMessage;
  };

  const handleApiError = (
    error: ApiError,
    errorRef: Ref<string | null>,
    defaultMessage: string
  ) => {
    errorRef.value = formatError(error, defaultMessage);
    logger.error(defaultMessage, error);
  };

  return { formatError, handleApiError };
};
```

**Usage in Stores**:
```typescript
import { useApiError } from '~/composables/useApiError';
const { handleApiError } = useApiError();

try {
  const response = await $fetch('/api/stocks');
} catch (err: any) {
  handleApiError(err, error, 'Failed to fetch stocks');
  throw err;
}
```

---

## 7. Logging

### Never Use console.* in Production

```typescript
// utils/logger.ts
export const logger = {
  debug: (...args: any[]) => {
    if (import.meta.dev) console.log('[DEBUG]', ...args);
  },
  info: (...args: any[]) => {
    console.info('[INFO]', ...args);
  },
  warn: (...args: any[]) => {
    console.warn('[WARN]', ...args);
  },
  error: (...args: any[]) => {
    console.error('[ERROR]', ...args);
    // Add error tracking service here (Sentry, etc.)
  },
};
```

**Usage**:
```typescript
// ❌ NEVER
console.log('Debug info');

// ✅ ALWAYS
import { logger } from '~/utils/logger';
logger.debug('Debug info');
logger.error('Failed to fetch', err);
```

---

## 8. TypeScript Rules

### Strict Type Safety

```typescript
// ❌ NEVER use 'any'
catch (err: any) { }
const data: any = response;

// ✅ Use proper types
import type { ApiError } from '~/types/api';

catch (err: ApiError) { }
const data: ApiResponse<Stock[]> = response;
```

### Type Definitions

```typescript
// types/api.ts
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: {
    code: string;
    message: string;
  };
}

// types/stock.ts
export interface Stock {
  id: string;
  symbol: string;
  name: string;
  currentPrice: number;
  dividendYield: number;
  // ... all required fields
}
```

**Rules**:
- No `any` types in production code
- Define interfaces for all API responses
- Use strict TypeScript mode
- Export types from dedicated `/types` directory

---

## 9. Code Duplication

### DRY Principle

**Utilities Layer**:
```typescript
// utils/formatters.ts - Display formatting ONLY
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatPercentage = (value: number): string => {
  return `${value.toFixed(2)}%`;
};

export const formatDate = (date: string | Date): string => {
  return new Date(date).toLocaleDateString();
};
```

**Domain Layer**:
```typescript
// utils/domain/stocks/calculations.ts - Business logic
export function calculateAnnualDividend(
  currentPrice: number,
  dividendYield: number
): number {
  return (currentPrice * dividendYield) / 100;
}
```

**Rule**: If a function appears in 2+ places, extract to utilities/domain.

---

## 10. Component Size Limits

### Guidelines

- **Components**: < 300 lines
- **Pages**: < 400 lines (extract to components)
- **Stores**: < 300 lines
- **Functions**: < 50 lines

### Refactoring Pattern

```vue
<!-- ❌ BEFORE: Large page component (500+ lines) -->
<template>
  <div>
    <!-- Header section -->
    <!-- Stats cards -->
    <!-- Filters -->
    <!-- Data table -->
    <!-- Modals -->
  </div>
</template>

<!-- ✅ AFTER: Extracted components -->
<template>
  <div>
    <PageHeader />
    <StatsCards />
    <FiltersPanel />
    <DataTable />
    <ActionModal v-if="showModal" />
  </div>
</template>
```

---

## 11. Event Listeners & Lifecycle

### Proper Cleanup

```typescript
// ❌ WRONG: Memory leak
onMounted(() => {
  document.addEventListener('click', handleClick);
});

// ✅ CORRECT: Cleanup
onMounted(() => {
  document.addEventListener('click', handleClick);
  
  onBeforeUnmount(() => {
    document.removeEventListener('click', handleClick);
  });
});

// ✅ BEST: Use composable
const menuRef = ref<HTMLElement | null>(null);
useClickOutside(menuRef, () => {
  showMenu.value = false;
});
```

---

## 12. Performance

### Computed Properties

```typescript
// ❌ WRONG: One large computed
const filteredData = computed(() => {
  // Search filtering
  // Price filtering
  // Category filtering
  // Sorting
  // Pagination
  return result;
});

// ✅ CORRECT: Chain smaller computed
const searchFiltered = computed(() => 
  filterBySearch(data.value, searchQuery.value)
);

const priceFiltered = computed(() =>
  filterByPrice(searchFiltered.value, priceRange.value)
);

const sortedData = computed(() =>
  sortData(priceFiltered.value, sortBy.value)
);
```

### Lazy Loading

```typescript
// Heavy components
const StockChart = defineAsyncComponent(() =>
  import('~/components/StockChart.vue')
);

// With loading state
const AddStockModal = defineAsyncComponent({
  loader: () => import('~/components/AddStockModal.vue'),
  loadingComponent: LoadingSpinner,
  delay: 200,
});
```

---

## 13. Documentation

### JSDoc for Business Functions

```typescript
/**
 * Calculate monthly dividend income from stock holdings
 *
 * Formula: (shares * currentPrice * dividendYield / 100) / 12
 *
 * @param shares - Number of shares owned
 * @param currentPrice - Current price per share in USD
 * @param dividendYield - Annual dividend yield as percentage (e.g., 4.5)
 * @returns Monthly dividend income in USD
 *
 * @example
 * ```typescript
 * calculateMonthlyDividend(100, 50, 4)
 * // Returns: 16.67 (100 * 50 * 0.04 / 12)
 * ```
 */
export function calculateMonthlyDividend(
  shares: number,
  currentPrice: number,
  dividendYield: number
): number {
  if (shares <= 0 || dividendYield <= 0) return 0;
  const annualDividend = (currentPrice * dividendYield) / 100;
  return (shares * annualDividend) / 12;
}
```

---

## 14. Testing Strategy

### Unit Tests (Required)

```typescript
// tests/utils/domain/stocks/calculations.test.ts
import { describe, it, expect } from 'vitest';
import { calculateMonthlyDividend } from '~/utils/domain';

describe('calculateMonthlyDividend', () => {
  it('should calculate monthly dividend correctly', () => {
    const result = calculateMonthlyDividend(100, 50, 4);
    expect(result).toBeCloseTo(16.67, 2);
  });

  it('should return 0 for zero shares', () => {
    expect(calculateMonthlyDividend(0, 50, 4)).toBe(0);
  });

  it('should return 0 for zero yield', () => {
    expect(calculateMonthlyDividend(100, 50, 0)).toBe(0);
  });
});
```

**Coverage Requirements**:
- Domain functions: 100%
- Utilities: 90%+
- Components: 80%+

---

## 15. Checklist for New Features

### Before Writing Code

- [ ] Define TypeScript interfaces in `/types`
- [ ] Create domain functions in `/utils/domain`
- [ ] Write unit tests for domain functions
- [ ] Plan component structure (< 300 lines)

### During Development

- [ ] Use Composition API for stores
- [ ] Import utilities (no duplication)
- [ ] Use `logger` (no console.*)
- [ ] Use `useApiError` for error handling
- [ ] Clean up event listeners
- [ ] Add JSDoc for complex functions

### Before Commit

- [ ] Run type check (`npm run type-check`)
- [ ] Run tests (`npm run test`)
- [ ] Run linter (`npm run lint`)
- [ ] No `any` types
- [ ] No `console.*` statements
- [ ] Component size < 300 lines

---

## 16. Common Pitfalls

| ❌ Anti-Pattern | ✅ Correct Pattern |
|----------------|-------------------|
| Business logic in components | Use domain functions |
| Business logic in stores | Delegate to domain layer |
| `console.log` in production | Use `logger.debug()` |
| `catch (err: any)` | Use `ApiError` type |
| Duplicate formatters | Import from `utils/formatters.ts` |
| Options API stores | Use Composition API |
| No event cleanup | Use `onBeforeUnmount` |
| Large (500+) components | Extract to smaller components |
| Inline calculations | Create domain functions |

---

## 17. Technology Stack Standards

### Required Dependencies

```json
{
  "dependencies": {
    "nuxt": "^4.x",
    "@pinia/nuxt": "latest",
    "pinia": "latest",
    "drizzle-orm": "latest",
    "zod": "latest"
  },
  "devDependencies": {
    "@nuxtjs/tailwindcss": "latest",
    "typescript": "^5.x",
    "vitest": "latest",
    "eslint": "latest",
    "prettier": "latest"
  }
}
```

### Scripts

```json
{
  "scripts": {
    "dev": "nuxt dev",
    "build": "nuxt build",
    "test": "vitest",
    "test:coverage": "vitest --coverage",
    "type-check": "nuxt typecheck",
    "lint": "eslint .",
    "format": "prettier --write \"**/*.{ts,vue,js}\""
  }
}
```

---

## Summary

### Core Principles

1. **Separation of Concerns**: Pages → Components → Composables → Stores → Domain
2. **Domain-Driven Design**: Business logic in `/utils/domain`, not in stores/components
3. **Type Safety**: Strict TypeScript, no `any` types
4. **DRY**: Extract duplicates to utilities/domain/composables
5. **Testability**: Pure functions, 100% coverage for domain logic
6. **Maintainability**: Small components (< 300 lines), clear naming
7. **Performance**: Lazy loading, optimized computed properties
8. **Clean Code**: Proper cleanup, centralized logging/error handling

### Quick Reference

- **Business Logic**: `utils/domain/[domain]/calculations.ts`
- **Formatting**: `utils/formatters.ts`
- **Reusable UI Logic**: `composables/use*.ts`
- **State Management**: `stores/*.ts` (Composition API)
- **Error Handling**: `composables/useApiError.ts`
- **Logging**: `utils/logger.ts`

---

**Last Updated**: 2025-10-20  
**Review Frequency**: Quarterly or when major architectural changes occur