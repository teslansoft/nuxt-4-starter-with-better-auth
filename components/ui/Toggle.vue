<template>
  <div class="flex items-center justify-between">
    <div class="flex-1">
      <SwitchLabel v-if="label" class="toggle-label">
        {{ label }}
      </SwitchLabel>
      <SwitchDescription v-if="description" class="toggle-description">
        {{ description }}
      </SwitchDescription>
    </div>

    <Switch
      :model-value="modelValue"
      :disabled="disabled"
      :class="[
        modelValue ? 'bg-primary-600' : 'bg-gray-200',
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
      ]"
      @update:model-value="handleUpdate"
    >
      <span
        :class="[
          modelValue ? 'translate-x-6' : 'translate-x-1',
          'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
        ]"
      />
    </Switch>
  </div>
</template>

<script setup lang="ts">
import { Switch, SwitchLabel, SwitchDescription } from '@headlessui/vue';

interface Props {
  modelValue?: boolean;
  label?: string;
  description?: string;
  disabled?: boolean;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'change', value: boolean): void;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  disabled: false,
});

const emit = defineEmits<Emits>();

const handleUpdate = (value: boolean) => {
  emit('update:modelValue', value);
  emit('change', value);
};
</script>
