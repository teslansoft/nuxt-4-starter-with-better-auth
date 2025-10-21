<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 overflow-y-auto">
    <!-- Backdrop -->
    <div class="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" @click="close"></div>

    <!-- Modal -->
    <div class="flex min-h-full items-center justify-center p-4">
      <div class="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl transform transition-all">
        <!-- Header -->
        <div class="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 class="text-2xl font-bold text-gray-900">Edit Expense</h2>
          <button
            @click="close"
            class="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
          >
            <IconX class="h-5 w-5 text-gray-400" />
          </button>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" class="p-6 space-y-6">
          <!-- Expense Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Expense Name <span class="text-red-500">*</span>
            </label>
            <input
              v-model="formData.name"
              type="text"
              required
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
              placeholder="e.g., Groceries, Rent, Netflix"
            />
            <p v-if="errors.name" class="mt-1 text-sm text-red-600">{{ errors.name }}</p>
          </div>

          <!-- Amount -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Amount <span class="text-red-500">*</span>
            </label>
            <div class="relative">
              <span class="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">$</span>
              <input
                v-model.number="formData.amount"
                type="number"
                min="0"
                step="0.01"
                required
                class="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                placeholder="0.00"
              />
            </div>
            <p v-if="errors.amount" class="mt-1 text-sm text-red-600">{{ errors.amount }}</p>
          </div>

          <!-- Category -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Category <span class="text-red-500">*</span>
            </label>
            <select
              v-model="formData.category"
              required
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
            >
              <option value="">Select category</option>
              <option value="Utilities">Utilities</option>
              <option value="Transportation">Transportation</option>
              <option value="Insurance">Insurance</option>
              <option value="Communication">Communication</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Technology">Technology</option>
              <option value="Other">Other</option>
            </select>
            <p v-if="errors.category" class="mt-1 text-sm text-red-600">{{ errors.category }}</p>
          </div>

          <!-- Frequency -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Frequency <span class="text-red-500">*</span>
            </label>
            <select
              v-model="formData.frequency"
              required
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
            >
              <option value="">Select frequency</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
              <option value="Yearly">Yearly</option>
            </select>
            <p v-if="errors.frequency" class="mt-1 text-sm text-red-600">{{ errors.frequency }}</p>
          </div>

          <!-- Priority -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Priority <span class="text-red-500">*</span>
            </label>
            <select
              v-model="formData.priority"
              required
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
            >
              <option value="">Select priority</option>
              <option value="Essential">Essential</option>
              <option value="Optional">Optional</option>
            </select>
            <p v-if="errors.priority" class="mt-1 text-sm text-red-600">{{ errors.priority }}</p>
          </div>

          <!-- Provider (Optional) -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Provider (Optional)
            </label>
            <input
              v-model="formData.provider"
              type="text"
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
              placeholder="e.g., Netflix, Amazon, Local Grocery Store"
            />
            <p class="mt-1 text-xs text-gray-500">Company or service provider</p>
          </div>

          <!-- Next Due Date (Optional) -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Next Due Date (Optional)
            </label>
            <input
              v-model="formData.nextDueDate"
              type="date"
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
            />
            <p class="mt-1 text-xs text-gray-500">When is this expense next due?</p>
          </div>

          <!-- Monthly Amount Preview -->
          <div v-if="formData.amount && formData.frequency" class="bg-orange-50 border border-orange-200 rounded-xl p-4">
            <div class="flex items-center justify-between">
              <span class="text-sm font-medium text-orange-800">Monthly Amount:</span>
              <span class="text-lg font-bold text-orange-900">${{ formatMonthlyAmount() }}</span>
            </div>
            <p class="text-xs text-orange-600 mt-1">
              Based on {{ formData.frequency.toLowerCase() }} frequency
            </p>
          </div>

          <!-- Error Message -->
          <div v-if="errorMessage" class="bg-red-50 border border-red-200 rounded-xl p-4">
            <p class="text-sm text-red-600">{{ errorMessage }}</p>
          </div>

          <!-- Actions -->
          <div class="flex gap-3 pt-4">
            <button
              type="button"
              @click="close"
              class="flex-1 px-6 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="loading"
              class="flex-1 px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl hover:from-orange-700 hover:to-red-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span v-if="loading" class="flex items-center justify-center">
                <IconLoader class="animate-spin h-5 w-5 mr-2" />
                Updating...
              </span>
              <span v-else>Update Expense</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Expense, UpdateExpenseInput } from '~/types/expense';
