<template>
  <nav class="bg-white/80 backdrop-blur-sm shadow-sm border-b border-white/20 sticky top-0 z-40">
    <div class="w-full px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <!-- Left side - Logo and menu button -->
        <div class="flex items-center gap-3">
          <!-- Desktop sidebar toggle -->
          <button
            v-if="!isMobile"
            @click="$emit('toggle-sidebar')"
            class="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            :aria-label="sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'"
          >
            <IconPanelLeftClose class="h-6 w-6 text-gray-600" />
          </button>

          <!-- Logo and app name (hide text on small mobile) -->
          <div class="flex items-center gap-2">

         
            <span class="text-xl font-bold heading-gradient whitespace-nowrap">
               Personal Investment Tracker 
            </span>
          </div>
        </div>

        <!-- Center - Search (hidden on mobile, shown on tablet+) -->
        <div class="hidden lg:flex flex-1 max-w-md mx-8">
          <div class="relative w-full">
            <IconSearch class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search expenses, stocks..."
              class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 bg-white/50"
            />
          </div>
        </div>

        <!-- Right side - Actions -->
        <div class="flex items-center gap-2">
          <!-- Mobile search button -->
          <button
            class="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            aria-label="Search"
          >
            <IconSearch class="h-5 w-5 text-gray-600" />
          </button>

          <!-- Notifications -->
          <button
            class="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200 relative"
            aria-label="Notifications"
          >
            <IconBell class="h-5 w-5 text-gray-600" />
            <span class="absolute top-1.5 right-1.5 h-2 w-2 bg-danger-500 rounded-full ring-2 ring-white"></span>
          </button>

          <!-- User menu -->
          <button
            @click="$emit('user-menu-click')"
            class="user-menu-button flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors duration-200 p-1.5 rounded-lg hover:bg-gray-100"
            aria-label="User menu"
          >
            <div class="h-8 w-8 bg-gradient-to-r from-primary-500 to-indigo-500 rounded-full flex items-center justify-center flex-shrink-0">
              <IconUser class="h-4 w-4 text-white" />
            </div>
            <div class="hidden md:block text-left max-w-[150px]">
              <p class="text-sm font-medium text-gray-900 truncate">{{ user?.name || 'User' }}</p>
              <p class="text-xs text-gray-500 truncate">{{ user?.email }}</p>
            </div>
            <IconChevronDown class="hidden md:block h-4 w-4 flex-shrink-0" />
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
interface Props {
  sidebarOpen: boolean;
  isMobile: boolean;
  user: any;
}

interface Emits {
  (e: 'toggle-sidebar'): void;
  (e: 'user-menu-click'): void;
}

defineProps<Props>();
defineEmits<Emits>();
</script>
