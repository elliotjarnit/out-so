<script setup lang="ts">
const defaultDescription = `This is your Out video description. Currently it's empty. Edit it so the world can hear your thoughts!`;
const defaultTags = ["out.so"];

const model = defineModel<boolean>();
const videos = ref<any[]>([]);
const finished = ref(false);

const selectedVideoIndex = ref<number>(0);

const editingTitle = ref(false);

function editTitle() {
  editingTitle.value = true;
  setTimeout(() => {
    const editing = document.getElementById("video-title-input") as any;
    editing.focus();
  }, 100);
}

const stage = computed(() => {
  if (videos.value.length === 0) return 0;
  if (notLoadedCount.value > 0) return 1;
  if (!finished.value) return 2;
  return 3;
});
const draggingOver = ref(false);

async function uploadImage(blob: Blob, videoId: string) {
  const formData = new FormData();
  formData.append("type", "thumbnail");
  formData.append("file", blob, "image.png");
  formData.append("connectedResourceId", videoId);

  const res = await $fetch<any>("/api/images", {
    method: "POST",
    body: formData,
  });

  console.log(res);

  return res.link;
}

async function uploadVideo(id: number) {
  const videoIndex = videos.value.findIndex((vid) => vid.id === id);
  const video = videos.value[videoIndex];

  const formData = new FormData();
  formData.append("title", video.name);
  formData.append("description", video.description);
  formData.append("tags", JSON.stringify(video.tags));
  formData.append("file", video.file);

  try {
    const videoDb = await $fetch<any>("/api/users/me/videos", {
      method: "POST",
      body: formData,
    });
    videos.value[videoIndex].dbId = videoDb.id;
    
    // Now upload the thumbnail
    if (video.thumbnailBlob) {
      const thumbnail = await uploadImage(video.thumbnailBlob, videoDb.id);
      videos.value[videoIndex].thumbnail = thumbnail;
      
      // Update the video with the thumbnail URL
      await $fetch("/api/users/me/videos/" + videoDb.id, {
        method: "PATCH",
        body: {
          thumbnail
        },
      });
    }
    
    videos.value[videoIndex].loaded = true;
  } catch (e) {
    showPopup("Failed to upload video");
    videos.value.splice(videoIndex, 1);
  }
}

async function updateVideo(id: number) {
  const video = videos.value.find((vid) => vid.id === id);

  await $fetch("/api/users/me/videos/" + video.dbId, {
    method: "PATCH",
    body: {
      title: video.name,
      description: video.description,
      thumbnail: video.thumbnail,
      tags: video.tags,
    },
  });
}

async function finish() {
  finished.value = true;
  selectedVideoIndex.value = -1;
  for (const video of videos.value) {
    await updateVideo(video.id);
  }

  // Refresh the videos list
  const videosState = useState<any>("videos", () => []);
  const filteredVideos = useState<any>("filteredVideos", () => []);
  
  // Fetch fresh data
  const videosFetch = await $fetch<any>("/api/users/me/videos");
  videosState.value = videosFetch;
  filteredVideos.value = videosFetch;

  // Close the modal after a short delay
  setTimeout(() => {
    model.value = false;
  }, 1000);
}

async function handleFile(file: File): Promise<number> {
  if (overLimit.value) {
    return 0;
  }
  if (!file.type.includes("video")) return -1;
  let name = file.name;
  name = name.split(".")[0];
  name = name.replace("_", " ").replace("-", " ");
  name = name.charAt(0).toUpperCase() + name.slice(1);
  
  // Generate thumbnail but don't upload it yet
  let thumbnail;
  let thumbnailBlob: Blob | undefined;
  try {
    thumbnailBlob = await getVideoThumbnail(file, 1);
    // Convert blob to base64 for preview
    const reader = new FileReader();
    thumbnail = await new Promise((resolve) => {
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(thumbnailBlob!);
    });
  } catch (e) {
    console.error(e);
  }

  const id = videos.value.length;
  videos.value.push({
    id,
    name,
    description: defaultDescription,
    tags: defaultTags,
    thumbnail: thumbnail,
    loaded: false,
    file: file,
    thumbnailBlob, // Store the blob for later upload
  });
  return id || 0;
}

