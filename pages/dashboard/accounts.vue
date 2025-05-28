<script setup lang="ts">
const nuxtApp = useNuxtApp();
const showImportModal = ref(false);

const { data: limits, status } = await useLazyFetch(
  "/api/users/me/limits",
  {
    getCachedData(key) {
      return nuxtApp.payload.data[key] || nuxtApp.static.data[key];r
    },
  },
);

const { data: accounts, status: accountsStatus } = await useLazyFetch("/api/users/me/linked-accounts?include=imported_videos,uploaded_videos,follow_count");

async function unlinkAccount(id: string) {
    try {
        await $fetch(`/api/users/me/linked-accounts/${id}`, {
            method: "DELETE"
        });
    } catch (error) {
        console.error("Error unlinking account:", error);
        showPopup('Error unlinking account');
        return;
    }
    
    accounts.value = accounts.value.filter((account: any) => account.id !== id);
}
</script>

<template>
    <div class="accounts-page">
        <div class="header">
            <span>Accounts</span>
            <UIButton style="padding: 5px" @click="showImportModal = true">
                <Icon name="iconoir:plus" size="45px" style="color: var(--mid)" />
            </UIButton>
        </div>
        <div v-if="limits && status != 'pending'" class="stats">
            <div class="stat">
                <div class="stat-title">
                    <Icon name="mage:link" />
                    <span v-if="limits?.maxAccountCount" class="stat-title-text">
                        <strong>{{ limits.accountCount }}/{{ limits.maxAccountCount }}</strong> Linked Accounts
                    </span>
                    <span v-else class="stat-title-text">
                        <strong>{{ limits.accountCount }}</strong> Linked Accounts
                    </span>
                </div>
                <div class="stat-progress">
                    <div class="stat-progress-bar">
                        <div class="stat-progress-fill" :style="{width: `${limits.maxAccountCount ? (limits.accountCount / (limits.maxAccountCount) * 100) : 100}%`}"></div>
                    </div>
                </div>
                <div class="stat-description" v-if="limits?.maxAccountCount">
                    {{ limits.accountsLeft }} Accounts Remaining
                </div>
            </div>
            <div class="stat">
                <div class="stat-title">
                    <img class="light-logo icon" src="~/assets/logo/small-dark.png" alt="Out.so logo" />
                    <img class="dark-logo icon" src="~/assets/logo/small-light.png" alt="Out.so logo" />
                    <span class="stat-title-text">
                        <strong>{{ limits?.videoCount }}/{{ limits?.maxVideoCount }}</strong> Videos Imported
                    </span>
                </div>
                <div class="stat-progress">
                    <div class="stat-progress-bar">
                        <div class="stat-progress-fill" :style="{width: `${(limits.videoCount / limits.maxVideoCount * 100)}%`}"></div>
                    </div>
                </div>
                <div class="stat-description">
                    {{ limits?.videosLeft }} Imports Remaining
                </div>
            </div>
            <div class="stat">
                <div class="stat-title">
                    <Icon name="iconoir:globe" />
                    <span class="stat-title-text">
                        <strong>{{ limits?.monthlyUploadCount }}/{{ limits?.maxMonthlyUploadCount }}</strong> Monthly Uploads
                    </span>
                </div>
                <div class="stat-progress">
                    <div class="stat-progress-bar">
                        <div class="stat-progress-fill" :style="{width: `${(limits.monthlyUploadCount / limits.maxMonthlyUploadCount * 100)}%`}"></div>
                    </div>
                </div>
                <div class="stat-description">
                    {{ limits?.monthlyUploadsLeft }} Monthly Uploads Remaining
                </div>
            </div>
        </div>
        <div class="loading" v-if="accountsStatus === 'pending'">
            <UILoading />
        </div>
        <div v-else class="accounts-table">
            <div class="header">
                <div class="account-name">
                    <span>Account Name</span>
                </div>
                <div class="imported-videos">
                    <span>Imported Videos</span>
                </div>
                <div class="uploaded-videos">
                    <span>Uploaded Videos</span>
                </div>
                <div class="followers">
                    <span>Follow Count</span>
                </div>
                <div class="actions">
                    <span></span>
                </div>
            </div>
            <div class="account-row" v-for="account in accounts">
                <div class="account-name">
                    <PlatformCircle :picture="account?.data?.picture" :type="account.type" :size="50" />
                    <span>{{ account.data?.name }}</span>
                </div>
                <div class="imported-videos">
                    <span>{{ account?.imported_videos || 0 }}</span>
                </div>
                <div class="uploaded-videos">
                    <span>{{ account?.uploaded_videos || 0 }}</span>
                </div>
                <div class="followers">
                    <span>{{ account?.follow_count || 0 }}</span>
                </div>
                <div class="actions">
                    <div class="unlink" @click="unlinkAccount(account.id)">
                        <span>Unlink</span>
                        <Icon name="iconoir:xmark" />
                    </div>
                </div>
            </div>
        </div>
        <DashboardImportModal v-model="showImportModal" />
    </div>
</template>

<style scoped lang="scss">
.accounts-page {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
}

.header {
    font-size: 2rem;
    font-weight: 600;
    margin-bottom: 1rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.stats {
    display: grid;
    width: 100%;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;

    .stat {
        border: 2px solid var(--border);
        border-radius: 10px;
        padding: 32px;
        display: flex;
        flex-direction: column;
        gap: 16px;

        .stat-title {
            display: flex;
            gap: 12px;
            align-items: center;
            font-size: 1.6rem;
            font-weight: 500;

            .icon {
                width: 35px;
                height: 35px;
            }
        }

        .stat-progress {
            display: flex;
            flex-direction: column;
            gap: 5px;

            .stat-progress-bar {
                background-color: var(--opposite2);
                border-radius: 10px;
                height: 10px;
                width: 100%;
                overflow: hidden;

                .stat-progress-fill {
                    background-color: var(--opposite);
                    height: 100%;
                    transition: width 0.3s ease-in-out;
                    border-radius: 10px;
                }
            }
        }

        .stat-description {
            font-size: 0.8rem;
            font-weight: 400;
            color: var(--ltext);
        }
    }
}

.loading {
    width: 100%;
    height: 100%;
    flex-grow: 1;
    display: flex;
    justify-content: center;
    align-items: center;
}

.accounts-table {
    width: 100%;
    padding: 6px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 20px;

    .header {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 20px;
        font-size: 1rem;
        font-weight: 600;
        padding: 0 32px;

        .account-name {
            display: flex;
            align-items: center;
            gap: 10px;
        }
    }

    .account-row {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 20px;
        padding: 10px 0;
        font-size: 1rem;
        border: 2px solid var(--border);
        border-radius: 10px;
        padding: 24px 32px;
        font-weight: 600;
        align-items: center;

        .account-name {
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .unlink {
            display: flex;
            align-items: center;
            gap: 3px;
            cursor: pointer;
            justify-content: end;
        
            span {
                color: #FF0000 !important;
            }

            .icon {
                width: 24px;
                height: 24px;
                color: #FF0000;
            }
        }
    }
}
</style>