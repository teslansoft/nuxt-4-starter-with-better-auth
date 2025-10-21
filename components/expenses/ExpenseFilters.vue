<template>
  <div class="bg-white/80 backdrop-blur-sm rounded-lg shadow-sm border border-gray-200 p-4">
    <!-- Header -->
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-lg font-semibold text-gray-900">Filters & Search</h3>
      <button
        @click="clearFilters"
        class="text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 px-2 py-1 rounded transition-colors duration-200"
      >
        Clear all
      </button>
    </div>

    <!-- Search Bar -->
    <div class="mb-4">
      <div class="relative">
        <IconSearch class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          v-model="localFilters.search"
          type="text"
          placeholder="Search expenses..."
          class="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
        />
      </div>
    </div>

    <!-- Filter Options -->
    <div class="space-y-3">
      <!-- Category Filter -->
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Category</label>
        <select
          v-model="localFilters.category"
          class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
        >
          <option value="">All Categories</option>
          <option v-for="category in categories" :key="category" :value="category">
            {{ category }}
          </option>
        </select>
      </div>

      <!-- Priority Filter -->
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Priority</label>
        <select
          v-model="localFilters.priority"
          class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
        >
          <option value="">All Priorities</option>
          <option v-for="priority in priorities" :key="priority" :value="priority">
            {{ priority }}
          </option>
        </select>
      </div>

      <!-- Frequency Filter -->
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Frequency</label>
        <select
          v-model="localFilters.frequency"
          class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
        >
          <option value="">All Frequencies</option>
          <option v-for="frequency in frequencies" :key="frequency" :value="frequency">
            {{ frequency }}
          </option>
        </select>
      </div>

      <!-- Sort By -->
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Sort by</label>
        <select
          v-model="localFilters.sortBy"
          class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
        >
          <option value="name">Name</option>
          <option value="amount">Amount</option>
          <option value="category">Category</option>
          <option value="frequency">Frequency</option>
          <option value="createdAt">Date Added</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { ExpenseCategory, ExpenseFrequency, ExpensePriority } from '~/types/expense';

interface ExpenseFilters {
  search: string;
  category: string;
  priority: string;
  frequency: string;
  sortBy: string;
}

const props = defineProps<{
  modelValue: ExpenseFilters;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: ExpenseFilters];
}>();

const localFilters = ref<ExpenseFilters>({ ...props.modelValue });

// Watch for changes and emit updates
watch(localFilters, (newFilters) => {
  emit('update:modelValue', { ...newFilters });
}, { deep: true });

// Watch for prop changes
watch(() => props.modelValue, (newValue) => {
  localFilters.value = { ...newValue };
}, { deep: true });

const categories = Object.values(ExpenseCategory);
const priorities = Object.values(ExpensePriority);
const frequencies = Object.values(ExpenseFrequency);

const clearFilters = () => {
  localFilters.value = {
    search: '',
    category: '',
    priority: '',
    frequency: '',
    sortBy: 'name',
  };
};
</script>