async function onDrop(e: DragEvent) {
  if (overLimit.value) {
    return;
  }
  draggingOver.value = false;
  const files = e.dataTransfer?.files;
  if (!files) return;
  const ids: number[] = [];
  for (let i = 0; i < files.length; i++) {
    ids.push(await handleFile(files[i]));
  }

  for (const id of ids) {
    await uploadVideo(id);
  }
}

function promptVideoSelection() {
  if (overLimit.value) {
    return;
  }
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "video/*";
  input.multiple = true;
  input.onchange = async (e) => {
    const target = e.target as HTMLInputElement;
    const files = target.files;
    if (!target || !files) return;
    const ids: number[] = [];
    for (let i = 0; i < files.length; i++) {
      ids.push(await handleFile(files[i]));
    }

    for (const id of ids) {
      await uploadVideo(id);
    }
  };
  input.click();
}

const notLoadedCount = computed(() => {
  return videos.value.filter((video) => !video.loaded).length;
});

const selectedVideo = computed(() => {
  return videos.value.find((video) => video.id === selectedVideoIndex.value);
});

const nuxtApp = useNuxtApp();

const { data: limits } = await useLazyFetch<any>(
  "/api/users/me/limits",
  {
    getCachedData(key) {
      return nuxtApp.payload.data[key] || nuxtApp.static.data[key];
    },
  },
);

const maxVideos = computed(() => {
  if (limits.value?.maxVideoCount) {
    return limits.value.maxVideoCount;
  }
  return 50;
});

const videoCount = computed(() => {
  if (maxVideos.value && limits.value?.videosLeft !== undefined) {
    console.log(limits.value.videosLeft)
    return maxVideos.value - limits.value.videosLeft;
  }
  return 0;
});

const fillPercentage = computed(() => {
  if (maxVideos.value && videoCount.value) {
    return `${(videoCount.value / maxVideos.value) * 100}%`;
  }
  return "0%";
});

const overLimit = computed(() => {
  if (!maxVideos.value) return false;
  return videoCount.value >= maxVideos.value;
});
</script>

