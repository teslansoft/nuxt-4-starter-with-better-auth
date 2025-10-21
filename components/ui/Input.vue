<template>
  <div class="form-group">
    <label v-if="label" :class="labelClasses">
      {{ label }}
      <span v-if="required" class="text-danger-500">*</span>
    </label>

    <div class="relative">
      <!-- Leading Icon -->
      <div v-if="$slots.leading || leadingIcon" class="absolute left-3 top-1/2 transform -translate-y-1/2">
        <slot name="leading">
          <Icon :name="leadingIcon" :class="iconClasses" />
        </slot>
      </div>

      <!-- Input Field -->
      <input
        :class="inputClasses"
        :type="type"
        :placeholder="placeholder"
        :value="modelValue"
        :disabled="disabled"
        :required="required"
        :min="min"
        :max="max"
        :step="step"
        @input="handleInput"
        @blur="handleBlur"
        @focus="handleFocus"
      />

      <!-- Trailing Icon -->
      <div v-if="$slots.trailing || trailingIcon" class="absolute right-3 top-1/2 transform -translate-y-1/2">
        <slot name="trailing">
          <Icon :name="trailingIcon" :class="iconClasses" />
        </slot>
      </div>
    </div>

    <!-- Error Message -->
    <p v-if="error" class="form-error">
      {{ error }}
    </p>

    <!-- Helper Text -->
    <p v-else-if="helperText" class="mt-1 text-xs text-muted">
      {{ helperText }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  modelValue?: string | number;
  label?: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  helperText?: string;
  leadingIcon?: string;
  trailingIcon?: string;
  size?: 'sm' | 'md' | 'lg';
  min?: number;
  max?: number;
  step?: number;
}

interface Emits {
  (e: 'update:modelValue', value: string | number): void;
  (e: 'blur'): void;
  (e: 'focus'): void;
  (e: 'input'): void;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  size: 'md',
});

const emit = defineEmits<Emits>();

const inputClasses = computed(() => {
  const baseClasses = 'input focus-visible';

  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: '',
    lg: 'px-4 py-3 text-lg',
  };

  const hasLeading = props.leadingIcon || (props as any).$slots?.leading;
  const hasTrailing = props.trailingIcon || (props as any).$slots?.trailing;

  const iconPadding = {
    sm: hasLeading || hasTrailing ? 'pl-10 pr-10' : '',
    md: hasLeading || hasTrailing ? 'pl-10 pr-10' : '',
    lg: hasLeading || hasTrailing ? 'pl-12 pr-12' : '',
  };

  const errorClass = props.error ? 'input-error' : '';

  return [
    baseClasses,
    sizeClasses[props.size],
    iconPadding[props.size],
    errorClass,
  ].filter(Boolean).join(' ');
});

const labelClasses = computed(() => {
  const baseClasses = 'label';
  const requiredClass = props.required ? 'label-required' : '';
  return [baseClasses, requiredClass].filter(Boolean).join(' ');
});

const iconClasses = computed(() => {
  return 'h-5 w-5 text-gray-400';
});

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement;
  let value: string | number = target.value;

  if (props.type === 'number') {
    value = target.valueAsNumber || 0;
  }

  emit('update:modelValue', value);
  emit('input');
};

const handleBlur = () => {
  emit('blur');
};

const handleFocus = () => {
  emit('focus');
};
</script>
