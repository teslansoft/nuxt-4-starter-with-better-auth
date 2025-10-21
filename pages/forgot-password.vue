<template>
  <div class="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full">
      <!-- Header Section -->
      <div class="text-center mb-8">
        <div class="mx-auto h-16 w-16 bg-gradient-to-r from-orange-500 to-red-600 rounded-full flex items-center justify-center mb-4">
          <IconKey class="h-8 w-8 text-white" />
        </div>
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Forgot your password?</h1>
        <p class="text-gray-600">No worries! We'll send you a reset link</p>
      </div>

      <!-- Main Card -->
      <div class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8">
        <form class="space-y-6" @submit.prevent="handleReset">
          <!-- Email Input -->
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">Email address</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <IconMail class="h-5 w-5 text-gray-400" />
              </div>
              <input
                v-model="email"
                type="email"
                required
                class="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors duration-200 bg-gray-50/50"
                placeholder="Enter your email address"
              />
            </div>
            <p class="text-xs text-gray-500">We'll send a password reset link to this email</p>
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

          <!-- Send Reset Link Button -->
          <button
            type="submit"
            :disabled="loading"
            class="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <IconLoader2 v-if="loading" class="animate-spin h-4 w-4 mr-2" />
            <IconSend v-else class="h-4 w-4 mr-2" />
            {{ loading ? 'Sending reset link...' : 'Send reset link' }}
          </button>

          <!-- Back to Login Link -->
          <div class="text-center text-sm">
            <NuxtLink to="/login" class="font-medium text-orange-600 hover:text-orange-500 transition-colors duration-200">
              ← Back to sign in
            </NuxtLink>
          </div>
        </form>
      </div>

      <!-- Footer -->
      <div class="text-center mt-8">
        <p class="text-sm text-gray-500">
          Remember your password? 
          <NuxtLink to="/login" class="font-medium text-orange-600 hover:text-orange-500 transition-colors duration-200">
            Sign in here
          </NuxtLink>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout:'full'
});
const { forgotPassword } = useAuth();

const email = ref('');
const loading = ref(false);
const error = ref('');
const success = ref('');

const handleReset = async () => {
  loading.value = true;
  error.value = '';
  success.value = '';

  const { error: resetError } = await forgotPassword(email.value);

  loading.value = false;

  if (resetError) {
    error.value = resetError.message || 'Failed to send reset link';
  } else {
    success.value = 'If an account exists with this email, you will receive a password reset link.';
  }
};
</script>
