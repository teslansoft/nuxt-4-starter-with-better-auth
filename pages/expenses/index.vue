<template>
    <!-- Top Navigation -->
    <nav class="bg-white/80 backdrop-blur-sm shadow-sm border-b border-white/20 sticky top-0 z-50">
      <div class="mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <button @click="router.back()" class="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200">
              <IconArrowLeft class="h-5 w-5 text-gray-600" />
            </button>
            <div class="flex items-center space-x-2">
              <div class="h-8 w-8 bg-gradient-to-r from-orange-600 to-red-600 rounded-lg flex items-center justify-center">
                <IconReceipt class="h-5 w-5 text-white" />
              </div>
              <span class="text-xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                My Expenses
              </span>
            </div>
          </div>
          
          <!-- Add Expense Button -->
          <div class="flex items-center space-x-4">
            <button 
              @click="showCreateModal = true" 
              class="bg-gradient-to-r from-orange-600 to-red-600 text-white px-4 py-2 rounded-xl font-medium hover:from-orange-700 hover:to-red-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2"
            >
              <IconPlus class="h-4 w-4" />
              <span class="hidden sm:inline">Add Expense</span>
            </button>
          </div>
        </div>
      </div>
    </nav>

    <div class="mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header Section -->
      <div class="mb-8">
        <h1 class="text-xl font-bold text-gray-900 mb-2">Expense Management</h1>
        <p class="text-gray-600">
          Track your recurring expenses and plan for financial independence.
        </p>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-white/20">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Total Expenses</p>
              <p class="text-xl font-bold text-gray-900 mt-2">{{ expenses.length }}</p>
            </div>
            <div class="h-12 w-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
              <IconReceipt class="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div class="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-white/20">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Monthly Total</p>
              <p class="text-xl font-bold text-orange-600 mt-2">{{ formatCurrency(monthlyTotal) }}</p>
            </div>
            <div class="h-12 w-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
              <IconCalendar class="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div class="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-white/20">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Yearly Total</p>
              <p class="text-xl font-bold text-red-600 mt-2">{{ formatCurrency(yearlyTotal) }}</p>
            </div>
            <div class="h-12 w-12 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl flex items-center justify-center">
              <IconTrendingUp class="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div class="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-white/20">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Essential Expenses</p>
              <p class="text-xl font-bold text-purple-600 mt-2">{{ formatCurrency(essentialTotal) }}</p>
            </div>
            <div class="h-12 w-12 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center">
              <IconAlertCircle class="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      <!-- Search and Filter Bar -->
      <div class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 mb-8">
        <div class="flex flex-col gap-4">
          <!-- Top Row: Search, Sort, and View Toggle -->
          <div class="flex flex-col sm:flex-row gap-4">
            <!-- Search Input -->
            <div class="flex-1">
              <div class="relative">
                <IconSearch class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  v-model="filters.search"
                  type="text"
                  placeholder="Search expenses by name or provider..."
                  class="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>

            <!-- Sort Options -->
            <div class="flex gap-2">
              <select
                v-model="filters.sortBy"
                class="px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
              >
                <option value="name">Sort by Name</option>
                <option value="amount">Sort by Amount</option>
                <option value="category">Sort by Category</option>
                <option value="frequency">Sort by Frequency</option>
                <option value="priority">Sort by Priority</option>
                <option value="createdAt">Sort by Date Added</option>
              </select>

              <select
                v-model="filters.sortOrder"
                class="px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </div>

            <!-- View Toggle -->
            <div class="flex gap-2 bg-gray-100 rounded-xl p-1">
              <button
                @click="viewMode = 'grid'"
                :class="[
                  'px-4 py-2 rounded-lg transition-all duration-200 flex items-center gap-2',
                  viewMode === 'grid'
                    ? 'bg-white shadow-sm text-orange-600'
                    : 'text-gray-600 hover:text-gray-900'
                ]"
              >
                <IconLayoutGrid class="h-4 w-4" />
                <span class="hidden sm:inline">Grid</span>
              </button>
              <button
                @click="viewMode = 'list'"
                :class="[
                  'px-4 py-2 rounded-lg transition-all duration-200 flex items-center gap-2',
                  viewMode === 'list'
                    ? 'bg-white shadow-sm text-orange-600'
                    : 'text-gray-600 hover:text-gray-900'
                ]"
              >
                <IconLayoutList class="h-4 w-4" />
                <span class="hidden sm:inline">List</span>
              </button>
            </div>

            <!-- Filter Toggle -->
            <div class="flex gap-2">
              <button
                @click="showFilters = !showFilters"
                :class="[
                  'px-4 py-3 border rounded-xl focus:ring-2 focus:ring-orange-500 transition-all duration-200 flex items-center gap-2',
                  showFilters || hasActiveFilters
                    ? 'border-orange-500 text-orange-600 bg-orange-50'
                    : 'border-gray-200 text-gray-700 hover:border-gray-300'
                ]"
              >
                <IconSlidersHorizontal class="h-4 w-4" />
                <span class="hidden sm:inline">Filters</span>
                <span v-if="hasActiveFilters" class="bg-orange-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {{ activeFiltersCount }}
                </span>
              </button>
            </div>
          </div>

          <!-- Filters Panel -->
          <div v-if="showFilters" class="border-t border-gray-200 pt-4">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <!-- Category Filter -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  v-model="filters.category"
                  class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="">All Categories</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Transportation">Transportation</option>
                  <option value="Insurance">Insurance</option>
                  <option value="Communication">Communication</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Technology">Technology</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <!-- Priority Filter -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                <select
                  v-model="filters.priority"
                  class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="">All Priorities</option>
                  <option value="Essential">Essential</option>
                  <option value="Optional">Optional</option>
                </select>
              </div>

              <!-- Frequency Filter -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Frequency</label>
                <select
                  v-model="filters.frequency"
                  class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="">All Frequencies</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              </div>

              <!-- Amount Range Filter -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Amount Range</label>
                <div class="flex gap-2">
                  <input
                    v-model.number="filters.amountMin"
                    type="number"
                    placeholder="Min"
                    class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                  <input
                    v-model.number="filters.amountMax"
                    type="number"
                    placeholder="Max"
                    class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <!-- Filter Actions -->
            <div class="flex justify-end gap-2 mt-4">
              <button
                @click="clearFilters"
                class="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>

      <!-- Empty State -->
      <div v-else-if="filteredExpenses.length === 0 && !loading" class="text-center py-12">
        <div class="h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <IconReceipt class="h-12 w-12 text-gray-400" />
        </div>
        <h3 class="text-xl font-semibold text-gray-900 mb-2">No expenses found</h3>
        <p class="text-gray-600 mb-6">
          {{ filters.search ? 'No expenses match your search criteria.' : 'Start tracking your expenses by adding your first one.' }}
        </p>
        <button 
          @click="showCreateModal = true"
          class="bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-3 rounded-xl font-medium hover:from-orange-700 hover:to-red-700 transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          Add Your First Expense
        </button>
      </div>

      <!-- Expenses Grid View -->
      <div v-else-if="viewMode === 'grid'" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ExpenseCard
          v-for="expense in filteredExpenses"
          :key="expense.id"
          :expense="expense"
          @edit="handleEditExpense"
          @deleted="handleExpenseDeleted"
        />
      </div>

      <!-- Expenses List View -->
      <div v-else class="space-y-4">
        <ExpenseRowCard
          v-for="expense in filteredExpenses"
          :key="expense.id"
          :expense="expense"
          @edit="handleEditExpense"
          @deleted="handleExpenseDeleted"
        />
      </div>

      <!-- Modals -->
      <CreateExpenseModal
        :is-open="showCreateModal"
        @close="showCreateModal = false"
        @created="handleExpenseCreated"
      />

      <EditExpenseModal
        :is-open="showEditModal"
        :expense="selectedExpense"
        @close="showEditModal = false"
        @updated="handleExpenseUpdated"
      />
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, readonly } from 'vue';
import type { Expense } from '../../types/expense';

