<script setup lang="ts">
import { DateTime } from "luxon";

definePageMeta({
  layout: false,
  colorMode: "light",
});

const route = useRoute();
const user = (route.params.user as string).replace("@", "");
if (user !== 'ethan') {
  await navigateTo("/dashboard");
}

const target = ref<HTMLElement>();
const side = ref<"front" | "back">("front");

const { variant } = useMotion(target, {
  start: {
    transform: "rotate3d(0, 1, 0, 0deg)",
    transition: {
      ease: [0.39, 0.21, 0.12, 0.96],
      duration: 1000,
    },
  },
  mid: {
    transform: "rotate3d(-0.05, 1, 0, 180deg)",
    transition: {
      ease: [0.39, 0.21, 0.12, 0.96],
      duration: 1000,
      onComplete: () => (variant.value = "end"),
    },
  },
  end: {
    transform: "rotate3d(0, 1, 0, 180deg)",
    transition: {
      ease: [0.39, 0.21, 0.12, 0.96],
      duration: 300,
    },
  },
});

onMounted(() => {
  variant.value = "start";
});

const clickEvent = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  if (target?.classList.contains("social")) return;
  if (target?.classList.contains("social-bg")) return;
  if (target?.classList.contains("social-icon")) return;
  if (side.value === "front") {
    setTimeout(() => {
      side.value = "back";
    }, 275);
    variant.value = "mid";
  } else if (side.value === "back") {
    setTimeout(() => {
      side.value = "front";
    }, 275);
    variant.value = "start";
  }
};

const { data: userData, error } = await useLazyFetch<any>(`/api/users/${user}`);
const { data: accountsData } = await useLazyFetch<any>(
  `/api/users/${user}/linked-accounts`,
);

if (error.value) {
  if (error.value.message?.includes("404 User not found")) {
    navigateTo("/");
  }
}

const firstHalfAccounts = accountsData.value?.slice(
  0,
  Math.ceil(accountsData.value?.length / 2),
);

const secondHalfAccounts = accountsData.value?.slice(
  Math.ceil(accountsData.value?.length / 2),
);

function getIconName(type: string) {
  if (type === "YOUTUBE") return "logos:youtube-icon";
  if (type === "TIKTOK") return "logos:tiktok-icon";
  if (type === "INSTAGRAM") return "logos:instagram-icon";
  return "logos:youtube-icon";
}

function openSocialLink(account: any) {
  if (account.type === "YOUTUBE") {
    window.open(`https://youtube.com/channel/${account.platformId}`, "_blank");
  } else if (account.type === "TIKTOK") {
    window.open(`https://tiktok.com/@plane`, "_blank");
  } else if (account.type === "INSTAGRAM") {
    window.open(`https://instagram.com/${account.platformId}`, "_blank");
  }
}

useSeoMeta({
  title: `Out.so - ${user}`,
  ogTitle: `Out.so - ${user}`,
  description: `Out.so profile for ${user}`,
  ogDescription: `Out.so profile for ${user}`,
});
</script>

