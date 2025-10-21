<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <div class="space-y-4">
      <!-- Current Password -->
      <Input
        v-model="formData.currentPassword"
        label="Current Password"
        type="password"
        placeholder="Enter your current password"
        required
        :error="errors.currentPassword"
        leading-icon="heroicons:key"
      />

      <!-- New Password -->
      <Input
        v-model="formData.newPassword"
        label="New Password"
        type="password"
        placeholder="Enter your new password"
        required
        :error="errors.newPassword"
        leading-icon="heroicons:lock-closed"
      />

      <!-- Password Strength Indicator -->
      <div v-if="formData.newPassword" class="space-y-2">
        <div class="flex items-center justify-between text-sm">
          <span class="text-muted">Password strength:</span>
          <span :class="strengthColor">{{ strengthText }}</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-2">
          <div
            :class="strengthBarColor"
            class="h-2 rounded-full transition-all duration-300"
            :style="{ width: strengthPercentage + '%' }"
          ></div>
        </div>
      </div>

      <!-- Confirm New Password -->
      <Input
        v-model="formData.confirmPassword"
        label="Confirm New Password"
        type="password"
        placeholder="Confirm your new password"
        required
        :error="errors.confirmPassword"
        leading-icon="heroicons:check-circle"
      />

      <!-- Password Requirements -->
      <div v-if="formData.newPassword || formData.confirmPassword" class="text-sm">
        <p class="text-muted mb-2">Password must contain:</p>
        <div class="grid grid-cols-2 gap-2">
          <div
            v-for="requirement in passwordRequirements"
            :key="requirement.key"
            :class="[
              'flex items-center space-x-2',
              requirement.met ? 'text-success-600' : 'text-muted'
            ]"
          >
            <Icon
              :name="requirement.met ? 'heroicons:check-circle' : 'heroicons:x-circle'"
              class="h-4 w-4"
            />
            <span>{{ requirement.text }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Error Message -->
    <div v-if="errorMessage" class="p-4 bg-danger-50 border border-danger-200 rounded-xl">
      <p class="text-sm text-danger-600">{{ errorMessage }}</p>
    </div>

    <!-- Success Message -->
    <div v-if="successMessage" class="p-4 bg-success-50 border border-success-200 rounded-xl">
      <p class="text-sm text-success-600">{{ successMessage }}</p>
    </div>

    <!-- Actions -->
    <div class="flex justify-end space-x-3">
      <Button
        type="button"
        variant="secondary"
        @click="resetForm"
        :disabled="loading"
      >
        Cancel
      </Button>

      <Button
        type="submit"
        variant="primary"
        :loading="loading"
        :disabled="!isFormValid"
      >
        {{ loading ? 'Updating...' : 'Update Password' }}
      </Button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { logger } from '~/utils/logger';

interface Props {
  userId?: string;
}

interface Emits {
  (e: 'password-changed'): void;
  (e: 'cancel'): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();

// Form data
const formData = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});

// Form state
const loading = ref(false);
const errors = ref<Record<string, string>>({});
const errorMessage = ref('');
const successMessage = ref('');

// Password requirements
const passwordRequirements = computed(() => [
  {
    key: 'length',
    text: 'At least 8 characters',
    met: formData.value.newPassword.length >= 8,
  },
  {
    key: 'uppercase',
    text: 'One uppercase letter',
    met: /[A-Z]/.test(formData.value.newPassword),
  },
  {
    key: 'lowercase',
    text: 'One lowercase letter',
    met: /[a-z]/.test(formData.value.newPassword),
  },
  {
    key: 'number',
    text: 'One number',
    met: /\d/.test(formData.value.newPassword),
  },
  {
    key: 'special',
    text: 'One special character',
    met: /[!@#$%^&*(),.?":{}|<>]/.test(formData.value.newPassword),
  },
  {
    key: 'match',
    text: 'Passwords match',
    met: formData.value.newPassword === formData.value.confirmPassword && formData.value.newPassword !== '',
  },
]);

// Computed
const isFormValid = computed(() => {
  return formData.value.currentPassword &&
         formData.value.newPassword &&
         formData.value.confirmPassword &&
         passwordRequirements.value.every(req => req.met) &&
         !loading.value;
});

const strengthScore = computed(() => {
  const requirements = passwordRequirements.value;
  const metRequirements = requirements.filter(req => req.met).length;
  return metRequirements;
});

const strengthText = computed(() => {
  const score = strengthScore.value;
  if (score < 2) return 'Very Weak';
  if (score < 3) return 'Weak';
  if (score < 4) return 'Fair';
  if (score < 5) return 'Good';
  return 'Strong';
});

const strengthColor = computed(() => {
  const score = strengthScore.value;
  if (score < 2) return 'text-danger-600';
  if (score < 3) return 'text-warning-600';
  if (score < 4) return 'text-info-600';
  if (score < 5) return 'text-success-600';
  return 'text-success-700';
});

const strengthBarColor = computed(() => {
  const score = strengthScore.value;
  if (score < 2) return 'bg-danger-600';
  if (score < 3) return 'bg-warning-600';
  if (score < 4) return 'bg-info-600';
  if (score < 5) return 'bg-success-600';
  return 'bg-success-700';
});

const strengthPercentage = computed(() => {
  return (strengthScore.value / passwordRequirements.value.length) * 100;
});

// Methods
const validateForm = () => {
  errors.value = {};
  let isValid = true;

  if (!formData.value.currentPassword) {
    errors.value.currentPassword = 'Current password is required';
    isValid = false;
  }

  if (!formData.value.newPassword) {
    errors.value.newPassword = 'New password is required';
    isValid = false;
  } else if (formData.value.newPassword.length < 8) {
    errors.value.newPassword = 'Password must be at least 8 characters';
    isValid = false;
  }

  if (!formData.value.confirmPassword) {
    errors.value.confirmPassword = 'Please confirm your new password';
    isValid = false;
  } else if (formData.value.newPassword !== formData.value.confirmPassword) {
    errors.value.confirmPassword = 'Passwords do not match';
    isValid = false;
  }

  return isValid;
};

const handleSubmit = async () => {
  errorMessage.value = '';
  successMessage.value = '';

  if (!validateForm()) {
    return;
  }

  loading.value = true;

  try {
    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    successMessage.value = 'Password updated successfully!';

    // Reset form after successful update
    setTimeout(() => {
      resetForm();
      emit('password-changed');
    }, 2000);

  } catch (error: unknown) {
    logger.error('Failed to update password:', error);
    errorMessage.value = 'Failed to update password. Please try again.';
  } finally {
    loading.value = false;
  }
};

const resetForm = () => {
  formData.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  };
  errors.value = {};
  errorMessage.value = '';
  successMessage.value = '';
};
</script>
