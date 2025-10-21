<template>
  <div class="bg-white/80 backdrop-blur-sm rounded-lg shadow-sm border border-gray-200 p-4">
    <!-- Header -->
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-semibold text-gray-900">Expense Summary</h2>
      <button
        @click="refreshSummary"
        :disabled="loading"
        class="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors duration-200"
      >
        <IconRefreshCw :class="{ 'animate-spin': loading }" class="h-4 w-4" />
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !summary" class="flex items-center justify-center py-4">
      <IconLoader class="animate-spin h-5 w-5 text-gray-400" />
      <span class="ml-2 text-sm text-gray-500">Loading...</span>
    </div>

    <!-- Summary Content -->
    <div v-else-if="summary" class="space-y-4">
      <!-- Main Totals -->
      <div class="grid grid-cols-2 gap-3">
        <!-- Monthly Total -->
        <div class="bg-gradient-to-br from-orange-50 to-red-50 rounded-lg p-3 border border-orange-200">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs font-medium text-orange-700 mb-1">Monthly</p>
              <p class="text-lg font-bold text-orange-900">${{ formatAmount(summary.monthlyTotal) }}</p>
            </div>
            <IconCalendar class="h-5 w-5 text-orange-500" />
          </div>
        </div>

        <!-- Yearly Total -->
        <div class="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-3 border border-blue-200">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs font-medium text-blue-700 mb-1">Yearly</p>
              <p class="text-lg font-bold text-blue-900">${{ formatAmount(summary.yearlyTotal) }}</p>
            </div>
            <IconTrendingUp class="h-5 w-5 text-blue-500" />
          </div>
        </div>
      </div>

      <!-- Breakdowns -->
      <div class="space-y-3">
        <!-- By Priority -->
        <div>
          <h4 class="text-xs font-semibold text-gray-700 mb-2">By Priority</h4>
          <div class="flex space-x-2">
            <div
              v-for="(amount, priority) in summary.byPriority"
              :key="priority"
              v-show="Number(amount) > 0"
              class="flex-1 flex items-center justify-between p-2 bg-gray-50 rounded text-xs"
            >
              <div class="flex items-center">
                <div :class="getPriorityIconClass(String(priority))" class="h-4 w-4 rounded mr-1.5 flex items-center justify-center">
                  <IconAlertCircle v-if="String(priority) === 'Essential'" class="h-2.5 w-2.5 text-white" />
                  <IconStar v-else class="h-2.5 w-2.5 text-white" />
                </div>
                <span class="font-medium text-gray-700">{{ priority }}</span>
              </div>
              <span class="font-bold text-gray-900">${{ formatAmount(Number(amount)) }}</span>
            </div>
          </div>
        </div>

        <!-- By Category -->
        <div>
          <h4 class="text-xs font-semibold text-gray-700 mb-2">By Category</h4>
          <div class="flex flex-wrap gap-1">
            <div
              v-for="(amount, category) in summary.byCategory"
              :key="category"
              v-show="Number(amount) > 0"
              class="flex items-center px-2 py-1 bg-gray-50 rounded text-xs"
            >
              <div :class="getCategoryIconClass(String(category))" class="h-3 w-3 rounded mr-1.5 flex items-center justify-center">
                <IconZap v-if="String(category) === 'Utilities'" class="h-2 w-2 text-white" />
                <IconCar v-else-if="String(category) === 'Transportation'" class="h-2 w-2 text-white" />
                <IconShield v-else-if="String(category) === 'Insurance'" class="h-2 w-2 text-white" />
                <IconPhone v-else-if="String(category) === 'Communication'" class="h-2 w-2 text-white" />
                <IconMusic v-else-if="String(category) === 'Entertainment'" class="h-2 w-2 text-white" />
                <IconMonitor v-else-if="String(category) === 'Technology'" class="h-2 w-2 text-white" />
                <IconMoreHorizontal v-else class="h-2 w-2 text-white" />
              </div>
              <span class="font-medium text-gray-700 mr-1">{{ category }}</span>
              <span class="font-bold text-gray-900">${{ formatAmount(Number(amount)) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Total Count -->
      <div class="pt-3 border-t border-gray-200">
        <div class="flex items-center justify-between text-xs text-gray-600">
          <span>Total Expenses</span>
          <span class="font-medium">{{ summary.totalCount }} expenses</span>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="text-center py-4">
      <p class="text-sm text-red-600 mb-2">{{ error }}</p>
      <button
        @click="refreshSummary"
        class="text-xs text-blue-600 hover:text-blue-700 underline"
      >
        Try again
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

const loading = ref(false);
const error = ref<string | null>(null);
const summary = ref<any>(null);

const refreshSummary = async () => {
  loading.value = true;
  error.value = null;
  
  try {
    // Mock data for now - replace with actual API call
    summary.value = {
      monthlyTotal: 389.70,
      yearlyTotal: 4676.40,
      byPriority: {
        'Essential': 389.70,
        'Optional': 0
      },
      byCategory: {
        'Entertainment': 389.70
      },
      byFrequency: {
        'Weekly': 389.70
      },
      totalCount: 1
    };
  } catch (err) {
    error.value = 'Failed to load expense summary';
    console.error('Error fetching expense summary:', err);
  } finally {
    loading.value = false;
  }
};

const formatAmount = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

const getPriorityIconClass = (priority: string) => {
  switch (priority) {
    case 'Essential':
      return 'bg-red-500';
    case 'Optional':
      return 'bg-yellow-500';
    default:
      return 'bg-gray-500';
  }
};

const getCategoryIconClass = (category: string) => {
  switch (category) {
    case 'Utilities':
      return 'bg-blue-500';
    case 'Transportation':
      return 'bg-green-500';
    case 'Insurance':
      return 'bg-purple-500';
    case 'Communication':
      return 'bg-pink-500';
    case 'Entertainment':
      return 'bg-orange-500';
    case 'Technology':
      return 'bg-indigo-500';
    case 'Other':
    default:
      return 'bg-gray-500';
  }
};

onMounted(() => {
  if (!summary.value) {
    refreshSummary();
  }
});
</script>