<template>
  <div class="container">
    <header>
      <img
        class="light-logo"
        src="~/assets/logo/small-dark.png"
        alt="Out.so logo"
        @click="navigateTo('/')"
      />
      <img
        class="dark-logo"
        src="~/assets/logo/small-light.png"
        alt="Out.so logo"
        @click="navigateTo('/')"
      />
      <h1 class="path">
        <span>/</span>
        {{ user.toLowerCase() }}
      </h1>
    </header>
    <main>
      <div class="content">
        <div ref="target" class="creator-card" @click="clickEvent">
          <div v-if="side === 'front'" class="front">
            <IconDotGrid class="dots" />
            <div class="padding">
              <div class="title">
                <h2>Out <span>Creator Card</span></h2>
                <p>
                  Joined
                  <span>{{
                    userData?.createdAt
                      ? DateTime.fromISO(userData?.createdAt, {
                          setZone: true,
                        }).toFormat("LLL yyyy")
                      : ""
                  }}</span>
                </p>
              </div>
              <div class="main-social">
                <div class="img-container">
                  <div class="gradient" />
                  <img
                    src="https://images.out.so/674ea3c6d2e9b11546d7151d86512d4b.webp"
                    alt="Profile Picture"
                  />
                </div>
              </div>
              <div class="socials">
                <div class="group">
                  <div
                    v-for="account in firstHalfAccounts"
                    :key="account.id"
                    class="social"
                    @click="openSocialLink(account)"
                  >
                    <div class="social-bg">
                      <PlatformCircle
                        :picture="account.data?.picture"
                        :type="account.type"
                        size="70px"
                      />
                    </div>
                  </div>
                </div>
                <div class="group">
                  <div
                    v-for="account in secondHalfAccounts"
                    :key="account.id"
                    class="social"
                    @click="openSocialLink(account)"
                  >
                    <div class="social-bg">
                      <PlatformCircle
                        :picture="account.data?.picture"
                        :type="account.type"
                        size="70px"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div class="user-container">
                <h3>{{ user }}</h3>
                <p>@{{ user.toLowerCase() }}</p>
              </div>
              <div class="footer">
                <p>@{{ user.toLowerCase() }}</p>
                <img
                  src="~/assets/logo/small-dashed-dark.png"
                  alt="Out.so logo"
                />
              </div>
            </div>
          </div>
          <div v-if="side === 'back'" class="back">
            <IconDotGrid class="dots" />
            <div class="padding">
              <div class="title">
                <h2>Out <span>Creator Card</span></h2>
              </div>
              <div class="main-social">
                <div class="img-container">
                  <div class="gradient" />
                  <img src="https://images.out.so/674ea3c6d2e9b11546d7151d86512d4b.webp" alt="" />
                </div>
              </div>
              <div class="user-container">
                <h3>{{ user }}</h3>
                <p>is using Out to share their content with the world.</p>
              </div>
            </div>
            <div class="black-bar">
              <IconSpiral class="spiral" />
              <div class="uid-container">
                <h4>Out <span>User ID:</span></h4>
                <div class="uid-box">
                  <p>1</p>
                </div>
              </div>
              <p class="barcode">@{{ user.toLowerCase() }}</p>
            </div>
            <div class="footer">
              <img
                src="~/assets/logo/small-dashed-dark.png"
                alt="Out.so logo"
              />
              <div class="socials">
                <div
                  v-for="account in accountsData"
                  :key="account.id"
                  class="social"
                >
                  <div class="social-bg">
                    <Icon
                      :name="getIconName(account.type)"
                      class="social-icon"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped lang="scss">
.container {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
}

header {
  height: fit-content;
  width: 100%;
  display: flex;
  position: absolute;
  top: 0;
  padding-left: 1.5rem;
  padding-top: 1rem;
  gap: 0.5rem;
  align-items: center;

  img {
    width: 2rem;
    height: 2rem;
    cursor: pointer;
  }

  .path {
    font-size: 1.1rem;
    font-weight: 800;

    span {
      padding-left: 0.2rem;
      padding-right: 0.2rem;
    }
  }
}