// Use explicit imports to avoid auto-import issues
const { user } = useAuth();
const router = useRouter();
const expensesStore = useExpensesStore();

definePageMeta({
  middleware: 'auth'
});

// Reactive state
const showCreateModal = ref(false);
const showEditModal = ref(false);
const selectedExpense = ref<Expense | null>(null);
const viewMode = ref<'grid' | 'list'>('grid');
const showFilters = ref(false);

// Filters
const filters = ref({
  search: '',
  category: '',
  priority: '',
  frequency: '',
  sortBy: 'name',
  sortOrder: 'asc' as 'asc' | 'desc',
  amountMin: null as number | null,
  amountMax: null as number | null,
});

// Computed
const loading = computed(() => expensesStore.loading);
const error = computed(() => expensesStore.error);
const expenses = computed(() => expensesStore.expenses || []);
const safeExpenses = computed(() => expenses.value || []);

const filteredExpenses = computed(() => {
  let filtered = [...safeExpenses.value];

  // Apply search filter
  if (filters.value.search) {
    const query = filters.value.search.toLowerCase();
    filtered = filtered.filter(expense =>
      expense.name.toLowerCase().includes(query) ||
      (expense.provider && expense.provider.toLowerCase().includes(query))
    );
  }

  // Apply category filter
  if (filters.value.category) {
    filtered = filtered.filter(expense => expense.category === filters.value.category);
  }

  // Apply priority filter
  if (filters.value.priority) {
    filtered = filtered.filter(expense => expense.priority === filters.value.priority);
  }

  // Apply frequency filter
  if (filters.value.frequency) {
    filtered = filtered.filter(expense => expense.frequency === filters.value.frequency);
  }

  // Apply amount range filter
  if (filters.value.amountMin !== null) {
    filtered = filtered.filter(expense => expense.amount != null && expense.amount >= filters.value.amountMin!);
  }
  if (filters.value.amountMax !== null) {
    filtered = filtered.filter(expense => expense.amount != null && expense.amount <= filters.value.amountMax!);
  }

  // Apply sorting
  filtered.sort((a, b) => {
    let aValue: any, bValue: any;

    switch (filters.value.sortBy) {
      case 'name':
        aValue = a.name;
        bValue = b.name;
        break;
      case 'amount':
        aValue = a.amount;
        bValue = b.amount;
        break;
      case 'category':
        aValue = a.category;
        bValue = b.category;
        break;
      case 'frequency':
        aValue = a.frequency;
        bValue = b.frequency;
        break;
      case 'priority':
        aValue = a.priority;
        bValue = b.priority;
        break;
      case 'createdAt':
        aValue = new Date(a.createdAt);
        bValue = new Date(b.createdAt);
        break;
      default:
        aValue = a.name;
        bValue = b.name;
    }

    if (filters.value.sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  return filtered;
});

const hasActiveFilters = computed(() => {
  return filters.value.category !== '' ||
    filters.value.priority !== '' ||
    filters.value.frequency !== '' ||
    filters.value.amountMin !== null ||
    filters.value.amountMax !== null;
});

const activeFiltersCount = computed(() => {
  let count = 0;
  if (filters.value.category) count++;
  if (filters.value.priority) count++;
  if (filters.value.frequency) count++;
  if (filters.value.amountMin !== null || filters.value.amountMax !== null) count++;
  return count;
});

const monthlyTotal = computed(() => expensesStore.monthlyTotal);
const yearlyTotal = computed(() => expensesStore.yearlyTotal);
const essentialTotal = computed(() => {
  return (expensesStore.essentialExpenses || []).reduce((total, expense) => {
    return total + expensesStore.getMonthlyAmount(expense);
  }, 0);
});

// Methods

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

const clearFilters = () => {
  filters.value = {
    search: '',
    category: '',
    priority: '',
    frequency: '',
    sortBy: 'name',
    sortOrder: 'asc',
    amountMin: null,
    amountMax: null,
  };
};

const handleEditExpense = (expense: Expense) => {
  selectedExpense.value = expense;
  showEditModal.value = true;
};

const handleExpenseCreated = () => {
  showCreateModal.value = false;
  expensesStore.fetchExpenses();
};

const handleExpenseUpdated = () => {
  showEditModal.value = false;
  selectedExpense.value = null;
  expensesStore.fetchExpenses();
};

const handleExpenseDeleted = () => {
  expensesStore.fetchExpenses();
};

// Lifecycle
onMounted(async () => {
  await expensesStore.fetchExpenses();
});
</script>
