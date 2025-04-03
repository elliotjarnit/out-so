<script lang="ts" setup>
const props = defineProps<{
    accounts: Provider[];
    limit?: number;
}>();

const model = defineModel<string[]>({
    default: () => [],
});

const videos = ref<any[]>([]);

watch(
    () => props.accounts,
    async (newAccounts) => {
        for (const account of newAccounts) {
            const accountVideos = await fetchWithAuth(`/api/users/me/linked-accounts/${account.id}/videos`, {
                method: 'GET',
            })

            videos.value.push(...accountVideos);
        }
    },
    { immediate: true }
);

watch(
    () => videos,
    (newVideos) => {
        model.value = newVideos.value.filter((video) => video.selected).map((video) => video.id);
    },
    { immediate: true, deep: true }
);

const overLimit = computed(() => {
    if (!props.limit) return false;
    return model.value.length >= props.limit;
});
</script>

<template>
    <div class="videos">
        <div v-if="!videos.length" class="no-videos">
            <LoadingSpinner />
        </div>
        <UISelect
            v-for="video in videos"
            :key="video.id"
            class="video"
            v-model="video.selected"
            :disabled="overLimit && !video.selected"
        >
            <div class="video-content">
                <span class=title>{{ video.title }}</span>
                <PlatformCircle
                    :picture="video.providerPicture"
                    :type="video.type"
                    size="30"
                />
            </div>
        </UISelect>
    </div>
</template>

<style scoped lang="scss">
.videos {
    display: grid;
    width: 100%;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 8px;
    overflow-y: auto;

    .video {
        width: 140px !important;
        .video-content {
            display: flex;
            flex-direction: column;
            align-items: start;
            justify-content: space-between;
            height: 100%;
            padding: 8px;
            width: 100%;

            .title {
                width: 100%;
                font-size: 0.9rem;
                overflow: hidden;
                text-overflow: ellipsis;
                display: -webkit-box;
                -webkit-line-clamp: 3;
                -webkit-box-orient: vertical;
            }
        }
    }
}
</style>