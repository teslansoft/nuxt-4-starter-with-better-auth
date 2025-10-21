<template>
  <span :class="badgeClasses">
    <Icon v-if="icon" :name="icon" class="h-3 w-3 mr-1" />
    <slot />
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  icon?: string;
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'neutral',
  size: 'md',
});

const badgeClasses = computed(() => {
  const baseClasses = 'badge';

  const variantClasses = {
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    info: 'badge-info',
    neutral: 'badge-neutral',
  };

  const sizeClasses = {
    sm: 'badge-sm',
    md: '',
    lg: 'badge-lg',
  };

  return [
    baseClasses,
    variantClasses[props.variant],
    sizeClasses[props.size],
  ].filter(Boolean).join(' ');
});
</script>
