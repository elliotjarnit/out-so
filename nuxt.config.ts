// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  modules: [
    "nuxt-link-checker",
    "@nuxtjs/google-fonts",
    "nuxt-svgo",
    "@nuxt/icon",
    "@pinia/nuxt",
    "@vueuse/motion/nuxt",
    "@nuxt/eslint",
    "nuxt-resend",
    "@nuxtjs/color-mode",
    "@unlok-co/nuxt-stripe",
    "@sentry/nuxt/module",
  ],

  stripe: {
    server: {
      key: process.env.STRIPE_SECRET_KEY,
    },
    client: {
      key: process.env.STRIPE_PUBLIC_KEY,
    },
  },

  imports: {
    dirs: ["types"],
  },

  icon: {
    class: "icon",
  },

  colorMode: {
    preference: "light",
    fallback: "light",
    storageKey: "out-color-mode",
  },

  nitro: {
    // Uncomment part below to debug builds locally
    // minify: false,
  },

  app: {
    head: {
      link: [
        {
          rel: "icon",
          type: "image/png",
          sizes: "32x32",
          href: "/favicon-32x32.png",
        },
        {
          rel: "icon",
          type: "image/png",
          sizes: "16x16",
          href: "/favicon-16x16.png",
        },
        {
          rel: "apple-touch-icon",
          sizes: "180x180",
          href: "/apple-touch-icon.png",
        },
        { rel: "manifest", href: "/site.webmanifest" },
      ],
      htmlAttrs: {
        lang: "en",
      },
    },
  },

  routeRules: {
    "/youtube": {
      redirect: {
        to: "https://www.youtube.com/@out",
      },
    },
    "/discord": {
      redirect: {
        to: "https://discord.gg/dTda5ETZQ9",
      },
    },
    "/tiktok": {
      redirect: {
        to: "https://www.tiktok.com/@out.so",
      },
    },
    "/instagram": {
      redirect: {
        to: "https://www.instagram.com/outdotso",
      },
    },
    "/twitter": {
      redirect: {
        to: "https://x.com/outdotso",
      },
    },
  },

  components: [
    {
      path: "~/components/ui",
      prefix: "UI",
    },
    "~/components",
  ],

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          api: "modern-compiler",
        },
      },
    },
  },

  googleFonts: {
    families: {
      Inter: "100..900",
      Lora: {
        wght: [400],
        ital: [400],
      },
      "Libre Barcode 128 Text": {
        wght: [400],
      }
    },
  },

  runtimeConfig: {
    public: {
      baseURL: process.env.BASE_URL || "http://localhost:3000",
      oauthYoutubeClientId: process.env.OAUTH_YOUTUBE_CLIENT_ID || "",
      oauthTiktokClientId: process.env.OAUTH_TIKTOK_CLIENT_ID || "",
    },
    private: {
      googleClientId: process.env.NUXT_OAUTH_GOOGLE_CLIENT_ID,
      googleClientSecret: process.env.NUXT_OAUTH_GOOGLE_CLIENT_SECRET,
      env: process.env.COOLIFY_BRANCH || "dev",
      pepper: process.env.NUXT_SESSION_PASSWORD,
      oauthEncryptionKey: process.env.OAUTH_ENCRYPTION_KEY,
      awsKey: process.env.AWS_KEY,
      awsSecret: process.env.AWS_SECRET,
      cfBucket: process.env.CF_BUCKET,
      stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    },
  },

  svgo: {
    defaultImport: "component",
    autoImportPath: "./assets/icons/",
    componentPrefix: "icon",
  },

  compatibilityDate: "2024-10-17",

  devtools: { enabled: true },

  sentry: {
    sourceMapsUploadOptions: {
      org: "9b28658a1260",
      project: "main-site",
    },
  },

  sourcemap: {
    client: "hidden",
  },
});
