<template>
  <!-- Mobile Bottom Navigation -->
  <nav class="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-200 md:hidden safe-area-bottom">
    <div class="grid grid-cols-5 h-16">
      <!-- Dashboard -->
      <NuxtLink
        to="/dashboard"
        class="flex flex-col items-center justify-center space-y-1 transition-all duration-200"
        :class="currentRoute === '/dashboard'
          ? 'text-primary-600'
          : 'text-gray-600 hover:text-gray-900'"
      >
        <div
          class="p-2 rounded-lg transition-all duration-200"
          :class="currentRoute === '/dashboard'
            ? 'bg-primary-50 text-primary-600'
            : 'hover:bg-gray-50'"
        >
          <IconHome class="h-5 w-5" />
        </div>
        <span class="text-xs font-medium">Dashboard</span>
      </NuxtLink>

      <!-- Stocks -->
      <NuxtLink
        to="/stocks"
        class="flex flex-col items-center justify-center space-y-1 transition-all duration-200"
        :class="currentRoute.startsWith('/stocks')
          ? 'text-success-600'
          : 'text-gray-600 hover:text-gray-900'"
      >
        <div
          class="p-2 rounded-lg transition-all duration-200"
          :class="currentRoute.startsWith('/stocks')
            ? 'bg-success-50 text-success-600'
            : 'hover:bg-gray-50'"
        >
          <IconTrendingUp class="h-5 w-5" />
        </div>
        <span class="text-xs font-medium">Stocks</span>
      </NuxtLink>

      <!-- Add Button (Center) -->
      <div class="flex items-center justify-center">
        <button
          @click="showQuickCreate = !showQuickCreate"
          class="quick-create-button bg-gradient-to-r from-primary-600 to-indigo-600 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 relative touch-manipulation"
          style="min-height: 48px; min-width: 48px;"
        >
          <IconPlus class="h-6 w-6" />
        </button>
      </div>

      <!-- Expenses -->
      <NuxtLink
        to="/expenses"
        class="flex flex-col items-center justify-center space-y-1 transition-all duration-200"
        :class="currentRoute.startsWith('/expenses')
          ? 'text-warning-600'
          : 'text-gray-600 hover:text-gray-900'"
      >
        <div
          class="p-2 rounded-lg transition-all duration-200"
          :class="currentRoute.startsWith('/expenses')
            ? 'bg-warning-50 text-warning-600'
            : 'hover:bg-gray-50'"
        >
          <IconDollarSign class="h-5 w-5" />
        </div>
        <span class="text-xs font-medium">Expenses</span>
      </NuxtLink>

      <!-- More Menu -->
      <button
        @click="showMoreMenu = !showMoreMenu"
        class="more-menu-button flex flex-col items-center justify-center space-y-1 transition-all duration-200 text-gray-600 hover:text-gray-900"
      >
        <div class="p-2 rounded-lg hover:bg-gray-50 transition-all duration-200">
          <IconMoreHorizontal class="h-5 w-5" />
        </div>
        <span class="text-xs font-medium">More</span>
      </button>
    </div>

    <!-- More Menu Dropdown -->
    <div
      v-if="showMoreMenu"
      class="more-menu-dropdown absolute bottom-16 right-4 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-2 mb-2 z-50"
    >
      <NuxtLink
        to="/investment-plans"
        class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
        :class="currentRoute.startsWith('/investment-plans') ? 'text-blue-600 bg-blue-50' : ''"
      >
        <IconTarget class="h-4 w-4 inline mr-2" />
        Investment Plans
      </NuxtLink>
      <NuxtLink
        to="/accounts"
        class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
        :class="currentRoute.startsWith('/accounts') ? 'text-info-600 bg-info-50' : ''"
      >
        <IconBriefcase class="h-4 w-4 inline mr-2" />
        Accounts
      </NuxtLink>
      <NuxtLink
        to="/reports"
        class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
        :class="currentRoute === '/reports' ? 'text-purple-600 bg-purple-50' : ''"
      >
        <IconBarChart class="h-4 w-4 inline mr-2" />
        Reports
      </NuxtLink>
      <NuxtLink
        to="/profile"
        class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
      >
        <IconUser class="h-4 w-4 inline mr-2" />
        Profile
      </NuxtLink>
      <NuxtLink
        to="/settings"
        class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
      >
        <IconSettings class="h-4 w-4 inline mr-2" />
        Settings
      </NuxtLink>
      <hr class="my-2">
      <button
        @click="handleSignOut"
        class="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200"
      >
        <IconLogOut class="h-4 w-4 inline mr-2" />
        Sign out
      </button>
    </div>

    <!-- Quick Create Menu -->
    <div
      v-if="showQuickCreate"
      class="quick-create-menu fixed inset-0 bg-black/50 backdrop-blur-sm z-40 flex items-end justify-center p-4"
      @click="showQuickCreate = false"
    >
      <div
        class="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 mb-20"
        @click.stop
      >
        <div class="p-4">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900">Quick Create</h3>
            <button
              @click="showQuickCreate = false"
              class="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <IconX class="h-5 w-5 text-gray-400" />
            </button>
          </div>

          <div class="space-y-2">
            <!-- Add Stock -->
            <button
              @click="openAddStockModal"
              class="w-full flex items-center p-4 rounded-xl hover:bg-gray-50 transition-colors duration-200 text-left"
            >
              <div class="h-10 w-10 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl flex items-center justify-center mr-3">
                <IconTrendingUp class="h-5 w-5 text-white" />
              </div>
              <div>
                <p class="font-medium text-gray-900">Add Stock</p>
                <p class="text-sm text-gray-500">Add a new stock to your portfolio</p>
              </div>
            </button>

            <!-- Add Expense -->
            <button
              @click="openAddExpenseModal"
              class="w-full flex items-center p-4 rounded-xl hover:bg-gray-50 transition-colors duration-200 text-left"
            >
              <div class="h-10 w-10 bg-gradient-to-r from-orange-600 to-red-600 rounded-xl flex items-center justify-center mr-3">
                <IconDollarSign class="h-5 w-5 text-white" />
              </div>
              <div>
                <p class="font-medium text-gray-900">Add Expense</p>
                <p class="text-sm text-gray-500">Record a new expense</p>
              </div>
            </button>

            <!-- Create Plan -->
            <button
              @click="openCreatePlan"
              class="w-full flex items-center p-4 rounded-xl hover:bg-gray-50 transition-colors duration-200 text-left"
            >
              <div class="h-10 w-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center mr-3">
                <IconTarget class="h-5 w-5 text-white" />
              </div>
              <div>
                <p class="font-medium text-gray-900">Create Plan</p>
                <p class="text-sm text-gray-500">Plan your investment strategy</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  </nav>

  <!-- Spacer for bottom navigation - only add padding when navigation is present -->
  <!-- The fixed navigation is handled by the nav element's positioning -->
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

const { signOut } = useAuth();
const router = useRouter();

interface Props {
  currentRoute: string;
}

defineProps<Props>();

// Reactive state
const showMoreMenu = ref(false);
const showQuickCreate = ref(false);

// Methods
const handleSignOut = async () => {
  await signOut();
  router.push('/');
};

const openAddStockModal = () => {
  showQuickCreate.value = false;
  // Emit event to parent to open stock modal
  // For now, we'll navigate to stocks page where user can add stocks
  navigateTo('/stocks');
};

const openAddExpenseModal = () => {
  showQuickCreate.value = false;
  // Navigate to expenses page where user can add expenses
  navigateTo('/expenses');
};

const openCreatePlan = () => {
  showQuickCreate.value = false;
  // Navigate to create plan page
  navigateTo('/investment-plans/create');
};

// Close menus when clicking outside
onMounted(() => {
  document.addEventListener('click', (e) => {
    // Close more menu
    if (!e.target?.closest('.more-menu-button') && !e.target?.closest('.more-menu-dropdown')) {
      showMoreMenu.value = false;
    }

    // Close quick create menu
    if (!e.target?.closest('.quick-create-button') && !e.target?.closest('.quick-create-menu')) {
      showQuickCreate.value = false;
    }
  });
});
</script>
