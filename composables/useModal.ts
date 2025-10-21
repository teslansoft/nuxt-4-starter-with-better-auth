/**
 * Modal Management Composable
 * Provides consistent modal state management
 */

import type { Ref } from 'vue';

/**
 * Manage modal open/close state
 * @param initialState - Initial open state (default: false)
 * @returns Object with modal state and control functions
 * @example
 * ```vue
 * <script setup>
 * const { isOpen, open, close, toggle } = useModal()
 * </script>
 *
 * <template>
 *   <button @click="open">Open Modal</button>
 *   <Modal :show="isOpen" @close="close">
 *     Modal content
 *   </Modal>
 * </template>
 * ```
 */
export const useModal = (initialState: boolean = false) => {
  const isOpen = ref(initialState);

  /**
   * Open the modal
   */
  const open = () => {
    isOpen.value = true;
  };

  /**
   * Close the modal
   */
  const close = () => {
    isOpen.value = false;
  };

  /**
   * Toggle the modal state
   */
  const toggle = () => {
    isOpen.value = !isOpen.value;
  };

  // Prevent body scroll when modal is open
  watch(isOpen, (newValue) => {
    if (newValue) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  });

  // Cleanup on unmount
  onBeforeUnmount(() => {
    document.body.style.overflow = '';
  });

  return {
    isOpen: readonly(isOpen),
    open,
    close,
    toggle,
  };
};

/**
 * Manage multiple modals with unique IDs
 * @returns Object with modal registry and control functions
 * @example
 * ```vue
 * <script setup>
 * const modals = useModalRegistry()
 *
 * const openAddStock = () => modals.open('add-stock')
 * const closeAddStock = () => modals.close('add-stock')
 * </script>
 *
 * <template>
 *   <AddStockModal :show="modals.isOpen('add-stock')" @close="closeAddStock" />
 *   <EditStockModal :show="modals.isOpen('edit-stock')" @close="modals.close('edit-stock')" />
 * </template>
 * ```
 */
export const useModalRegistry = () => {
  const openModals = ref<Set<string>>(new Set());

  /**
   * Check if a modal is open
   * @param id - Modal ID
   */
  const isOpen = (id: string): boolean => {
    return openModals.value.has(id);
  };

  /**
   * Open a modal by ID
   * @param id - Modal ID
   */
  const open = (id: string) => {
    openModals.value.add(id);
  };

  /**
   * Close a modal by ID
   * @param id - Modal ID
   */
  const close = (id: string) => {
    openModals.value.delete(id);
  };

  /**
   * Toggle a modal by ID
   * @param id - Modal ID
   */
  const toggle = (id: string) => {
    if (isOpen(id)) {
      close(id);
    } else {
      open(id);
    }
  };

  /**
   * Close all modals
   */
  const closeAll = () => {
    openModals.value.clear();
  };

  // Manage body scroll based on any modal being open
  watch(
    () => openModals.value.size,
    (size) => {
      if (size > 0) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    }
  );

  // Cleanup on unmount
  onBeforeUnmount(() => {
    document.body.style.overflow = '';
  });

  return {
    isOpen,
    open,
    close,
    toggle,
    closeAll,
  };
};
