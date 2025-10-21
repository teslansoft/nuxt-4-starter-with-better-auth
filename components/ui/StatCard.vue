<template>
  <div :class="cardClasses">
    <div class="flex items-center justify-between">
      <div class="flex-1">
        <p class="stat-card-title">{{ title }}</p>
        <p :class="valueClasses">{{ formattedValue }}</p>
        <div v-if="trend" class="flex items-center mt-1">
          <Icon :name="trendIcon" class="h-4 w-4 mr-1" :class="trendIconClass" />
          <span :class="trendClass">{{ trend }}</span>
          <span v-if="trendPeriod" class="text-muted ml-1">({{ trendPeriod }})</span>
        </div>
      </div>

      <div :class="iconContainerClasses">
        <Icon :name="icon" class="h-6 w-6 text-white" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  title: string;
  value: string | number;
  icon: string;
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  trendPeriod?: string;
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
}

const props = withDefaults(defineProps<Props>(), {
  trendDirection: 'neutral',
  color: 'primary',
  size: 'md',
});

const cardClasses = computed(() => {
  const baseClasses = 'stat-card';
  return baseClasses;
});

const valueClasses = computed(() => {
  const baseClasses = 'stat-card-value';
  const colorClasses = {
    primary: 'text-slate-900',
    success: 'text-success-600',
    warning: 'text-warning-600',
    danger: 'text-danger-600',
    info: 'text-info-600',
  };

  return [baseClasses, colorClasses[props.color]].filter(Boolean).join(' ');
});

const iconContainerClasses = computed(() => {
  const colorClasses = {
    primary: 'bg-gradient-to-r from-primary-500 to-indigo-500',
    success: 'bg-gradient-to-r from-success-500 to-green-500',
    warning: 'bg-gradient-to-r from-warning-500 to-orange-500',
    danger: 'bg-gradient-to-r from-danger-500 to-red-500',
    info: 'bg-gradient-to-r from-info-500 to-cyan-500',
  };

  return ['stat-card-icon', colorClasses[props.color]].filter(Boolean).join(' ');
});

const trendIcon = computed(() => {
  switch (props.trendDirection) {
    case 'up':
      return 'heroicons:arrow-trending-up';
    case 'down':
      return 'heroicons:arrow-trending-down';
    default:
      return 'heroicons:minus';
  }
});

const trendIconClass = computed(() => {
  const directionClasses = {
    up: 'text-success-600',
    down: 'text-danger-600',
    neutral: 'text-muted',
  };

  return directionClasses[props.trendDirection];
});

const trendClass = computed(() => {
  const baseClasses = 'stat-card-trend';
  const directionClasses = {
    up: 'positive',
    down: 'negative',
    neutral: 'neutral',
  };

  return [baseClasses, directionClasses[props.trendDirection]].filter(Boolean).join(' ');
});

const formattedValue = computed(() => {
  if (typeof props.value === 'number') {
    // Format as currency if it looks like a monetary value
    if (props.value > 100) {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(props.value);
    }
    // Format as percentage if it's a small decimal
    if (props.value < 1 && props.value > 0) {
      return `${Math.round(props.value * 100)}%`;
    }
    // Format as regular number
    return props.value.toLocaleString();
  }
  return props.value;
});
</script>
