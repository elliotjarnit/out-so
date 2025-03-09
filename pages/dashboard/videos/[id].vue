<script setup lang="ts">
const route = useRoute();
const videoId = parseInt(route.params.id as string);
const videos = useState<any>("videos", () => []);
const filteredVideos = useState<any>("filteredVideos", () => []);
const runtimeConfig = useRuntimeConfig();

const video = computed(() => {
  return videos.value?.find((video: any) => video.id === videoId);
});

const videoToEdit = useState<any>("videoToEdit", () => ({}));

onMounted(() => {
  videoToEdit.value = { ...video.value };
});

function getLink(platform: string, id: string) {
  switch (platform) {
    case "TIKTOK":
      return `https://tiktok.com/${id}`;
    case "INSTAGRAM":
      return `https://instagram.com/p/${id}`;
    case "YOUTUBE":
      return `https://youtube.com/watch?v=${id}`;
    default:
      return "Unknown platform";
  }
}

const videoUrl = computed(() => {
  if (runtimeConfig.public.env === "staging" || runtimeConfig.public.env === "dev") {
    return `https://staging.videos.out.so/${video.value.blobLocation}`;
  }
  return `https://videos.out.so/${video.value.blobLocation}`;
});

const previewTab = ref<"thumbnail" | "preview">("preview");
</script>

<template>
  <div class="split">
    <VideoGrid v-model="filteredVideos" class="video-grid" />
    <div class="video-preview">
      <div class="title section">
        <span class="section-title">Title</span>
        <input v-model="videoToEdit.title" type="text" />
      </div>
      <div class="description section">
        <span class="section-title">Description</span>
        <textarea v-model="videoToEdit.description" />
      </div>
      <div class="tags section">
        <span class="section-title">Tags</span>
        <div class="tag-editor-cont">
          <TagEditor v-model="videoToEdit.tags" class="tag-editor" />
        </div>
      </div>
      <div class="accounts section">
        <span class="section-title">Accounts Already Uploaded On</span>
        <div class="accounts-list">
          <div
            v-for="account in video?.uploadedTo"
            :key="account.id"
            class="account"
          >
            <PlatformCircle
              :picture="account.picture"
              :type="account.platform"
              size="40"
            />
            <a
              :href="getLink(account.platform, account.platformId)"
              target="_blank"
            >
              {{ getLink(account.platform, account.platformId) }}
            </a>
          </div>
        </div>
      </div>
      <div class="selector section">
        <button
          :class="{ selected: previewTab === 'preview' }"
          @click="previewTab = 'preview'"
        >
          Preview
        </button>
        <button
          :class="{ selected: previewTab === 'thumbnail' }"
          @click="previewTab = 'thumbnail'"
        >
          Thumbnail
        </button>
      </div>
      <div class="thumbnail section" v-if="previewTab === 'thumbnail'">
        <img :src="video?.thumbnail" alt="Thumbnail" />
      </div>
      <div class="thumbnail section" v-else>
        <video
          controls
          :src="videoUrl"
          style="width: 100%; height: 100%"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.split {
  display: grid;
  grid-template-columns: 260px 1fr;
  grid-template-rows: 100%;
  flex-grow: 1;
  gap: 1rem;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;

  .video-preview {
    display: grid;
    grid-template-areas:
      "title selector"
      "title thumbnail-preview"
      "description thumbnail-preview"
      "tags accounts";
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    grid-template-rows: minmax(0, 0.5fr) minmax(0, 0.5fr) minmax(0, 6fr) minmax(0, 2.3fr);
    gap: 17px;
    height: 100%;
    width: 100%;

    .section {
      border: 2px solid var(--border);
      border-radius: 8px;
      padding: 8px;
      position: relative;
      background-color: var(--primary);

      .section-title {
        font-size: 0.8rem;
        font-weight: 500;
        color: var(--text);
        position: absolute;
      }

      input {
        width: 100%;
        height: 100%;
        border: none;
        outline: none;
        font-size: 1.2rem;
        font-weight: 500;
        padding-top: 13px;
        color: var(--text);
        color-scheme: dark;
        background-color: transparent;
      }

      textarea {
        width: 100%;
        height: 100%;
        border: none;
        outline: none;
        font-size: 0.8rem;
        font-weight: 400;
        padding-top: 22px;
        background: none;
        resize: none;
        color: var(--text);
      }
    }
  }
}

@media screen and (max-width: 1200px) {
  .split {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr 1fr;
    overflow: visible;

    .video-grid {
      height: 512px;
    }

    .video-preview {
      grid-template-areas:
        "title"
        "description"
        "tags"
        "selector"
        "thumbnail-preview"
        "accounts";
      grid-template-columns: 1fr;
      grid-template-rows: minmax(0, 1fr) minmax(0, 3fr) minmax(0, 1fr) minmax(0, 0.5fr) minmax(0, 5fr) minmax(0, 1fr);
      width: 100%;
      height: 1300px;
      padding-bottom: 32px;

      .section {
        width: 100%;
      }
    }
  }
}

.title {
  grid-area: title;
}

.description {
  grid-area: description;
}

.tags {
  grid-area: tags;
}

.thumbnail {
  grid-area: thumbnail-preview;
  padding: 0 !important;
  border: none !important;
  background: none !important;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}

.selector {
  grid-area: selector;
  display: flex;
  gap: 8px;
  padding: 0 !important;
  overflow: hidden;

  button {
    width: 100%;
    border: none;
    outline: none;
    background-color: var(--primary);
    color: var(--text);
    font-size: 0.8rem;
    font-weight: 500;
    padding: 8px 16px;
    cursor: pointer;

    &.selected {
      background-color: var(--secondary);
    }
  }
}

.accounts {
  grid-area: accounts;
}

.accounts-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 26px 8px 8px 8px;

  .account {
    display: flex;
    align-items: center;
    gap: 10px;

    a {
      font-size: 0.7rem;
      font-weight: 400;
      color: #2b8eef;
    }
  }
}

.tag-editor-cont {
  padding-top: 20px;
  width: 100%;
  height: 100%;

  .tag-editor {
    width: 100%;
    height: 100%;
    overflow-y: auto;
  }
}
</style>
