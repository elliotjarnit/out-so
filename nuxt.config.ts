// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  // Uncomment part below to debug builds locally
  // nitro: {
  //   minify: false
  // },

  modules: [
    "nuxt-link-checker",
    "@nuxthub/core",
    "@nuxtjs/google-fonts",
    "nuxt-svgo",
    "nuxt-icon",
    '@pinia/nuxt',
    '@vueuse/motion/nuxt',
    "@sidebase/nuxt-auth",
  ],

  auth: {
    isEnabled: true,
    disableServerSideAuth: false,
    baseURL: `https://${process.env.CF_PAGES_URL}/api/auth` || `https://${process.env.BASE_URL}/api/auth` || "http://localhost:3000/api/auth",
    provider: {
      type: 'authjs',
      trustHost: false,
      defaultProvider: 'credentials',
      addDefaultCallbackUrl: true
    },
    globalAppMiddleware: true
  },

  routeRules: {
    // /discord
    "/discord": {
      redirect: {
        to: "https://discord.gg/applemusic"
      }
    }
  },

  components: [
    {
      path: '~/components/ui',
      prefix: 'UI'
    },
    '~/components'
  ],

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler'
        }
      }
    }
  },

  googleFonts: {
    families: {
      "Inter": [100, 200, 300, 400, 500, 600, 700, 800, 900],
      "Libre Barcode 128 Text": true
    }
  },

  hub: {
    database: true,
    kv: true,
    blob: true,
    cache: true,
  },

  runtimeConfig: {
    public: {
      baseURL: process.env.BASE_URL || "http://localhost:3000",
      oauthYoutubeClientId: process.env.OAUTH_YOUTUBE_CLIENT_ID || "",
      oauthTiktokClientId: process.env.OAUTH_TIKTOK_CLIENT_ID || ""
    },
    private: {
      pepper: process.env.PW_PEPPER
    }
  },

  svgo: {
    defaultImport: 'component',
    autoImportPath: './assets/icons/',
    componentPrefix: 'icon',
  },

  compatibilityDate: "2024-10-17",

  $development: {
    hub: {
      remote: true
    }
  },

  devtools: { enabled: true },
})
