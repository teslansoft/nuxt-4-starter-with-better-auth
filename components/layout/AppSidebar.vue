<template>
  <div class="fixed inset-y-0 left-0 z-30 flex">
    <!-- Main sidebar -->
    <div
      class="bg-white/80 backdrop-blur-sm shadow-lg border-r border-white/20 transform transition-all duration-300 ease-in-out flex flex-col"
      :class="[
        isMobile
          ? 'w-64 ' + (isOpen ? 'translate-x-0' : '-translate-x-full')
          : isOpen ? 'w-64' : 'w-16'
      ]"
    >
      <!-- Sidebar header - compact when collapsed -->
      <div class="flex items-center p-3 border-b border-gray-200" :class="isOpen ? 'justify-between' : 'justify-center'">
        <div class="flex items-center gap-2 overflow-hidden" :class="!isOpen && !isMobile ? 'cursor-pointer hover:opacity-70 transition-opacity' : ''" @click="!isOpen && !isMobile ? $emit('toggle') : null">
          <div class="bg-gradient-to-r from-primary-600 to-indigo-600 rounded-full flex items-center justify-center flex-shrink-0" :class="isOpen ? 'size-10' : 'size-8'">
            <!-- <IconTrendingUp class="h-5 w-5 text-white" /> -->
             <img src="/public/logo.jpg" alt="Logo" class="size-7 rounded-full" :class="isOpen ? 'size-8' : 'size-7'"/>
          </div>
          <Transition
            enter-active-class="transition-all duration-200"
            enter-from-class="opacity-0 -translate-x-2"
            enter-to-class="opacity-100 translate-x-0"
            leave-active-class="transition-all duration-200"
            leave-from-class="opacity-100 translate-x-0"
            leave-to-class="opacity-0 -translate-x-2"
          >
            <span
              v-if="isOpen"
              class="text-xl font-bold heading-gradient whitespace-nowrap"
            >
              {{ appConfig.app.name }}
            </span>
          </Transition>
        </div>

        
      </div>

      <!-- Navigation -->
      <nav class="mt-5 flex-1 px-2 space-y-1 overflow-y-auto">
        <NuxtLink
          v-for="item in navigationItems"
          :key="item.id"
          :to="item.path"
          class="group relative flex items-center px-2 py-2 text-sm font-medium rounded-xl transition-all duration-200"
          :class="[
            getNavItemClasses(item),
            !isOpen ? 'justify-center' : ''
          ]"
          :title="!isOpen ? item.label : undefined"
        >
          <component
            :is="item.icon"
            class="h-5 w-5 flex-shrink-0"
            :class="getNavIconClasses(item)"
          />
          <Transition
            enter-active-class="transition-opacity duration-200"
            leave-active-class="transition-opacity duration-200"
          >
            <span v-if="isOpen" class="ml-3 whitespace-nowrap">
              {{ item.label }}
            </span>
          </Transition>
        </NuxtLink>
      </nav>

      <!-- Quick Actions Section -->
      <div v-if="isOpen" class="p-4 border-t border-gray-200">
        <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Quick Actions
        </h3>
        <div class="space-y-1">
          <button class="w-full flex items-center px-2 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-all duration-200">
            <IconPlus class="h-4 w-4 flex-shrink-0" />
            <span class="ml-3">Add Expense</span>
          </button>
        </div>
      </div>

      <!-- User Info Section - pushed to bottom -->
      <div class="mt-auto p-4 border-t border-gray-200">
        <div class="flex items-center" :class="isOpen ? 'gap-3' : 'justify-center'">
          <div class="h-10 w-10 bg-gradient-to-r from-primary-500 to-indigo-500 rounded-full flex items-center justify-center flex-shrink-0">
            <IconUser class="h-5 w-5 text-white" />
          </div>
          <Transition
            enter-active-class="transition-opacity duration-200"
            leave-active-class="transition-opacity duration-200"
          >
            <div v-if="isOpen" class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 truncate">
                {{ (user as any)?.name || 'User' }}
              </p>
              <p class="text-xs text-gray-500 truncate">
                {{ (user as any)?.email }}
              </p>
            </div>
          </Transition>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { getNavigationItems, getQuickActions, getAppConfig } from '~/config/app';

interface Props {
  isOpen: boolean;
  currentRoute: string;
  user?: any;
  isMobile?: boolean;
}

const props = defineProps<Props>();
const { user } = useAuth();
const appConfig = getAppConfig();
const navigationItems = getNavigationItems();
const quickActions = getQuickActions();

interface Emits {
  (e: 'toggle'): void;
}

defineEmits<Emits>();

// Helper methods for navigation styling
const getNavItemClasses = (item: any) => {
  const isActive = item.path === props.currentRoute || (item.path !== '/' && props.currentRoute.startsWith(item.path));
  return isActive
    ? 'bg-primary-50 text-primary-700'
    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900';
};

const getNavIconClasses = (item: any) => {
  const isActive = item.path === props.currentRoute || (item.path !== '/' && props.currentRoute.startsWith(item.path));
  return isActive ? 'text-primary-600' : 'text-gray-400';
};
</script>