main {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 100vh;

  .content {
    display: flex;
    justify-content: center;
    margin: 1.5rem;
    perspective: 1000px;

    .creator-card {
      border: 2px dashed var(--opposite);
      border-radius: 0.8rem;
      max-width: 44rem;
      width: 100%;
      height: 420px;
      user-select: none;

      .front {
        .dots {
          display: flex;
          position: absolute;
          width: 44rem;
          height: 12rem;
          padding: 2px;
          transform: translateY(-10px);
          z-index: 2;
        }

        .padding {
          padding: 0.75rem;

          .title {
            font-weight: 800;

            h2 {
              font-size: 1.3rem;
            }

            p {
              font-size: 0.6rem;
            }

            span {
              font-weight: 200;
            }
          }

          .main-social {
            display: flex;
            margin-top: 1rem;

            .img-container {
              margin-left: auto;
              margin-right: auto;
              border-radius: 100%;
              border: 2px dotted var(--opposite);
              position: relative;

              .gradient {
                background-image: linear-gradient(
                  to bottom,
                  white,
                  transparent
                );
                width: 100%;
                scale: 1.02;
                height: 100%;
                position: absolute;
                top: 0;
                z-index: 1;
              }

              img {
                width: 13rem;
                height: 13rem;
                margin-bottom: -4px;
                border-radius: 100%;
                padding: 1rem;
                position: relative;
                background-color: white;
                z-index: 3;
              }
            }
          }

          .socials {
            display: flex;
            justify-content: space-between;
            padding-left: 1.5rem;
            padding-right: 1.5rem;
            margin-bottom: -4rem;
            gap: 150px;

            .group {
              display: flex;
              flex-direction: row;
              justify-content: space-around;
              gap: 1rem;
              width: 100%;
              height: 63px;

              .social {
                display: flex;
                align-items: center;
                width: 5rem;
                height: 5rem;
                border: 2px dotted var(--opposite);
                border-radius: 100%;
                cursor: pointer;

                .social-bg {
                  margin: auto;
                  background-color: lightgray;
                  border-radius: 100%;
                  padding: 1.2rem;
                  width: 100%;
                  height: 100%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  

                  .social-icon {
                    width: 20px;
                    height: 20px;
                  }
                }
              }
            }
          }

          .user-container {
            text-align: center;
            margin-top: 0.75rem;

            h3 {
              font-size: 2rem;
              font-weight: 600;
            }

            p {
              font-size: 1.2rem;
              font-weight: 300;
            }
          }

          .footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 0.5rem;
            position: absolute;
            bottom: 0;
            left: 0;
            width: 100%;
            padding: 0.5rem 0.8rem;

            p {
              font-family: "Libre Barcode 128 Text", sans-serif;
              font-size: 1.5rem;
            }

            img {
              width: 1.75rem;
              height: 1.75rem;
            }
          }
        }
      }

      .back {
        transform: rotateY(180deg);
        position: relative;
        height: 100%;

        .dots {
          display: flex;
          position: absolute;
          transform: translateY(240px);
          width: 44rem;
          height: 12rem;
          padding: 2px;
          z-index: 2;
        }

        .padding {
          padding: 0.75rem;

          .title {
            h2 {
              text-align: end;
              font-size: 1.3rem;
              font-weight: 800;

              span {
                font-weight: 200;
              }
            }
          }

          .main-social {
            display: flex;
            margin-left: 1.2rem;

            .img-container {
              border-radius: 100%;
              border: 2px dotted var(--opposite);
              position: relative;

              .gradient {
                background-image: linear-gradient(
                  to bottom,
                  white,
                  transparent
                );
                width: 100%;
                scale: 1.04;
                height: 100%;
                position: absolute;
                top: 0;
                z-index: 1;
              }

              img {
                width: 7.5rem;
                height: 7.5rem;
                margin-bottom: -4px;
                border-radius: 100%;
                padding: 0.5rem;
                position: relative;
                background-color: white;
                z-index: 3;
              }
            }
          }

          .user-container {
            margin-left: 1.3rem;
            margin-top: 0.2rem;
            width: 7.5rem;

            h3 {
              text-align: center;
              font-size: 1rem;
              font-weight: 600;
            }

            p {
              margin-top: 0.15rem;
              text-align: center;
              font-size: 0.6rem;
              font-weight: 300;
            }
          }
        }

        .black-bar {
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          align-items: center;
          position: relative;
          transform: translateY(7px);
          background-color: black;
          width: 100%;
          height: 100px;
          margin-top: 0.5rem;
          z-index: 5;
          padding-left: 0.7rem;
          padding-right: 0.5rem;

          .spiral {
            position: absolute;
            transform: translateY(100px) translateX(8px);
            bottom: 0;
            z-index: 3;
          }

          .uid-container {
            h4 {
              color: white;
              font-size: 1.2rem;
              font-weight: 800;

              span {
                font-weight: 200;
              }
            }

            .uid-box {
              width: 11rem;
              height: 3.7rem;
              border-radius: 0.6rem;
              border: 2px solid white;
              margin-top: 0.1rem;
              padding-top: 0.7rem;

              p {
                text-align: center;
                font-size: 1.75rem;
                font-weight: 800;
                color: #ffd770;
              }
            }
          }

          .barcode {
            text-align: end;
            color: var(--background);
            font-size: 5.5rem;
            padding-top: 0.25rem;
            font-family: "Libre Barcode 128 Text", sans-serif;
            z-index: 10;
          }
        }

        .footer {
          display: flex;
          position: absolute;
          align-items: center;
          justify-content: space-between;
          margin-top: 2rem;
          padding: 0.5rem;
          bottom: 0;
          width: 100%;

          .socials {
            display: flex;
            flex-direction: row;
            gap: 0.5rem;

            .social {
              display: flex;
              align-items: center;
              width: 2rem;
              height: 2rem;
              border: 2px dotted var(--opposite);
              border-radius: 100%;

              .social-bg {
                display: flex;
                padding: 0.275rem;
                margin: auto;
                background-color: lightgray;
                border-radius: 100%;

                .social-icon {
                  width: 0.9rem;
                  height: 0.9rem;
                }
              }
            }
          }

          img {
            width: 1.75rem;
            height: 1.75rem;
          }
        }
      }
    }
  }
}
</style>
