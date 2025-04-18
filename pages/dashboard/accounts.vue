<template>
    <div class="accounts-page">
        <div class="header">
            <span>Accounts</span>
            <UIButton style="padding: 5px">
                <Icon name="iconoir:plus" size="45px" style="color: var(--mid)" />
            </UIButton>
        </div>
        <div class="stats">
            <div class="stat">
                <div class="stat-title">
                    <Icon name="mage:link" />
                    <span class="stat-title-text">
                        <strong>0/10</strong> Linked Accounts
                    </span>
                </div>
                <div class="stat-progress">
                    <div class="stat-progress-bar">
                        <div class="stat-progress-fill" style="width: 0%"></div>
                    </div>
                </div>
                <div class="stat-description">
                    10 Accounts Remaining
                </div>
            </div>
            <div class="stat">
                <div class="stat-title">
                    <img class="light-logo icon" src="~/assets/logo/small-dark.png" alt="Out.so logo" />
                    <img class="dark-logo icon" src="~/assets/logo/small-light.png" alt="Out.so logo" />
                    <span class="stat-title-text">
                        <strong>0/100</strong> Videos Imported
                    </span>
                </div>
                <div class="stat-progress">
                    <div class="stat-progress-bar">
                        <div class="stat-progress-fill" style="width: 10%"></div>
                    </div>
                </div>
                <div class="stat-description">
                    100 Imports Remaining
                </div>
            </div>
            <div class="stat">
                <div class="stat-title">
                    <Icon name="iconoir:globe" />
                    <span class="stat-title-text">
                        <strong>0/20</strong> Monthly Uploads
                    </span>
                </div>
                <div class="stat-progress">
                    <div class="stat-progress-bar">
                        <div class="stat-progress-fill" style="width: 0%"></div>
                    </div>
                </div>
                <div class="stat-description">
                    20 Monthly Uploads Remaining
                </div>
            </div>
        </div>
        <div class="accounts-table">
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
            <div class="account" v-for="i in 2">
                <div class="account-name">
                    <img class="pfp" src="https://lh3.googleusercontent.com/a/ACg8ocJSO0KkaG9fsOGpxikuQfFuYdRh9uK4X3J2jla0fNR7UOH8izQ=s96-c" />
                    <span>Account Name</span>
                </div>
                <div class="imported-videos">
                    <span>10</span>
                </div>
                <div class="uploaded-videos">
                    <span>5</span>
                </div>
                <div class="followers">
                    <span>100</span>
                </div>
                <div class="actions">
                    <div class="unlink">
                        <span>Unlink</span>
                        <Icon name="iconoir:xmark" />
                    </div>
                </div>
            </div>
        </div>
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

    .account {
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

            .pfp {
                width: 50px;
                height: 50px;
                border-radius: 50%;
                object-fit: cover;
            }
        }

        .pfp {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            object-fit: cover;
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