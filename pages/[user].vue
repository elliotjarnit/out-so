<script setup lang="ts">
import { DateTime } from "luxon";

definePageMeta({
  layout: false,
  middleware: "bio",
});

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

const clickEvent = () => {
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

const route = useRoute();
const router = useRouter();

const user = (route.params.user as string).replace("@", "");

const { data: userData, error } = await useFetch<any>(`/api/users/${user}`);
// const { data: accountsData } = await useFetch<any>(
//   `/api/users/${user}/linked-accounts`,
// );

if (error.value) {
  if (error.value.message?.includes("404 User not found")) {
    router.push("/");
  }
}
</script>

<template>
  <div class="container">
    <header>
      <img src="~/assets/logo/small-dark.png" alt="Out.so logo" />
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
                  <img src="~/assets/defaultpfp.png" alt="" />
                </div>
              </div>
              <div class="socials">
                <div class="group">
                  <div class="social">
                    <div class="social-bg">
                      <Icon name="logos:youtube-icon" class="social-icon" />
                    </div>
                  </div>
                  <div class="social">
                    <div class="social-bg">
                      <Icon name="logos:youtube-icon" class="social-icon" />
                    </div>
                  </div>
                </div>
                <div class="group">
                  <div class="social">
                    <div class="social-bg">
                      <Icon name="logos:youtube-icon" class="social-icon" />
                    </div>
                  </div>
                  <div class="social">
                    <div class="social-bg">
                      <Icon name="logos:youtube-icon" class="social-icon" />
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
                  <img src="~/assets/defaultpfp.png" alt="" />
                </div>
              </div>
              <div class="user-container">
                <h3>{{ user }}</h3>
                <p>
                  Lorem Ipsum test test placeholder text 1234 test test test
                  test 123.
                </p>
              </div>
            </div>
            <div class="black-bar">
              <IconSpiral class="spiral" />
              <div class="uid-container">
                <h4>Out <span>User ID:</span></h4>
                <div class="uid-box">
                  <p>{{ userData?.id }}</p>
                </div>
              </div>
              <p class="barcode">@{{ user.toLowerCase() }}</p>
            </div>
            <div class="footer">
              <div class="socials">
                <div class="social">
                  <div class="social-bg">
                    <Icon name="logos:youtube-icon" class="social-icon" />
                  </div>
                </div>
                <div class="social">
                  <div class="social-bg">
                    <Icon name="logos:youtube-icon" class="social-icon" />
                  </div>
                </div>
                <div class="social">
                  <div class="social-bg">
                    <Icon name="logos:youtube-icon" class="social-icon" />
                  </div>
                </div>
              </div>
              <img
                src="~/assets/logo/small-dashed-dark.png"
                alt="Out.so logo"
              />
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
      border: 2px dashed #000;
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
              border: 2px dotted #000;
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

            .group {
              display: flex;
              flex-direction: row;
              gap: 1rem;

              .social {
                display: flex;
                align-items: center;
                width: 5rem;
                height: 5rem;
                border: 2px dotted #000;
                border-radius: 100%;

                .social-bg {
                  margin: auto;
                  background-color: lightgray;
                  border-radius: 100%;
                  padding: 1.2rem;

                  .social-icon {
                    width: 1.5rem;
                    height: 1.5rem;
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
              border: 2px dotted #000;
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
            color: #fff;
            font-size: 5.5rem;
            padding-top: 0.25rem;
            font-family: "Libre Barcode 128 Text", sans-serif;
            z-index: 10;
          }
        }

        .footer {
          display: flex;
          position: relative;
          align-items: center;
          justify-content: space-between;
          margin-top: 2rem;
          padding-left: 0.75rem;
          padding-right: 0.75rem;

          .socials {
            display: flex;
            flex-direction: row;
            gap: 0.5rem;

            .social {
              display: flex;
              align-items: center;
              width: 2rem;
              height: 2rem;
              border: 2px dotted #000;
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
