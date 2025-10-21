/**
 * Click Outside Detection Composable
 * Detects clicks outside of a target element
 */

import type { Ref } from 'vue';

/**
 * Detect clicks outside of a target element
 * @param target - Ref to the target element
 * @param callback - Callback function to execute when clicking outside
 * @returns Object with cleanup function
 * @example
 * ```vue
 * <script setup>
 * const menuRef = ref(null)
 * const showMenu = ref(false)
 *
 * useClickOutside(menuRef, () => {
 *   showMenu.value = false
 * })
 * </script>
 *
 * <template>
 *   <div ref="menuRef">Menu content</div>
 * </template>
 * ```
 */
export const useClickOutside = (
  target: Ref<HTMLElement | null>,
  callback: (event: MouseEvent) => void
) => {
  const listener = (event: MouseEvent) => {
    // Do nothing if the target is not set
    if (!target.value) return;

    // Do nothing if clicking ref's element or its children
    if (target.value === event.target || target.value.contains(event.target as Node)) {
      return;
    }

    // Execute callback when clicking outside
    callback(event);
  };

  // Add event listener on mount
  onMounted(() => {
    // Use capture phase to ensure we catch the event before it bubbles
    document.addEventListener('mousedown', listener, true);
  });

  // Remove event listener on unmount
  onBeforeUnmount(() => {
    document.removeEventListener('mousedown', listener, true);
  });

  return {
    // Expose cleanup function in case manual cleanup is needed
    cleanup: () => {
      document.removeEventListener('mousedown', listener, true);
    },
  };
};
