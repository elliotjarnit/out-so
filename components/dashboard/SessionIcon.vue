<script setup lang="ts">
import { UAParser } from 'my-ua-parser';

const props = defineProps<{
    userAgent: string
}>();

const parser = new UAParser(props.userAgent);
const device = parser.getDevice();
</script>

<template>
    <div class="session-icon">
        <Icon v-if="device.type === 'mobile'" name="ri:smartphone-line" />
        <Icon v-else="device.type === 'tablet'" name="ri:tablet-line" />
        <Icon v-else name="ri:computer-line" />
    </div>
</template>