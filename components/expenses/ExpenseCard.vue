<template>
  <div 
    class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 hover:shadow-2xl transition-all duration-300 group cursor-pointer"
    @click="viewDetails"
  >
    <!-- Header -->
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center space-x-3">
        <div :class="getCategoryIconClass(expense.category)" class="h-12 w-12 rounded-xl flex items-center justify-center">
          <IconZap v-if="expense.category === 'Utilities'" class="h-6 w-6 text-white" />
          <IconCar v-else-if="expense.category === 'Transportation'" class="h-6 w-6 text-white" />
          <IconShield v-else-if="expense.category === 'Insurance'" class="h-6 w-6 text-white" />
          <IconPhone v-else-if="expense.category === 'Communication'" class="h-6 w-6 text-white" />
          <IconMusic v-else-if="expense.category === 'Entertainment'" class="h-6 w-6 text-white" />
          <IconMonitor v-else-if="expense.category === 'Technology'" class="h-6 w-6 text-white" />
          <IconMoreHorizontal v-else class="h-6 w-6 text-white" />
        </div>
        <div>
          <h3 class="font-semibold text-gray-900 text-lg">{{ expense.name }}</h3>
          <p class="text-sm text-gray-600 truncate max-w-32">{{ expense.provider || expense.category }}</p>
        </div>
      </div>
      
      <!-- Actions Menu -->
      <div class="relative">
        <button 
          @click.stop="showActions = !showActions"
          class="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
        >
          <IconMoreVertical class="h-5 w-5 text-gray-400" />
        </button>
        
        <!-- Dropdown Menu -->
        <div v-if="showActions" @click.stop class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
          <button 
            @click="editExpense"
            class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
          >
            <IconEdit class="h-4 w-4 inline mr-2" />
            Edit Expense
          </button>
          <button 
            @click="viewDetails"
            class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
          >
            <IconEye class="h-4 w-4 inline mr-2" />
            View Details
          </button>
          <hr class="my-2">
          <button 
            @click="deleteExpense"
            class="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200"
          >
            <IconTrash2 class="h-4 w-4 inline mr-2" />
            Delete Expense
          </button>
        </div>
      </div>
    </div>

    <!-- Key Metrics - Optimized -->
    <div class="grid grid-cols-2 gap-3 mb-4">
      <div class="bg-orange-50 rounded-lg p-3">
        <p class="text-xs text-orange-600 font-medium mb-1">Monthly Cost</p>
        <p class="text-lg font-bold text-gray-900">{{ formatCurrency(monthlyAmount) }}</p>
        <p class="text-xs text-gray-500 mt-1">{{ expense.frequency }}</p>
      </div>
      <div class="bg-indigo-50 rounded-lg p-3">
        <p class="text-xs text-indigo-600 font-medium mb-1">Yearly Cost</p>
        <p class="text-lg font-bold text-indigo-700">{{ formatCurrency(yearlyAmount) }}</p>
        <p class="text-xs text-gray-500 mt-1">annual total</p>
      </div>
    </div>

    <!-- Category and Priority -->
    <div class="grid grid-cols-2 gap-3 mb-4">
      <div class="bg-green-50 rounded-lg p-3">
        <p class="text-xs text-green-600 font-medium mb-1">Category</p>
        <p class="text-sm font-semibold text-gray-900">{{ expense.category }}</p>
      </div>
      <div class="bg-purple-50 rounded-lg p-3">
        <p class="text-xs text-purple-600 font-medium mb-1">Priority</p>
        <p class="text-sm font-semibold text-gray-900">{{ expense.priority }}</p>
      </div>
    </div>

    <!-- Next Due Date (if available) -->
    <div v-if="expense.nextDueDate" class="bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-xl p-4 mb-4">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-medium text-gray-700">Next Due Date</span>
        <IconCalendar class="h-4 w-4 text-orange-600" />
      </div>
      <p class="text-lg font-bold text-orange-700">{{ formatDate(expense.nextDueDate) }}</p>
      <p class="text-xs text-gray-600 mt-1">{{ getDaysUntilDue(expense.nextDueDate) }}</p>
    </div>

    

    <!-- Footer - Optimized -->
    <div class="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-200">
      <div class="flex items-center gap-2">
        <span :class="getPriorityBadgeClass(expense.priority)" class="px-2 py-1 rounded text-xs font-medium">
          {{ expense.priority }}
        </span>
        <span class="bg-gray-100 px-2 py-1 rounded">{{ expense.frequency }}</span>
      </div>
      <span class="text-xs">
        {{ formatDate(expense.createdAt) }}
      </span>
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

// Reactive state
const showActions = ref(false);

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

const getPriorityDescription = (priority: string) => {
  switch (priority) {
    case 'Essential':
      return 'Required expense';
    case 'Optional':
      return 'Discretionary';
    default:
      return 'Unknown';
  }
};

const editExpense = () => {
  showActions.value = false;
  emit('edit', props.expense);
};

const viewDetails = () => {
  showActions.value = false;
  // Navigate to expense details page
  console.log('View details for expense:', props.expense.id);
};

const deleteExpense = async () => {
  showActions.value = false;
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

// Close dropdown when clicking outside
onMounted(() => {
  document.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement)?.closest('.relative')) {
      showActions.value = false;
    }
  });
});
</script>
