<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
    <!-- Top Navigation -->
    <!-- <nav class="bg-white/80 backdrop-blur-sm shadow-sm border-b border-white/20 sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <div class="flex items-center space-x-2">
              <div class="h-8 w-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <IconTrendingUp class="h-5 w-5 text-white" />
              </div>
              <span class="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                InvestFlow
              </span>
            </div>
          </div>
          
          Desktop Navigation 
          <div class="hidden md:flex items-center space-x-8">
            <NuxtLink to="/dashboard" class="text-blue-600 font-medium border-b-2 border-blue-600 pb-1">
              Dashboard
            </NuxtLink>
            <NuxtLink to="/stocks" class="text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200">
              Stocks
            </NuxtLink>
            <NuxtLink to="/expenses" class="text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200">
              Expenses
            </NuxtLink>
            <NuxtLink to="/reports" class="text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200">
              Reports
            </NuxtLink>
          </div>

           User Menu 
          <div class="flex items-center space-x-4">
            <div class="hidden sm:block text-sm">
              <p class="font-medium text-gray-900">{{ user?.name || 'User' }}</p>
              <p class="text-gray-500">{{ user?.email }}</p>
            </div>
            <div class="relative">
              <button @click="showUserMenu = !showUserMenu" class="flex items-center space-x-2 text-gray-700 hover:text-gray-900 transition-colors duration-200">
                <div class="h-8 w-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                  <IconUser class="h-4 w-4 text-white" />
                </div>
                <IconChevronDown class="h-4 w-4" />
              </button>
              
              Dropdown Menu
              <div v-if="showUserMenu" class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
                <NuxtLink to="/profile" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200">
                  <IconUser class="h-4 w-4 inline mr-2" />
                  Profile
                </NuxtLink>
                <NuxtLink to="/settings" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200">
                  <IconSettings class="h-4 w-4 inline mr-2" />
                  Settings
                </NuxtLink>
                <hr class="my-2">
                <button @click="handleSignOut" class="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200">
                  <IconLogOut class="h-4 w-4 inline mr-2" />
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav> -->

    <div class="flex">
      <!-- Sidebar Navigation (Mobile) -->
      <div class="md:hidden fixed inset-0 z-40" v-if="showMobileMenu">
        <div class="fixed inset-0 bg-gray-600 bg-opacity-75" @click="showMobileMenu = false"></div>
        <div class="relative flex-1 flex flex-col max-w-xs w-full bg-white">
          <div class="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
            <div class="flex items-center flex-shrink-0 px-4">
              <div class="h-8 w-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <IconTrendingUp class="h-5 w-5 text-white" />
              </div>
              <span class="ml-2 text-xl font-bold text-gray-900">InvestFlow</span>
            </div>
            <nav class="mt-5 flex-1 px-2 space-y-1">
              <NuxtLink to="/dashboard" class="bg-blue-50 text-blue-600 group flex items-center px-2 py-2 text-base font-medium rounded-md">
                <IconHome class="mr-3 h-5 w-5" />
                Dashboard
              </NuxtLink>
              <NuxtLink to="/stocks" class="text-gray-600 hover:bg-gray-50 hover:text-gray-900 group flex items-center px-2 py-2 text-base font-medium rounded-md">
                <IconTrendingUp class="mr-3 h-5 w-5" />
                Stocks
              </NuxtLink>
              <NuxtLink to="/expenses" class="text-gray-600 hover:bg-gray-50 hover:text-gray-900 group flex items-center px-2 py-2 text-base font-medium rounded-md">
                <IconDollarSign class="mr-3 h-5 w-5" />
                Expenses
              </NuxtLink>
              <NuxtLink to="/reports" class="text-gray-600 hover:bg-gray-50 hover:text-gray-900 group flex items-center px-2 py-2 text-base font-medium rounded-md">
                <IconBarChart class="mr-3 h-5 w-5" />
                Reports
              </NuxtLink>
            </nav>
          </div>
        </div>
      </div>

      <!-- Mobile Menu Button -->
      <button @click="showMobileMenu = true" class="md:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg">
        <IconMenu class="h-6 w-6 text-gray-600" />
      </button>

      <!-- Main Content -->
      <main class="flex-1 p-4 md:p-8">
        <!-- Welcome Section -->
        <div class="mb-8">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900 mb-2">
                Welcome back, {{ user?.name || 'Investor' }}! 👋
              </h1>
              <p class="text-gray-600">
                Here's your financial independence progress and what you can do next.
              </p>
            </div>
            <div class="hidden md:flex items-center space-x-3">
              <button @click="showQuickAdd = !showQuickAdd" class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-xl font-medium hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl">
                <IconPlus class="h-4 w-4 inline mr-2" />
                Quick Add
              </button>
            </div>
          </div>
        </div>

        <!-- Quick Add Modal -->
        <div v-if="showQuickAdd" class="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-gray-900">Quick Add</h3>
              <button @click="showQuickAdd = false" class="text-gray-400 hover:text-gray-600">
                <IconX class="h-5 w-5" />
              </button>
            </div>
            <div class="space-y-3">
              <button @click="addExpense" class="w-full flex items-center p-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors duration-200">
                <IconDollarSign class="h-5 w-5 text-orange-500 mr-3" />
                <div class="text-left">
                  <p class="font-medium text-gray-900">Add Expense</p>
                  <p class="text-sm text-gray-500">Track your monthly expenses</p>
                </div>
              </button>
              <button @click="addStock" class="w-full flex items-center p-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors duration-200">
                <IconTrendingUp class="h-5 w-5 text-green-500 mr-3" />
                <div class="text-left">
                  <p class="font-medium text-gray-900">Add Stock</p>
                  <p class="text-sm text-gray-500">Add a new stock to your portfolio</p>
                </div>
              </button>
              <button @click="createPlan" class="w-full flex items-center p-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors duration-200">
                <IconTarget class="h-5 w-5 text-blue-500 mr-3" />
                <div class="text-left">
                  <p class="font-medium text-gray-900">Create Plan</p>
                  <p class="text-sm text-gray-500">Set up a coverage plan</p>
                </div>
              </button>
            </div>
          </div>
        </div>

        <!-- Key Metrics -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <!-- Monthly Expenses -->
          <div class="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Monthly Expenses</p>
                <p class="text-3xl font-bold text-gray-900 mt-2">$2,847</p>
                <p class="text-sm text-gray-500 mt-1">+$142 this month</p>
              </div>
              <div class="h-12 w-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                <IconDollarSign class="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <!-- Monthly Dividends -->
          <div class="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Monthly Dividends</p>
                <p class="text-3xl font-bold text-green-600 mt-2">$1,234</p>
                <p class="text-sm text-green-500 mt-1">+$89 this month</p>
              </div>
              <div class="h-12 w-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <IconTrendingUp class="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <!-- Coverage Ratio -->
          <div class="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Coverage Ratio</p>
                <p class="text-3xl font-bold text-blue-600 mt-2">43%</p>
                <p class="text-sm text-blue-500 mt-1">+3% this month</p>
              </div>
              <div class="h-12 w-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                <IconTarget class="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <!-- Portfolio Value -->
          <div class="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Portfolio Value</p>
                <p class="text-3xl font-bold text-purple-600 mt-2">$45,678</p>
                <p class="text-sm text-purple-500 mt-1">+$2,345 this month</p>
              </div>
              <div class="h-12 w-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <IconBriefcase class="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        <!-- Progress to Financial Independence -->
        <div class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 mb-8">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-xl font-bold text-gray-900">Progress to Financial Independence</h2>
            <span class="text-sm text-gray-500">43% Complete</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-3 mb-4">
            <div class="bg-gradient-to-r from-blue-500 to-indigo-500 h-3 rounded-full" style="width: 43%"></div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div class="text-center">
              <p class="text-gray-600">Monthly Goal</p>
              <p class="font-semibold text-gray-900">$2,847</p>
            </div>
            <div class="text-center">
              <p class="text-gray-600">Current Income</p>
              <p class="font-semibold text-green-600">$1,234</p>
            </div>
            <div class="text-center">
              <p class="text-gray-600">Remaining</p>
              <p class="font-semibold text-orange-600">$1,613</p>
            </div>
          </div>
        </div>

        <!-- Charts and Data -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <!-- Dividend Income Chart -->
          <div class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
            <h3 class="text-lg font-bold text-gray-900 mb-4">Monthly Dividend Income</h3>
            <div class="h-64 flex items-end justify-between space-x-2">
              <div class="flex flex-col items-center">
                <div class="w-8 bg-gradient-to-t from-green-500 to-green-300 rounded-t" style="height: 40%"></div>
                <span class="text-xs text-gray-500 mt-2">Jan</span>
              </div>
              <div class="flex flex-col items-center">
                <div class="w-8 bg-gradient-to-t from-green-500 to-green-300 rounded-t" style="height: 55%"></div>
                <span class="text-xs text-gray-500 mt-2">Feb</span>
              </div>
              <div class="flex flex-col items-center">
                <div class="w-8 bg-gradient-to-t from-green-500 to-green-300 rounded-t" style="height: 70%"></div>
                <span class="text-xs text-gray-500 mt-2">Mar</span>
              </div>
              <div class="flex flex-col items-center">
                <div class="w-8 bg-gradient-to-t from-green-500 to-green-300 rounded-t" style="height: 65%"></div>
                <span class="text-xs text-gray-500 mt-2">Apr</span>
              </div>
              <div class="flex flex-col items-center">
                <div class="w-8 bg-gradient-to-t from-green-500 to-green-300 rounded-t" style="height: 80%"></div>
                <span class="text-xs text-gray-500 mt-2">May</span>
              </div>
              <div class="flex flex-col items-center">
                <div class="w-8 bg-gradient-to-t from-green-500 to-green-300 rounded-t" style="height: 90%"></div>
                <span class="text-xs text-gray-500 mt-2">Jun</span>
              </div>
              <div class="flex flex-col items-center">
                <div class="w-8 bg-gradient-to-t from-green-500 to-green-300 rounded-t" style="height: 100%"></div>
                <span class="text-xs text-gray-500 mt-2">Jul</span>
              </div>
            </div>
            <div class="mt-4 text-center">
              <p class="text-sm text-gray-600">Growing steadily! 📈</p>
            </div>
          </div>

          <!-- Top Holdings -->
          <div class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
            <h3 class="text-lg font-bold text-gray-900 mb-4">Top Holdings</h3>
            <div class="space-y-4">
              <div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div class="flex items-center">
                  <div class="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <span class="text-blue-600 font-bold">AAPL</span>
                  </div>
                  <div>
                    <p class="font-medium text-gray-900">Apple Inc.</p>
                    <p class="text-sm text-gray-500">50 shares</p>
                  </div>
                </div>
                <div class="text-right">
                  <p class="font-semibold text-gray-900">$8,750</p>
                  <p class="text-sm text-green-600">+12.5%</p>
                </div>
              </div>
              
              <div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div class="flex items-center">
                  <div class="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                    <span class="text-green-600 font-bold">MSFT</span>
                  </div>
                  <div>
                    <p class="font-medium text-gray-900">Microsoft Corp.</p>
                    <p class="text-sm text-gray-500">30 shares</p>
                  </div>
                </div>
                <div class="text-right">
                  <p class="font-semibold text-gray-900">$9,450</p>
                  <p class="text-sm text-green-600">+8.2%</p>
                </div>
              </div>
              
              <div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div class="flex items-center">
                  <div class="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                    <span class="text-purple-600 font-bold">JNJ</span>
                  </div>
                  <div>
                    <p class="font-medium text-gray-900">Johnson & Johnson</p>
                    <p class="text-sm text-gray-500">25 shares</p>
                  </div>
                </div>
                <div class="text-right">
                  <p class="font-semibold text-gray-900">$4,125</p>
                  <p class="text-sm text-green-600">+5.7%</p>
                </div>
              </div>
            </div>
            <div class="mt-4 text-center">
              <button class="text-blue-600 hover:text-blue-700 font-medium text-sm">
                View All Holdings →
              </button>
            </div>
          </div>
        </div>

        <!-- Recent Activity & Quick Actions -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Recent Activity -->
          <div class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
            <h3 class="text-lg font-bold text-gray-900 mb-4">Recent Activity</h3>
            <div class="space-y-4">
              <div class="flex items-center p-3 bg-green-50 rounded-xl">
                <div class="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                  <IconTrendingUp class="h-4 w-4 text-green-600" />
                </div>
                <div class="flex-1">
                  <p class="text-sm font-medium text-gray-900">Dividend received from AAPL</p>
                  <p class="text-xs text-gray-500">$87.50 • 2 hours ago</p>
                </div>
                <span class="text-green-600 font-semibold">+$87.50</span>
              </div>
              
              <div class="flex items-center p-3 bg-blue-50 rounded-xl">
                <div class="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                  <IconPlus class="h-4 w-4 text-blue-600" />
                </div>
                <div class="flex-1">
                  <p class="text-sm font-medium text-gray-900">Added new expense: Groceries</p>
                  <p class="text-xs text-gray-500">$450 • Yesterday</p>
                </div>
                <span class="text-orange-600 font-semibold">-$450</span>
              </div>
              
              <div class="flex items-center p-3 bg-purple-50 rounded-xl">
                <div class="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                  <IconTarget class="h-4 w-4 text-purple-600" />
                </div>
                <div class="flex-1">
                  <p class="text-sm font-medium text-gray-900">Created new coverage plan</p>
                  <p class="text-xs text-gray-500">"Retirement Fund" • 3 days ago</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Quick Actions -->
          <div class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
            <h3 class="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
            <div class="grid grid-cols-1 gap-4">
              <button @click="addExpense" class="flex items-center p-4 bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-xl hover:from-orange-100 hover:to-red-100 transition-all duration-200 group">
                <div class="h-12 w-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform duration-200">
                  <IconDollarSign class="h-6 w-6 text-white" />
                </div>
                <div class="text-left">
                  <p class="font-semibold text-gray-900">Add Expense</p>
                  <p class="text-sm text-gray-600">Track your monthly expenses</p>
                </div>
                <IconArrowRight class="h-5 w-5 text-gray-400 ml-auto" />
              </button>
              
              <button @click="addStock" class="flex items-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl hover:from-green-100 hover:to-emerald-100 transition-all duration-200 group">
                <div class="h-12 w-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform duration-200">
                  <IconTrendingUp class="h-6 w-6 text-white" />
                </div>
                <div class="text-left">
                  <p class="font-semibold text-gray-900">Add Stock</p>
                  <p class="text-sm text-gray-600">Add a new stock to your portfolio</p>
                </div>
                <IconArrowRight class="h-5 w-5 text-gray-400 ml-auto" />
              </button>
              
              <button @click="createPlan" class="flex items-center p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl hover:from-blue-100 hover:to-indigo-100 transition-all duration-200 group">
                <div class="h-12 w-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform duration-200">
                  <IconTarget class="h-6 w-6 text-white" />
                </div>
                <div class="text-left">
                  <p class="font-semibold text-gray-900">Create Plan</p>
                  <p class="text-sm text-gray-600">Set up a coverage plan</p>
                </div>
                <IconArrowRight class="h-5 w-5 text-gray-400 ml-auto" />
              </button>
            </div>
          </div>
        </div>

        <!-- Getting Started Guide (for new users) -->
        <div v-if="isNewUser" class="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200">
          <div class="flex items-start">
            <div class="h-12 w-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center mr-4 flex-shrink-0">
              <IconLightbulb class="h-6 w-6 text-white" />
            </div>
            <div class="flex-1">
              <h3 class="text-lg font-bold text-gray-900 mb-2">Welcome to InvestFlow! 🎉</h3>
              <p class="text-gray-700 mb-4">
                You're on your way to financial independence! Here's how to get started:
              </p>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="flex items-center p-3 bg-white rounded-xl">
                  <div class="h-8 w-8 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
                    <span class="text-orange-600 font-bold text-sm">1</span>
                  </div>
                  <p class="text-sm font-medium text-gray-900">Add your expenses</p>
                </div>
                <div class="flex items-center p-3 bg-white rounded-xl">
                  <div class="h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                    <span class="text-green-600 font-bold text-sm">2</span>
                  </div>
                  <p class="text-sm font-medium text-gray-900">Add your stocks</p>
                </div>
                <div class="flex items-center p-3 bg-white rounded-xl">
                  <div class="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <span class="text-blue-600 font-bold text-sm">3</span>
                  </div>
                  <p class="text-sm font-medium text-gray-900">Track your progress</p>
                </div>
              </div>
              <button @click="isNewUser = false" class="mt-4 text-blue-600 hover:text-blue-700 font-medium text-sm">
                Got it, dismiss this guide
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
});

const { user, signOut } = useAuth();
const router = useRouter();

// Reactive state
const showUserMenu = ref(false);
const showMobileMenu = ref(false);
const showQuickAdd = ref(false);
const isNewUser = ref(true); // Set to true for new users, false for existing users

// Functions
const handleSignOut = async () => {
  await signOut();
  router.push('/');
};

const addExpense = () => {
  showQuickAdd.value = false;
  router.push('/expenses');
};

const addStock = () => {
  showQuickAdd.value = false;
  router.push('/stocks');
};

const createPlan = () => {
  showQuickAdd.value = false;
  // TODO: Navigate to create plan page or show modal
  console.log('Create plan clicked');
};

// Close dropdowns when clicking outside
onMounted(() => {
  document.addEventListener('click', (e) => {
    if (!e.target?.closest('.relative')) {
      showUserMenu.value = false;
    }
  });
});
</script>
