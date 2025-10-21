<template>
  <RadioGroup v-model="selectedValue">
    <div :class="containerClasses">
      <RadioGroupOption
        v-for="option in options"
        :key="option.value"
        :value="option.value"
        :disabled="option.disabled || disabled"
        v-slot="{ active, checked }"
      >
        <div :class="optionClasses(active, checked)">
          <div class="radio-option-content">
            <RadioGroupLabel class="radio-option-title">
              {{ option.label }}
            </RadioGroupLabel>
            <RadioGroupDescription v-if="option.description" class="radio-option-description">
              {{ option.description }}
            </RadioGroupDescription>
          </div>

          <!-- Radio indicator -->
          <div
            :class="[
              'h-4 w-4 rounded-full border-2 flex items-center justify-center transition-all duration-200',
              checked
                ? 'border-primary-600 bg-primary-600'
                : 'border-gray-300',
            ]"
          >
            <div
              v-if="checked"
              class="h-2 w-2 rounded-full bg-white"
            />
          </div>
        </div>
      </RadioGroupOption>
    </div>
  </RadioGroup>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import {
  RadioGroup,
  RadioGroupOption,
  RadioGroupLabel,
  RadioGroupDescription,
} from '@headlessui/vue';

interface Option {
  value: string | number;
  label: string;
  description?: string;
  disabled?: boolean;
}

interface Props {
  modelValue?: string | number;
  options: Option[];
  layout?: 'horizontal' | 'vertical' | 'grid';
  disabled?: boolean;
}

interface Emits {
  (e: 'update:modelValue', value: string | number): void;
  (e: 'change', value: string | number): void;
}

const props = withDefaults(defineProps<Props>(), {
  layout: 'vertical',
  disabled: false,
});

const emit = defineEmits<Emits>();

// Use a local ref to handle v-model properly with HeadlessUI
const selectedValue = ref(props.modelValue);

// Watch for external changes to modelValue
watch(() => props.modelValue, (newValue) => {
  selectedValue.value = newValue;
});

// Watch for internal changes and emit them
watch(selectedValue, (newValue) => {
  if (newValue !== undefined) {
    emit('update:modelValue', newValue);
    emit('change', newValue);
  }
});

// Initialize selectedValue
selectedValue.value = props.modelValue;

const containerClasses = computed(() => {
  const baseClasses = 'radio-group';
  const layoutClasses = {
    horizontal: '',
    vertical: 'radio-group-vertical',
    grid: 'grid grid-cols-1 sm:grid-cols-2 gap-4',
  };

  return [baseClasses, layoutClasses[props.layout]].filter(Boolean).join(' ');
});

const optionClasses = (active: boolean, checked: boolean) => {
  const baseClasses = 'radio-option';
  const activeClass = active ? 'ring-2 ring-primary-500 ring-opacity-60' : '';
  const checkedClass = checked ? 'active' : '';

  return [baseClasses, activeClass, checkedClass].filter(Boolean).join(' ');
};
</script>
