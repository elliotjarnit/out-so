<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter, useRoute, navigateTo } from '#imports';
const model = defineModel<boolean>();
const props = defineProps<{
  videos: { id: string; thumbnail: string }[];
}>();

const loading = ref(false);
const error = ref<string | null>(null);

async function confirmDelete() {
  loading.value = true;
  error.value = null;
  try {
    await fetchWithAuth("/api/users/me/videos", {
      method: "DELETE",
      body: JSON.stringify({ ids: props.videos.map(v => v.id) }),
      headers: { 'Content-Type': 'application/json' },
    });
    model.value = false;
    
    // Refresh the videos list
    const videos = useState<any>("videos", () => []);
    const filteredVideos = useState<any>("filteredVideos", () => []);
    
    // Fetch fresh data
    const videosFetch = await $fetch<any>("/api/users/me/videos");
    videos.value = videosFetch;
    filteredVideos.value = videosFetch;
    
    // After closing modal, navigate if not already on /dashboard/videos
    const route = useRoute();
    if (route.path !== '/dashboard/videos') {
      setTimeout(() => navigateTo('/dashboard/videos'), 200);
    }
  } catch (e: any) {
    error.value = e?.message || 'Failed to delete videos.';
  } finally {
    loading.value = false;
  }
}

function cancel() {
  model.value = false;
}
</script>

<template>
  <UIModal v-model="model">
    <div class="delete-modal">
      <h2>Delete Confirmation</h2>
      <div class="thumbnails">
        <div v-for="video in props.videos" :key="video.id" class="thumb-wrapper">
          <img :src="video.thumbnail" alt="thumbnail" class="thumb" />
        </div>
      </div>
      <p class="warning">
        You are permanently deleting <b>{{ props.videos.length }}</b> video{{ props.videos.length > 1 ? 's' : '' }} from your Out account.
      </p>
      <p class="irreversible">This process is irreversible. Once deleted, you'll have to re-import your videos for them to show up again in your Out dashboard.</p>
      <div v-if="error" class="error">{{ error }}</div>
      <div class="actions">
        <UIButton class="cancel" @click="cancel" :disabled="loading">Cancel</UIButton>
        <UIButton class="confirm" @click="confirmDelete" :disabled="loading" color="dark">
          {{ loading ? 'Deleting...' : 'Confirm' }}
        </UIButton>
      </div>
    </div>
  </UIModal>
</template>

<style scoped lang="scss">
.delete-modal {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-around;
  padding: 32px;
  width: 100%;
  height: 100%;
  text-align: center;

  h2 {
    font-size: 2rem;
    font-weight: 600;
  }
  .thumbnails {
    display: flex;
    gap: 16px;
    justify-content: center;
    .thumb-wrapper {
      border-radius: 12px;
      border: 2px solid var(--border);
      padding: 4px;
      background: var(--background);
      .thumb {
        width: 120px;
        height: 180px;
        object-fit: cover;
        border-radius: 8px;
      }
    }
  }
  .warning {
    font-size: 1.3rem;
    font-weight: 500;
    max-width: 350px;
  }
  .irreversible {
    font-size: 0.7rem;
    color: var(--text);
    font-weight: 300;
    max-width: 420px;
  }
  .error {
    color: #d00;
    margin-bottom: 16px;
    font-size: 0.95rem;
  }
  .actions {
    display: flex;
    gap: 16px;
    width: calc(100% - 64px);
    button {
        width: 100%;
    }
  }
}
</style> 