<template>
  <div class="space-y-4">
    <div class="flex items-center space-x-6">
      <div class="relative">
        <!-- Current Avatar -->
        <div class="h-24 w-24 rounded-full overflow-hidden bg-gradient-to-r from-primary-500 to-indigo-500 flex items-center justify-center">
          <img
            v-if="currentImage"
            :src="currentImage"
            :alt="altText"
            class="h-full w-full object-cover"
          />
          <Icon v-else :name="fallbackIcon" class="h-12 w-12 text-white" />
        </div>

        <!-- Upload Overlay -->
        <div
          v-if="isDragOver"
          class="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center transition-all duration-200"
        >
          <IconPhoto class="h-8 w-8 text-white" />
        </div>

        <!-- Upload Button -->
        <button
          @click="triggerFileInput"
          @dragover.prevent="isDragOver = true"
          @dragleave="isDragOver = false"
          @drop="handleDrop"
          class="absolute -bottom-2 -right-2 h-8 w-8 bg-primary-600 hover:bg-primary-700 text-white rounded-full flex items-center justify-center transition-all duration-200 shadow-lg hover:shadow-xl"
          :class="{ 'scale-110': isDragOver }"
        >
          <IconCamera class="h-4 w-4" />
        </button>

        <!-- Hidden File Input -->
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          class="hidden"
          @change="handleFileSelect"
        />
      </div>

      <div class="flex-1">
        <h3 class="text-lg font-semibold text-gray-900 mb-1">Profile Picture</h3>
        <p class="text-muted text-sm mb-3">
          Upload a new profile picture. Recommended size is 400x400px.
        </p>

        <div class="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            @click="triggerFileInput"
          >
            <IconUpload class="h-4 w-4 mr-2" />
            Upload New
          </Button>

          <Button
            v-if="currentImage"
            variant="ghost"
            size="sm"
            @click="removeImage"
          >
            <IconTrash2 class="h-4 w-4 mr-2" />
            Remove
          </Button>
        </div>

        <!-- File Info -->
        <div v-if="selectedFile" class="mt-3 p-3 bg-gray-50 rounded-lg">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-2">
              <IconPhoto class="h-4 w-4 text-gray-400" />
              <span class="text-sm font-medium text-gray-900">{{ selectedFile.name }}</span>
              <span class="text-xs text-muted">({{ formatFileSize(selectedFile.size) }})</span>
            </div>

            <div class="flex items-center space-x-2">
              <button
                v-if="uploading"
                class="text-sm text-muted"
                disabled
              >
                <IconLoader class="animate-spin h-3 w-3 mr-1 inline" />
                Uploading...
              </button>

              <button
                v-else
                @click="uploadImage"
                class="text-sm text-primary-600 hover:text-primary-700"
              >
                Upload
              </button>

              <button
                @click="cancelUpload"
                class="text-sm text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>
          </div>

          <!-- Upload Progress -->
          <div v-if="uploadProgress > 0 && uploadProgress < 100" class="mt-2">
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div
                class="bg-primary-600 h-2 rounded-full transition-all duration-300"
                :style="{ width: uploadProgress + '%' }"
              ></div>
            </div>
            <p class="text-xs text-muted mt-1">{{ uploadProgress }}% uploaded</p>
          </div>
        </div>

        <!-- Error Message -->
        <p v-if="error" class="mt-2 text-sm text-danger-600">
          {{ error }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

interface Props {
  modelValue?: string;
  altText?: string;
  fallbackIcon?: string;
  maxSize?: number; // in MB
  allowedTypes?: string[];
}

interface Emits {
  (e: 'update:modelValue', value: string): void;
  (e: 'upload', file: File): void;
  (e: 'remove'): void;
}

const props = withDefaults(defineProps<Props>(), {
  altText: 'Profile picture',
  fallbackIcon: 'heroicons:user',
  maxSize: 5, // 5MB default
  allowedTypes: () => ['image/jpeg', 'image/png', 'image/webp'],
});

const emit = defineEmits<Emits>();

// Reactive state
const currentImage = ref(props.modelValue);
const selectedFile = ref<File | null>(null);
const isDragOver = ref(false);
const uploading = ref(false);
const uploadProgress = ref(0);
const error = ref('');

// Computed
const previewUrl = computed(() => {
  return selectedFile.value ? URL.createObjectURL(selectedFile.value) : currentImage.value;
});

// Methods
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const validateFile = (file: File): boolean => {
  error.value = '';

  // Check file type
  if (!props.allowedTypes.includes(file.type)) {
    error.value = `Invalid file type. Allowed types: ${props.allowedTypes.join(', ')}`;
    return false;
  }

  // Check file size
  const maxSizeBytes = props.maxSize * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    error.value = `File size too large. Maximum size: ${props.maxSize}MB`;
    return false;
  }

  return true;
};

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];

  if (file && validateFile(file)) {
    selectedFile.value = file;
    isDragOver.value = false;
  }
};

const handleDrop = (event: DragEvent) => {
  event.preventDefault();
  isDragOver.value = false;

  const files = event.dataTransfer?.files;
  if (files && files[0]) {
    const file = files[0];
    if (validateFile(file)) {
      selectedFile.value = file;
    }
  }
};

const uploadImage = async () => {
  if (!selectedFile.value) return;

  uploading.value = true;
  uploadProgress.value = 0;

  try {
    // Simulate upload progress
    const progressInterval = setInterval(() => {
      uploadProgress.value += 10;
      if (uploadProgress.value >= 100) {
        clearInterval(progressInterval);
      }
    }, 100);

    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Simulate successful upload
    currentImage.value = previewUrl.value;
    if (currentImage.value) {
      emit('update:modelValue', currentImage.value);
    }
    emit('upload', selectedFile.value);

    // Reset form
    selectedFile.value = null;
    uploadProgress.value = 0;

  } catch (err: any) {
    error.value = err.message || 'Upload failed. Please try again.';
  } finally {
    uploading.value = false;
  }
};

const cancelUpload = () => {
  selectedFile.value = null;
  uploadProgress.value = 0;
  error.value = '';
};

const removeImage = () => {
  currentImage.value = '';
  emit('update:modelValue', '');
  emit('remove');
};

const triggerFileInput = () => {
  const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
  fileInput?.click();
};

// Watch for external changes
watch(() => props.modelValue, (newValue) => {
  currentImage.value = newValue;
});
</script>
