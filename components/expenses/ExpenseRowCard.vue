<template>
  <div class="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-4 hover:shadow-md transition-all duration-200">
    <!-- Main Content Row -->
    <div class="flex items-center justify-between">
      <!-- Left: Expense Info -->
      <div class="flex-1 min-w-0">
        <div class="flex items-center space-x-4">
          <!-- Category Icon -->
          <div :class="getCategoryIconClass(expense.category)" class="h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0">
            <IconZap v-if="expense.category === 'Utilities'" class="h-5 w-5 text-white" />
            <IconCar v-else-if="expense.category === 'Transportation'" class="h-5 w-5 text-white" />
            <IconShield v-else-if="expense.category === 'Insurance'" class="h-5 w-5 text-white" />
            <IconPhone v-else-if="expense.category === 'Communication'" class="h-5 w-5 text-white" />
            <IconMusic v-else-if="expense.category === 'Entertainment'" class="h-5 w-5 text-white" />
            <IconMonitor v-else-if="expense.category === 'Technology'" class="h-5 w-5 text-white" />
            <IconMoreHorizontal v-else class="h-5 w-5 text-white" />
          </div>
          
          <!-- Expense Details -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center space-x-3 mb-1">
              <h3 class="text-base font-semibold text-gray-900 truncate">{{ expense.name }}</h3>
              <!-- Priority Badge -->
              <span :class="getPriorityBadgeClass(expense.priority)" class="px-2 py-1 rounded text-xs font-medium">
                {{ expense.priority }}
              </span>
            </div>
            <div class="flex items-center space-x-4 text-sm text-gray-500">
              <span>{{ expense.category }}</span>
              <span>•</span>
              <span>{{ expense.frequency }}</span>
              <span v-if="expense.provider">•</span>
              <span v-if="expense.provider" class="truncate">{{ expense.provider }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Center: Amount Info -->
      <div class="text-center mx-6">
        <p class="text-xl font-bold text-gray-900">{{ formatCurrency(monthlyAmount) }}</p>
        <p class="text-sm text-gray-500">per month</p>
        <p class="text-xs text-gray-400">{{ formatCurrency(expense.amount) }} {{ expense.frequency }}</p>
      </div>

      <!-- Right: Yearly and Actions -->
      <div class="flex items-center space-x-6">
        <!-- Yearly Amount -->
        <div class="text-right">
          <p class="text-lg font-semibold text-indigo-600">{{ formatCurrency(yearlyAmount) }}</p>
          <p class="text-xs text-gray-500">per year</p>
        </div>

        <!-- Actions -->
        <div class="flex items-center space-x-2">
          <button
            @click="editExpense"
            class="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
            title="Edit expense"
          >
            <IconEdit class="h-4 w-4" />
          </button>
          <button
            @click="deleteExpense"
            class="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
            title="Delete expense"
          >
            <IconTrash2 class="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Next Due Date (if available) -->
    <div v-if="expense.nextDueDate" class="mt-3 pt-3 border-t border-gray-100">
      <div class="flex items-center text-sm text-gray-500">
        <IconCalendar class="h-4 w-4 mr-2" />
        <span>Next due: {{ formatDate(expense.nextDueDate) }}</span>
        <span class="ml-2 text-xs text-gray-400">({{ getDaysUntilDue(expense.nextDueDate) }})</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Mock types for now
interface Expense {
  id: string;
  name: string;
  amount: number;
  category: string;
  frequency: string;
  priority: string;
  provider?: string;
  nextDueDate?: string;
  createdAt: string;
}

interface Props {
  expense: Expense;
}

interface Emits {
  (e: 'edit', expense: Expense): void;
  (e: 'deleted', id: string): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// Computed properties
const monthlyAmount = computed(() => {
  return getMonthlyAmount(props.expense.amount, props.expense.frequency);
});

const yearlyAmount = computed(() => {
  return getYearlyAmount(props.expense.amount, props.expense.frequency);
});

// Methods
const getMonthlyAmount = (amount: number, frequency: string) => {
  switch (frequency) {
    case 'Weekly':
      return amount * 4.33; // Average weeks per month
    case 'Monthly':
      return amount;
    case 'Quarterly':
      return amount / 3;
    case 'Yearly':
      return amount / 12;
    default:
      return amount;
  }
};

const getYearlyAmount = (amount: number, frequency: string) => {
  switch (frequency) {
    case 'Weekly':
      return amount * 52;
    case 'Monthly':
      return amount * 12;
    case 'Quarterly':
      return amount * 4;
    case 'Yearly':
      return amount;
    default:
      return amount;
  }
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const getDaysUntilDue = (dateString: string) => {
  const dueDate = new Date(dateString);
  const today = new Date();
  const diffTime = dueDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) return 'Overdue';
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  return `Due in ${diffDays} days`;
};

const getCategoryIconClass = (category: string) => {
  switch (category) {
    case 'Utilities':
      return 'bg-gradient-to-r from-blue-500 to-indigo-500';
    case 'Transportation':
      return 'bg-gradient-to-r from-green-500 to-emerald-500';
    case 'Insurance':
      return 'bg-gradient-to-r from-purple-500 to-pink-500';
    case 'Communication':
      return 'bg-gradient-to-r from-pink-500 to-rose-500';
    case 'Entertainment':
      return 'bg-gradient-to-r from-orange-500 to-red-500';
    case 'Technology':
      return 'bg-gradient-to-r from-indigo-500 to-purple-500';
    case 'Other':
    default:
      return 'bg-gradient-to-r from-gray-500 to-slate-500';
  }
};

const getPriorityBadgeClass = (priority: string) => {
  switch (priority) {
    case 'Essential':
      return 'bg-red-100 text-red-800';
    case 'Optional':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const editExpense = () => {
  emit('edit', props.expense);
};

const deleteExpense = async () => {
  const confirmed = confirm(
    `Are you sure you want to delete "${props.expense.name}"?\n\n` +
    `This action cannot be undone.`
  );

  if (confirmed) {
    try {
      // Use the store's delete method
      const { useExpensesStore } = await import('~/stores/expenses');
      const expensesStore = useExpensesStore();
      await expensesStore.deleteExpense(props.expense.id);
      // Emit the deleted event to refresh the list
      emit('deleted', props.expense.id);
    } catch (error) {
      console.error('Failed to delete expense:', error);
      alert('Failed to delete expense. Please try again.');
    }
  }
};
</script>
