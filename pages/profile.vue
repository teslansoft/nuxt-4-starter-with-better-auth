<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
    <!-- Header -->
    <div class="bg-white/80 backdrop-blur-sm shadow-sm border-b border-white/20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-6">
          <div class="flex items-center space-x-4">
            <NuxtLink to="/dashboard" class="flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200">
              <IconArrowLeft class="h-5 w-5 mr-2" />
              Back to Dashboard
            </NuxtLink>
          </div>
          <h1 class="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Profile Settings
          </h1>
          <div class="w-32"></div> <!-- Spacer for centering -->
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="space-y-8">
        <!-- Profile Image Section -->
        <Card class="p-6">
          <div class="flex items-center space-x-6">
            <div class="relative">
              <div class="w-24 h-24 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
                <IconUser class="h-12 w-12 text-white" />
              </div>
              <button class="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center transition-colors duration-200">
                <IconCamera class="h-4 w-4" />
              </button>
            </div>
            <div class="flex-1">
              <h2 class="text-xl font-semibold text-gray-900 mb-1">
                {{ (user as any)?.name || 'User' }}
              </h2>
              <p class="text-gray-600 mb-4">
                {{ (user as any)?.email }}
              </p>
              <ProfileImageUpload />
            </div>
          </div>
        </Card>

        <!-- Account Information -->
        <Card class="p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Account Information</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                :value="(user as any)?.name || ''"
                disabled
                class="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
                placeholder="Full name"
              />
              <p class="text-xs text-gray-500 mt-1">Contact support to change your name</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                :value="(user as any)?.email || ''"
                disabled
                class="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
                placeholder="Email address"
              />
              <p class="text-xs text-gray-500 mt-1">Contact support to change your email</p>
            </div>
          </div>
        </Card>

        <!-- Password Change -->
        <Card class="p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Change Password</h3>
          <PasswordChangeForm />
        </Card>

        <!-- Account Actions -->
        <Card class="p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Account Actions</h3>
          <div class="space-y-4">
            <button class="w-full sm:w-auto px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors duration-200">
              <IconLogOut class="h-5 w-5 inline mr-2" />
              Sign Out of All Devices
            </button>
            <p class="text-xs text-gray-500">
              This will sign you out from all devices and require you to log in again.
            </p>
          </div>
        </Card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'default',
  middleware: 'auth'
});

const { user } = useAuth();
</script>
