<script setup lang="ts">
const props = defineProps<{
    providers: Provider[];
}>();

const model = defineModel<Provider[] | null>();

onMounted(() => {
    if (!model.value || model.value.length === 0) {
        model.value = props.providers;
    }
});

watch(
    () => props.providers,
    (newProviders) => {
        if (!model.value || model.value.length === 0) {
            model.value = newProviders;
        }
    },
);

const open = ref(false);

function providerSelected(id: number) {
    if (!model.value) return false;
    return model.value.some((provider) => provider.id === id);
}

function selectProvider(provider: Provider) {
    if (!model.value) model.value = [];
    if (providerSelected(provider.id)) {
        if (model.value.length === 1) {
            return;
        }
        model.value = model.value.filter((p) => p.id !== provider.id);
    } else {
        model.value.push(provider);
    }
}
</script>

<template>
    <UIDropDown v-model="open" position="left" style="height: 100%">
        <UIButton size="small" style="height: 100%">
            <template v-for="provider in model">
                <PlatformCircle 
                    :picture="provider.data?.picture"
                    :type="provider.type"
                    :size="20"
                />
            </template>
            <Icon 
                :name="open ? 'iconoir:nav-arrow-up' : 'iconoir:nav-arrow-down'"
            />
        </UIButton>
        <template #items>
            <div class="provider-selector">
                <template v-for="provider in providers" :key="provider.id">
                    <div 
                        class="provider"    
                        @click="selectProvider(provider)"
                        :class="{ selected: providerSelected(provider.id) }"
                    >
                        <PlatformCircle 
                            :picture="provider.data?.picture"
                            :type="provider.type"
                            :size="20"
                        />
                        <span>{{ provider.data?.name }}</span>
                        <Icon class="check" name="iconoir:check" :class="{ hidden: !providerSelected(provider.id) }" />
                    </div>
                </template>
                <div v-if="!providers || !providers.length" class="provider">
                    <span>No providers available</span>
                </div>
            </div>
        </template>
    </UIDropDown>
</template>

<style lang="scss" scoped>
.provider-selector {
    display: flex;
    flex-direction: column;

    .provider {
        display: flex;
        gap: 10px;
        align-items: center;
        padding: 10px;
        cursor: pointer;

        &:hover {
            background-color: var(--border) !important;
        }

        .platform-icon {
            width: 20px;
            height: 20px;
        }

        span {
            font-size: 14px;
        }

        &.selected {
            background-color: var(--primary);
        }

        &:not(:last-child) {
            border-bottom: 2px solid var(--border);
        }

        .check {
            margin-left: auto;

            &.hidden {
                opacity: 0;
            }
        }
    }
}
</style>