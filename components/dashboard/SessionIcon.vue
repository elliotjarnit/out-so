<script setup lang="ts">
import { UAParser } from 'my-ua-parser';

const props = defineProps<{
    userAgent: string
}>();

const parser = new UAParser();

watch(() => props.userAgent, (newVal) => {
    parser.setUA(newVal);
});

const device = computed(() => parser.getDevice());
const os = computed(() => parser.getOS());
</script>

<template>
    <div class="session-icon">
        <Icon v-if="device.type === 'mobile'" name="ri:smartphone-line" />
        <Icon v-else="device.type === 'tablet'" name="ri:tablet-line" />
        <Icon v-else name="ri:computer-line" />
        <!-- <div class="os-icon">
            <Icon v-if="os.name === 'iOS' || os.name === 'Mac OS'" name="ri:apple-line" />
            <Icon v-else-if="os.name === 'Android'" name="ri:android-line" />
            <Icon v-else-if="os.name === 'Windows'" name="ri:windows-line" />
            <Icon v-else name="ri:linux-line" />
        </div> -->
    </div>
</template>

<style lang="scss" scoped>
.session-icon {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    .icon {
        width: 100%;
        height: 100%;
        color: var(--text);
    }

    .os-icon {
        position: absolute;
        bottom: 50%;
        right: 50%;
        transform: translate(50%, 50%);
        width: 50%;
        height: 50%;
    }
}
</style>