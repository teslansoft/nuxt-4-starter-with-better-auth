<template>
  <div class="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full">
      <!-- Header Section -->
      <div class="text-center mb-8">
        <div class="mx-auto h-16 w-16 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mb-4">
          <IconShield class="h-8 w-8 text-white" />
        </div>
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Set your new password</h1>
        <p class="text-gray-600">Choose a strong password to secure your account</p>
      </div>

      <!-- Main Card -->
      <div class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8">
        <!-- Valid Token Form -->
        <form v-if="!expired" class="space-y-6" @submit.prevent="handleResetPassword">
          <!-- New Password Input -->
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">New password</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <IconLock class="h-5 w-5 text-gray-400" />
              </div>
              <input
                v-model="password"
                type="password"
                required
                minlength="8"
                class="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors duration-200 bg-gray-50/50"
                placeholder="Enter your new password"
              />
            </div>
            <p class="text-xs text-gray-500">Use at least 8 characters with a mix of letters, numbers, and symbols</p>
          </div>

          <!-- Confirm Password Input -->
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">Confirm new password</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <IconLock class="h-5 w-5 text-gray-400" />
              </div>
              <input
                v-model="confirmPassword"
                type="password"
                required
                minlength="8"
                class="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors duration-200 bg-gray-50/50"
                placeholder="Confirm your new password"
              />
            </div>
          </div>

          <!-- Error Message -->
          <div v-if="error" class="bg-red-50 border border-red-200 rounded-xl p-4">
            <div class="flex">
              <IconAlertCircle class="h-5 w-5 text-red-400 mr-2 mt-0.5" />
              <p class="text-sm text-red-700">{{ error }}</p>
            </div>
          </div>

          <!-- Success Message -->
          <div v-if="success" class="bg-green-50 border border-green-200 rounded-xl p-4">
            <div class="flex">
              <IconCheckCircle class="h-5 w-5 text-green-400 mr-2 mt-0.5" />
              <p class="text-sm text-green-700">{{ success }}</p>
            </div>
          </div>

          <!-- Reset Password Button -->
          <button
            type="submit"
            :disabled="loading"
            class="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <IconLoader2 v-if="loading" class="animate-spin h-4 w-4 mr-2" />
            <IconShield v-else class="h-4 w-4 mr-2" />
            {{ loading ? 'Updating password...' : 'Update password' }}
          </button>

          <!-- Back to Login Link -->
          <div class="text-center text-sm">
            <NuxtLink to="/login" class="font-medium text-emerald-600 hover:text-emerald-500 transition-colors duration-200">
              ← Back to sign in
            </NuxtLink>
          </div>
        </form>

        <!-- Expired Token Message -->
        <div v-else class="text-center space-y-6">
          <div class="bg-red-50 border border-red-200 rounded-xl p-6">
            <div class="flex flex-col items-center">
              <IconAlertTriangle class="h-12 w-12 text-red-400 mb-4" />
              <h3 class="text-lg font-semibold text-red-800 mb-2">Link Expired</h3>
              <p class="text-sm text-red-700 mb-4">
                This password reset link has expired or is invalid. Please request a new one.
              </p>
            </div>
          </div>
          
          <NuxtLink 
            to="/forgot-password" 
            class="inline-flex items-center justify-center w-full py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <IconRefreshCw class="h-4 w-4 mr-2" />
            Request a new reset link
          </NuxtLink>
        </div>
      </div>

      <!-- Footer -->
      <div class="text-center mt-8">
        <p class="text-sm text-gray-500">
          Secure your account with a strong password
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout:'full'
});
const { resetPassword } = useAuth();
const router = useRouter();
const route = useRoute();

const password = ref('');
const confirmPassword = ref('');
const loading = ref(false);
const error = ref('');
const success = ref('');
const expired = ref(false);

const token = computed(() => route.query.token as string);

onMounted(() => {
  if (!token.value) {
    expired.value = true;
  }
});

const handleResetPassword = async () => {
  error.value = '';
  success.value = '';

  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match';
    return;
  }

  if (password.value.length < 8) {
    error.value = 'Password must be at least 8 characters';
    return;
  }

  loading.value = true;

  const { error: resetError } = await resetPassword(password.value, token.value);

  loading.value = false;

  if (resetError) {
    error.value = resetError.message || 'Failed to reset password';
  } else {
    success.value = 'Password reset successfully! Redirecting to login...';
    setTimeout(() => {
      router.push('/login');
    }, 2000);
  }
};
</script>
