<template>
  <div :class="cardClasses">
    <div v-if="$slots.header" class="card-header">
      <slot name="header" />
    </div>

    <div class="card-body">
      <slot />
    </div>

    <div v-if="$slots.footer" class="card-footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  shadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

const props = withDefaults(defineProps<Props>(), {
  hover: true,
  padding: 'md',
  shadow: 'xl',
});

const cardClasses = computed(() => {
  const baseClasses = 'card';

  const hoverClass = props.hover ? '' : 'hover:shadow-xl hover:transform-none';

  const paddingClasses = {
    none: 'p-0',
    sm: 'p-4',
    md: '',
    lg: 'p-8',
  };

  const shadowClasses = {
    none: 'shadow-none',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: '',
  };

  return [
    baseClasses,
    hoverClass,
    paddingClasses[props.padding],
    shadowClasses[props.shadow],
  ].filter(Boolean).join(' ');
});
</script>
