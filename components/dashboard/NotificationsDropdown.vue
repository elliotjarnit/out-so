<script setup lang="ts">
import { DateTime } from 'luxon';

const { data: notifications, refresh } = await useLazyFetch('/api/users/me/notifications');

const filter = ref<'all' | 'unread'>('all');

const notificationsFiltered = computed(() => {
    if (!notifications.value) return [];
    if (filter.value === 'all') return notifications.value;
    return notifications.value.filter((notification: any) => !notification.read);
});

const open = ref(false);
const emit = defineEmits(['open', 'close']);

async function markAllRead() {
    await $fetch('/api/users/me/notifications/read', { method: 'POST' });
}

watchEffect(() => {
    if (open.value) {
        markAllRead();
        emit('open');
    } else {
        refresh();
        emit('close');
    }
});
</script>

<template>
    <UIDropDown v-model="open" no-close-on-click no-border>
        <slot />
        <template #items>
            <div class="notification-center">
                <div class="top-bar">
                    <span class="title">Notifications</span>
                    <div class="filters">
                        <button 
                            class="filter"
                            :class="{ active: filter === 'all' }"
                            @click="filter = 'all'"
                        >
                        All
                        </button>
                        <button 
                            class="filter"
                            :class="{ active: filter === 'unread' }"
                            @click="filter = 'unread'"
                        >
                          Unread
                        </button>
                    </div>
                </div>
                <div class="notifications">
                    <div 
                        v-for="notification in notificationsFiltered" :key="notification.id" class="notification" 
                        v-if="notificationsFiltered.length > 0"
                        :class="{ 'unread': !notification.read }"
                        @click="navigateTo('/' + (notification.data as any)?.navigateTo) && (notification.read = true) && (open = false)"
                    >
                        <div 
                            v-if="notification.type === 'TASK_COMPLETE' || notification.type === 'TASK_FAILED'"
                            class="notification-content"
                        >
                            <PlatformCircle 
                                v-if="(notification.data as any)?.type === 'IMPORT'" 
                                :picture="(notification.data as any)?.provider?.data?.picture" 
                                :type="(notification.data as any)?.provider?.type" 
                                :size="35"
                            />
                            <SelectedAccountsDisplay 
                                v-else-if="(notification.data as any)?.type === 'UPLOAD'" 
                                :accounts="(notification.data as any)?.from"
                                platform-type
                                no-label
                                size="small"
                            />
                            <IconArrowGreen v-if="notification.type === 'TASK_COMPLETE'" />
                            <IconArrowRed v-if="notification.type === 'TASK_FAILED'" />
                            <template v-if="(notification.data as any)?.type === 'IMPORT'">
                                <img src="~/assets/logo/small-dark.png" class="icon light-logo" alt="Out Logo" />
                                <img src="~/assets/logo/small-light.png" class="icon dark-logo" alt="Out Logo" />
                            </template>
                            <SelectedAccountsDisplay 
                                v-else-if="(notification.data as any)?.type === 'UPLOAD'" 
                                :accounts="(notification.data as any)?.to"
                                platform-type
                                no-label
                                size="small"
                            />
                        </div>
                        <div class="notification-name">
                            <span v-if="notification.type === 'TASK_COMPLETE' && (notification.data as any)?.type === 'IMPORT'">
                                Completed Import
                            </span>
                            <span v-else-if="notification.type === 'TASK_COMPLETE' && (notification.data as any)?.type === 'UPLOAD'">
                                Completed Upload
                            </span>
                            <span v-else-if="notification.type === 'TASK_FAILED'">
                                Task Failed
                            </span>
                        </div>
                        <div class="notification-date">
                            {{ DateTime.fromJSDate(new Date(notification.createdAt)).toFormat('LLL dd') }}
                        </div>
                    </div>
                    <div v-else>
                        <div class="notification">
                            <div class="notification-content">
                                <div class="notification-name">All caught up!</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </template>
    </UIDropDown>
</template>

<style scoped lang="scss">
.notification-center {
    display: flex;
    flex-direction: column;
    width: 400px;
    user-select: none;

    .top-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 18px;
        border-bottom: 2px solid var(--border);

        .title {
            font-size: 0.9rem;
            font-weight: 500;
            color: var(--text);
        }

        .filters {
            display: flex;
            gap: 12px;

            .filter {
                font-size: 0.9rem;
                font-weight: 500;
                color: var(--ltext);
                cursor: pointer;
                background: none;
                transition: color 0.1s;
                padding: 0;
                &.active {
                    color: var(--text);
                }
            }
        }
    }

    .notifications {
        display: flex;
        flex-direction: column;
    }
}

.notification {
    display: flex;
    gap: 16px;
    background-color: var(--background);
    transition: background-color 0.1s;
    cursor: pointer;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 18px;

    &:hover {
        background-color: var(--secondary);
    }

    &.unread {
        background-color: var(--primary);

        .notification-name {
            font-weight: 800;
        }

        .notification-date {
            color: var(--text);
            font-weight: 800;
        }
    }

    .notification-content {
        display: flex;
        gap: 8px;
        align-items: center;
        width: 100%;

        svg {
            width: 30px;
        }
    }

    .notification-name {
        font-size: 0.9rem;
        font-weight: 500;
        color: var(--text);
        justify-self: flex-start;
        width: 100%;
    }

    .notification-date {
        font-size: 0.9rem;
        color: var(--ltext);
        width: 50%;
        text-align: right;
    }

    .icon {
        width: 35px;
        height: 35px;
    }
}
</style>