<template>
  <UIModal v-model="model" :no-background-close="stage !== 3 && stage !== 0">
    <div v-if="stage === 0" class="modal-content">
      <div
        class="dashed"
        @drop.prevent="onDrop"
        @dragover.prevent="draggingOver = true"
        @dragleave.prevent="draggingOver = false"
      >
        <div class="instructions">
          <img src="~/assets/upload.png" alt="upload" />
          <div class="text">
            <h1>Drag and Drop Videos</h1>
            <p>Out will automatically import them directly to your panel.</p>
          </div>
          <button class="pill" @click="promptVideoSelection" :disabled="overLimit">
            Select Files
          </button>
          <div class="video-count">
            <div class="fill" :style="{ width: fillPercentage }"></div>
            <div class="video-count-content">
              <span class="video-count-text">
                {{ videoCount }}/{{ maxVideos }} Videos
              </span>
            </div>
          </div>
        </div>
        <div class="disclaimer">
          By uploading to Out, you agree to the Terms & Conditions and Privacy
          Policy
        </div>
      </div>
    </div>
    <div v-else class="modal-content">
      <div
        class="dashed"
        :class="{ hidden: !draggingOver }"
        @drop.prevent="onDrop"
        @dragover.prevent="draggingOver = true"
        @dragleave.prevent="draggingOver = false"
      >
        <div class="actions">
          <div class="stage-display">
            <span v-if="stage === 1" class="stage cur">1</span>
            <span v-else class="stage"></span>
            <span v-if="stage === 2" class="stage cur">2</span>
            <span v-else class="stage"></span>
            <span v-if="stage === 3" class="stage cur">3</span>
            <span v-else class="stage"></span>
          </div>
          <UIButton
            v-if="stage !== 3"
            icon="iconoir:plus"
            @click="promptVideoSelection"
          />
          <div v-if="stage !== 3" class="right">
            <UIButton pill color="dark" @click="finish"> Finish </UIButton>
          </div>
        </div>
        <div class="videos">
          <template v-for="video in videos" :key="video.id">
            <div v-if="stage === 3" class="blurred"></div>
            <div
              v-if="video.loaded"
              class="video"
              :class="{ selected: selectedVideoIndex === video.id }"
              @click="
                () => {
                  if (stage === 2) selectedVideoIndex = video.id;
                }
              "
            >
              <img :src="video.thumbnail" alt="thumbnail" class="thumbnail" />
              <div class="details">
                <span class="name">{{ video.name }}</span>
                <span class="description">{{ video.description }}</span>
              </div>
            </div>
            <div v-else class="video">
              <UISkeleton class="thumbnail" />
              <div class="details">
                <UISkeleton type="text" :lines="4" />
              </div>
            </div>
          </template>
        </div>
        <div v-if="stage === 1" class="disclaimer">
          We are currently still uploading
          <strong>{{ notLoadedCount }}</strong>
          {{ decidePlural(notLoadedCount, "video", "videos") }}.
        </div>
        <div v-else-if="stage === 2" class="disclaimer">
          <strong>{{ videos.length }}</strong>
          {{ decidePlural(notLoadedCount, "video", "videos") }}
          {{ decidePlural(notLoadedCount, "has", "have") }} been successfully
          uploaded to Out. You can now make changes.
        </div>
        <div v-else-if="stage === 3" class="disclaimer">
          <strong>{{ videos.length }}</strong>
          {{ decidePlural(notLoadedCount, "video", "videos") }}
          {{ decidePlural(notLoadedCount, "has", "have") }} now been finalized.
          To make changes, edit
          {{ decidePlural(notLoadedCount, "it", "them") }} in your Out
          dashboard.
        </div>
      </div>
    </div>
    <template v-if="stage === 2 && selectedVideo" #right>
      <div class="video-details">
        <span v-if="!editingTitle" class="video-title" @click="editTitle">
          {{ selectedVideo.name }}
          <Icon name="iconoir:edit-pencil" />
        </span>
        <span v-else class="video-title-editing">
          <input
            id="video-title-input"
            v-model="selectedVideo.name"
            @focusout="editingTitle = false"
            @keydown.enter="editingTitle = false"
          />
        </span>
        <div class="video-thumbnail">
          <img :src="selectedVideo.thumbnail" alt="thumbnail" />
        </div>
        <Card class="video-description">
          <textarea v-model="selectedVideo.description" placeholder="Video Description" />
        </Card>
        <Card class="video-tags">
          <TagEditor v-model="selectedVideo.tags" />
        </Card>
        <div class="video-actions">
          <UIButton
            color="dark"
            :disabled="selectedVideoIndex === videos.length - 1"
          >
            Next Video
          </UIButton>
        </div>
      </div>
    </template>
  </UIModal>
</template>

<style scoped lang="scss">
.video-count {
  padding: 4px 8px;
  border: 2px solid var(--opposite);
  background-color: var(--opposite2);
  border-radius: 6px;
  position: relative;

  .video-count-content {
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 2;
    position: relative;
    .video-count-text {
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--text2);
    }
  }

  .fill {
    height: 100%;
    background-color: var(--opposite);
    transition: width 0.3s ease;
    position: absolute;
    top: 0;
    left: 0;
    border-radius: 6px;
    z-index: 1;
  }
}

.modal-content {
  padding: 20px;
  width: 100%;
  height: 100%;
  .dashed {
    width: 100%;
    height: 100%;
    border-radius: 16px;
    position: relative;
    padding: 16px;
    overflow: hidden;

    --b: 2px;
    --s: 17px;
    --c1: var(--secondary-border);
    --c2: transparent;

    &:not(.hidden) {
      &:before {
        content: "";
        position: absolute;
        inset: 0;
        padding: var(--b);
        background: repeating-conic-gradient(var(--c1) 0 25%, var(--c2) 0 50%) 0
          0 / var(--s) var(--s) round;
        mask:
          linear-gradient(var(--opposite) 0px, var(--opposite) 0px) content-box,
          linear-gradient(var(--opposite) 0px, var(--opposite) 0px);
        mask-composite: exclude;

        border-radius: 15px;
      }
    }
  }
}

