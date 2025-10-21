<template>
  <div :class="containerClasses">
    <button
      v-for="option in options"
      :key="option.value"
      :class="buttonClasses(option.value)"
      @click="selectOption(option.value)"
    >
      <IconBolt v-if="option.icon === 'heroicons:bolt'" class="h-4 w-4 mr-2" />
      <IconTruck v-if="option.icon === 'heroicons:truck'" class="h-4 w-4 mr-2" />
      <IconShieldCheck v-if="option.icon === 'heroicons:shield-check'" class="h-4 w-4 mr-2" />
      <IconDevicePhoneMobile v-if="option.icon === 'heroicons:device-phone-mobile'" class="h-4 w-4 mr-2" />
      <IconFilm v-if="option.icon === 'heroicons:film'" class="h-4 w-4 mr-2" />
      <IconComputerDesktop v-if="option.icon === 'heroicons:computer-desktop'" class="h-4 w-4 mr-2" />
      <IconQuestionMarkCircle v-if="option.icon === 'heroicons:question-mark-circle'" class="h-4 w-4 mr-2" />
      {{ option.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Option {
  value: string | number;
  label: string;
  icon?: string;
  disabled?: boolean;
}

interface Props {
  modelValue?: string | number;
  options: Option[];
  variant?: 'horizontal' | 'vertical';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}

interface Emits {
  (e: 'update:modelValue', value: string | number): void;
  (e: 'change', value: string | number): void;
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'horizontal',
  size: 'md',
  disabled: false,
});

const emit = defineEmits<Emits>();

const containerClasses = computed(() => {
  const baseClasses = 'btn-group';
  const variantClass = props.variant === 'vertical' ? 'btn-group-vertical' : '';
  return [baseClasses, variantClass].filter(Boolean).join(' ');
});

const buttonClasses = (value: string | number) => {
  const baseClasses = 'btn-group-item';
  const activeClass = props.modelValue === value ? 'active' : '';
  const sizeClasses = {
    sm: 'px-3 py-1 text-sm',
    md: '',
    lg: 'px-5 py-2 text-lg',
  };

  return [
    baseClasses,
    activeClass,
    sizeClasses[props.size],
  ].filter(Boolean).join(' ');
};

const selectOption = (value: string | number) => {
  if (props.disabled) return;

  const option = props.options.find(opt => opt.value === value);
  if (option?.disabled) return;

  emit('update:modelValue', value);
  emit('change', value);
};
</script>
