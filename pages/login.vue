<template>
  <div class="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full">
      <!-- Header Section -->
      <div class="text-center mb-8">
        <div class="mx-auto h-16 w-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center mb-4">
          <IconTrendingUp class="h-8 w-8 text-white" />
        </div>
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Welcome back!</h1>
        <p class="text-gray-600">Sign in to continue tracking your investments</p>
      </div>

      <!-- Main Card -->
      <div class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8">
        <form class="space-y-6" @submit.prevent="handleSignIn">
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
                class="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 bg-gray-50/50"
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
                class="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 bg-gray-50/50"
                placeholder="Enter your password"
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

          <!-- Sign In Button -->
          <button
            type="submit"
            :disabled="loading"
            class="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <IconLoader2 v-if="loading" class="animate-spin h-4 w-4 mr-2" />
            {{ loading ? 'Signing in...' : 'Sign in to your account' }}
          </button>

          <!-- Links -->
          <div class="flex items-center justify-between text-sm">
            <NuxtLink to="/forgot-password" class="font-medium text-indigo-600 hover:text-indigo-500 transition-colors duration-200">
              Forgot password?
            </NuxtLink>
            <NuxtLink to="/signup" class="font-medium text-indigo-600 hover:text-indigo-500 transition-colors duration-200">
              Create account
            </NuxtLink>
          </div>

          <!-- Divider -->
          <div class="relative my-6">
            <div class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-gray-200"></div>
            </div>
            <div class="relative flex justify-center text-sm">
              <span class="px-4 bg-white text-gray-500 font-medium">Or continue with</span>
            </div>
          </div>

          <!-- GitHub Sign In -->
          <button
            type="button"
            @click="handleGitHubSignIn"
            class="w-full flex justify-center items-center py-3 px-4 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <IconGithub class="h-5 w-5 mr-2" />
            Sign in with GitHub
          </button>
        </form>
      </div>

      <!-- Footer -->
      <div class="text-center mt-8">
        <p class="text-sm text-gray-500">
          Secure investment tracking for your financial future
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout:'full'
}); 

const { signIn, signInWithGitHub } = useAuth();
const router = useRouter();

const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');

const handleSignIn = async () => {
  loading.value = true;
  error.value = '';
  
  const { error: signInError } = await signIn(email.value, password.value);
  
  if (signInError) {
    error.value = signInError.message || 'Failed to sign in';
    loading.value = false;
  } else {
    router.push('/dashboard');
  }
};

const handleGitHubSignIn = async () => {
  await signInWithGitHub();
};
</script>
