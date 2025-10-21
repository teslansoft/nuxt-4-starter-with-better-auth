<template>
  <div class="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full">
      <!-- Header Section -->
      <div class="text-center mb-8">
        <div class="mx-auto h-16 w-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mb-4">
          <IconUserPlus class="h-8 w-8 text-white" />
        </div>
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Join us today!</h1>
        <p class="text-gray-600">Start your investment tracking journey</p>
      </div>

      <!-- Main Card -->
      <div class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8">
        <form class="space-y-6" @submit.prevent="handleSignUp">
          <!-- Full Name Input -->
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">Full name</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <IconUser class="h-5 w-5 text-gray-400" />
              </div>
              <input
                v-model="name"
                type="text"
                required
                class="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-200 bg-gray-50/50"
                placeholder="Enter your full name"
              />
            </div>
          </div>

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
                class="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-200 bg-gray-50/50"
                placeholder="Enter your email"
              />
            </div>
          </div>

          <!-- Password Input -->
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">Password</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <IconLock class="h-5 w-5 text-gray-400" />
              </div>
              <input
                v-model="password"
                type="password"
                required
                minlength="8"
                class="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-200 bg-gray-50/50"
                placeholder="Create a strong password (min 8 characters)"
              />
            </div>
            <p class="text-xs text-gray-500">Use at least 8 characters with a mix of letters, numbers, and symbols</p>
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

          <!-- Sign Up Button -->
          <button
            type="submit"
            :disabled="loading"
            class="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <IconLoader2 v-if="loading" class="animate-spin h-4 w-4 mr-2" />
            {{ loading ? 'Creating your account...' : 'Create your account' }}
          </button>

          <!-- Login Link -->
          <div class="text-center text-sm">
            <span class="text-gray-600">Already have an account?</span>
            <NuxtLink to="/login" class="font-medium text-purple-600 hover:text-purple-500 transition-colors duration-200 ml-1">
              Sign in here
            </NuxtLink>
          </div>
        </form>
      </div>

      <!-- Footer -->
      <div class="text-center mt-8">
        <p class="text-sm text-gray-500">
          Join thousands of investors tracking their portfolio growth
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout:'full'
});
const { signUp } = useAuth();
const router = useRouter();

const name = ref('');
const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');
const success = ref('');

const handleSignUp = async () => {
  loading.value = true;
  error.value = '';
  success.value = '';

  const { error: signUpError } = await signUp(email.value, password.value, name.value);

  loading.value = false;

  if (signUpError) {
    error.value = signUpError.message || 'Failed to create account';
  } else {
    success.value = 'Account created successfully! Redirecting to login...';
    setTimeout(() => {
      router.push('/login');
    }, 2000);
  }
};
</script>