@media screen and (max-width: 440px) {
  .modal-content {
    padding: 12px;
  }
}

.instructions {
  display: flex;
  flex-direction: column;
  gap: 32px;
  align-items: center;
  justify-content: center;
  height: 100%;
  width: 100%;
  text-align: center;
  z-index: 1111;
  user-select: none;

  img {
    width: 130px;
    height: 130px;
    background-color: var(--primary);
    padding: 25px;
    border-radius: 50%;
    z-index: 1111;
  }

  .text {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    z-index: 1111;

    h1 {
      font-size: 1.8rem;
      font-weight: 600;
      z-index: 1111;
    }

    p {
      font-size: 0.65rem;
      font-weight: 300;
      color: #bababa;
      z-index: 1111;
    }
  }

  .pill {
    padding: 0.5rem 1rem;
    border-radius: 20px;
    background-color: var(--opposite);
    color: var(--background);
    cursor: pointer;
    z-index: 1111;

    &:disabled {
      background-color: var(--secondary);
      cursor: not-allowed;
    }
  }
}

.disclaimer {
  position: absolute;
  bottom: 22px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.5rem;
  width: 100%;
  text-align: center;
  font-weight: 300;
  z-index: 100;
}

.actions {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  position: relative;
  height: 34px;
  margin-top: 30px;
  margin-bottom: 55px;
  user-select: none;

  .right {
    button {
      padding-left: 32px;
      padding-right: 32px;
    }
  }

  button {
    height: 100%;
  }
}

.stage-display {
  display: flex;
  gap: 4px;
  padding: 8px;
  background-color: var(--opposite);
  border-radius: 100vh;
  justify-content: center;
  align-items: center;
  height: 100%;
  .stage {
    &.cur {
      width: 18px;
      height: 18px;
      background-color: var(--background);
      border-radius: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 0.6rem;
      font-weight: 600;
      border: none;
    }

    width: 11px;
    height: 11px;
    border-radius: 100%;
    border: 2px solid var(--opposite2);
  }
}

.videos {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
  position: relative;
  overflow-y: scroll;
  height: calc(100% - 150px);

  .blurred {
    backdrop-filter: blur(2px);
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 100;
  }
}

@media screen and (max-width: 560px) {
  .videos {
    grid-template-columns: 1fr 1fr;
  }
}

@media screen and (max-width: 440px) {
  .videos {
    grid-template-columns: 1fr;
  }
}

.video {
  display: flex;
  gap: 8px;
  border-radius: 8px;
  position: relative;
  height: 200px;
  width: 100%;
  border: 1px solid transparent;
  cursor: pointer;
  padding: 4px;
  user-select: none;

  &.selected {
    border: 1px solid var(--opposite);
  }

  .thumbnail {
    width: 50%;
    height: 100%;
    border-radius: 8px;
    object-fit: cover;
  }

  .details {
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 50%;

    .name {
      font-size: 0.75rem;
      font-weight: 500;
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    .description {
      font-size: 0.5rem;
      font-weight: 400;
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 5;
      line-clamp: 5;
      -webkit-box-orient: vertical;
    }
  }
}

.video-details {
  height: 100%;
  width: 100%;
  display: grid;
  grid-template-rows: 0.5fr 4fr 4fr 2fr 1fr;
  grid-template-columns: 1fr;
  gap: 12px;
  padding: 16px;

  .video-title {
    user-select: none;
    cursor: pointer;
    font-weight: 500;

    .icon {
      opacity: 0;
    }

    &:hover {
      .icon {
        opacity: 1;
      }
    }
  }

  .video-thumbnail {
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      height: 100%;
      width: 40%;
      object-fit: cover;
      border-radius: 8px;
    }
  }

  .video-description {
    padding: 8px;
    height: 100%;
    textarea {
      width: 100%;
      height: 100%;
      background: none;
      resize: none;
      font-size: 8px;
      color: var(--text);

      &:focus {
        outline: none;
      }
    }
  }

  .video-tags {
    padding: 8px;
    height: 100%;
    overflow-y: scroll;
  }

  .video-actions {
    display: flex;
    justify-content: end;
  }
}
</style>