import { ExpenseCategory, ExpenseFrequency, ExpensePriority } from '~/types/expense';
import { useExpensesStore } from '~/stores/expenses';

interface Props {
  isOpen: boolean;
  expense: Expense | null;
}

interface Emits {
  (e: 'close'): void;
  (e: 'updated'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const expensesStore = useExpensesStore();

// Form data
const formData = ref<UpdateExpenseInput>({
  name: '',
  amount: 0,
  category: '' as ExpenseCategory,
  frequency: '' as ExpenseFrequency,
  priority: '' as ExpensePriority,
  provider: '',
  nextDueDate: '',
});

// Form state
const loading = ref(false);
const errors = ref<Record<string, string>>({});
const errorMessage = ref('');

// Initialize form data when expense prop changes
watch(() => props.expense, (newExpense) => {
  if (newExpense) {
    formData.value = {
      name: newExpense.name,
      amount: newExpense.amount,
      category: newExpense.category,
      frequency: newExpense.frequency,
      priority: newExpense.priority,
      provider: newExpense.provider || '',
      nextDueDate: newExpense.nextDueDate ? newExpense.nextDueDate.split('T')[0] : '',
    };
  }
}, { immediate: true });

// Methods
const validateForm = () => {
  errors.value = {};
  let isValid = true;

  if (!formData.value.name?.trim()) {
    errors.value.name = 'Expense name is required';
    isValid = false;
  }

  if (!formData.value.amount || formData.value.amount <= 0) {
    errors.value.amount = 'Amount must be greater than 0';
    isValid = false;
  }

  if (!formData.value.category) {
    errors.value.category = 'Category is required';
    isValid = false;
  }

  if (!formData.value.frequency) {
    errors.value.frequency = 'Frequency is required';
    isValid = false;
  }

  if (!formData.value.priority) {
    errors.value.priority = 'Priority is required';
    isValid = false;
  }

  return isValid;
};

const formatMonthlyAmount = (): string => {
  if (!formData.value.amount || !formData.value.frequency) return '0.00';
  
  let monthlyAmount = formData.value.amount;
  
  switch (formData.value.frequency) {
    case ExpenseFrequency.WEEKLY:
      monthlyAmount = formData.value.amount * 4.33;
      break;
    case ExpenseFrequency.QUARTERLY:
      monthlyAmount = formData.value.amount / 3;
      break;
    case ExpenseFrequency.YEARLY:
      monthlyAmount = formData.value.amount / 12;
      break;
    case ExpenseFrequency.MONTHLY:
    default:
      monthlyAmount = formData.value.amount;
      break;
  }
  
  return monthlyAmount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const handleSubmit = async () => {
  if (!props.expense) return;
  
  errorMessage.value = '';

  if (!validateForm()) {
    return;
  }

  loading.value = true;

  try {
    const data: UpdateExpenseInput = {
      name: formData.value.name,
      amount: Number(formData.value.amount),
      category: formData.value.category as ExpenseCategory,
      frequency: formData.value.frequency as ExpenseFrequency,
      priority: formData.value.priority as ExpensePriority,
      provider: formData.value.provider || undefined,
      nextDueDate: formData.value.nextDueDate ? new Date(formData.value.nextDueDate).toISOString() : undefined,
    };

    await expensesStore.updateExpense(props.expense.id, data);

    // Success - close modal and emit event
    emit('updated');
    close();
  } catch (error: any) {
    console.error('Failed to update expense:', error);
    errorMessage.value = error.data?.error?.message || 'Failed to update expense. Please try again.';
  } finally {
    loading.value = false;
  }
};

const close = () => {
  emit('close');
};

// Reset form when modal is closed
watch(() => props.isOpen, (newVal) => {
  if (!newVal) {
    errors.value = {};
    errorMessage.value = '';
  }
});
</script>
