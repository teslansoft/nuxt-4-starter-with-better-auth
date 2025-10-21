<template>
  <div class="min-h-screen bg-main">
    <!-- Mobile Overlay Backdrop -->
    <Transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-300"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isMobile && sidebarOpen"
        class="fixed inset-0 bg-black/50 z-20 backdrop-blur-sm"
        @click="sidebarOpen = false"
      />
    </Transition>

    <!-- Sidebar -->
    <AppSidebar
      :is-open="sidebarOpen"
      :is-mobile="isMobile"
      :current-route="currentRoute"
      :user="user"
      @toggle="sidebarOpen = !sidebarOpen"
    />

    <!-- Mobile Bottom Navigation -->
    <MobileNavigation
      v-if="isMobile"
      :current-route="currentRoute"
    />

    <!-- Main Content Area -->
    <div
      class="transition-all duration-300 min-h-screen flex flex-col"
      :class="{
        'md:ml-64': !isMobile && sidebarOpen,
        'md:ml-16': !isMobile && !sidebarOpen,
      }"
    >
      <!-- Top Header -->
      <AppHeader
        :sidebar-open="sidebarOpen"
        :is-mobile="isMobile"
        :user="user"
        @toggle-sidebar="sidebarOpen = !sidebarOpen"
        @user-menu-click="handleUserMenuClick"
      />

      <!-- Page Content -->
      <main class="flex-1 p-4 md:p-6 lg:p-4">
        <!-- Mobile bottom padding for fixed navigation -->
        <div class="pb-20 md:pb-0">
          <slot />
        </div>
      </main>
    </div>

    <!-- User Menu Dropdown -->
    <Transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="showUserMenu"
        ref="userMenuRef"
        class="fixed top-16 right-4 z-50 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-2 overflow-hidden"
      >
        <div class="px-4 py-3 border-b border-gray-100">
          <p class="text-sm font-medium text-gray-900 truncate">
            {{ user?.name || 'User' }}
          </p>
          <p class="text-xs text-gray-500 truncate">
            {{ user?.email }}
          </p>
        </div>
        <NuxtLink
          to="/profile"
          class="flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
          @click="showUserMenu = false"
        >
          <IconUser class="h-4 w-4 mr-3 text-gray-400" />
          Profile
        </NuxtLink>
        <NuxtLink
          to="/settings"
          class="flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
          @click="showUserMenu = false"
        >
          <IconSettings class="h-4 w-4 mr-3 text-gray-400" />
          Settings
        </NuxtLink>
        <hr class="my-2 border-gray-100">
        <button
          @click="handleSignOut"
          class="flex items-center w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200"
        >
          <IconLogOut class="h-4 w-4 mr-3" />
          Sign out
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
const { user, signOut } = useAuth();
const router = useRouter();

// Reactive state
const sidebarOpen = ref(true);
const showUserMenu = ref(false);
const isMobile = ref(false);
const userMenuRef = ref<HTMLElement | null>(null);

// Computed
const currentRoute = computed(() => {
  return useRoute().path;
});

// Methods
const handleUserMenuClick = () => {
  showUserMenu.value = !showUserMenu.value;
};

const handleSignOut = async () => {
  await signOut();
  showUserMenu.value = false;
  router.push('/');
};

const checkMobile = () => {
  const width = window.innerWidth;
  const wasMobile = isMobile.value;
  isMobile.value = width < 768;

  // Only toggle sidebar on mobile/desktop transition
  if (wasMobile !== isMobile.value) {
    sidebarOpen.value = !isMobile.value;
  }
};

const handleClickOutside = (e: MouseEvent) => {
  const target = e.target as HTMLElement;

  // Close user menu when clicking outside
  if (showUserMenu.value &&
      userMenuRef.value &&
      !userMenuRef.value.contains(target) &&
      !target.closest('.user-menu-button')) {
    showUserMenu.value = false;
  }

  // Close mobile sidebar when clicking on main content
  if (isMobile.value &&
      sidebarOpen.value &&
      !target.closest('.sidebar-container') &&
      !target.closest('button[aria-label="Toggle sidebar"]')) {
    // Handled by backdrop click
  }
};

// Lifecycle
onMounted(() => {
  checkMobile();
  window.addEventListener('resize', checkMobile);
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile);
  document.removeEventListener('click', handleClickOutside);
});
</script>
