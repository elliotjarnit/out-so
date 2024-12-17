<script setup lang="ts">
definePageMeta({
  layout: "dashboard",
});

const nuxtApp = useNuxtApp();

const { data: videos } = await useLazyFetch<any>("/api/users/me/videos", {
  getCachedData(key) {
    return nuxtApp.payload.data[key] || nuxtApp.static.data[key];
  },
});

const search = useState("search", () => "");

const filteredVideos = computed(() => {
  if (!search.value) return videos.value;
  return videos.value?.filter((video: any) =>
    video?.title?.toLowerCase()?.includes(search.value?.toLowerCase()),
  );
});

const uploadModal = ref(true);
</script>

<template>
  <div class="container">
    <div class="header">
      <div class="section vertical">
        <span>All Videos</span>
        <UIInput v-model="search" label="Search by title" class="search" />
      </div>
      <div class="section">
        <UIButton icon="iconoir:plus" @click="uploadModal = true">
          Upload
        </UIButton>
      </div>
    </div>
    <VideoGrid v-model="filteredVideos" />
    <UIModal v-model="uploadModal">
      <div class="modal-content">
        <div class="dashed">
          <div class="instructions">
            <img src="~/assets/upload.png" alt="upload" />
            <div class="text">
              <h1>Drag and Drop Videos</h1>
              <p>Out will automatically import them directly to your panel.</p>
            </div>
            <button class="pill">Select Files</button>
          </div>
          <div class="disclaimer">
            By uploading to Out, you agree to the Terms & Conditions and Privacy
            Policy
          </div>
        </div>
      </div>
    </UIModal>
  </div>
</template>

<style scoped lang="scss">
.container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.header {
  font-size: 2rem;
  font-weight: 600;
  margin-bottom: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .section {
    display: flex;
    gap: 6px;
    height: 100%;
    align-items: center;

    &.vertical {
      flex-direction: column;
      align-items: start;
    }

    .search {
      width: 250px;
      height: 40px;
    }

    button {
      height: 70%;
    }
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

    --b: 2px;
    --s: 17px;
    --c1: #c0c0c0;
    --c2: transparent;

    &:before {
      content: "";
      position: absolute;
      inset: 0;
      padding: var(--b);
      background: repeating-conic-gradient(var(--c1) 0 25%, var(--c2) 0 50%) 0 0 /
        var(--s) var(--s) round;
      mask:
        linear-gradient(#000000 0px, #000000 0px) content-box,
        linear-gradient(#000000 0px, #000000 0px);
      mask-composite: exclude;

      border-radius: 15px;
    }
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

  img {
    width: 130px;
    height: 130px;
    background-color: #efefef;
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
    background-color: #000000;
    color: #ffffff;
    cursor: pointer;
    z-index: 1111;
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
</style>
